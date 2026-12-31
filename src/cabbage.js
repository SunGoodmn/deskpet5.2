// 白菜 / 生菜：每片叶子是一张 3D 小曲面，投影到平面上画。
// drawPlant(ctx, {t, kind, px, seed, wind, open, frill}) 原点是贴边的那一点，-y 朝屏幕里面长；px = 长成时的高度
const Cabbage = (() => {
  const { sin, cos, PI, min, max, hypot, pow, abs } = Math;
  const cl = (x, a = 0, b = 1) => min(b, max(a, x));
  const ss = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const mix = (a, b, k) => a + (b - a) * k;
  const mixc = (a, b, k) => [0, 1, 2].map(i => mix(a[i], b[i], k));
  const rng = s => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const STAGES = {
    cabbage: [[0, '种子落地'], [.03, '拱土'], [.10, '子叶展开'], [.20, '长真叶'], [.42, '莲座期'], [.66, '包心'], [.97, '长成']],
    lettuce: [[0, '种子落地'], [.03, '拱土'], [.10, '子叶展开'], [.20, '长真叶'], [.42, '莲座期'], [.70, '长密'], [.97, '长成']]
  };
  const stage = (kind, t) => STAGES[kind].filter(s => t >= s[0]).pop()[1];

  const cache = {}, dropH = (i, s) => { const v = sin(i * 12.9 + s * 4.7) * 43758.5; return v - Math.floor(v); };   // 冬天落叶：每片叶子一个数，小的先掉
  function leaves(kind, seed) {
    const key = kind + seed; if (cache[key]) return cache[key];
    const R = rng(seed * 7919 + 13), L = [], j = k => (R() - .5) * 2 * k;
    const G = 2.39996, p0 = R() * 6.28;
    const cab = kind === 'cabbage';
    // 子叶：左右一对
    for (const d of [1, -1]) L.push({ cot: 1, phi: d * PI / 2, birth: .045, dur: .15, len: cab ? .155 : .14, wid: cab ? .50 : .30, pet: .36, open: 1.02, bend: .35, cup: 9, rank: 0, rib: .012, ph: 0 });
    let n = 0; const add = o => { L.push({ phi: p0 + G * n + j(.12), ph: R() * 6.28, rank: n + 1, ...o }); n++; };
    if (cab) {
      for (let i = 0; i < 4; i++) add({ birth: .17 + i * .045, dur: .30, len: .36 + i * .05, wid: .30, pet: .46, open: .95 - i * .04 + j(.05), bend: .35, cup: 1.2, rib: .02, tone: 0 });
      for (let i = 0; i < 6; i++) add({ birth: .36 + i * .04, dur: .34, len: .70 + i * .045, wid: .34, pet: .14, open: .74 - i * .07 + j(.05), bend: .42 - i * .05, cup: .62, rib: .062, tone: .1 + i * .04 });
      for (let i = 0; i < 8; i++) add({ birth: .55 + i * .032, dur: .30, len: [.80, .88, .93, .98, 1.0, 1.01, 1.01, 1.01][i], wid: .31, pet: .06, open: .33 - i * .032, bend: -.52 + i * .045, cup: .23 - i * .012, rib: .07, tone: .36 + i * .10, head: 1 });
    } else {
      for (let i = 0; i < 4; i++) add({ birth: .17 + i * .045, dur: .30, len: .36 + i * .05, wid: .34, pet: .24, open: .95 - i * .04 + j(.05), bend: .4, cup: 1.2, rib: .014, tone: 0 });
      for (let i = 0; i < 15; i++) add({ birth: .34 + i * .032, dur: .34, len: .74 + i * .018, wid: .42, pet: .05, open: 1.0 - i * .06 + j(.06), bend: .5 - i * .035, cup: .55, rib: .02, tone: .1 + i * .045 });
    }
    return cache[key] = L;
  }

  const COL = {
    cabbage: { deep: [74, 138, 52], mid: [128, 180, 74], pale: [226, 232, 148], rib: [246, 248, 232], vein: [196, 220, 150] },
    lettuce: { deep: [96, 164, 48], mid: [146, 200, 70], pale: [214, 232, 122], rib: [226, 238, 178], vein: [190, 220, 120] }
  };
  const TILT = .24, CT = cos(TILT), ST = sin(TILT);

  function drawPlant(ctx, o) {
    const { t, kind = 'cabbage', px = 150, seed = 1, wind = 0, open = 1, frill = 1, b = 0, w = 0, wall = 0, re = 0, cut = 0, clod = 0, tilt = 0, roots = 0, floor = 0, ns = 0, cL = 9, cR = 9, e = 0, fix = 0, side = 1, mouth = null, bite = .1, part = 0, sb = b, brk = null, stub = 0 } = o;
    // sb 花茎自己的进度（折断后重抽用）；brk 折断：a 折多少，dry 枯了多少，up/low 上下两截的透明度；stub 残桩；bx 花茎被压弯多少；rel 种子抖掉多少
    const bx0 = o.bx || 0;
    // e 被啃掉多少；fix 补叶子的进度；side 蜗牛在哪边；mouth 蜗牛嘴的位置（相对根部，y 朝上）
    // 每片叶子分三步：先咬断根部 → 叼住 → 从断口往叶尖吃
   
    // re 残根长的；cut 断口；clod 带土；tilt 歪倒的弧度；floor 墙角（下面有地）；ns 不结籽（断菜枯萎）；cL/cR 离左右墙多远
      // wall: 0 地面，1 墙在左边（往右长出来），-1 墙在右边；w: 枯萎 0→1
    const tips = []; ctx.save();
    const C = COL[kind], cab = kind === 'cabbage', P = px * (cab ? 1.0 : 1.12) * (wall ? .84 : 1);
    // 小土堆 / 种子
    const mound = ss(0, .05, t) * (1 - ss(.35, .6, t) * .3);
    const rgbs = c => `rgb(${c.map(Math.round)})`;
    const soil = rot => { ctx.save(); ctx.rotate(rot);
    if (mound > 0) {
      const w = .085 * P, h = .03 * P * mound; ctx.fillStyle = '#7a5236'; ctx.beginPath(); ctx.moveTo(-w, 1); ctx.quadraticCurveTo(-w * .5, -h * 1.5, 0, -h * 1.25); ctx.quadraticCurveTo(w * .5, -h * 1.5, w, 1); ctx.fill();
      ctx.fillStyle = '#9a6d49'; for (const [x, y, r] of [[-.5, .45, .10], [.15, .8, .09], [.55, .35, .08]]) { ctx.beginPath(); ctx.arc(x * w, -y * h, r * w, 0, 7); ctx.fill(); }
    }
      ctx.restore(); };
    // 残根：一圈切断的叶柄
    const stump = k => { if (k <= 0 || part === 1) return; ctx.save(); if (wall && !floor) ctx.rotate(wall * .75); else if (wall) { ctx.translate(wall * .1 * P, 0); }
      const dr = ss(0, .7, w), hgt = .13 * P * (1 - .45 * dr) * mix(.4, 1, k), base = mixc(kind === 'cabbage' ? [240, 243, 222] : [206, 226, 158], [150, 112, 68], dr); ctx.globalAlpha = min(1, k * 2);
      for (const i of [-3, 3, -2, 2, -1, 1, 0]) { const x0 = i * .017 * P, x1 = i * .036 * P * (1 + .3 * dr), h = hgt * (1 - abs(i) * .11 + ((i * 5 + 15) % 4) * .05), wd = .030 * P; ctx.beginPath(); ctx.moveTo(x0 - wd * .7, 2); ctx.quadraticCurveTo(x1 - wd * 1.2, -h * .5, x1 - wd, -h); ctx.lineTo(x1 + wd, -h * .93); ctx.quadraticCurveTo(x1 + wd * 1.2, -h * .5, x0 + wd * .7, 2); ctx.closePath(); ctx.fillStyle = rgbs(mixc(base, [120, 168, 80], .10 * abs(i) * (1 - dr))); ctx.fill(); ctx.strokeStyle = rgbs(mixc(base, [70, 96, 40], .5)); ctx.lineWidth = .9; ctx.stroke(); ctx.beginPath(); ctx.ellipse(x1, -h * .965, wd, wd * .38, .04, 0, 7); ctx.fillStyle = rgbs(mixc(base, [255, 255, 240], .5 * (1 - dr))); ctx.fill(); ctx.stroke(); }
      ctx.globalAlpha = 1; ctx.restore(); };
    // 下胚轴：先弯成钩，再伸直；后来被叶子包住
    const up = ss(.022, .085, t), hook = 1 - ss(.09, .145, t);
    const stemL = .15 * up * (re ? .3 : mix(1, .3, ss(.3, .55, t)));
    const pts = []; { let x = 0, y = 0; const N = 14;
      for (let i = 0; i <= N; i++) { const s = i / N, a = wall * 1.35 * pow(1 - s, 1.3) + (wall || 1) * hook * 2.9 * ss(.35, 1, s) + wind * .06 * s; pts.push([x, y, a]); x += sin(a) * stemL / N; y += cos(a) * stemL / N; } }
    const tip = pts[pts.length - 1];
    // 贴墙：茎先横着出来，再拐向上，整棵菜立在拐弯的上面
    const dryS = ss(.2, .8, w);
    const lift = .17 * abs(sin(tilt)) * P, sT = sin(tilt), cT = cos(tilt);
    const fl = tilt || floor ? (x, y) => { const m = (tilt ? .05 : .03) * P, k = lift - (x * sT + y * cT); if (k >= m) return [x, y]; const d = m * Math.exp((k - m) / m) - k; return [x - d * sT, y - d * cT]; } : (x, y) => [x, y];   // 碰到地就压扁
    if (tilt) { ctx.translate(0, -lift); ctx.rotate(tilt); }
    const sq = k => k < .07 ? .07 * Math.exp((k - .07) / .07) : k;
    const push = x => { if (!wall) { if (cL < 9) x = sq(x + cL) - cL; if (cR < 9) x = cR - sq(cR - x); return x; } const k = wall * x, m = .07; return k < m ? wall * m * Math.exp((k - m) / m) : x; };   // 碰到墙就压扁
    // 贴墙：短茎顺着墙往上爬，老叶的根在下面，新叶的根在上面，一层叠一层
    const climb = wall ? ss(.22, .85, t) : 0, baseX = rank => wall * (.03 + .05 * cl(rank / 10)) * climb, baseZ = rank => .30 * cl((rank - 1) / 11) * climb;
    if (wall && !floor && part !== 1) soil(wall * PI / 2);
    if (re) stump(1 - ss(.55, .8, t));
    if (roots && part !== 1) { ctx.strokeStyle = '#cdb98c'; ctx.lineCap = 'round'; for (let i = 0; i < 6; i++) { const a = (i - 2.5) * .32, l = P * (.12 + .05 * ((i * 37) % 5) / 5) * roots; ctx.lineWidth = max(.9, P * .012); ctx.beginPath(); ctx.moveTo(...fl(sin(a) * P * .03, 0)); ctx.quadraticCurveTo(...fl(sin(a) * l, l * .5), ...fl(sin(a) * l * 1.6, l)); ctx.stroke(); } }
    const stemW = mix(.020, .05, ss(.25, .55, t)) * P;
    const stem = () => {
      if (up <= 0) return;
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (const [w, c] of [[stemW + 1.4, 'rgba(70,96,40,.55)'], [stemW, `rgb(${mixc([240, 236, 214], [206, 224, 160], ss(.1, .2, t)).map((v, i) => Math.round(mix(v, [186, 158, 104][i], dryS)))})`]]) {
        ctx.beginPath(); pts.forEach((p, i) => ctx[i ? 'lineTo' : 'moveTo'](p[0] * P, -p[1] * P)); ctx.lineWidth = w; ctx.strokeStyle = c; ctx.stroke();
      }
    };
    // 啃的顺序：地上先啃靠蜗牛的外叶；墙上和墙角从最下面的老叶啃起
    const EO = new Map(); if (e > 0 || o.side !== undefined) { const a = leaves(kind, seed).filter(l => !l.cot && !(re && l.rank <= 4)).map(l => ({ l, k: wall ? l.rank : l.rank * .55 - sin(l.phi) * side * 5 })).sort((p, q) => p.k - q.k), n = a.length; tips.n = n; if (e > 0) a.forEach(({ l }, i) => EO.set(l, { c: cl(e * n - i), i: i / n })); }
    if (e > 0) stump(ss(.45, .9, e) * (1 - ss(.25, .7, fix)));
    // 贴墙的菜，下层啃掉后露出中间那截茎
    if (wall && e > 0 && climb > 0 && part !== 1) { const h = (baseZ(12) + tip[1]) * (fix ? 1 : 1 - ss(.88, 1, e)); if (h > .02) { const c = kind === 'cabbage' ? [232, 238, 204] : [198, 220, 146], X = (baseX(12) + tip[0]) * P; ctx.lineCap = 'round'; for (const [w0, k] of [[.085 * P + 1.6, rgbs(mixc(c, [70, 96, 40], .6))], [.085 * P, rgbs(c)]]) { ctx.lineWidth = w0; ctx.strokeStyle = k; ctx.beginPath(); ctx.moveTo(wall * .02 * P, 0); ctx.quadraticCurveTo(X, -h * P * .3, X, -h * P); ctx.stroke(); }
      ctx.lineWidth = .9; ctx.strokeStyle = rgbs(mixc(c, [70, 96, 40], .45)); for (let i = 1; i < 6; i++) { const y = -h * P * i / 6.2; ctx.beginPath(); ctx.moveTo(X - .035 * P, y); ctx.quadraticCurveTo(X, y + .03 * P, X + .035 * P, y); ctx.stroke(); } } }
    const list = [];
    for (const l of leaves(kind, seed)) { if (re && (l.cot || l.rank <= 4)) continue;
      const g = pow(ss(l.birth, l.birth + l.dur, t), .8); if (g < .015) continue;
      const wilt = l.cot ? ss(.42, .60, t) : 0; if (wilt >= 1) continue;
      const E = EO.get(l); let c = E ? E.c : 0, gg = g;
      if (c > 0 && fix > 0) { gg = g * ss(.02 + .3 * E.i, 1, fix); c = 0; if (gg < .015) continue; }   // 补叶子：新叶从中间冒
      if (c >= 1) continue;
      const nb = c > 0 ? cl(c / .24) : 0, fall = ss(.24, .36, c), ate = cl((c - .36) / .64);
      if (c > 0) tips.eat = { ph: c < .24 ? 'cut' : c < .36 ? 'fall' : 'eat', L: l.len * g * (1 - ate), back: cos(l.phi) < 0, sp: sin(l.phi), bx: tip[0] + baseX(l.rank), bz: tip[1] + baseZ(l.rank), c };
      list.push({ l, g: gg, wilt, nb, fall, ate, key: c > .24 ? (cos(l.phi) < 0 ? -1e-6 : 999) : l.cot ? cos(l.phi) * .1 : cos(l.phi) * (30 - l.rank) });
    }
    list.sort((a, b) => a.key - b.key);
    let stemDone = !!o.noStem; const RG = o.rng || [0, 1e9], endL = RG[1] >= list.length; tips.count = list.length; let qi = -1;
    for (const q of list) { qi++; if (qi < RG[0]) { if (q.key >= 0) stemDone = true; continue; } if (qi >= RG[1]) break; q.i = qi; if (part === 1 ? q.key >= 0 : part === 2 && q.key < 0) continue; if (!stemDone && q.key >= 0) { stem(); if (b > 0 || sb > 0) { const X = tip[0] + baseX(12), Z = tip[1] + baseZ(12); ctx.save(); ctx.translate(X * P, -Z * P); const n = tips.length, DB = v => drawBloom(ctx, v, P, tips, x => { const e = .075 * wall; return push(x + X - e) + e - X; }, wall, (x, y) => { const q = fl(x + X * P, y - Z * P); return [q[0] - X * P, q[1] + Z * P]; }); if (brk) DB({ ...o, b: 1, brk, bx: brk.bx ?? bx0 }); else { if (stub > 0) DB({ ...o, b: 1, bx: 0, brk: { a: 0, dry: 1, up: 0, low: stub } }); if (sb > 0) DB({ ...o, b: sb }); } ctx.restore(); if (tips.top) { tips.piv = [X * P, -Z * P]; tips.top.x += X * P; tips.top.y -= Z * P; for (const a of tips.at) { a[0] += X * P; a[1] -= Z * P; } } for (let i = n; i < tips.length; i++) { tips[i].x += X * P; tips[i].y -= Z * P; } }; stemDone = true; } if (o.fallen && !q.l.cot && dropH(q.l.rank, seed) < o.fallen * .5) continue; if (!o.noLeaf) leaf(q); else if (stemDone) break; }
    if (!stemDone && part !== 1 && endL) stem();

    function leaf({ l, g, wilt, nb = 0, fall = 0, ate = 0, i: LI }) { const FXL = (o.flex && !l.cot && o.flex[l.rank]) || 0;
      const wi = l.cot ? 0 : ss(.02 + .012 * l.rank, .50 + .014 * l.rank, w);          // 外叶先枯
      const NS = fall ? 30 : cab ? 18 : 28, NU = fall ? 24 : 8, GT = ss(.15, 1, fall), len = l.len * g * (1 - wilt * .5) * (1 - (ns ? .45 : .22) * wi);
      const unf = l.cot ? ss(.13, .20, t) : ss(.15, .95, g);            // 展开程度：新叶贴着中心竖起来
      let cp = cos(l.phi), sp = sin(l.phi); const out = wall * sp, bX = l.cot ? 0 : baseX(l.rank), bZ = l.cot ? 0 : baseZ(l.rank);
      if (wall && !l.cot && !l.head) { const o = max(out, -out * .5) * .8 + .2; sp = wall * o; cp = (cp < 0 ? -1 : 1) * Math.sqrt(1 - o * o); }   // 朝墙长的叶子只能挤到外面来
      if (tips.eat && nb) { tips.eat.bx = tip[0] + bX; tips.eat.bz = tip[1] + bZ; }
      const fd = wall ? (floor ? -side : wall) : -side; if (fall) { sp = mix(sp, fd * .93, fall); cp = (cp < 0 ? -1 : 1) * Math.sqrt(max(0, 1 - sp * sp)); }     // 叼住以后，叶子横在蜗牛嘴前
      let th0 = (l.cot ? mix(.03, l.open + wilt * .7, unf) : mix(.06, l.open * (l.head ? 1 : open), unf)) + (l.head ? (.10 + .05 * (7 - l.rank + 11) / 7) * ss(.02, .4, b) * 1.6 : l.cot ? 0 : .10 * ss(.3, 1, b));
      let curl = 0;
      if (wall && !l.cot) { const low = 1 - cl((l.rank - 1) / 10), o = abs(sp); if (!l.head) { th0 += (mix(.72, 1.62, low) * mix(.6, 1, o) - th0) * unf * .85; curl = -mix(.22, .46, low) * unf * o * (.8 + .5 * sin(l.ph)); } else th0 *= 1 + .5 * out; }   // 下层往外撑，叶尖再翘上来
      th0 += wi * ((wall ? 2.35 : ns ? .95 : 1.35) - th0) * .9; curl *= 1 - wi; th0 += FXL * .45;
      const bend = curl + wi * .55 + (curl ? .25 : 1) * l.bend * (l.head ? 1 - .75 * ss(.02, .4, b) : 1) * (l.head ? ss(.3, 1, g) : unf) + (l.cot ? wilt * .8 : 0) + FXL * .8;
      const sway = wind * .05 * (l.head ? .35 : 1) * (1 + .3 * sin(l.ph));
      const rot = l.head && wall && !hook ? -wall * .10 * g + sway : hook > 0 ? tip[2] : sway, cr = cos(rot), sr = sin(rot);
      const cup = max(l.cup * mix(.35, 1, unf) * (l.cot ? 1 : mix(.5, 1, g)), .05), fr = (cab ? .016 : .05) * (1 + 1.6 * wi) * frill * (l.cot ? 0 : g) * (l.head ? .7 : 1);
      const W = l.wid * (l.cot ? len : l.len * pow(g, 1.15)) * mix(.45, 1, unf) * (1 - .5 * wi);
      // 中脉
      const mid = []; let r = l.head ? .02 : .012, z = 0;
      for (let i = 0; i <= NS; i++) { const s = i / NS, a = th0 + bend * s * (l.head ? 1.9 : 1.6) * (l.head ? s : 1);
        // 叼着的样子：地上往前平躺，叶尖微翘；墙角顺着墙翘起来；墙上斜着往外翘、叶尖垂下来
        const hold = wall && !floor ? .50 + 1.75 * ss(0, .9, s) : wall ? 1.5 - 1.25 * ss(.1, .6, s * len * 1.4) : 1.50 + .10 * sin(s * 5 + l.ph) - .28 * s, aa = fall ? mix(a, hold, fall) : a + (nb && nb < 1 ? .05 * nb * sin(e * 900) + .10 * nb : 0); mid.push([r, z, aa]); r += sin(aa) * len / NS; z += cos(aa) * len / NS; }
      const m0 = (() => { const f = ate * NS, i = min(NS - 1, f | 0); return [mix(mid[i][0], mid[i + 1][0], f - i), mix(mid[i][1], mid[i + 1][1], f - i)]; })();
      if (fall) { const hx = mouth ? mouth.x / P : 0, hz = mouth ? mouth.y / P : .1; for (const m of mid) { m[0] -= m0[0]; m[1] -= m0[1]; } var FX = hx, FZ = hz; }
      const proj = (x, y, zz) => { const X = x * cr + zz * sr, Z = -x * sr + zz * cr; if (fall) return [push(mix(tip[0] + bX, FX, fall) + X) * P, -max(wall && !floor ? -9 : .006, mix(tip[1] + bZ, FZ, fall) + Z * CT - y * ST * (1 - .6 * fall)) * P];
        return fl(push(tip[0] + bX + X) * P, -(tip[1] + bZ + Z * CT - y * ST) * P); };
      const ribW = s => l.rib * mix(1, .16, pow(s, .8)) * min(1, g * 1.3) * (l.cot ? .6 : 1);
      const half = (s, side) => {
        const x = (s - l.pet) / (1 - l.pet), base = max(ribW(s), .008 * g);
        if (x <= 0) return base * (nb && !fall ? 1 - .7 * nb * (1 - ss(.0, .16, s)) : 1);
        const pr = pow(max(0, sin(PI * pow(min(x, .985), l.cot ? 1.0 : cab ? 1.12 : 1.05))), l.cot ? .62 : l.head ? .38 : .58);
        return max(base, W * pr * (1 + (cab ? .035 : .07) * frill * sin(s * (cab ? 26 : 34) + l.ph + side * 2)));
      };
      const grid = [];
      for (let i = 0; i <= NS; i++) {
        const s = i / NS, row = [];
        for (let k = 0; k <= NU; k++) {
          const u = k / NU * 2 - 1, au = abs(u);
          let si = s; if (l.cot && cab) si = s * (1 - .24 * (1 - pow(au, .9)) * pow(s, 3));       // 白菜子叶顶端的缺口
          if (ate) si = min(1, ate + pow(s, 1.25) * (1 - ate));      // 从断口往叶尖吃，边上留牙印
          const f = si * NS, i0 = min(NS - 1, f | 0), fk = f - i0, m = [0, 1, 2].map(c => mix(mid[i0][c], mid[i0 + 1][c], fk));
          const dm = fall ? (si - ate) * len : 9, gk = 1 - (1 - mix(.075, 1, pow(ss(-.02, .46, dm), 1.15))) * GT, pl = (1 - gk) * GT; const w = half(ate ? si : s, u < 0 ? -1 : 1) * u * gk * (fall ? mix(1, .5, ss(.45, 1, ate) * GT) : 1), pa = pl * (1 - .85 * ss(.82, 1, si)) * min(1, half(si, 1) * gk / .055), ang = cl(w / cup, -2.4, 2.4);
          const wav = fr * pow(au, 2.2) * ss(l.pet, l.pet + .25, s) * sin(s * (cab ? 21 : 30) + l.ph + (u < 0 ? 1.7 : 0));
          const inn = -cup * (1 - cos(ang)) + wav * (fall ? mix(1, .12 + .88 * gk * gk, GT) * mix(1, .3, ss(.35, .9, ate)) : 1) + (pl ? .05 * pa * min(1, dm / .10 + .12) * cos(u * PI * 4.6 + l.ph + dm * 5) + .02 * pa * sin(u * 9 + dm * 16) : 0), tan = cup * sin(ang);
          const rr = m[0] + inn * cos(m[2]), zz = m[1] - inn * sin(m[2]) * .6;
          // phi=0 朝观众；x 右，y 朝观众
          let x = rr * sp + tan * cp, y = rr * cp - tan * sp, zt = zz; if (l.cot) { const ro = .95 * unf; y = rr * cp - tan * sp * cos(ro); zt += tan * sp * sin(ro); } if (fall) { const ro = .95 * fall; k1 = tan * sin(ro), r1 = rr + k1 * cos(m[2]); x = r1 * sp + tan * cp * cos(ro); y = r1 * cp - tan * sp * cos(ro); zt -= k1 * sin(m[2]); }
          if (wi && !wall && !ns) zt = max(zt, .012 + .02 * wi * abs(u));
          row.push([x, y, zt, ...proj(x, y, zt)]);
        }
        grid.push(row);
      }
      if (o.grids) o.grids.push({ g: grid, NS, NU, head: !!l.head, wi, i: LI, rank: l.rank, cot: !!l.cot, sp: sin(l.phi), k: g }); if (o.geo) return;
      // 叶面坐标 (s 沿叶子, u 横向 ±1 是边，超过就是叶子外面) → 画面坐标
      const at0 = (s, u) => { s = cl(s); const f = s * NS, i = min(NS - 1, f | 0), a = abs(u), v = min(1, a) * (u < 0 ? -1 : 1), h = (v + 1) / 2 * NU, k = min(NU - 1, h | 0), q = (x, y) => [3, 4].map(c => mix(mix(grid[x][y][c], grid[x][y + 1][c], h - k), mix(grid[x + 1][y][c], grid[x + 1][y + 1][c], h - k), f - i)), p = q(i, k); if (a <= 1) return p; const E = u < 0 ? [0, 2] : [NU, NU - 2], A = mix(grid[i][E[0]][3], grid[i + 1][E[0]][3], f - i), B = mix(grid[i][E[0]][4], grid[i + 1][E[0]][4], f - i), M = mix(mid[i][0], mid[i + 1][0], f - i); const c = grid[i][NU / 2], c1 = grid[i + 1][NU / 2], cx = mix(c[3], c1[3], f - i), cy = mix(c[4], c1[4], f - i), L = hypot(A - cx, B - cy) || 1, z = (a - 1) * P * .4; return [A + (A - cx) / L * z, B + (B - cy) / L * z]; };
      // 蚂蚱啃的缺口：从叶边往里一圈一圈挖，边上留一小弧一小弧的牙印；叶子形状不变
      const NP = o.nip && !l.cot && !fall && o.nip[l.rank]; let NQ = null;
      if (NP) { NQ = NP.filter(n => n.p > .001).map(n => { const m = 5, q = min(.9999, n.p) * m, ly = q | 0, f = q - ly, Q = [], M = 44, R = (z, k) => (k / m) ** .8 * (.9 + .1 * abs(sin(z * PI * (3.2 + .5 * k) + n.id + k))); for (let i = 0; i <= M; i++) { const z = i / M, k = R(z, ly + 1), k0 = ly ? R(z, ly) : 0, v = mix(k0, k, n.p >= 1 ? 1 : cl((f * 1.15 - z) / .15)); Q.push(at0(n.s + cos(z * PI) * n.r * v, n.e * (1 - sin(z * PI) * n.d * v))); } const zf = cl(f * 1.15 - .08), kf = (ly + .6) / m, mo = at0(n.s + cos(zf * PI) * n.r * kf ** .8, n.e * (1 - sin(zf * PI) * n.d * kf ** .8)); if (o.nipAt) o.nipAt.push({ rank: l.rank, n, mouth: mo, a: at0(n.s - n.r, n.e), b: at0(n.s + n.r, n.e), c: at0(n.s, n.e), i: at0(n.s, n.e * .5) }); const w = R(0, 5) * n.r; Q.push(at0(n.s - w * 1.05, n.e * 1.5), at0(n.s, n.e * 1.6), at0(n.s + w * 1.05, n.e * 1.5)); return Q; }); ctx.save(); for (const Q of NQ) { ctx.beginPath(); ctx.rect(-1e4, -1e4, 2e4, 2e4); Q.forEach((p, i) => ctx[i ? 'lineTo' : 'moveTo'](...p)); ctx.closePath(); ctx.clip('evenodd'); } }
      if (o.map && o.map.rank === l.rank) o.map.at = at0;
      // 一口一口咬掉的：这片叶子先画到旁边一张纸上，挖掉小圆，再贴回来
      const BT = o.bites && !l.cot && !fall && o.bites[l.rank]; let C0 = null;
      if (BT && BT.length) { C0 = ctx; const M = ctx.getTransform(), c = document.createElement('canvas'); c.width = ctx.canvas.width; c.height = ctx.canvas.height; ctx = c.getContext('2d'); ctx.setTransform(M); }
      // 上色
      const tone = l.cot ? 0 : cl((l.tone || 0));
      const young = 1 - ss(.2, .8, g);
      let body = mixc(l.cot ? mixc([232, 226, 150], C.mid, ss(.10, .17, t)) : mixc(C.deep, C.pale, tone), C.pale, young * .35);
      if (b && !l.head) body = mixc(body, [204, 196, 96], .28 * ss(.4, 1, b));
      if (wi) body = mixc(mixc(body, [208, 184, 84], ss(0, .55, wi)), [150, 114, 70], ss(.45, 1, wi));
      const rib = mixc(C.rib, [206, 182, 128], wi);
      if (wilt) body = mixc(body, [206, 180, 84], ss(0, .5, wilt));
      ctx.globalAlpha = 1 - ss(.7, 1, wilt);
      // 轮廓
      const edge = []; for (let i = 0; i <= NS; i++) edge.push(grid[i][0]); for (let k = 1; k <= NU; k++) edge.push(grid[NS][k]); for (let i = NS - 1; i >= 0; i--) edge.push(grid[i][NU]); if (ate) for (let k = NU - 1; k > 0; k--) edge.push(grid[0][k]);
      ctx.beginPath(); edge.forEach((p, i) => ctx[i ? 'lineTo' : 'moveTo'](p[3], p[4])); ctx.closePath();
      ctx.lineJoin = 'round'; ctx.lineWidth = max(.8, P * .011); ctx.strokeStyle = `rgb(${mixc(body, [44, 78, 34], .55).map(Math.round)})`; ctx.stroke();
      const quads = [];
      for (let i = 0; i < NS; i++) for (let k = 0; k < NU; k++) {
        const a = grid[i][k], b = grid[i][k + 1], c = grid[i + 1][k + 1], d = grid[i + 1][k];
        const ux = c[0] - a[0], uy = c[1] - a[1], uz = c[2] - a[2], vx = b[0] - d[0], vy = b[1] - d[1], vz = b[2] - d[2];
        let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const n = hypot(nx, ny, nz) || 1; if (ny * CT + nz * ST < 0) { nx = -nx; ny = -ny; nz = -nz; }
        const lit = (-.45 * nx + .55 * ny + .7 * nz) / n, sv = o.sun ? o.sun[0] * (.72 * (nx * o.sun[1] + .25 * ny + nz * o.sun[2] - .3 * n) / n + 1.05 * a[0] * o.sun[1]) : 0;
        quads.push([a, b, c, d, [lit, sv], ate + (i + .5) / NS * (1 - ate), abs((k + .5) / NU * 2 - 1), a[1] + c[1]]);
      }
      quads.sort((a, b) => a[7] - b[7]);
      for (const [a, b, c, d, lit, s, au] of quads) {
        let col = mixc(rib, body, l.cot ? ss(.1, .5, s) : cl(ss(l.pet * .7, l.pet + .45, s) * .75 + au * .35 * ss(0, .3, s)));
        const k = lit[0] * .34 - .16, v = lit[1]; col = k > 0 ? mixc(col, [255, 255, 226], k * .9) : mixc(col, [30, 66, 40], -k * 1.1); if (v) col = v > 0 ? mixc(col, [255, 240, 140], .62 * (1 - Math.exp(-v * .68))) : mixc(col, [18, 44, 58], .66 * (1 - Math.exp(v * .64)));
        ctx.fillStyle = ctx.strokeStyle = `rgb(${col.map(Math.round)})`; ctx.lineWidth = .7;
        ctx.beginPath(); ctx.moveTo(a[3], a[4]); ctx.lineTo(b[3], b[4]); ctx.lineTo(c[3], c[4]); ctx.lineTo(d[3], d[4]); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      // 叶脉和中脉
      if (!l.cot && g > .2) {
        const at = (s, u) => { if (ate) s = pow(cl((s - ate) / (1 - ate)), .8); const f = cl(s) * NS, i = min(NS - 1, f | 0), h = (u + 1) / 2 * NU, k = min(NU - 1, h | 0), A = grid[i][k], B = grid[i + 1][k + 1]; return [mix(A[3], B[3], (f - i + h - k) / 2), mix(A[4], B[4], (f - i + h - k) / 2)]; };
        ctx.strokeStyle = `rgba(${C.vein},${.6 * (1 - wi)})`; ctx.lineWidth = max(.5, P * .006 * g); ctx.lineCap = 'round';
        for (const d of [-1, 1]) for (let v = 0; v < 5; v++) { const s = l.pet + .1 + v * (.72 - l.pet) / 5; if (ate && s < ate + .06) continue; ctx.beginPath(); for (let e = 0; e <= 5; e++) { const p = at(s + e * .034, d * e * .16); ctx[e ? 'lineTo' : 'moveTo'](...p); } ctx.stroke(); }
      }
      const L = [], Q = [];
      for (let i = 0; i <= NS; i++) { const s = ate + i / NS * (1 - ate), F0 = s * NS, I0 = min(NS - 1, F0 | 0), m = ate ? [0, 1, 2].map(k => mix(mid[I0][k], mid[I0 + 1][k], F0 - I0)) : mid[i], zr = wi && !wall && !ns ? max(m[1], .02 + .02 * wi) : m[1], w = ribW(s) * (l.cot ? .5 : 1) * (fall ? 1 - (1 - mix(.35, 1, ss(0, .4, (s - ate) * len))) * GT : 1), y = m[0] * cp, x = m[0] * sp; L.push(proj(x + w * cp, y - w * sp, zr)); Q.unshift(proj(x - w * cp, y + w * sp, zr)); }
      ctx.beginPath(); [...L, ...Q].forEach((p, i) => ctx[i ? 'lineTo' : 'moveTo'](...p)); ctx.closePath();
      ctx.fillStyle = `rgba(${mixc(rib, body, l.cot ? .55 : cab ? .06 : .2).map(Math.round)},.95)`; ctx.fill();
      if (NQ) { ctx.beginPath(); edge.forEach((p, i) => ctx[i ? 'lineTo' : 'moveTo'](p[3], p[4])); ctx.closePath(); ctx.clip(); ctx.lineJoin = 'round'; for (const [lw, c] of [[max(1.7, P * .028), mixc(body, [236, 240, 190], .5)], [max(1.1, P * .016), mixc(body, [44, 78, 34], .55)]]) for (const Q of NQ) { ctx.beginPath(); Q.slice(0, 45).forEach((p, i) => ctx[i ? 'lineTo' : 'moveTo'](...p)); ctx.strokeStyle = rgbs(c); ctx.lineWidth = lw; ctx.stroke(); } ctx.restore(); }
      if (C0) { const pt = BT.map(b => { const p = at0(b[0], b[1]); return [p[0], p[1], b[2] * P]; }), dot = (w, c) => { ctx.beginPath(); for (const p of pt) { ctx.moveTo(p[0] + p[2] + w, p[1]); ctx.arc(p[0], p[1], p[2] + w, 0, 7); } ctx.fillStyle = c; ctx.fill(); };
        ctx.globalCompositeOperation = 'source-atop'; dot(P * .013, rgbs(mixc(body, [240, 243, 200], .62))); dot(P * .0055, rgbs(mixc(body, [44, 78, 34], .55))); ctx.globalCompositeOperation = 'destination-out'; dot(0, '#000'); const c = ctx.canvas; ctx = C0; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(c, 0, 0); ctx.restore(); }
      ctx.globalAlpha = 1;
    }
    // 种皮：挂在子叶上，展开时掉下来
    const fall = ss(.125, .165, t);
    if (up > 0 && fall < 1 && part !== 1) { const a = tip[2], h = .055 * ss(.06, .10, t); ctx.fillStyle = cab ? '#6b4428' : '#4a4038'; ctx.beginPath(); ctx.ellipse((tip[0] + sin(a) * h + fall * .05) * P, -mix(tip[1] + cos(a) * h, .01, fall * fall) * P, (cab ? .026 : .014) * P, (cab ? .02 : .036) * P, a, 0, 7); ctx.fill(); }
    if ((!wall || floor) && !cut && !clod && part !== 1 && endL) soil(0);
    if (cut && part !== 1) { const c = mixc([238, 240, 214], [170, 132, 84], dryS); ctx.fillStyle = rgbs(c); ctx.strokeStyle = rgbs(mixc(c, [90, 110, 50], .5)); ctx.lineWidth = .9; ctx.beginPath(); ctx.ellipse(0, .012 * P, .062 * P, .030 * P, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(0, .014 * P, .032 * P, .014 * P, 0, 0, 7); ctx.stroke(); }
    if (clod && part !== 1) { const R = rng(seed * 31 + 5), a = []; for (let i = 0; i <= 12; i++) { const q = i / 12 * PI, k = .88 + R() * .24; a.push([-cos(q) * .19 * P * k, (-.02 + sin(q) * .20 * k) * P]); }
      ctx.strokeStyle = '#cdb893'; ctx.lineWidth = max(.8, P * .008); for (let i = 0; i < 7; i++) { const x = (i - 3) * .042 * P, l = (.24 + R() * .09) * P; ctx.beginPath(); ctx.moveTo(x, .1 * P); ctx.quadraticCurveTo(x * 1.3, l * .8, x * 1.2 + (R() - .5) * .06 * P, l); ctx.stroke(); }
      ctx.fillStyle = '#6f4a30'; ctx.beginPath(); ctx.moveTo(...a[0]); for (let i = 1; i < 12; i += 1) ctx.quadraticCurveTo(...a[i], (a[i][0] + a[i + 1][0]) / 2, (a[i][1] + a[i + 1][1]) / 2); ctx.lineTo(...a[12]); ctx.quadraticCurveTo(0, -.075 * P, ...a[0]); ctx.fill(); ctx.strokeStyle = '#4f331f'; ctx.lineWidth = .9; ctx.stroke();
      for (let i = 0; i < 9; i++) { ctx.fillStyle = i % 3 ? '#8d6444' : '#553722'; ctx.beginPath(); ctx.arc((R() - .5) * .27 * P, (.01 + R() * .11) * P, (.010 + R() * .012) * P, 0, 7); ctx.fill(); }
      ctx.strokeStyle = '#d9c6a2'; for (let i = 0; i < 4; i++) { const x = (R() - .5) * .22 * P, y = (.03 + R() * .08) * P; ctx.lineWidth = max(.7, P * .006); ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + .03 * P, y + .01 * P, x + (R() - .3) * .07 * P, y + .05 * P); ctx.stroke(); } }
    ctx.restore();
    return tips;
  }
  // ---------- 开花：b 从 0 到 1（抽薹 → 现蕾 → 初花 → 盛花），boltH = 花茎高度是菜的几倍 ----------
  const BSTAGES = [[0, '抽薹'], [.36, '现蕾'], [.56, '初花'], [.84, '盛花']];
  const bstage = b => BSTAGES.filter(s => b >= s[0]).pop()[1];
  function drawBloom(ctx, o, P, tips, push, wall, fl) {
    const { b, kind, px, seed, wind = 0, boltH = 2.2, w: wz = 0, ns: ns0 = 0, bx = 0, rel = 0, brk = null, lay = null } = o, n0 = tips.length, ns = ns0 || (brk && !(wz > 0) ? 1 : 0), cab = kind === 'cabbage', R = rng(seed * 577 + 29);
    const H = px * boltH * ss(-.15, .82, b) * ss(0, .1, b), lean = (R() - .5) * .10 * H, G = 2.39996, p0 = R() * 6.28;
    const dry = max(ss(.12, .6, wz), brk ? brk.dry : 0), wk = ns ? 0 : ss(.45, 1, lay ? lay.w ?? .45 : wz), dirW = wall || (lean < 0 ? -1 : 1), STRAW = [196, 168, 106];
    const ax = f => fl(lean * sin(f * 2.2) * (wall ? .4 : 1) + wall * H * (.19 * f - .06 * f * f) + wind * .035 * H * f * f + dirW * .38 * H * f * f * wk + bx * H * f * f, -f * H * (1 - .2 * wk * f) * (1 - .42 * bx * bx * f * f));
    const rB = f => Math.atan(2 * bx * f) * .9;
    const rgb = (c, a = 1) => `rgba(${c.map(Math.round)},${a})`;
    const ST = mixc(cab ? [150, 188, 96] : [186, 208, 132], STRAW, dry), DK = mixc([52, 88, 36], [96, 70, 34], dry), LF = mixc(cab ? [104, 158, 70] : [132, 188, 66], [172, 138, 80], dry);
    const line = (pts, w0, w1, col) => { for (const [e, c] of [[1.3, rgb(mixc(col, DK, .6))], [0, rgb(col)]]) { ctx.strokeStyle = c; ctx.lineCap = 'round'; for (let i = 1; i < pts.length; i++) { ctx.lineWidth = max(.7, mix(w0, w1, i / pts.length)) + e; ctx.beginPath(); ctx.moveTo(...pts[i - 1]); ctx.lineTo(...pts[i]); ctx.stroke(); } } };
    // 抱茎的小叶
    let capOn = !!o.cap, fid = 0, rcN = 0, dcN = 0, gone0 = null; const lostOf = () => gone0 ?? (o.lost && (o.lost[fid] ?? (o.lost.all ? -1 : 0))) ?? 0;
    const cap = (t, x, y, r, d, z, f, a = 0, sq = 1) => { const m = ctx.getTransform(); o.cap.push({ t, x, y, r, d, z, m, a, sq, id: fid, f: (c, g) => { const c0 = ctx; ctx = c; capOn = false; gone0 = g ?? null; f(); gone0 = null; capOn = true; ctx = c0; } }); };
    const stemLeaf = (p, phi, len, k) => {
      if (capOn) { const s0 = wall ? wall : sin(phi); if (len * k >= 1) cap('l', p[0], p[1], len * k, s0 < 0 ? -1 : 1, cos(phi), () => stemLeaf(p, phi, len, k)); return; }
      if (len * k < 1) return; if (o.fallen && dropH(phi * 3, seed) < o.fallen * 1.02) return; const L = len * k, s = wall ? wall * (.35 + .65 * abs(sin(phi))) : sin(phi), dir = s < 0 ? -1 : 1, fs = max(.35, abs(s)), a = mix(.12, cab ? .85 : .95, k) + dry * 1.3, w = L * (cab ? .24 : .30) * mix(1.15, .85, abs(s)) * (1 - .55 * dry);
      ctx.save(); ctx.translate(...p); ctx.scale(dir, 1); ctx.rotate(a * fs); ctx.lineJoin = 'round';
      const tipx = L * .10; const half = d => { ctx.moveTo(0, L * .06); ctx.bezierCurveTo(d * w * 1.25, L * .02, d * w * 1.15, -L * .55, tipx, -L); };
      ctx.beginPath(); half(1); ctx.bezierCurveTo(-w * 1.15, -L * .55, -w * 1.25, L * .02, 0, L * .06); ctx.closePath();
      const c = mixc(LF, [226, 232, 148], (1 - k) * .4); ctx.strokeStyle = rgb(mixc(c, DK, .6)); ctx.lineWidth = 1.3; ctx.stroke(); ctx.fillStyle = rgb(mixc(c, [255, 255, 226], .16)); ctx.fill();
      ctx.beginPath(); half(1); ctx.quadraticCurveTo(L * .03, -L * .5, 0, L * .06); ctx.fillStyle = rgb(mixc(c, [30, 66, 40], .16)); ctx.fill();
      ctx.beginPath(); ctx.moveTo(0, L * .04); ctx.quadraticCurveTo(L * .03, -L * .5, tipx * .95, -L * .92); ctx.strokeStyle = rgb([232, 240, 206], .95); ctx.lineWidth = max(.7, L * .035); ctx.stroke(); ctx.restore();
    };
    const Y = mixc([250, 214, 40], [168, 128, 62], ns ? dry : 0), YD = [196, 146, 14];
    const bud = (x, y, r, a, c = [178, 198, 78]) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.beginPath(); ctx.ellipse(0, -r * .6, r * .62, r, 0, 0, 7); ctx.fillStyle = rgb(c); ctx.fill(); ctx.strokeStyle = rgb(mixc(c, DK, .55)); ctx.lineWidth = .7; ctx.stroke(); ctx.restore(); };
    // 白菜花：四瓣十字
    const cross = (x, y, r, a, sq) => { if (capOn) return cap('f', x, y, r, 1, 1, () => cross(x, y, r, a, sq), a, sq); const lm = lostOf(); ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(1, sq); ctx.lineWidth = .7; ctx.strokeStyle = rgb(YD);
      for (let i = 0; i < 4; i++) { ctx.rotate(PI / 2); if (lm >> i & 1) continue; ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-r * .25, -r * .4, -r * .62, -r * .75, -r * .3, -r); ctx.quadraticCurveTo(0, -r * 1.08, r * .3, -r); ctx.bezierCurveTo(r * .62, -r * .75, r * .25, -r * .4, 0, 0); ctx.fillStyle = rgb(i % 2 ? Y : mixc(Y, [255, 246, 150], .35)); ctx.fill(); ctx.stroke(); }
      ctx.beginPath(); ctx.arc(0, 0, r * .2, 0, 7); ctx.fillStyle = rgb([160, 178, 40]); ctx.fill(); ctx.restore(); };
    // 生菜花：小菊花头，一圈舌状花 + 绿色总苞
    const daisy = (x, y, r, a, k, sq, h) => { if (capOn) return cap('f', x, y, r, 1, 1, () => daisy(x, y, r, a, k, sq, h), a, sq); const lm = lostOf(); let li = 0; k *= 1 - ss(.02 + .08 * h, .16 + .08 * h, wz); const puff = ns ? 0 : ss(.22 + .08 * h, .38 + .08 * h, wz), gone = wz > .47 + .28 * h || h < rel; if (puff > .5) tips.push({ x, y: y - r * .5, h }); ctx.save(); ctx.translate(x, y); ctx.rotate(a);
      ctx.beginPath(); ctx.moveTo(-r * .2, r * .75); ctx.quadraticCurveTo(-r * .45, r * .3, -r * .3, -r * .25); ctx.lineTo(r * .3, -r * .25); ctx.quadraticCurveTo(r * .45, r * .3, r * .2, r * .75); ctx.closePath(); ctx.fillStyle = rgb(mixc([126, 170, 74], [176, 144, 86], dry)); ctx.fill(); ctx.strokeStyle = rgb(mixc([70, 108, 44], [110, 82, 44], dry)); ctx.lineWidth = .7; ctx.stroke();
      if (k > 0) { ctx.translate(0, -r * .25); ctx.scale(1, sq); for (const [n, q, c] of [[13, 1, Y], [8, .62, mixc(Y, [255, 244, 140], .5)]]) for (let i = 0; i < n; i++) { const t = i / n * 2 * PI + q, l = r * k * q; if (lm >> li++ & 1) continue; ctx.save(); ctx.rotate(t); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-l * .15, -l * .92); ctx.lineTo(0, -l); ctx.lineTo(l * .15, -l * .92); ctx.closePath(); ctx.fillStyle = rgb(c); ctx.fill(); ctx.strokeStyle = rgb(YD, .75); ctx.lineWidth = .5; ctx.stroke(); ctx.restore(); } ctx.beginPath(); ctx.arc(0, 0, r * .16, 0, 7); ctx.fillStyle = rgb([222, 168, 24]); ctx.fill(); }
      if (puff > 0 && !gone) { const l = r * 1.15 * puff; ctx.translate(0, -r * .35); ctx.beginPath(); ctx.arc(0, 0, l, 0, 7); ctx.fillStyle = 'rgba(250,250,244,.55)'; ctx.fill(); ctx.strokeStyle = 'rgba(158,158,146,.75)'; ctx.lineWidth = .5; ctx.beginPath(); for (let i = 0; i < 16; i++) { const t = i / 16 * 2 * PI, c = cos(t), s = sin(t); ctx.moveTo(c * l * .2, s * l * .2); ctx.lineTo(c * l, s * l); } ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = .9; ctx.beginPath(); for (let i = 0; i < 16; i++) { const t = (i + .5) / 16 * 2 * PI; ctx.moveTo(cos(t) * l * .72, sin(t) * l * .72); ctx.lineTo(cos(t) * l * 1.08, sin(t) * l * 1.08); } ctx.stroke(); }
      ctx.restore(); };
    const curve = (p, a, L) => { const out = []; let x = p[0], y = p[1]; const N = 8; for (let i = 0; i <= N; i++) { out.push(fl(push(x / P) * P, y)); const t = a * (1 - .65 * i / N) + wk * dirW * .7 * i / N; x += sin(t) * L / N; y -= cos(t) * L / N; } return out; };
    const on = (pts, s) => { const f = cl(s) * (pts.length - 1), i = min(pts.length - 2, f | 0); return [mix(pts[i][0], pts[i + 1][0], f - i), mix(pts[i][1], pts[i + 1][1], f - i)]; };
    // 总状花序：从下往上开，花蕾挤在顶上，最下面的先结角果
    const raceme = (pts, from, n, t0, r, rb = 0) => { const rc = rcN++;
      const ex = ss(t0 - .12, .98, b), sz = ss(.24, .5, b);
      const items = []; for (let j = 0; j < n; j++) { const s = j / (n - 1), at = 1 - (1 - s) * (1 - from) * mix(.22, 1, ex); items.push({ s, at, d: j % 2 ? 1 : -1, z: R(), ro: R() * 1.5 }); }
      for (const q of items) { const p = on(pts, q.at), age = b + (ns ? 0 : wz * 1.05) - (t0 + q.s * .36), L = r * mix(.7, 1.9, ex) * mix(1.15, .6, q.s) * sz, a = rb + q.d * mix(.45, 1.15, q.z * .5 + .5 * (1 - q.s)), e = fl(push((p[0] + sin(a) * L) / P) * P, p[1] - cos(a) * L); q.e = e; q.a = a; q.age = age;
        ctx.strokeStyle = rgb(mixc(ST, DK, .25)); ctx.lineWidth = max(.7, r * .14); ctx.beginPath(); ctx.moveTo(...p); ctx.lineTo(...e); ctx.stroke(); }
      for (const q of items) { const op = ss(0, .07, q.age), fade = ss(.32, .40, q.age);
        if (fade > 0) { const l = r * 2.1 * ss(.32, .5, q.age); const E = [q.e[0] + q.d * l * .4, q.e[1] - l], h = (q.z * 7.3) % 1, split = !ns && (wz > .47 + .28 * h || h < rel); tips.push({ x: E[0], y: E[1] + l * .4, h });
          for (const o of split ? [-.16, .16] : [0]) { ctx.strokeStyle = rgb(split ? [222, 200, 146] : mixc([92, 138, 56], [190, 156, 88], ss(.25, .46, wz))); ctx.lineWidth = max(.8, r * (split ? .12 : .28)); ctx.beginPath(); ctx.moveTo(...q.e); ctx.quadraticCurveTo(q.e[0] + q.d * l * .35 + o * l, q.e[1] - l * .4, E[0] + o * l * 1.4, E[1]); ctx.stroke(); } }
        if (op <= 0) bud(...q.e, r * .5 * sz * ss(-.5, -.05, q.age), q.a * .6, mixc([150, 184, 78], Y, ss(-.12, 0, q.age) * .8)); else if (fade < .97) { fid = rc * 100 + items.indexOf(q); cross(...q.e, r * op * (1 - fade) * (ns ? 1 - .5 * dry : 1), q.ro, mix(.7, 1, q.z)); } }
      const T = pts[pts.length - 1], tb = 1 - ss(.08, .35, wz); if (tb > .05) for (const [i, j] of [[-1, 0], [1, 0], [-.5, .7], [.5, .7], [0, 1.1], [0, .3]]) bud(T[0] + i * r * .42 * sz, T[1] - j * r * .5 * sz, r * .42 * sz * tb, i * .5);
    };
    const W = P * .062 * mix(.6, 1, ss(0, .5, b)), main = []; for (let i = 0; i <= 14; i++) main.push(ax(i / 14));
    const q = [];
    if (cab) {
      for (let i = 0; i < 7; i++) q.push({ z: cos(p0 + G * i), h: .24 + i * .075, f: () => stemLeaf(ax(.24 + i * .075), p0 + G * i, P * (.50 - i * .05), ss(.04 + i * .035, .42 + i * .03, b)) });
      for (let i = 0; i < 5; i++) { const d = i % 2 ? 1 : -1; q.push({ z: i % 3 ? .2 : -.2, f: () => { const k = ss(.38 + i * .02, .92, b); if (k < .03) return; const c = curve(ax(.50 + i * .075), rB(.5 + i * .075) + d * (.78 - i * .03), H * (.40 - i * .045) * k); line(c, W * .5, W * .25, ST); raceme(c, .45, 8, .62 + (4 - i) * .02, P * .062, rB(.7)); } }); }
    } else {
      for (let i = 0; i < 9; i++) q.push({ z: cos(p0 + G * i), h: .22 + i * .062, f: () => stemLeaf(ax(.22 + i * .062), p0 + G * i, P * (.50 - i * .042), ss(.04 + i * .03, .42 + i * .03, b)) });
      for (let i = 0; i < 9; i++) { const d = i % 2 ? 1 : -1, r = P * .066, jj = [R(), R(), R(), R(), R()], f0 = .54 + i * .05; q.push({ z: i % 3 ? .2 : -.2, f: () => { const k = ss(.32 + i * .012, .86, b); if (k < .03) return;
        const c = curve(ax(f0), rB(f0) + d * (.86 - i * .045), H * (1.02 - f0) * (i > 6 ? 1.15 : .98) * k); line(c, W * .42, W * .18, ST);
        jj.forEach((h, j) => { const e = d * (j % 2 ? 1 : -1), s = .52 + j * .12, T = j === 4 ? c[8] : null, m = T ? [T, T] : curve(on(c, s), rB(.85) + e * .6 + d * .15, H * .10 * (1.1 - j * .1) * k); if (!T) line(m, W * .22, W * .14, ST);
          const E = m[m.length - 1].slice(), op = ss(0, .08, b - (.58 + h * .5)); fid = dcN++; daisy(E[0], E[1] - r * .5, r * mix(.55, 1, max(op, ss(.4, .8, b) * .5)), (T ? d * .15 : e * .3), op, mix(.55, .85, jj[(j + 1) % 5]), h); }); } }); }
    }
    tips.top = { x: ax(.9)[0], y: ax(.9)[1], a: rB(.9) }; tips.at = []; for (let i = 0; i <= 20; i++) tips.at.push(ax(i / 20)); tips.H = H;
    const hi = main[7]; if (brk && brk.pt) { const m = ctx.getTransform().transformPoint({ x: hi[0], y: hi[1] }); brk.pt(m.x, m.y); } const U = f => { if (!brk) return f(); if (brk.up <= 0) return; ctx.save(); ctx.globalAlpha = brk.up; ctx.translate(...hi); ctx.rotate(brk.a); ctx.translate(-hi[0], -hi[1]); f(); ctx.restore(); };
    const Lw = f => { if (!brk) return f(); ctx.save(); ctx.globalAlpha = brk.low ?? 1; f(); ctx.restore(); }, go = v => (v.h ?? 1) < .5 ? Lw(v.f) : U(v.f);
    const LQ = lay ? lay.sq ?? 1 : 1; if (lay) { ctx.save(); ctx.rotate(lay.a); ctx.scale(LQ, 1); }
    q.filter(v => v.z < 0).forEach(go);
    if (brk) { Lw(() => line(main.slice(0, 8), W, W * .7, ST)); U(() => line(main.slice(7), W * .7, W * .4, ST));
      const sp = (s, y) => { ctx.fillStyle = rgb(mixc([240, 244, 206], STRAW, dry)); ctx.strokeStyle = rgb(mixc(ST, DK, .5)); ctx.lineWidth = .7; ctx.beginPath(); ctx.moveTo(hi[0] - W * .4, hi[1] + y); ctx.lineTo(hi[0] - W * .3, hi[1] - s * W * .9); ctx.lineTo(hi[0] - W * .08, hi[1] - s * W * .2); ctx.lineTo(hi[0] + W * .1, hi[1] - s * W * 1.3); ctx.lineTo(hi[0] + W * .22, hi[1] - s * W * .3); ctx.lineTo(hi[0] + W * .4, hi[1] + y); ctx.closePath(); ctx.fill(); ctx.stroke(); }; Lw(() => sp(1, 0)); if (abs(brk.a) > .5) U(() => sp(-.7, 0)); }
    else line(main, W, W * .4, ST);
    q.filter(v => v.z >= 0).forEach(go);
    U(() => { if (cab) raceme(main, .76, 14, .54, P * .068, rB(.9));
    else { const r = P * .07, T = main[14], op = ss(0, .08, b - .57), z = ss(.25, .5, b); fid = 999; if (z > 0) daisy(T[0], T[1] - r * .4, r * mix(.5, 1, op) * z, 0, op, .75, .5); } });
    if (lay) { if (lay.fr > 0) { ctx.lineCap = 'round'; for (let i = 0; i < 7; i++) { const x = (i / 6 - .5) * W * 1.1, l = W * (.8 + .9 * ((i * 37) % 10) / 10) * lay.fr; for (const [c, w] of [[rgb(DK), 1.7], [rgb([222, 200, 146]), .9]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x * .7, -2); ctx.quadraticCurveTo(x, l * .5, x * 1.7 + (i % 2 ? 2 : -2), l); ctx.stroke(); } } }
      ctx.restore(); const c = cos(lay.a), n = sin(lay.a), rt = (x, y) => [x * LQ * c - y * n, x * LQ * n + y * c];
      for (let i = n0; i < tips.length; i++) { const v = rt(tips[i].x, tips[i].y); tips[i].x = v[0]; tips[i].y = v[1]; } const v = rt(tips.top.x, tips.top.y); tips.top.x = v[0]; tips.top.y = v[1]; tips.at = tips.at.map(v => rt(...v)); }
  }
  const WSTAGES = [[0, '花谢'], [.22, '结籽'], [.47, '撒种'], [.78, '枯倒']], wstage = w => WSTAGES.filter(s => w >= s[0]).pop()[1];
  return { drawPlant, stage, bstage, wstage, STAGES };
})();
