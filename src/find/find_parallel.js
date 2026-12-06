'use strict';

/**
 * findParallel
 * @param  {Array<any>} data
 * @param  {{ pool: number }} params
 * @param  {function(el, i): Promise } promise_handler
 * @return {Promise}
 */
module.exports = function (data, params, promise_handler) {
  let pool;
  pool = params && params.pool;

  if (!Number.isInteger(pool) || pool < 1) {
    throw new Error('required pool, got: ' + pool);
  }

  let bestIndex = -1;
  let stop = false;
  const handler = (res, index) => {
    if (res && (bestIndex === -1 || index < bestIndex)) {
      bestIndex = index;
      stop = true;
    }
  };

  const next = () => {
    if (stop) {
      return;
    } else if (current < data.length) {
      const el = data[current];
      let index = current;
      current++;
      return promise_handler(el, index).then(res => handler(res, index)).then(next);
    } else {
      return;
    }
  };


  let current = pool;
  const arr = [];
  for (let i = 0, l = data.length; i < l; i++) {
    if (i < pool) {
      arr.push(
        Promise.resolve().then(() => promise_handler(data[i], i)).then(res => handler(res, i)).then(next)
      );
    } else {
      break;
    }
  }

  return Promise.all(arr).then(() => bestIndex === -1 ? undefined : data[bestIndex]);
};
