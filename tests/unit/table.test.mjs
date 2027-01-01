import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { SE, ACT, SEACT, can, why } = require('../../src/shared/table.js');

test('SE defines all four seasons plus calm default', () => {
  for (const k of ['spring', 'summer', 'autumn', 'winter', '']) {
    assert.ok(Array.isArray(SE[k]) && SE[k].length === 2, `missing SE entry for "${k}"`);
  }
  assert.ok(ACT.crow && ACT.veg && ACT.snail);
  assert.ok(SEACT.spring && SEACT.summer && SEACT.autumn && SEACT.winter);
});

test('can() enforces sowing and winter restrictions', () => {
  const base = { room: true, E: { veg: 1 }, can: { crow: true, w_snow: true }, se: { w: false } };
  assert.equal(can('sow:cabbage', base), true);
  assert.equal(can('sow:cabbage', { ...base, room: false }), false);
  assert.equal(can('sow:cabbage', { ...base, E: { veg: 0 } }), false);
  assert.equal(can('sow:cabbage', { ...base, se: { w: true } }), false);
  assert.equal(can('crow', base), true);
  assert.equal(can('bath', base), false);
});

test('why() explains resting, winter, and missing preconditions', () => {
  const winter = { se: { w: true } };
  assert.equal(why('crow', {}, true), '都在休息');
  assert.equal(why('crow', winter, false), '冬天做不了');
  assert.equal(why('w_snow', winter, false), '还没到，或者正下着');
  assert.equal(why('sow:cabbage', {}, false), '菜已经种满了');
});
