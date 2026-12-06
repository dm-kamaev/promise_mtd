'use strict';

/**
 * transformParallel
 * @param  {Array<any>} data
 * @param  {{ pool: number }} params
 * @param  {function(el, i): Promise } promise_handler]
 * @return {Promise}
 */
module.exports = function (data, params, promise_handler) {
  let pool;
  pool = params && params.pool;

  if (!Number.isInteger(pool) || pool < 1) {
    throw new Error('required pool, got: ' + pool);
  }
  const list = new Array(data.length);
  const handler = (res, i) => {
    if (res !== undefined && res !== null) {
      list[i] = res;
    }
  };
  const next = () => {
    if (current < data.length) {
      var d = data[current];
      let index = current;
      current++;
      return promise_handler(d, index).then(res => handler(res, index)).then(next);
    } else {
      return;
    }
  };

  var current = pool;
  var arr = [];
  for (let i = 0, l = data.length; i < l; i++) {
    if (i < pool) {
      arr.push(
        Promise.resolve().then(() => promise_handler(data[i], i)).then(res => handler(res, i)).then(next)
      );
    } else {
      break;
    }
  }
  return Promise.all(arr).then(() => {
    // compact kept values in place: drop holes (skipped), keep order of input
    let k = 0;
    for (let i = 0, l = list.length; i < l; i++) {
      if (i in list) {
        list[k++] = list[i];
      }
    }
    list.length = k;
    return list;
  });
};
