import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const RenderBudget = require('../../src/world/render-budget.js');

test('RenderBudget.dpr caps high-DPI screens to MAX_DPR (1.0)', () => {
  const prev = globalThis.devicePixelRatio;
  try {
    globalThis.devicePixelRatio = 2;
    assert.equal(RenderBudget.dpr(), 1);
    globalThis.devicePixelRatio = 3;
    assert.equal(RenderBudget.dpr(), 1);
    globalThis.devicePixelRatio = 0.75;
    assert.equal(RenderBudget.dpr(), 0.75);
  } finally {
    if (prev === undefined) delete globalThis.devicePixelRatio;
    else globalThis.devicePixelRatio = prev;
  }
});

test('syncCanvasBuffer shrinks idle canvas to 1x1 hidden and restores when needed', () => {
  const cv = { width: 1920, height: 1080, style: { display: '' } };
  assert.equal(RenderBudget.syncCanvasBuffer(cv, false, 1920, 1080), false);
  assert.equal(cv.width, 1);
  assert.equal(cv.height, 1);
  assert.equal(cv.style.display, 'none');

  assert.equal(RenderBudget.syncCanvasBuffer(cv, true, 1200.4, 800.1), true);
  assert.equal(cv.width, 1201);
  assert.equal(cv.height, 801);
  assert.equal(cv.style.display, '');

  // Second call with identical dimensions does not reallocate
  assert.equal(RenderBudget.syncCanvasBuffer(cv, true, 1200.4, 800.1), false);
});

test('syncSvgLayers hides empty full-screen SVGs and shows populated ones', () => {
  const nodes = {
    s0: { style: { display: '' } },
    s1: { style: { display: 'none' } },
    bk: { innerHTML: '', firstChild: null, style: {} },
    sn: { innerHTML: '<g/>', firstChild: {}, style: {} },
  };
  RenderBudget.syncSvgLayers(id => nodes[id], { s0: ['bk'], s1: ['sn'] });
  assert.equal(nodes.s0.style.display, 'none');
  assert.equal(nodes.s1.style.display, '');
});
