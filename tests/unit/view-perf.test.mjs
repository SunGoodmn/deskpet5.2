import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { createDomDiff, createKeyCache, createFrameScheduler } = require('../../src/world/view-perf.js');

test('createDomDiff skips redundant innerHTML, attribute, and style writes', () => {
  let htmlWrites = 0;
  let attrWrites = 0;
  let styleWrites = 0;

  const node = {
    _html: '',
    set innerHTML(v) { htmlWrites++; this._html = v; },
    get innerHTML() { return this._html; },
    setAttribute() { attrWrites++; },
    style: new Proxy({}, {
      set(target, prop, val) { styleWrites++; target[prop] = val; return true; },
    }),
  };

  const dom = createDomDiff(id => (id === 'sn' ? node : null));

  assert.equal(dom.setHtml('sn', '<g/>'), true);
  assert.equal(dom.setHtml('sn', '<g/>'), false);
  assert.equal(dom.setHtml('sn', '<g id="2"/>'), true);
  assert.equal(htmlWrites, 2);

  assert.equal(dom.setAttr('sn', 'transform', 'scale(1)'), true);
  assert.equal(dom.setAttr('sn', 'transform', 'scale(1)'), false);
  assert.equal(attrWrites, 1);

  assert.equal(dom.setStyle('sn', 'opacity', '0.5'), true);
  assert.equal(dom.setStyle('sn', 'opacity', '0.5'), false);
  assert.equal(styleWrites, 1);
});

test('setSvgTransformGroup updates transform attribute in place without rebuilding innerHTML', () => {
  let htmlWrites = 0;
  let lastTransform = '';
  const child = {
    setAttribute(name, val) {
      if (name === 'transform') lastTransform = val;
    },
  };
  const node = {
    firstChild: null,
    set innerHTML(v) {
      htmlWrites++;
      this.firstChild = v ? child : null;
    },
  };

  const dom = createDomDiff(() => node);
  assert.equal(dom.setSvgTransformGroup('sn', '<g transform="translate(10 20)"><path d="M0 0"/></g>'), true);
  assert.equal(htmlWrites, 1);

  // Move only: should mutate transform attribute in place without rewriting innerHTML!
  assert.equal(dom.setSvgTransformGroup('sn', '<g transform="translate(15 20)"><path d="M0 0"/></g>'), true);
  assert.equal(htmlWrites, 1);
  assert.equal(lastTransform, 'translate(15 20)');

  // Identical payload: no-op
  assert.equal(dom.setSvgTransformGroup('sn', '<g transform="translate(15 20)"><path d="M0 0"/></g>'), false);
  assert.equal(htmlWrites, 1);

  // Geometry change: rebuilds innerHTML
  assert.equal(dom.setSvgTransformGroup('sn', '<g transform="translate(15 20)"><path d="M1 1"/></g>'), true);
  assert.equal(htmlWrites, 2);
});

test('createKeyCache detects pose changes and suppresses duplicates', () => {
  const cache = createKeyCache();
  assert.equal(cache.changed('cr', { x: 10, y: 20 }), true);
  assert.equal(cache.changed('cr', { x: 10, y: 20 }), false);
  assert.equal(cache.changed('cr', { x: 11, y: 20 }), true);
  assert.equal(cache.changed('cr', null), true);
  assert.equal(cache.changed('cr', null), false);
});

test('createFrameScheduler caps frame rate and stops rAF when idle', () => {
  let queued = null;
  let steps = 0;
  let active = true;

  const sched = createFrameScheduler(
    () => {
      steps++;
      return active;
    },
    {
      minIntervalMs: 30,
      raf: fn => { queued = fn; },
      now: () => 0,
    },
  );

  sched.wake();
  assert.equal(sched.isScheduled(), true);

  // First frame runs immediately
  queued(100);
  assert.equal(steps, 1);
  assert.equal(sched.isScheduled(), true);

  // Frame 10ms later is skipped due to 30ms cap
  queued(110);
  assert.equal(steps, 1);
  assert.equal(sched.isScheduled(), true);

  // Frame 40ms later runs, returns false -> scheduler goes idle (stops rAF)
  active = false;
  queued(140);
  assert.equal(steps, 2);
  assert.equal(sched.isScheduled(), false);
});
