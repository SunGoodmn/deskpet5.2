import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { SourceMapBundle } from './sourcemap.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const srcDir = path.join(root, 'src');
const appDir = path.join(root, 'app');

const manifest = JSON.parse(fs.readFileSync(path.join(srcDir, 'world', 'manifest.json'), 'utf8'));

function rd(rel) {
  return fs.readFileSync(path.join(srcDir, rel), 'utf8').replace(/\r\n/g, '\n');
}

function wr(rel, content) {
  const target = path.join(appDir, rel);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, content, 'utf8');
}

function cp(srcRel, dstRel) {
  const target = path.join(appDir, dstRel);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.copyFileSync(path.join(srcDir, srcRel), target);
}

function replaceCabbage(source) {
  const cab = rd('world/cabbage.js');
  const start = cab.indexOf('const Cabbage');
  const end = cab.indexOf('\n})();', start);
  const replacement = cab.slice(start, end);
  const i = source.indexOf('const Cabbage');
  return source.slice(0, i) + replacement + source.slice(source.indexOf('\n})();', i));
}

function appendWinterBundle(bundle) {
  bundle.append(rd('parts/made/snowcore.js'), '../src/parts/made/snowcore.js');
  bundle.append('\nconst mkWinter=()=>{\n');
  for (const part of manifest.winterParts) {
    bundle.append(rd(part) + '\n', `../src/${part}`);
  }
  bundle.append(
    `const lb=Snow.layer.back,lf=Snow.layer.front,ws={Snow,Man,Ice,Win,Tc,Fr,Hw,crow:null,hit:null};
Snow.layer.back=g=>{Fr.back(g);Ice.draw(g);Win.back(g);lb&&lb(g)};Snow.layer.front=g=>{lf&&lf(g);Win.front(g);Hw.front(g);Fr.front(g)};
Snow.layer.land=p=>Ice.land(p)||Tc.land(p)||Fr.land(p)||(ws.crow?ws.crow(p):0);Snow.layer.pre=Ice.pre;Snow.layer.post=Ice.post;Man.env=Ice;
Fr.hooks.hit=(x,y,p)=>{if(ws.hit&&ws.hit(x,y))return'砸到乌鸦，它吓一跳';if(Man.m&&Man.bonk(x,y,p.big?2:1))return'砸到雪人，掉了一小块雪';for(const b of Snow.w.balls.list)if(Math.hypot(x-b.x,y-b.y)<b.radius)return b.core?'砸在壳上，壳没事':'砸在雪球上';return 0};
return ws};
`,
  );
}

function appendFieldBundle(bundle) {
  const fieldSrc = rd('world/field.js');
  const marker = '/*PARTS*/';
  const idx = fieldSrc.indexOf(marker);
  const before = fieldSrc.slice(0, idx);
  const after = fieldSrc.slice(idx + marker.length);
  const afterLine = before.split('\n').length - 1;

  bundle.append(before, '../src/world/field.js', 0);
  for (const part of manifest.fieldParts) {
    bundle.append(rd(part) + '\n', `../src/${part}`);
  }
  bundle.append(after, '../src/world/field.js', afterLine);
}

function appendWorldCore(bundle) {
  const worldSrc = rd('world/world.js');
  const macroRe = /\/\*(FLY|BODY|MEET|NATURE|LAY|PECK|POOP|EXIT|PLANTS|ACTS|BLEND|TAIL|CRAWLER|BEES|RK|RAIN|FROG|SEASON|WINTER|GREEN|CRX)\*\//g;
  let cursor = 0;
  let currentLine = 0;

  for (const match of worldSrc.matchAll(macroRe)) {
    const chunk = worldSrc.slice(cursor, match.index);
    if (chunk) {
      bundle.append(chunk, '../src/world/world.js', currentLine);
      currentLine += chunk.split('\n').length - 1;
    }

    const name = match[1];
    if (name === 'WINTER') {
      bundle.append(rd('parts/winter/icecr.js') + '\n', '../src/parts/winter/icecr.js');
      bundle.append(
        rd('parts/winter/wincr.js').replace('/*POOP*/', rd('parts/made/poop.js')) + '\n',
        '../src/parts/winter/wincr.js',
      );
      bundle.append(rd('world/winter.js'), '../src/world/winter.js');
    } else if (name === 'CRX') {
      for (const rel of manifest.worldMacros.CRX) {
        bundle.append(rd(rel), `../src/${rel}`);
      }
      bundle.append('CrAsh.fling=(x,d)=>Gn.fling(x,d);\n');
    } else if (manifest.worldMacros[name]) {
      for (const rel of manifest.worldMacros[name]) {
        bundle.append(rd(rel), `../src/${rel}`);
      }
    } else {
      const rel = `parts/made/${name.toLowerCase()}.js`;
      bundle.append(rd(rel), `../src/${rel}`);
    }

    cursor = match.index + match[0].length;
  }

  if (cursor < worldSrc.length) {
    bundle.append(worldSrc.slice(cursor), '../src/world/world.js', currentLine);
  }
}

