import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { GET as healthGet } from '@/app/api/health/route';
import { GET as proxyGet, POST as proxyPost, PUT as proxyPut } from '@/app/api/v1/[...path]/route';

const fetchMock = vi.fn();

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  delete process.env.SUG_API_URL;
  vi.unstubAllGlobals();
});

describe('dashboard runtime API proxy and health route', () => {
  it('GET /api/health returns 200 ok', async () => {
    const res = await healthGet();
    expect(res.status).toBe(200);
    await expect(res.json()).resolves.toEqual({ status: 'ok', service: 'sug-dashboard' });
  });

  it('forwards GET /api/v1/* dynamically using runtime SUG_API_URL', async () => {
    process.env.SUG_API_URL = 'http://api:3001/';
    fetchMock.mockResolvedValue(
      new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { 'content-type': 'application/json', 'x-request-id': 'req-123' },
      }),
    );

    const req = new Request('http://localhost:3000/api/v1/dashboard/overview?range=7d', {
      method: 'GET',
      headers: { authorization: 'Bearer test-jwt', 'x-vercel-oidc-token': 'oidc-token' },
    });

    const res = await proxyGet(req, {
      params: Promise.resolve({ path: ['dashboard', 'overview'] }),
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [targetUrl, init] = fetchMock.mock.calls[0]!;
    expect(targetUrl).toBe('http://api:3001/api/v1/dashboard/overview?range=7d');
    expect(init.method).toBe('GET');
    expect((init.headers as Headers).get('authorization')).toBe('Bearer test-jwt');
    expect((init.headers as Headers).has('x-vercel-oidc-token')).toBe(false);
    expect(res.status).toBe(200);
    expect(res.headers.get('x-request-id')).toBe('req-123');
    await expect(res.json()).resolves.toEqual({ ok: true });
  });

  it('streams PUT bodies and returns 503 ProblemDetails when upstream fails', async () => {
    process.env.SUG_API_URL = 'http://api:3001';
    fetchMock.mockRejectedValue(new Error('connect ECONNREFUSED'));

    const payload = new Uint8Array([1, 2, 3, 4]);
    const req = new Request('http://localhost:3000/api/v1/upload/sess-1', {
      method: 'PUT',
      headers: { 'content-type': 'application/octet-stream' },
      body: payload,
    });

    const res = await proxyPut(req, {
      params: Promise.resolve({ path: ['upload', 'sess-1'] }),
    });

    expect(res.status).toBe(503);
    const body = (await res.json()) as { type: string; detail: string };
    expect(body.type).toBe('urn:sug:error:gateway-unreachable');
    expect(body.detail).toContain('ECONNREFUSED');
  });
  it('buffers small JSON bodies and passes an upstream 401 through unchanged', async () => {
    process.env.SUG_API_URL = 'http://api:3001';
    fetchMock.mockResolvedValue(
      new Response(JSON.stringify({ status: 401, detail: 'Invalid e-mail or password' }), {
        status: 401,
        headers: { 'content-type': 'application/problem+json' },
      }),
    );
    const json = JSON.stringify({ email: 'a@example.test', password: 'wrong' });
    const req = new Request('http://localhost:3000/api/v1/console/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'content-length': String(json.length) },
      body: json,
    });

    const res = await proxyPost(req, { params: Promise.resolve({ path: ['console', 'login'] }) });

    const [, init] = fetchMock.mock.calls[0]!;
    expect(init.body).toBeInstanceOf(Uint8Array);
    expect(new TextDecoder().decode(init.body as Uint8Array)).toBe(json);
    expect(init.duplex).toBeUndefined();
    expect(res.status).toBe(401);
    await expect(res.json()).resolves.toMatchObject({ detail: 'Invalid e-mail or password' });
  });

  it('streams bodies above the buffering limit (file uploads)', async () => {
    process.env.SUG_API_URL = 'http://api:3001';
    fetchMock.mockResolvedValue(new Response(null, { status: 202 }));
    const size = 2 * 1024 * 1024;
    const req = new Request('http://localhost:3000/api/v1/upload/sess-2', {
      method: 'PUT',
      headers: { 'content-type': 'application/octet-stream', 'content-length': String(size) },
      body: new Uint8Array(size),
    });

    const res = await proxyPut(req, { params: Promise.resolve({ path: ['upload', 'sess-2'] }) });

    const [, init] = fetchMock.mock.calls[0]!;
    expect(init.body).toBeInstanceOf(ReadableStream);
    expect(init.duplex).toBe('half');
    expect(res.status).toBe(202);
  });
});

