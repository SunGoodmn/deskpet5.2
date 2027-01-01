import test from 'node:test';
import assert from 'node:assert/strict';
import Module from 'node:module';
import { createRequire } from 'node:module';

const origLoad = Module._load;
Module._load = function (request) {
  if (request === 'electron') {
    return { app: { getVersion: () => '5.2.0' }, dialog: {}, net: {}, shell: {} };
  }
  return origLoad.apply(this, arguments);
};

const require = createRequire(import.meta.url);
const { parseVersion, isNewerVersion } = require('../../src/main/updater.js');
Module._load = origLoad;

test('parseVersion normalizes v-prefixed semver strings', () => {
  assert.deepEqual(parseVersion('v5.2.1'), [5, 2, 1]);
  assert.deepEqual(parseVersion('5.2.0'), [5, 2, 0]);
  assert.deepEqual(parseVersion('v6.0'), [6, 0]);
});

test('isNewerVersion compares major, minor, and patch accurately', () => {
  assert.equal(isNewerVersion('5.2.1', '5.2.0'), true);
  assert.equal(isNewerVersion('v5.3.0', '5.2.9'), true);
  assert.equal(isNewerVersion('6.0.0', '5.9.9'), true);
  assert.equal(isNewerVersion('5.2.0', '5.2.0'), false);
  assert.equal(isNewerVersion('5.1.9', '5.2.0'), false);
});
