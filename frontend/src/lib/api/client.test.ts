import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError, request } from './client';

const respond = (body: string, init: ResponseInit) =>
  vi.stubGlobal('fetch', vi.fn(async () => new Response(body, init)));

afterEach(() => vi.unstubAllGlobals());

describe('request', () => {
  it('calls /api/v1 on the base address and returns the body', async () => {
    respond(JSON.stringify({ data: [1] }), { status: 200 });
    await expect(request('https://api.test', '/categories')).resolves.toEqual({ data: [1] });
    expect(fetch).toHaveBeenCalledWith('https://api.test/api/v1/categories', expect.anything());
  });

  it('turns the error envelope into an ApiError', async () => {
    respond(JSON.stringify({ error: { code: 'NOT_FOUND', message: 'No such sofa', requestId: 'r1' } }), { status: 404 });
    const error = await request('https://api.test', '/models/x').catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 404, code: 'NOT_FOUND', requestId: 'r1', message: 'No such sofa' });
  });

  it('gives a readable error when the server answers with an HTML page', async () => {
    respond('<html>Bad gateway</html>', { status: 502 });
    await expect(request('https://api.test', '/models')).rejects.toMatchObject({
      status: 502,
      code: 'INTERNAL_ERROR',
      message: expect.stringContaining('/models'),
    });
  });

  it('rejects a successful response that is not JSON', async () => {
    respond('<html>Login</html>', { status: 200 });
    await expect(request('https://api.test', '/models')).rejects.toBeInstanceOf(ApiError);
  });
});