describe('proxy remembers an unreachable gateway briefly', () => {
  const ctx = { params: Promise.resolve({ path: ['console', 'me'] }) };
  const connectTimeout = () =>
    Object.assign(new TypeError('fetch failed'), { cause: { code: 'UND_ERR_CONNECT_TIMEOUT' } });

  beforeEach(async () => {
    const { resetUpstreamBreaker } = await import('@/lib/api/upstream-breaker');
    resetUpstreamBreaker();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('fails the next calls at once after a connection timeout, then tries again', async () => {
    vi.useFakeTimers({ now: 1_000_000, toFake: ['Date'] });
    fetchMock.mockRejectedValueOnce(connectTimeout());
    const first = await proxyGet(new Request('http://localhost:3000/api/v1/console/me'), ctx);
    expect(first.status).toBe(503);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const second = await proxyGet(new Request('http://localhost:3000/api/v1/console/me'), ctx);
    expect(second.status).toBe(503);
    expect(second.headers.get('retry-after')).toBe('15');
    await expect(second.json()).resolves.toMatchObject({
      type: 'urn:sug:error:gateway-unreachable',
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);

    vi.setSystemTime(1_000_000 + 15_001);
    fetchMock.mockResolvedValueOnce(new Response('{}', { status: 200 }));
    const third = await proxyGet(new Request('http://localhost:3000/api/v1/console/me'), ctx);
    expect(third.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('does not trip on other failures', async () => {
    fetchMock.mockRejectedValueOnce(
      Object.assign(new TypeError('fetch failed'), { cause: { code: 'UND_ERR_SOCKET' } }),
    );
    expect(
      (await proxyGet(new Request('http://localhost:3000/api/v1/console/me'), ctx)).status,
    ).toBe(503);
    fetchMock.mockResolvedValueOnce(new Response('{}', { status: 401 }));
    expect(
      (await proxyGet(new Request('http://localhost:3000/api/v1/console/me'), ctx)).status,
    ).toBe(401);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});

describe('proxy starts a sleeping gateway when waking is configured', () => {
  const ctx = { params: Promise.resolve({ path: ['console', 'me'] }) };
  const VM =
    '/subscriptions/00000000-0000-0000-0000-000000000001/resourceGroups/sug-rg/providers/Microsoft.Compute/virtualMachines/sug-vm';
  const connectTimeout = () =>
    Object.assign(new TypeError('fetch failed'), { cause: { code: 'UND_ERR_CONNECT_TIMEOUT' } });
  const req = () =>
    new Request('http://localhost:3000/api/v1/console/me', {
      headers: { 'x-vercel-oidc-token': 'oidc-token-from-vercel' },
    });

  beforeEach(async () => {
    const { resetUpstreamBreaker } = await import('@/lib/api/upstream-breaker');
    const { resetGatewayWake } = await import('@/lib/api/gateway-wake');
    resetUpstreamBreaker();
    resetGatewayWake();
    process.env.AZURE_TENANT_ID = '00000000-0000-0000-0000-0000000000aa';
    process.env.AZURE_CLIENT_ID = '00000000-0000-0000-0000-0000000000bb';
    process.env.SUG_VM_RESOURCE_ID = VM;
  });
  afterEach(() => {
    delete process.env.AZURE_TENANT_ID;
    delete process.env.AZURE_CLIENT_ID;
    delete process.env.SUG_VM_RESOURCE_ID;
    vi.useRealTimers();
  });

  it('exchanges the Vercel OIDC token, starts the VM and says it is starting', async () => {
    fetchMock
      .mockRejectedValueOnce(connectTimeout())
      .mockResolvedValueOnce(Response.json({ access_token: 'azure-access-token' }))
      .mockResolvedValueOnce(new Response(null, { status: 202 }));

    const res = await proxyGet(req(), ctx);

    expect(res.status).toBe(503);
    expect(res.headers.get('retry-after')).toBe('30');
    await expect(res.json()).resolves.toMatchObject({ type: 'urn:sug:error:gateway-starting' });
    expect(fetchMock).toHaveBeenCalledTimes(3);

    const [tokenUrl, tokenInit] = fetchMock.mock.calls[1]!;
    expect(tokenUrl).toBe(
      'https://login.microsoftonline.com/00000000-0000-0000-0000-0000000000aa/oauth2/v2.0/token',
    );
    const form = new URLSearchParams(String(tokenInit.body));
    expect(form.get('client_assertion')).toBe('oidc-token-from-vercel');
    expect(form.get('client_id')).toBe('00000000-0000-0000-0000-0000000000bb');
    expect(form.get('scope')).toBe('https://management.azure.com/.default');

    const [startUrl, startInit] = fetchMock.mock.calls[2]!;
    expect(startUrl).toBe(`https://management.azure.com${VM}/start?api-version=2024-07-01`);
    expect(startInit.method).toBe('POST');
    expect(startInit.headers.authorization).toBe('Bearer azure-access-token');
  });

  it('does not ask Azure again during the cooldown', async () => {
    vi.useFakeTimers({ now: 5_000_000, toFake: ['Date'] });
    fetchMock
      .mockRejectedValueOnce(connectTimeout())
      .mockResolvedValueOnce(Response.json({ access_token: 'azure-access-token' }))
      .mockResolvedValueOnce(new Response(null, { status: 202 }));
    await proxyGet(req(), ctx);
    expect(fetchMock).toHaveBeenCalledTimes(3);

    const again = await proxyGet(req(), ctx); // breaker open, wake in cooldown
    await expect(again.json()).resolves.toMatchObject({ type: 'urn:sug:error:gateway-starting' });
    expect(fetchMock).toHaveBeenCalledTimes(3);

    vi.setSystemTime(5_000_000 + 15_001); // breaker closed, wake still in cooldown
    fetchMock.mockRejectedValueOnce(connectTimeout());
    const later = await proxyGet(req(), ctx);
    await expect(later.json()).resolves.toMatchObject({ type: 'urn:sug:error:gateway-starting' });
    expect(fetchMock).toHaveBeenCalledTimes(4);
  });

  it('reports the gateway as unreachable when Azure refuses', async () => {
    fetchMock
      .mockRejectedValueOnce(connectTimeout())
      .mockResolvedValueOnce(new Response('{"error":"invalid_client"}', { status: 401 }));
    const res = await proxyGet(req(), ctx);
    await expect(res.json()).resolves.toMatchObject({ type: 'urn:sug:error:gateway-unreachable' });

    const again = await proxyGet(req(), ctx);
    await expect(again.json()).resolves.toMatchObject({
      type: 'urn:sug:error:gateway-unreachable',
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('does nothing without an OIDC token or with an invalid VM id', async () => {
    fetchMock.mockRejectedValueOnce(connectTimeout());
    const noToken = await proxyGet(new Request('http://localhost:3000/api/v1/console/me'), ctx);
    await expect(noToken.json()).resolves.toMatchObject({
      type: 'urn:sug:error:gateway-unreachable',
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const { resetUpstreamBreaker } = await import('@/lib/api/upstream-breaker');
    const { resetGatewayWake } = await import('@/lib/api/gateway-wake');
    resetUpstreamBreaker();
    resetGatewayWake();
    process.env.SUG_VM_RESOURCE_ID = 'https://evil.example/start';
    fetchMock.mockRejectedValueOnce(connectTimeout());
    const badId = await proxyGet(req(), ctx);
    await expect(badId.json()).resolves.toMatchObject({
      type: 'urn:sug:error:gateway-unreachable',
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('never wakes the gateway for errors other than a failed connection', async () => {
    fetchMock.mockRejectedValueOnce(
      Object.assign(new TypeError('fetch failed'), { cause: { code: 'UND_ERR_SOCKET' } }),
    );
    const res = await proxyGet(req(), ctx);
    await expect(res.json()).resolves.toMatchObject({ type: 'urn:sug:error:gateway-unreachable' });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
