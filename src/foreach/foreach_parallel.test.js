
const { forEachParallel } = require('../../index.js');

describe('forEachParallel', function () {

  it('call with pool = 3', async function () {
    const list = [6,1,3, 0.5, 7];

    const result = [];
    await forEachParallel(list, { pool: 3 }, function (el) {
      return new Promise((resolve) => {
        setTimeout(() => {
          result.push(el);
          resolve(el);
        }, el*1000);
      });
    });
    expect(result).toEqual([1, 0.5, 3, 6, 7]);
  });

  it('resolves void even if handler returns value', async function () {
    const result = await forEachParallel([1, 2, 3], { pool: 2 }, function (el) {
      return Promise.resolve(el * 10);
    });
    expect(result).toBeUndefined();
  });

  it('pass correct index to handler', async function () {
    const seen = [];
    await forEachParallel(['a', 'b', 'c'], { pool: 1 }, function (el, i) {
      seen.push([el, i]);
      return Promise.resolve();
    });
    expect(seen).toEqual([['a', 0], ['b', 1], ['c', 2]]);
  });

  it('call without pool', async function () {

    await expect(async () => { return await forEachParallel([6, 1, 3, 0.5, 7], function (el) {
      return new Promise((resolve) => {
        setTimeout(() => {
          resolve();
        }, el * 1000);
      });
    })}).rejects.toThrow(Error);
  });


});