function buildWorldBundles() {
  const sim = new SourceMapBundle('world-sim.js');
  sim.append(replaceCabbage(rd('parts/made/before-sim.js')), '../src/parts/made/before-sim.js');
  sim.append(rd('parts/creatures/bee.js') + ';\n', '../src/parts/creatures/bee.js');
  appendWinterBundle(sim);
  sim.append(rd('parts/creatures/hang.js'), '../src/parts/creatures/hang.js');
  sim.append(rd('parts/creatures/frog.js'), '../src/parts/creatures/frog.js');
  sim.append(rd('shared/dist.js'), '../src/shared/dist.js');
  sim.append(rd('parts/field/sunrain.js'), '../src/parts/field/sunrain.js');
  appendWorldCore(sim);
  sim.append('\n;');
  sim.append(rd('world/sim-io.js'), '../src/world/sim-io.js');

  const simOut = sim.toResult();
  wr('world-sim.js', simOut.code);
  wr(simOut.mapFile, simOut.map);

  const view = new SourceMapBundle('world-view.js');
  view.append(rd('world/render-budget.js'), '../src/world/render-budget.js');
  view.append(replaceCabbage(rd('parts/made/before-view.js')), '../src/parts/made/before-view.js');
  view.append(rd('parts/creatures/bee.js') + ';\n', '../src/parts/creatures/bee.js');
  appendWinterBundle(view);
  for (const rel of manifest.viewExtraParts) {
    view.append(rd(rel), `../src/${rel}`);
  }
  appendFieldBundle(view);
  view.append(rd('world/view-perf.js'), '../src/world/view-perf.js');
  view.append(rd('world/view.js'), '../src/world/view.js');

  const viewOut = view.toResult();
  wr('world-view.js', viewOut.code);
  wr(viewOut.mapFile, viewOut.map);
}

function collectJs(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...collectJs(full));
    else if (entry.name.endsWith('.js')) out.push(full);
  }
  return out;
}

function tryEsbuildValidate(jsFiles) {
  const esbuildPath = path.join(root, 'tool', 'node_modules', 'esbuild');
  if (!fs.existsSync(esbuildPath)) return false;
  const req = createRequire(import.meta.url);
  const esbuild = req(esbuildPath);
  for (const file of jsFiles) {
    esbuild.transformSync(fs.readFileSync(file, 'utf8'), {
      loader: 'js',
      sourcefile: path.relative(root, file),
      target: 'es2022',
    });
  }
  return true;
}

function main() {
  if (fs.existsSync(appDir)) fs.rmSync(appDir, { recursive: true, force: true });
  fs.mkdirSync(appDir, { recursive: true });

  // 1. Electron main process modules + root shim
  for (const name of fs.readdirSync(path.join(srcDir, 'main')).sort()) {
    if (name.endsWith('.js')) cp(`main/${name}`, `main/${name}`);
  }
  wr('main.js', "module.exports = require('./main/index.js');\n");

  // 2. Control panel HTML, preload, and modular scripts
  cp('panel/panel.html', 'panel.html');
  cp('panel/preload.js', 'panel-preload.js');
  for (const name of fs.readdirSync(path.join(srcDir, 'panel')).sort()) {
    if (name.endsWith('.js') && name !== 'preload.js') cp(`panel/${name}`, `panel/${name}`);
  }

  // 3. Shared modules & static assets
  for (const name of ['table.js', 'dist.js', 'font.css', 'tray.png']) {
    cp(`shared/${name}`, name);
  }

  // 4. Snail pet mode
  for (const name of ['snail.html', 'snail-pet.js', 'snail-preload.js']) {
    cp(`snail/${name}`, name);
  }

  // 5. World HTML shells, preload, utilityProcess host, and assembled sim/view bundles + source maps
  cp('world/preload.js', 'world-preload.js');
  cp('world/sim-host.js', 'world-sim-host.js');
  cp('world/world-sim.html', 'world-sim.html');
  wr('world-view.html', rd('world/world-view.html').replace('<!--SUN-->', rd('shared/sundefs.svg')));
  buildWorldBundles();

  // 6. Electron app manifest
  cp('package.json', 'package.json');

  // 7. Syntax verification across all emitted JS files (+ esbuild parse check when installed)
  const jsFiles = collectJs(appDir);
  for (const file of jsFiles) {
    execFileSync(process.execPath, ['--check', file], { stdio: 'inherit' });
  }
  const usedEsbuild = tryEsbuildValidate(jsFiles);

  const simKb = Math.floor(fs.statSync(path.join(appDir, 'world-sim.js')).size / 1024);
  const viewKb = Math.floor(fs.statSync(path.join(appDir, 'world-view.js')).size / 1024);
  console.log(
    `Built app/ cleanly (world-sim.js: ${simKb} KB + map, world-view.js: ${viewKb} KB + map; ${jsFiles.length} JS files verified${usedEsbuild ? ' + esbuild' : ''}).`,
  );
}

main();
