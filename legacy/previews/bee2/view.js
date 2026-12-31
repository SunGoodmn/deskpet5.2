(()=>{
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

  const cache = {};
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
    let stemDone = false;
    for (const q of list) { if (part === 1 ? q.key >= 0 : part === 2 && q.key < 0) continue; if (!stemDone && q.key >= 0) { stem(); if (b > 0 || sb > 0) { const X = tip[0] + baseX(12), Z = tip[1] + baseZ(12); ctx.save(); ctx.translate(X * P, -Z * P); const n = tips.length, DB = v => drawBloom(ctx, v, P, tips, x => { const e = .075 * wall; return push(x + X - e) + e - X; }, wall, (x, y) => { const q = fl(x + X * P, y - Z * P); return [q[0] - X * P, q[1] + Z * P]; }); if (brk) DB({ ...o, b: 1, brk, bx: brk.bx ?? bx0 }); else { if (stub > 0) DB({ ...o, b: 1, bx: 0, brk: { a: 0, dry: 1, up: 0, low: stub } }); if (sb > 0) DB({ ...o, b: sb }); } ctx.restore(); if (tips.top) { tips.piv = [X * P, -Z * P]; tips.top.x += X * P; tips.top.y -= Z * P; for (const a of tips.at) { a[0] += X * P; a[1] -= Z * P; } } for (let i = n; i < tips.length; i++) { tips[i].x += X * P; tips[i].y -= Z * P; } }; stemDone = true; } leaf(q); }
    if (!stemDone && part !== 1) stem();

    function leaf({ l, g, wilt, nb = 0, fall = 0, ate = 0 }) {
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
      th0 += wi * ((wall ? 2.35 : ns ? .95 : 1.35) - th0) * .9; curl *= 1 - wi;
      const bend = curl + wi * .55 + (curl ? .25 : 1) * l.bend * (l.head ? 1 - .75 * ss(.02, .4, b) : 1) * (l.head ? ss(.3, 1, g) : unf) + (l.cot ? wilt * .8 : 0);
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
      ctx.globalAlpha = 1;
    }
    // 种皮：挂在子叶上，展开时掉下来
    const fall = ss(.125, .165, t);
    if (up > 0 && fall < 1 && part !== 1) { const a = tip[2], h = .055 * ss(.06, .10, t); ctx.fillStyle = cab ? '#6b4428' : '#4a4038'; ctx.beginPath(); ctx.ellipse((tip[0] + sin(a) * h + fall * .05) * P, -mix(tip[1] + cos(a) * h, .01, fall * fall) * P, (cab ? .026 : .014) * P, (cab ? .02 : .036) * P, a, 0, 7); ctx.fill(); }
    if ((!wall || floor) && !cut && !clod && part !== 1) soil(0);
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
    const stemLeaf = (p, phi, len, k) => {
      if (len * k < 1) return; const L = len * k, s = wall ? wall * (.35 + .65 * abs(sin(phi))) : sin(phi), dir = s < 0 ? -1 : 1, fs = max(.35, abs(s)), a = mix(.12, cab ? .85 : .95, k) + dry * 1.3, w = L * (cab ? .24 : .30) * mix(1.15, .85, abs(s)) * (1 - .55 * dry);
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
    const cross = (x, y, r, a, sq) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(1, sq); ctx.lineWidth = .7; ctx.strokeStyle = rgb(YD);
      for (let i = 0; i < 4; i++) { ctx.rotate(PI / 2); ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-r * .25, -r * .4, -r * .62, -r * .75, -r * .3, -r); ctx.quadraticCurveTo(0, -r * 1.08, r * .3, -r); ctx.bezierCurveTo(r * .62, -r * .75, r * .25, -r * .4, 0, 0); ctx.fillStyle = rgb(i % 2 ? Y : mixc(Y, [255, 246, 150], .35)); ctx.fill(); ctx.stroke(); }
      ctx.beginPath(); ctx.arc(0, 0, r * .2, 0, 7); ctx.fillStyle = rgb([160, 178, 40]); ctx.fill(); ctx.restore(); };
    // 生菜花：小菊花头，一圈舌状花 + 绿色总苞
    const daisy = (x, y, r, a, k, sq, h) => { k *= 1 - ss(.02 + .08 * h, .16 + .08 * h, wz); const puff = ns ? 0 : ss(.22 + .08 * h, .38 + .08 * h, wz), gone = wz > .47 + .28 * h || h < rel; if (puff > .5) tips.push({ x, y: y - r * .5, h }); ctx.save(); ctx.translate(x, y); ctx.rotate(a);
      ctx.beginPath(); ctx.moveTo(-r * .2, r * .75); ctx.quadraticCurveTo(-r * .45, r * .3, -r * .3, -r * .25); ctx.lineTo(r * .3, -r * .25); ctx.quadraticCurveTo(r * .45, r * .3, r * .2, r * .75); ctx.closePath(); ctx.fillStyle = rgb(mixc([126, 170, 74], [176, 144, 86], dry)); ctx.fill(); ctx.strokeStyle = rgb(mixc([70, 108, 44], [110, 82, 44], dry)); ctx.lineWidth = .7; ctx.stroke();
      if (k > 0) { ctx.translate(0, -r * .25); ctx.scale(1, sq); for (const [n, q, c] of [[13, 1, Y], [8, .62, mixc(Y, [255, 244, 140], .5)]]) for (let i = 0; i < n; i++) { const t = i / n * 2 * PI + q, l = r * k * q; ctx.save(); ctx.rotate(t); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-l * .15, -l * .92); ctx.lineTo(0, -l); ctx.lineTo(l * .15, -l * .92); ctx.closePath(); ctx.fillStyle = rgb(c); ctx.fill(); ctx.strokeStyle = rgb(YD, .75); ctx.lineWidth = .5; ctx.stroke(); ctx.restore(); } ctx.beginPath(); ctx.arc(0, 0, r * .16, 0, 7); ctx.fillStyle = rgb([222, 168, 24]); ctx.fill(); }
      if (puff > 0 && !gone) { const l = r * 1.15 * puff; ctx.translate(0, -r * .35); ctx.beginPath(); ctx.arc(0, 0, l, 0, 7); ctx.fillStyle = 'rgba(250,250,244,.55)'; ctx.fill(); ctx.strokeStyle = 'rgba(158,158,146,.75)'; ctx.lineWidth = .5; ctx.beginPath(); for (let i = 0; i < 16; i++) { const t = i / 16 * 2 * PI, c = cos(t), s = sin(t); ctx.moveTo(c * l * .2, s * l * .2); ctx.lineTo(c * l, s * l); } ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = .9; ctx.beginPath(); for (let i = 0; i < 16; i++) { const t = (i + .5) / 16 * 2 * PI; ctx.moveTo(cos(t) * l * .72, sin(t) * l * .72); ctx.lineTo(cos(t) * l * 1.08, sin(t) * l * 1.08); } ctx.stroke(); }
      ctx.restore(); };
    const curve = (p, a, L) => { const out = []; let x = p[0], y = p[1]; const N = 8; for (let i = 0; i <= N; i++) { out.push(fl(push(x / P) * P, y)); const t = a * (1 - .65 * i / N) + wk * dirW * .7 * i / N; x += sin(t) * L / N; y -= cos(t) * L / N; } return out; };
    const on = (pts, s) => { const f = cl(s) * (pts.length - 1), i = min(pts.length - 2, f | 0); return [mix(pts[i][0], pts[i + 1][0], f - i), mix(pts[i][1], pts[i + 1][1], f - i)]; };
    // 总状花序：从下往上开，花蕾挤在顶上，最下面的先结角果
    const raceme = (pts, from, n, t0, r, rb = 0) => {
      const ex = ss(t0 - .12, .98, b), sz = ss(.24, .5, b);
      const items = []; for (let j = 0; j < n; j++) { const s = j / (n - 1), at = 1 - (1 - s) * (1 - from) * mix(.22, 1, ex); items.push({ s, at, d: j % 2 ? 1 : -1, z: R(), ro: R() * 1.5 }); }
      for (const q of items) { const p = on(pts, q.at), age = b + (ns ? 0 : wz * 1.05) - (t0 + q.s * .36), L = r * mix(.7, 1.9, ex) * mix(1.15, .6, q.s) * sz, a = rb + q.d * mix(.45, 1.15, q.z * .5 + .5 * (1 - q.s)), e = fl(push((p[0] + sin(a) * L) / P) * P, p[1] - cos(a) * L); q.e = e; q.a = a; q.age = age;
        ctx.strokeStyle = rgb(mixc(ST, DK, .25)); ctx.lineWidth = max(.7, r * .14); ctx.beginPath(); ctx.moveTo(...p); ctx.lineTo(...e); ctx.stroke(); }
      for (const q of items) { const op = ss(0, .07, q.age), fade = ss(.32, .40, q.age);
        if (fade > 0) { const l = r * 2.1 * ss(.32, .5, q.age); const E = [q.e[0] + q.d * l * .4, q.e[1] - l], h = (q.z * 7.3) % 1, split = !ns && (wz > .47 + .28 * h || h < rel); tips.push({ x: E[0], y: E[1] + l * .4, h });
          for (const o of split ? [-.16, .16] : [0]) { ctx.strokeStyle = rgb(split ? [222, 200, 146] : mixc([92, 138, 56], [190, 156, 88], ss(.25, .46, wz))); ctx.lineWidth = max(.8, r * (split ? .12 : .28)); ctx.beginPath(); ctx.moveTo(...q.e); ctx.quadraticCurveTo(q.e[0] + q.d * l * .35 + o * l, q.e[1] - l * .4, E[0] + o * l * 1.4, E[1]); ctx.stroke(); } }
        if (op <= 0) bud(...q.e, r * .5 * sz * ss(-.5, -.05, q.age), q.a * .6, mixc([150, 184, 78], Y, ss(-.12, 0, q.age) * .8)); else if (fade < .97) cross(...q.e, r * op * (1 - fade) * (ns ? 1 - .5 * dry : 1), q.ro, mix(.7, 1, q.z)); }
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
          const E = m[m.length - 1].slice(), op = ss(0, .08, b - (.58 + h * .5)); daisy(E[0], E[1] - r * .5, r * mix(.55, 1, max(op, ss(.4, .8, b) * .5)), (T ? d * .15 : e * .3), op, mix(.55, .85, jj[(j + 1) % 5]), h); }); } }); }
    }
    tips.top = { x: ax(.9)[0], y: ax(.9)[1], a: rB(.9) }; tips.at = []; for (let i = 0; i <= 20; i++) tips.at.push(ax(i / 20)); tips.H = H;
    const hi = main[7], U = f => { if (!brk) return f(); if (brk.up <= 0) return; ctx.save(); ctx.globalAlpha = brk.up; ctx.translate(...hi); ctx.rotate(brk.a); ctx.translate(-hi[0], -hi[1]); f(); ctx.restore(); };
    const Lw = f => { if (!brk) return f(); ctx.save(); ctx.globalAlpha = brk.low ?? 1; f(); ctx.restore(); }, go = v => (v.h ?? 1) < .5 ? Lw(v.f) : U(v.f);
    const LQ = lay ? lay.sq ?? 1 : 1; if (lay) { ctx.save(); ctx.rotate(lay.a); ctx.scale(LQ, 1); }
    q.filter(v => v.z < 0).forEach(go);
    if (brk) { Lw(() => line(main.slice(0, 8), W, W * .7, ST)); U(() => line(main.slice(7), W * .7, W * .4, ST));
      const sp = (s, y) => { ctx.fillStyle = rgb(mixc([240, 244, 206], STRAW, dry)); ctx.strokeStyle = rgb(mixc(ST, DK, .5)); ctx.lineWidth = .7; ctx.beginPath(); ctx.moveTo(hi[0] - W * .4, hi[1] + y); ctx.lineTo(hi[0] - W * .3, hi[1] - s * W * .9); ctx.lineTo(hi[0] - W * .08, hi[1] - s * W * .2); ctx.lineTo(hi[0] + W * .1, hi[1] - s * W * 1.3); ctx.lineTo(hi[0] + W * .22, hi[1] - s * W * .3); ctx.lineTo(hi[0] + W * .4, hi[1] + y); ctx.closePath(); ctx.fill(); ctx.stroke(); }; Lw(() => sp(1, 0)); if (abs(brk.a) > .5) U(() => sp(-.7, 0)); }
    else line(main, W, W * .4, ST);
    q.filter(v => v.z >= 0).forEach(go);
    U(() => { if (cab) raceme(main, .76, 14, .54, P * .068, rB(.9));
    else { const r = P * .07, T = main[14], op = ss(0, .08, b - .57), z = ss(.25, .5, b); if (z > 0) daisy(T[0], T[1] - r * .4, r * mix(.5, 1, op) * z, 0, op, .75, .5); } });
    if (lay) { if (lay.fr > 0) { ctx.lineCap = 'round'; for (let i = 0; i < 7; i++) { const x = (i / 6 - .5) * W * 1.1, l = W * (.8 + .9 * ((i * 37) % 10) / 10) * lay.fr; for (const [c, w] of [[rgb(DK), 1.7], [rgb([222, 200, 146]), .9]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x * .7, -2); ctx.quadraticCurveTo(x, l * .5, x * 1.7 + (i % 2 ? 2 : -2), l); ctx.stroke(); } } }
      ctx.restore(); const c = cos(lay.a), n = sin(lay.a), rt = (x, y) => [x * LQ * c - y * n, x * LQ * n + y * c];
      for (let i = n0; i < tips.length; i++) { const v = rt(tips[i].x, tips[i].y); tips[i].x = v[0]; tips[i].y = v[1]; } const v = rt(tips.top.x, tips.top.y); tips.top.x = v[0]; tips.top.y = v[1]; tips.at = tips.at.map(v => rt(...v)); }
  }
  const WSTAGES = [[0, '花谢'], [.22, '结籽'], [.47, '撒种'], [.78, '枯倒']], wstage = w => WSTAGES.filter(s => w >= s[0]).pop()[1];
  return { drawPlant, stage, bstage, wstage, STAGES };
})();

