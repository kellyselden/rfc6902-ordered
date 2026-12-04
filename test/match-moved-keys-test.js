'use strict';

const { describe } = require('./helpers/mocha');
const { expect } = require('./helpers/chai');
const matchMovedKeys = require('../src/match-moved-keys');

function test({
  json,
  fromJson,
  toJson,
  expected,
}) {
  matchMovedKeys(json, fromJson, toJson);

  expect(JSON.stringify(json)).to.equal(JSON.stringify(expected));
}

describe(matchMovedKeys, function() {
  it('reorders', function() {
    test({
      json: {
        test1: 1,
        test2: 1,
      },
      fromJson: {
        test1: 1,
        test2: 1,
      },
      toJson: {
        test2: 1,
        test1: 1,
      },
      expected: {
        test2: 1,
        test1: 1,
      },
    });
  });

  it('reorders nested', function() {
    test({
      json: {
        test: {
          test1: 1,
          test2: 1,
        },
      },
      fromJson: {
        test: {
          test1: 1,
          test2: 1,
        },
      },
      toJson: {
        test: {
          test2: 1,
          test1: 1,
        },
      },
      expected: {
        test: {
          test2: 1,
          test1: 1,
        },
      },
    });
  });

  it('reorders with missing key in top of "my"', function() {
    test({
      json: {
        test1: 1,
        test2: 1,
      },
      fromJson: {
        test3: 1,
        test1: 1,
        test2: 1,
      },
      toJson: {
        test3: 1,
        test2: 1,
        test1: 1,
      },
      expected: {
        test2: 1,
        test1: 1,
      },
    });
  });

  it('reorders with missing key in middle of "my"', function() {
    test({
      json: {
        test1: 1,
        test2: 1,
      },
      fromJson: {
        test1: 1,
        test3: 1,
        test2: 1,
      },
      toJson: {
        test2: 1,
        test3: 1,
        test1: 1,
      },
      expected: {
        test2: 1,
        test1: 1,
      },
    });
  });

  it('reorders with missing key in bottom of "my"', function() {
    test({
      json: {
        test1: 1,
        test2: 1,
      },
      fromJson: {
        test1: 1,
        test2: 1,
        test3: 1,
      },
      toJson: {
        test2: 1,
        test1: 1,
        test3: 1,
      },
      expected: {
        test2: 1,
        test1: 1,
      },
    });
  });

  it('doesn\'t break if key missing from "from"', function() {
    test({
      json: {
        test1: 1,
        test2: 1,
      },
      fromJson: {
        test1: 1,
        test2: 1,
      },
      toJson: {
        test2: 1,
        test1: 1,
        test3: 1,
      },
      expected: {
        test2: 1,
        test1: 1,
      },
    });
  });

  it('doesn\'t break if key missing from "to"', function() {
    test({
      json: {
        test1: 1,
        test2: 1,
      },
      fromJson: {
        test1: 1,
        test2: 1,
        test3: 1,
      },
      toJson: {
        test2: 1,
        test1: 1,
      },
      expected: {
        test2: 1,
        test1: 1,
      },
    });
  });

  it('uses value from "my"', function() {
    test({
      json: {
        test1: 1,
        test2: 1,
      },
      fromJson: {
        test1: 2,
        test2: 2,
      },
      toJson: {
        test2: 2,
        test1: 2,
      },
      expected: {
        test2: 1,
        test1: 1,
      },
    });
  });

  it('preserves complicated ordering', function() {
    test({
      json: {
        test1: 1,
        test6: 1,
        test4: 1,
        test2: 1,
        test10: 1,
        test8: 1,
        test0: 1,
      },
      fromJson: {
        test1: 1,
        test3: 1,
        test5: 1,
        test2: 1,
        test7: 1,
        test9: 1,
        test0: 1,
      },
      toJson: {
        test1: 1,
        test3: 1,
        test4: 1,
        test5: 1,
        test2: 1,
        test7: 1,
        test8: 1,
        test9: 1,
        test0: 1,
      },
      expected: {
        test1: 1,
        test6: 1,
        test4: 1,
        test2: 1,
        test10: 1,
        test8: 1,
        test0: 1,
      },
    });
  });

  it('inserted but matching - 1', function() {
    test({
      json: {
        test1: 1,
        test2: 1,
        test3: 1,
        test4: 1,
      },
      fromJson: {
        test3: 1,
        test4: 1,
      },
      toJson: {
        test1: 1,
        test3: 1,
        test4: 1,
      },
      expected: {
        test1: 1,
        test2: 1,
        test3: 1,
        test4: 1,
      },
    });
  });

  it('inserted but matching - 2', function() {
    test({
      json: {
        test1: 1,
        test2: 1,
        test3: 1,
        test4: 1,
        test5: 1,
      },
      fromJson: {
        test2: 1,
        test4: 1,
        test5: 1,
      },
      toJson: {
        test1: 1,
        test2: 1,
        test4: 1,
        test5: 1,
      },
      expected: {
        test1: 1,
        test2: 1,
        test3: 1,
        test4: 1,
        test5: 1,
      },
    });
  });

  it('inserted but matching - 3', function() {
    test({
      json: {
        test1: 1,
        test2: 1,
        test3: 1,
      },
      fromJson: {
        test3: 1,
      },
      toJson: {
        test1: 1,
        test3: 1,
      },
      expected: {
        test1: 1,
        test2: 1,
        test3: 1,
      },
    });
  });
});
