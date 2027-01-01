import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const {
  ACTIVE_MS,
  CALM_IDLE_MS,
  BATTERY_ACTIVE_MS,
  BATTERY_IDLE_MS,
  REST_HIDDEN_MS,
  IDLE_THRESHOLD_MS,
  computeTickInterval,
  createCursorIdleTracker,
} = require('../../src/main/tick-scheduler.js');

test('computeTickInterval handles suspend, rest/hidden, battery, and AC idle states', () => {
  assert.equal(computeTickInterval({ rest: false, hidden: false, idleMs: 0, suspended: true }), null);
  assert.equal(computeTickInterval({ rest: true, hidden: false, idleMs: 0 }), REST_HIDDEN_MS);
  assert.equal(computeTickInterval({ rest: false, hidden: true, idleMs: 0 }), REST_HIDDEN_MS);
  assert.equal(computeTickInterval({ rest: false, hidden: false, idleMs: 0, onBattery: false }), ACTIVE_MS);
  assert.equal(computeTickInterval({ rest: false, hidden: false, idleMs: IDLE_THRESHOLD_MS, onBattery: false }), CALM_IDLE_MS);
  assert.equal(computeTickInterval({ rest: false, hidden: false, idleMs: 0, onBattery: true }), BATTERY_ACTIVE_MS);
  assert.equal(computeTickInterval({ rest: false, hidden: false, idleMs: IDLE_THRESHOLD_MS, onBattery: true }), BATTERY_IDLE_MS);
});

test('createCursorIdleTracker resets on movement and accumulates when stationary', () => {
  let t = 1000;
  const tracker = createCursorIdleTracker(() => t);
  assert.equal(tracker.sample(100, 200), 0);
  t = 2500;
  assert.equal(tracker.sample(100, 200), 1500);
  t = 4500;
  assert.equal(tracker.sample(100, 200), 3500);
  t = 4600;
  assert.equal(tracker.sample(101, 200), 0);
});
