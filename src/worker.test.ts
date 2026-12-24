import { beforeEach, describe, expect, it, vi } from 'vitest';

const TOKEN = 'openid-connect/token';
const store = new Map<string, Response>();
const key = (k: string | Request) => (typeof k === 'string' ? k : k.url);
const env = { TDX_CLIENT_ID: 'x', TDX_CLIENT_SECRET: 'y' };

/** 每次重新載入 Worker，模擬新的執行個體（記憶體清空、共用快取保留） */
async function call(responses: { token?: number[]; board?: number[] }) {
  vi.resetModules();
  // @ts-expect-error Worker 是純 JS
  const worker = (await import('../cloudflare-worker/worker.js')).default;
  const seen: string[] = [];
  vi.stubGlobal('fetch', async (url: string) => {
    const kind = url.includes(TOKEN) ? 'token' : 'board';
    seen.push(kind);
    const status = responses[kind]?.shift() ?? 200;
    return new Response(kind === 'token' ? '{"access_token":"t","expires_in":86400}' : '[1]', { status });
  });
  const pending: Promise<unknown>[] = [];
  const res: Response = await worker.fetch(new Request('https://w.dev/'), env, {
    waitUntil: (p: Promise<unknown>) => pending.push(p),
  });
  await Promise.all(pending);
  return { status: res.status, body: await res.text(), seen };
}
const expireBoard = () => [...store.keys()].filter((k) => k.includes('LiveBoard')).forEach((k) => store.delete(k));

beforeEach(() => {
  store.clear();
  vi.stubGlobal('caches', {
    default: {
      match: async (k: string | Request) => store.get(key(k))?.clone(),
      put: async (k: string | Request, r: Response) => void store.set(key(k), r),
      delete: async (k: string | Request) => store.delete(key(k)),
    },
  });
});

describe('TDX proxy Worker', () => {
  it('換 token 失敗會重試一次', async () => {
    expect(await call({ token: [520] })).toEqual({ status: 200, body: '[1]', seen: ['token', 'token', 'board'] });
  });

  it('新的執行個體沿用共用 token，不再重換', async () => {
    await call({});
    expireBoard();
    expect((await call({})).seen).toEqual(['board']);
  });

  it('TDX 失敗時回傳最近一次的看板；從未成功過才回錯誤', async () => {
    expect((await call({ token: [520, 520] })).status).toBe(502);
    await call({});
    expireBoard();
    expect(await call({ board: [503] })).toMatchObject({ status: 200, body: '[1]' });
  });

  it('token 失效（401）會清掉重換', async () => {
    await call({});
    expireBoard();
    expect(await call({ board: [401] })).toMatchObject({ status: 200, seen: ['board', 'token', 'board'] });
  });
});
