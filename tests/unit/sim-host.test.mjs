import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { createSimSandbox } = require('../../src/world/sim-host.js');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

test('world-sim.js runs cleanly across all 4 seasons inside pure Node utilityProcess sandbox', () => {
  const simPath = path.join(root, 'app', 'world-sim.js');
  assert.ok(fs.existsSync(simPath), 'app/world-sim.js must exist (run npm run build first)');

  const handlers = Object.create(null);
  const sent = [];
  const deskIO = {
    on: (ch, fn) => { handlers[ch] = fn; },
    send: (ch, ...args) => { sent.push([ch, ...args]); },
  };

  const sandbox = createSimSandbox(deskIO);
  vm.runInNewContext(fs.readFileSync(simPath, 'utf8'), sandbox, { filename: 'world-sim.js' });

  assert.equal(sent[0][0], 'sim-ready');

  const screens = [
    { id: 1, b: { x: 0, y: 0, width: 1512, height: 982 }, x0: 0, x1: 1512, y0: 38, y1: 982, top: 38, fl: 982, cm: 50, primary: true },
  ];
  const odds = { wP: 35, wT: 12, wB: 25, wO: 18, wS: 10, pj: 60, pc: 40, pt: 15, pb: 50, pm: 85, wk: 3.5, ch: 70 };

  handlers.init({
    screens, rm: {}, rule: {}, odds,
    pace: 1, lively: 1, text: 'hello',
    season: true, snow: 'mid', allday: false,
    world: null, baks: [null, null],
  });

  for (const season of ['spring', 'summer', 'autumn', 'winter']) {
    handlers.cmd('season', season);
    for (let i = 0; i < 30; i++) handlers.tick(700, 500);
  }

  const frames = sent.filter(x => x[0] === 'frame');
  const errs = sent.filter(x => x[0] === 'err');
  assert.equal(errs.length, 0, `unexpected sim errors: ${JSON.stringify(errs)}`);
  assert.ok(frames.length >= 120, `expected >= 120 frames, got ${frames.length}`);

  // Save/load round-trip inside pure Node sandbox
  const saved = JSON.parse(JSON.stringify(sandbox.__w.save()));
  assert.ok(sandbox.__w.load(saved), 'saved world should reload cleanly');
});
