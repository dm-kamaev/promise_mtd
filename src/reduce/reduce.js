'use strict';

/**
 * reduce –– call promise step by step, and push res in array
 * @param  {Array<any>} data
 * @param  {function(previousValue, currentValue, index, array)}
 * @param  {any} [initialValue] - if not passed then first element of data is used as initial value and iteration starts from second element (like Array.prototype.reduce)
 * @return {Promise<any>}
 */
module.exports = function (data, promiseHandler, initialValue) {
  var has_initial = arguments.length > 2;
  if (!has_initial && data.length === 0) {
    throw new TypeError('Reduce of empty array with no initial value');
  }
  var result = has_initial ? initialValue : data[0];
  var start = Promise.resolve();
  for (let i = has_initial ? 0 : 1, l = data.length; i < l; i++) {
    start = start.then(() => {
      return promiseHandler(result, data[i], i, data);
    }).then(temp => {
      return result = temp;
    });
  }
  return start.then(() => result);
};

