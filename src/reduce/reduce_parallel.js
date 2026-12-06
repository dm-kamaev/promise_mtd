'use strict';

/**
 * reduceParallel - handler is called in parallel with limit of pool, result of handler is folded into accumulator in order of input
 * @param  {Array<any>} data
 * @param  {{ pool: number, combine?: function(acc, partial, index) }} params
 * @param  {function(el, i): Promise<any>} promise_handler - returns partial value
 * @param  {any} initialValue
 * @return {Promise<any>}
 */
module.exports = function (data, params, promise_handler, initialValue) {
  let pool;
  pool = params && params.pool;

  if (!Number.isInteger(pool) || pool < 1) {
    throw new Error('required pool, got: ' + pool);
  }
  const combine = (params && params.combine) || ((acc, partial) => acc + partial);
  const list = new Array(data.length);
  const set_result = (res, i) => {
    list[i] = res;
  };
  const next = () => {
    if (current < data.length) {
      var d = data[current];
      let index = current;
      current++;
      return promise_handler(d, index).then((res) => set_result(res, index)).then(next);
    } else {
      return;
    }
  };

  var current = pool;
  var arr = [];
  for (let i = 0, l = data.length; i < l; i++) {
    if (i < pool) {
      arr.push(
        Promise.resolve().then(() => promise_handler(data[i], i)).then((res) => set_result(res, i)).then(next)
      );
    } else {
      break;
    }
  }
  return Promise.all(arr).then(() => {
    // fold partial values into accumulator sequentially in order of input
    let acc = initialValue;
    for (let i = 0, l = list.length; i < l; i++) {
      acc = combine(acc, list[i], i);
    }
    return acc;
  });
};
