// Type tests for ../index.d.ts (compile-only, never executed).
// Style: Equal/Expect identity checks for inference + `@ts-expect-error` for negative
// cases. An unused `@ts-expect-error` is itself an error (TS2578), so stale negatives
// fail the build. Run: make test_types

import promise_mtd, {
  forEach, forEachParallel, map, mapParallel, reduce, reduceParallel,
  transform, transformParallel, filter, filterParallel, find, findParallel,
  while_, retry, all, timeout, setImmediate,
} from 'promise_mtd';

type Equal<A, B> =
  (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;
type Expect<T extends true> = T;

async function positive(): Promise<void> {
  // ===== map =====
  const nums = await map([1, 2, 3], async (el, i): Promise<number> => el + i);
  type _map = Expect<Equal<typeof nums, number[]>>;

  await map(['a', 'b'], async (el) => {
    type _mapEl = Expect<Equal<typeof el, string>>;
    return el.length;
  });

  // ===== reduce =====
  const sum = await reduce([1, 2], async (acc, cur, idx, arr): Promise<number> => acc + cur, 0);
  type _reduce = Expect<Equal<typeof sum, number>>;
  const noInit = await reduce([1, 2], async (acc: number, cur: number): Promise<number> => acc + cur);
  type _reduceNoInit = Expect<Equal<typeof noInit, number>>;
  const joined = await reduce([1, 2], async (acc, cur): Promise<string> => acc + String(cur), '');
  type _reduce2 = Expect<Equal<typeof joined, string>>;
  await reduce([1, 2], async (acc, cur, idx, arr) => {
    type _acc = Expect<Equal<typeof acc, number>>;
    type _cur = Expect<Equal<typeof cur, number>>;
    type _arr = Expect<Equal<typeof arr, number[]>>;
    return acc + cur + idx;
  }, 0);

  // ===== find =====
  const f = await find([1, 2], async (el): Promise<boolean> => el > 1);
  type _find = Expect<Equal<typeof f, number | undefined>>;

  // ===== transform =====
  const t = await transform([1, 2], async (el): Promise<number | null> => (el > 1 ? el : null));
  type _transform = Expect<Equal<typeof t, number[]>>;

  // ===== filter =====
  const kept = await filter([1, 2], async (el): Promise<boolean> => el > 1);
  type _filter = Expect<Equal<typeof kept, number[]>>;
  const truthy = await filter([1, 2], async (el): Promise<number> => el);
  type _filterTruthy = Expect<Equal<typeof truthy, number[]>>;

  // ===== while_ =====
  const w1 = while_(() => true, async () => {}, { limit: 2 });
  type _while1 = Expect<Equal<typeof w1, Promise<void>>>;
  const w2 = while_(async () => true);
  type _while2 = Expect<Equal<typeof w2, Promise<void>>>;
  const w3 = while_(() => Promise.resolve(true), { limit: 3 });
  type _while3 = Expect<Equal<typeof w3, Promise<void>>>;

  // ===== retry =====
  const retried = retry(async (a: number): Promise<number> => a, {
    attempt: 3, delay: { ms: 50 }, ifError: Error,
  });
  const r = retried(1);
  type _retry = Expect<Equal<typeof r, Promise<number>>>;
  type _retryArgs = Expect<Equal<Parameters<typeof retried>, [number]>>;

  // ===== all =====
  const obj = await all({ a: Promise.resolve(1), b: 'x', c: Promise.resolve(true) });
  type _allObj = Expect<Equal<typeof obj, { a: number; b: string; c: boolean }>>;
  const list = await all([Promise.resolve(1), Promise.resolve(2)]);
  type _allArr = Expect<Equal<typeof list, number[]>>;
  const mixed = await all([Promise.resolve(1), 'x']);
  type _allMixed = Expect<Equal<typeof mixed, Array<number | string>>>;

  // ===== parallel methods =====
  const mp = await mapParallel([1], { pool: 2 }, async (el): Promise<string> => String(el));
  type _mapPar = Expect<Equal<typeof mp, string[]>>;
  const rp = await reduceParallel([1], { pool: 2 }, async (el): Promise<number> => el, 0);
  type _reducePar = Expect<Equal<typeof rp, number>>;
  const rpc = await reduceParallel([1], {
    pool: 2,
    combine: (acc, partial): string[] => acc.concat([String(partial)]),
  }, async (el): Promise<number> => el, [] as string[]);
  type _reduceParCombine = Expect<Equal<typeof rpc, string[]>>;
  const fe = forEach([1], async (el): Promise<void> => void el);
  type _forEach = Expect<Equal<typeof fe, Promise<void>>>;
  const fep = forEachParallel([1], { pool: 2 }, async (el): Promise<void> => void el);
  type _forEachPar = Expect<Equal<typeof fep, Promise<void>>>;
  const tp = await transformParallel([1], { pool: 2 }, async (el): Promise<number | null> => (el > 0 ? el : null));
  type _transformPar = Expect<Equal<typeof tp, number[]>>;
  const fpp = await filterParallel([1], { pool: 2 }, async (el): Promise<boolean> => el > 0);
  type _filterPar = Expect<Equal<typeof fpp, number[]>>;
  const fp = await findParallel([1], { pool: 2 }, async (el): Promise<boolean> => el > 0);
  type _findPar = Expect<Equal<typeof fp, number | undefined>>;

  // ===== timeout / setImmediate =====
  const to = timeout(1);
  const si = setImmediate();
  type _timeout = Expect<Equal<typeof to, Promise<void>>>;
  type _setImmediate = Expect<Equal<typeof si, Promise<void>>>;
  await to;
  await si;

  // ===== default export =====
  type _keys = Expect<
    Equal<
      keyof typeof promise_mtd,
      | 'forEach' | 'forEachParallel'
      | 'map' | 'mapParallel'
      | 'reduce' | 'reduceParallel'
      | 'transform' | 'transformParallel'
      | 'filter' | 'filterParallel'
      | 'find' | 'findParallel'
      | 'while_' | 'retry' | 'all' | 'timeout' | 'setImmediate'
    >
  >;
  type _defMap = Expect<Equal<typeof promise_mtd.map, typeof map>>;
  type _defRetry = Expect<Equal<typeof promise_mtd.retry, typeof retry>>;
}

async function negative(): Promise<void> {
  // ===== map =====
  // @ts-expect-error map requires a Promise-returning handler
  map([1], (el: number): number => el);
  // @ts-expect-error data must be an array
  map({ a: 1 }, async (el: number): Promise<number> => el);

  // ===== mapParallel =====
  // @ts-expect-error params.pool must be a number
  mapParallel([1], { pool: '2' }, async (el: number): Promise<number> => el);
  // @ts-expect-error params.pool is required
  mapParallel([1], {}, async (el: number): Promise<number> => el);

  // ===== find =====
  const f = await find([1, 2], async (el): Promise<boolean> => el > 1);
  // @ts-expect-error result is number | undefined, not number
  const bad: number = f;

  // ===== while_ =====
  // @ts-expect-error async-check overload of while_ takes no handler argument
  while_(async () => true, async () => {});
  // @ts-expect-error limit must be a number
  while_(() => true, async () => {}, { limit: '2' });
  // @ts-expect-error handler of the first overload must return a Promise
  while_(() => true, () => {});

  // ===== retry =====
  const retried = retry(async (a: number): Promise<number> => a);
  // @ts-expect-error argument must be a number
  retried('x');
  // @ts-expect-error fn must return a Promise
  retry(() => 1);
  // @ts-expect-error legacy key attemp is not supported, use attempt
  retry(async (a: number): Promise<number> => a, { attemp: 3 });

  // ===== reduce =====
  // @ts-expect-error initialValue must match the handler's accumulator type
  reduce([1, 2], async (acc: number, cur: number): Promise<number> => acc + cur, 'str');
  // @ts-expect-error without initialValue the accumulator is the element type
  reduce(['a'], async (acc: number, cur: string): Promise<number> => acc + cur.length);

  // ===== timeout =====
  // @ts-expect-error ms must be a number
  timeout('1');
}

void positive;
void negative;
