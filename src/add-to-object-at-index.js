'use strict';

function define(obj, key, value) {
  Object.defineProperty(obj, key, {
    value,
    enumerable: true,
    configurable: true,
    writable: true,
  });
}

function addToObjectAtIndex(obj, key, value, index) {
  let result = {};
  let keys = Object.keys(obj);

  for (let i = 0; i < keys.length; i++) {
    if (i === index) {
      define(result, key, value);
    }

    let k = keys[i];
    define(result, k, obj[k]);
  }

  if (index === keys.length) {
    define(result, key, value);
  }

  // mutate the original object because it is already linked
  // somewhere in the JSON tree
  for (let key of Object.keys(obj)) {
    delete obj[key];
  }

  for (let key of Object.keys(result)) {
    define(obj, key, result[key]);
  }
}

module.exports = addToObjectAtIndex;
