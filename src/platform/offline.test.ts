// D-65: offline readiness is reported, never waited on. Counts from the sw.js manifest and Cache Storage, the stall
// clock, and the watcher's outcomes (ready, failed, a newer worker, a worker gone before we looked).
import { describe, expect, it } from 'vitest';
import {
  type Env,
  type OfflineStatus,
  POLL_MS,
  STALL_MS,
  cachedCounts,
  figuresReady,
  manifestCounts,
  nextProgress,
  offlineStatus,
  savingStatus,
  startOffline,
  watchRegistration,
} from './offline';

const SW = 'define(["./workbox"],(function(e){e.precacheAndRoute([{url:"index.html",revision:"a1"},{url:"assets/index-x.js",revision:null},{url:"content/fig/1.svg",revision:"b"},{url:"content/fig/2.svg",revision:"c"},{url:"icons/i.png",revision:"d"},{url:"icons/i.png",revision:"d"}],{})}));';

describe('counts', () => {
  it('reads files and figures from the generated manifest, once each', () => {
    expect(manifestCounts(SW)).toEqual({ files: 5, figures: 2 });
    expect(manifestCounts('no manifest here')).toEqual({ files: 0, figures: 0 });
  });

  it('counts cached URLs without their revision', () => {
    const base = 'https://x.test/via-libera/';
    expect(cachedCounts([`${base}index.html?__WB_REVISION__=a1`, `${base}content/fig/1.svg?__WB_REVISION__=b`, `${base}content/fig/1.svg`, `${base}assets/index-x.js`])).toEqual({
      files: 3,
      figures: 1,
    });
  });
});

describe('progress and stall', () => {
  it('a new file restarts the stall clock; 30 s with none is stalled; it clears after two more files', () => {
    let p = nextProgress(null, { files: 3, figures: 0 }, 460, 0);
    expect(savingStatus(p)).toEqual({ kind: 'saving', done: 3, total: 460, stalled: false });
    p = nextProgress(p, { files: 3, figures: 0 }, 460, STALL_MS - 1);
    expect(savingStatus(p)).toMatchObject({ stalled: false });
    p = nextProgress(p, { files: 3, figures: 0 }, 460, STALL_MS);
    expect(savingStatus(p)).toMatchObject({ stalled: true });
    // one new file (a large one just finished) does not clear it: no flicker
    p = nextProgress(p, { files: 4, figures: 1 }, 460, STALL_MS + 500);
    expect(savingStatus(p)).toMatchObject({ done: 4, stalled: true });
    p = nextProgress(p, { files: 5, figures: 1 }, 460, STALL_MS + 900);
    expect(savingStatus(p)).toEqual({ kind: 'saving', done: 5, total: 460, stalled: false });
  });

  it('never counts down (readings that finish out of order)', () => {
    let p = nextProgress(null, { files: 50, figures: 10 }, 460, 0);
    p = nextProgress(p, { files: 47, figures: 9 }, 460, 1000);
    expect(savingStatus(p)).toMatchObject({ done: 50 });
  });

  it('never shows more than the total (files left from an earlier try)', () => {
    expect(savingStatus(nextProgress(null, { files: 470, figures: 0 }, 460, 0))).toMatchObject({ done: 460 });
  });
});

// ---------- the watcher, against fake workers ----------

class FakeWorker extends EventTarget {
  constructor(
    public state: ServiceWorkerState,
    public scriptURL = 'https://x.test/sw.js',
  ) {
    super();
  }
  to(state: ServiceWorkerState) {
    this.state = state;
    this.dispatchEvent(new Event('statechange'));
  }
}

function setup(opts: { installing?: FakeWorker | null; active?: FakeWorker | null; controller?: boolean; urls?: string[] } = {}) {
  const sw = Object.assign(new EventTarget(), { controller: opts.controller ? ({} as ServiceWorker) : null });
  const reg = Object.assign(new EventTarget(), {
    scope: 'https://x.test/',
    installing: (opts.installing === undefined ? new FakeWorker('installing') : opts.installing) as unknown as ServiceWorker | null,
    waiting: null as ServiceWorker | null,
    active: (opts.active ?? null) as unknown as ServiceWorker | null,
  });
  let now = 0;
  let tick: () => void = () => undefined;
  let polling = false;
  const urls = { list: opts.urls ?? [] };
  const env: Env = {
    sw: sw as unknown as Env['sw'],
    cachedUrls: async () => urls.list,
    fetchText: async () => SW,
    now: () => now,
    every: (_ms, fn) => {
      tick = fn;
      polling = true;
      return () => (polling = false);
    },
  };
  const seen: OfflineStatus[] = [];
  const stop = watchRegistration(reg, env, (s) => seen.push(s));
  const flush = () => new Promise((r) => setTimeout(r, 0));
  return {
    sw,
    reg,
    urls,
    seen,
    stop,
    flush,
    get polling() {
      return polling;
    },
    last: () => seen[seen.length - 1],
    async advance(ms: number) {
      now += ms;
      tick();
      await flush();
      await flush();
    },
  };
}

