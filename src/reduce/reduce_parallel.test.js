const { reduceParallel, timeout } = require('../../index.js');

describe('reduceParallel', function () {

  it('sum with default combine', async function () {
    const result = await reduceParallel([1, 2, 3, 4], { pool: 2 }, function (el) {
      return new Promise((resolve) => {
        setTimeout(() => {
          resolve(el * 2);
        }, (5 - el) * 100);
      });
    }, 0);
    expect(result).toBe(20);
  });

  it('fold in order of input regardless of completion order', async function () {
    const fold_order = [];
    const completion_order = [];
    const deferreds = [0, 1, 2, 3].map(() => {
      let resolve;
      const promise = new Promise((res) => { resolve = res; });
      return { promise, resolve };
    });
    const resultPromise = reduceParallel([4, 3, 2, 1], {
      pool: 4,
      combine: (acc, partial) => {
        fold_order.push(partial);
        return acc + partial;
      },
    }, function (el, i) {
      return deferreds[i].promise.then(() => {
        completion_order.push(i);
        return el;
      });
    }, '');
    await new Promise((resolve) => setImmediate(resolve));
    [3, 2, 1, 0].forEach(i => deferreds[i].resolve());
    const result = await resultPromise;
    expect(result).toBe('4321');
    expect(fold_order).toEqual([4, 3, 2, 1]);
    expect(completion_order).toEqual([3, 2, 1, 0]);
  });

  it('custom combine', async function () {
    const result = await reduceParallel([1, 2, 3], {
      pool: 2,
      combine: (acc, partial, i) => acc.concat([{ i, value: partial }]),
    }, async function (el) {
      await timeout(10);
      return el * 10;
    }, []);
    expect(result).toEqual([
      { i: 0, value: 10 },
      { i: 1, value: 20 },
      { i: 2, value: 30 },
    ]);
  });

  it('handler is not called more than pool at once', async function () {
    let active = 0;
    let max_active = 0;
    await reduceParallel([1, 2, 3, 4, 5, 6], { pool: 2 }, function (el) {
      active++;
      max_active = Math.max(max_active, active);
      return timeout(20).then(() => {
        active--;
        return el;
      });
    }, 0);
    expect(max_active).toBeLessThanOrEqual(2);
  });

  it('empty array resolves to initialValue', async function () {
    const result = await reduceParallel([], { pool: 2 }, async function (el) {
      return el;
    }, 42);
    expect(result).toBe(42);
  });

  it('error in handler rejects', async function () {
    await expect(reduceParallel([1, 2, 3], { pool: 2 }, function (el) {
      return el === 2 ? Promise.reject(new Error('STOP')) : Promise.resolve(el);
    }, 0)).rejects.toThrow('STOP');
  });

  it('call without pool', async function () {
    await expect(async () => {
      return await reduceParallel([1, 2, 3], function (el) {
        return Promise.resolve(el);
      }, 0);
    }).rejects.toThrow(Error);
  });

  it('call with invalid pool', async function () {
    await expect(async () => {
      return await reduceParallel([1, 2, 3], { pool: -1 }, function (el) {
        return Promise.resolve(el);
      }, 0);
    }).rejects.toThrow('required pool, got: -1');
  });

});
