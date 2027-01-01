import test from 'node:test';
import assert from 'node:assert/strict';
import os from 'node:os';
import path from 'node:path';
import Module from 'node:module';
import { createRequire } from 'node:module';

// Stub 'electron' so src/main/config.js can be unit-tested in plain Node without launching Electron.
const origLoad = Module._load;
Module._load = function (request, parent, isMain) {
  if (request === 'electron') {
    return {
      app: {
        getPath: name => path.join(os.tmpdir(), `deskpet-unit-${name}`),
      },
    };
  }
  return origLoad.apply(this, arguments);
};

const require = createRequire(import.meta.url);
const { ODDS, RULE, RM, okDraw, okW } = require('../../src/main/config.js');
Module._load = origLoad;

test('default config constants contain expected keys and finite numbers', () => {
  for (const group of [ODDS, RULE, RM]) {
    const entries = Object.entries(group);
    assert.ok(entries.length > 0);
    for (const [k, v] of entries) {
      assert.ok(Number.isFinite(v), `expected finite number for ${k}`);
    }
  }
});

test('okDraw validates distribution payloads strictly', () => {
  const valid = { d: 'norm', a: 1, b: 10, m: 5, w: 2, nu: 4, sk: 0, al: 2, be: 5 };
  assert.equal(okDraw(valid), true);
  assert.equal(okDraw({ ...valid, d: 'invalid' }), false);
  assert.equal(okDraw({ ...valid, b: 0 }), false);
  assert.equal(okDraw({ ...valid, nu: Number.NaN }), false);
  assert.equal(okDraw(null), null);
});

test('okW validates weight arrays strictly', () => {
  assert.equal(okW([50, 35, 15]), true);
  assert.equal(okW([100, 0]), true);
  assert.equal(okW([100]), false);
  assert.equal(okW([1, 2, 3, 4, 5, 6, 7, 8, 9]), false);
  assert.equal(okW([50, -1]), false);
  assert.equal(okW([50, Number.NaN]), false);
  assert.equal(okW('not-array'), false);
});
