import { describe } from './helpers/mocha.js';
import { expect } from './helpers/chai.js';
import * as rfc6902 from '../src/index.js';
import upstreamRfc6902 from 'rfc6902';

const {
  applyPatch,
} = rfc6902;

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

describe(applyPatch, function() {
  function test({
    json,
    patch,
    fromJson,
    toJson,
    expected,
  }) {
    let patchClone = clone(patch);

    let result = applyPatch(...[json, patch, fromJson, toJson].filter(Boolean));

    expect(JSON.stringify(json)).to.equal(JSON.stringify(expected));

    expect(patch, 'it does not mutate your patch').to.deep.equal(patchClone);

    return result;
  }

  it('works in the beginning', function() {
    test({
      json: {
        test6: 1,
        test1: 1,
        test2: 1,
      },
      patch: [
        { op: 'add', path: '/test4', value: 1 },
      ],
      fromJson: {
        test3: 1,
        test5: 1,
        test1: 1,
        test2: 1,
      },
      toJson: {
        test3: 1,
        test4: 1,
        test5: 1,
        test1: 1,
        test2: 1,
      },
      expected: {
        test6: 1,
        test4: 1,
        test1: 1,
        test2: 1,
      },
    });
  });

  it('works in the middle', function() {
    test({
      json: {
        test1: 1,
        test6: 1,
        test2: 1,
      },
      patch: [
        { op: 'add', path: '/test4', value: 1 },
      ],
      fromJson: {
        test1: 1,
        test3: 1,
        test5: 1,
        test2: 1,
      },
      toJson: {
        test1: 1,
        test3: 1,
        test4: 1,
        test5: 1,
        test2: 1,
      },
      expected: {
        test1: 1,
        test6: 1,
        test4: 1,
        test2: 1,
      },
    });
  });

  it('works at the end', function() {
    test({
      json: {
        test1: 1,
        test2: 1,
        test6: 1,
      },
      patch: [
        { op: 'add', path: '/test4', value: 1 },
      ],
      fromJson: {
        test1: 1,
        test2: 1,
        test3: 1,
        test5: 1,
      },
      toJson: {
        test1: 1,
        test2: 1,
        test3: 1,
        test4: 1,
        test5: 1,
      },
      expected: {
        test1: 1,
        test2: 1,
        test4: 1,
        test6: 1,
      },
    });
  });

  it('handles multiple patch', function() {
    test({
      json: {
        test1: 1,
        test6: 1,
        test2: 1,
        test10: 1,
        test0: 1,
      },
      patch: [
        { op: 'add', path: '/test4', value: 1 },
        { op: 'add', path: '/test8', value: 1 },
      ],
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

  it('handles nested objects', function() {
    test({
      json: {
        test: {
          test1: 1,
          test6: 1,
          test2: 1,
        },
      },
      patch: [
        { op: 'add', path: '/test/test4', value: 1 },
      ],
      fromJson: {
        test: {
          test1: 1,
          test3: 1,
          test5: 1,
          test2: 1,
        },
      },
      toJson: {
        test: {
          test1: 1,
          test3: 1,
          test4: 1,
          test5: 1,
          test2: 1,
        },
      },
      expected: {
        test: {
          test1: 1,
          test6: 1,
          test4: 1,
          test2: 1,
        },
      },
    });
  });

  it('you don\'t have the parent object of an add', function() {
    test({
      json: {
      },
      patch: [
        { op: 'add', path: '/test/test', value: 1 },
      ],
      fromJson: {
        test: {
        },
      },
      toJson: {
        test: {
          test: 1,
        },
      },
      expected: {
      },
    });
  });

  it('replaces our property with an add', function() {
    test({
      json: {
        test: {
          foo: 1,
        },
      },
      patch: [
        { op: 'add', path: '/test', value: { bar: 2 } },
      ],
      fromJson: {
      },
      toJson: {
        test: {
          bar: 2,
        },
      },
      expected: {
        test: {
          bar: 2,
        },
      },
    });
  });

  it('performs upstream options as well', function() {
    test({
      json: {
        test1: 1,
        test2: [1],
      },
      patch: [
        { op: 'add', path: '/test2/-', value: 2 },
        { op: 'remove', path: '/test1' },
      ],
      fromJson: {
        test1: 1,
        test2: [1],
        ignored: 1,
      },
      toJson: {
        test2: [1, 2],
        ignored: 1,
      },
      expected: {
        test2: [1, 2],
      },
    });
  });

  it('reorders keys that were moved, not added', function() {
    test({
      json: {
        test1: 1,
        test2: 1,
      },
      patch: [
      ],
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

  it('re-exports rfc6902', function() {
    for (let key of Object.keys(upstreamRfc6902)) {
      if (key === 'applyPatch') {
        continue;
      }

      expect(rfc6902[key]).to.equal(upstreamRfc6902[key]);
    }
  });

  it('applies patches without ordering arguments', function() {
    let result = test({
      json: {
        a: 1,
      },
      patch: [
        { op: 'add', path: '/b', value: 2 },
      ],
      expected: {
        a: 1,
        b: 2,
      },
    });

    expect(result).to.deep.equal([null]);
  });

  it('applies patches when only the source ordering argument is provided', function() {
    let result = test({
      json: {
        a: 1,
      },
      patch: [
        { op: 'add', path: '/b', value: 2 },
      ],
      fromJson: {
        a: 1,
      },
      expected: {
        a: 1,
        b: 2,
      },
    });

    expect(result).to.deep.equal([null]);
  });

  it('returns patch errors without ordering arguments', function() {
    let result = test({
      json: {
        a: 1,
      },
      patch: [
        { op: 'remove', path: '/missing' },
      ],
      expected: {
        a: 1,
      },
    });

    expect(result[0]).to.be.instanceOf(Error);
  });

  it('handles an empty patch without ordering arguments', function() {
    let result = test({
      json: {
        a: 1,
      },
      patch: [
      ],
      expected: {
        a: 1,
      },
    });

    expect(result).to.deep.equal([]);
  });

  it('does not pollute Object.prototype', function() {
    try {
      test({
        json: {},
        patch: [
          { op: 'add', path: '/__proto__/polluted', value: true },
        ],
        fromJson: {},
        toJson: JSON.parse('{"__proto__":{"polluted":true}}'),
        expected: {},
      });

      expect({}.polluted).to.be.undefined;
    } finally {
      delete Object.prototype.polluted;
    }
  });

  it('handles __proto__ as an ordinary property', function() {
    let json = {};

    test({
      json,
      patch: [
        { op: 'add', path: '/__proto__', value: { safe: true } },
      ],
      fromJson: {},
      toJson: JSON.parse('{"__proto__":{"safe":true}}'),
      expected: JSON.parse('{"__proto__":{"safe":true}}'),
    });

    expect(json).to.have.own.property('__proto__');
    expect(json.__proto__.safe).to.equal(true);
    expect({}.safe).to.be.undefined;
  });
});
