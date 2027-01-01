import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const Dist = require('../../src/shared/dist.js');

test('Dist.draw returns fixed value for fix distribution', () => {
  const spec = { d: 'fix', a: 10, b: 120, m: 60, w: 10, nu: 4, sk: 0, al: 2, be: 5 };
  assert.equal(Dist.draw(spec), 60);
  assert.equal(Dist.mean(spec), 60);
  assert.equal(Dist.bars(spec, 10), null);
});

test('Dist.draw respects [a, b] bounds across flat, norm, t, and beta', () => {
  const specs = [
    { d: 'flat', a: 2, b: 4, m: 3, w: 0.4, nu: 4, sk: 0, al: 2, be: 5 },
    { d: 'norm', a: 3.2, b: 6.5, m: 4.85, w: 0.7, nu: 4, sk: 0, al: 2, be: 5 },
    { d: 't', a: 100, b: 300, m: 248, w: 26, nu: 4, sk: -0.45, al: 2, be: 5 },
    { d: 'beta', a: 1, b: 6, m: 3, w: 1, nu: 4, sk: 0, al: 2, be: 5, n: 1 },
  ];

  for (const s of specs) {
    for (let i = 0; i < 100; i++) {
      const v = Dist.draw(s);
      assert.ok(Number.isFinite(v), `non-finite sample for ${s.d}`);
      assert.ok(v >= s.a && v <= s.b, `sample ${v} out of [${s.a}, ${s.b}] for ${s.d}`);
      if (s.n) assert.equal(v, Math.round(v), 'integer distribution must yield integers');
    }
    const bars = Dist.bars(s, 12);
    assert.equal(bars.length, 12);
    const total = bars.reduce((a, b) => a + b, 0);
    assert.ok(Math.abs(total - 1) < 1e-6, `bars sum ${total} != 1 for ${s.d}`);
  }
});

test('Dist.pick selects weighted index deterministically', () => {
  assert.equal(Dist.pick([50, 35, 15], () => 0.0), 0);
  assert.equal(Dist.pick([50, 35, 15], () => 0.6), 1);
  assert.equal(Dist.pick([50, 35, 15], () => 0.95), 2);
});