;// 乌鸦本体：原样取自「乌鸦桌宠：整套动作预览」
const D='#2F364B',W='#434D6B',R='#66729A',B='#23262F',L='#A08A78',L2='#75665B',q=i=>document.getElementById(i);
const leg=(c,k)=>`<g class="${c}" stroke="${k}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" fill="none"><path class="b"/><path class="t" d="M-9 0L0 -2L14 0M0 -2L12 -5"/></g>`;
const ART=`<g class="fw"></g><g class="tail"></g>`+leg('far',L2)+leg('near',L)+`<g class="body">
<path d="M-50 -46C-40 -82 -8 -98 22 -96C48 -92 52 -62 38 -40C22 -17 -14 -13 -36 -26C-46 -32 -52 -38 -50 -46Z" fill="${D}" stroke="${R}" stroke-width="1.5"/>
<g class="wt" fill="none" stroke-linecap="round"><path d="M-34 -66L-43 -55M-24 -76L-33 -62M-12 -84L-22 -69M1 -89L-9 -74M34 -52L30 -38M26 -40L20 -27M12 -32L6 -21M-2 -28L-8 -19" stroke="#1B2030" stroke-width="3.2"/><path d="M-31 -64L-38 -55M-8 -84L-16 -72M31 -50L28 -41M9 -31L5 -23" stroke="#8FA3CC" stroke-width="1" opacity=".8"/><path d="M31 -36L26 -24L21 -32M14 -27L9 -15L4 -24M-4 -23L-10 -13L-14 -23M-22 -23L-29 -14L-32 -25" fill="${D}" stroke="${R}" stroke-width="1.2" stroke-linejoin="round"/></g></g><path class="br" fill="${D}"/><path class="brl" fill="none" stroke="${R}" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"/><g class="cov"><path class="cvb" d="M-50 -46C-40 -82 -8 -98 22 -96C48 -92 52 -62 38 -40C22 -17 -14 -13 -36 -26C-46 -32 -52 -38 -50 -46Z" fill="${D}"/><path class="cvl" d="M-50 -46C-40 -82 -8 -98 22 -96C48 -92 52 -62 38 -40C22 -17 -14 -13 -36 -26C-46 -32 -52 -38 -50 -46Z" fill="none" stroke="${R}" stroke-width="1.5"/><g class="scp"></g></g><g class="lw"></g><g class="fold"><g class="fo"></g><g class="pw"></g></g><g class="cvf"></g><g class="head"></g><g class="tb2"></g><path class="ht" fill="${D}" stroke="${R}" stroke-width="1.2" stroke-linejoin="round"/><g class="nw"></g><g class="fx" stroke="#8A7656" stroke-width="3" stroke-linecap="round"></g>`;
const cl=u=>Math.max(0,Math.min(1,u)),PI=Math.PI,ease=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u);},n=v=>v.toFixed(1),mix=(a,b,u)=>a+(b-a)*u,DEG=180/Math.PI,sin=Math.sin,cos=Math.cos;
const V={ce:-30,ln:135,lg:40,fl:15,fs:130,dn:50,bd:70,ab:160,af:220,pz:110,iz:90,dr:80,wa:190,so:135,l1:-5,l2:60,tl:200};
const PAL={top:{p:'#283046',s:'#333C56',t:'#3B4562',g:'#434E6E',m:'#4C587B',l:'#566388',e:'#65729B'},bot:{p:'#444D66',s:'#4B5570',t:'#414A63',g:'#363F58',m:'#30384F',l:'#2B3247',e:'#6C789C'},ftop:{p:'#1F2536',s:'#272E43',t:'#2D354C',g:'#333C56',m:'#3A4461',l:'#414C6B',e:'#4C587A'},fbot:{p:'#333B50',s:'#394259',t:'#323A50',g:'#2A3146',m:'#262C3F',l:'#222838',e:'#525D7C'}};
const KT=[0,.12,.25,.38,.5,.59,.69,.79,.89,.95];
const KE=[[.82,1.1,1.3],[.5,.72,1.2],[.04,.1,.6],[-.34,-.44,-.16],[-.5,-.76,-.74],[-.16,-.5,-1.02],[.34,.24,-1.0],[.68,.78,-.5],[.84,1.06,.42],[.86,1.14,1.06]];
const KS=[[-26,-2,-18],[-24,8,-12],[-14,24,4],[-4,34,16],[4,38,22],[-8,40,10],[-24,34,-6],[-34,22,-26],[-32,8,-30],[-28,0,-24]];
const KP=[.1,.2,.26,.22,.05,-.2,-.38,-.4,-.25,-.05];
function key(tab,w,j){w-=Math.floor(w);const N=KT.length;let i=N-1;while(i>0&&KT[i]>w)i--;
const g=k=>{const m=((k%N)+N)%N,z=Math.floor(k/N);return[KT[m]+z,j==null?tab[m]:tab[m][j]];},[t0,a]=g(i-1),[t1,b]=g(i),[t2,c]=g(i+1),[t3,d]=g(i+2),h=t2-t1,u=(w-t1)/h,m1=(c-a)/(t2-t0)*h,m2=(d-b)/(t3-t1)*h,u2=u*u,u3=u2*u;
return(2*u3-3*u2+1)*b+(u3-2*u2+u)*m1+(-2*u3+3*u2)*c+(u3-u2)*m2;}
const add=(a,b,k)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],nrm=a=>{const l=Math.hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l];},lin=(a,b,u)=>[mix(a[0],b[0],u),mix(a[1],b[1],u),mix(a[2],b[2],u)],crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const CA=.34,CC=.94,KX=-.1,LB0=[20,34,22],CB=[.3,.5,.7];
const lb=()=>[LB0[0]*V.iz/100,LB0[1]*V.iz/100,LB0[2]*mix(1,V.pz/100,.5)];
let AN=65,FO=0,ST=0,SW=0;
function pose(w,m0){const m=mix(.7,1,m0);
const ca=cos(AN/DEG),sa=sin(AN/DEG),rt=v=>[v[0]*ca-v[1]*sa,v[0]*sa+v[1]*ca,v[2]];
const lag=(V.lg-40)/100*.16,ang=(j,x)=>V.ce*CB[j]*mix(.4,1,m)+(k=>k*(k>0?V.ab:V.af)/2*m)(key(KE,x,j));
const wj=[w,w,w-lag],fl=V.fl/55,f=[];
for(let j=0;j<3;j++){const e=ang(j,wj[j])/DEG,s0=key(KS,wj[j],j),s=(j===2&&s0<0?s0*fl:s0)/DEG,d=[cos(e)*sin(s),sin(e),cos(e)*cos(s)],b=[-1,key(KP,w-j*.03)*m,0],c=nrm(add(b,d,-dot(b,d)));f.push({d:rt(d),c:rt(c)});}
const wb=(180-V.wa)/DEG,h=f[2];f[2]={d:nrm(add(add([0,0,0],h.d,cos(wb)),h.c,sin(wb))),c:nrm(add(add([0,0,0],h.c,cos(wb)),h.d,-sin(wb)))};
const k=ease(m0),g=V.dr/100;
if(k<1)[[-5-60*g,-25],[-10-72*g,8],[-15-72*g,-14]].forEach(([e,sv],j)=>{const E=e/DEG,Z=sv/DEG,d=[cos(E)*sin(Z),sin(E),cos(E)*cos(Z)],b=[-1,-.25,0],c=nrm(add(b,d,-dot(b,d))),D3=nrm(lin(d,f[j].d,k)),c1=lin(c,f[j].c,k);f[j]={d:D3,c:nrm(add(c1,D3,-dot(c1,D3)))};});
if(ST){const g=a=>[-sin(a/DEG),-cos(a/DEG)];[[14,.12],[-12,.12],[6,.1]].forEach(([a,o],j)=>{const v=g(a+SW),h=g(a+SW+90),d=nrm([v[0],v[1],o]),b=[h[0],h[1],0],cc=nrm(add(b,d,-dot(b,d)));f[j]={d,c:cc}})}
if(FO>0)[[[-.72,-.42,.5],[-.5,-.8,0]],[[.9,.2,.36],[-.93,-.36,0]],[[-.92,-.36,.1],[-.38,-.92,0]]].forEach(([d,c],j)=>{const u=ease(FO*1.15-(2-j)*.07),D3=nrm(lin(f[j].d,nrm(d),u)),c1=lin(f[j].c,nrm(c),u);f[j]={d:D3,c:nrm(add(c1,D3,-dot(c1,D3)))};});
const vel=(1-FO)*k*(ang(2,wj[2]+.02)-ang(2,wj[2]-.02))/.04*(V.still||ST?0:1);
return{f,bend:Math.max(-1,Math.min(1,-vel/520))*V.bd/50};}
const DROP=window.DROP={w:[],t:[],rw:-1,rt:-1,gw:0,gt:0,geoW:null,geoT:null};
function wing(w,m,far,root){
const k=mix(V.ln/100,.92,ease(FO)),o3=[root[0],-root[1]],LB=lb(),pz=V.pz/100,iz=V.iz/100,{f,bend}=pose(w,m),z=far?-1:1,cam=far?.26:CA;
const pr=p=>n(o3[0]+k*(p[0]+z*p[2]*KX))+' '+n(-o3[1]+k*(-p[1]*CC+z*p[2]*cam));
const S=[0,0,0],E=add(S,f[0].d,LB[0]),Wr=add(E,f[1].d,LB[1]),J=[S,E,Wr];
const frame=(j,u)=>{const a=f[j],b=f[Math.min(2,j+1)],d=nrm(lin(a.d,b.d,u)),c0=lin(a.c,b.c,u),c=nrm(add(c0,d,-dot(c0,d)));return{d,c,N:crs(c,d)};};
const nv=N=>N[0]*KX*z*.5+N[1]*cam*z*(far?-1:1)+N[2]*z*CC,vis=j=>nv(crs(f[j].c,f[j].d));
const pal=j=>PAL[(far?'f':'')+(vis(j)>=0?'top':'bot')];
function blade(b,F,th,Ln,wd,col,e,bn,sh){
const ed=Math.abs(nv(F.N));if(ed<.34){e=col;sh=0;}
const dr=add(add([0,0,0],F.c,cos(th)),F.d,sin(th)),qv=add(add([0,0,0],F.d,cos(th)),F.c,-sin(th)),pt=(l,t)=>pr(add(add(add(b,dr,Ln*l),qv,wd*t),F.N,Ln*bn*l*l));
return`<path d="M${pt(0,-.3)}C${pt(.3,-.52)} ${pt(.8,-.56)} ${pt(.95,-.24)}Q${pt(1.03,0)} ${pt(.95,.24)}C${pt(.8,.52)} ${pt(.3,.5)} ${pt(0,.3)}Z" fill="${col}" stroke="${e}" stroke-width=".9" stroke-linejoin="round"/>`+(sh?`<path d="M${pt(.3,0)}Q${pt(.65,0)} ${pt(.93,0)}" stroke="${e}" stroke-width=".8" fill="none" opacity=".65"/>`:'');}
const rad=1/DEG,sp=V.fs/100,PL=[46,49,54,60,66,72,76,76,69,57],dors=vis(1)>=0;
const S0=27,S1=PL[0]*pz*V.so/100,prog=i=>mix(S0,S1,i/11),PP=PL.map((v,i)=>Math.max(v*pz,S1+(76*pz-S1)*Math.min(1,i/6)*.999));
const at=(j,t,v)=>add(add(J[j],f[j].d,LB[j]*t),f[j].c,v);
const fan=i=>{const u=i/9;return mix(Math.min(86,16+58*u*mix(1,sp,.45)),80+u*8,ease(FO))*rad;};
const hF=i=>i<3?frame(1,.45+.2*i):frame(2,0),uF=t=>t>.6?frame(1,(t-.6)*.8):t<.25?frame(0,.6+t*1.6):frame(1,0);
const P=[],Q=[],T=[];const c2=pal(2),c1=pal(1),c0=pal(0);
const ord=(N,g)=>{let r='';for(let i=0;i<N;i++)r+=g(dors?N-1-i:i);return r;};
P.push(ord(10,i=>{if(!far){if(DROP.w.includes(i))return'';if(i===DROP.rw){const b=at(2,i/9*.95,4-2*i/9),F=hF(i),th=fan(i),dr=add(add([0,0,0],F.c,cos(th)),F.d,sin(th)),g=v=>pr(v).split(' ').map(Number);DROP.geoW=[g(b),g(add(b,dr,i<8?PP[i]:PL[i]*pz))]}}return blade(at(2,i/9*.95,4-2*i/9),hF(i),fan(i),(i<8?PP[i]:PL[i]*pz),mix(10.5,8,i/9)*mix(1,sp,.3)*mix(1,pz,.7),c2.p,c2.e,bend*mix(.12,.42,i/9),1)}));
P.push(ord(9,i=>blade(at(2,i/8,2),hF(i),fan(i+.6),mix(22,27,i/8)*mix(1,pz,.6),7.5*mix(1,pz,.6),c2.g,c2.e,bend*.06,0)));
Q.push(ord(8,i=>{const t=(i+.6)/8;return blade(at(1,t,4),uF(t),mix(0,16,t)*rad,prog(4+i),10*mix(1,sp,.3)*iz,c1.s,c1.e,bend*.1,1);}));
Q.push(ord(8,i=>{const t=(i+.6)/8;return blade(at(1,t,1),uF(t),mix(0,14,t)*rad,23*iz,9.5*iz,c1.g,c1.e,bend*.05,0);}));
Q.push(ord(8,i=>{const t=(i+.6)/8;return blade(at(1,t,-1),uF(t),mix(0,13,t)*rad,15*iz,9*iz,c1.m,c1.e,0,0);}));
T.push(ord(4,i=>{const t=(i+.5)/4;return blade(at(0,t,4),frame(0,t*.6),mix(-10,0,t)*rad,prog(i),12*iz,c0.t,c0.e,bend*.05,1);}));
T.push(ord(4,i=>{const t=(i+.5)/4;return blade(at(0,t,0),frame(0,t*.6),mix(-8,0,t)*rad,20*iz,10*iz,c0.g,c0.e,0,0);}));
const cp=(j,t,v)=>pr(at(j,t,v)),pg=lin(S,Wr,.5),lead=add(add(pg,f[0].c,-4),f[1].d,2);
const skin=`<path d="M${cp(0,0,10)}Q${cp(0,-.25,2)} ${cp(0,.05,-5)}Q${pr(lead)} ${cp(1,.97,-6)}L${cp(2,.55,-4)}Q${cp(2,1.15,-2)} ${cp(2,1.05,2)}L${cp(2,.3,6)}L${cp(1,.95,6)}Q${cp(1,.45,6)} ${cp(1,0,7)}Q${cp(0,.5,9)} ${cp(0,0,10)}Z" fill="${c1.l}" stroke="${c1.e}" stroke-width=".9" stroke-linejoin="round"/>`;
let sc='';if(dors)for(let i=0;i<7;i++){const t=.08+i*.125;sc+=`M${cp(1,t-.05,-1.5)}Q${cp(1,t,4)} ${cp(1,t+.05,-1.5)}`;}
if(dors)for(let i=0;i<3;i++){const t=.3+i*.27;sc+=`M${cp(0,t-.1,1)}Q${cp(0,t,6)} ${cp(0,t+.1,1)}`;}
let al='';for(let i=0;i<3;i++)al+=blade(at(2,.02+i*.05,-3+i*2),frame(2,0),(74-i*9)*rad,20-i*4,6,c2.m,c2.e,0,0);
const fold=dot(f[1].d,f[2].d),dep=j=>{const p=at(j,.5,20);return p[2]*z*CC+p[1]*cam*.5;};
const hand=P.join(''),fore=Q.join(''),up=T.join('');
const front=fold<.45?dep(2)>dep(1):!dors;
return(front?up+fore+hand:hand+fore+up)+skin+(sc&&`<path d="${sc}" fill="none" stroke="${c1.e}" stroke-width=".9" stroke-linecap="round"/>`)+al;}
function fblade(P,b,th,L,w,col,e,sh){
const d=[sin(th),cos(th)],q=[cos(th),-sin(th)],pt=(l,k)=>{const r=P(b[0]+d[0]*L*l+q[0]*w*k,b[1]+d[1]*L*l+q[1]*w*k);return n(r[0])+' '+n(r[1]);};
return`<path d="M${pt(0,-.3)}C${pt(.3,-.52)} ${pt(.82,-.56)} ${pt(.96,-.2)}Q${pt(1.02,.02)} ${pt(.95,.22)}C${pt(.8,.52)} ${pt(.3,.5)} ${pt(0,.3)}Z" fill="${col}" stroke="${e}" stroke-width=".9" stroke-linejoin="round"/>`+(sh?`<path d="M${pt(.35,0)}L${pt(.93,.02)}" stroke="${e}" stroke-width=".8" fill="none" opacity=".7"/>`:'');}
function folded(){
const c=PAL.top,P=(u,v)=>[u,v],dir=Math.atan2(-1,.44);let o='';
for(let i=0;i<6;i++)o+=fblade(P,[-16+i*.8,-37-i*2.6],dir-.07+i*.035,64-i*5,7.5,c.p,c.e,1);
for(let i=0;i<7;i++)o+=fblade(P,[2+i*.6,-37-i*5.4],dir-.17+i*.06,47+i*1.2-i*i*.35,9.5,c.s,c.e,1);
for(let i=0;i<3;i++)o+=fblade(P,[6,-63-i*5],dir+.16+i*.05,44-i*7,11,c.t,c.e,1);
for(let i=0;i<7;i++)o+=fblade(P,[12+i*.3,-40-i*6],dir-.2+i*.075,29,9.5,c.g,c.e,0);
for(let i=0;i<7;i++)o+=fblade(P,[19,-43-i*5.8],dir-.22+i*.08,21,9,c.m,c.e,0);
o+=`<path d="M27 -46C14 -40 5 -52 6 -68C8 -84 22 -88 29 -78C34 -68 34 -54 27 -46Z" fill="${c.l}" stroke="${c.e}" stroke-width=".9"/>`;
let sc='';for(const[x,y]of[[10,-56],[10,-66],[13,-76],[17,-50],[18,-60],[19,-70],[25,-55],[26,-65]])sc+=`M${x+2} ${y-3.5}Q${x-3} ${y} ${x+2} ${y+3.5}`;
return o+`<path d="${sc}" fill="none" stroke="${c.e}" stroke-width=".9" stroke-linecap="round"/>`;}
function scap(f,k){let o='';const c=PAL.top;for(const[x,y,a,L,w]of[[-14,-79,152,27,13],[-4,-84,156,29,14],[7,-86,160,30,15],[18,-85,164,30,15],[-12,-68,148,27,13],[-1,-73,151,29,14],[10,-75,154,30,15],[21,-75,157,29,14]]){const A=(a+k*13)/DEG,d=[cos(A),sin(A)],p=[-d[1],d[0]],pt=(l,t)=>n(x+d[0]*L*l*(.35+.65*f)+p[0]*w*t)+' '+n(y+d[1]*L*l*(.35+.65*f)+p[1]*w*t);
o+=`<path d="M${pt(0,-.35)}C${pt(.3,-.62)} ${pt(.85,-.6)} ${pt(1,0)}C${pt(.85,.6)} ${pt(.3,.62)} ${pt(0,.35)}Z" fill="${D}"/><path d="M${pt(.45,-.55)}C${pt(.75,-.58)} ${pt(.93,-.35)} ${pt(1,0)}C${pt(.93,.35)} ${pt(.75,.58)} ${pt(.45,.55)}" fill="none" stroke="${R}" stroke-width="1" stroke-linecap="round" opacity=".75"/>`}return o}
function toes(cu,op){const P=(a,L)=>[cos(a/DEG)*L,sin(a/DEG)*L],e=[[-9,0],[14,0],[12.5,-2.4],[12,-5]],O=[P(172,16),P(36,22),P(2,25),P(-32,22)],C=[[-2,5],[5,7],[6.5,5],[7,3]];return e.map((v,i)=>{const x=mix(mix(v[0],O[i][0],op),C[i][0],cu),y=mix(mix(v[1],O[i][1],op),C[i][1],cu),r=i&&i<3?.45:.5;return`M0 -2Q${n(x*r)} ${n(y*r-2+op*1.4-cu*2)} ${n(x)} ${n(y)}`}).join('')}
// 羽管：整根和正常羽毛一样长。壳箍住 [0,ed]（从根算），箍着的地方细得像筷子，壳掉到哪儿就蓬开到哪儿
const PIN=window.PIN={op:.42,puf:1};for(const k of['w','t'])PIN[k]={p:1,gl:1,lo:0,wb:0,ed:1,pop:0,pv:0,slv:null};
PIN.e=p=>p<=0?1:p<.5?1-1.08*p:Math.max(0,.46*(1-(p-.5)/.5));
PIN.geo={w:{b:[-13,-47],th:Math.atan2(-1,.44)+.01,L:59,w:8.4},t:{i:5,L:82,w:12.5}};PIN.SL=.54;
function pinF(C0,w,P){if(P.gl!=null&&P.gl<1){const g=Math.max(.04,P.gl);C0=C0.map(p=>[mix(C0[0][0],p[0],g),mix(C0[0][1],p[1],g)])}const cum=[0];for(let i=1;i<C0.length;i++)cum.push(cum[i-1]+Math.hypot(C0[i][0]-C0[i-1][0],C0[i][1]-C0[i-1][1]));const LT=cum[cum.length-1],at=l=>{const s=l*LT;let i=1;while(i<cum.length-1&&cum[i]<s)i++;const h=cum[i]-cum[i-1]||1,u=(s-cum[i-1])/h,A=C0[i-1],B=C0[i],m=Math.hypot(B[0]-A[0],B[1]-A[1])||1;return{x:A[0]+(B[0]-A[0])*u,y:A[1]+(B[1]-A[1])*u,d:[(B[0]-A[0])/m,(B[1]-A[1])/m]}};
const iv=[];if(P.ed>.015)iv.push([0,P.ed]);if(P.slv!=null&&P.slv<1.02)iv.push([P.slv,P.slv+PIN.SL]);
const sq=l=>{let k=1;for(const[a,b]of iv){const d=Math.max(a-l,l-b,0);k*=ease(d/.15)}return k},pf=u=>u<.3?mix(.3,.52,u/.3):u<.62?.54:.54*Math.sqrt(Math.max(0,1-Math.pow((u-.62)/.385,2.4)));
const N=48,half=u=>{const k=sq(u);return Math.max(u>.97?.55:1.05,w*pf(u)*k*(1+P.pop*k))},pt=(q0,t)=>n(q0.x-q0.d[1]*t)+' '+n(q0.y+q0.d[0]*t);let l=[],r=[],mid=[];for(let i=0;i<=N;i++){const u=i/N,q0=at(u),h=half(u);l.push(pt(q0,h));r.push(pt(q0,-h));mid.push(pt(q0,0))}
let o=`<path d="M${l.join('L')}L${r.reverse().join('L')}Z" fill="#48547A" stroke="#8390B6" stroke-width=".9" stroke-linejoin="round"/><path d="M${mid.slice(0,-1).join('L')}" fill="none" stroke="#8390B6" stroke-width=".8" opacity=".8"/>`;
// 羽枝：越靠近箍口，越是挤在一起往外炸
let bb='';for(let u=.06;u<.95;u+=.055){const k=sq(u);if(k<.12||k>.985)continue;const q0=at(u),h=half(u)*.86,f=Math.min(.96,u+.05+.05*(1-k)),e=at(f);bb+=`M${pt(q0,0)}L${pt(e,h)}M${pt(q0,0)}L${pt(e,-h)}`}o+=`<path d="${bb}" fill="none" stroke="#8390B6" stroke-width=".55" opacity=".5"/>`;
const lo=P.lo||0;for(const[a,b]of iv){const M=Math.max(2,Math.ceil((Math.min(1,b)-a)*18)),L1=[],R1=[],E=at(1),pp=u=>{if(u<=1)return at(u);const x=(u-1)*LT;return{x:E.x+E.d[0]*x,y:E.y+E.d[1]*x,d:E.d}},M2=b>1?M+6:M,sl=a>0;for(let i=0;i<=M2;i++){const u=mix(a,b,i/M2),q0=pp(u),h=(i==M2&&b>=.99?.9:1.95)+(sl?0:lo*.5*Math.max(0,1-(b-u)*9));L1.push(pt(q0,h));R1.push(pt(q0,-h))}
let rg='';for(let u=a+.05;u<b-.02;u+=.05){const q0=pp(u);rg+=`M${pt(q0,1.6)}L${pt(q0,-1.6)}`}
o+=`<g opacity="${Math.min(1,PIN.op*(sl?1.5:1)).toFixed(2)}"><path d="M${L1.join('L')}L${R1.reverse().join('L')}Z" fill="#D3D8E2" stroke="#99A2B6" stroke-width=".6" stroke-linejoin="round"/><path d="${rg}" stroke="#99A2B6" stroke-width=".45" fill="none"/></g>`;
if(!sl&&lo>.02){const u=Math.max(.02,b-.09),A=pp(b),B=pp(u),D2=pp(Math.max(0,b-.16));o+=`<path d="M${pt(A,.6)}L${pt(pp(b-.03),-.7)}L${pt(B,.8)}L${pt(pp(Math.max(0,b-.125)),-.4)}L${pt(D2,1)}M${pt(B,.8)}L${pt(pp(Math.max(0,b-.1)),1.9)}" fill="none" stroke="#1A2030" stroke-width=".85" stroke-linejoin="round" stroke-linecap="round" opacity="${lo.toFixed(2)}"/>`}}
return o}
function cfeather(C,w,col){const N=C.length-1,l=[],r=[];for(let i=0;i<=N;i++){const a=C[Math.max(0,i-1)],b=C[Math.min(N,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],m=Math.hypot(dx,dy)||1,u=i/N,h=w*(u<.3?mix(.28,.52,u/.3):u<.72?.54:.54*Math.sqrt(Math.max(0,1-((u-.72)/.3)**2)));l.push(n(C[i][0]-dy/m*h)+' '+n(C[i][1]+dx/m*h));r.push(n(C[i][0]+dy/m*h)+' '+n(C[i][1]-dx/m*h))}
const Z=C[N],Y=C[N-1],zl=Math.hypot(Z[0]-Y[0],Z[1]-Y[1])||1;l.pop();r.pop();l.push(n(Z[0]+(Z[0]-Y[0])/zl*1.5)+' '+n(Z[1]+(Z[1]-Y[1])/zl*1.5));
return`<path d="M${l.join('L')}L${r.reverse().join('L')}Z" fill="${col}" stroke="${pal0.e}" stroke-width=".9" stroke-linejoin="round"/><path d="M${C.slice(3,-1).map(p=>n(p[0])+' '+n(p[1])).join('L')}" fill="none" stroke="${pal0.e}" stroke-width=".8" opacity=".6"/>`}
// 翅膀从收拢到打开。收拢时和 folded() 逐根重合；肱骨、前臂、手三段骨头按角度转，肘和腕联动，每根羽毛长在自己的骨头上跟着走
const WK={S:[24,-78],
 fold:{h:[-35,40],f:[133,31],m:[-56,40]},// 角度：0 向下，负 向后，正 向前；第二个数是看上去的长度
 sq:{h:[-46,27],f:[31,31],m:[-30,19]},lie:{h:[-52,24],f:[40,26],m:[-30,17]},st:{h:[-17,36],f:[13,46],m:[-3,44]},far:{h:[-112,14],f:[122,16],m:[-118,15]}};
function swing(k,fl,far,br,st=0,tr=0){
 const B=ease(cl(k/.82)),ov=Math.max(0,k-1),op=far?WK.far:st?WK.st:null,g=(b,i)=>op?op[b][i]+(st&&!i?tr:0):mix(WK.sq[b][i],WK.lie[b][i],fl);
 const bone=(b,u,z)=>[mix(WK.fold[b][0],g(b,0),u),mix(WK.fold[b][1],g(b,1),u)],to=(p,[a,L],t=1)=>[p[0]+sin(a/DEG)*L*t,p[1]+cos(a/DEG)*L*t];
 const sk=u=>{const h=bone('h',u),f=bone('f',u),m=bone('m',u),E=to(WK.S,h),Wr=to(E,f);return{h:[WK.S,h],f:[E,f],m:[Wr,m]}},K0=sk(0),K=sk(B),at=(Z,b,t)=>to(Z[b][0],Z[b][1],t);
 const c=PAL[far?'ftop':'top'],P=(u,v)=>[u,v],dir=Math.atan2(-1,.44)*DEG;let o='';
 // b 骨头 t 位置；x,y,a,L,w 收拢时的样子；A,L2,w2 打开时的样子；d 晚多少才滑出来
 const F=(b,t,x,y,a,L,w,A,L2,w2,col,sh,d=0)=>{const u=ease(cl((k-d)/(1-d))),r=1-B,p0=at(K0,b,t),p=at(K,b,t),gr=far?mix(.35,1,ease(k*1.6)):1;
  o+=fblade(P,[p[0]+(x-p0[0])*r,p[1]+(y-p0[1])*r],(mix(a,A,u)+(st?tr:(ov*40+br*.9)*(A+93)/12*(far?-1:1)))/DEG,mix(L,L2,u)*gr,mix(w,w2,u),col,c.e,sh)};
 const AN2=(lo,hi,u)=>mix(lo,hi,u),pr=far?[-103,-95]:st?[-2,-17]:[mix(-83,-87,fl),mix(-93,-94,fl)],se=far?[-95,-88]:st?[-21,-41]:[mix(-94,-95,fl),mix(-104,-102,fl)];
 const fi=[0,1,1,2,2,3,3,4,5],PL=[80,86,88,87,83,78,72,66,61];
 fi.forEach((i,j)=>F('m',1-j/8*.92,-16+i*.8,-37-i*2.6,dir-4+i*2,64-i*5,7.5,mix(pr[0],pr[1],Math.pow(j/8,.9)),PL[j],10.5,c.p,1,.16*(1-j/8)));
 if(k>.02)for(let j=0;j<6;j++)F('m',.95-j/5*.85,-6+j*1.4,-42-j*4,dir-2,8,4,mix(pr[0],pr[1],(j+.8)/6),25,8.5,c.g,0,.1);
 for(let i=0;i<7;i++)F('f',.95-i/6*.95,2+i*.6,-37-i*5.4,dir-10+i*3.4,47+i*1.2-i*i*.35,9.5,mix(se[0],se[1],i/6),mix(60,52,i/6),10.5,c.s,1,.06);
 for(let i=0;i<3;i++)F('h',.85-i*.3,6,-63-i*5,dir+9+i*2.9,44-i*7,11,far?-90:st?-46-i*4:-103-i*2,44-i*6,12,c.t,1);
 for(let i=0;i<7;i++)F('f',.97-i/6*1.0,12+i*.3,-40-i*6,dir-11.5+i*4.3,29,9.5,mix(se[0]+2,se[1]+2,i/6),31,10,c.g,0);
 for(let i=0;i<7;i++)F('f',.98-i/6*1.02,19,-43-i*5.8,dir-12.6+i*4.6,21,9,mix(se[0]+4,se[1]+4,i/6),20,9.5,c.m,0);
 // 肩和前缘那块小羽：跟着肘、腕拉长
 const E=K.f[0],Wr=K.m[0],T=at(K,'m',1),q=(a,b)=>n(mix(a[0],b[0],B))+' '+n(mix(a[1],b[1],B)),off=(p,x,y)=>[p[0]+x,p[1]+y];
 if(!far){o+=`<path d="M${q([27,-46],off(T,6,1))}C${q([14,-40],off(T,-3,1))} ${q([5,-52],off(E,1,14))} ${q([6,-68],off(E,1,0))}C${q([8,-84],off(E,3,-16))} ${q([22,-88],[20,-88])} ${q([29,-78],[29,-78])}C${q([34,-68],off(Wr,13,-24))} ${q([34,-54],off(Wr,9,1))} ${q([27,-46],off(T,6,1))}Z" fill="${c.l}" stroke="${c.e}" stroke-width=".9"/>`;
 let sc='';const mp=(x,y)=>{const v=cl((y+80)/34),l=[mix(E[0]+8,T[0]+1,v),mix(-72,T[1]-5,v)],r=[mix(26,Wr[0]+5,v),mix(-72,T[1]-7,v)],h=(x-10)/16;return[mix(x,mix(l[0],r[0],h),B),mix(y,mix(l[1],r[1],h),B)]};
 for(const[x,y]of[[10,-56],[10,-66],[13,-76],[17,-50],[18,-60],[19,-70],[25,-55],[26,-65]]){const z=mp(x,y);sc+=`M${n(z[0]+2)} ${n(z[1]-3.5)}Q${n(z[0]-3)} ${n(z[1])} ${n(z[0]+2)} ${n(z[1]+3.5)}`}
 o+=`<path d="${sc}" fill="none" stroke="${c.e}" stroke-width=".9" stroke-linecap="round"/>`}
 return o}
function plume(C,w,r,k,u=1){const N=C.length-1,L=[],R=[],mid=[],a=Math.abs(r),fr=Math.max(.16,a),asy=k=='w'?.62:.9,side=r>=0;for(let i=0;i<=N;i++){const A=C[Math.max(0,i-1)],B=C[Math.min(N,i+1)],m=Math.hypot(B[0]-A[0],B[1]-A[1])||1,nx=-(B[1]-A[1])/m,ny=(B[0]-A[0])/m,t=i/N,pf=t<.1?0:t<.24?ease((t-.1)/.14)*.94+.06:t<.66?1:Math.sqrt(Math.max(0,1-Math.pow((t-.66)/.345,2.3))),h=w*.54*pf*fr,q0=side?[asy,1]:[1,asy],mi=.32*u;L.push((C[i][0]+nx*Math.max(mi,h*q0[0])).toFixed(2)+' '+(C[i][1]+ny*Math.max(mi,h*q0[0])).toFixed(2));R.push((C[i][0]-nx*Math.max(mi,h*q0[1])).toFixed(2)+' '+(C[i][1]-ny*Math.max(mi,h*q0[1])).toFixed(2));mid.push([C[i][0],C[i][1],nx,ny,h,q0])}
 const c=side?['#333C56','#7D8AB2']:['#465070','#8B97BB'];let bb='';if(a>.3)for(const t of[.36,.47,.58,.7,.82]){const i=Math.round(t*N),j=Math.min(N,i+2),p=mid[i],e=mid[j];bb+=`M${n(p[0])} ${n(p[1])}L${(e[0]+e[2]*e[4]*e[5][0]*.85).toFixed(2)} ${(e[1]+e[3]*e[4]*e[5][0]*.85).toFixed(2)}M${n(p[0])} ${n(p[1])}L${(e[0]-e[2]*e[4]*e[5][1]*.85).toFixed(2)} ${(e[1]-e[3]*e[4]*e[5][1]*.85).toFixed(2)}`}
 const g=i=>mid[i][0].toFixed(2)+' '+mid[i][1].toFixed(2),cut=Math.round(N*.16);
 return`<path d="M${L.join('L')}L${R.reverse().join('L')}Z" fill="${c[0]}" stroke="${c[1]}" stroke-width="${.42*u}" stroke-linejoin="round"/><path d="${bb}" fill="none" stroke="${c[1]}" stroke-width="${.26*u}" opacity=".55"/><path d="M${mid.slice(0,-2).map((p,i)=>g(i)).join('L')}" fill="none" stroke="${c[1]}" stroke-width="${.42*u}"/><path d="M${mid.slice(0,cut+1).map((p,i)=>g(i)).join('L')}" fill="none" stroke="#D9D6CC" stroke-width="${.75*u}" stroke-linecap="round"/>`}

window.plume=plume;
function make(el){el.innerHTML=ART;const o={};for(const c of['body','tail','head','nw','fw','br','brl','fold','fo','pw','fx','cov','cvb','cvl','scp','wt','ht','tb2','cvf','lw'])o[c]=el.querySelector('.'+c);
o.legs=['far','near'].map(c=>[el.querySelector('.'+c+' .b'),el.querySelector('.'+c+' .t')]);o.fo.innerHTML=folded();return{el,o};}
const PV=[20,-84],pal0=PAL.top;
function bl2(x,y,a,L0,w,bend,col){const d=[cos(a),sin(a)],p=[-d[1],d[0]],pt=(l,t)=>n(x+d[0]*L0*l+p[0]*(w*t+bend*l*l*L0))+' '+n(y+d[1]*L0*l+p[1]*(w*t+bend*l*l*L0));
return`<path d="M${pt(0,-.3)}C${pt(.3,-.5)} ${pt(.8,-.6)} ${pt(.95,-.3)}Q${pt(1.03,0)} ${pt(.95,.3)}C${pt(.8,.6)} ${pt(.3,.5)} ${pt(0,.3)}Z" fill="${col}" stroke="${pal0.e}" stroke-width=".9" stroke-linejoin="round"/><path d="M${pt(.35,0)}Q${pt(.65,0)} ${pt(.93,0)}" stroke="${pal0.e}" stroke-width=".8" fill="none" opacity=".6"/>`;}
function skull(s){
const gp=s.k||0,ps=(s.ps||0)/DEG,ro=(s.ro||0)/DEG,c=cos(ps),d=sin(ps),cr=cos(ro),sr=sin(ro),pt=(s.pt||0)*c/DEG,cp=cos(pt),sp=sin(pt);
const P3=(f,u,l)=>{const u1=u*cr-l*sr,l1=u*sr+l*cr,x=f*c-l1*d,y=u1,z=f*d+l1*c;return[x*cp-y*sp,x*sp+y*cp,z];},dz=(f,u,l)=>P3(f,u,l)[2],X=(f,u,l=0)=>{const p=P3(f,u,l);return n(p[0]+36)+' '+n(p[1]-110);};
const hg=a=>{const ca=cos(a/DEG),sa=sin(a/DEG);return(f,u,l=0)=>X(16+(f-16)*ca-(u-7)*sa,7+(f-16)*sa+(u-7)*ca,l);},M=s.mm||0,U=hg(-(M?2:17)*gp),Lo=hg((M?32:24)*gp);
const w=9.5;
const top=b=>`M${U(14,-9,b*w*.3)}C${U(36,-11,b*w*.7)} ${U(56,-3,b*w*.3)} ${U(64,14)}C${U(52,9,b*w*.25)} ${U(34,8,b*w*.6)} ${U(14,9,b*w)}Z`;
const low=b=>`M${Lo(14,7,b*w*.85)}L${Lo(55,11,b*1.5)}C${Lo(44,19,b*w*.3)} ${Lo(30,20,b*w*.4)} ${Lo(14,18,b*w*.3)}Z`;
const op=Math.min(1,Math.abs(c)*1.5).toFixed(2),ln=`fill="none" stroke="${R}" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round" opacity="${op}"`;
const topL=b=>`M${U(16,-9,b*w*.3)}C${U(36,-11,b*w*.7)} ${U(56,-3,b*w*.3)} ${U(64,14)}C${U(52,9,b*w*.25)} ${U(34,8,b*w*.6)} ${U(18,9,b*w)}`,lowL=b=>(gp>.03?`M${Lo(20,8,b*w*.8)}L`:'M')+`${Lo(55,11,b*1.5)}C${Lo(44,19,b*w*.3)} ${Lo(30,20,b*w*.4)} ${Lo(18,18,b*w*.3)}`;
const root=P3(17,4,0),cap=gp>.03?(M?`<path d="M${X(12,3)}L${U(16+15,8.5)}Q${X(17+15*.35,8+3*gp)} ${Lo(16+15*.8,10)}L${X(12,13)}Z" fill="#A83F3D"/><path d="M${X(13,7)}L${U(16+15*.55,8.5)}Q${X(16+15*.2,8+2*gp)} ${Lo(16+15*.4,10)}Z" fill="#7C2A2E"/>`+(M===2?`<path d="M${Lo(18,10)}Q${Lo(32,4.5)} ${Lo(47,8.5)}Q${Lo(34,8.5)} ${Lo(20,12)}Z" fill="#C4767A"/>`:''):`<path d="M${X(15,2)}L${U(44,7)}L${Lo(42,12)}L${X(15,12)}Z" fill="#D2605A"/><path d="M${Lo(18,10)}Q${Lo(30,5)} ${Lo(38,9)}" fill="none" stroke="#F0A39B" stroke-width="${n(Math.min(4,5*gp))}" stroke-linecap="round"/>`):`<path d="M${X(14,-10,0)}L${X(14,-6,w*.7)}L${X(14,4,w)}L${X(64,14)}L${X(14,14,w*.7)}L${X(14,18.5,0)}L${X(14,14,-w*.7)}L${X(64,14)}L${X(14,4,-w)}L${X(14,-6,-w*.7)}Z" fill="${B}" stroke="${B}" stroke-width="2" stroke-linejoin="round"/>`;
const beak=`<ellipse cx="${n(root[0]+36)}" cy="${n(root[1]-110)}" rx="${n(4+6*Math.abs(d))}" ry="13.5" fill="${B}"/>`+cap+[-1,1].sort((a,b)=>dz(20,0,a*w)-dz(20,0,b*w)).map((b,i)=>`<path d="${low(b)}" fill="${B}"/><path d="${top(b)}" fill="${B}"/>`+(i?`<path d="${lowL(b)}" ${ln}/><path d="${topL(b)}" ${ln}/>`:'')).join('');
const a0=mix(-133,-205,(1-c)/2)/DEG,a1=mix(25,-47,(1-c)/2)/DEG,rr=23.4;
const sk=`<circle cx="36" cy="-110" r="${rr}" fill="${D}"/><path d="M${n(36+rr*cos(a0))} ${n(-110+rr*sin(a0))}A${rr} ${rr} 0 0 1 ${n(36+rr*cos(a1))} ${n(-110+rr*sin(a1))}" fill="none" stroke="${R}" stroke-width="1.5" stroke-linecap="round"/>`;
const tuft=`<path d="M${X(-12,-21)}L${X(-26-6*(s.wet||0),-32+15*(s.wet||0),-3)}L${X(-15,-18,-2)}L${X(-32,-22+12*(s.wet||0),3)}L${X(-20,-12,2)}Z" fill="${D}" stroke="${D}" stroke-width="2" stroke-linejoin="round"/>`;
const br=[-1,1].map(b=>dz(18,0,b*9)>2?`<path d="M${X(16,-8,b*9)}L${X(32,-3,b*8)}L${X(18,0,b*9)}L${X(29,4,b*8)}L${X(16,7,b*9)}Z" fill="${W}" opacity="${cl(Math.abs(c)*2.2-.9).toFixed(2)}"/>`:'').join('');
let ey='';for(const b of[-1,1]){const vis=dz(.36,0,.933*b);if(vis<.12)continue;const p=P3(5,-2,b*19.5),g=c>=0?1:-1,q1=Math.min(1,.12+vis*1.02),w1=8.5*q1,h=8.5*(1-.92*(s.bl||0)),fx=(s.ex||0)*2.6*q1,fy=(s.ey||0)*2.4,bw=s.bw||0;
ey+=`<g transform="translate(${n(p[0]+36)} ${n(p[1]-110)})"><ellipse rx="${n(w1)}" ry="${n(h)}" fill="#F6E7BE"/>`+(h>3?`<ellipse cx="${n((fx+1.2)*g)}" cy="${n(fy)}" rx="${n(5*q1)}" ry="${n(Math.min(5,h*.9))}" fill="#16181F"/><circle cx="${n((fx+2.6)*g)}" cy="${n(fy-2)}" r="${n(1.7*q1)}" fill="#fff"/>`:'')+(s.ll>.01?(()=>{const h0=8.9,w0=w1+.4,y0=h0*(1-1.86*Math.min(1,s.ll)),x0=w0*Math.sqrt(Math.max(0,1-(y0/h0)**2)),up=2.2;return`<path d="M${n(-x0)} ${n(y0)}Q0 ${n(y0-up)} ${n(x0)} ${n(y0)}A${n(w0)} ${h0} 0 ${y0<0?1:0} 1 ${n(-x0)} ${n(y0)}Z" fill="#4A5473"/><path d="M${n(-x0)} ${n(y0)}Q0 ${n(y0-up)} ${n(x0)} ${n(y0)}" fill="none" stroke="#8792B4" stroke-width="1.3" stroke-linecap="round"/>`})():'')+`<path d="M${n(-10*g*q1)} ${n(-7+bw)}Q0 ${n(-13+bw)} ${n(10*g*q1)} ${n(-5+bw)}" fill="none" stroke="${B}" stroke-width="4" stroke-linecap="round"/></g>`;}
return d>.3?tuft+sk+beak+br+ey:tuft+beak+sk+br+ey;}
const S=.5,H=12;
function draw(c,s){const o=c.o,bx=s.bx||0,A=s.th/DEG,ca=cos(A),sa=sin(A),pv=s.hip?[5,-36]:PV,by=s.by||0,TB=p=>{const x=p[0]-pv[0],y=p[1]-pv[1];return[pv[0]+bx+x*ca-y*sa,pv[1]+by+x*sa+y*ca];};
o.body.setAttribute('transform',`translate(${n(bx)} ${n(by)}) rotate(${n(s.th)} ${pv[0]} ${pv[1]})`+(s.pf?` translate(-5 -46) scale(${(1+.09*s.pf).toFixed(4)} ${(1+.13*s.pf).toFixed(4)}) translate(5 46)`:'')+(s.fy?` translate(0 -20) scale(${(1+.05*s.fy).toFixed(3)} ${(1-.2*s.fy).toFixed(3)}) translate(0 20)`:''));o.cov.setAttribute('transform',o.body.getAttribute('transform'));o.cov.style.display=s.un||s.sf?'':'none';o.cvb.style.display=s.un?'':'none';o.cvl.setAttribute('opacity',n(s.cv||0));o.scp.innerHTML=s.sf?scap(s.sf,s.sl||0):'';o.scp.setAttribute('opacity',Math.min(1,(s.sf||0)*3).toFixed(2));if(o.un!==!!s.un){o.un=!!s.un;o.head.parentNode.insertBefore(o.head,o.un?o.cov:o.nw)}o.brl.setAttribute('opacity',(s.nk??1).toFixed(2));o.wt.setAttribute('opacity',Math.min(1,(s.wet||0)*1.3).toFixed(2));const wf=s.wet>.02?`brightness(${(1-.2*s.wet).toFixed(2)})`:'';if(o.wf!==wf)c.el.style.filter=o.wf=wf;
const hu=s.R!=null?-s.R:s.hu,na=-hu*.45/DEG,nx=18,ny=-26,hc=s.hc||[18+nx*cos(na)-ny*sin(na),-84+nx*sin(na)+ny*cos(na)];
o.head.setAttribute('transform',`translate(${n(hc[0]-36)} ${n(hc[1]+110)}) rotate(${n(-hu)} 36 -110)`);o.head.innerHTML=skull(s);
const tb=TB([40,-58]),tn=TB([-22,-74]),mid=[(tb[0]+tn[0])/2,(tb[1]+tn[1])/2],v=[hc[0]-mid[0],hc[1]-mid[1]],vl=Math.hypot(...v)||1,pp=[-v[1]/vl,v[0]/vl],hf=[hc[0]+pp[0]*22.5,hc[1]+pp[1]*22.5],hb=[hc[0]-pp[0]*22.5,hc[1]-pp[1]*22.5],P2=p=>n(p[0])+' '+n(p[1]);
const bow=(a,b,k)=>[(a[0]+b[0])/2+pp[0]*k,(a[1]+b[1])/2+pp[1]*k],q1=bow(hf,tb,-3),q2=bow(hb,tn,3);
const sp=t=>{const u=1-t;return[u*u*hf[0]+2*u*t*q1[0]+t*t*tb[0],u*u*hf[1]+2*u*t*q1[1]+t*t*tb[1]];},sk=(t,k)=>{const a=sp(t);return[a[0]+pp[0]*k-v[0]/vl*k*.9,a[1]+pp[1]*k-v[1]/vl*k*.9];};
const front=`L${P2(sp(.25))}L${P2(sk(.42,6))}L${P2(sp(.48))}L${P2(sk(.66,6))}L${P2(sp(.72))}L${P2(tb)}`;
o.br.setAttribute('d',`M${P2(hf)}${front}L${P2(TB([10,-50]))}L${P2(tn)}Q${P2(q2)} ${P2(hb)}Z`);
const m2=(p,z,u)=>[mix(p[0],z[0],u),mix(p[1],z[1],u)],k1=m2(hb,q2,.55),k2=m2(k1,m2(q2,tn,.55),.55);o.brl.setAttribute('d',`M${P2(hf)}${front}M${P2(hb)}Q${P2(k1)} ${P2(k2)}`);
{const k=s.ow||0;if(k||o.ow)o.fo.innerHTML=k?swing(k,s.of||0,0,s.wbr||0,s.ost||0,s.osw||0):folded();o.ow=k}
AN=s.an;FO=s.F;ST=s.st||0;SW=s.sw||0;const fo=ease((s.F-.5)/.16);o.fold.setAttribute('transform',o.body.getAttribute('transform')+` translate(20 -74) rotate(${n(26*(s.st?-.9:1)*(1-ease((s.F-.5)/.5))+(s.lift||0))}) translate(-20 74)`);o.fold.setAttribute('opacity',n(fo));o.nw.setAttribute('opacity',n(1-ease((s.F-.58)/.12)));o.fw.setAttribute('opacity',n(1-ease((s.F-.55)/.12)));
if(s.F>=.72){o.nw.innerHTML='';const k=s.ofw||0;if(k>.002){o.fw.setAttribute('opacity',1);o.fw.innerHTML=`<g transform="${o.body.getAttribute('transform')}">${swing(k,1,1,s.wbr||0)}</g>`}else o.fw.innerHTML='';}else{o.nw.innerHTML=wing(s.w,s.m,false,TB([14,-74]));o.fw.innerHTML=s.st?'':wing(s.w-(s.wd||.025),s.m,true,TB([20,-78]));}
o.lw.innerHTML=s.lo&&s.lo.k=='w'?plume(s.lo.C,s.lo.w,s.lo.r,'w',2.2):'';o.cvf.innerHTML=(s.hfp?window.plume(s.hfp.C,s.hfp.w,s.hfp.r,s.hfp.k,2.2):'')+(s.fc&&s.fc.k=='w'?cfeather(s.fc.pts,s.fc.w,'#4C5880'):'')+(s.pfc&&s.pfc.k=='w'?pinF(s.pfc.pts,PIN.geo.w.w,PIN.w):'');o.tb2.innerHTML=s.tube?`<g transform="translate(${n(s.tube.x)} ${n(s.tube.y)}) rotate(${n(s.tube.a*DEG)})"><rect x="${n(-s.tube.L/2)}" y="-2" width="${n(s.tube.L)}" height="4" rx="1.4" fill="#E9ECF2" fill-opacity=".75" stroke="#A3ABBD" stroke-width=".6"/></g>`:'';
if(!!o.l2!==!!s.leg2){o.l2=!!s.leg2;const g=o.legs[1][0].parentNode;if(s.leg2)g.parentNode.insertBefore(g,o.nw);else g.parentNode.insertBefore(g,o.body)}
{const cf=s.cf;let h='';if(cf&&cf.k=='w'){const i=cf.i,f=i<6?{b:[-16+i*.8,-37-i*2.6],th:Math.atan2(-1,.44)-.07+i*.035,L:64-i*5,w:7.5}:{b:[2+(i-6)*.6,-37-(i-6)*5.4],th:Math.atan2(-1,.44)-.17+(i-6)*.06,L:47+(i-6)*1.2-(i-6)**2*.35,w:9.5},a=Math.atan2(cos(f.th),sin(f.th))+cf.up/DEG;h+=bl2(f.b[0],f.b[1],a,f.L,f.w,cf.bend,'#55628A')}if(PIN.w.p<1&&!(s.pfc&&s.pfc.k=='w')){const G=PIN.geo.w,wb=PIN.w.wb/DEG,A=Math.atan2(cos(G.th),sin(G.th))+wb*.6;h+=pinF([[G.b[0],G.b[1]],[G.b[0]+cos(A)*G.L*.5,G.b[1]+sin(A)*G.L*.5],[G.b[0]+cos(A)*G.L,G.b[1]+sin(A)*G.L]],G.w,PIN.w)}if(DROP.gw){const G=PIN.geo.w;const V=(l,t)=>n(G.b[0]+sin(G.th)*l+cos(G.th)*t)+' '+n(G.b[1]+cos(G.th)*l-sin(G.th)*t);h+=`<path d="M${V(12,0)}Q${V(24,-2.1)} ${V(40,-.4)}Q${V(26,2)} ${V(12,0)}Z" fill="#222A3E" opacity=".85"/>`}o.pw.innerHTML=h}
if(s.leg2){const h=TB([9,-34]),P=(x,y)=>n(h[0]+x)+' '+n(h[1]+y);o.ht.setAttribute('d',`M${P(-11,7)}C${P(-11,-5)} ${P(-4,-11)} ${P(3,-13)}L${P(6,-20)}L${P(9,-14)}L${P(14,-18)}L${P(14,-10)}C${P(15,0)} ${P(8,12)} ${P(-11,7)}Z`);o.ht.setAttribute('stroke-opacity','.55');o.ht.setAttribute('opacity',s.legk)}else o.ht.setAttribute('d','');
{let fx='';if(s.hit){const[u,tx]=s.hit,r=8+16*u,e=5*(1-u),gy=s.gl;for(const a of[-150,-95,-35]){const x=cos(a/DEG),y=sin(a/DEG);fx+=`M${n(tx+x*r)} ${n(gy+y*r)}l${n(x*e)} ${n(y*e)}`}fx=`<path d="${fx}"/>`}o.fx.innerHTML=fx}
const tr=TB([-34,-41]),tk=s.tt,ta=mix(155+s.th-tk+(s.tail||0),s.ta||173,s.tq||0)/DEG,sd=s.ts/DEG;let tl='';
for(const i of[0,8,1,7,2,6,3,5,4]){if(i==PIN.geo.t.i&&PIN.t.p<1||DROP.t.includes(i))continue;if(i===DROP.rt){const u0=(i-4)/4,a0=ta+u0*sd/2,x0=tr[0]-sin(ta)*u0*7,y0=tr[1]+cos(ta)*u0*7;DROP.geoT=[[x0,y0],[x0+cos(a0)*80,y0+sin(a0)*80]]}const u=(i-4)/4,a=ta+u*sd/2;tl+=bl2(tr[0]-sin(ta)*u*7,tr[1]+cos(ta)*u*7,a,(82-8*u*u)*(s.tl||1),12.5,-tk/100*.22,i%2?'#2A3247':'#30394F');}
{const cf=s.cf,bs=i=>{const u=(i-4)/4;return[tr[0]-sin(ta)*u*7,tr[1]+cos(ta)*u*7,ta+u*sd/2]};if(cf&&cf.k=='t'){const b=bs(cf.i);tl+=bl2(b[0],b[1],b[2]+cf.up/DEG,82,12.5,-tk/100*.22+cf.bend,'#4C5880')}if(s.fc&&s.fc.k=='t')tl+=cfeather(s.fc.pts,s.fc.w,'#46527A');if(PIN.t.p<1){const G=PIN.geo.t,b=bs(G.i),L=G.L*(s.tl||1),A=b[2]+PIN.t.wb*.6/DEG;tl+=pinF(s.pfc&&s.pfc.k=='t'?s.pfc.pts:[[b[0],b[1]],[b[0]+cos(A)*L*.5,b[1]+sin(A)*L*.5],[b[0]+cos(A)*L,b[1]+sin(A)*L]],G.w,PIN.t)}}
if(s.lo&&s.lo.k=='t')tl+=plume(s.lo.C,s.lo.w,s.lo.r,'t',2.2);o.tail.innerHTML=tl;{const q0=s.tq||0,a=n(ta*DEG);o.tail.setAttribute('transform',q0?`translate(${n(tr[0])} ${n(tr[1])}) rotate(${a}) scale(1 ${mix(1,.24,q0).toFixed(3)}) rotate(${-a}) translate(${n(-tr[0])} ${n(-tr[1])})`:'')}
o.legs.forEach((l,i)=>{const te=s.toe&&s.toe[i];l[1].setAttribute('d',te&&(te[0]||te[1])?toes(te[0],te[1]):'M-9 0L0 -2L14 0M0 -2L12 -5');const yy=mix(-32,-58,s.hp),[hx,hy]=TB(i?[8-(s.fem||0),s.leg2?mix(yy,-31,s.legk):yy]:[-3,yy]),g=(s.lg||0),a1=(V.l1+g*.6+(i?4:-7))/DEG,a2=(V.l2+g+(i?3:-9))/DEG,TL=24*V.tl/100*(i&&s.leg2?mix(1,.78,s.legk):1),SL=27*(i&&s.leg2?mix(1,.85,s.legk):1);
let ex=hx+sin(a1)*TL+sin(a2)*SL,ey=hy+cos(a1)*TL+cos(a2)*SL,ro=58-V.l2*.5-g*.5;const F2=s.feet&&s.feet[i];
if(F2){ex=mix(ex,F2[0],s.G);ey=mix(ey,F2[1]-2,s.G);ro=mix(ro,F2[2],s.G);}
const dx=ex-hx,dy=ey-hy,d0=Math.hypot(dx,dy)||1,d=Math.max(TL-SL+2,Math.min(TL+SL-.5,d0)),ux=dx/d0,uy=dy/d0,z=(TL*TL-SL*SL+d*d)/(2*d),h=Math.sqrt(Math.max(0,TL*TL-z*z));ex=hx+ux*d;ey=hy+uy*d;
l[0].setAttribute('d',`M${n(hx)} ${n(hy)}L${n(hx+ux*z-uy*h)} ${n(hy+uy*z+ux*h)}L${n(ex)} ${n(ey)}`);l[1].setAttribute('transform',`translate(${n(ex)} ${n(ey+2)}) rotate(${n(ro)})`);});
const sc=`rotate(${n(s.phi||0)}) scale(${(S*s.sx).toFixed(3)} ${S})`;c.el.setAttribute('transform',s.p?`translate(${s.p[0].toFixed(2)} ${s.p[1].toFixed(2)}) ${sc} translate(-6.5 ${n(-s.gl)})`:`translate(${s.x.toFixed(2)} ${s.y.toFixed(2)}) ${sc} translate(2 92)`)}
;const Rite=(()=>{let ZZ=1;
const Pre=(()=>{
// ---------- 飞：起飞 → 平飞（拍几下滑一下）→ 立身减速 → 落地收翅 ----------
const P={fq:2.5,am:80,gl:85,sp:230,hh:80,bob:250,up:160,br:80,pl:100};
const BX=[-4,17],sg=(a,b,t)=>ease((t-a)/(b-a)),rnd=(a,b)=>a+Math.random()*(b-a);
let GY=470;
let T=0,face=1,bT=-1e9,bN=1800,job=null,rest=0,auto=true,label='';
const me={x:200,y:GY};
const lid=()=>{if(T>bN){bT=T;bN=T+rnd(1800,5000);}const b=T-bT;return b<70?b/70:b<100?1:b<190?1-(b-100)/90:0;};
const stand=()=>({sx:face,th:-2.5,tail:-3,hc:[36,-110],R:0,F:1,w:0,m:1,an:38,hu:0,hp:1,G:1,ts:14,tt:2,bl:lid(),ex:0,ey:0,gl:H,p:[me.x,me.y],feet:BX.map(b=>[b,H,0])});
const setWing=k=>{V.ab=135*k*P.am/100;V.af=150*k*P.am/100;};
// 一趟飞行：先算好路线和拍翅的节拍，结尾正好停在翅膀举起的那一格
function plan(x0,y0,x1,y1,mode){          // mode: 'stand' 站着起飞并落下；'in' 从外面飞来；'out' 飞出去
 const D=Math.abs(x1-x0),dir=x1>=x0?1:-1,far=cl(D/620),arch=P.hh*mix(.42,1,far),T1=(mode==='stand'?.62:mode==='fall'?.5:.32)+(D<=600?D/P.sp:600/P.sp+(D-600)/(P.sp*2.9))+Math.abs(y1-y0)/900;
 const ac=mode==='in'?.0:.24,de=mode==='out'?.0:.34,area=1-ac/2-de/2;
 const X=u=>{let a;if(u<ac)a=u*u/2/ac;else if(u<1-de||!de)a=u-ac/2;else{const v=1-u;a=1-ac/2-de/2-v*v/2/de;}return x0+(x1-x0)*a/area;};
 const Y=u=>{const top=Math.min(y0,y1)-arch;
  if(mode==='out')return y0+(-90-y0)*(1-Math.pow(1-u,1.5));
  if(mode==='fall'){return mix(y0,y1,u<.12?-.03*sin(PI*u/.12):Math.pow(ease((u-.12)/.88),1.1));}
  if(mode==='in'){const v=ease(u);return mix(y0,y1,Math.pow(v,1.15));}
  const m=y1<y0?.62:.42;if(u<m)return mix(y0,top,1-Math.pow(1-u/m,2.2));const v=(u-m)/(1-m);return mix(top,y1,ease(v));};
 // 节拍：起飞最急，平飞放慢，落地前又变急；中段插滑翔
 const N=Math.ceil(T1*240),freq=u=>P.fq*(mode==='fall'?mix(2.1,1.5,u):mode==='in'?mix(.92,1.15,sg(.7,.95,u)):mode==='out'?mix(1.3,.92,sg(.1,.45,u)):mix(mix(1.35,.9,sg(.08,.34,u)),1.18,sg(.7,.92,u)));
 const g0=mode==='fall'?9:mode==='in'?.04:.34,g1=mode==='out'?.95:.70;let ph=0,gl=0,since=0;const raw=[0],gli=[0];
 for(let i=1;i<=N;i++){const u=i/N,dt=T1/N;
  if(gl>0){gl-=dt;since=0;}
  else{const a=ph;ph+=freq(u)*dt;since+=dt;const f=Math.floor(ph-.29),was=Math.floor(a-.29);if(P.gl>0&&f>was&&u>g0&&u<g1-.10&&since>1.5/P.fq*(1+(100-P.gl)/45)){ph=f+.29;gl=Math.min((g1-u)*T1,mix(.12,.75,P.gl/100)*rnd(.8,1.2));}}
  raw.push(ph);gli.push(gl>0?1:0);}
 const end=raw[N],want=Math.max(1,Math.round(end-.93))+.93,k=mode==='out'?1:want/end;
 // 只在没滑翔的地方找补，避免滑翔姿势漂掉
 let fix=0;const lastG=gli.lastIndexOf(1),pw=[];const e0=lastG>0?raw[lastG]:0,w2=mode==='out'?end:Math.max(1,Math.round(end-.93))+.93;for(let i=0;i<=N;i++)pw.push(i<=lastG||lastG<0&&0?raw[i]:mode==='out'?raw[i]:e0+(raw[i]-e0)*(w2-e0)/Math.max(.01,end-e0));
 const at=u=>{const f=cl(u)*N,i=Math.min(N-1,f|0);return[mix(pw[i],pw[i+1],f-i),gli[i]];};
 return{D,dir,T1,X,Y,at,arch,mode,y1};}
function fly(x1,y1,mode='stand'){
 const pl=plan(me.x,me.y,x1,y1,mode),{T1,X,Y,at,dir}=pl;let glA=0,x0=me.x,y0=me.y;
 const tA=mode==='stand'||mode==='out'?.30:0,tB=tA?.09:0,tL=mode==='out'?0:.62;
 return{dur:tA+tB+T1+tL+(tA?.34:0),pl,step(t,dt){
  if(tA){ // 看准 → 下蹲
   if(t<.34){const u=t/.34,s=stand();s.ex=ease(u*3);s.ey=y1<y0-40?-.8:0;s.hc=[36+3*ease(u*2),-110-(y1<y0-40?3:0)*ease(u*2)];s.R=(y1<y0-40?-7:0)*ease(u*2);label='看准了';return s;}t-=.34;
   if(t<tA){const u=t/tA,v=ease(u/.8),s=stand(),C=17;label='下蹲';s.th=11*v;s.tail=6*v;s.hc=[36+1*v,-110+7*v];s.gl=H-C*v;s.feet=BX.map(b=>[b,H-C*v,0]);s.F=1-.62*sg(.45,1,u);s.w=.93;s.an=40;setWing(1.1);s.ex=1;s.ey=-.4;return s;}t-=tA;
   if(t<tB){const u=t/tB,v=u*u*.4+u*.6,s=stand();label='蹬地';s.th=mix(11,-20,v);s.tail=mix(6,10,v);s.ts=mix(14,34,u);s.hc=[mix(37,42,v),mix(-103,-114,v)];s.R=-10*v;s.gl=mix(H-17,H+9,v);s.p=[me.x+dir*5*v,me.y];s.feet=BX.map(b=>[b-10*v,s.gl,10*v]);s.F=mix(.38,0,ease(u));s.w=mix(.93,1,u);s.an=40;setWing(1.15);s.ex=1;s.ey=-.4;s.off=1;return s;}t-=tB;}
  if(t<T1){const u=t/T1,e=.012,sx=mode==='in'?0:dir*5,x=X(u)+sx*(1-sg(0,.2,u)),y=Y(u),vx=(X(Math.min(1,u+e))-X(Math.max(0,u-e)))*dir,vy=-(Y(Math.min(1,u+e))-Y(Math.max(0,u-e)));
   const pitch=Math.atan2(vy,Math.max(6,vx))*DEG,[ph,g]=at(u);glA+=((g?1:0)-glA)*Math.min(1,dt*(g?14:18));
   const to=mode==='in'?0:mode==='fall'?1-sg(.0,.5,u):1-sg(.05,.36,u),fl=mode==='out'?0:sg(.70,.97,u)*P.br/100,cr=Math.max(0,1-to-Math.min(1,fl)),w=ph-Math.floor(ph);
   const s=stand();s.sx=face;setWing(mix(mix(.74,1.08,to),1.0,fl)*mix(1,.8,glA));V.af*=mix(1,.66,fl);V.still=glA>.6;
   const beat=(1-glA)*P.bob/100,lift=sin(2*PI*(w-.30));      // 下拍后身体被托起来，上抬时沉一点
   const ld=mode==='out'?0:sg(.86,1,u);s.th=mix(mix(mix(21,-6*P.up/100,to),-29,fl),-15*P.br/100,ld)-cl((pitch+0)/60)*16*cr+cl(-pitch/45)*9*cr-2.2*beat*lift*(1-fl*.4);
   s.an=mix(mix(13,34,to),58,fl)-glA*5;s.F=0;s.w=w;s.m=1;
   s.tail=mix(mix(0,8,fl),26,ld)+2.5*beat*sin(2*PI*(w-.45));s.ts=mix(mix(17,40,to),98,fl)+glA*14;s.tt=mix(mix(3,20,fl),10,ld);
   // 头稳：抵掉大半身体起伏
   s.hc=[mix(mix(50,43,to),35,fl),mix(mix(-91,-107,to),-113,fl)+1.4*beat*lift];s.R=mix(mix(1,-9,to),4,fl)-cl(pitch/60)*8*cr+cl(-pitch/45)*10*cr;s.ex=.9;s.ey=mix(0,.8,sg(.55,.75,u))*(mode==='out'?0:1);
   let bob=3.6*beat*lift*mix(1,1.5,to);if(mode!=='out'&&u>.5)bob=Math.max(bob,-Math.max(0,y1-y)*.5)*(1-sg(.86,1,u));if(mode!=='in'&&u<.3)bob=Math.max(bob,-Math.max(0,me.y-y)*.5);/* 离地近时不往下沉 */s.gl=H;s.p=[x,y-9*S*(tB?1-sg(0,.15,u):0)-bob];
   // 腿：蹬完往后拖，收到肚子下，落地前往前伸
   const A=s.th/DEG,TB=(px,py)=>{const a=px-PV[0],b=py-PV[1];return[PV[0]+a*cos(A)-b*sin(A),PV[1]+a*sin(A)+b*cos(A)];},tuck=sg(.04,.24,u),out=mode==='out'?0:sg(.74,.94,u);
   s.hp=mix(mix(.6,1,tuck),.25,out);
   s.feet=[0,1].map(i=>{const a=[-20+i*20,H+12],b=TB(-30+i*9,-25+i*1),c=[20+i*17,H-9+(1-sg(.93,1,u))*-8];const z=mode==='in'?1:tuck;return[mix(mix(a[0],b[0],z),c[0],out),mix(mix(a[1],b[1],z),c[1],out),mix(mix(48,62,z),-22,out)];});
   if(u>.93){const v=sg(.93,1,u);s.feet=s.feet.map((f,i)=>[mix(f[0],BX[i]+9,v),mix(f[1],H,v),mix(f[2],-6,v)]);}
   label=to>.5?'起飞，拍得最急':fl>.35?'立起身子减速':glA>.5?'滑翔':'平飞';if(mode==='out')label=to>.5?'起飞':'飞走了';if(mode==='fall')label='吓一跳，扑着翅膀落下来';s.off=1;return s;}
  t-=T1;V.still=0;{const s=stand(),x=x1,C=13;me.x=x1;me.y=y1;label='落地，收翅膀';setWing(1);
   const a=ease(t/.12),b=sg(.12,.42,t),dn=a*(1-b);s.p=[x,y1];s.gl=H-C*dn;s.th=mix(mix(-15*P.br/100,13,a),-2.5,b);s.hc=[mix(mix(35,40,a),36,b),mix(mix(-113,-106,a),-110,b)];s.R=mix(4,0,a);s.F=cl((t-.05)/.40);s.w=.93;s.an=mix(58,38,sg(0,.3,t));s.ts=mix(98,14,sg(.05,.45,t));s.tt=mix(10,2,sg(0,.4,t));s.tail=mix(26,-3,sg(.05,.35,t))-7*dn;s.hp=mix(.25,1,a);
   s.feet=BX.map((f,i)=>[f+9*(1-sg(.0,.10,t)),s.gl,-6*(1-a)]);return s;}
 },end(){if(mode==='out'){me.out=1;me.x=x1;}else{me.x=x1;me.y=y1;}rest=T+rnd(900,1700);}};}
// 换动作时把身体各处的角度用 0.16 秒接过去，不突然跳
let prv=null,from=null,sT=0,sL='';const KS2=['th','tail','ts','tt','R','an','hp'];
function soft(s){const st=job?(s.off?(label==='蹬地'?'p':'f'):label==='落地，收翅膀'?'l':'g'):'i';if(prv&&st!==sL&&prv.sx*s.sx>0){from=prv;sT=T;}sL=st;const raw={...s,hc:[...s.hc]};
 if(from){const u=ease((T-sT)/(st==='p'?60:170));if(u>=1)from=null;else{for(const k of KS2)s[k]=mix(from[k],s[k],u);s.hc=[mix(from.hc[0],s.hc[0],u),mix(from.hc[1],s.hc[1],u)];}}prv={...s,hc:[...s.hc]};return s;}

const BK=[64,14],rot2=(v,a)=>[v[0]*cos(a)-v[1]*sin(a),v[0]*sin(a)+v[1]*cos(a)],L2W=(s,l)=>[s.p[0]+S*s.sx*(l[0]-6.5),s.p[1]+S*(l[1]-s.gl)];
const inBeak=(s,t)=>{const y=(s.ps||0)/DEG,v=rot2([mix(14,63,t)*cos(y),mix(7,14.5,t)],(s.R||0)/DEG);return L2W(s,[s.hc[0]+v[0],s.hc[1]+v[1]])};
const UP={P:-2.5,x:36,y:-110,R:0};let cur={...UP};
const J0=()=>Q.joy/100,lxOf=(x,mx=me.x,f=face)=>(x-mx)/(S*f)+6.5,maxX=()=>43+Math.sqrt((64+62)**2-78*78)*.95,MINX=16;
function body(s,c){const v=rot2([13,-48],c.P/DEG),nb=[5+v[0],-36+v[1]],d=[c.x-nb[0],c.y-nb[1]],l=Math.hypot(...d)||1,m=Math.min(l,64+4);s.hip=1;s.th=c.P;s.hc=[nb[0]+d[0]/l*m,nb[1]+d[1]/l*m];s.R=c.R;s.tail=-3+.45*Math.max(0,c.P);cur={P:c.P,x:s.hc[0],y:s.hc[1],R:c.R};return s}
// 嘴尖要到 lx：身子弯多少、嘴朝哪边，挑最省力的
function reach(lx,y=H-3,jit=0,RP=null){const f=(lx-MINX)/(maxX()-MINX),pp=9+25*cl(f),rp=(RP??mix(104,34,cl(f)))+jit;let b=1e9,o=null;for(let P=2;P<=40;P+=2){const v=rot2([13,-48],P/DEG),nb=[5+v[0],-36+v[1]];for(let R=10;R<=122;R+=3){const t=rot2(BK,R/DEG),x=lx-t[0],yy=y-t[1],m=Math.hypot(x-nb[0],yy-nb[1]);const c=(m>64?(m-64)*9:0)+(m<27?(27-m)*3:0)+(m-42)**2*.012+(P-pp)**2*.03+(R-rp)**2*.012+(yy>-15?(yy+15)*5:0)+(x<nb[0]-12?(nb[0]-12-x)*1.2:0);if(c<b){b=c;o={P,x,y:yy,R}}}}return o}
const lerp=(a,b,k,kb=k)=>({P:mix(a.P,b.P,kb),x:mix(a.x,b.x,k),y:mix(a.y,b.y,k),R:mix(a.R,b.R,k)});
const J=(dur,f,end)=>({dur,step(t,dt){const s=stand();s.sx=face;s.p=[me.x,me.y];return f(Math.min(1,t/dur),t,s,dt)||s},end});
const wag=(s,k=1)=>{s.tail+=5*k*J0()*sin(T/48);s.ts+=5*k*J0()};

function wfoot(p){const A=22;p-=Math.floor(p);if(p<.6)return[A-2*A*p/.6,0,0];const u=(p-.6)/.4;return[-A+2*A*ease(u),-15*sin(PI*u),u<.6?42*sin(PI*u/.6):-12*sin(PI*(u-.6)/.4)]}
const walk=x1=>{const x0=me.x,D0=Math.abs(x1-x0)/S,dir=x1>=x0?1:-1,v=90,r=Math.min(.28,D0/v),dur=D0/v+r;return J(dur,(u,t,s)=>{msg=wm;const d=t<r?v*t*t/2/r:t<dur-r?v*(t-r/2):D0-v*(dur-t)*(dur-t)/2/r,ph=d/(44/.6),m=Math.min(ease(t/r),ease((dur-t)/r),1);body(s,UP);s.p=[x0+dir*S*d,me.y];s.gl=H+2.2*m*cos(ph*4*PI+.6);s.th+=1.6*m*sin(ph*2*PI);s.tail+=2.5*m*sin(ph*4*PI);s.ey=.6;s.feet=[0,1].map(i=>{const f=wfoot((dir===face?1:-1)*ph+i*.5);return[mix(BX[i],f[0]+(i?8:-1),m),s.gl+f[1]*m,f[2]*m]})},()=>{me.x=x1})};

var msg='',wm='走到底边正中间',seq=[];
const FR=(()=>{const lp=(p,z,u)=>[mix(p[0],z[0],u),mix(p[1],z[1],u)],at=(p,a,l)=>[p[0]+cos(a/DEG)*l,p[1]-sin(a/DEG)*l];
const Q={up:0,elb:15,fing:100,slv:97,knee:30,lid:0,lift:26,wid:100,pur:0,tail:96};
const lid=k=>{const v=Q.lid/100;if(v<.02)return'';const y=mix(-8.6,3.2,v),b=mix(-1.5,5.2,ease((v-.35)/.65)),c=`M${F(-k*6.2)} ${F(y)}Q0 ${F(y+b)} ${F(k*6.6)} ${F(y)}`;return`<path d="${c}L${F(k*6)} -9.4L${F(-k*6)} -9.4Z" fill="${D}"/>`+(v>.93?`<path d="M-7 ${F(y)}L-7 10L7 10L7 ${F(y)}Q0 ${F(y+b)} -7 ${F(y)}Z" fill="${D}"/>`:'')+`<path d="${c}" fill="none" stroke="#8C98C0" stroke-width="1.9" stroke-linecap="round"/>`};
// ---------- 正脸：两撮冠羽、两只正对着人的眼睛、朝你伸过来的嘴 ----------
function face(y,mo=0){const G=(d,f,k=1.5,c=R)=>`<path d="${d}" fill="${f}" stroke="${c}" stroke-width="${k}" stroke-linejoin="round" stroke-linecap="round"/>`,Y=v=>F(y+v);let o='';
 // 冠羽长在头顶正中，乱乱的一撮，不能像两只耳朵
 o+=`<path d="M-7 ${Y(-20)}L-9 ${Y(-34)}L-1.5 ${Y(-25)}L1.5 ${Y(-44)}L5 ${Y(-25)}L12 ${Y(-37)}L9 ${Y(-19)}Z" fill="${D}" stroke="${D}" stroke-width="2" stroke-linejoin="round"/>`;
 o+=`<path d="M-24 ${Y(9)}C-28 ${Y(-10)} -16 ${Y(-25)} 0 ${Y(-25)}C16 ${Y(-25)} 28 ${Y(-10)} 24 ${Y(9)}C22 ${Y(18)} 12 ${Y(23)} 0 ${Y(23)}C-12 ${Y(23)} -22 ${Y(18)} -24 ${Y(9)}Z" fill="${D}"/><path d="M-24 ${Y(9)}C-28 ${Y(-10)} -16 ${Y(-25)} 0 ${Y(-25)}C16 ${Y(-25)} 28 ${Y(-10)} 24 ${Y(9)}" fill="none" stroke="${R}" stroke-width="1.5" stroke-linecap="round"/>`;
 // 眼睛长在头的两侧，从正面看是窄的
 for(const k of[-1,1])o+=`<g transform="translate(${k*18} ${Y(-3.5)}) rotate(${k*5})"><ellipse rx="5.9" ry="8.3" fill="#F6E7BE"/><ellipse cx="${-k*.7}" cy=".4" rx="3.7" ry="4.9" fill="#16181F"/><circle cx="${-k*.7+1.1}" cy="-1.8" r="1.6" fill="#fff"/>${lid(k)}<path d="M${-k*6.4} ${F(-7.6-Q.lid*.022)}Q${k*1} ${F(-13-Q.lid*.008)} ${k*7.4} ${F(-6.6+Q.lid*.006)}" fill="none" stroke="${B}" stroke-width="3.8" stroke-linecap="round"/></g>`;
 // 嘴：又大又长，朝你伸过来，尖往下收
 o+=G(`M-9 ${Y(13+mo*.3)}C-8 ${Y(24+mo)} -3.6 ${Y(31+mo*1.7)} 0 ${Y(32.5+mo*1.8)}C3.6 ${Y(31+mo*1.7)} 8 ${Y(24+mo)} 9 ${Y(13+mo*.3)}Z`,'#181B23',1.3);
 o+=G(`M0 ${Y(-8)}C7.4 ${Y(-7.4)} 12.4 ${Y(1)} 12 ${Y(10)}C11.2 ${Y(17)} 5 ${Y(22)} 0 ${Y(30)}C-5 ${Y(22)} -11.2 ${Y(17)} -12 ${Y(10)}C-12.4 ${Y(1)} -7.4 ${Y(-7.4)} 0 ${Y(-8)}Z`,B,1.5);
 o+=`<path d="M0 ${Y(-3)}C4 ${Y(3)} 3.6 ${Y(17)} 0 ${Y(27.5)}C-3.6 ${Y(17)} -4 ${Y(3)} 0 ${Y(-3)}Z" fill="#393E4D"/><path d="M-.8 ${Y(5)}Q-2 ${Y(12)} -.7 ${Y(19)}" fill="none" stroke="#7A8299" stroke-width="1.2" stroke-linecap="round" opacity=".8"/>`;
 // 鼻毛，和侧面那张一样的颜色
 for(const k of[-1,1])o+=`<path d="M${-k*.6} ${Y(-11)}L${k*8} ${Y(-9)}L${k*11.5} ${Y(-2)}L${k*8.4} ${Y(-1.6)}L${k*10.6} ${Y(5)}L${k*6.4} ${Y(2.4)}L${k*6} ${Y(8.5)}L${k*2.6} ${Y(1.5)}L${-k*.6} ${Y(-3)}Z" fill="${W}"/>`;
 return o}

function armS(){const C=PAL.top,E=C.e,u=ease(Q.up/100),V2='rgba(12,15,26,.18)',s0=[27,-81],el=[30+Q.elb,-49],wr=[mix(17,9.5,u),mix(-35,-43,u)],L2=Q.slv/100;let o='',hd='';
 // 袖子：从手肘到手腕，垂下来
 const N=9;for(let i=0;i<N;i++){const t=i/(N-1),p=lp(el,wr,t*.96);o+=fe(p[0],p[1]-1,mix(-70,-97,Math.pow(t,.7)),mix(44,mix(17,25,u),t)*L2,12.5,mix(-6,0,t),i%2?C.s:C.t,E,{shaft:1,vane:V2})}
 for(let i=0;i<8;i++){const t=(i+.3)/8,p=lp(el,wr,t*.98);o+=fe(p[0],p[1]-2,mix(-72,-97,Math.pow(t,.7)),mix(25,mix(12,16,u),t)*mix(1,L2,.6),11.5,0,C.g,E,{vane:V2})}
 // 手指：叠着时朝里平放，合十时朝上并拢
 const NF=6,a0=mix(176,93,u),sp=mix(26,13,u),fl=mix(37,40,u)*Q.fing/100;
 for(let i=0;i<NF;i++){const t=i/(NF-1),q0=[mix(wr[0]+mix(5.5,7,u)*(1-2*t)*.2,3.4+6.5*t,u),wr[1]+mix(4-8*t,1,u)];hd+=fe(...q0,a0+mix(sp*.65,-sp*.35,t)*mix(1,-.35,u),fl*mix([.78,.92,1,1,.94,.8][i],[1,.97,.9,.82,.72,.6][i],u),9.4,mix(-5,-3,u),i%2?C.p:C.s,E,{shaft:1,vane:V2})}
 for(let i=0;i<4;i++){const t=i/3;hd+=fe(mix(wr[0]+3,3.6+6.5*t,u),wr[1]+mix(4.5-8*t,2,u),a0+mix(10,-6,t)*mix(1,-.3,u),fl*.42,9,0,C.g,E,{vane:V2})}
 if(u>0)hd+=`<path d="M${F(wr[0]+9)} ${F(wr[1]-4.5)}C${F(wr[0]+3)} ${F(wr[1]-5.5)} ${F(wr[0]-6)} ${F(wr[1]-4)} ${F(wr[0]-8.5)} ${F(wr[1]+1)}C${F(wr[0]-9)} ${F(wr[1]+6)} ${F(wr[0]-3)} ${F(wr[1]+8)} ${F(wr[0]+9)} ${F(wr[1]+7)}Z" fill="${C.l}" opacity="${F(u)}"/><path d="M${F(wr[0]+9)} ${F(wr[1]-4.5)}C${F(wr[0]+3)} ${F(wr[1]-5.5)} ${F(wr[0]-6)} ${F(wr[1]-4)} ${F(wr[0]-8.5)} ${F(wr[1]+1)}C${F(wr[0]-9)} ${F(wr[1]+6)} ${F(wr[0]-3)} ${F(wr[1]+8)} ${F(wr[0]+9)} ${F(wr[1]+7)}" fill="none" stroke="${E}" stroke-width="1.3" stroke-linecap="round" opacity="${F(u)}"/>`;
 // 大臂和小臂上的小羽
 const pt=p=>F(p[0])+' '+F(p[1]);
 o+=`<path d="M${pt([s0[0]-9,s0[1]-3])}C${pt([s0[0]+7,s0[1]-7])} ${pt([el[0]+4,el[1]-24])} ${pt([el[0]+7,el[1]-3])}C${pt([el[0]+7,el[1]+7])} ${pt([el[0]-3,el[1]+9])} ${pt([el[0]-11,el[1]+8])}L${pt([wr[0]+3,wr[1]+7])}C${pt([wr[0]-5,wr[1]+6])} ${pt([wr[0]-5,wr[1]-7])} ${pt([wr[0]+3,wr[1]-8])}L${pt([el[0]-15,el[1]-9])}C${pt([el[0]-18,el[1]-16])} ${pt([s0[0]-7,s0[1]+17])} ${pt([s0[0]-9,s0[1]-3])}Z" fill="${C.l}" stroke="${E}" stroke-width="1.3" stroke-linejoin="round"/>`;
 let sc='';const add=(x,y,a,r)=>{const f=a/DEG,c=(X,Y)=>F(x+X*cos(f)-Y*sin(f))+' '+F(y+X*sin(f)+Y*cos(f));sc+=`M${c(-r,-r*.4)}Q${c(0,r)} ${c(r,-r*.4)}`};
 for(let r=0;r<4;r++)for(let i=0;i<2+(r%2);i++){const c=lp(s0,el,.12+r*.21);add(c[0]+(i-(r%2?1:.5))*7.4-1,c[1]+3,-14,3.5)}
 for(let i=0;i<4;i++){const c=lp([el[0]-5,el[1]],wr,.1+i*.24);add(c[0],c[1]-2.4,12,3.2);add(c[0]-3.6,c[1]+2.4,12,3)}
 return[o+`<path d="${sc}" fill="none" stroke="${E}" stroke-width="1" stroke-linecap="round" opacity=".8"/>`,hd]}

// ---------- 一只翅膀，三个姿势之间连着变：收在身边 F、张开 O、放到身前 M ----------
const WF={s:[25,-82],a1:-80,l1:30,a2:-98,l2:16,hA:-97,hl:9,out:-91,inn:-100,pl:.33,wr:.72,A0:-88,A1:-94,L:33,ds:1,fs:.35,bd:0,pw:.8},
 WO={s:[17,-80],a1:-28,l1:36,a2:9,l2:47,hA:26,hl:30,out:34,inn:-47,pl:.97,wr:1.12,A0:-97,A1:-56,L:48.6,ds:0,fs:1,bd:11,pw:1},
 WM={s:[27,-81],a1:-60.6,l1:36.7,a2:-153.4,l2:31.3,hA:-184,hl:8,out:-172,inn:-198,pl:.35,wr:.42,A0:-70,A1:-97,L:42,ds:1,fs:-1,bd:-5,pw:.62};
const WL={...WO,a1:-37,a2:-6,hA:3,out:9,inn:-34,L:33,wr:.92,pl:.86,A0:-92,A1:-44,bd:5},WU={...WO,a1:46,a2:74,hA:92,out:100,inn:8,A0:-78,A1:-14,pl:.9,L:44},
 WD={...WM,a2:WM.a2+360,hA:WM.hA+360,out:WM.out+360,inn:WM.inn+360};
// 从头顶收回腹前：肘先往下沉，小臂再转到胸前，往下按到肚子
const down=u=>{const e=ease(u*1.35),v=cl((u-.12)/.88),f=mix(v,ease(v),.45),o=wl(WU,WD,f);for(const k of['a1','l1','s'])o[k]=k=='s'?lp(WU.s,WD.s,e):mix(WU[k],WD[k],e);for(const k of['pl','pw','L','wr','ds'])o[k]=mix(WU[k],WD[k],e);return o};
const wl=(a,b,u)=>{const o={};for(const k in a)o[k]=Array.isArray(a[k])?lp(a[k],b[k],u):mix(a[k],b[k],u);return o},short=(o,k)=>{o.pl*=k;o.L*=mix(1,k,.45);return o};
function wing(w){const c3=(a,b)=>{const p=v=>[1,3,5].map(i=>parseInt(v.slice(i,i+2),16)),A=p(a),B1=p(b);return`rgb(${A.map((v,i)=>mix(v,B1[i],w.ds)|0)})`},C={};for(const k of['p','s','t','g','m','l','e'])C[k]=c3(PAL.bot[k],PAL.top[k]);const E=C.e,s0=w.s,el=at(s0,w.a1,w.l1),wr=at(el,w.a2,w.l2),ti=at(wr,w.hA,w.hl),PL=[70,75,82,90,98,106,112,113,106,90],V2='rgba(18,22,36,.17)',sA=u=>mix(w.A0,w.A1,Math.pow(u,1.1)),sL=u=>w.L*mix(1,w.wr,u);let o='';
 for(let i=0;i<4;i++){const u=i/4,p=lp(s0,el,.25+u*.75);o+=fe(...p,mix(w.A0-7,w.A0,u),w.L*mix(.72,.98,u),14,-2,C.t,E,{shaft:1,vane:V2})}
 for(let i=0;i<9;i++){const u=(i+.4)/9,p=lp(el,wr,u);o+=fe(...p,sA(u),sL(u),mix(15,12.5,w.ds),mix(-3,5,u)*(1-w.ds),i%2?C.s:C.t,E,{shaft:1,vane:V2})}
 for(let i=0;i<10;i++){const u=i/9,p=lp(wr,ti,.02+u*.95);o+=fe(...p,mix(w.inn,w.out,Math.pow(u,.92)),PL[i]*w.pl,mix(17,12.5,u)*w.pw,w.bd*mix(.9,.8,u),i%2?C.p:C.s,E,{shaft:1,vane:V2,sharp:u>.45})}
 const cs=mix(1,.62,w.ds);for(let i=0;i<9;i++){const u=i/8,p=lp(wr,ti,u*.95);o+=fe(...p,mix(w.inn,w.out,Math.pow(u,.92)),mix(35,33,u)*mix(.35,1,w.pl),13*w.pw,w.bd*.5,C.g,E,{vane:V2})}
 for(let i=0;i<11;i++){const u=(i+.3)/11,q1=(u-.35)/.65,p=u<.35?lp(s0,el,.2+u/.35*.8):lp(el,wr,q1);o+=fe(...p,u<.35?w.A0-4:sA(q1),32*cs*(u<.35?1:mix(1,w.wr,q1)),13,0,C.g,E,{vane:V2})}
 for(let i=0;i<9;i++){const u=i/8,p=lp(wr,ti,u*.9);o+=fe(...p,mix(w.inn+4,w.out-2,Math.pow(u,.92)),20*mix(.4,1,w.pl),11*w.pw,0,C.m,E)}
 for(let i=0;i<12;i++){const u=(i+.3)/12,q1=(u-.35)/.65,p=u<.35?lp(s0,el,.15+u/.35*.85):lp(el,wr,q1);o+=fe(...p,u<.35?w.A0-4:sA(q1)+3,20*cs*(u<.35?1:mix(1,w.wr,q1)),11.5,0,C.m,E)}
 // 手臂：沿骨头的一条，两边留出厚度
 const n0=a=>[-sin(a/DEG),-cos(a/DEG)],up=(p,a,k)=>{const v=n0(a);return[p[0]+v[0]*k,p[1]+v[1]*k]},pt=p=>F(p[0])+' '+F(p[1]),th=mix(9,8,w.ds),hm=(w.a2+w.hA)/2,em=(w.a1+w.a2)/2,ed=k=>[up(s0,w.a1,k*th*1.1),up(lp(s0,el,.5),w.a1,k*th*1.25),up(el,em,k*th*1.2),up(lp(el,wr,.5),w.a2,k*th),up(wr,hm,k*th*.85),up(ti,w.hA,k*4)],sm2=(P,first)=>{let d=(first?'M':'L')+pt(P[0]);for(let i=1;i<P.length-1;i++)d+=`Q${pt(P[i])} ${pt(lp(P[i],P[i+1],.5))}`;return d+'L'+pt(P[P.length-1])};
 const web=Math.max(0,w.fs)*(1-w.ds);if(web>.05){const m=lp(s0,wr,.5),t=lp(m,el,mix(1,.3,web));o+=`<path d="M${pt(s0)}Q${pt(up(t,w.a2,4))} ${pt(up(wr,hm,6))}L${pt(el)}Z" fill="${C.l}" stroke="${E}" stroke-width="1.2" stroke-linejoin="round"/>`}
 o+=`<path d="${sm2(ed(1),1)}Q${pt(at(ti,w.hA,5))} ${pt(ed(-1)[5])}${sm2(ed(-1).reverse(),0)}Z" fill="${C.l}" stroke="${E}" stroke-width="1.2" stroke-linejoin="round"/>`;
 let sc='';for(const[A,B1,a,N]of[[s0,el,w.a1,4],[el,wr,w.a2,5]])for(let i=0;i<N;i++){const p=lp(A,B1,(i+.5)/N);for(const k of[-4,2.4])sc+=`M${F(p[0]-3.3+k*.4)} ${F(p[1]-1.3+k)}q3.3 4.6 6.6 0`}
 return o+`<path d="${sc}" fill="none" stroke="${E}" stroke-width=".9" stroke-linecap="round" opacity=".7"/>`}
// ---------- 正面的乌鸦：wo 张翅 0..1，me 收到打坐 0..1，sq 横向压扁（转身用） ----------
function front(p){const u=p.me,T=PAL.top;let o='',tl='';Q.lid=p.lid*100;const by=mix(0,9,u)+12*(p.cr||0);
 const spread=mix(26,96,Math.max(p.wo,u));for(const i of[0,8,1,7,2,6,3,5,4]){const v=(i-4)/4;tl+=fe(v*7.5,-32+by*u,-90+v*spread/2,mix(47,56,u)-6*v*v,13,0,i%2?'#232A3D':'#283046',T.e,{shaft:1})}
 const cy=12*(p.cr||0),dip=v=>1-.44*sin(PI*cl(v)),pose=u>0?down(p.mr/.8):p.up>0?wl(WL,WU,p.up):short(wl(WF,WL,p.wo),dip(p.wo)),both=v=>`<g transform="scale(-1 1)">${v}</g><g>${v}</g>`,w=u<1?`<g transform="translate(0 ${F(cy)})">${both(wing(pose))}</g>`:'',arm=sm(.86,1,u),behind=u>0?p.mr<.2:p.wo>.3;
 const leg=k=>{const v=ease(u*1.15),hip=[k*13,-30+cy],fo=lp([k*15,H-3],[-k*19,-10.5],v),kn=lp([k*(14.5+cy*.75),-10+cy*.2],[k*mix(16,Q.knee*.35,v),-17],v),st=(d,wd,c)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${wd}" stroke-linecap="round" stroke-linejoin="round"/>`,hp=lp(hip,[k*(Q.knee-3),-28],v),d=`M${F(hp[0])} ${F(hp[1])}Q${F(kn[0])} ${F(kn[1])} ${F(fo[0])} ${F(fo[1])}`,ts=[0,1,2].map(i=>lp([[-9,1.6],[9,1.6],[0,4.6]][i],[[-k*10,-3.4],[-k*10.5,2],[-k*6,6]][i],v)).map(q=>`M${F(fo[0])} ${F(fo[1])}Q${F(fo[0]+q[0]*.58)} ${F(fo[1]+q[1]*.35-1)} ${F(fo[0]+q[0])} ${F(fo[1]+q[1])}`);return st(d,7,'#5E4E40')+st(d,5,L)+ts.map(q=>st(q,5.8,'#5E4E40')).join('')+ts.map(q=>st(q,4.1,L)).join('')};
 o+=tl;if(behind)o+=w;if(u<.5)o+=leg(-1)+leg(1);
 o+=`<g transform="translate(0 ${F(by)})">`+[-1,1].map(k=>`<path d="M${k*4} -44C${k*8} -52 ${k*28} -52 ${k*29} -38C${k*28} -27 ${k*20} -20 ${k*15.5} -13C${k*8} -20 ${k*3} -32 ${k*4} -44Z" fill="${D}" stroke="${R}" stroke-width="1.4" opacity="${F(1-ease(u*1.6))}"/>`).join('');
 o+=`<path d="M0 -100C18 -100 30 -92 34 -76C38 -58 33 -38 20 -28C12 -22 5 -20 0 -20C-5 -20 -12 -22 -20 -28C-33 -38 -38 -58 -34 -76C-30 -92 -18 -100 0 -100Z" fill="${D}" stroke="${R}" stroke-width="1.5"/>`;
 // 胸口的羽片：越往下越大越淡
 let s='';for(let r=0;r<5;r++){const y=-73+r*10.5,N=4+(r<3?r%2:0)-(r>3?1:0),wd=mix(24,15,r/4);for(let i=0;i<N;i++){const x=N>1?mix(-wd,wd,i/(N-1)):0;s+=`M${F(x-4.4)} ${F(y-2.6)}Q${F(x)} ${F(y+4.6)} ${F(x+4.4)} ${F(y-2.6)}`}}
 o+=`<path d="${s}" fill="none" stroke="${R}" stroke-width="1" stroke-linecap="round" opacity=".45"/>`;
 o+='</g>';if(u>=.5)o+=leg(1)+leg(-1);if(u>.3)o+=`<g transform="translate(0 -36) scale(${F(mix(.3,1,ease((u-.3)/.5)))}) translate(0 36)">`+[-1,1].map(k=>`<path d="M${k*3} -36C${k*10} -42 ${k*(Q.knee-2)} -38 ${k*(Q.knee+6)} -23C${k*(Q.knee+9)} -14 ${k*(Q.knee+3)} -7 ${k*(Q.knee-5)} -9C${k*(Q.knee-14)} -12 ${k*7} -16 ${k*3} -36Z" fill="${D}" stroke="${R}" stroke-width="1.4" stroke-linejoin="round"/>`).join('')+'</g>';
 if(!behind)o+=u>0?`<g transform="translate(0 ${F(by)})" opacity="${F(1-arm*arm)}">${w}</g>`:w;if(arm>0){const[a,hd]=armS();o+=`<g transform="translate(0 9)" opacity="${F(Math.min(1,arm*1.7))}">${both(hd+a)}</g>`}
 o+=`<g transform="translate(0 ${F(by)})">`;
 const HY=-116,sp=(x,y,k)=>`L${F(x+k*3.2)} ${F(y+5)}`;
 o+=`<path d="M-21 ${HY+4}C-24 -98 -31 -95 -33 -84L-27 -86L-25 -77L-18.5 -82L-14 -72L-8 -79L0 -67L8 -79L14 -72L18.5 -82L25 -77L27 -86L33 -84C31 -95 24 -98 21 ${HY+4}Z" fill="${D}"/><path d="M-22 ${HY+9}C-24 -98 -31 -95 -33 -84L-27 -86L-25 -77L-18.5 -82L-14 -72L-8 -79L0 -67L8 -79L14 -72L18.5 -82L25 -77L27 -86L33 -84C31 -95 24 -98 22 ${HY+9}" fill="none" stroke="${R}" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"/>`;


 const tp=u>0?ease((p.mr-.14)/.12)*(1-ease((p.mr-.58)/.16)):0;return o+face(HY,p.mouth||0)+'</g>'+(tp>0?`<g transform="translate(0 ${F(by)})" opacity="${F(tp)}">${w}</g>`:'')}
return{front,Q}})(),front=FR.front;
// ---------- 种子拼成的字 ----------
const words=t=>{try{return[...new Intl.Segmenter('zh',{granularity:'word'}).segment(t)].map(o=>o.segment)}catch{return[...t]}};
let SD0=null,SK0='';
function seedText(txt){const EM=22,K=5,SPC=1.13,cw=c=>/[\u0000-\u00ff]/.test(c)?.6:SPC,len=t=>[...t].reduce((a,c)=>a+cw(c),0),tot=[...txt].length,per=tot<=12?12:Math.max(9,Math.ceil(tot/Math.ceil(tot/12))+1),L=[''];
 for(const wd of words(txt)){if(L[L.length-1]&&len(L[L.length-1]+wd)/SPC>per&&!/^[，。！？、；：,.!?…”』」）]/.test(wd))L.push('');for(const c of wd){if(len(L[L.length-1]+c)/SPC>per+1)L.push('');L[L.length-1]+=c}}
 const c=document.createElement('canvas'),W=Math.ceil((Math.max(...L.map(len))+1)*EM*K),HH=Math.ceil(L.length*EM*1.2*K);c.width=W;c.height=HH;const y=c.getContext('2d',{willReadFrequently:true});y.font=`${EM*K}px KuaiLe,'PingFang SC',sans-serif`;y.textAlign='center';y.textBaseline='middle';L.forEach((t,i)=>{t=t.trim();let x=W/2-len(t)*EM*K/2;for(const c of t){const w=cw(c)*EM*K;y.fillText(c,x+w/2,(i+.5)*EM*1.2*K);x+=w}});
 // 每个点离笔画边有多远：种子先沿笔画正中排，像串珠子
 const a=y.getImageData(0,0,W,HH).data,D1=new Float32Array(W*HH);for(let i=0;i<D1.length;i++)D1[i]=a[i*4+3]>120?1e3:0;
 for(let i=W;i<D1.length;i++)if(D1[i])D1[i]=Math.min(D1[i],D1[i-1]+1,D1[i-W]+1,D1[i-W-1]+1.41,D1[i-W+1]+1.41);
 for(let i=D1.length-W-1;i>=0;i--)if(D1[i])D1[i]=Math.min(D1[i],D1[i+1]+1,D1[i+W]+1,D1[i+W+1]+1.41,D1[i+W-1]+1.41);
 const P=[];for(let i=0;i<D1.length;i++)if(D1[i]>1.5)P.push(i);P.sort((p,q)=>Math.round(D1[q]/2)-Math.round(D1[p]/2)||p-q);
 const sp=1.55*K,G=new Map(),out=[];for(const i of P){const x=i%W,v=i/W|0,gx=x/sp|0,gy=v/sp|0;let ok=1;for(let u=-1;u<2&&ok;u++)for(let w=-1;w<2;w++){const q=G.get((gx+u)+(gy+w)*4096);if(q&&q.some(o=>(o[0]-x)**2+(o[1]-v)**2<sp*sp)){ok=0;break}}if(!ok)continue;const k=gx+gy*4096;G.has(k)?G.get(k).push([x,v]):G.set(k,[[x,v]]);
  out.push({x:(x-W/2)/K,y:(v-HH)/K,a:rnd(0,PI),r:rnd(.93,1.12),q:rnd(0,1),sx:rnd(-19,19),j:rnd(-1,1),c:rnd(0,1)})}
 return{P:out,w:W/K-EM*.6,h:HH/K}}
// tf：聚成字的时间；fl：0..1 往上飞散
function drawText(c,x0,y0,k,ti,fl){if(!Q0.txt.trim())return;const key=Q0.txt+(document.fonts.check('20px KuaiLe',Q0.txt)?1:0);if(key!==SK0){SK0=key;SD0=seedText(Q0.txt)}
 const hw=SD0.w/2||1,L=[];for(const p of SD0.P){const de=(p.x/hw+1)*.5*.75+p.q*.3,u=cl((ti-de)/1);if(u<=0)continue;const e=ease(u),f=cl((fl*1.5-p.q*.3-(p.x/hw+1)*.1)/1),up=f*f*.6+f*.4;L.push([mix(p.sx/k,p.x,e)+sin(PI*u)*p.j*5+p.j*up*7+sin(f*5+p.q*6)*1.2*f,mix(6/k,p.y,1-(1-u)**2.2)-up*46,p,Math.min(1,u*5)*(1-ease(f)),mix(.75,1,e)])}
 c.save();c.translate(x0,y0);c.scale(k,k);const el=(q1,g)=>{const[x,y,p,al,z]=q1;c.globalAlpha=al;c.beginPath();c.ellipse(x,y,1.02*p.r*z+g,.76*p.r*z+g,p.a,0,2*PI);c.fill()};
 c.fillStyle='#6f5c3a';for(const o of L)el(o,.34);for(const o of L){c.fillStyle=o[2].c<.5?'#F6EDD6':o[2].c<.8?'#EFE2C2':'#FBF6E8';el(o,0)}
 c.fillStyle='#fff';for(const[x,y,p,al,z]of L){c.globalAlpha=al*.8;c.beginPath();c.arc(x-.3*z,y-.32*z,.27*z,0,2*PI);c.fill()}c.restore()}
// ---------- 时间表 ----------
let c1=null,wk=null,WT=4,lastT=1e9;const KS=.5,E1=.38,E2=.34;
const TL=()=>{const a=WT+E1+E2,b=a+.3,c=b+1.05,d=c+2.1,e=d+Q0.hold,f=e+2.7,g=f+.9,h=g+1.2,i=h+2.6,j=i+.25,k=j+2.05+Q0.say;return{turn:WT,sw:WT+E1,std:a,open:b,low:c,up:d,fold:e,sat:f,gho:g,sink:h,in:i,txt:j,fly:k,end:k+FLY}};
const FLY=2.6,Q0={hold:.8,say:2.5,txt:''};
const start=w=>{me.y=0;face=1;me.x=-Math.min(w/2+26,170);cur={...UP};T=0;bT=-1e9;wk=walk(0);WT=wk.dur;lastT=0};
function svg(t,o){ // o：地面 g、菜梗顶离地多高 top(0..1)、画布宽
 const K0=TL(),G=o.g;if(t<K0.sw){const el=document.createElementNS('http://www.w3.org/2000/svg','g');if(!c1||c1.host!==o.el){o.el.innerHTML='<g class="sc"></g>';c1=make(o.el.firstChild);c1.host=o.el}me.y=G;T=t*1000;let s;if(t<WT)s=wk.step(t,.016);else{const u=ease((t-WT)/E1);s=stand();s.p=[0,G];body(s,UP);s.ps=88*u;s.feet=BX.map(b=>[b,H,0]);const z=ease((t-WT-E1*.45)/(E1*.55));s.sx=mix(1,.42,z);s.p=[mix(0,1.5,z),G];msg='停下，头先转过来看你'}draw(c1,s);return null}
 if(c1){c1=null}
 const wo=ease((t-K0.open)/(K0.low-K0.open)),ur=cl((t-K0.low)/(K0.up-K0.low)),up=t<K0.low?0:ease(ur)+(t>K0.up-.25?.06*sin((t-K0.up+.25)*4)*Math.exp(-(t-K0.up+.25)*1.5):0),cr=sm(K0.open-.1,K0.low-.15,t)*(1-ease(ur*1.25)),me0=cl((t-K0.fold)/(K0.sat-K0.fold)),me1=me0<1?mix(me0,ease(me0),.6):1,sq=mix(.5,1,ease((t-K0.sw)/E2)),lift=ease((ur-.06)/.94),gh=ease((t-K0.gho)/(K0.sink-K0.gho)),si=cl((t-K0.sink)/(K0.in-K0.sink)),sk=mix(si*si,ease(si),.6),bl=t%3.7<.13&&me1<.2?1:0;
 msg=t<K0.std?'转过身来，正对着你':t<K0.open?'站定':t<K0.low?'身子往下压，打开翅膀':t<K0.up?'双手从两侧往上举，菜梗跟着升起来':t<K0.fold?'举过头顶':t<K0.sat?'双手从胸前收回腹前交叉，盘腿坐下':t<K0.gho?'坐在菜梗上':t<K0.sink?'身子慢慢变虚':t<K0.in?'往下没入菜梗，菜梗从上往下变紫':t<K0.fly?'断口上浮出米白的种子，聚成一行字':'字往上飞，越来越淡';
 const top=o.top*lift,stY=G-top,br=me1>=1?.6*sin((t-K0.sat)*2.6)*(1-gh):0,y=stY-mix(H-3-2*lift,-1,me1)*KS-(o.rim*lift*mix(.55,1,me1))+br+sk*76,sh=lift>0&&lift<1?.5*sin(t*46):0;let h='';
 if(t<K0.in){const cr1=front({wo,up,cr,me:me1,mr:me0,lid:me1>0?ease((me0-.35)/.5):bl}),bd=`<g transform="translate(${F(sh)} ${F(y)}) scale(${F(KS*sq*mix(1,.8,sk))} ${KS})">${cr1}</g>`;
  // 虚化以后，断口前沿以下的部分先淡掉，再整个往下没进去
  const ry=stY-6.3,mk=v=>`<rect x="-300" y="-400" width="600" height="${F(ry+400)}" fill="#fff"/><path d="M-24.5 ${F(ry-1)}H24.5C23 ${F(ry+3.6)} 12 ${F(ry+5.6)} 0 ${F(ry+5.6)}C-12 ${F(ry+5.6)} -23 ${F(ry+3.6)} -24.5 ${F(ry-1)}Z" fill="#fff"/><rect x="-300" y="${F(ry)}" width="600" height="300" fill="#fff" opacity="${F(v)}"/>`;
  h=gh>0?`<mask id="gm" maskUnits="userSpaceOnUse" x="-300" y="-400" width="600" height="900">${mk(1-gh)}</mask><g mask="url(#gm)"><g opacity="${F(mix(1,.5,gh)*(1-.35*sk)*(1-ease((si-.8)/.18)))}">${bd}</g></g>`:bd}
 return{h,lift,sh,pur:cl((sk-.1)/.86),text:t>K0.txt?c=>{const k=Math.min(1,(o.w-10)/((SD0?SD0.w:Q0.txt.length*25)+6));drawText(c,0,stY-o.rim-13,k,t-K0.txt,cl((t-K0.fly)/FLY))}:null}}
return{svg,start,TL,Q:Q0,dur:()=>TL().end,msg:()=>msg,ph:(p)=>{const k=TL();return[0,k.open-.2,k.fold-.2,k.gho-.2][p]}}})();

const FL={len:72,wd:27,flat:4,inn:62,stk:85,hd:17,pr:21,brt:60,wob:35},DEF={say:2,hold:.2,tg:240,tf:78,tp:7,td:4.5,drp:7,pop:100,bou:42,far:100,speed:1,zoom:2.3},Q={...FL,...DEF},K={ball:7,big:40,th:95,sw:60,up:1,cup:.4,lift:26,wid:100,pur:100,dark:55,vein:70},pc=v=>v+'%';
const SD=[['hold','举着停多久',.2,5,.1,v=>v.toFixed(1)+' 秒'],['say','字停多久',.5,10,.5,v=>v+' 秒'],['tg','从冒芽长到大球',6,60,1,v=>v+' 秒'],['tf','开花用多久',4,40,1,v=>v+' 秒'],['tp','花瓣张开到散完',3,20,.5,v=>v+' 秒'],['td','种子掉完用多久',1.5,14,.5,v=>v+' 秒'],['drp','花瓣张多开',0,30,1,v=>v+'°'],['pop','砸在梗上弹多远',30,200,5,pc],['bou','落地弹多高',0,75,1,pc],['far','落地后滚多远',0,250,5,pc],['speed','播放速度',.2,3,.1,v=>'× '+v.toFixed(1)],['zoom','画面放大',1.2,3.4,.1,v=>v.toFixed(1)+' 倍']];


const F=v=>v.toFixed(2);
function fe(x,y,a,L,w,bend,c,e,o={}){const r=a/DEG,d=[cos(r),-sin(r)],p=[-d[1],d[0]],b=-bend/100,P=(l,t)=>F(x+d[0]*L*l+p[0]*(w*t+b*l*l*L))+' '+F(y+d[1]*L*l+p[1]*(w*t+b*l*l*L)),k=o.sharp?.36:.5;
 return`<path d="M${P(0,-.28)}C${P(.28,-.52)} ${P(.78,-.58)} ${P(.95,-.26)}Q${P(1.03,0)} ${P(.95,.24)}C${P(.8,k)} ${P(.3,.5)} ${P(0,.28)}Z" fill="${c}" stroke="${e}" stroke-width=".9" stroke-linejoin="round"/>`+(o.vane?`<path d="M${P(.02,0)}Q${P(.5,.02)} ${P(1,0)}Q${P(.99,.16)} ${P(.95,.24)}C${P(.8,k)} ${P(.3,.5)} ${P(0,.28)}Z" fill="${o.vane}"/>`:'')+(o.shaft?`<path d="M${P(.06,0)}Q${P(.5,0)} ${P(.95,0)}" fill="none" stroke="${e}" stroke-width=".8" opacity=".75"/>`:'')}
const at=(p,a,l)=>[p[0]+cos(a/DEG)*l,p[1]-sin(a/DEG)*l],lp=(p,z,u)=>[mix(p[0],z[0],u),mix(p[1],z[1],u)];

const mc=(a,b,u)=>a.map((v,i)=>Math.round(mix(v,b[i],u))),rgb=c=>`rgb(${c})`;
// ---------- 菜梗：被啃完剩下的一截，从地里顶出来 ----------
function stump(g,only3d){const u=K.pur/100,A=rgb(mc([232,238,200],[62,38,74],u)),B1=rgb(mc([196,214,146],[42,24,52],u)),E=rgb(mc([112,140,72],[20,10,27],u)),Lt=rgb(mc([248,250,228],[96,66,110],u)),Dk=rgb(mc([164,188,112],[164,128,184],u)),w=34*K.wid/100;let o='';
 const p=(x,y)=>F(x*w)+' '+F(y);
 // 两边被啃断的叶柄
 for(let[k,y,l,h]of[[-1,.62,.42,11],[1,.5,.46,12],[-1,.2,.34,9],[1,.16,.3,8]]){const Y=mix(-10,g,1-y);l*=SK;h*=SK;if(SK<.1)continue;o+=`<path d="M${p(k*.82,Y+h)}C${p(k*(1+l*.6),Y+h*.8)} ${p(k*(1+l),Y-1)} ${p(k*(1+l*1.06),Y-h*.72)}L${p(k*(1+l*.78),Y-h*.36)}L${p(k*(1+l*.66),Y-h*.86)}L${p(k*(1+l*.38),Y-h*.4)}L${p(k*.86,Y-h*.7)}Z" fill="${B1}" stroke="${E}" stroke-width="1.5" stroke-linejoin="round"/>`}
 const keep=o;
 // 主干：上口宽、中间略收、埋进土里
 o+=`<path d="M${p(-1.06,-9)}C${p(-1.02,g*.25)} ${p(-.86,g*.45)} ${p(-.98,g+3)}L${p(.98,g+3)}C${p(.86,g*.45)} ${p(1.02,g*.25)} ${p(1.06,-9)}Z" fill="${A}" stroke="${E}" stroke-width="1.6" stroke-linejoin="round"/><path d="M${p(.5,-6)}C${p(.52,g*.3)} ${p(.42,g*.5)} ${p(.52,g+2)}L${p(.95,g+2)}C${p(.84,g*.45)} ${p(1,g*.25)} ${p(1.03,-6)}Z" fill="${B1}" opacity=".6"/>`;
 // 叶痕：一道道弯纹
 for(const[x,y,r]of[[-.42,.2,.36],[.4,.36,.36],[-.3,.62,.4],[.34,.82,.34],[-.62,.9,.26]])o+=`<path d="M${p(x-r,g*y-2)}Q${p(x,g*y+6)} ${p(x+r,g*y-2)}" fill="none" stroke="${Dk}" stroke-width="1.6" stroke-linecap="round"/>`;
 // 顶上的断口，边上一圈牙印
 let d='';const N=16;for(let i=0;i<=N;i++){const a=i/N*2*PI,k=1.08+(i%2?.05:-.03),x=cos(a)*k,y=-9+sin(a)*8.4*k;d+=(i?`Q${F(cos(a-PI/N)*w*(1.0))} ${F(-9+sin(a-PI/N)*8.4)} `:'M')+p(x,y)}
 o+=`<path d="${d}Z" fill="${Lt}" stroke="${E}" stroke-width="1.5" stroke-linejoin="round"/><ellipse cy="-9" rx="${F(w*.72)}" ry="5.4" fill="none" stroke="${Dk}" stroke-width="1.2" opacity=".8"/>`;
 if(only3d)o=keep;
 // 拱起来的土
 for(const[x,r]of[[-1.5,3.4],[-1.28,5.2],[-1.05,4.2],[1.08,4.8],[1.3,3.6],[1.52,4.4],[1.72,2.6]])o+=`<path d="M${F(x*w-r)} ${F(g+1)}Q${F(x*w-r*.7)} ${F(g-r*1.15)} ${F(x*w)} ${F(g-r)}Q${F(x*w+r*.9)} ${F(g-r*.9)} ${F(x*w+r)} ${F(g+1)}Z" fill="#8FA08F" stroke="#6F806F" stroke-width="1"/>`;
 return o}

// ---------- 花瓣：一张会卷的曲面。卷起来是球的一层，松开就是莲花瓣 ----------
// Rb 球半径；ext 从底绕到哪儿（1 绕到顶）；op 打开多少；tw 斜着绕；roll 把叶面转向人
const Bud=(()=>{let NV=24,NS=16;const EL=13/DEG,cE=cos(EL),sE=sin(EL),LT=(()=>{const a=[-.55,.55,.66],l=Math.hypot(...a);return a.map(v=>v/l)})(),mx=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u),css=(c,a=1)=>`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a})`;
const pro=p=>[p[0],-(p[2]*cE-p[1]*sE),p[1]*cE+p[2]*sE];
function mesh(o){const{Rb,ext=1,len=Rb*PI*ext,W,phi,op=0,a0=.15,a1=.9,z0=0,sh=.62,notch=0,wave=0,seed=0,tuck=.03,cup=.2,tw=0,roll=0,ex=.6,en=.9,r0=0}=o;
 const r=[r0*op],z=[0],M=NV*3;for(let i=1;i<=M;i++){const v=(i-.5)/M,al=mix(PI*v*ext,a0+a1*v,op);r.push(r[i-1]+cos(al)*len/M);z.push(z[i-1]+sin(al)*len/M)}
 const cr=cos(roll*op),sr=sin(roll*op);
 return(v,s)=>{const v1=v*(1-notch*Math.exp(-((s/.42)**2)))*(1+wave*mix(.35,.08,op)*sin(s*5+seed*2)*v*v),f=Math.max(0,Math.min(1,v1))*M,i=Math.min(M-1,f|0),rr=mix(r[i],r[i+1],f-i),zz=mix(z[i],z[i+1],f-i),w=W*Math.pow(Math.max(0,sin(PI*Math.pow(Math.min(.999,v1*en+.03),sh))),ex),t=s*w*(1+wave*sin(v*13+seed+s*3)*Math.abs(s)*v),ph=phi+tw*v*(1-op),ra=Math.max(rr*(1+tuck*s*(1-op)),.001),d0=Math.max(-1.8,Math.min(1.8,t/Math.max(ra,len*.02))),d=o.full?mix(s*1.8,d0,ease((v-.12)/.3)):d0,cx=ra*cos(ph+d),cy=ra*sin(ph+d),ly=cos(ph)*t;
  return[mix(cx,rr*cos(ph)-t*sin(ph),op),mix(cy,rr*sin(ph)+ly*cr,op),z0+zz+cup*op*w*s*s-ly*sr*op+wave*op*w*.4*sin(v*13+seed+s*4)*Math.abs(s)*v]}}
const nrm=(at,v,s)=>{const e=.03,a=at(Math.max(.01,v-e),s),b=at(Math.min(.99,v+e),s),c=at(v,Math.max(-1,s-.08)),d=at(v,Math.min(1,s+.08)),u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],w=[d[0]-c[0],d[1]-c[1],d[2]-c[2]],n=[w[1]*u[2]-w[2]*u[1],w[2]*u[0]-w[0]*u[2],w[0]*u[1]-w[1]*u[0]],l=Math.hypot(...n)||1;return n.map(v=>v/l)};
// 先画朝里的面（外层到里层），再画朝外的面（里层到外层），一层压一层
function draw(cx,petals,mid){cx.lineJoin=cx.lineCap='round';const L=petals.map(o=>{const at=mesh(o),I=[],O=[],P=[],face=n=>n[1]*cE+n[2]*sE>0;for(let i=0;i<=NV;i++){P.push([]);for(let j=0;j<=NS;j++)P[i].push(at(i/NV,j/NS*2-1))}
  const Zq=[];for(let i=0;i<NV;i++)for(let j=0;j<NS;j++){const v=(i+.5)/NV,s=(j+.5)/NS*2-1;let n=nrm(at,v,s);const out=face(n);if(!out)n=n.map(v=>-v);const k=Math.max(0,n[0]*LT[0]+n[1]*LT[1]+n[2]*LT[2]),b=out?mx(o.dk,o.lt,Math.pow(k,1.15)):mx(o.in0,o.in1,.12+.88*Math.pow(k,.9)),q=[P[i][j],P[i+1][j],P[i+1][j+1],P[i][j+1]].map(pro);Zq.push({out,z:q[0][2]+q[2][2],q,c:css(out?mx(b,o.pale,(o.foot??.28)*Math.pow(1-v,3)):mx(b,o.glow||o.pale,(o.gl??.2)*Math.pow(1-v,2)))})}
  Zq.sort((a,b)=>a.z-b.z).forEach(t=>(t.out?O:I).push(t));
  let V0=null,V1=null;const line=(vs,col,wd,dx=0)=>{for(let i=1;i<vs.length;i++){const m=[(vs[i][0]+vs[i-1][0])/2,(vs[i][1]+vs[i-1][1])/2],out=face(nrm(at,...m)),a=pro(at(...vs[i-1])),b=pro(at(...vs[i]));(out?O:I).push({l:[a,b],c:col===V0&&!out?V1:col,w:typeof wd=='function'?wd(i/vs.length):wd,dx})}};
  const ve=o.vein??1;if(ve>0){const V=css(mx(o.dk,o.vc,.3+.7*ve)),Vi=css(o.vi||o.vc);V0=V;V1=Vi;line(Array.from({length:NV+1},(_,i)=>[i/NV*.94,0]),V,t=>mix(o.vw*2.2,o.vw*.5,t));for(let k=0;k<6;k++)for(const g of[-1,1]){const v0=.08+k*.135;line(Array.from({length:9},(_,i)=>{const t=i/8;return[Math.min(.98,v0+t*(.19-.012*k)+.07*t*t),g*.9*Math.pow(t,.8)]}),V,t=>mix(o.vw*1.1,o.vw*.3,t))}}
  const E=[];for(let i=0;i<=NV;i++)E.push([i/NV,-1]);for(let j=1;j<=NS*2;j++)E.push([1,j/NS-1]);for(let i=NV-1;i>=0;i--)E.push([i/NV,1]);
  const c=pro(at(.5,0));return{I,O,E:E.map(e=>pro(at(...e))),Ef:E.map(e=>face(nrm(at,Math.min(.97,e[0]),e[1]*.97))),z:o.zk??c[2],rk:o.rank,o}});
 const put=s=>{cx.beginPath();if(s.q){s.q.forEach((p,i)=>i?cx.lineTo(p[0],p[1]):cx.moveTo(p[0],p[1]));cx.closePath();cx.fillStyle=cx.strokeStyle=s.c;cx.lineWidth=.5;cx.fill();cx.stroke()}else{cx.moveTo(...s.l[0]);cx.lineTo(...s.l[1]);cx.strokeStyle=s.c;cx.lineWidth=s.w;cx.stroke()}};
 const run=(p,f,c,w)=>{cx.strokeStyle=c;cx.lineWidth=w;cx.beginPath();let on=0;for(let i=0;i<p.E.length;i++){if(p.Ef[i]!==f){on=0;continue}on?cx.lineTo(p.E[i][0],p.E[i][1]):cx.moveTo(p.E[i][0],p.E[i][1]);on=1}cx.stroke()};
 for(const f of[false,true]){if(f&&mid)mid();[...L].sort((a,b)=>f?a.rk-b.rk||a.z-b.z:b.rk-a.rk||a.z-b.z).forEach(p=>{{cx.globalCompositeOperation='source-atop';run(p,f,css(p.o.shd,.3),p.o.ew*4.4);run(p,f,css(p.o.shd,.38),p.o.ew*2.6);cx.globalCompositeOperation='source-over'}(f?p.O:p.I).forEach(put);run(p,f,css(f?p.o.edge:p.o.ei||p.o.edge),p.o.ew)})}}
// ---------- 会拧的菜梗：底下不动，越往上转得越多；c 从平顶长成托着球的杯子 ----------
const NL=8;
function stem(cx,o,phase){const{H,w,rb,c,th,cup=.4,H0=H,wi=0}=o,wf=v=>ease((wi*1.3-(1-v))/.3),Y=(c,d,v)=>mx(c,d,wf(v)),ST=[206,176,112],SD=[120,88,46],SO=[70,50,26],SV=[112,82,42],N=72,M=16,lob=u=>Math.pow(.5+.5*cos(NL*u),.8);
 const rim=u=>{const b=mix(0,1,c),be=(20+(30*cup-2)*b+18*cup*b*lob(u))/DEG,R=rb*1.035,f=ease(c*1.6);return[mix(w*(1.06+.03*cos(11*u)),Math.max(w*(.98+.05*lob(u)),R*sin(be)),f),mix(0,rb-R*cos(be),f)]};
 const at=(u,v)=>{const[rr,rz]=rim(u),k=1-v,B=[[w*.99,-H],[w*(.88-.1*c),-H*mix(.45,.42,c)],[mix(w*.98,Math.max(w*.8,rr*.86),c),rz-mix(H*.3,rb*.3+3,c)],[rr,rz]],b=[k*k*k,3*k*k*v,3*k*v*v,v*v*v],r=(B[0][0]*b[0]+B[1][0]*b[1]+B[2][0]*b[2]+B[3][0]*b[3])*(1+.075*c*cos(NL*u)*sin(PI*Math.min(1,v*.92+.04))),z=B[0][1]*b[0]+B[1][1]*b[1]+B[2][1]*b[2]+B[3][1]*b[3],p=u+th*ease(v*.9+.05);return[r*cos(p),r*sin(p),z]};
 const inn=(u,q)=>{const[rr,rz]=rim(u),r=rr*q,z=c>0?mix(rz*q*q,Math.max(0,rb-Math.sqrt(Math.max(0,rb*rb*1.07-r*r))),.6):0,p=u+th;return[r*cos(p),r*sin(p),Math.min(rz,z)-.3]};
 const nz=(f,u,v)=>{const e=.02,a=f(u,Math.max(0,v-e)),b=f(u,Math.min(1,v+e)),g=f(u-e,v),d=f(u+e,v),A=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],D2=[d[0]-g[0],d[1]-g[1],d[2]-g[2]],n=[D2[1]*A[2]-D2[2]*A[1],D2[2]*A[0]-D2[0]*A[2],D2[0]*A[1]-D2[1]*A[0]],l=Math.hypot(...n)||1;return n.map(x=>x/l)};
 cx.lineJoin=cx.lineCap='round';const poly=(q,col)=>{cx.beginPath();q.forEach((p,i)=>i?cx.lineTo(p[0],p[1]):cx.moveTo(p[0],p[1]));cx.closePath();cx.fillStyle=cx.strokeStyle=col;cx.lineWidth=.5;cx.fill();cx.stroke()};
 const stroke=(pts,col,wd)=>{for(let i=1;i<pts.length;i++){const[a,A]=pts[i-1],[b,B1]=pts[i];if(!A||!B1)continue;cx.beginPath();cx.moveTo(a[0],a[1]);cx.lineTo(b[0],b[1]);cx.strokeStyle=col;cx.lineWidth=typeof wd=='function'?wd(i/pts.length):wd;cx.stroke()}};
 const rl=Array.from({length:N*2+1},(_,i)=>{const u=i/N*PI;return[at(u,1),u]});
 if(!phase){ // 里面：断口，或者杯子的内壁
  const Q2=[];for(let i=0;i<N;i++)for(let j=0;j<5;j++){const u=i/N*2*PI,u2=(i+1)/N*2*PI,q=[inn(u,j/5),inn(u,(j+1)/5),inn(u2,(j+1)/5),inn(u2,j/5)].map(pro);Q2.push({z:q[1][2],q,j})}Q2.sort((a,b)=>a.z-b.z).forEach(s=>poly(s.q,css(Y(mx([96,66,110],[34,18,44],c*.8),[176,146,90],1))));
  if(c<.4)stroke(Array.from({length:49},(_,i)=>[pro(inn(i/24*PI,.72)),1]),css([164,128,184],1-c*2.5),.84);stroke(rl.map(([p])=>[pro(p),1]),css(Y([20,10,27],SO,1)),1.1);return}
 // 外壁
 const Qs=[];for(let i=0;i<N;i++)for(let j=0;j<M;j++){const u=(i+.5)/N*2*PI,v=(j+.5)/M,n=nz(at,u,v);if(n[1]*cE+n[2]*sE<=-.22||at(u,v)[1]<-1.5)continue;const k=Math.max(0,n[0]*LT[0]+n[1]*LT[1]+n[2]*LT[2]),gr=.5-.5*cos(NL*u),q=[[i,j],[i,j+1],[i+1,j+1],[i+1,j]].map(([a,b])=>pro(at(a/N*2*PI,b/M)));Qs.push({z:q[0][2]+q[2][2],q,c:css(mx(mx(mx([24,12,31],[92,60,110],Math.pow(k,1.05)),[16,7,21],.42*c*gr),mx(mx(SD,ST,Math.pow(k,.8)),[96,68,34],.4*gr),wf(v)))})}
 if(phase==2){cx.globalCompositeOperation='source-atop';stroke(rl.map(([p])=>[pro(p),p[1]>-1]),`rgba(5,1,9,${.4*Math.min(1,c*3)})`,5);cx.globalCompositeOperation='source-over';return}
 const SL=[-1,1].map(g=>Array.from({length:M+1},(_,j)=>{let b=null;for(let i=0;i<N;i++){const p=pro(at(i/N*2*PI,j/M));if((!b||p[0]*g>b[0]*g)&&(j<M||p[1]>-99))b=p}return b}));poly([...SL[0].slice(0,14),...SL[1].slice(0,14).reverse()],css(Y([24,12,31],SD,.35)));
 Qs.sort((a,b)=>a.z-b.z).forEach(s=>poly(s.q,s.c));
 const vis=(u,v)=>{const n=nz(at,u,v);return n[1]*cE+n[2]*sE>.05&&at(u,v)[1]>0},V=css(o.vc);
 // 纹路就用原来那几道：先按平面图上的位置贴到梗上，之后梗怎么拧，它就怎么斜；背面补几道，转过来才不会空
 if(!o.mk.pts){const zv=v=>{const k=1-v;return-H0*k*k*k-H0*.45*3*k*k*v-H0*.3*3*k*v*v},g=o.g0,A=[[-.42,.2,.36],[.4,.36,.36],[-.3,.62,.4],[.34,.82,.34],[-.62,.9,.26]],vm=(x,y)=>{const Y=(g*y+2)*.7+4.3,z=(w*.92*Math.sqrt(1-x*x)*sE-Y)/cE;let lo=.01,hi=.99;for(let n=0;n<14;n++){const m=(lo+hi)/2;zv(m)<z?lo=m:hi=m}return lo},arc=(a,b,v)=>Array.from({length:15},(_,i)=>{const t=i/14;return[mix(a,b,t),Math.max(.015,v+.13*(2*t-1)**2)]}),ac=x=>Math.acos(Math.max(-.94,Math.min(.94,x)));
  o.mk.pts=[...A.map(([x,y,q])=>arc(ac(x-q),ac(x+q),vm(x,y))),...[[3.55,.52],[3.8,.2],[4.35,.66],[4.55,.36],[5.15,.55],[5.2,.2],[5.95,.64],[6.05,.38],[5.95,.12]].map(([u,v])=>arc(u-.36,u+.36,v))]}
 for(const P of o.mk.pts)stroke(P.map(([u,v])=>[pro(at(u,v)),vis(u,v)]),wi>0?css(Y(o.vc,SV,P[7][1])):V,1.12);
 // 轮廓和杯口
 for(const g of[-1,1]){const P=[];for(let j=0;j<=M;j++){let b=null;for(let i=0;i<N;i++){const p=pro(at(i/N*2*PI,j/M));if(!b||p[0]*g>b[0]*g)b=p}P.push([b,1])}if(wi>0)for(let j=1;j<P.length;j++)stroke([P[j-1],P[j]],css(Y([20,10,27],SO,j/M)),1.1);else stroke(P,css([20,10,27]),1.1)}
 stroke(rl.map(([p])=>[pro(p),p[1]>-1.2]),css(Y(mx([20,10,27],[134,100,152],c),[222,196,138],1)),mix(1.1,1.2,c))}
return{draw,mesh,pro,stem,res:(a,b)=>{NV=a;NS=b}}})();

let DR=[0,0,0,0],seeds=[],n1=70;
const MK={};let SK=0,pT=null;const sm=(a,b,v)=>ease((v-a)/(b-a)),mx3=(a,b,u)=>a.map((v,i)=>mix(v,b[i],u)),TAU=2*PI,near0=a=>((a+PI)%TAU+TAU)%TAU-PI;
function cols(f){const d=K.dark/100,a=(x,y)=>mx3(x,y,d),b=Q.brt/100,u=sm(.02,.3,f);return{dk:a([40,20,54],[14,6,20]),lt:a([112,72,134],[64,36,80]),in0:mx3([44,20,55],mx3([70,26,96],[112,48,156],b),u),in1:mx3([96,56,110],mx3([150,78,188],[222,146,250],b),u),pale:[104,74,120],glow:[246,206,250],shd:[6,2,10],edge:a([134,100,152],[104,72,122]),ei:mx3([134,100,152],[236,196,248],u),vc:[200,170,218],vi:mx3([200,170,218],[240,206,252],u),vein:.15+.8*K.vein/100}}
// 四圈花瓣。合着的时候就是菜球那几层；每片记着自己从哪儿来、开了以后站到哪儿去
const RING=[6,8,7,6],RT=[[.02,.62],[.16,.76],[.3,.9],[.42,1]];
const PET=(()=>{const P=[],add=(rank,R,ext,W,phi,seed,ring)=>P.push({rank,R,ext,W,phi,seed,ring});
 for(const k of[0,1])add(4+k,1.012,.72,1.3,.9+k*PI,k*3,0);
 [[3,.90,1,1.35,.9],[4,.93,.97,1.2,2.1],[4,.96,.9,1.2,.35],[4,.985,.82,1.15,1.35]].forEach(([n0,f,e,W,p0],l)=>{for(let i=0;i<n0;i++)add(l,f,e,W,p0+i/n0*TAU,i*2.3+l*1.7,[2,1,1,0][l])});
 for(let i=0;i<4;i++)add(-1-i*.01,.86,1,1.1,.4+i*PI/2,i*1.9+.7,2);for(let i=0;i<6;i++)add(-2-i*.01,.8,1,1,i*TAU/6,i*2.7+.2,3);
 RING.forEach((n0,r)=>{const g=P.filter(p=>p.ring==r).sort((a,b)=>near0(a.phi)-near0(b.phi));let best=1e9,bo=0;for(let o=0;o<60;o++){let e=0;g.forEach((p,i)=>e+=near0(o/60*TAU/n0+i*TAU/n0-PI-p.phi)**2);if(e<best){best=e;bo=o/60*TAU/n0}}g.forEach((p,i)=>{p.to=p.phi+near0(bo+i*TAU/n0-PI-p.phi)+(((i*7+r*3)%5)-2)*.025})});return P})();
function petals(f){const C=cols(f),rb=K.big,un=1-sm(0,.8,f),TH=K.th/DEG*un,SW=K.sw/DEG*un,zr=6;
 return PET.map(p=>{const r=p.ring,op=sm(...RT[r],f),t=r/3,sd=((p.seed*37)%1+1)%1,ln0=PI*rb*p.R*p.ext,ln1=Q.len*[1,.98,.86,.66][r]*(1+.05*sin(p.seed*5)),el=mix(mix(Q.flat,Q.inn,Math.pow(t,.85)),-Q.drp,DR[r])/DEG+.05*sin(p.seed*9),z1=zr+r*1.5;
  return{...C,rank:mix(p.rank,10-r*3+(p.rank%1),op>.02?1:0),Rb:rb*p.R,ext:p.ext,len:mix(ln0,ln1,op),W:mix(p.W*rb,Q.wd*[1,.95,.82,.62][r],sm(.05,.75,op)),phi:mix(p.phi+TH,p.to,op),tw:.55+SW,full:p.rank>=4&&op<.02,op,a0:el-.12,a1:mix(mix(.32,.5,t),-.16-.012*Q.drp,DR[r]),ring:r,zk:sin(p.to),r0:mix(8,4,t),z0:mix(rb*(1-p.R)*(p.rank>=4?-1:1)*(p.rank>=4?0:1),z1,op),
   sh:mix(.62,.92,op),ex:mix(.6,.82,op),en:mix(.9,.965,op),cup:mix(.2,.55,t)*.9,wave:mix(p.rank>=4?.05:.06,Q.wob/100*.16,op),seed:p.seed,tuck:.035,ew:mix(1.05,.85,op),vw:mix(.95,.6,op),foot:mix(.36,.2,op),gl:.55*sm(.2,.8,f)}})}
// ---------- 花球：一根短茎顶着，四面伸出小梗，梗尖挂一颗米色种子 ----------
const GA=PI*(3-Math.sqrt(5));
const hs=(i,N,R,h)=>{const z=1-(i+.5)/N*1.86,r=Math.sqrt(1-z*z),p=i*GA+.4,k=R*(1+.05*sin(i*7.3));return[r*cos(p)*k,r*sin(p)*k,h+z*k]};
function head(cx,f){const u=sm(.45,.95,f);if(u<=.01)return;const h=mix(24,Q.stk,u),R=Q.hd*mix(.45,1,u),g=sm(.66,1,f),pr=Q.pr/10*g,pro=Bud.pro,rgbA=(c)=>`rgb(${c.map(v=>v|0)})`;
 const a=pro([0,0,mix(18,2,DR[3])]),b=pro([0,0,h-R*.5]);cx.lineCap='round';for(const[c,w]of[[[20,10,27],5.2],[[78,44,96],3.8]]){cx.strokeStyle=rgbA(c);cx.lineWidth=w;cx.beginPath();cx.moveTo(a[0],a[1]);cx.quadraticCurveTo(-1.4,(a[1]+b[1])/2,b[0],b[1]);cx.stroke()}cx.strokeStyle='rgba(200,170,218,.55)';cx.lineWidth=.7;cx.beginPath();cx.moveTo(a[0]-.9,a[1]);cx.quadraticCurveTo(-2.3,(a[1]+b[1])/2,b[0]-.9,b[1]);cx.stroke();
 const N=n1,L=[];for(let i=0;i<N;i++){const z=1-(i+.5)/N*1.86,r=Math.sqrt(1-z*z),p=i*GA+.4,d=[r*cos(p),r*sin(p),z],k=R*(1+.05*sin(i*7.3)),A=pro([d[0]*R*.5,d[1]*R*.5,h+d[2]*R*.5]),B0=pro([d[0]*k,d[1]*k,h+d[2]*k-.25*(1-z)]);L.push({A,B:B0,z:B0[2],i,dr:d})}
 const core=pro([0,0,h]);L.push({core,z:core[2]+R*.1});L.sort((p,q)=>p.z-q.z);const z0=core[2];
 for(const o of L){if(o.core){const G=cx.createRadialGradient(core[0]-R*.2,core[1]-R*.24,R*.05,core[0],core[1],R*.62);G.addColorStop(0,'rgb(112,66,138)');G.addColorStop(1,'rgb(30,14,40)');cx.fillStyle=G;cx.strokeStyle='rgb(20,10,27)';cx.lineWidth=.9;cx.beginPath();cx.arc(core[0],core[1],R*.6,0,TAU);cx.fill();cx.stroke();continue}
  const n0=Math.max(0,Math.min(1,.5+(o.z-z0)/R*.5)),s=pr*(1+.1*sin(o.i*3.1));cx.strokeStyle=rgbA(mx3([64,34,80],[176,130,200],n0));cx.lineWidth=.75;cx.beginPath();cx.moveTo(o.A[0],o.A[1]);cx.lineTo(o.B[0],o.B[1]);cx.stroke();
  if(0){cx.fillStyle=rgbA(mx3([168,146,108],[243,231,201],n0));cx.strokeStyle=rgbA(mx3([92,74,50],[154,128,86],n0));cx.lineWidth=.45;cx.beginPath();cx.arc(o.B[0],o.B[1],s,0,TAU);cx.fill();cx.stroke();cx.fillStyle=`rgba(255,255,250,${.35+.6*n0})`;cx.beginPath();cx.arc(o.B[0]-s*.34,o.B[1]-s*.38,s*.28,0,TAU);cx.fill()}else{cx.fillStyle='rgb(196,160,214)';cx.beginPath();cx.arc(o.B[0],o.B[1],.7,0,TAU);cx.fill()}}}

const BP={ball:7,leaf:25,ang:16,stalk:13,big:40,th:95,sw:60,dark:55,vein:70};
// 颜色：外面深紫，里面偏玫紫，脉和边是浅紫
function cols0(){const d=BP.dark/100,a=(x,y)=>x.map((v,i)=>mix(v,y[i],d));return{dk:a([40,20,54],[14,6,20]),lt:a([112,72,134],[64,36,80]),in0:a([64,32,76],[40,18,50]),in1:a([132,86,146],[96,56,110]),pale:[104,74,120],shd:[6,2,10],edge:a([134,100,152],[104,72,122]),vc:[200,170,218],vein:.15+.8*BP.vein/100}}
function budPetals(gg){const g=gg,cw=sm(.45,1,g),TH=BP.th/DEG*cw,SW=BP.sw/DEG*cw,G=ease(g),rb=mix(BP.ball,BP.big,Math.pow(G,.9)),st=BP.stalk*(1-sm(0,.4,g)),C=cols0(),P=[],ew=mix(.5,1.05,G),vw=mix(.28,.95,G);
 // 球：四层，里面的绕到顶，越外面越短，叶边斜着绕过来
 [[3,.90,1,1.35,.9],[4,.93,.97,1.2,2.1],[4,.96,.9,1.2,.35],[4,.985,.82,1.15,1.35]].forEach(([n0,f,ext,W,p0],l)=>{for(let i=0;i<n0;i++)P.push({...C,rank:l,Rb:rb*f,ext,W:W*rb,phi:p0+i/n0*2*PI+TH,tw:.55+SW,z0:st+rb*(1-f),wave:.06,seed:i*2.3+l*1.7,tuck:.035,ew,vw,foot:.3*G+.06})});
 // 两片小叶：先摊开，球长大时慢慢贴上去，成了最外面一层
 const c=sm(.08,.5,g),op=1-c,R1=rb*1.012,ln=mix(BP.leaf,R1*PI*.72,sm(.02,.46,g));for(const k of[0,1])P.push({...C,dk:C.dk.map((v,i)=>mix(v+[16,10,18][i],v,c)),in0:C.in0.map((v,i)=>mix(v+18,v,c)),rank:4+k,full:c>.98,Rb:ln/PI/.72,ext:.72,len:ln,W:mix(BP.leaf*.5,1.3*rb,c),phi:mix(k*PI+(k?-.12:.12),.9+k*PI,c)+TH,tw:.55*c+SW,op,a0:BP.ang/DEG-.2,a1:.45,z0:mix(st*.74,(R1-ln/PI/.72),c),sh:mix(1.35,.62,c),notch:.15*op,cup:.08,roll:.42,wave:.05*c,seed:k*3,tuck:.03,ew:mix(.7,1.05,G),vw:mix(.42,.95,G),foot:mix(.45,.36,c)});
 return{P,st,rb,cw,TH}}

const rnd=(a,b)=>a+Math.random()*(b-a);
let tt=0,ph=0,GG=0,FF=0,PU=0,SP=0;let t0=0,run=!matchMedia('(prefers-reduced-motion: reduce)').matches,Hc=20,ha=1,sink=0,wi=0,hits=0,tl=0,FA=[1,1,1,1],OP=[],msg='';
const S0=1,RW=34*.7*1.02;                                       // 开满后停一下；菜梗顶上多宽
const IN=3.2;                                                    // 菜梗变紫黑，芽冒出来
const OV=2.6;let W1=400;const preD=()=>Pre.dur()-OV,jump=p=>{Pre.Q.hold=Q.hold;Pre.Q.say=Q.say;Pre.start(W1);tt=p<4?-preD()+Pre.ph(p):[0,IN+Q.tg,IN+Q.tg+Q.tf][p-4];reset()};
function reset(){t0=0;n1=45+(Math.random()*86|0);DR=[0,0,0,0];FA=[1,1,1,1];ha=1;sink=wi=hits=tl=0;OP=petals(1);
 // 从花球底下往上掉，稍微打乱一点
 seeds=Array.from({length:n1},(_,i)=>({i,u:Math.max(0,Math.min(1,(n1-1-i)/(n1-1)+rnd(-.1,.1))),st:0,dk:0}))}
const off=()=>-sink*(Hc+22),topZ=r=>mix(1,4.5,Math.min(1,r/RW)**2)+off();
function tick(d){tt+=d;K.pur=0;PU=1;SP=ease((tt-1.6)/1.6);GG=cl((tt-IN)/Q.tg);FF=cl((tt-IN-Q.tg)/Q.tf);
 if(FF<1){ph=GG<1?0:1;K.pur=100*Math.max(0,PU);const R=Q.hd,u=sm(.45,.95,FF);for(const s of seeds)s.p=hs(s.i,n1,R*mix(.45,1,u),mix(24,Q.stk,u));msg=tt<0?Pre.msg():SP<1?'字散了，断口里冒出芽来':GG<.5?'两片小叶抱着球长大':GG<1?'菜梗拧着往上托，球跟着转':FF<.4?'菜梗往回松，外圈花瓣旋开':FF<.8?'一圈圈打开':'花球伸出来，挂满种子';return}
 K.pur=100;ph=2;Hc=K.lift*.7+6.3-2+K.up;t0+=d;const a=(t0-S0)/Q.tp,u=t0-S0-Q.tp-.3;for(let r=0;r<4;r++){DR[r]=ease((a-r*.12)/.34);FA[r]=1-cl((a-.36-r*.16)/.16)}
 if(a<1.05)OP=petals(1);ha=1-ease(u/(Q.td*.8));const h=Q.stk,R=Q.hd,pr=Q.pr/10;let n0=0;
 for(const s of seeds){if(s.dk>0)s.dk=Math.min(1,s.dk+d*7);
  if(!s.st){s.p=hs(s.i,n1,R,h);if(u>=.12+s.u*Q.td*.92){s.st=1;s.w=[s.p[0]*rnd(0,.5),s.p[1]*rnd(0,.5),0]}else{n0++;continue}}
  if(s.st==1){n0++;s.w[2]-=420*d;for(let k=0;k<3;k++)s.p[k]+=s.w[k]*d;const r=Math.hypot(s.p[0],s.p[1]);
   if(s.w[2]<0&&r<RW&&s.p[2]<topZ(r)+pr){s.p[2]=topZ(r)+pr;if(!s.dk){s.dk=.001;hits++}const g=r>2?Math.atan2(s.p[1],s.p[0])+rnd(-.7,.7):rnd(0,TAU),v=rnd(26,74)*Q.pop/100;s.w=[cos(g)*v,sin(g)*v*.6,Math.min(150,-s.w[2]*rnd(.34,.56))+rnd(8,26)]}
   if(r>RW+pr*.6&&s.p[2]<topZ(RW)+6){s.st=3;s.back=s.p[1]<0;const q=Bud.pro(s.p);s.x=q[0];s.y=q[1];s.vx=s.w[0]+(s.p[0]<0?-1:1)*rnd(4,16);s.vy=-s.w[2];s.rl=rnd(.8,1.6)}}
  else if(s.st==3){s.vy+=420*d;s.x+=s.vx*d;s.y+=s.vy*d;const G=Hc-pr;if(s.y>=G){s.y=G;if(s.vy>34){s.vy*=-Q.bou/100;s.vx*=.82}else{s.vy=0;s.vx*=Math.exp(-d*s.rl*90/Math.max(8,Q.far));if(Math.abs(s.vx)<1.2)s.st=4}}}}
 wi+=(hits/n1-wi)*Math.min(1,d*6);if(hits>=n1&&!n0){tl+=d;wi=Math.min(1,wi+d*.4)}sink=.1*wi*(1-ease((tl-.8)/2.8))+ease((tl-.8)/2.8);
 msg=t0<S0?`开满了，这朵有 ${n1} 颗种子`:a<1?'花瓣张开，一圈圈散掉，种子还挂着':hits<n1?`花杆淡了，种子砸在菜梗上，已经 ${hits} 颗`:sink<1?(tl<.8?'紫色全褪了，菜梗枯黄':'菜梗沉回地下'):seeds.some(s=>s.st<4)?'种子还在滚':'种子落定。等 90 秒，只有一颗会发芽'}
const cm3=(a,b,u)=>`rgb(${mx3(a,b,u).map(v=>v|0)})`;
function pearl(cx,x,y,s,k=0,n0=1){cx.fillStyle=cm3(mx3([168,146,108],[243,231,201],n0),[24,13,30],k);cx.strokeStyle=cm3(mx3([92,74,50],[154,128,86],n0),[6,3,9],k);cx.lineWidth=.45;cx.beginPath();cx.arc(x,y,s,0,TAU);cx.fill();cx.stroke();cx.fillStyle=k>.5?`rgba(176,150,192,${.8*n0})`:`rgba(255,255,250,${.35+.6*n0})`;cx.beginPath();cx.arc(x-s*.34,y-s*.38,s*.28,0,TAU);cx.fill()}
function render(){const el=q('rst').getBoundingClientRect(),d=devicePixelRatio||1,z=ZZ,w=el.width/z,h=el.height/z,g=h,k=.7,H0=K.lift*k+9*k-2,BB=GG<1?budPetals(GG):null,cw=BB?BB.cw:1,H=H0+K.up*cw,pr=Q.pr/10;Hc=H;for(const v of['rsv','rsw'])q(v).setAttribute('viewBox',`${F(-w/2)} 0 ${F(w)} ${F(h)}`);SK=1-ease(cw*1.25);W1=w;const pt=tt+preD(),cg=q('rcw'),pr0=pt<Pre.dur()?Pre.svg(pt,{g,el:cg,top:K.lift*k,rim:9*k-3.4,w}):{h:'',lift:1,sh:0},LF=pr0?pr0.lift:0;if(pr0)cg.innerHTML=pr0.h;const PP=pt<Pre.dur()&&pt<Pre.TL().in?(pr0?pr0.pur:0):1,pu0=K.pur,by=mix(-24,K.lift+14,PP),st=v=>{K.pur=v;const o=stump(K.lift,cw>=.1);K.pur=pu0;return o},ST=PP<=0?st(0):PP>=1?st(pu0):st(0)+`<linearGradient id="pg" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${F(by-7)}" y2="${F(by+5)}"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="pm" maskUnits="userSpaceOnUse" x="-200" y="-60" width="400" height="200"><rect x="-200" y="-60" width="400" height="200" fill="url(#pg)"/></mask><g mask="url(#pm)">${st(100)}</g>`;const tc=q('rtw'),tW=Math.round(el.width*d),tH=Math.round(el.height*d);if(tc.width!=tW||tc.height!=tH){tc.width=tW;tc.height=tH}const tx1=tc.getContext('2d');tx1.setTransform(1,0,0,1,0,0);tx1.clearRect(0,0,tW,tH);if(pr0&&pr0.text){tx1.setTransform(z*d,0,0,z*d,w/2*z*d,0);pr0.text(tx1)}q('rcr').innerHTML=`<clipPath id="cg"><rect x="-300" y="-300" width="600" height="${F(g+300)}"/></clipPath><g clip-path="url(#cg)"><g opacity="${F((LF>.01?1:0)*(1-ease((tl-.8)/2.8)))}" transform="translate(${F(pr0?pr0.sh:0)} ${F(g-K.lift*k*LF+(1-LF)*9)}) scale(${k})"><clipPath id="ck"><rect x="-200" y="-60" width="400" height="${K.lift+60}"/></clipPath><g clip-path="url(#ck)">${ST}</g></g></g>`;
 const cv=q('rpl'),W0=Math.round(el.width*d),H1=Math.round(el.height*d),M=[z*d,0,0,z*d,w/2*z*d,(g-H)*z*d],main=cv.getContext('2d');if(cv.width!=W0||cv.height!=H1){cv.width=W0;cv.height=H1}main.setTransform(1,0,0,1,0,0);main.clearRect(0,0,W0,H1);
 const cz=(n,fn)=>{const c=render[n]||(render[n]=document.createElement('canvas'));if(c.width!=W0||c.height!=H1){c.width=W0;c.height=H1}const y=c.getContext('2d');y.setTransform(1,0,0,1,0,0);y.clearRect(0,0,W0,H1);fn(y);return c},put=(cx,c,a)=>{cx.save();cx.setTransform(1,0,0,1,0,0);cx.globalAlpha=a;cx.drawImage(c,0,0);cx.restore()};
 const SO={H,w:34*K.wid/100*k,rb:K.big,c:1,th:K.th/DEG*(1-sm(0,.8,FF)),vc:[164,128,184],cup:K.cup,H0,g0:K.lift,mk:MK,wi},core=Bud.pro([0,0,Q.stk])[2],hang=(cx,fr)=>{const gr=FF<1?sm(.66,1,FF):1;if(gr<.08)return;const L=seeds.filter(s=>!s.st).map(s=>{const p=Bud.pro(s.p);return{p,n0:cl(.5+(p[2]-core)/Q.hd*.5),s}}).filter(o=>(o.p[2]>core)==fr).sort((a,b)=>a.p[2]-b.p[2]);for(const o of L)pearl(cx,o.p[0],o.p[1],pr*gr*(1+.1*sin(o.s.i*3.1)),0,o.n0)};
 const flower=cx=>{hang(cx,false);if(ha>.004){if(ha<1)put(cx,cz('h',y=>{y.setTransform(...M);head(y,1)}),ha);else head(cx,FF)}hang(cx,true);for(const s of seeds)if(s.st==1){const p=Bud.pro(s.p);pearl(cx,p[0],p[1],pr,s.dk)}};
 const scene=(cx,min)=>{cx.setTransform(...M);for(const s of seeds)if(s.st==3&&s.back)pearl(cx,s.x,s.y,pr,s.dk);if(sink<1){cx.save();cx.beginPath();cx.rect(-900,-900,1800,900+H);cx.clip();cx.save();cx.translate(0,-off());Bud.stem(cx,SO,0);Bud.stem(cx,SO,1);cx.restore();const P=OP.filter(p=>FA[p.ring]>0&&FA[p.ring]>=min);if(P.length)Bud.draw(cx,P,()=>flower(cx));else flower(cx);cx.restore()}for(const s of seeds)if(s.st==3&&!s.back||s.st==4)pearl(cx,s.x,s.y,pr,s.dk)};
 if(BB){ // 芽和菜球
  main.setTransform(...M);main.save();main.beginPath();main.rect(-900,-900,1800,900+H);main.clip();const so={...SO,H,rb:BB.rb,c:cw,th:BB.TH},al=Math.min(1,cw/.1),lay=n=>al>=1?Bud.stem(main,so,n):put(main,cz('b',y=>{y.setTransform(...M);Bud.stem(y,so,n)}),al);if(cw>0)lay(0);
  if(SP>0){main.save();if(SP<1){const b=ease(SP);main.beginPath();main.rect(-60,-90,120,92);main.clip();main.translate(0,(1-b)*4);main.scale(mix(.25,1,b),mix(.12,1,b))}
   if(BB.st>.6){const C=cols0(),m=C.dk.map((v,i)=>mix(v,C.lt[i],.55)|0);for(const[c,wd]of[[`rgb(${C.edge.map(v=>v|0)})`,5.2],[`rgb(${m})`,3.9]]){main.strokeStyle=c;main.lineWidth=wd;main.lineCap='round';main.beginPath();main.moveTo(.6,.5);main.quadraticCurveTo(-1.6,-BB.st*.5,0,-BB.st*.97);main.stroke()}}
   Bud.draw(main,BB.P);main.restore()}
  if(cw>0){Bud.stem(main,so,2);lay(1)}main.restore();return}
 if(FF<1){OP=petals(FF);const under=sm(...RT[0],FF)>.1;main.setTransform(...M);main.save();main.beginPath();main.rect(-900,-900,1800,900+H);main.clip();Bud.stem(main,SO,0);if(under)Bud.stem(main,SO,1);Bud.draw(main,FF>0?OP:OP.filter(p=>p.rank>=0),()=>flower(main));if(!under){Bud.stem(main,SO,2);Bud.stem(main,SO,1)}main.restore();return}
 // 有一圈正在变淡：先画没有它的，再把有它的按浓淡盖上去
 const a=FA.find(v=>v>0&&v<1);scene(main,a?1:0);if(a)put(main,cz('c',y=>scene(y,0)),a);
 }

Bud.res(16,11);let on=false;const f2=v=>+v.toFixed(2),clear=()=>{for(const i of['rcr','rcw'])if(q(i))q(i).innerHTML='';for(const i of['rpl','rtw']){const c=q(i);if(c)c.width=c.width}};
return{get on(){return on},get tt(){return tt},get msg(){return msg},Q,Pre,seeds:()=>seeds,begin(w,t){W1=w;Pre.Q.txt=t;Pre.Q.hold=Q.hold;Pre.Q.say=Q.say;Pre.start(w);tt=-preD();reset();on=true},step:tick,render(z){ZZ=z;render()},done:()=>sink>=1&&seeds.every(s=>s.st>=4),end(){on=false;clear()},left:()=>tt>=0,
dump(){const o={tt:+tt.toFixed(3),n1};if(FF>=1)Object.assign(o,{t0:f2(t0),DR:DR.map(f2),FA:FA.map(f2),ha:f2(ha),sink:+sink.toFixed(4),wi:f2(wi),hits,tl:f2(tl),s:seeds.map(s=>[s.i,s.st,f2(s.dk),s.back?1:0,...(s.p||[0,0,0]).map(f2),f2(s.x||0),f2(s.y||0),f2(s.vx||0),f2(s.vy||0),f2(s.rl||1),f2(s.u)])});return o},
load(o){tt=o.tt;if(n1!==o.n1||!o.s&&seeds.length!==o.n1){n1=o.n1;seeds=Array.from({length:n1},(_,i)=>({i,u:Math.random(),st:0,dk:0}))}if(!o.s){t0=0;tick(0);return}({t0,DR,FA,ha,sink,wi,hits,tl}=o);PU=SP=GG=FF=1;ph=2;K.pur=100;Hc=K.lift*.7+6.3-2+K.up;seeds=o.s.map(a=>({i:a[0],st:a[1],dk:a[2],back:!!a[3],p:[a[4],a[5],a[6]],x:a[7],y:a[8],vx:a[9],vy:a[10],rl:a[11],u:a[12],w:[0,0,0]}));OP=petals(1)}}})();
;window.crowDraw=(el,s)=>{const c=el.c1||(el.c1=make(el)),v=s.V;V.ab=v?v[0]:160;V.af=v?v[1]:220;V.dn=v?v[2]:58;V.still=v?!!v[3]:false;
['w','t'].forEach((k,i)=>{const p=PIN[k],a=s.pn&&s.pn[i];if(a)[p.p,p.lo,p.wb,p.ed,p.pop,p.slv,p.gl]=a;else p.p=1});if(s.pn)PIN.geo.t.i=s.pn[2];const d=s.dp;DROP.w=d?d[0]:[];DROP.gw=d?d[1]:0;DROP.t=d?d[2]:[];DROP.gt=d?d[3]:0;draw(c,s)};
;// 蜜蜂和蜂巢的画法。单位：50 = 1 厘米
const Bee=(()=>{const {sin,cos,PI,abs,min,max,floor,hypot,sqrt}=Math,f=v=>+v.toFixed(2),mix=(a,b,t)=>a+(b-a)*t,cl=v=>max(0,min(1,v));
let uid=0;
// 两种画风：0 写实一点，1 圆一点
const ST=[{ab:'#D8973A',bd:'#3B2718',hair:'#EBCB8E',th:'#A97C47',thd:'#7A5630',hd:'#6A4A31',ln:'#6B4A30',lg:'#8A6240',lw:.7,k:1},{ab:'#F2B632',bd:'#3A2A1C',hair:'#F9DE93',th:'#E0A23C',thd:'#A9752A',hd:'#6A4A31',ln:'#70492A',lg:'#8A6034',lw:.95,k:1.18}];
const wing=(x,y,a,l,w,o=.62)=>`<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a)})"><path d="M0 0C${f(l*.25)} ${f(-w)} ${f(l*.8)} ${f(-w*1.05)} ${f(l)} ${f(-w*.28)}C${f(l*1.02)} ${f(w*.35)} ${f(l*.5)} ${f(w*.42)} 0 0Z" fill="#DCEBF3" fill-opacity="${o}" stroke="#8FA6B4" stroke-width=".45" stroke-linejoin="round"/><path d="M0 0Q${f(l*.5)} ${f(-w*.55)} ${f(l*.93)} ${f(-w*.32)}M${f(l*.36)} ${f(-w*.36)}L${f(l*.62)} ${f(w*.12)}M${f(l*.55)} ${f(-w*.44)}L${f(l*.8)} ${f(-w*.02)}" fill="none" stroke="#8FA6B4" stroke-width=".32" opacity=".8"/></g>`;
const leg=(p,w,c)=>`<path d="M${p.map(q=>f(q[0])+' '+f(q[1])).join('L')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const hs=i=>{const v=sin(i*127.1+11.7)*43758.5453;return v-floor(v)};
// 绒毛：一圈短毛边，里面顺着往后倒的细毛
const fuzz=(x,y,r,s)=>{let d='',e='';const N=46;for(let i=0;i<=N*2;i++){const a=i*PI/N,q=r+(i%2?1.05+.5*hs(i):.1);d+=(i?'L':'M')+f(x+cos(a)*q)+' '+f(y+sin(a)*q)}for(let i=0;i<26;i++){const a=hs(i)*2*PI,q=sqrt(hs(i+40))*r*.86,px=x+cos(a)*q,py=y+sin(a)*q;if(sin(a)*q>r*.5)continue;e+=`M${f(px)} ${f(py)}l${f(-1.25-.5*hs(i+9))} ${f(-.25+.7*(hs(i+20)-.5))}`}return`<path d="${d}Z" fill="${s.th}" stroke="${s.thd}" stroke-width=".35" stroke-linejoin="round"/><path d="${e}" stroke="${s.hair}" stroke-width=".5" stroke-linecap="round" opacity=".75"/>`};
// 肚子：从根部 (0,0) 往 -x 长；带环纹
const abdomen=(s,L,W)=>{const id='ab'+(++uid),d=`M1.2 ${f(-W*.72)}C${f(-L*.3)} ${f(-W*1.12)} ${f(-L*.78)} ${f(-W*.95)} ${f(-L)} ${f(W*.12)}C${f(-L*.8)} ${f(W*.98)} ${f(-L*.3)} ${f(W*1.1)} 1.2 ${f(W*.72)}Z`;let o=`<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${s.ab}"/><g clip-path="url(#${id})">`;[.2,.43,.65,.86].forEach((u,i)=>{const x=-L*u,w=L*(i==3?.3:.115);o+=`<path d="M${f(x)} ${f(-W*1.3)}Q${f(x-L*.09)} 0 ${f(x)} ${f(W*1.3)}h${f(-w)}Q${f(x-w-L*.09)} 0 ${f(x-w)} ${f(-W*1.3)}Z" fill="${s.bd}"/><path d="M${f(x+.35)} ${f(-W*1.3)}Q${f(x-L*.09+.35)} 0 ${f(x+.35)} ${f(W*1.3)}" fill="none" stroke="${s.hair}" stroke-width=".7" opacity=".85"/>`});return o+`<path d="M0 ${f(-W*.62)}Q${f(-L*.5)} ${f(-W*.98)} ${f(-L*.9)} ${f(-W*.1)}" fill="none" stroke="#fff" stroke-width="1.1" opacity=".28"/></g><path d="${d}" fill="none" stroke="${s.ln}" stroke-width="${s.lw}" stroke-linejoin="round"/>`};
// 侧面。pose: sit 停着、fly 飞、dive 冲过来
function side(st,pose,wa=0){const s=ST[st],r=st,k=s.k,fl=pose!='sit',L=r?11.5:13.5,W=r?6.1:5,drop=pose=='sit'?6:pose=='dive'?-10:20;let o='';
 const hx=r?9.6:9.2,hy=r?-.2:.6;
 if(fl){o+=wing(1.2,-4.6,-118-wa,13.5,4.6,.38)+wing(-.4,-4.2,-150-wa*.8,9.6,3.8,.34)}else o+=wing(.6,-4.2,-172,15,3.6,.45);
 const G=8.6;if(pose=='sit')o+=leg([[4.6,3],[7,5.6],[7.8,G]],.95,s.lg)+leg([[2,3.6],[1.6,6.4],[2.8,G]],.95,s.lg)+leg([[-.6,3.4],[-4.4,5.6],[-5.6,G]],1.25,s.lg);
 else if(pose=='fly')o+=leg([[4.6,3],[6.8,5.4],[5.4,7.4]],.95,s.lg)+leg([[2,3.6],[2.6,6.8],[.8,8.8]],.95,s.lg)+leg([[-.4,3.4],[-1.4,7.4],[-3.6,10]],1.25,s.lg);
 else o+=leg([[4.6,3],[8,5],[10.4,4.6]],.95,s.lg)+leg([[2,3.6],[3.4,6.4],[1,7.6]],.95,s.lg)+leg([[-.4,3.4],[-3,5.6],[-6.4,5.4]],1.25,s.lg);
 o+=`<g transform="translate(-1.6 .4) rotate(${-drop})">${pose=='dive'?`<path d="M${f(-L)} .8l-2.8 .5" stroke="${s.ln}" stroke-width=".8" stroke-linecap="round"/>`:''}${abdomen(s,L,W)}</g>`;
 const tr=r?5.9:5.1;o+=fuzz(2.4,-.9,tr,s)+`<path d="M${f(2.4-tr*.8)} ${f(-.9+tr*.55)}A${tr} ${tr} 0 0 0 ${f(2.4+tr*.75)} ${f(-.9+tr*.6)}" fill="none" stroke="${s.thd}" stroke-width="1.3" opacity=".5"/>`;
 const hr=r?[4.7,4.7]:[3.5,4.2];o+=`<path d="M${f(hx+1.6)} ${f(hy-hr[1]*.8)}L${f(hx+3.6)} ${f(hy-hr[1]-2.6)}L${f(hx+7)} ${f(hy-hr[1]-1.4)}M${f(hx+.5)} ${f(hy-hr[1]*.85)}L${f(hx+1.4)} ${f(hy-hr[1]-3.4)}L${f(hx+4.6)} ${f(hy-hr[1]-3.8)}" fill="none" stroke="${s.ln}" stroke-width=".75" stroke-linecap="round" stroke-linejoin="round"/>`;
 o+=`<ellipse cx="${hx}" cy="${hy}" rx="${hr[0]}" ry="${hr[1]}" fill="${r?s.ab:s.hd}" stroke="${s.ln}" stroke-width="${s.lw*.8}"/>`+(r?`<ellipse cx="${hx+1.2}" cy="${hy-.5}" rx="1.75" ry="2.3" fill="#241812"/><circle cx="${hx+1.8}" cy="${hy-1.4}" r=".75" fill="#fff"/><path d="M${hx+1.8} ${hy+2.8}q1 .5 1.7 -.4" fill="none" stroke="${s.ln}" stroke-width=".55" stroke-linecap="round"/>`:`<ellipse cx="${hx+.3}" cy="${hy-.7}" rx="1.9" ry="2.9" fill="#1C120C"/><ellipse cx="${hx+.7}" cy="${hy-1.9}" rx=".6" ry=".85" fill="#C9B79E" opacity=".9"/><path d="M${hx+2.2} ${hy+3.1}l.9 1.7" stroke="${s.ln}" stroke-width=".9" stroke-linecap="round"/>`);
 o+=fl?wing(2.4,-4.9,-98-wa,16,5.2)+wing(.8,-4.6,-132-wa*.8,11,4.2,.5):wing(2.2,-4.8,-166,16.5,4.1)+wing(1,-4.2,-178,11,3,.5);
 return`<g transform="rotate(${pose=='dive'?16:pose=='fly'?-6:0}) scale(${k})">${o}</g>`}
// 从背上看：趴在巢上爬
function back(st){const s=ST[st],r=st,L=r?11:13,W=r?5.8:4.8;let o='';for(const d of[-1,1])o+=leg([[3.5,d*3],[6.6,d*5.6],[9.2,d*6.4]],.9,s.lg)+leg([[1.5,d*3.6],[1.2,d*7],[2.6,d*9]],.9,s.lg)+leg([[-.5,d*3.2],[-3.6,d*6.6],[-6.6,d*8.2]],1.15,s.lg);
 o+=`<g transform="translate(-2 0)">${abdomen(s,L,W)}</g>`+fuzz(2.2,0,r?5.2:4.6,s);
 o+=`<path d="M9.6 -1.2L12 -2.6L14.4 -1.8M9.6 1.2L12 2.6L14.4 1.8" fill="none" stroke="${s.ln}" stroke-width=".7" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="8.2" cy="0" rx="${r?3:2.4}" ry="${r?4.3:3.7}" fill="${r?s.ab:s.hd}" stroke="${s.ln}" stroke-width="${s.lw*.8}"/><ellipse cx="8.4" cy="-2.7" rx="1.3" ry="1.5" fill="#1C120C"/><ellipse cx="8.4" cy="2.7" rx="1.3" ry="1.5" fill="#1C120C"/>`;
 return`<g transform="scale(${s.k})">${o}${wing(.6,-2.4,188,14.5,3.8,.5)}<g transform="scale(1 -1)">${wing(.6,-2.4,188,14.5,3.8,.5)}</g></g>`}
// ───── 蜂巢：一片半圆的蜡，一格一格加出来。每格记着“长到多大时才有它”
const R=2.75;
const h2=(i,j)=>{const v=sin(i*12.9898+j*78.233+(i*j)*.731)*43758.5453;return v-floor(v)};
const dX=R*sqrt(3),dY=R*1.5,rad=(x,y)=>Math.pow(Math.pow(abs(x)/50,2.15)+Math.pow(y/76,2.15),1/2.15);
const CELLS=(()=>{const o=[];for(let j=0;j<22;j++)for(let i=-14;i<=14;i++){const x=(i+(j%2)*.5)*dX,y=R*.55+j*dY,z=h2(i,j);o.push({x,y,v:rad(x-2.5*sin(y*.045),y)+.035*(z-.5),z,z2:h2(j+40,i-9),j})}return o.filter(c=>c.v<=1)})();
const tidy=L=>{for(let k=0;k<2;k++)L=L.filter(c=>c.j==0||L.filter(q=>q!==c&&hypot(q.x-c.x,q.y-c.y)<dX*1.1).length>2);return L};
const hex=(x,y,r)=>{let d='';for(let i=0;i<6;i++){const a=PI/6+i*PI/3;d+=(i?'L':'M')+f(x+cos(a)*r)+' '+f(y+sin(a)*r)}return d+'Z'};
const hx3=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(mix(parseInt(a.substr(i,2),16),parseInt(b.substr(i,2),16),t)).toString(16).padStart(2,'0')).join('');
// size 0..1；h 缺花程度 0..1；dead 0..1 废弃以后干掉的程度
function cells(size,h=0){const m=mix(.27,1,size);if(m<.04)return[];return tidy(CELLS.filter(c=>c.v<=m)).map(c=>{const u=c.v/m,d=hypot(c.x/(50*m),(c.y/76-.5*m)/(.72*m))+.05*(c.z-.5);let k=u>.87?'new':d<.36&&size>.25?'brood':c.y/76<(.24+.05*sin(c.x*.16))*m?'cap':'honey';if(k=='brood'&&c.z2<.16)k='empty';if(k=='honey'&&c.z2<.12)k='empty';if(h>0&&(k=='cap'||k=='honey')&&c.z*.55+u*.45<h*1.05)k='empty';if(h>.5&&k=='brood'&&c.z2<(h-.4)*1.3)k='empty';return{...c,k,k0:k}})}
// 风干：蜜一格格干掉，零星剩几格
const dry=(c,dead)=>c.eat?'empty':dead<=0?c.k0:c.z<.075?'rest':dead>c.z2*.9+.05?'empty':c.k0;
const FILL={cap:'#EDC878',honey:'#E39A1F',brood:'#B98147',new:'#F4DFA6',empty:'#8C5A28',rest:'#C98A25'};
function draw(L,h=0,dead=0){const pale=cl(h*.55),dull=c=>hx3(hx3(c,'#C9B892',pale),'#8B7A66',dead*.72),wax=dull('#D59B3D'),edge=hx3(hx3('#6E4517','#7A6243',pale),'#4B4037',dead),by={};for(const c of L)(by[c.k]=by[c.k]||[]).push(c);let o=`<path d="${L.map(c=>hex(c.x,c.y,R*1.02)).join('')}" fill="${edge}" stroke="${edge}" stroke-width="2.4" stroke-linejoin="round"/><path d="${L.map(c=>hex(c.x,c.y,R*1.02)).join('')}" fill="${wax}" stroke="${wax}" stroke-width=".8" stroke-linejoin="round"/>`;
 for(const k in by){const c=dull(FILL[k]);o+=`<path d="${by[k].map(c=>hex(c.x,c.y,R*(k=='cap'||k=='brood'?.86:.78))).join('')}" fill="${k=='empty'&&dead?'#54463A':c}"/>`;if(k=='honey'||k=='rest')o+=`<path d="${by[k].map(c=>`M${f(c.x-R*.42)} ${f(c.y-R*.12)}q${f(R*.12)} ${f(-R*.34)} ${f(R*.46)} ${f(-R*.36)}`).join('')}" fill="none" stroke="#FFF0BE" stroke-width=".6" stroke-linecap="round" opacity=".85"/>`;if(k=='empty')o+=`<path d="${by[k].map(c=>`M${f(c.x-R*.6)} ${f(c.y-R*.3)}L${f(c.x)} ${f(c.y-R*.66)}L${f(c.x+R*.6)} ${f(c.y-R*.3)}`).join('')}" fill="none" stroke="${dead?'#33291F':'#5E3A17'}" stroke-width=".6" opacity=".75"/>`;if(k=='cap'||k=='brood')o+=`<path d="${by[k].map(c=>`M${f(c.x-R*.3)} ${f(c.y-R*.34)}h${f(R*.5)}`).join('')}" stroke="#fff" stroke-width=".5" opacity="${k=='cap'?.55:.25}" stroke-linecap="round"/>`}
 return o}
const root=(L,h,dead)=>{const T=L.filter(c=>c.j==0);if(!T.length)return'';const c=hx3(hx3('#A86E27','#A08559',h*.55),'#6B5C4D',dead*.8),e=hx3('#5E3B14','#4B4037',dead);let o='',a=0;for(let i=1;i<=T.length;i++)if(i==T.length||T[i].x-T[i-1].x>dX*1.5){const x0=T[a].x-R-2,x1=T[i-1].x+R+2,m=(x0+x1)/2;o+=`<path d="M${f(x0)} 0Q${f(mix(x0,m,.35))} 3.2 ${f(m)} 3.4Q${f(mix(x1,m,.35))} 3.2 ${f(x1)} 0Z" fill="${c}" stroke="${e}" stroke-width=".9"/>`;a=i}return o};
const nest=(size,h=0)=>{const L=cells(size,h);return root(L,h,0)+draw(L,h,0)};
// 已经在风干的：格子是现成的一份，加上裂缝。cr 是一串线段
const comb=(L,h,dead,cr,w=1.25)=>root(L,h,dead)+draw(L.map(c=>({...c,k:dry(c,dead)})),h,dead)+(cr?`<path d="${cr}" fill="none" stroke="#0E0803" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity=".92"/>`:'');
const bit=(L,h,dead)=>draw(L.map(c=>({...c,k:dry(c,dead)})),h,dead);
const defs=()=>[['sit',side(0,'sit')],['back',back(0)],['f0',side(0,'fly',-14)],['f1',side(0,'fly',62)],['d0',side(0,'dive',-14)],['d1',side(0,'dive',62)]].map(([k,g])=>`<g id="bee_${k}">${g}</g>`).join('');
return{defs,side,back,nest,comb,bit,cells,draw,R}})();
;
// 每块屏幕的画面：只负责画
(()=>{const io=window.deskIO,$=i=>document.getElementById(i),q=()=>devicePixelRatio||1;let Z=1,O={x:0,y:0,w:0,h:0},dirty=true,V={pl:[],sd:[],bt:[]},rid=0,rt=0,rv=null,shown={};
const cv=$('cv'),x0=cv.getContext('2d'),cf=$('cf'),xf=cf.getContext('2d'),C=new Map();let x=x0,cfOn=0;
function fit(){const w=VW.w,h=VW.h;cv.width=w*q();cv.height=h*q();cf.width=cf.height=1;cfOn=0;for(const v of['s0','s1','s2'])$(v).firstElementChild.setAttribute('transform',`scale(${Z}) translate(${-O.x} ${-O.y})`);$('un').setAttribute('transform','');dirty=true}
addEventListener('resize',fit);
function shape(l,k){if(l){for(const[c,w]of[['rgba(110,122,116,.6)',1.9],['rgba(255,255,255,.95)',.9]]){x.strokeStyle=c;x.lineWidth=w;x.beginPath();x.moveTo(0,0);x.lineTo(0,-7);for(let i=-4;i<=4;i++){x.moveTo(0,-7);x.lineTo(Math.sin(i*.3)*8,-7-Math.cos(i*.3)*7)}x.stroke()}x.fillStyle='#a98f63';x.strokeStyle='#6b5632';x.lineWidth=.5;x.beginPath();x.ellipse(0,2,1.6,4,0,0,7);x.fill();x.stroke()}
 else if(k){x.fillStyle='#180d1e';x.strokeStyle='#8c7a99';x.lineWidth=.45;x.beginPath();x.arc(0,0,2.1,0,7);x.fill();x.stroke();x.fillStyle='rgba(176,150,192,.8)';x.beginPath();x.arc(-.7,-.8,.6,0,7);x.fill()}
 else{x.fillStyle='#8a4f2a';x.strokeStyle='#4f2c14';x.lineWidth=.7;x.beginPath();x.arc(0,0,2.6,0,7);x.fill();x.stroke()}}
function sprite(p,k,pt){const P=100,o=pt?{...p.o,part:pt}:p.o,id=pt==2?p.id+'f':p.id,tall=P*(o.b?o.boltH+.5:1.5),wide=o.tilt||o.lay||o.brk||o.bx,w=wide?2*Math.max(tall,P*1.6)*1.15:P*4,up=tall+(o.wall?P*.3:0),dn=o.clod?P*.4:o.wall&&!p.cn?P*(o.lay?2.4:.7):o.cut?4:0,key=JSON.stringify(o)+k;
 let e=C.get(id);if(!e){e={sn:p.sn};C.set(id,e);if(p.from){const f=C.get(p.from);if(f&&f.c)e.pv={c:f.c,x:f.x,y:f.y,w:f.w,up:f.up,h:f.h,t:performance.now()}}}
 if(e.sn!==p.sn){e.sn=p.sn;if(e.c)e.pv={c:e.c,x:e.x,y:e.y,w:e.w,up:e.up,h:e.h,t:performance.now()};e.c=null}
 const nw=performance.now();if(e.key!==key&&e.c&&o.mouth&&e.part===pt&&nw-e.at<30){dirty=true}else if(e.key!==key||!e.c){e.key=key;e.at=nw;e.part=pt;const c=e.c||(e.c=document.createElement('canvas')),g=c.getContext('2d');c.width=w*k;c.height=(up+dn)*k;g.scale(k,k);g.translate(w/2,up);if(o.wall){g.beginPath();g.rect(o.wall>0?0:-w,-up,w,up+dn);g.clip()}Cabbage.drawPlant(g,o)}
 e.x=p.x;e.y=p.y;e.w=w;e.up=up;e.h=up+dn;e.used=1;const f=e.pv?Math.min(1,(performance.now()-e.pv.t)/600):1;
 x.save();x.translate(p.x+p.ox,p.y+p.oy);x.rotate(p.rt);x.scale(p.sx,p.sy);x.globalAlpha=p.al*(1-(1-f)*(1-f));x.drawImage(e.c,-w/2,-up,w,up+dn);x.restore();
 if(e.pv){const v=e.pv;x.save();x.globalAlpha=1-f;x.drawImage(v.c,v.x+(p.fr?p.x-(v.x0??=p.x):0)-v.w/2,v.y+(p.fr?p.y-(v.y0??=p.y):0)-v.up,v.w,v.h);x.restore();if(f>=1)e.pv=null;else dirty=true}}
function paint(){dirty=false;const k=q()*Z;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,cv.width,cv.height);x.setTransform(k,0,0,k,-O.x*k,-O.y*k);
 for(const e of C.values())e.used=0;const fr=V.pl.filter(p=>p.o.bk);const one=(p,pt)=>{x.save();x.beginPath();x.rect(-1e5,-1e5,2e5,1e5+(p.fr?1e5:p.gy));x.clip();sprite(p,k,pt);x.restore()};for(const p of V.pl)one(p,p.o.bk?1:0);
 if(fr.length||cfOn){if(cf.width!==cv.width){cf.width=cv.width;cf.height=cv.height}x=xf;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,cf.width,cf.height);x.setTransform(k,0,0,k,-O.x*k,-O.y*k);for(const p of fr)one(p,2);x=x0;cfOn=fr.length;if(!cfOn)cf.width=cf.height=1}for(const[i,e]of C)if(!e.used)C.delete(i);
 x.setTransform(k,0,0,k,0,0);for(const s of V.sd){x.save();x.translate(s[0],s[1]);x.globalAlpha=s[5];const l=s[2]&1,d=s[2]&2;if(s[2]&4){if(d)x.translate(0,-2);else{x.rotate(s[3]?s[3]*Math.PI/2*.8:l?1.1*s[4]:0);x.translate(0,-3)}}else x.rotate(s[4]);if(s[6]<1)x.scale(s[6],s[6]);if(s[7])x.scale(1+.35*s[7],1-.4*s[7]);shape(l,d);x.restore()}
 for(const b of V.bt){x.save();x.globalAlpha=b[3];x.translate(b[1],b[2]);if(!b[0]){x.fillStyle='#7d5638';x.beginPath();x.arc(0,0,1.8,0,7);x.fill()}else{x.rotate(b[4]);if(b[0]==1)for(const[c,w]of[['#7a5c30',2],['#d9bf85',1.1]]){x.strokeStyle=c;x.lineWidth=w;x.beginPath();x.moveTo(-b[5]/2,0);x.lineTo(b[5]/2,0);x.stroke()}else{x.fillStyle='#fad628';x.strokeStyle='#c4920e';x.lineWidth=.5;x.beginPath();x.ellipse(0,0,3.4,2,0,0,7);x.fill();x.stroke()}}x.restore()}}
