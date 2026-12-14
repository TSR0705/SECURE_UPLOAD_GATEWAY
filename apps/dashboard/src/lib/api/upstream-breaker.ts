/**
 * Remembers, per server instance, that the gateway could not be reached. While the backend VM is
 * stopped every proxied call used to wait for the full connect timeout (about 10 s) before failing;
 * after one such failure, calls in the next few seconds fail at once with the same 503 instead.
 * Only connection failures count: a gateway that answers, even with an error, never trips it.
 */
const CONNECT_FAILURE_CODES = new Set([
  'UND_ERR_CONNECT_TIMEOUT',
  'ECONNREFUSED',
  'ENOTFOUND',
  'EHOSTUNREACH',
  'ENETUNREACH',
  'EAI_AGAIN',
]);

export const UPSTREAM_RETRY_AFTER_MS = 15_000;

let unreachableUntil = 0;

export function isConnectFailure(code: string | undefined): boolean {
  return code !== undefined && CONNECT_FAILURE_CODES.has(code);
}

export function markUpstreamUnreachable(now = Date.now()): void {
  unreachableUntil = now + UPSTREAM_RETRY_AFTER_MS;
}

/** Milliseconds until the gateway should be tried again, or 0 when it may be tried now. */
export function upstreamRetryInMs(now = Date.now()): number {
  return Math.max(0, unreachableUntil - now);
}

export function resetUpstreamBreaker(): void {
  unreachableUntil = 0;
}
