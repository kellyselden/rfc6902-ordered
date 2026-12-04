'use strict';

const debug = require('debug')('rfc6902-ordered');
const addToObjectAtIndex = require('./add-to-object-at-index');

function finder(indexInTo, toKeys, myKeys) {
  return function find(direction) {
    for (
      let toIndex = indexInTo + (direction ? 1 : -1);
      toIndex >= 0 && toIndex < toKeys.length;
      toIndex += direction ? 1 : -1
    ) {
      let referenceKey = toKeys[toIndex];

      let myIndex = myKeys.indexOf(referenceKey);
      if (myIndex !== -1) {
        return myIndex + (direction ? 0 : 1);
      }
    }

    return -1;
  };
}

function matchMovedKeys(json, fromJson, toJson) {
  let myKeys = Object.keys(json);
  let fromKeys = Object.keys(fromJson);
  let toKeys = Object.keys(toJson);

  for (let i = 0; i < toKeys.length; i++) {
    let key = toKeys[i];
    let indexInMy = myKeys.indexOf(key);
    let indexInFrom = fromKeys.indexOf(key);
    let indexInTo = toKeys.indexOf(key);

    if (indexInMy === -1) {
      continue;
    }
    if (indexInFrom === -1) {
      continue;
    }

    let myKey = json[key];
    let fromKey = fromJson[key];
    let toKey = toJson[key];

    if (![myKey, fromKey, toKey].filter(key => typeof key !== 'object').length) {
      matchMovedKeys(myKey, fromKey, toKey);
    }

    if (indexInFrom === indexInTo) {
      continue;
    }

    // if the nearest matching keys are still above and below accordingly, skip
    let upIndexInMy = -1;
    let downIndexInMy = -1;
    for (let upToKey of toKeys.slice(0, indexInTo).reverse()) {
      upIndexInMy = myKeys.indexOf(upToKey);
      if (upIndexInMy !== -1) {
        break;
      }
    }
    for (let downToKey of toKeys.slice(indexInTo + 1)) {
      downIndexInMy = myKeys.indexOf(downToKey);
      if (downIndexInMy !== -1) {
        break;
      }
    }
    if ((upIndexInMy === -1 || upIndexInMy < indexInMy) && (downIndexInMy === -1 || downIndexInMy > indexInMy)) {
      continue;
    }

    let value = json[key];

    delete json[key];

    let _myKeys = Object.keys(json);

    let find = finder(indexInTo, toKeys, _myKeys);

    let upIndex = find(false);
    let downIndex = find(true);
    let newIndex;
    if (upIndex === -1 && downIndex === -1) {
      debug(`"${key}": no reference key for ordering was found`);
      newIndex = _myKeys.length;
    } else if (upIndex === -1) {
      newIndex = downIndex;
    } else if (downIndex === -1) {
      newIndex = upIndex;
    } else {
      let upDiff = indexInMy - upIndex;
      let downDiff = downIndex - indexInMy;
      if (upDiff <= downDiff) {
        newIndex = upIndex;
      } else {
        newIndex = downIndex;
      }
    }

    addToObjectAtIndex(json, key, value, newIndex);
  }
}

module.exports = matchMovedKeys;
