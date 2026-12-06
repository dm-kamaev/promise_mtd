'use strict';

const timeout = require('../timeout/timeout.js');

/*
TODO:
Perhaps it's worth implementing algorithm "increasing timeout":
Given: attempt = 3, step = 100ms
attempt = 1, timeout = 1 * 100ms
attempt = 2, timeout = 2 * 100ms
attempt = 3, timeout = 3 * 100ms
*/

/**
 * retry
 * @param  {AsyncFunction} fn
 * @param  {{ [attempt=2]: number, [delay]: { ms: number }, [ifError]: Error }} settings: ifError - if parameter not exist then intercept all errors and make retry. If exist check type error via instanceof
 * @return {Function} - wrapper which calls fn and repeats calling if fn returns an error
 */
module.exports = function (fn, settings) {
  settings = settings || {};
  const attempt = Number.isInteger(settings.attempt) ? settings.attempt : 2;
  const delay_ms = (settings.delay && settings.delay.ms) || null;
  const ifError = settings.ifError;

  return function (...argv) {
    let failed = 0;
    const run = () => {
      return Promise.resolve().then(() => fn.apply(this, argv)).catch(err => {
        if (ifError && !(err instanceof ifError)) {
          throw err;
        }
        failed++;
        if (failed >= attempt) {
          throw err;
        }
        return Promise.resolve().then(() => {
          if (delay_ms) {
            return timeout(delay_ms);
          }
        }).then(run);
      });
    };
    return run();
  };
}
