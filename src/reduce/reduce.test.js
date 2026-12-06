
const { reduce } = require('../../index.js');

describe('reduce', function () {

  it('sum up numbers', async function () {
    var result = await reduce([0, 1, 2, 3, 4], function (previousValue, currentValue, index, array) {
        return new Promise((resolve) => {
          setTimeout(() => {
            resolve(previousValue + currentValue);
          }, currentValue*1000);
        });
      }, 0);
    expect(result).toEqual(10);
  });

  it('without initialValue first element is used as initial value', async function () {
    var result = await reduce([0, 1, 2, 3, 4], async function (previousValue, currentValue, index, array) {
      return previousValue + currentValue;
    });
    expect(result).toEqual(10);
  });

  it('without initialValue iteration starts from second element', async function () {
    var seen = [];
    await reduce(['a', 'b', 'c'], async function (previousValue, currentValue, index, array) {
      seen.push([previousValue, currentValue, index]);
      return currentValue;
    });
    expect(seen).toEqual([['a', 'b', 1], ['b', 'c', 2]]);
  });

  it('empty array without initialValue throws TypeError', function () {
    expect(() => reduce([], async function (previousValue, currentValue) {
      return previousValue + currentValue;
    })).toThrow(TypeError);
  });

  it('empty array with initialValue resolves to initialValue', async function () {
    var result = await reduce([], async function (previousValue, currentValue) {
      return previousValue + currentValue;
    }, 42);
    expect(result).toBe(42);
  });

});