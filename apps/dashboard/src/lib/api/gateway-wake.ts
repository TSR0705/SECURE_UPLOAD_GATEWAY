/**
 * Starts the sleeping gateway VM when someone needs it ("scale to zero" without a paid service).
 *
 * The backend VM deallocates itself after a quiet period (infrastructure/deploy/idle-stop.sh).
 * When a request through this dashboard finds the gateway unreachable, the dashboard asks Azure to
 * start the VM and tells the person to come back in a few minutes.
 *
 * Credentials: none are stored. The Vercel function's OIDC token (request header
 * `x-vercel-oidc-token`) is exchanged for an Azure token through a federated credential on an app
 * registration whose only role is "read and start this one VM". Without the three variables below
 * the feature is off and the dashboard behaves exactly as before.
 *
 *   AZURE_TENANT_ID     directory (tenant) ID
 *   AZURE_CLIENT_ID     application (client) ID of the app registration
 *   SUG_VM_RESOURCE_ID  /subscriptions/<id>/resourceGroups/<rg>/providers/Microsoft.Compute/virtualMachines/<vm>
 *
 * Starting a running VM is harmless, but a wake is attempted at most once per WAKE_COOLDOWN_MS per
 * server instance; in between, callers get the result of the last attempt. No user data is involved, so nothing here can leak between tenants.
 */
import { NextResponse } from 'next/server';

export const WAKE_COOLDOWN_MS = 120_000;
const AZURE_TIMEOUT_MS = 5_000;
const VM_ID_PATTERN =
  /^\/subscriptions\/[0-9a-f-]{36}\/resourceGroups\/[\w.()-]{1,90}\/providers\/Microsoft\.Compute\/virtualMachines\/[\w.-]{1,64}$/i;
const GUID_PATTERN = /^[0-9a-f-]{36}$/i;

export type WakeResult = 'requested' | 'cooldown' | 'not-configured' | 'failed';

let lastWakeAt = Number.NEGATIVE_INFINITY;
let lastWakeOk = false;

interface WakeConfig {
  tenantId: string;
  clientId: string;
  vmResourceId: string;
}

function wakeConfig(): WakeConfig | null {
  const tenantId = process.env.AZURE_TENANT_ID?.trim() ?? '';
  const clientId = process.env.AZURE_CLIENT_ID?.trim() ?? '';
  const vmResourceId = process.env.SUG_VM_RESOURCE_ID?.trim() ?? '';
  if (!GUID_PATTERN.test(tenantId) || !GUID_PATTERN.test(clientId)) return null;
  if (!VM_ID_PATTERN.test(vmResourceId)) return null;
  return { tenantId, clientId, vmResourceId };
}

export function wakeConfigured(): boolean {
  return wakeConfig() !== null;
}

/** Asks Azure to start the gateway VM. Never throws; logs without tokens. */
export async function wakeGateway(request: Request, now = Date.now()): Promise<WakeResult> {
  const cfg = wakeConfig();
  if (!cfg) return 'not-configured';
  if (now - lastWakeAt < WAKE_COOLDOWN_MS) return lastWakeOk ? 'cooldown' : 'failed';
  lastWakeAt = now;
  lastWakeOk = false;

  const assertion =
    request.headers.get('x-vercel-oidc-token') ?? process.env.VERCEL_OIDC_TOKEN ?? '';
  if (!assertion) {
    console.warn('[gateway-wake] no Vercel OIDC token on this request; cannot start the gateway');
    return 'failed';
  }

  try {
    const tokenRes = await fetch(
      `https://login.microsoftonline.com/${cfg.tenantId}/oauth2/v2.0/token`,
      {
        method: 'POST',
        headers: { 'content-type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          grant_type: 'client_credentials',
          client_id: cfg.clientId,
          scope: 'https://management.azure.com/.default',
          client_assertion_type: 'urn:ietf:params:oauth:client-assertion-type:jwt-bearer',
          client_assertion: assertion,
        }),
        signal: AbortSignal.timeout(AZURE_TIMEOUT_MS),
      },
    );
    if (!tokenRes.ok) {
      console.warn(`[gateway-wake] Azure sign-in refused (${tokenRes.status})`);
      return 'failed';
    }
    const { access_token: accessToken } = (await tokenRes.json()) as { access_token?: string };
    if (!accessToken) return 'failed';

    const startRes = await fetch(
      `https://management.azure.com${cfg.vmResourceId}/start?api-version=2024-07-01`,
      {
        method: 'POST',
        headers: { authorization: `Bearer ${accessToken}`, 'content-length': '0' },
        signal: AbortSignal.timeout(AZURE_TIMEOUT_MS),
      },
    );
    if (startRes.status === 200 || startRes.status === 202) {
      console.info('[gateway-wake] start requested');
      lastWakeOk = true;
      return 'requested';
    }
    console.warn(`[gateway-wake] start refused (${startRes.status})`);
    return 'failed';
  } catch (err) {
    console.warn(
      `[gateway-wake] start request failed: ${err instanceof Error ? err.name : 'unknown error'}`,
    );
    return 'failed';
  }
}

/**
 * The 503 a route returns when the gateway cannot be reached. With waking configured it also
 * starts the VM and says so; otherwise it is the plain "unreachable" problem it always was.
 */
export async function gatewayDownResponse(
  request: Request,
  unreachable: { title: string; detail: string; retryInMs?: number },
): Promise<Response> {
  const wake = await wakeGateway(request);
  if (wake === 'requested' || wake === 'cooldown') {
    return NextResponse.json(
      {
        type: 'urn:sug:error:gateway-starting',
        title: 'Gateway Starting',
        status: 503,
        detail: 'The gateway was asleep and is starting. Try again in about 3 minutes.',
      },
      { status: 503, headers: { 'retry-after': '30' } },
    );
  }
  return NextResponse.json(
    {
      type: 'urn:sug:error:gateway-unreachable',
      title: unreachable.title,
      status: 503,
      detail: unreachable.detail,
    },
    {
      status: 503,
      headers:
        unreachable.retryInMs !== undefined
          ? { 'retry-after': String(Math.ceil(unreachable.retryInMs / 1000)) }
          : {},
    },
  );
}

export function resetGatewayWake(): void {
  lastWakeAt = Number.NEGATIVE_INFINITY;
  lastWakeOk = false;
}