describe('watchRegistration', () => {
  it('is ready at once when a worker controls the page or one is active', () => {
    expect(setup({ controller: true }).seen).toEqual([{ kind: 'ready' }]);
    expect(setup({ installing: null, active: new FakeWorker('activated') }).seen).toEqual([{ kind: 'ready' }]);
  });

  it('counts files against the manifest, then is ready when the worker activates', async () => {
    const w = new FakeWorker('installing');
    const t = setup({ installing: w, urls: ['https://x.test/index.html?__WB_REVISION__=a1'] });
    await t.flush();
    await t.flush();
    expect(t.last()).toEqual({ kind: 'saving', done: 1, total: 5, stalled: false });
    t.urls.list = [...t.urls.list, 'https://x.test/content/fig/1.svg?__WB_REVISION__=b'];
    await t.advance(POLL_MS);
    expect(t.last()).toEqual({ kind: 'saving', done: 2, total: 5, stalled: false });
    w.to('installed');
    w.to('activated');
    expect(t.last()).toEqual({ kind: 'ready' });
    expect(t.polling).toBe(false);
  });

  it('says it has stalled after 30 s with no new file, and recovers when files come again', async () => {
    const t = setup();
    await t.flush();
    await t.advance(STALL_MS);
    expect(t.last()).toMatchObject({ kind: 'saving', stalled: true });
    t.urls.list = ['https://x.test/index.html', 'https://x.test/icons/i.png'];
    await t.advance(POLL_MS);
    expect(t.last()).toMatchObject({ kind: 'saving', done: 2, stalled: false });
  });

  it('starts no new reading while one is still running', async () => {
    const t = setup();
    let calls = 0;
    let release: () => void = () => undefined;
    const sw = Object.assign(new EventTarget(), { controller: null });
    const reg = Object.assign(new EventTarget(), { scope: 'https://x.test/', installing: new FakeWorker('installing'), waiting: null, active: null });
    let tick: () => void = () => undefined;
    const slow: Env = {
      sw: sw as unknown as Env['sw'],
      cachedUrls: () => {
        calls++;
        return new Promise((r) => (release = () => r([])));
      },
      fetchText: async () => SW,
      now: () => 0,
      every: (_ms, fn) => ((tick = fn), () => undefined),
    };
    const stop = watchRegistration(reg as unknown as Parameters<typeof watchRegistration>[0], slow, () => undefined);
    await t.flush();
    tick();
    tick();
    await t.flush();
    expect(calls).toBe(1);
    release();
    await t.flush();
    await t.flush();
    tick();
    await t.flush();
    expect(calls).toBe(2);
    stop();
  });

  it('fails at once when the install goes redundant (one request failed)', async () => {
    const w = new FakeWorker('installing');
    const t = setup({ installing: w });
    await t.flush();
    t.reg.installing = null;
    w.to('redundant');
    expect(t.last()).toEqual({ kind: 'failed' });
    expect(t.polling).toBe(false);
  });

  it('follows a newer worker instead of failing when the old one is replaced', async () => {
    const w = new FakeWorker('installing');
    const t = setup({ installing: w });
    const next = new FakeWorker('installing');
    t.reg.installing = next as unknown as ServiceWorker;
    w.to('redundant');
    expect(t.last()).toMatchObject({ kind: 'saving' });
    next.to('activated');
    expect(t.last()).toEqual({ kind: 'ready' });
  });

  it('a redundant worker while another controls the page is still ready', () => {
    const w = new FakeWorker('installing');
    const t = setup({ installing: w });
    t.sw.controller = {} as ServiceWorker;
    t.reg.installing = null;
    w.to('redundant');
    expect(t.last()).toEqual({ kind: 'ready' });
  });

  it('is ready on controllerchange', () => {
    const t = setup();
    t.sw.dispatchEvent(new Event('controllerchange'));
    expect(t.last()).toEqual({ kind: 'ready' });
  });

  it('a worker gone before we looked, with none active, is a failed install', async () => {
    const t = setup({ installing: null });
    for (let i = 0; i < 5; i++) await t.advance(POLL_MS);
    expect(t.last()).toEqual({ kind: 'failed' });
  });

  it('reports nothing after stop', async () => {
    const t = setup();
    await t.flush();
    const n = t.seen.length;
    t.stop();
    t.sw.dispatchEvent(new Event('controllerchange'));
    expect(t.seen.length).toBe(n);
  });
});

describe('startOffline and figuresReady', () => {
  it('a refused registration (no service worker here) settles as none', async () => {
    const env = () => ({}) as Env;
    startOffline(() => Promise.reject(new Error('blocked')), env);
    expect(offlineStatus()).toEqual({ kind: 'checking' });
    await expect(figuresReady()).resolves.toBe('none');
  });

  it('a registration that resolves with nothing (a blocked worker) settles as none', async () => {
    startOffline(async () => undefined, () => ({}) as Env);
    await expect(figuresReady()).resolves.toBe('none');
  });

  it('settles as failed when the install fails', async () => {
    const w = new FakeWorker('installing');
    const reg = Object.assign(new EventTarget(), { scope: 'https://x.test/', installing: w, waiting: null, active: null });
    const env: Env = {
      sw: Object.assign(new EventTarget(), { controller: null }) as unknown as Env['sw'],
      cachedUrls: async () => [],
      fetchText: async () => SW,
      now: () => 0,
      every: () => () => undefined,
    };
    startOffline(async () => reg as unknown as ServiceWorkerRegistration, () => env);
    const outcome = figuresReady();
    await new Promise((r) => setTimeout(r, 0));
    reg.installing = null as unknown as FakeWorker;
    w.to('redundant');
    await expect(outcome).resolves.toBe('failed');
  });
});