function rite(){const r=V.ri,el=$('rst');if(!r){if(rid){rid=0;Rite.end();el.style.display='none'}return}
 if(rid!==r.id){rid=r.id;el.style.display='';Object.assign(el.style,{width:640*Z+'px',height:520*Z+'px',left:(r.at[0]-O.x-320)*Z+'px',top:(r.at[1]-O.y-520)*Z+'px'});Rite.begin(640,r.txt);rt=0}
 el.style.opacity=r.al;const t=performance.now(),slow=r.d.tt>4&&r.d.tt<243;if(slow&&t-rt<150)return;rt=t;Rite.load(r.d);Rite.render(Z)}
io.on('origin',o=>{Z=o.z;O=o;document.fonts.load('20px KuaiLe','愿').catch(()=>{});fit();rid=0});
io.on('frame',d=>{Object.assign(V,d);if('pl'in d||'sd'in d||'bt'in d)dirty=true;for(const i of['bk','tr','wo','hv','hg','hf','be','fr','cu'])if(i in d)$(i).innerHTML=d[i];if('ht'in d){const[t,o]=d.ht.split('|');$('hv').setAttribute('transform',t);$('hv').setAttribute('opacity',o??1)}if('un'in d)$('un').innerHTML=d.un;if('sn'in d)$('sn').innerHTML=d.sn;if('ov'in d)$('ov').innerHTML=d.ov;if('fx'in d)$('fx').innerHTML=d.fx;
 if('cr'in d){const c=d.cr,a=$('a1');a.style.display=c?'':'none';if(c){crowDraw(a,c);const l=c.lit,f=l?`brightness(${(1+.16*l[0]).toFixed(2)}) drop-shadow(${(l[1]*.62).toFixed(2)}px ${(l[2]*.5).toFixed(2)}px 0 rgba(255,205,110,${(.75*l[0]).toFixed(2)}))`:'',g=$('a0');if(g.f0!==f)g.style.filter=g.f0=f}}if('ri'in d)rite()});
function loop(){requestAnimationFrame(loop);if(dirty)paint()}loop();fit();

$('bd').innerHTML=Bee.defs();io.send('view-ready');window.__v=()=>V})();

})();