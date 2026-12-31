(()=>{// 白菜 / 生菜：每片叶子是一张 3D 小曲面，投影到平面上画。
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

;// 蜗牛二号：画法取自「蜗牛二号：动作预览」，加了抬头够菜、竖触角和咀嚼
const Snail=(()=>{const n=v=>v.toFixed(2),cl=u=>Math.max(0,Math.min(1,u)),ease=u=>{u=cl(u);return u*u*(3-2*u);},mix=(a,b,u)=>a+(b-a)*u,{sin,cos,PI,hypot}=Math;
const R=31,BODY='#DDB491',LINE='#A87A5C',FOOT='#F0D6BB',SH='#B8743C',SD='#6E3E21',SL='#E3AE6C',WV=9,EW=10;
const spiral=(()=>{let d='';const N=90;for(let i=0;i<=N;i++){const u=i/N,a=.62+u*2.55*2*PI,r=R*.985*Math.pow(1-u,.92);d+=(i?'L':'M')+n(cos(a)*r)+' '+n(sin(a)*r);}return d;})();
const band=(()=>{let d='';const N=60;for(let i=0;i<=N;i++){const u=i/N,a=1+u*1.75*2*PI,r=R*.985*Math.pow(1-(u*1.75+.06)/2.55,.92)*.83;d+=(i?'L':'M')+n(cos(a)*r)+' '+n(sin(a)*r);}return d;})();
const ribs=(()=>{let d='';for(let i=0;i<22;i++){const a=1.1+i*.262,r=R*.97,k=.985*Math.pow(1-(a+2*PI-.62)/(2.55*2*PI),.92)*R;d+=`M${n(cos(a)*r)} ${n(sin(a)*r)}Q${n(cos(a+.13)*(r+k)/2)} ${n(sin(a+.13)*(r+k)/2)} ${n(cos(a)*k)} ${n(sin(a)*k)}`;}return d;})();
const SHELL=`<circle r="${R}" fill="${SH}"/><path d="${ribs}" fill="none" stroke="${SD}" stroke-width="1" opacity=".35"/><path d="${band}" fill="none" stroke="${SL}" stroke-width="5" stroke-linecap="round" opacity=".75"/><path d="${spiral}" fill="none" stroke="${SD}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><circle r="${R}" fill="none" stroke="${SD}" stroke-width="2.2"/><path d="M-21 -15A26 26 0 0 1 -4 -25.5" fill="none" stroke="#FFF1DC" stroke-width="3.5" stroke-linecap="round" opacity=".7"/>`;
const LIP=`<path d="M8 30.5C20 30 30 21 31.5 8C34 14 34 27 25 32C19 35 11 34 8 30.5Z" fill="${SL}" stroke="${SD}" stroke-width="1.8" stroke-linejoin="round"/>`;
const HOLE=`<path d="M10 30C20 29 28 21 30.5 11C30 22 24 31 14 32Z" fill="#4A2A18"/>`;
const PT=[[-64,-1],[-55,-4.5],[-46,-8],[-35,-12.5],[-24,-16],[-11,-18.5],[2,-20],[13,-20.3],[24,-20.5],[35,-27],[43,-40],[53,-43],[61,-35],[60,-22],[54,-10],[53,-1],...Array.from({length:14},(_,i)=>[47-i*7.6,0])];
function closed(p){let d=`M${n(p[0][0])} ${n(p[0][1])}`;const N=p.length;for(let i=0;i<N;i++){const a=p[(i+N-1)%N],b=p[i],c=p[(i+1)%N],e=p[(i+2)%N],k=.17;d+=`C${n(b[0]+(c[0]-a[0])*k)} ${n(b[1]+(c[1]-a[1])*k)} ${n(c[0]-(e[0]-b[0])*k)} ${n(c[1]-(e[1]-b[1])*k)} ${n(c[0])} ${n(c[1])}`;}return d+'Z';}
const cen=e=>[mix(0,-9,ease(e)),mix(-R,-R*.82-17,ease(e))];
const PIV=[16,-7],MO=[59,-17],V0=[MO[0]-PIV[0],MO[1]-PIV[1]],L0=hypot(...V0),A0=Math.atan2(V0[1],V0[0]);
// 嘴够得到的位置：超出范围就夹住
function reach(x,y){const v=[x-PIV[0],y-PIV[1]],l=hypot(...v),a=Math.max(-1.30,Math.min(.10,Math.atan2(v[1],v[0]))),L=Math.max(.72*L0,Math.min(1.62*L0,l));return[PIV[0]+cos(a)*L,PIV[1]+sin(a)*L];}
// 壳横过来：当成一个扁圆的实心壳，绕横轴转 f 度；螺线按真实位置投影，背面的不画
const CZ=.56;function flat(f){const a=f*PI/180,c=cos(a),s=sin(a),RY=hypot(R*c,R*CZ*s);
const pr=(x,z)=>{const q=1-(x*x+z*z)/(R*R),h=q>0?R*CZ*Math.sqrt(q):0;return[x,z*c-h*s,h/(CZ*CZ)*c+z*s*1>-.5];};
const cv=(N,fn)=>{let d='',on=0;for(let i=0;i<=N;i++){const[x,z]=fn(i/N),p=pr(x,z);if(p[2]){d+=(on?'L':'M')+n(p[0])+' '+n(p[1]);on=1;}else on=0;}return d;};
const sp=cv(150,u=>{const b=.62+u*2.55*2*PI,r=R*.985*Math.pow(1-u,.92);return[cos(b)*r,sin(b)*r];}),bd=cv(110,u=>{const b=1+u*1.75*2*PI,r=R*.985*Math.pow(1-(u*1.75+.06)/2.55,.92)*.83;return[cos(b)*r,sin(b)*r];});
let rb='';for(let i=0;i<15;i++){const t=PI*(i+.5)/15,x=cos(t)*R*.98;rb+=`M${n(x)} ${n(sin(t)*R*.98*c)}Q${n(x*.99)} ${n(mix(sin(t)*R*c,RY,.5))} ${n(x*.86)} ${n(RY*Math.sqrt(Math.max(0,1-(x*.86/R)**2)))}`;}
const lx=R*.86,ly=mix(R*.62,R*.2,s);
return`<ellipse rx="${R}" ry="${n(RY)}" fill="${SH}"/><path d="${rb}" fill="none" stroke="${SD}" stroke-width="1" opacity=".4"/><path d="M${-R*.93} ${n(RY*.36)}Q0 ${n(RY*1.18)} ${R*.93} ${n(RY*.36)}" fill="none" stroke="${SL}" stroke-width="4" opacity="${n(.6*s)}"/><path d="${bd}" fill="none" stroke="${SL}" stroke-width="${n(mix(5,3,s))}" stroke-linecap="round" stroke-linejoin="round" opacity=".75"/><path d="${sp}" fill="none" stroke="${SD}" stroke-width="${n(mix(2.6,2,s))}" stroke-linecap="round" stroke-linejoin="round"/><ellipse rx="${R}" ry="${n(RY)}" fill="none" stroke="${SD}" stroke-width="2.2"/><path d="M-20 ${n(-RY*.6)}A26 ${n(RY*.84)} 0 0 1 -4 ${n(-RY*.86)}" fill="none" stroke="#FFF1DC" stroke-width="3" stroke-linecap="round" opacity=".7"/><ellipse cx="${n(lx)}" cy="${n(ly)}" rx="${n(mix(6,7.5,s))}" ry="${n(mix(12,9.5,s))}" transform="rotate(${n(mix(38,14,s))} ${n(lx)} ${n(ly)})" fill="${SL}" stroke="${SD}" stroke-width="1.8"/><ellipse cx="${n(lx+1.2)}" cy="${n(ly)}" rx="${n(mix(3,4.4,s))}" ry="${n(mix(8.5,6.4,s))}" transform="rotate(${n(mix(38,14,s))} ${n(lx)} ${n(ly)})" fill="#4A2A18"/>`;}
const CR=['M-24 -18L-15 -13L-17 -5L-8 -2','M-15 -13L-9 -19L-2 -15','M-17 -5L-24 1L-20 9','M-8 -2L-4 7L5 6L9 13','M-2 -15L6 -9L14 -13L20 -7'];
function svg(s){const{e=1,ph=0,mv=0,lx=0,ly=0,rot=0,sniff=0,sw=0,chew=0,shake=0,b=0,g=1,cr=0,tl:ti=0,tp=null}=s,eT=ease((e-.15)/.85),eH=ease((e-.05)/.8),eS=ease((e-.55)/.45)*(1-b),C=cen(e),A=[9,-8];
const m=s.mouth&&e>.95?reach(...s.mouth):null,dA=m?Math.atan2(m[1]-PIV[1],m[0]-PIV[0])-A0:0,dL=m?hypot(m[0]-PIV[0],m[1]-PIV[1])/L0:1;
const up=(x,y)=>{if(!m||x<=PIV[0])return[x,y];const w=ease((x-PIV[0])/34),a=dA*w,k=mix(1,dL,w),X=x-PIV[0],Y=y-PIV[1];return[PIV[0]+(X*cos(a)-Y*sin(a))*k,PIV[1]+(X*sin(a)+Y*cos(a))*mix(k,1,.55)*1];};
const fixM=(()=>{if(!m)return[0,0];const q=up(...MO);return[m[0]-q[0],m[1]-q[1]];})();
const W=(x,y)=>{const q=up(x,y);if(!m||x<=PIV[0])return q;const w=ease((x-PIV[0])/34);return[q[0]+fixM[0]*w,q[1]+fixM[1]*w];};
const raw=PT.map(([x,y])=>{const k=x>10?eH:eT,wx=x*(1+mv*WV/100*sin(ph+x*.03));return[mix(A[0],wx,k),mix(A[1],y,k)];}),pts=raw.map(p=>W(...p)),bend=m?(s.lift??1):0;
if(bend>0){const a=pts[13],z=pts[21],q0=[pts[16][0]*.55+z[0]*.45-2,pts[16][1]*.55+z[1]*.45-2.5];for(let i=14;i<21;i++){const u=(i-13)/8,v=1-u,c=[v*v*a[0]+2*u*v*q0[0]+u*u*z[0],v*v*a[1]+2*u*v*q0[1]+u*u*z[1]];pts[i]=[mix(pts[i][0],c[0],bend),mix(pts[i][1],c[1],bend)];}}
if(tp)pts.forEach((p,i)=>{const w=PT[i][0]<-8?ease((-PT[i][0]-8)/50):0;p[0]+=tp[0]*w;p[1]+=tp[1]*w*(.55+.45*w);});
if(b>0)pts.forEach((p,i)=>{const a=PI+i/pts.length*2*PI;p[0]=mix(p[0],cos(a)*18+shake,b);p[1]=mix(p[1],Math.min(0,-13+sin(a)*13*(1+.03*sin(ph*3))),b);});
let o='';const hd=pts[10],hd2=pts[11],fr=pts[13],tl=dA*.35;
const stalk=(p,dx,L,bk)=>{const l=L*eS*(1+.28*sniff),q=sin(ph*.7+(bk?1:0))*EW*.35+sw*(bk?.8:1.1),vx=(dx+q+lx*7)*eS,vy=(4-l+ly*4)*eS,a=tl,ex=p[0]+vx*cos(a)-vy*sin(a),ey=p[1]+vx*sin(a)+vy*cos(a);if(eS<.03)return'';const cx=p[0]+dx*.25+l*.45*sin(a),cy=p[1]-l*.5*cos(a);
return`<path d="M${n(p[0])} ${n(p[1]+5)}Q${n(cx)} ${n(cy)} ${n(ex)} ${n(ey)}" fill="none" stroke="${LINE}" stroke-width="${bk?6.2:7}" stroke-linecap="round"/><path d="M${n(p[0])} ${n(p[1]+6)}Q${n(cx)} ${n(cy)} ${n(ex)} ${n(ey)}" fill="none" stroke="${BODY}" stroke-width="${bk?3.6:4.4}" stroke-linecap="round"/><circle cx="${n(ex)}" cy="${n(ey)}" r="${n(5.2*Math.min(1,eS*1.4))}" fill="#33241D"/><circle cx="${n(ex+1.5+lx*1.5)}" cy="${n(ey-1.7+ly)}" r="1.5" fill="#fff"/>`;};
if(e>.02){o+=stalk([hd2[0]-1,hd2[1]],11,27,1);if(eS>.05)o+=`<path d="M${n(fr[0]-1)} ${n(fr[1]-4)}q${n(6*eS)} ${n(1+sin(ph*1.1)-sniff*3)} ${n(10*eS)} ${n(5+2*sin(ph*1.1)-sniff*6)}" fill="none" stroke="${LINE}" stroke-width="4" stroke-linecap="round"/>`;
o+=`<path d="${closed(pts)}" fill="${BODY}" stroke="${LINE}" stroke-width="1.8" stroke-linejoin="round"/>`;
if(e>.4&&b<.5){const op=((e-.4)/.6*(1-2*b)).toFixed(2);let d='';for(let x=-46;x<=mix(49,14,bend);x+=5){const p=W(x*eT*(1+mv*WV/100*sin(ph+x*.03)),-2.7);d+=(d?'L':'M')+n(p[0])+' '+n(p[1]);}o+=`<path d="${d}" fill="none" stroke="${FOOT}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`;
if(mv>.05)for(let i=0;i<6;i++){const u=((ph*.09+i/6)%1+1)%1,p=W(mix(-42,44,u),-2.4);o+=`<circle cx="${n(p[0])}" cy="${n(p[1])}" r="2.3" fill="${LINE}" opacity="${n(.4*mv*sin(PI*u))}"/>`;}
const q=W(MO[0]-1,MO[1]);o+=m?`<ellipse cx="${n(q[0]-4.5)}" cy="${n(q[1]-2)}" rx="${n(2.2+1.6*chew)}" ry="${n(1.6+3*chew)}" fill="#7A4A36" opacity="${op}"/>`:`<path d="M${n(pts[12][0]-3)} ${n(pts[12][1]+9)}q-4 3 -8 1.4" fill="none" stroke="${LINE}" stroke-width="1.8" stroke-linecap="round" opacity="${op}"/>`;}
o+=stalk([hd[0]+2,hd[1]],4,30,0);}
if(b>.4){const op=((b-.4)/.6).toFixed(2);o+=`<g opacity="${op}"><circle cx="${n(3+shake+lx*2)}" cy="-19" r="2.6" fill="#33241D"/><circle cx="${n(12+shake+lx*2)}" cy="-18" r="2.6" fill="#33241D"/><path d="M${n(5+shake)} -11q3 -2.5 6 0" fill="none" stroke="${LINE}" stroke-width="1.7" stroke-linecap="round"/><path d="M${n(-11+shake)} -20q3 -3 6 -3.4" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".6"/></g>`;}
if(g<.015)return o;const sy=g>.995?C[1]:-17-R*g*.8;if(ti>1)return o+`<g transform="translate(${n((g>.995?C[0]:-9)+shake)} ${n(sy)}) rotate(${n(rot)})">${flat(ti)}</g>`;const ck=CR.slice(0,Math.round(cr)).map(d=>`<path d="${d}" fill="none" stroke="#2f170b" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" transform="translate(1.1 1)" fill="none" stroke="#f0c48f" stroke-width=".8" opacity=".7"/>`).join('');
return o+`<g transform="translate(${n((g>.995?C[0]:-9)+shake)} ${n(sy)}) rotate(${n(rot)}) scale(${n(g)})">${e<.35?HOLE:''}${SHELL}${LIP}${ck}</g>`;}
return{svg,reach,PIV,MO,R};})();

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
let AN=65,FO=0,ST=0,SW=0,YC=1,YS=0;const HX=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),PMX={};
const mixPal=(a,b,u)=>{u=Math.round(u*12)/12;const k=a+u;if(PMX[k])return PMX[k];const o={};for(const c in PAL[a])o[c]='#'+HX(PAL[a][c]).map((v,i)=>Math.round(mix(v,HX(PAL[b][c])[i],u)).toString(16).padStart(2,'0')).join('');return PMX[k]=o};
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
const k=mix(V.ln/100,.92,ease(FO)),o3=[root[0],-root[1]],LB=lb(),pz=V.pz/100,iz=V.iz/100,{f,bend}=pose(w,m),z=far?-1:1,cam=mix(.26,CA,(1+z*YC)/2),fa=(1-z*YC)/2,Dp=p=>-p[0]*YS+z*p[2]*YC;
const pr=p=>n(o3[0]+k*(p[0]*YC+z*p[2]*YS+Dp(p)*KX*YC))+' '+n(-o3[1]+k*(-p[1]*CC+Dp(p)*cam));
const S=[0,0,0],E=add(S,f[0].d,LB[0]),Wr=add(E,f[1].d,LB[1]),J=[S,E,Wr];
const frame=(j,u)=>{const a=f[j],b=f[Math.min(2,j+1)],d=nrm(lin(a.d,b.d,u)),c0=lin(a.c,b.c,u),c=nrm(add(c0,d,-dot(c0,d)));return{d,c,N:crs(c,d)};};
const nv=N=>N[0]*KX*z*.5*YC+N[1]*cam+(-N[0]*YS+z*N[2]*YC)*CC,vis=j=>nv(crs(f[j].c,f[j].d));
const pal=j=>{const t=vis(j)>=0?'top':'bot';return mixPal(t,'f'+t,fa)};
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
const fold=dot(f[1].d,f[2].d),dep=j=>{const p=at(j,.5,20);return Dp(p)*CC+p[1]*cam*.5;};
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
const tw=cl(-d*1.6),TX=(f,u,l,l2)=>X(f-6*(f<-24?1:0)*(s.wet||0),u+(f<-24?13:0)*(s.wet||0),mix(l,l2,tw)),tuft=`<path d="M${TX(-12,-21,0,-9)}L${TX(-26,-32,-3,-13)}L${TX(-15,-18,-2,-3)}${tw>0?`L${X(mix(-15,-24,tw),mix(-18,-35,tw),0)}L${TX(-16,-17,-2,4)}`:''}L${TX(-32,-22,3,14)}L${TX(-20,-12,2,9)}Z" fill="${D}" stroke="${D}" stroke-width="2" stroke-linejoin="round"/>`;
const tl0=`<path d="M${X(-14,-17,-9)}L${X(-26,-32,-12)}L${X(-17,-19,-3)}L${X(-27,-36,1)}L${X(-19,-17,4)}L${X(-32,-22,13)}L${X(-20,-12,9)}" fill="none" stroke="${R}" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round" opacity="${cl((-d-.3)*2).toFixed(2)}"/>`;
const br=[-1,1].map(b=>dz(18,0,b*9)>2?`<path d="M${X(16,-8,b*9)}L${X(32,-3,b*8)}L${X(18,0,b*9)}L${X(29,4,b*8)}L${X(16,7,b*9)}Z" fill="${W}" opacity="${cl(Math.abs(c)*2.2-.9).toFixed(2)}"/>`:'').join('');
let ey='';for(const b of[-1,1]){const vis=dz(.36,0,.933*b);if(vis<.12)continue;const p=P3(5,-2,b*19.5),g=c>=0?1:-1,q1=Math.min(1,.12+vis*1.02),w1=8.5*q1,h=8.5*(1-.92*(s.bl||0)),fx=(s.ex||0)*2.6*q1,fy=(s.ey||0)*2.4,bw=s.bw||0;
ey+=`<g transform="translate(${n(p[0]+36)} ${n(p[1]-110)})"><ellipse rx="${n(w1)}" ry="${n(h)}" fill="#F6E7BE"/>`+(h>3?`<ellipse cx="${n((fx+1.2)*g)}" cy="${n(fy)}" rx="${n(5*q1)}" ry="${n(Math.min(5,h*.9))}" fill="#16181F"/><circle cx="${n((fx+2.6)*g)}" cy="${n(fy-2)}" r="${n(1.7*q1)}" fill="#fff"/>`:'')+(s.ll>.01?(()=>{const h0=8.9,w0=w1+.4,y0=h0*(1-1.86*Math.min(1,s.ll)),x0=w0*Math.sqrt(Math.max(0,1-(y0/h0)**2)),up=2.2;return`<path d="M${n(-x0)} ${n(y0)}Q0 ${n(y0-up)} ${n(x0)} ${n(y0)}A${n(w0)} ${h0} 0 ${y0<0?1:0} 1 ${n(-x0)} ${n(y0)}Z" fill="#4A5473"/><path d="M${n(-x0)} ${n(y0)}Q0 ${n(y0-up)} ${n(x0)} ${n(y0)}" fill="none" stroke="#8792B4" stroke-width="1.3" stroke-linecap="round"/>`})():'')+`<path d="M${n(-10*g*q1)} ${n(-7+bw)}Q0 ${n(-13+bw)} ${n(10*g*q1)} ${n(-5+bw)}" fill="none" stroke="${B}" stroke-width="4" stroke-linecap="round"/></g>`;}
return d>.3?tuft+sk+beak+br+ey:d<-.3?beak+sk+tuft+tl0+br+ey:tuft+beak+sk+br+ey;}
const S=.5,H=12;
const BP=(()=>{const P=[],b=(p0,p1,p2,p3)=>{for(let i=0;i<14;i++){const u=i/14,v=1-u;P.push([0,1].map(k=>v*v*v*p0[k]+3*v*v*u*p1[k]+3*v*u*u*p2[k]+u*u*u*p3[k]))}};b([-50,-46],[-40,-82],[-8,-98],[22,-96]);b([22,-96],[48,-92],[52,-62],[38,-40]);b([38,-40],[22,-17],[-14,-13],[-36,-26]);b([-36,-26],[-46,-32],[-52,-38],[-50,-46]);return P})();
function bodyYaw(TB,xp,C,Sn){const Q=BP.map(TB),ys=Q.map(p=>p[1]),y0=Math.min(...ys),y1=Math.max(...ys),L=[],R1=[],N=34;for(let i=0;i<=N;i++){const e=(1-cos(PI*i/N))/2,y=mix(y0+.15,y1-.15,e);let a=1e9,b=-1e9;for(let j=0;j<Q.length;j++){const p=Q[j],q=Q[(j+1)%Q.length];if((p[1]-y)*(q[1]-y)<=0&&p[1]!==q[1]){const x=p[0]+(q[0]-p[0])*(y-p[1])/(q[1]-p[1]);a=Math.min(a,x);b=Math.max(b,x)}}const m=(a+b)/2-xp,h=(b-a)/2,v=(y-y0)/(y1-y0),w=33*Math.pow(sin(PI*Math.pow(v,.86)),.62),k=Math.sqrt(h*h*C*C+w*w*Sn*Sn);L.push([xp+m*C-k,y]);R1.push([xp+m*C+k,y])}
 const A=[...L,...R1.reverse()];return'M'+A.map(p=>n(p[0])+' '+n(p[1])).join('L')+'Z'}
function draw(c,s){const o=c.o,yw=(s.yw||0)*PI/180,C=YC=cos(yw),Sn=YS=sin(yw),bx=s.bx||0,A=s.th/DEG,ca=cos(A),sa=sin(A),pv=s.hip?[5,-36]:PV,by=s.by||0,TB=p=>{const x=p[0]-pv[0],y=p[1]-pv[1];return[pv[0]+bx+x*ca-y*sa,pv[1]+by+x*sa+y*ca];},xp=TB([0,-55])[0],pj=(p,z=0)=>[xp+(p[0]-xp)*C+z*Sn,p[1]];
o.body.setAttribute('transform',`translate(${n(bx)} ${n(by)}) rotate(${n(s.th)} ${pv[0]} ${pv[1]})`+(s.pf?` translate(-5 -46) scale(${(1+.09*s.pf).toFixed(4)} ${(1+.13*s.pf).toFixed(4)}) translate(5 46)`:'')+(s.fy?` translate(0 -20) scale(${(1+.05*s.fy).toFixed(3)} ${(1-.2*s.fy).toFixed(3)}) translate(0 20)`:''));o.cov.setAttribute('transform',o.body.getAttribute('transform'));o.cov.style.display=s.un||s.sf?'':'none';o.cvb.style.display=s.un?'':'none';o.cvl.setAttribute('opacity',n(s.cv||0));o.scp.innerHTML=s.sf?scap(s.sf,s.sl||0):'';o.scp.setAttribute('opacity',Math.min(1,(s.sf||0)*3).toFixed(2));if(o.un!==!!s.un){o.un=!!s.un;o.head.parentNode.insertBefore(o.head,o.un?o.cov:o.nw)}o.brl.setAttribute('opacity',(s.nk??1).toFixed(2));o.wt.setAttribute('opacity',Math.min(1,(s.wet||0)*1.3).toFixed(2));const wf=s.wet>.02?`brightness(${(1-.2*s.wet).toFixed(2)})`:'';if(o.wf!==wf)c.el.style.filter=o.wf=wf;
if(!o.bp){o.bp=o.body.querySelector('path');o.bd=o.bp.getAttribute('d')}if(yw){o.body.setAttribute('transform','');o.bp.setAttribute('d',bodyYaw(TB,xp,C,Sn))}else o.bp.setAttribute('d',o.bd);
const hu=(s.R!=null?-s.R:s.hu)*(yw?cos((s.ps||0)*PI/180):1),na=-hu*.45/DEG,nx=18,ny=-26,hc0=s.hc||[18+nx*cos(na)-ny*sin(na),-84+nx*sin(na)+ny*cos(na)],hc=pj(hc0);
o.head.setAttribute('transform',`translate(${n(hc[0]-36)} ${n(hc[1]+110)}) rotate(${n(-hu)} 36 -110)`);o.head.innerHTML=skull(s);
const t0=TB([40,-58]),t1=TB([-22,-74]),tm=pj([(t0[0]+t1[0])/2,(t0[1]+t1[1])/2]),tf=C<0?-1:1,tk0=Math.sqrt(((t0[0]-t1[0])/2*C)**2+(27*Sn)**2)*tf,ty=(t0[1]-t1[1])/2*Math.abs(C),tb=yw?[tm[0]+tk0,tm[1]+ty+3*Sn]:t0,tn=yw?[tm[0]-tk0,tm[1]-ty+3*Sn]:t1,sp0=6*Math.abs(C),mid=[(tb[0]+tn[0])/2,(tb[1]+tn[1])/2],v=[hc[0]-mid[0],hc[1]-mid[1]],vl=Math.hypot(...v)||1,pp=[-v[1]/vl*tf,v[0]/vl*tf],hf=[hc[0]+pp[0]*22.5,hc[1]+pp[1]*22.5],hb=[hc[0]-pp[0]*22.5,hc[1]-pp[1]*22.5],P2=p=>n(p[0])+' '+n(p[1]);
const bow=(a,b,k)=>[(a[0]+b[0])/2+pp[0]*k,(a[1]+b[1])/2+pp[1]*k],q1=bow(hf,tb,-3),q2=bow(hb,tn,3);
const sp=t=>{const u=1-t;return[u*u*hf[0]+2*u*t*q1[0]+t*t*tb[0],u*u*hf[1]+2*u*t*q1[1]+t*t*tb[1]];},sk=(t,k)=>{const a=sp(t);return[a[0]+pp[0]*k-v[0]/vl*k*.9,a[1]+pp[1]*k-v[1]/vl*k*.9];};
const front=`L${P2(sp(.25))}L${P2(sk(.42,sp0))}L${P2(sp(.48))}L${P2(sk(.66,sp0))}L${P2(sp(.72))}L${P2(tb)}`;
o.br.setAttribute('d',`M${P2(hf)}${front}L${P2(pj(TB([10,-50])))}L${P2(tn)}Q${P2(q2)} ${P2(hb)}Z`);
const m2=(p,z,u)=>[mix(p[0],z[0],u),mix(p[1],z[1],u)],k1=m2(hb,q2,.55),k2=m2(k1,m2(q2,tn,.55),.55);o.brl.setAttribute('d',`M${P2(hf)}${front}M${P2(hb)}Q${P2(k1)} ${P2(k2)}`);
{const k=s.ow||0;if(k||o.ow)o.fo.innerHTML=k?swing(k,s.of||0,0,s.wbr||0,s.ost||0,s.osw||0):folded();o.ow=k}
AN=s.an;FO=s.F;ST=s.st||0;SW=s.sw||0;const fo=ease((s.F-.5)/.16);o.fold.setAttribute('transform',o.body.getAttribute('transform')+` translate(20 -74) rotate(${n(26*(s.st?-.9:1)*(1-ease((s.F-.5)/.5))+(s.lift||0))}) translate(-20 74)`);o.fold.setAttribute('opacity',n(fo));o.nw.setAttribute('opacity',n(1-ease((s.F-.58)/.12)));o.fw.setAttribute('opacity',n(1-ease((s.F-.55)/.12)));
if(s.F>=.72){o.nw.innerHTML='';const k=s.ofw||0;if(k>.002){o.fw.setAttribute('opacity',1);o.fw.innerHTML=`<g transform="${o.body.getAttribute('transform')}">${swing(k,1,1,s.wbr||0)}</g>`}else o.fw.innerHTML='';}else{if(!yw){o.nw.innerHTML=wing(s.w,s.m,false,TB([14,-74]));o.fw.innerHTML=s.st?'':wing(s.w-(s.wd||.025),s.m,true,TB([20,-78]));}
else{const g=pj(TB([17,-76])),rt=z=>[g[0]+z*(12*Sn-3*C*C),g[1]+2*z*C],as=s.as||0,a0=AN;AN=a0+as*10;const W1=wing(s.w+as*.03,s.m,false,rt(1));AN=a0-as*8;const W2=wing(s.w-.025*C-as*.03,s.m,true,rt(-1));AN=a0;
 // 背上那片小羽：越背对我们越宽
 const u=ease((Sn-.08)/.3),mw=Math.max(.02,Sn),mx=g[0]-9*C,my=g[1],M=(x,y)=>n(mx+x*mw)+' '+n(my+y);let sc='';for(let r=0;r<4;r++){const w=[20,20,13,5][r],N=[5,6,4,2][r];for(let i=0;i<N;i++){const x=mix(-w,w,i/(N-1)),y=-4+r*8;sc+=`M${M(x-3.6,y-2.2)}Q${M(x,y+4)} ${M(x+3.6,y-2.2)}`}}
 const mn=u>.01?`<g opacity="${u.toFixed(2)}"><path d="M${M(0,-13)}C${M(12,-14)} ${M(24,-11)} ${M(27,-3)}C${M(27,5)} ${M(20,9)} ${M(14,13)}C${M(8,18)} ${M(4,23)} ${M(0,29)}C${M(-4,23)} ${M(-8,18)} ${M(-14,13)}C${M(-20,9)} ${M(-27,5)} ${M(-27,-3)}C${M(-24,-11)} ${M(-12,-14)} ${M(0,-13)}Z" fill="${PAL.top.l}" stroke="${PAL.top.e}" stroke-width="1"/><path d="${sc}" fill="none" stroke="${PAL.top.e}" stroke-width=".9" stroke-linecap="round" opacity=".8"/></g>`:'';
 const D2=C>.8?[W2,W1]:C<-.8?[W1,W2]:['',C>0?W2+W1:W1+W2];o.fw.innerHTML=D2[0];o.nw.innerHTML=D2[1]+mn;}}
o.lw.innerHTML=s.lo&&s.lo.k=='w'?plume(s.lo.C,s.lo.w,s.lo.r,'w',2.2):'';o.cvf.innerHTML=(s.hfp?window.plume(s.hfp.C,s.hfp.w,s.hfp.r,s.hfp.k,2.2):'')+(s.fc&&s.fc.k=='w'?cfeather(s.fc.pts,s.fc.w,'#4C5880'):'')+(s.pfc&&s.pfc.k=='w'?pinF(s.pfc.pts,PIN.geo.w.w,PIN.w):'');o.tb2.innerHTML=s.tube?`<g transform="translate(${n(s.tube.x)} ${n(s.tube.y)}) rotate(${n(s.tube.a*DEG)})"><rect x="${n(-s.tube.L/2)}" y="-2" width="${n(s.tube.L)}" height="4" rx="1.4" fill="#E9ECF2" fill-opacity=".75" stroke="#A3ABBD" stroke-width=".6"/></g>`:'';
if(!!o.l2!==!!s.leg2){o.l2=!!s.leg2;const g=o.legs[1][0].parentNode;if(s.leg2)g.parentNode.insertBefore(g,o.nw);else g.parentNode.insertBefore(g,o.body)}
{const cf=s.cf;let h='';if(cf&&cf.k=='w'){const i=cf.i,f=i<6?{b:[-16+i*.8,-37-i*2.6],th:Math.atan2(-1,.44)-.07+i*.035,L:64-i*5,w:7.5}:{b:[2+(i-6)*.6,-37-(i-6)*5.4],th:Math.atan2(-1,.44)-.17+(i-6)*.06,L:47+(i-6)*1.2-(i-6)**2*.35,w:9.5},a=Math.atan2(cos(f.th),sin(f.th))+cf.up/DEG;h+=bl2(f.b[0],f.b[1],a,f.L,f.w,cf.bend,'#55628A')}if(PIN.w.p<1&&!(s.pfc&&s.pfc.k=='w')){const G=PIN.geo.w,wb=PIN.w.wb/DEG,A=Math.atan2(cos(G.th),sin(G.th))+wb*.6;h+=pinF([[G.b[0],G.b[1]],[G.b[0]+cos(A)*G.L*.5,G.b[1]+sin(A)*G.L*.5],[G.b[0]+cos(A)*G.L,G.b[1]+sin(A)*G.L]],G.w,PIN.w)}if(DROP.gw){const G=PIN.geo.w;const V=(l,t)=>n(G.b[0]+sin(G.th)*l+cos(G.th)*t)+' '+n(G.b[1]+cos(G.th)*l-sin(G.th)*t);h+=`<path d="M${V(12,0)}Q${V(24,-2.1)} ${V(40,-.4)}Q${V(26,2)} ${V(12,0)}Z" fill="#222A3E" opacity=".85"/>`}o.pw.innerHTML=h}
if(s.leg2){const h=TB([9,-34]),P=(x,y)=>n(h[0]+x)+' '+n(h[1]+y);o.ht.setAttribute('d',`M${P(-11,7)}C${P(-11,-5)} ${P(-4,-11)} ${P(3,-13)}L${P(6,-20)}L${P(9,-14)}L${P(14,-18)}L${P(14,-10)}C${P(15,0)} ${P(8,12)} ${P(-11,7)}Z`);o.ht.setAttribute('stroke-opacity','.55');o.ht.setAttribute('opacity',s.legk)}else o.ht.setAttribute('d','');
{let fx='';if(s.hit){const[u,tx]=s.hit,r=8+16*u,e=5*(1-u),gy=s.gl;for(const a of[-150,-95,-35]){const x=cos(a/DEG),y=sin(a/DEG);fx+=`M${n(tx+x*r)} ${n(gy+y*r)}l${n(x*e)} ${n(y*e)}`}fx=`<path d="${fx}"/>`}o.fx.innerHTML=fx}
const tr=pj(TB([-34,-41])),tk=s.tt,ta0=mix(155+s.th-tk+(s.tail||0),s.ta||173,s.tq||0)/DEG,ta=yw?Math.atan2(sin(ta0),cos(ta0)*C):ta0,tll=yw?Math.max(.62,Math.hypot(sin(ta0),cos(ta0)*C)):1,sd=s.ts/DEG;let tl='';
for(const i of[0,8,1,7,2,6,3,5,4]){if(i==PIN.geo.t.i&&PIN.t.p<1||DROP.t.includes(i))continue;if(i===DROP.rt){const u0=(i-4)/4,a0=ta+u0*sd/2,x0=tr[0]-sin(ta)*u0*7,y0=tr[1]+cos(ta)*u0*7;DROP.geoT=[[x0,y0],[x0+cos(a0)*80,y0+sin(a0)*80]]}const u=(i-4)/4,a=ta+u*sd/2;tl+=bl2(tr[0]-sin(ta)*u*7,tr[1]+cos(ta)*u*7,a,(82-8*u*u)*(s.tl||1)*tll,12.5,-tk/100*.22*C,i%2?'#2A3247':'#30394F');}
{const cf=s.cf,bs=i=>{const u=(i-4)/4;return[tr[0]-sin(ta)*u*7,tr[1]+cos(ta)*u*7,ta+u*sd/2]};if(cf&&cf.k=='t'){const b=bs(cf.i);tl+=bl2(b[0],b[1],b[2]+cf.up/DEG,82,12.5,-tk/100*.22+cf.bend,'#4C5880')}if(s.fc&&s.fc.k=='t')tl+=cfeather(s.fc.pts,s.fc.w,'#46527A');if(PIN.t.p<1){const G=PIN.geo.t,b=bs(G.i),L=G.L*(s.tl||1),A=b[2]+PIN.t.wb*.6/DEG;tl+=pinF(s.pfc&&s.pfc.k=='t'?s.pfc.pts:[[b[0],b[1]],[b[0]+cos(A)*L*.5,b[1]+sin(A)*L*.5],[b[0]+cos(A)*L,b[1]+sin(A)*L]],G.w,PIN.t)}}
if(s.lo&&s.lo.k=='t')tl+=plume(s.lo.C,s.lo.w,s.lo.r,'t',2.2);o.tail.innerHTML=tl;{const q0=s.tq||0,a=n(ta*DEG);o.tail.setAttribute('transform',q0?`translate(${n(tr[0])} ${n(tr[1])}) rotate(${a}) scale(1 ${mix(1,.24,q0).toFixed(3)}) rotate(${-a}) translate(${n(-tr[0])} ${n(-tr[1])})`:'')}
{const nl=s.nl||0;if(o.nl!==nl){o.nl=nl;for(const l of o.legs)l[1].parentNode.setAttribute('opacity',(1-nl).toFixed(2))}}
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
;const OldCrow=(()=>{

// 乌鸦的大脑：只算位置和姿势，不碰画面
const cl=u=>Math.max(0,Math.min(1,u)),PI=Math.PI,ease=u=>{u=cl(u);return u*u*(3-2*u);},mix=(a,b,u)=>a+(b-a)*u,DEG=180/PI,sin=Math.sin,cos=Math.cos;
const V={mu:2,ml:32,mr:15,ld:130,lc:4,wP:35,wT:12,wB:25,wO:18,wS:10,pj:60,pc:40,pt:15,pb:50,pm:85,wk:3.5,ch:70,dh:30,pl:100,sp:3,ce:-30,ln:135,lg:40,fl:15,fs:130,dn:58,bd:70,an:65,ab:160,af:220,ba:45,br:25,bt:40,pz:110,iz:90,dr:80,wa:190,so:135,hu:60,ts:65,tt:45,rts:35,rtt:20,l1:-5,l2:60,tl:200,s1:85,s2:60,mx:5,bn:7,ri:1.4,ci:6,ft:.7,fv:3.4,cr:10,fo:.45,ta:35,td:170,g1:.45,g2:.5,tp:8,tt1:240,ya:165,dn2:10,le:90,h1:1.7,h2:.9,fd:65,ex:12,k1:110,k2:70,wv:70,j1:120,j2:60,jh:23,jd:26,w1:29,w2:45,bk:102,bf:38,sk:80,pr:70,p1:.55,p2:1.05,pn:5,tn:4,tl2:.9,tg:.19,tb:14,ko:100,kt:350,kn:5,xh:25,xt:410,xc:16,xl:.5,xa:53,xb:54};
function wp(p){p-=Math.floor(p);const d=V.dn/100;return p<d?.5*p/d:.5+.5*(p-d)/(1-d);}
let S=.45;const H=12,HANG=-34,BX=[-4,17],BK=[64,14],TXG=66,PV=[20,-84];
const rnd=(a,b)=>a+Math.random()*(b-a),ri=(a,b)=>Math.floor(rnd(a,b+1)),pick=a=>a[ri(0,a.length-1)],hit100=p=>Math.random()*100<p,sg=(a,b,t)=>ease((t-a)/(b-a));
const rot=(v,a)=>[v[0]*cos(a)-v[1]*sin(a),v[0]*sin(a)+v[1]*cos(a)];
const tors=(P,ox,oy,p)=>{const v=rot([p[0]-5,p[1]+36],P/DEG);return[5+ox+v[0],-36+oy+v[1]];};
const REST={P:0,ox:0,oy:0,hc:[36,-110],R:0};
const lerpP=(a,b,u)=>({P:mix(a.P,b.P,u),ox:mix(a.ox,b.ox,u),oy:mix(a.oy,b.oy,u),hc:[mix(a.hc[0],b.hc[0],u),mix(a.hc[1],b.hc[1],u)],R:mix(a.R,b.R,u)});
const fy=i=>scr[i].fl;let scr=[],links=true;
let T=0,on=true,Q=[],cur=null,mode='free',alert=false,noTug=0,lastAct='',force='',ws=1,post=null,snap=null,held=null;
const w={side:0,wall:false,ws:1,a:200,h:0,sx:1},hd={y:0,ro:0,ex:0,ey:0};
const say=t=>{label=t;};let label='';
const phi=()=>w.wall?-90*w.ws:0,upw=()=>w.sx===w.ws,wx=(i,d)=>d>0?scr[i].x1:scr[i].x0;
const pos=(d=0)=>w.wall?[wx(w.side,w.ws),fy(w.side)-w.h-(upw()?d:-d)]:[w.a+w.sx*d,fy(w.side)];
const move=d=>{if(w.wall)w.h+=upw()?d:-d;else w.a+=w.sx*d;};
let bT=-1e9,bN=2000;const blink=()=>{bT=T;bN=T+rnd(1800,5200);},lidv=()=>{if(T>bN)blink();const b=T-bT;return b<70?b/70:b<100?1:b<190?1-(b-100)/90:0;};
let kT=-1e9,kw=false,busy=false;const kv=()=>{const b=T-kT,h=V.kt;return b<0||b>h+220?0:b<80?ease(b/80):b<80+h?1-.12*Math.abs(sin((b-80)/70)):1-ease((b-80-h)/140);};
const caw=()=>{if(busy)kw=true;else kT=T;};
function base(){const y=ease(hd.y),rl=Math.abs(sin(hd.ro/DEG)),m=sin(PI*cl(hd.y));return{sx:w.sx,phi:phi(),th:-2.5*y,tail:-3*y,hc:[mix(36,24,y)+2*m,mix(-110,-111,y)-1.5*m+rl*3],ps:V.ya*hd.y,ro:hd.ro,pt:V.dn2*y+V.tp*rl,ex:hd.ex,ey:hd.ey,bw:-1.5*rl,bl:lidv(),F:1,w:0,m:1,an:38,hu:0,hp:1,G:1,ts:14,tt:2,k:0};}
function show(s){const k=mode==='held'?0:kv();if(k){const f=cl((s.ps||0)/165)>.5?-1:1;s.k=k*V.ko/100;if(s.hc){s.hc=[s.hc[0]+f*V.kn*.9*k,s.hc[1]-V.kn*.5*k];s.R=(s.R||0)-f*V.kn*.8*k;}if(!s.hip)s.th-=V.kn*.45*k;s.tail-=V.kn*.9*k;s.bw=(s.bw||0)-1.5*k;}s.S=S;s.mm=2;if(fade){const g=ease((T-fade.t0)/240);if(g>=1)fade=null;else s=blend(fade.st,s,g);}snap=s;}
let fade=null;
const hcOf=s=>{const na=(s.hu||0)*-.45/DEG;return s.hc||[18+18*cos(na)+26*sin(na),-84+18*sin(na)-26*cos(na)];},Rof=s=>s.R!=null?s.R:-(s.hu||0);
function snapFrom(s){const st={...s};if(s.p){const d=rot([S*s.sx*-8.5,S*(-92-s.gl)],(s.phi||0)/DEG);st.nx=s.p[0]+d[0];st.ny=s.p[1]+d[1];}else{st.nx=s.x;st.ny=s.y;}
if(s.hip){const v=rot([PV[0]-5,PV[1]+36],s.th/DEG);st.bx=5+(s.bx||0)+v[0]-PV[0];st.by=-36+(s.by||0)+v[1]-PV[1];st.hip=0;}st.R=Rof(s);st.hc=hcOf(s);return st;}
function blend(st,s,g){const m=(k,d=0)=>mix(st[k]==null?d:st[k],s[k]==null?d:s[k],g),h=hcOf(s),o={...s};for(const k of['th','bx','by','phi','ps','ro','tail','ts','tt','hp','F'])o[k]=m(k);o.R=mix(st.R,Rof(s),g);o.hc=[mix(st.hc[0],h[0],g),mix(st.hc[1],h[1],g)];return o;}
function put(s,gl,feet,d=0){s.p=pos(d*S);s.gl=gl;s.feet=feet;show(s);}
const plant=(gl,d=0)=>BX.map(b=>[b-d,gl,0]);
const seg=(nm,d,f,o)=>({nm,d,f,...o});
function idle(s){const br=sin(T/620);s.th+=.5*br;s.tail+=1.2*br;put(s,H+.9*br,plant(H+.9*br));}
const still=(nm,d,f,o)=>seg(nm,d,u=>{if(f)f(u);idle(base());},o);
const over=u=>ease(u/.82)+.05*sin(PI*cl((u-.6)/.4));
let calm=true;
const headTo=to=>[still('回头看',V.le,u=>{hd.ex=-ease(u);}),still(to?'回头看':'转回前面',()=>V.tt1*(calm?1:1.5),u=>{if(u<.15&&T-bT>400)blink();hd.y=to?over(u):1-over(u);hd.ex=-1+ease(u*1.4);},{end(){hd.y=to;hd.ex=0;}})];
function look(ms,nm){let nx=0,tx=0,ty=0;return still(nm||'停下来看看',ms,()=>{if(T>nx){tx=nx?pick([0,.9,-.8,0]):0;ty=nx?pick([0,-.8,.6]):0;nx=T+rnd(350,1100);}hd.ex+=(tx-hd.ex)*.3;hd.ey+=(ty-hd.ey)*.3;},{end(){hd.ex=hd.ey=0;}});}
const hold=()=>(calm?V.h1:V.h2)*1000*rnd(.6,1.4);
function tilts(){const m=ri(1,2),A=V.ta*pick([1,-1]),o=[],nm='歪头';for(let i=0;i<m;i++){o.push(still(nm,V.td,u=>{hd.ro=A*over(u);}),still(nm,V.g1*1000,()=>{hd.ro=A;}),still(nm,V.td*1.35,u=>{hd.ro=mix(A,-A,over(u));}),still(nm,V.g1*1000,()=>{hd.ro=-A;}),still(nm,V.td,u=>{hd.ro=-A*(1-ease(u));},{end(){hd.ro=0;}}));if(i<m-1)o.push(still(nm,V.g2*1000));}return o;}
const mood=()=>{calm=hit100(V.pm);},backLook=()=>[...headTo(1),look(hold(),'回头看'),...(hit100(calm?60:18)?tilts():[]),...headTo(0)];
function wfoot(p){const A=22;p-=Math.floor(p);if(p<.6)return[A-2*A*p/.6,0,0];const u=(p-.6)/.4;return[-A+2*A*ease(u),-15*sin(PI*u),u<.6?42*sin(PI*u/.6):-12*sin(PI*(u-.6)/.4)];}
function walk(D,nm){D=Math.max(0,D);const v=V.wv/1000,r=Math.max(1,Math.min(260,D/v));let dur=D/v+r,l=0,ps=null;
const o=seg(nm||'走路',dur,(u,t)=>{if(o.stop&&t>=r&&t<dur-r){D=l+v*r/2;dur=t+r;o.d=dur;o.stop=0;}const d=t<r?v*t*t/2/r:t<dur-r?v*(t-r/2):D-v*(dur-t)*(dur-t)/2/r,ph=(ps?.6:0)+d/(44/.6),m=Math.min(ease(t/r),ease((dur-t)/r)),up=ps?ease(t/280):1,s=base(),gl=mix(H-V.cr,H,up)+2.2*m*cos(ph*4*PI+.6);
move((d-l)*S);l=d;s.th+=1.6*m*sin(ph*2*PI)+10*(1-up);s.tail+=2.5*m*sin(ph*4*PI)-8*(1-up);
put(s,gl,[0,1].map(i=>{const f=wfoot(ph+i*.5),st=ps&&t<dur/2?ps[i]-d:BX[i];return[mix(st,f[0]+(i?8:-1),m),gl+f[1]*m,f[2]*m];}));},{walk:1,start(){ps=post;post=null;}});return o;}
const turn=()=>[still('转身',240,u=>{hd.y=ease(u);}),seg('转身',300,u=>{const a=4*u*(1-u),c=cos(PI*u),z=Math.max(.08,Math.abs(c)),d0=w.sx;hd.y=u<.5?1:0;const s=base();s.sx=(u<.5?1:-1)*d0*z;s.tail+=6*a;const gl=H+14*a;s.p=pos();s.gl=H;const ls=BX.map(b=>[b,H-3*a-14*a,25*a]);s.gl=gl;s.feet=ls.map(f=>[f[0],f[1]+14*a,f[2]]);show(s);},{end(){w.sx=-w.sx;hd.y=0;}})];
function ram(u,sw){const an=V.bk/DEG,R0=V.bk-15.6,tx=34.6+.2*V.bf,hcA=(k,R)=>{const b=rot(BK,R/DEG);return[tx-k*cos(an)-b[0],H+3-k*sin(an)-b[1]];},h0=hcA(0,R0),ref=[48.4,H-61.8];
const ox=-15.3+h0[0]-ref[0],oy=H-11+Math.max(-8,Math.min(8,h0[1]-ref[1])),nb0=tors(32,ox,oy,[18,-84]),Ln=Math.hypot(h0[0]-nb0[0],h0[1]-nb0[1]),P=32-sw*u,nb=tors(P,ox,oy,[18,-84]),R=R0-.62*sw*u;let best=0,pd=null;
for(let k=0;k<=70;k+=1){const h=hcA(k,R),d=Math.hypot(h[0]-nb[0],h[1]-nb[1]);if(d<=Ln){best=pd==null?0:k-1+(pd-Ln)/(pd-d);break;}if(pd!=null&&d>pd){best=k-1;break;}pd=d;}
return{P,ox,oy,hc:hcA(best,R),R};}
const setP=(s,p)=>{s.hip=1;s.th=p.P;s.bx=p.ox;s.by=p.oy;s.hc=p.hc;s.R=p.R;};
function peck(n1){const hs=[];let t=480;for(let i=0;i<n1;i++){const d=rnd(V.p1,V.p2)*1000;hs.push([t,d,rnd(V.w1,V.w2)]);t+=d;}let ps=null;
return seg('啄地板',t+150,(u,b)=>{const s=base(),up=ps?ease(b/280):1,gl=mix(H-V.cr,H,up);let p=REST,hit=1e9;const n2=hs.findIndex(([t1,d])=>b>=t1&&b<t1+d);s.ex=.4;s.ey=.7;
if(b<hs[0][0])p=lerpP({...REST,P:10*(1-up)},ram(1,hs[0][2]),ease(b/(hs[0][0]-40)));
else if(n2>=0){const[t1,d,sw]=hs[n2],z=b-t1,rise=Math.max(160,(d-V.sk-V.pr)*.5),t2=Math.max(60,d-V.sk-V.pr-rise),t3=t2+V.sk,t4=t3+V.pr,nx=hs[n2+1];
if(z<t2)p=ram(1+.06*sin(PI*z/t2),sw);else if(z<t3)p=ram(1-Math.pow((z-t2)/V.sk,2),sw);else if(z<t4){p=ram(0,sw);p.P+=2.5*sin(PI*(z-t3)/V.pr);}
else{const v=ease((z-t4)/Math.max(1,d-t4));p=nx?ram(v,mix(sw,nx[2],v)):lerpP(ram(0,sw),REST,v);}if(z>=t3)hit=z-t3;}
if(hit<240)s.hit=[hit/240,34.6+.2*V.bf];s.tail=hit<220?9*(1-hit/220):-8*(1-up);setP(s,p);put(s,gl,[0,1].map(i=>[ps?mix(ps[i],BX[i],up):BX[i],gl,0]));},{busy:1,start(){ps=post;post=null;}});}
function tugP(e,tr){const P=34-5*e,ox=1-17*e+tr,oy=H-6+4*e-tr*.4,nb=tors(P,ox,oy,[18,-84]),want=mix(31,37,Math.min(1,e));let R=60,bd=1e9;
for(let a=66;a<=100;a+=.5){const b=rot(BK,a/DEG),d=Math.abs(Math.hypot(TXG-b[0]-nb[0],H+3-b[1]-nb[1])-want);if(d<bd){bd=d;R=a;}}const b=rot(BK,R/DEG);return{P,ox,oy,hc:[TXG-b[0],H+3-b[1]],R};}
function tug(){const pl=[],N=ri(2,V.tn);let e=900;for(let i=0;i<N;i++){const L=i===N-1,d=V.tl2*1000*(L?1.4:rnd(.9,1.1));pl.push([e,d,L?1.1:rnd(.6,.9)]);e+=d+(L?0:V.tg*1000*rnd(.7,1.3));}const ge=e,g0=520,up=lerpP(REST,tugP(0,0),.55);
return seg('咬住拽',ge+1900,(u,b)=>{const s=base();let p,hit=1e9;s.tail=0;s.ex=.4;s.ey=.7;busy=b<ge+250;if(!busy&&kw){kw=false;kT=T;}
if(b<g0)p=lerpP(REST,up,sg(0,470,b));else if(b<g0+130)p=lerpP(up,tugP(0,0),Math.pow((b-g0)/130,2));
else if(b<ge){let e=0;for(const[t1,d,m]of pl)if(b>=t1&&b<t1+d){const z=(b-t1)/d;e=m*(m>1?ease(z/.45):z<.45?ease(z/.45):z<.72?1:1-ease((z-.72)/.28));}p=tugP(e,e>.45?sin(b/17)*1.1*e:0);s.tail=-14*e;s.bw=2*e;s.bl=Math.max(s.bl,.35*e);}
else{const z=b-ge,k=V.tb/14,bk={P:-V.tb,ox:-10*k,oy:2,hc:[36-22*k,-110-6*k],R:-22*k};p=z<130?lerpP(tugP(1.1,0),bk,ease(z/130)):lerpP(REST,bk,Math.exp(-(z-130)/260)*cos((z-130)/95));if(z>900)p=lerpP(REST,{P:8,ox:0,oy:0,hc:[46,-100],R:22},sg(900,1150,z)*(1-sg(1500,1750,z)));}
if(b>=g0+130)hit=b-g0-130;if(b>=ge)hit=b-ge;if(hit<240)s.hit=[hit/240,TXG];if(hit<200)s.tail+=5*(1-hit/200);setP(s,p);put(s,H,plant(H));},{busy:1});}
const COR=i=>[92,124][i]*S;
function corner(kind){let p0,p1,f0,f1,to;const TC=200,TF=kind==='hopUp'?420:330,TL=260;
return seg(kind==='up'?'跳上侧边':kind==='down'?'跳回底边':'跳到上面的屏幕',TC+TF+TL,(u,b)=>{const s=base(),C=12;s.ex=1;
if(b<TC){const v=ease(b/TC);s.th=8*v;s.tail=4*v;put(s,H-C*v,plant(H-C*v));}
else if(b<TC+TF){const z=(b-TC)/TF,a=4*z*(1-z),e=ease(z),nv=[-.7*w.ws,-.7],bg=(kind==='hopUp'?90:52)*S*a;s.p=[mix(p0[0],p1[0],z)+nv[0]*bg*(kind==='hopUp'?.3:1),mix(p0[1],p1[1],z)+nv[1]*bg];s.phi=mix(f0,f1,e);s.gl=mix(H-C,H+4,ease(z*3));s.th=mix(mix(8,-10,ease(z*3)),4,z);s.tail=16*a;s.ts=14+22*a;s.feet=BX.map((x,i)=>[x+(i?6:-4)*a,s.gl-13*a,30*a*(z<.6?1:.2)]);show(s);}
else{const z=(b-TC-TF)/TL;if(w.fl){w.fl=0;to();}const v=z<.35?ease(z/.35):1-ease((z-.35)/.65),gl=z<.35?mix(H+4,H-C*.8,v):H-C*.8*v;s.phi=phi();s.th=z<.35?mix(4,10,v):10*v;s.tail=-7*v;put(s,gl,plant(gl));}},
{air:1,start(){w.fl=1;const i=w.side;if(kind==='up'){w.ws=w.sx;const X=wx(i,w.ws);p1=[X,fy(i)-COR(1)];f1=-90*w.ws;to=()=>{w.wall=true;w.h=COR(1);};}
else if(kind==='down'){const a=wx(i,w.ws)-w.ws*COR(1);p1=[a,fy(i)];f1=0;to=()=>{w.wall=false;w.a=a;};}
else{const X=wx(i,w.ws)-w.ws*30*S,j=above(i,X);if(j<0){this.d=1;this.f=()=>{idle(base());};w.fl=0;return;}p1=[X,fy(j)];f1=0;to=()=>{w.wall=false;w.side=j;w.a=X;};}
p0=pos();f0=phi();}});}
function jump(){let a0,b0,dh,A,Bq,ya,ns,dur;const C=V.xc;
const an=(s,fb,y,gl,feet)=>{s.x=fb-w.sx*S*8.5;s.y=y;s.gl=gl;s.feet=feet;show(s);};
return[still('看准对面',V.xl*1000,u=>{const j=lat(w.side,w.sx),r=j<0?0:fy(w.side)-fy(j);hd.ex=ease(u*4);hd.ey=(r>5?-.7:r<-5?.8:0)*ease(u*4);},{end(){hd.ex=hd.ey=0;}}),
seg('跨屏幕跳',230,u=>{const s=base(),v=ease(u/.8);s.th=.7*C*v;s.tail=5*v;s.ex=1;s.hc=[36-2*v,-110+4*v];put(s,H-C*v,plant(H-C*v));}),
seg('跨屏幕跳',90,u=>{const s=base(),v=u*u*.4+u*.6,gl=mix(H-C,H+7,v);s.th=mix(.7*C,-15,v);s.tail=mix(5,13,v);s.ex=1;s.ts=mix(14,30,u);s.hc=[mix(34,40,v),mix(-106,-112,v)];s.p=[w.a+w.sx*S*12*v,fy(w.side)];s.gl=gl;s.feet=plant(gl,12*v);show(s);},{air:1}),
seg('跨屏幕跳',1,u=>{const s=base(),up=A*u-Bq*u*u,fb=mix(a0,b0-w.sx*S*8,u);s.th=u<.5?mix(-15,-3,ease(u*2)):mix(-3,11,ease(u*2-1));s.tail=mix(13,9,ease(u));s.ts=14+34*sin(PI*Math.min(1,.25+u*.75));s.ex=1;s.ey=u>.4?.6:0;s.hc=[40,mix(-112,-108,u)];
const r1=ease(u/.35),r2=ease((u-.5)/.45),ft=BX.map((b,i)=>[mix(mix(b-12,-12+i*13,r1),b+8+6*sin(PI*r2),r2),mix(mix(H+7,H-15,r1),H+4,r2),mix(mix(30,48,r1),-22*sin(PI*r2),r2)]);if(Math.abs(dh)>200*S){const o=ease(u/.12)*(1-ease((u-.8)/.2));s.F=1-o;s.an=45;s.w=wp(V.dn/100+u*Math.max(1,Math.round(dur/1000*V.fv)));}an(s,fb,ya-up,H,ft);},
{air:1,start(){ns=lat(w.side,w.sx);if(ns<0){this.d=1;Q=[];ns=w.side;b0=w.a;A=Bq=0;ya=fy(ns)-S*(99+H);a0=w.a;return;}ya=fy(w.side)-S*(99+H);const yb=fy(ns)-S*(96+H);a0=w.a+w.sx*S*12;b0=w.sx>0?scr[ns].x0+V.xb*S:scr[ns].x1-V.xb*S;dh=ya-yb;const Hm=Math.max(0,dh)+V.xh*S,m=4*Hm-2*dh;Bq=(m+Math.sqrt(Math.max(0,m*m-4*dh*dh)))/2;A=Bq+dh;dur=this.d=V.xt*Math.sqrt(Bq/(4*V.xh*S));},end(){w.side=ns;w.a=b0;}}),
seg('跨屏幕跳',330,u=>{const s=base(),C1=C*.85,v=u<.3?ease(u/.3):1-ease((u-.3)/.7),d=-8*(1-ease(u/.35));s.th=u<.3?mix(11,14,u/.3):14*v;s.tail=mix(9,0,ease(u))-10*sin(PI*u)*(1-u);s.ts=mix(23,14,ease(u));s.hc=[36+4*v,-110+2*v];const gl=u<.3?mix(H+4,H-C1,ease(u/.3)):mix(H-C1,H,ease((u-.3)/.7));put(s,gl,plant(gl,d),d);})];}
function escape(kind,x0,y0,dir,side){
const both=kind==='both',E=both?0:V.ex*.5,dl=both?0:V.fd,G=()=>fy(side),yT=()=>G()-S*(92+30),Tf=Math.max(260,V.ft*1000*Math.sqrt(Math.max(20,yT()-y0)/S/237)),N=ri(2,4),[bh,bd]=both?[V.jh,V.jd]:[45,34],hops=[],td=[];
for(let i=0;i<N;i++){const k=(i===0?(both?V.j1:V.k1):i===N-1?(both?V.j2:V.k2):100)/100;hops.push({hh:bh*k,hd:bd*(.4+.6*k),tj:68.6*Math.sqrt(bh*k)});}
let X=34,E0=V.ex*.5,tot=Tf;for(let i=0;i<=N;i++){const e=i?E:E0,tp=i?90:Math.min(90,V.ld*.5),tc=i?dl+110:V.ld-tp,d=i?dl:Math.min(V.fd,tc*.7),g=i?6+(both?0:V.ex*.35):12,lead=i?17+(both?0:V.ex):17+V.ex*.7;td.push({X,e,d,tc,tp,g,f1:X+lead,f0:X+(i?-4:8)+g*d/(tc+tp),r0:i?-4:8,r1:lead,gs:i?H+e:30,C:i?V.cr:V.lc});tot+=tc;if(i<N){X+=g+hops[i].hd;tot+=tp+hops[i].tj;}}
const lo=scr[side].x0+124*S,hi=scr[side].x1-124*S,xs=Math.max(lo,Math.min(hi,x0+dir*S*42))-(x0+dir*S*42),C=V.cr,fT=V.fo*1000,beats=Math.max(1,Math.round(Tf/1000*V.fv-.45)),pe=V.dn/100+beats+.42,lc=td[N],xl=lc.X+lc.g*lc.tc/(lc.tc+lc.tp);
return seg(both?'逃跑，并脚跳':'逃跑，前后脚跳',tot,(u0,t)=>{const s={sx:faceV(),phi:0,k:0,tail:0,hu:V.hu,an:65,F:0,m:1,w:0,th:HANG,ts:35,tt:20,hp:0,G:1,ps:0,bl:lidv()};
const ax=(x,k=1)=>x0+xs*k+dir*S*x;
if(t<Tf){const u=t/Tf,rc=ease((u-.3)/.6),e0=ease((u-.55)/.45),d0=td[0];s.x=ax(34*Math.pow(u,1.5),ease(u));s.y=y0+(yT()-y0)*mix(u*u,u*(1.6-.6*u),.38*u+.1)-3*sin(u*beats*2*PI)*u*(1-u)*4;
s.m=sg(0,Math.min(200,Tf*.3),t);s.w=wp(mix(V.dn/100,pe,u));s.an=mix(65,38,ease(u*1.3));s.th=mix(HANG,-16,ease(u*1.2));s.hu=mix(V.hu,8,ease(u*1.1));s.ts=mix(35,85,ease(u*1.6));s.tt=mix(20,24,u);s.k=t<380?ease(Math.min(t/90,(380-t)/140)):0;s.ey=.6*u;s.G=sg(.3,.85,u);
s.feet=[[mix(6,d0.r0,rc),30-d0.e,14*(1-e0)],[mix(14,d0.r1,e0),mix(30-d0.e,30,e0),mix(14,-14,e0)]];show(s);return;}
const a=t-Tf;s.w=wp(pe);s.an=38;s.F=cl((a-50)/fT);s.hu=mix(8,0,sg(0,400,a));s.ts=mix(85,14,sg(60,60+fT,a));s.tt=mix(24,2,sg(0,450,a));let b=a;const pt=(x,gl)=>{s.gl=gl;s.x=ax(x);s.y=G()-S*(92+gl);show(s);};
for(let i=0;i<=N;i++){const c=td[i],L=i===N,tt=c.tc+c.tp;
if(L||b<tt){if(L)b=Math.min(b,c.tc);const x=c.X+c.g*b/tt,gH=c.gs-c.e,gl=b<c.d?mix(c.gs,gH,b/c.d):b<c.tc?mix(gH,H-c.C,ease((b-c.d)/(c.tc-c.d))):mix(H-c.C,H+6,ease((b-c.tc)/c.tp)),q1=ease(b/c.tc),q2=ease((b-c.tc)/c.tp);
s.th=mix(mix(i?-4:-16,i?10:1,q1),-7,q2);s.tail=(i?-8:-3)*q1*(1-q2);s.hp=i?mix(mix(.55,1,q1),.55,q2):.55*ease(b/tt);s.feet=[[b<c.d?c.r0:c.f0-x,b<c.d?gH:gl,0],[c.f1-x,gl,-14*(1-cl(b/70))]];pt(x,gl);return;}
b-=tt;const h=hops[i],nx=td[i+1];
if(b<h.tj){const u=b/h.tj,arc=4*u*(1-u),x=c.X+c.g+h.hd*u,gl=mix(H+6,H+nx.e,u)+h.hh*arc,v=ease(u),tk=both?7*arc:3*arc,lu=ease((u-.35)/.65);s.th=mix(-7,-4,u)-3*arc;s.tail=8*arc;s.hp=.55;
s.feet=[[mix(c.f0-c.X-c.g,nx.r0,v),mix(H+6,H,u)-tk,26*arc],[mix(mix(c.f1-c.X-c.g,17,ease(u*1.8)),nx.r1,lu),mix(H+6,H+nx.e,u)-tk,mix(26*arc,-14,both?0:lu)]];pt(x,gl);return;}b-=h.tj;}},
{air:1,start(){w.side=side;w.wall=false;w.sx=dir;},end(){w.a=x0+xs+dir*S*(xl+8.5);post=[lc.f0-xl,lc.f1-xl];face=dir;}});}
let face=1,want=1;const faceV=()=>(face<0?-1:1)*Math.max(.1,Math.abs(face));
function grab(){const s=snap,st=snapFrom(s);fade=null;
const nn=ri(2,V.mx),list=[];let pv=V.s1;for(let i=0;i<nn;i++){const u=i/(nn-1);pv=Math.max(V.s2,Math.min(pv,i?mix(V.s1,V.s2,u)+rnd(-4,3):V.s1));list.push({v:pv,b:i===nn-1?2:Math.max(3,Math.round(V.bn*(1-.45*u)+rnd(-1,1)))});}
held={st,t0:T,x:st.nx,y:st.ny,vx:0,th:0,om:0,env:0,ph:0,i:-1,list,s:'wait',at:T+500,c0:T+80,cn:T+V.ci*1000*rnd(.8,1.8)};
face=want=s.sx<0?-1:1;mode='held';Q=[];cur=null;post=null;busy=kw=false;kT=-1e9;hd.y=hd.ro=hd.ex=hd.ey=0;alert=true;}
function hang(dt){const a=held,g=ease((T-a.t0)/260);const sd=at(mx,my),q0=scr[sd];let tx=mx,ty=my+14*S;if(!near(sd,-1,my))tx=Math.max(q0.x0+100*S,tx);if(!near(sd,1,my))tx=Math.min(q0.x1-100*S,tx);ty=Math.max(q0.top+30*S,Math.min(q0.fl-156*S,ty));a.sd=sd;
const ox=a.x,ov=a.vx;a.x+=(tx-a.x)*Math.min(1,dt*.02);a.y+=(ty-a.y)*Math.min(1,dt*.02);a.vx=(a.x-ox)/Math.max(1,dt);
const r=(a.x-q0.x0)/(q0.x1-q0.x0);if(r<.4)want=1;else if(r>.6)want=-1;face+=Math.max(-dt/110,Math.min(dt/110,want-face));
let goal=0,sp=V.s2/100;if(a.s==='wait'&&T>=a.at){a.i++;a.s='flap';a.ph=V.dn/100;a.end=a.ph+a.list[a.i].b;}
if(a.s==='flap'){const c=a.list[a.i],L=a.i===a.list.length-1;sp=c.v/100;goal=L?.72:1;a.ph+=dt/1000*V.sp*sp;if(a.ph>=a.end){goal=0;if(L)a.s='done';else{a.s='wait';a.at=T+V.ri*1000*rnd(.7,1.5);}}}
a.env+=(goal-a.env)*Math.min(1,dt*(goal>a.env?.007:.004)*(.5+sp*.6));if(a.env<.004)a.env=0;if(a.s!=='flap'&&a.env>0)a.ph+=dt/1000*V.sp*sp*.5*a.env;
const wv=wp(a.ph),m=a.env;a.om+=(-a.th*.00009-a.om*.004+(a.vx-ov)*.35*(face<0?-1:1))*dt;a.om=Math.max(-.5,Math.min(.5,a.om));a.th+=a.om*dt;a.th=Math.max(-45,Math.min(45,a.th));
if(T>a.cn){a.c0=T;a.cn=T+V.ci*1000*rnd(.5,1.7);}const ct=T-a.c0,o=-cos(2*PI*(wv-.06))*m,am=V.ba/100,na=-V.hu*.45/DEG,hc=[18+18*cos(na)+26*sin(na),-84+18*sin(na)-26*cos(na)],st=a.st;
const s={sx:faceV(),phi:mix(st.phi||0,0,g),x:a.x,y:a.y,gl:H,th:mix(st.th,HANG+o*am*45*V.br/100+a.th,g),bx:mix(st.bx||0,-o*am*40*V.bt/100,g),by:mix(st.by||0,0,g),hc:[mix(st.hc[0],hc[0],g),mix(st.hc[1],hc[1],g)],R:mix(st.R,-V.hu,g),ps:mix(st.ps||0,0,g),ro:mix(st.ro||0,0,g),lg:cos(2*PI*(wv-.2))*m*am*12-a.th*.8,tail:mix(st.tail||0,5*cos(2*PI*(wv-.24))*m,g),
F:mix(st.F,0,g),w:g<1&&st.F>.5?.5:wv,m,an:65,ts:mix(st.ts,mix(V.rts,V.ts,ease(m)),g),tt:mix(st.tt,mix(V.rtt,V.tt,ease(m)),g),hp:mix(st.hp,0,g),feet:st.feet,G:1-g,k:ct>=0&&ct<480?ease(Math.min(ct/110,(480-ct)/150)):0,ex:sin(T/900)*sin(T/340),ey:.5*sin(T/790),bl:lidv()};
say(a.s==='done'?'被抓着，认命了':a.s==='flap'?'被抓着，挣扎':'被抓着');show(s);}
function drop(kind){if(mode!=='held')return;const k=kind||(hit100(V.pb)?'both':'split'),a=held;mode='free';mood();w.wall=false;
Q=[escape(k,a.x,a.y,want,a.sd==null?at(a.x,a.y):a.sd)];if(k==='both')Q.push(peck(ri(2,V.pn)),...headTo(1),look(hold(),'回头看'),...headTo(0),peck(ri(1,3)));else Q.push(walk(73,'走两步'),peck(2),look(hold()*.6),...headTo(1),look(hold(),'回头看'),...headTo(0),look(hold()*.6));
Q.push(seg('',1,()=>{idle(base());},{end(){alert=false;noTug=1;}}));}
const edge=()=>lat(w.side,w.sx)>=0,room=m=>(w.sx>0?scr[w.side].x1-w.a:w.a-scr[w.side].x0)-m;
const act=k=>act0(k);
function act0(k){mood();lastAct=k;if(noTug&&k!=='tug')noTug--;return k==='peck'?[peck(ri(2,V.pn))]:k==='tug'?hookTug()?[still('站着',60)]:[tug()]:k==='back'?[look(hold()*.4),...backLook()]:k==='tilt'?[look(hold()*.4),...tilts(),look(hold()*.3)]:[look(hold()*1.3,'站着')];}
function choose(wall){let o=[['peck',V.wP],['tug',noTug?0:V.wT],['back',V.wB],['tilt',V.wO],['stand',V.wS]].filter(([k,v])=>v>0&&!(wall&&(k==='peck'||k==='tug')));if(o.length>1)o=o.filter(([k])=>k!==lastAct);if(!o.length)return[look(600,'站着')];let r=Math.random()*o.reduce((a,b)=>a+b[1],0);for(const[k,v]of o)if((r-=v)<=0)return act(k);return act(o[0][0]);}

const legWalk=()=>V.wk*rnd(.5,1.5)*V.wv;
function climb(){const Ht=fy(w.side)-scr[w.side].top,X=wx(w.side,w.sx)-w.sx*30*S,over=above(w.side,X)>=0&&hit100(V.pj),mx1=Math.max(220*S,(Ht-140*S)*V.ch/100),h=over?Ht-100*S:rnd(Math.min(200*S,mx1),mx1),o=[corner('up')];
let up=Math.max(0,(h-COR(1))/S),r=up;while(r>0){const d=r<120?r:Math.min(r,legWalk());o.push(walk(d,'往上爬'));r-=d;if(r>0||hit100(50))o.push(...choose(true));}
if(over){o.push(look(400,'看看上面'),corner('hopUp'));return o;}
o.push(...turn());r=up+(COR(1)-COR(0))/S;while(r>0){const d=r<120?r:Math.min(r,legWalk()*1.6);o.push(walk(d,'往下走'));r-=d;if(r>0&&hit100(50))o.push(...choose(true));}o.push(corner('down'));return o;}
function dropDown(j){const x=w.a;return[still('往下看',600,u=>{hd.ey=ease(u*4);},{end(){hd.ey=0;}}),{nm:'跳到下面的屏幕',d:1,f(){},air:1,start(){const st=snapFrom(snap),e=escape('both',st.nx,st.ny,w.sx,j);this.d=e.d;this.f=e.f;this.end=e.end;face=want=w.sx;fade={st,t0:T};e.start();}},look(700)];}
const goClimb=()=>[walk(room(COR(0))/S),...climb()],goJump=()=>[walk(room(V.xa*S)/S),...jump()];
let yl=false,rdy=false;
function home(){const o=upw()?[...turn()]:[];o.push(walk((w.h-COR(0))/S,'往下走'),corner('down'));return o;}
let hookTug=()=>false,tgt=null,arr=false;
function plan(){rdy=false;if(tgt){arr=true;return[still('站着',400)];}if(w.wall&&!yl)return home();if(yl){if(w.wall)return home();if(hd.y>.02)return headTo(0);if(Math.abs(hd.ro)>.5){const a=hd.ro;return[still('歪头',V.td,u=>{hd.ro=a*(1-ease(u));},{end(){hd.ro=0;}})];}rdy=true;return[still('站着',60)];}if(paused)return hit100(35)?tilts():hit100(35)?backLook():[look(rnd(1500,4000),'原地休息')];
if(force){const k=force;force='';if(k==='climb'||k==='jump'){if((k==='climb')===edge()){const o=lat(w.side,-w.sx)>=0;if(o!==(k==='jump'))return act('stand');force=k;return turn();}return k==='climb'?goClimb():goJump();}noTug=0;if((k==='peck'||k==='tug')&&room(0)<96*S){force=k;return turn();}return act(k);}
const D=legWalk()*S,nr=room(96*S);if(D>=nr){if(edge()){if(hit100(V.pj))return goJump();}else if(hit100(V.pc))return goClimb();return[walk(nr/S),...turn()];}
const o=[walk(D/S)],j=below(w.side,w.a+w.sx*D);if(j>=0&&hit100(V.pj*.25)){o.push(...dropDown(j));return o;}
o.push(...choose(false));if(hit100(V.pt))o.push(...turn());return o;}
// ---- 屏幕之间的关系 ----
const lap=(a0,a1,b0,b1)=>Math.min(a1,b1)-Math.max(a0,b0);
function near(i,d,y){if(!links)return false;const a=scr[i];return scr.some((b,j)=>j!==i&&Math.abs(d>0?a.b.x+a.b.width-b.b.x:b.b.x+b.b.width-a.b.x)<=2&&y>b.b.y&&y<b.b.y+b.b.height);}
function lat(i,d){if(!links)return -1;const a=scr[i];return scr.findIndex((b,j)=>{if(j===i||Math.abs(d>0?a.b.x+a.b.width-b.b.x:b.b.x+b.b.width-a.b.x)>2)return false;const hi=Math.min(a.fl,b.fl),k=150*S;return hi-k>=a.b.y&&hi-k>=b.b.y&&hi<=Math.max(a.fl,b.fl)&&lap(a.b.y,a.b.y+a.b.height,b.b.y,b.b.y+b.b.height)>k;});}
const inx=(b,x)=>x>b.x0+124*S&&x<b.x1-124*S;
function above(i,x){if(!links)return -1;const a=scr[i];return scr.findIndex((b,j)=>j!==i&&Math.abs(b.b.y+b.b.height-a.b.y)<=2&&x>b.x0+20*S&&x<b.x1-20*S);}
function below(i,x){if(!links)return -1;const a=scr[i];return scr.findIndex((b,j)=>j!==i&&Math.abs(a.b.y+a.b.height-b.b.y)<=2&&inx(b,x));}
function at(x,y){let k=0,bd=1e9;scr.forEach((s,i)=>{const b=s.b,dx=Math.max(b.x-x,0,x-b.x-b.width+1),dy=Math.max(b.y-y,0,y-b.y-b.height+1),d=Math.hypot(dx,dy);if(d<bd){bd=d;k=i;}});return k;}
let mx=0,my=0,press=0,paused=false;
const now=()=>performance.now(),long=()=>press&&now()-press>250;
function tick(dt){T+=dt;if(mode==='held'){hang(dt);return;}
if(face!==want)face+=Math.max(-dt/110,Math.min(dt/110,want-face));
const slow=kv()>0||long();ws+=((slow?0:1)-ws)*Math.min(1,dt*.014);
let g=0;while(!cur&&g++<4){if(!Q.length)Q=plan();cur=Q.shift();cur.t=0;if(typeof cur.d==='function')cur.d=cur.d();if(cur.start)cur.start();cur.d=Math.max(1,cur.d);busy=!!cur.busy;if(!busy&&kw){kw=false;kT=T;}}
cur.t=Math.min(cur.d,cur.t+dt*(cur.walk?ws:1));const c=cur;c.f(c.t/c.d,c.t);say(c.nm);if(c.t>=c.d){if(c.end)c.end();if(cur===c)cur=null;}}
function fallIn(i,x){const s=scr[i];mode='free';press=0;held=null;fade=null;cur=null;alert=false;post=null;busy=kw=false;hd.y=hd.ro=hd.ex=hd.ey=0;w.wall=false;w.side=i;x=Math.max(s.x0+150*S,Math.min(s.x1-150*S,x==null?(s.x0+s.x1)/2:x));want=face=x<(s.x0+s.x1)/2?1:-1;Q=[escape('both',x,s.top+20*S,want,i),look(900)];}
function hit(){const s=snap;if(!s)return false;let x=mx,y=my,o=s.p||[s.x,s.y];const a=-(s.phi||0)/DEG,v=rot([x-o[0],y-o[1]],a),sg0=s.sx<0?-1:1;const lx=v[0]/(S*sg0)+(s.p?6.5:-2),ly=v[1]/S+(s.p?s.gl:-92),hc=hcOf(s),m=5/S;
return Math.hypot(lx-hc[0],ly-hc[1])<30+m||Math.abs(lx-hc[0]-((s.ps||0)>90?-40:40))<30+m&&Math.abs(ly-hc[1]-6)<20+m||Math.hypot((lx+4)/(52+m),(ly+58)/(42+m))<1||(lx<-20&&lx>-120-m&&Math.abs(ly+44+(lx+34)*.45)<20+m)||(Math.abs(lx-6)<18+m&&ly>-30&&ly<16+m);}
return{
 setSnap(s){snap=s;},pressedFor:()=>press?now()-press:0,ready:()=>rdy&&mode==='free'&&!w.wall,calm:()=>mode==='free'&&!alert&&!(cur&&cur.air),ground:()=>({i:w.side,x:w.wall?wx(w.side,w.ws):w.a,dir:w.sx<0?-1:1,wall:w.wall}),
 caw,onTug(f){hookTug=f;},arrived:()=>arr&&w.wall&&mode==='free',stopGo(){tgt=null;arr=false;},wallAt:()=>({i:w.side,ws:w.ws,h:w.h}),
 climbTo(ws,h){tgt={ws,h};arr=false;Q=[look(150)];if(w.sx!==ws)Q.push(...turn());const d0=()=>Math.max(0,(ws>0?scr[w.side].x1-w.a:w.a-scr[w.side].x0)-COR(0))/S;Q.push(walk(d0(),'走到侧边'),corner('up'),walk(Math.max(0,(h-COR(1))/S),'往上爬'));},
 placeWall(i,ws,h){mode='free';held=null;tgt=null;arr=false;alert=false;post=null;busy=kw=false;hd.y=hd.ro=hd.ex=hd.ey=0;w.side=i;w.wall=true;w.ws=ws;w.h=Math.max(COR(1),h);w.sx=ws;face=want=ws;fade=snap&&snap.p?{st:snapFrom(snap),t0:T}:null;cur=null;yl=false;rdy=false;Q=[look(500)];},
 yield(v){if(v===yl)return;yl=v;rdy=false;if(v&&!(cur&&/跨屏幕跳|看准对面|逃跑|跳到下面|往下看/.test(cur.nm))&&!Q.some(q=>/跨屏幕跳|逃跑|跳到下面/.test(q.nm))&&!alert){Q=[];if(cur&&cur.walk)cur.stop=1;}},
 place(i,x,dir){tgt=null;arr=false;mode='free';held=null;cur=null;Q=[look(rnd(300,900))];alert=false;post=null;busy=kw=false;hd.y=hd.ro=hd.ex=hd.ey=0;w.side=i;w.wall=false;w.a=x;w.sx=dir;face=want=dir;kT=-1e9;fade=snap&&snap.p?{st:snapFrom(snap),t0:T}:null;yl=false;rdy=false;},
 step(dt){let d=Math.min(50,dt);if(press&&mode==='free'&&snap&&now()-press>=2000)grab();while(d>0){const e=Math.min(16,d);tick(e);d-=e;}return snap;},
 cursor(x,y){mx=x;my=y;},hit,
 down(){if(!press&&mode==='free')press=now();},
 up(){if(!press)return;press=0;if(mode==='held')drop();else caw();},
 cancel(){if(!press)return;press=0;if(mode==='held')drop();},
 get pressed(){return !!press;},get held(){return mode==='held';},get label(){return label;},
 screens(list,all){const id=scr[w.side]&&scr[w.side].id;links=all;scr=list;const i=list.findIndex(s=>s.id===id);if(i<0){fallIn(Math.max(0,list.findIndex(s=>s.primary)));return;}w.side=i;const s=list[i];if(mode==='free'){if(!w.wall)w.a=Math.max(s.x0+92*S,Math.min(s.x1-92*S,w.a));else w.h=Math.min(w.h,s.fl-s.top-92*S);}},
 fallIn,set(o){if(o.size&&o.size!==S){S=o.size;if(mode==='free'&&scr.length){fallIn(w.side,w.wall?wx(w.side,w.ws):w.a);}}if(o.paused!=null&&o.paused!==paused){paused=o.paused;if(paused&&mode==='free'&&!w.wall&&!(cur&&cur.air)){Q=[];if(cur&&cur.walk)cur.stop=1;}}for(const k in o)if(k in V)V[k]=o[k];},
 force(k){if(mode!=='free')return;force=k;if(!w.wall&&!(cur&&cur.air)){Q=[];alert=false;if(cur&&cur.walk)cur.stop=1;}},
 _:{w,V,get cur(){return cur;},get scr(){return scr;},plan:k=>{Q=k==='climb'?goClimb():goJump();cur=null;},grab,lat,above,below},
};

})();
;const OldSnail=(()=>{

// 蜗牛二号的大脑：算位置、姿势，并直接生成这一帧的 SVG。由 s2/split3.py 从预览版 snail2.js 生成
const n=v=>v.toFixed(2),cl=u=>Math.max(0,Math.min(1,u)),ease=u=>{u=cl(u);return u*u*(3-2*u);},mix=(a,b,u)=>a+(b-a)*u,sin=Math.sin,cos=Math.cos,PI=Math.PI,DEG=180/PI,rnd=(a,b)=>a+Math.random()*(b-a),hyp=Math.hypot;
const V={xp:50,wb2:32,lg:42,S:.6,sp:20,wv:9,ew:10,rt:.45,et:1.8,ws:8,cm:2,kf:5,sw:3.5,fr:1.5,ro:80,gv:2600,bo:35,wb:60,th:100,pw:50,br:100,gw:30,pu:26,dr:22,dh:0,pl:100};
const CM=40,R=31,BODY='#DDB491',LINE='#A87A5C',FOOT='#F0D6BB',SH='#B8743C',SD='#6E3E21',SL='#E3AE6C';
let scr=[];const SCR=()=>scr;
/* ---------- 画 ---------- */
const spiral=(()=>{let d='';const N=90;for(let i=0;i<=N;i++){const u=i/N,a=.62+u*2.55*2*PI,r=R*.985*Math.pow(1-u,.92);d+=(i?'L':'M')+n(cos(a)*r)+' '+n(sin(a)*r);}return d;})();
const band=(()=>{let d='';const N=60;for(let i=0;i<=N;i++){const u=i/N,a=1+u*1.75*2*PI,r=R*.985*Math.pow(1-(u*1.75+.06)/2.55,.92)*.83;d+=(i?'L':'M')+n(cos(a)*r)+' '+n(sin(a)*r);}return d;})();
const ribs=(()=>{let d='';for(let i=0;i<22;i++){const a=1.1+i*.262,r=R*(.97-.0*i),k=.985*Math.pow(1-(a+2*PI-.62)/(2.55*2*PI),.92)*R;d+=`M${n(cos(a)*r)} ${n(sin(a)*r)}Q${n(cos(a+.13)*(r+k)/2)} ${n(sin(a+.13)*(r+k)/2)} ${n(cos(a)*k)} ${n(sin(a)*k)}`;}return d;})();
const SHELL=`<circle r="${R}" fill="${SH}"/><path d="${ribs}" fill="none" stroke="${SD}" stroke-width="1" opacity=".35"/><path d="${band}" fill="none" stroke="${SL}" stroke-width="5" stroke-linecap="round" opacity=".75"/><path d="${spiral}" fill="none" stroke="${SD}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><circle r="${R}" fill="none" stroke="${SD}" stroke-width="2.2"/><path d="M-21 -15A26 26 0 0 1 -4 -25.5" fill="none" stroke="#FFF1DC" stroke-width="3.5" stroke-linecap="round" opacity=".7"/>`;
const LIP=`<path d="M8 30.5C20 30 30 21 31.5 8C34 14 34 27 25 32C19 35 11 34 8 30.5Z" fill="${SL}" stroke="${SD}" stroke-width="1.8" stroke-linejoin="round"/>`;
const HOLE=`<path d="M10 30C20 29 28 21 30.5 11C30 22 24 31 14 32Z" fill="#4A2A18"/>`;
const PT=[[-64,-1],[-55,-4.5],[-46,-8],[-35,-12.5],[-24,-16],[-11,-18.5],[2,-20],[13,-20.3],[24,-20.5],[35,-27],[43,-40],[53,-43],[61,-35],[60,-22],[54,-10],[53,-1],...Array.from({length:14},(_,i)=>[47-i*7.6,0])];
function closed(p){let d=`M${n(p[0][0])} ${n(p[0][1])}`;const N=p.length;for(let i=0;i<N;i++){const a=p[(i+N-1)%N],b=p[i],c=p[(i+1)%N],e=p[(i+2)%N],k=.17;d+=`C${n(b[0]+(c[0]-a[0])*k)} ${n(b[1]+(c[1]-a[1])*k)} ${n(c[0]-(e[0]-b[0])*k)} ${n(c[1]-(e[1]-b[1])*k)} ${n(c[0])} ${n(c[1])}`;}return d+'Z';}
// e 身体伸出多少，b 缩成肉球多少，g 壳长了多少，up 被往外拔的距离，dr 悬空下垂，sq 压扁
const cen=(e,g,up=0)=>[mix(0,-9,ease(e)),mix(-R,-R*g*.82-17,ease(e))-up];
function snailSvg(s){
const{e,b,g,ph=0,up=0,dr=0,rot=0,lx=0,ly=0,wob=0,shake=0}=s,bs=mix(.78,1,g),eT=ease((e-.15)/.85),eH=ease((e-.05)/.8),eS=ease((e-.55)/.45)*(1-b),C=cen(e,1,up),A=[9,-8-up*.6];
const pts=PT.map(([x,y],i)=>{let k=x>10?eH:eT;const w=s.mv||0,wx=x*(1+w*V.wv/100*sin(ph+x*.03)),lift=y<-3?up*(y<-14?.75:.35)*(1-Math.min(1,Math.abs(x-0)/70)*.6):0;
let X=mix(A[0],wx*bs,k),Y=mix(A[1],y*bs-lift,k);if(dr){const t=(X+6)/58;Y+=dr*t*t*(.8+.2*sin(ph+t*3))+dr*.12*sin(ph*1.3+x*.05);X*=1-.1*dr/40;}
if(b>0){const a=PI+(i/PT.length)*2*PI,bx=cos(a)*18,by=-13+sin(a)*13*(1+.03*sin(ph*3));X=mix(X,bx+shake,b);Y=mix(Y,Math.min(0,by*1.02),b);}return[X,Y];});
const raw=pts.map(p=>[...p]),BD=s.bd&&b<.99?s.bd:null;let hT='',sc=null;
if(BD){const HX=46*eH,hf=BD.frame(HX,-14*eH);hT=`translate(${n(hf.x)} ${n(hf.y)}) rotate(${n(hf.a)}) translate(${n(-HX)} ${n(14*eH)})`;const hq=(x,y)=>{const c=S0(x-HX,y+14*eH,hf.a);return[hf.x+c[0],hf.y+c[1]];};
if(g>.015&&!(b>0)){const c0=g>.995?C[1]:mix(-R*g,-17*bs-R*g*.8-up,ease(e));sc=BD.shell(C[0],c0,R*g);sc.c0=c0;}
pts.forEach((p,i)=>{const[ox,oy]=PT[i],hd=ox>30&&oy<-8?cl((ox-30)/9)*cl((-oy-8)/6):0;let q1=BD.map(p[0],p[1]);if(hd){const h=hq(p[0],p[1]);q1=[mix(q1[0],h[0],hd),mix(q1[1],h[1],hd)];}
if(sc&&oy<-10&&ox<30){const o=S0(p[0]-C[0],p[1]-sc.c0,sc.a),k=.85*cl((-oy-9)/7)*cl((30-ox)/8)*eT*Math.min(1,g*2);q1=[mix(q1[0],sc.x+o[0],k),mix(q1[1],sc.y+o[1],k)];}
pts[i]=b>0?[mix(q1[0],p[0],b),mix(q1[1],p[1],b)]:q1;});}
const HG=t=>hT&&b<.5?`<g transform="${hT}">${t}</g>`:t;
let o='';const hd=raw[10],hd2=raw[11],fr=raw[13];
const stalk=(p,dx,L,bk)=>{const l=L*eS*bs,sw=sin(ph*.7+(bk?1:0))*V.ew*.35,ex=p[0]+(dx+sw+lx*7)*eS,ey=p[1]+4-l+ly*4*eS+dr*.25*eS;if(eS<.03)return'';return`<path d="M${n(p[0])} ${n(p[1]+5)}Q${n(p[0]+dx*.25)} ${n(p[1]-l*.5)} ${n(ex)} ${n(ey)}" fill="none" stroke="${LINE}" stroke-width="${bk?6.2:7}" stroke-linecap="round"/><path d="M${n(p[0])} ${n(p[1]+6)}Q${n(p[0]+dx*.25)} ${n(p[1]-l*.5)} ${n(ex)} ${n(ey)}" fill="none" stroke="${BODY}" stroke-width="${bk?3.6:4.4}" stroke-linecap="round"/><circle cx="${n(ex)}" cy="${n(ey)}" r="${n(5.2*Math.min(1,eS*1.4))}" fill="#33241D"/><circle cx="${n(ex+1.5+lx*1.5)}" cy="${n(ey-1.7+ly)}" r="1.5" fill="#fff"/>`;};
seen={pts:pts.map(p=>[p[0],p[1]]),sh:sc?[sc.x,sc.y]:C,hd:BD&&hT?null:hd,e,b,g};
const showB=Math.max(e,b)>.02;
if(showB){o+=HG(stalk([hd2[0]-1,hd2[1]],11,27,1));
const f1=eS>.05?`<path d="M${n(fr[0]-1)} ${n(fr[1]-4)}q${n(6*eS)} ${n(1+sin(ph*1.1))} ${n(10*eS)} ${n(5+2*sin(ph*1.1))}" fill="none" stroke="${LINE}" stroke-width="4" stroke-linecap="round"/>`:'';
o+=HG(f1)+`<path d="${closed(pts)}" fill="${BODY}" stroke="${LINE}" stroke-width="1.8" stroke-linejoin="round"/>`;
if(b<.5&&e>.4){const op=((e-.4)/.6*(1-2*b)).toFixed(2),m=(x,y)=>BD?BD.map(x*eT*bs,y):[x*bs,y];let d='';if(dr){const a=pts[29],c=pts[16],w=pts[22];d=`M${n(a[0])} ${n(a[1]-2.6)}Q${n(w[0])} ${n(2*w[1]-(a[1]+c[1])/2-2.6)} ${n(c[0]-2)} ${n(c[1]-2.6)}`;}else for(let x=-46;x<=49;x+=5){const p=m(x*(1+(s.mv||0)*V.wv/100*sin(ph+x*.03)),-2.7);d+=(d?'L':'M')+n(p[0])+' '+n(p[1]);}
o+=`<path d="${d}" fill="none" stroke="${FOOT}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`;
if(s.mv>.05)for(let i=0;i<6;i++){const u=((ph*.09+i/6)%1+1)%1,p=m(mix(-42,44,u),-2.4);o+=`<circle cx="${n(p[0])}" cy="${n(p[1])}" r="2.3" fill="${LINE}" opacity="${n(.4*s.mv*sin(PI*u))}"/>`;}
o+=HG(`<path d="M${n(raw[12][0]-3)} ${n(raw[12][1]+9)}q-4 3 -8 1.4" fill="none" stroke="${LINE}" stroke-width="1.8" stroke-linecap="round" opacity="${op}"/>`);}
o+=HG(stalk([hd[0]+2,hd[1]],4,30,0));
if(b>.4){const op=((b-.4)/.6).toFixed(2);o+=`<g opacity="${op}"><circle cx="${n(3+shake+lx*2)}" cy="-19" r="2.6" fill="#33241D"/><circle cx="${n(12+shake+lx*2)}" cy="-18" r="2.6" fill="#33241D"/><path d="M${n(5+shake)} -11q3 -2.5 6 0" fill="none" stroke="${LINE}" stroke-width="1.7" stroke-linecap="round"/><path d="M${n(-11+shake)} -20q3 -3 6 -3.4" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".6"/></g>`;}}
if(g>.015){const sit=[mix(C[0],-3+shake,b),b?mix(C[1],-24-R*g*.75,b):mix(-17*bs-R*g*.8-up,C[1],g>.995?1:0)];if(g<.995&&e<1&&!b)sit[1]=mix(-R*g,sit[1],ease(e));let sa=0;if(sc){sit[0]=sc.x;sit[1]=sc.y;sa=sc.a;}
o+=`<g transform="translate(${n(sit[0])} ${n(sit[1])}) rotate(${n(rot+wob+sa)}) scale(${n(g)})" opacity="${n(Math.min(1,.45+g))}">${e<.35?HOLE:''}${SHELL}${LIP}</g>`;}
return o;}
const S0=(x,y,a)=>{const r=a/DEG;return[x*cos(r)-y*sin(r),x*sin(r)+y*cos(r)];},norm=a=>((a+180)%360+360)%360-180;
/* ---------- 四边 ---------- */
function track(r,L){const W=r.x1-r.x0,Hh=r.y1-r.y0,arc=L*PI/2,D=[[1,0],[0,-1],[-1,0],[0,1]],len=[W,Hh,W,Hh].map(v=>Math.max(1,v-2*L)),st=[[r.x0+L,r.y1],[r.x1,r.y1-L],[r.x1-L,r.y0],[r.x0,r.y0+L]],co=[[r.x1,r.y1],[r.x1,r.y0],[r.x0,r.y0],[r.x0,r.y1]],total=len.reduce((a,b)=>a+b)+4*arc,md=s=>((s%total)+total)%total,s0=i=>len.slice(0,i).reduce((a,b)=>a+b,0)+i*arc;
return{total,md,at(s){s=md(s);for(let i=0;i<4;i++){const[tx,ty]=D[i];if(s<=len[i])return{x:st[i][0]+tx*s,y:st[i][1]+ty*s,a:-i*90,i};s-=len[i];if(s<=arc||i===3){const th=Math.min(s,arc)/L,nx=ty,ny=-tx;return{x:co[i][0]-tx*L*cos(th)+nx*L*sin(th),y:co[i][1]-ty*L*cos(th)+ny*L*sin(th),a:-i*90-th*DEG,i:th<PI/4?i:(i+1)%4};}s-=arc;}},
near(x,y,only){let b=0,bd=1e9,bi=0;for(let i=0;i<4;i++){if(only!=null&&i!==only)continue;const u=Math.max(0,Math.min(len[i],(x-st[i][0])*D[i][0]+(y-st[i][1])*D[i][1])),d=hyp(x-st[i][0]-D[i][0]*u,y-st[i][1]-D[i][1]*u);if(d<bd){bd=d;b=s0(i)+u;bi=i;}}return{s:b,d:bd,i:bi};}};}
/* ---------- 爬行路线：一条沿着边的折线，转角、台阶、对折都是线上的弯 ---------- */
const DD=[[1,0],[0,-1],[-1,0],[0,1]],line=(r,j)=>j===0?r.y1:j===1?r.x1:j===2?r.y0:r.x0,beg=(r,j)=>[r.x0,-r.y1,-r.x1,r.y0][j],fin=(r,j)=>[r.x1,-r.y0,-r.x0,r.y1][j],alo=(j,x,y)=>x*DD[j][0]+y*DD[j][1];
const ptOn=(r,j,c)=>DD[j][0]?[c*DD[j][0],line(r,j)]:[line(r,j),c*DD[j][1]];
const bfar=(r,j)=>{const b=r.b;return j===0?b.y+b.height:j===1?b.x+b.width:j===2?b.y:b.x;};
function shared(i,j){const s=SCR(),a=s[i],o=[];s.forEach((b,m)=>{if(m===i||Math.abs(bfar(a,j)-bfar(b,(j+2)%4))>2)return;const lo=Math.max(beg(a,j),-fin(b,(j+2)%4)),hi=Math.min(fin(a,j),-beg(b,(j+2)%4));if(hi-lo>120*V.S)o.push({m,lo,hi,gap:Math.abs(line(a,j)-line(b,(j+2)%4))});});return o;}
// 过桥：先转 d1，直走 gap，再转 d2
const over=(h,end,i,jv,d1,j2,d2)=>h.gap>.5?{end,i,j:jv,d:d1,x:1,len:h.gap,then:{i:h.m,j:j2,d:d2,x:1}}:{end,i:h.m,j:j2,d:d1+d2,x:1};
let path=[],forceX=null,lastX='';
const roll=()=>{if(forceX){const f=forceX;return f!=='in';}return Math.random()*100<V.xp;};
// 从边 j 的 c 处往 z 方向走（1 逆时针，-1 顺时针），走到哪儿、接到哪条边
function decide(i,j,c,z,crossed){const r=SCR()[i],L=z>0?fin(r,j):beg(r,j),sh=shared(i,j),jx=(j-z+4)%4;
for(const h of sh){const m=z>0?h.lo:h.hi;if((m-c)*z>1&&(L-m)*z>1){if(forceX!=='fold'&&roll())return over(h,m,i,jx,90*z,jx,0);}
else if(!crossed&&forceX!=='out'){const a=Math.max(h.lo,z>0?c:-1e9)+(z>0?110*V.S:50*V.S),b=Math.min(h.hi,z<0?c:1e9)-(z<0?110*V.S:50*V.S);if(b-a>20&&roll())return over(h,forceX?(z>0?a+20:b-20):rnd(a,b),i,jx,90*z,(j+2)%4,90*z);}}
const jn=(j+z+4)%4,cn=ptOn(r,j,L),cc=alo(jn,...cn);for(const h of shared(i,jn))if(Math.abs((z>0?h.lo:h.hi)-cc)<3&&forceX!=='fold'&&roll()){const q=SCR()[h.m],df=(line(q,j)-line(r,j))*(j===0||j===1?1:-1);return Math.abs(df)<3?over(h,L,i,j,0,j,0):over(h,L,i,j,0,jx,90*z);}
return{end:L,i,j:jn,d:-90*z};}
function setPath(i,j,x,y){const r=SCR()[i],m=6,c=Math.max(beg(r,j)+m,Math.min(fin(r,j)-m,alo(j,x,y)));path=[{i,j,off:c,lo:0,hi:0,th:-90*j,nf:null,nb:null}];k.p=0;k.scr=i;grow1(1);grow1(-1);}
const gpt=(g,c)=>g.ln==null?ptOn(SCR()[g.i],g.j,c):DD[g.j][0]?[c*DD[g.j][0],g.ln]:[g.ln,c*DD[g.j][1]];
function grow1(z){const g=z>0?path[path.length-1]:path[0],e=z>0?'hi':'lo',nx=z>0?'nf':'nb';if(!g[nx]){const d=decide(g.i,g.j,g[e]+g.off,z,g.x);g[e]=d.end-g.off;g[nx]=d;return;}
const d=g[nx],p=gpt(g,g[e]+g.off),s=g[e],h={i:d.i,j:d.j,off:alo(d.j,...p)-s,lo:s,hi:s,th:g.th+d.d,x:d.x,nf:null,nb:null};h[z>0?'nb':'nf']={i:g.i,j:g.j,d:-d.d};if(z>0)path.push(h);else path.unshift(h);
if(d.len){h.ln=DD[d.j][0]?p[1]:p[0];h[e]=s+z*d.len;h[nx]=d.then;return;}const c=decide(h.i,h.j,s+h.off,z,d.x);h[e]=c.end-h.off;h[nx]=c;}
function need(p){const m=170*V.S;let q=0;while(path[path.length-1].hi<p+m&&q++<9)grow1(1);while(path[0].lo>p-m&&q++<18)grow1(-1);while(path.length>1&&path[0].hi<p-400)path.shift();while(path.length>1&&path[path.length-1].lo>p+400)path.pop();}
const segAt=s=>{for(const g of path)if(s<=g.hi)return g;return path[path.length-1];};
const foot=s=>{const g=segAt(s);return gpt(g,s+g.off);};
const ang=(s,w)=>{const a=s-w,b=s+w;let t=0;for(let q=0;q<path.length;q++){const g=path[q],lo=q?g.lo:-1e9,hi=q<path.length-1?g.hi:1e9,o=Math.min(b,hi)-Math.max(a,lo);if(o>0)t+=o*g.th;}return t/(2*w);};
const pathPose=()=>{need(k.p);const f=foot(k.p);return{x:f[0],y:f[1],a:norm(ang(k.p,V.wb2*V.S)),i:segAt(k.p).j};};
const solid=s=>{const g=segAt(s);if(g.ln==null)return g;const q=path.indexOf(g);return path[q+1]||path[q-1];};
function bender(flp){need(k.p);const S=V.S,w=V.wb2*S;if(path.length<2)return null;const span=135*S,g0=segAt(k.p-span),g1=segAt(k.p+span);if(g0===g1)return null;
const F0=foot(k.p),a0=ang(k.p,w),toL=(X,Y)=>{const c=S0(X-F0[0],Y-F0[1],-a0);return[c[0]/S/flp,c[1]/S];},sg=Math.sign(flp),tn=cl((ang(k.p-9*S*flp,w*1.15)-ang(k.p+62*S*flp,w))*sg/90),st=V.lg*sin(tn*PI/2),W=(x,y,w1)=>{if(x>0)x+=st*ease(x/46);const s=k.p+x*S*flp,f=foot(s),a=ang(s,w1||w)/DEG,h=-y*S;return[f[0]+h*sin(a),f[1]-h*cos(a),a*DEG];};
return{map:(x,y)=>{const c=W(x,y);return toL(c[0],c[1]);},frame:(x,y)=>{const c=W(x,y),l=toL(c[0],c[1]);return{x:l[0],y:l[1],a:(c[2]-a0)*sg};},
shell:(x,y,rad)=>{const c=W(x,y,w*1.15),s=k.p+x*S*flp,m=(rad*1.1+1)*S;const c0=[c[0],c[1]];for(let t=0;t<4;t++)for(const g of path){if(g.hi<s-120*S||g.lo>s+120*S)continue;if(g.ln!=null)continue;const A=gpt(g,g.lo+g.off),D=DD[g.j],u=Math.max(0,Math.min(g.hi-g.lo,(c[0]-A[0])*D[0]+(c[1]-A[1])*D[1])),dx=c[0]-A[0]-D[0]*u,dy=c[1]-A[1]-D[1]*u,l=hyp(dx,dy)||1;if(l<m){c[0]+=dx/l*(m-l);c[1]+=dy/l*(m-l);}}
let ox=c[0]-c0[0],oy=c[1]-c0[1];const h=k.cl,dT=h?T-h.t:1e9;if(dT>=0&&dT<400){const f=1-Math.exp(-dT/110);ox=mix(h.x,ox,f);oy=mix(h.y,oy,f);}k.cl={x:ox,y:oy,t:T};c[0]=c0[0]+ox;c[1]=c0[1]+oy;
const l=toL(c[0],c[1]);return{x:l[0],y:l[1],a:(c[2]-a0)*sg};}};}
const Rs=()=>R*V.S,rollT=()=>{const r=SCR()[k.scr],c=Rs();return track({x0:r.x0+c,x1:r.x1-c,y0:r.y0+c,y1:r.y1-c},c*.6);};
const edge=(x,y,r)=>{const inx=x>=r.x0&&x<=r.x1&&y>=r.y0&&y<=r.y1;if(inx){const d=[r.y1-y,r.x1-x,y-r.y0,x-r.x0],i=d.indexOf(Math.min(...d));return{d:d[i],i};}return{d:hyp(Math.max(r.x0-x,0,x-r.x1),Math.max(r.y0-y,0,y-r.y1)),i:-1};};
const at=(x,y)=>{const s=SCR();let b=0,bd=1e9;s.forEach((r,i)=>{const d=hyp(Math.max(r.x0-x,0,x-r.x1),Math.max(r.y0-y,0,y-r.y1));if(d<bd){bd=d;b=i;}});return b;},TH=()=>V.cm*(SCR()[k.scr].cm||CM);
/* ---------- 状态 ---------- */
const k={st:'crawl',t:0,scr:0,p:150,dir:1,fl:1,q:0,v:0,rot:0,g:1,naked:false,e:1,b:0,ph:0,mv:0,left:260,rest:0,x:0,y:0,vx:0,vy:0,a:0,om:0,wob:0,wv:0,safe:true,dr:0,sq:0,sv:0,up:0};
let paused=false,onMenu=null,seen=null,cx=0,cy=0,T=0,mx=500,my=200,ox=500,oy=200,mvx=0,mvy=0,press=null,pose=null,from=null,shards=[],on=true,forceB=null,forceP=null,label='';
const go=(st,ms)=>{if(ms&&pose)from={...pose,t:T,ms};k.st=st;k.t=0;};
const sideOf=()=>solid(k.p).j;
const onPath=()=>['crawl','wait','ball','uncurl','curl','emerge','retract'].includes(k.st);
function toRoll(){k.scr=solid(k.p).i;const o=pose,c=S0(0,-R*V.S,o.a),t=rollT(),i=sideOf();k.q=t.near(o.x+c[0],o.y+c[1],i).s;}
function toCrawl(){const o=rollT().at(k.q);setPath(k.scr,o.i,o.x,o.y);}
function shellPose(){const o=rollT().at(k.q),c=S0(0,Rs(),o.a);return{x:o.x+c[0],y:o.y+c[1],a:o.a,i:o.i};}
const wside=()=>rollT().at(k.q).i;
// A：每秒减掉几分之几的速度，越慢减得越少，所以收尾很缓
function toFloor(v,A){const o=rollT().at(k.q);k.x=o.x;k.v=v;k.A=A||0;go('floor');}
function retract(){if(k.g<.995){go('curl',0);return;}k.em=0;k.e0=k.e;toRoll();k.rot=0;k.W=rollT().at(k.q).a;go('retract',300);}
function breakIt(){const c=[k.x,k.y];for(let i=0;i<9;i++){const a=rnd(0,2*PI),r=rnd(6,22);shards.push({x:c[0]+cos(a)*r*V.S,y:c[1]+sin(a)*r*V.S,vx:cos(a)*rnd(60,260),vy:-rnd(120,460),a:rnd(0,360),w:rnd(-600,600),t:0,s:rnd(.6,1.25),k:i%3});}k.naked=true;k.g=0;k.e=1;k.b=1;setPath(k.scr,0,k.x,0);k.sv=-5;go('ball',90);}
function hitFloor(r){
if(k.whole){setPath(k.scr,0,k.x,0);k.sv=-Math.min(9,k.vy/130);k.wv=rnd(-300,300);if(k.b>.5)go('ball',120);else go('wait',120);return;}
if(k.brk){k.brk=0;breakIt();return;}
const im=k.vy;k.y=r.y1-Rs();k.vy=-im*V.bo/100;k.vx*=.94;k.om=k.vx/Rs()*DEG;if(Math.abs(k.vy)<70){k.vy=0;k.v=k.vx;k.A=0;go('floor');}}
/* 顶边掉下来 */
function dropTop(){const o=rollT().at(k.q);k.x=o.x;k.y=o.y;k.vx=0;k.vy=0;k.om=rnd(-120,120);k.whole=false;k.pass=0;k.thru=0;k.brk=forceB!=null?forceB:Math.random()*100<V.br;forceB=null;go('fall');}
function wake(){k.rotA=0;k.r0=norm(k.W-rollT().at(k.q).a);go(Math.abs(k.r0)>1?'settle':'emerge');}
/* 隔壁屏幕：d 左 -1 右 1 上 0 */
function beside(i,d,x,y){const R0=SCR(),a=R0[i].b;return R0.findIndex((o,j)=>{const b=o.b;return j!==i&&(d?Math.abs(d>0?b.x-a.x-a.width:a.x-b.x-b.width)<=2&&y>o.y0+Rs()&&y<o.y1-Rs():Math.abs(a.y-b.y-b.height)<=2&&x>o.x0+Rs()&&x<o.x1-Rs());});}
function step(dt){T+=dt;k.t+=dt;const ds=dt/1000;mvx+=((mx-ox)/Math.max(ds,.001)-mvx)*Math.min(1,dt*.02);mvy+=((my-oy)/Math.max(ds,.001)-mvy)*Math.min(1,dt*.02);ox=mx;oy=my;
const held=press?T-press.t:0,st=k.st,out=['crawl','wait','emerge','ball','uncurl','curl'].includes(st);
/* 按住：伸着的时候 2 秒拔下来；缩在壳里的时候一拖就动 */
const bare=k.naked||k.b>.5;
if(press&&!press.done&&!bare&&['crawl','wait','emerge'].includes(st)&&held>=Math.max(300,2000-V.rt*1000)){retract();T-=dt;k.t-=dt;return;}
const shellSt=st==='shell'||st==='floor'||st==='settle';
if(press&&!press.done&&held>=2000){if(shellSt){press.done=1;const P=pose,c=S0(0,-Rs(),P.a);if(st==='floor')k.q=rollT().near(k.x,1e4,0).s;if(press.b==='R'){k.v=0;go('roll');}else{k.x=P.x+c[0];k.y=P.y+c[1];k.whole=false;go('carry');}}
else if(out&&bare&&press.b!=='R'){press.done=1;k.wob=0;k.wv=rnd(-1,1)*200;k.whole=true;k.x=pose.x;k.y=pose.y;k.a=pose.a;k.up=0;k.dr=0;k.fl=k.dir;go('held',220);}}
const pulling=press&&!press.done&&press.b!=='R'&&out&&bare&&held>250;k.up+=((pulling?V.pu*ease((held-250)/1750)*(1+.06*sin(T/40)*cl((held-900)/600)):0)-k.up)*Math.min(1,dt*(pulling?.03:.02));
/* 弹簧：壳的晃动、压扁回弹 */
k.wv+=(-k.wob*180-k.wv*7)*ds;k.wob+=k.wv*ds;k.sv+=(-k.sq*420-k.sv*13)*ds;k.sq+=k.sv*ds;k.sq=Math.max(-.45,Math.min(.45,k.sq));
if(k.naked&&!['ball','fall'].includes(st)){if(k.g<1)k.g=Math.min(1,k.g+ds/V.gw);if(k.g>=1)k.naked=false;}
let P,mv=0;const t=k.t/1000;
if(st==='crawl'||st==='wait'||st==='ball'||st==='uncurl'||st==='curl'){
if(st==='crawl'){label=k.naked?`没有壳，慢慢长回来 ${Math.round(k.g*100)}%`:'爬';if((k.goal||T>k.rest)&&!press&&!paused&&!k.stay){mv=1;if(k.goal)goalDir();if(!k.goal&&k.left<=0){k.left=rnd(150,700);if(Math.random()<.25)k.dir=-k.dir;}k.ph+=ds*3.4;const d=ds*V.sp*(k.goal?1.25:1)*Math.max(0,1+.8*sin(k.ph));k.p+=k.dir*d;need(k.p);k.scr=solid(k.p).i;k.left-=d;if(k.left<=0)k.rest=T+rnd(1500,5000);}else{k.ph+=ds*1.2;label=press?(held>250?(bare?'按住，正在拎起来':`按住，满 2 秒缩进壳里${press.b==='R'?'贴边滚':'拿起来'}`):'按住'):k.naked?label:'停下歇歇';}}
else k.ph+=ds*1.2;
if(st==='wait'){label=`缓一缓，${Math.max(0,V.ws-t).toFixed(0)} 秒后继续`;if(t>=V.ws&&!press){k.rest=0;k.left=rnd(150,700);go('crawl');}}
if(st==='curl'){k.b=ease(t/.3);label='没地方躲，缩成一团';if(t>=.3)go('ball');}
if(st==='ball'){k.b=1;label=`小肉球，${Math.max(0,V.ws-t).toFixed(0)} 秒后动`;if(t>=V.ws&&!press)go('uncurl');}
if(st==='uncurl'){k.b=1-ease(t/1.3);label='慢慢伸开';if(t>=1.3){k.b=0;k.rest=0;k.left=rnd(150,700);go('crawl');}}
if(!k.b||st==='curl'||st==='uncurl')k.e=k.ec??1;k.dr*=.8;const o=pathPose();P={x:o.x,y:o.y,a:o.a};}
else if(st==='retract'){label='缩进壳里';k.e=k.e0*(1-ease(t/V.rt));if(k.e<.15&&!k.hitS){k.hitS=1;k.sv=-3;}if(t>=V.rt){k.e=0;k.hitS=0;go('shell');}P=shellPose();k.rot=0;}
else if(st==='shell'){k.e=0;if(press)k.t-=dt;label=press?(held>250?`按住，满 2 秒就${press.b==='R'?'贴边滚':'拿起来'}`:'躲在壳里'):`躲在壳里，${Math.max(0,V.ws-t).toFixed(0)} 秒后出来`;P=shellPose();k.rot=norm(k.W-P.a);k.rotA=press&&held>250?3*sin(T/45)*cl(held/2000):V.ws-t<1.2&&t>1?2.5*sin(t*16)*cl((t-V.ws+1.2)*2):0;if(t>=V.ws&&!press)wake();}
else if(st==='settle'){label='把壳口转回来';const u=ease(t/.5),r=mix(k.r0,0,u);const o=rollT().at(k.q),d=norm(r-k.rot)/DEG*Rs(),z=rollT();if(z.at(k.q+d).i===o.i)k.q=z.md(k.q+d);k.rot=r;P=shellPose();k.W=P.a+r;if(t>=.5){k.rot=0;go('emerge');}}
else if(st==='emerge'){label='探头出来';k.rotA=0;if(!k.em){k.em=1;toCrawl();k.dir=k.dir||1;const a=shellPose();k.s0=a;}const o=pathPose(),u=ease(t/V.et);k.e=cl(t/V.et*1.02-.06*sin(PI*Math.min(1,t/V.et*2)));P={x:mix(k.s0.x,o.x,u),y:mix(k.s0.y,o.y,u),a:k.s0.a+norm(o.a-k.s0.a)*u};if(t>=V.et){k.e=1;k.em=0;k.rest=T+400;k.left=rnd(150,700);go('crawl');}}
else if(st==='roll'){const Tr=rollT();label='皮筋拉着，贴边滚';let g=Tr.near(mx,my).s-k.q;if(g>Tr.total/2)g-=Tr.total;else if(g<-Tr.total/2)g+=Tr.total;
const w0=V.kf*.8,zz=.446/Math.max(.35,V.sw),ze=zz/Math.sqrt(1+zz*zz);k.v+=(w0*w0*g-2*ze*w0*k.v)*ds;k.v=Math.max(-3200,Math.min(3200,k.v));k.q=Tr.md(k.q+k.v*ds);k.W+=k.v*ds/Rs()*DEG;k.e=0;P=shellPose();k.rot=norm(k.W-P.a);}
else if(st==='wall'){label='顺着墙滚下来';const Tr=rollT();k.v+=k.sg*V.gv*.5*ds;k.q=Tr.md(k.q+k.v*ds);k.W+=k.v*ds/Rs()*DEG;P=shellPose();k.rot=norm(k.W-P.a);if(P.i===0&&Math.abs(norm(P.a))<2)toFloor(k.v,Math.abs(k.v)/Math.max(1,k.h*V.ro/100));}
else if(st==='floor'){label='在底边滚';const r=SCR()[k.scr],h=Rs();k.v*=Math.exp(-ds*(k.A||V.fr));k.x+=k.v*ds;k.W+=k.v*ds/h*DEG;if(k.thru)k.thru=k.thru>0?k.x<r.x0+h:-(k.x>r.x1-h);if(k.x<r.x0+h&&!(k.thru>0)){k.x=r.x0+h;k.v=Math.abs(k.v)*V.wb/100;}if(k.x>r.x1-h&&!(k.thru<0)){k.x=r.x1-h;k.v=-Math.abs(k.v)*V.wb/100;}
P={x:k.x,y:r.y1,a:0};k.rot=norm(k.W);k.e=0;if(Math.abs(k.v)<2.5&&!k.thru){k.v=0;const z=rollT();k.q=z.near(k.x,1e4,0).s;go('shell',90);}else if(Math.abs(k.v)<30)k.v=30*k.thru;}
else if(st==='carry'){label='拿着壳，甩一下再松手';const f=Math.min(1,dt*.022),x0=k.x;k.x+=(mx-k.x)*f;k.y+=(my-k.y)*f;k.W+=Math.max(-5,Math.min(5,(k.x-x0)*.6));k.scr=at(k.x,k.y);P={x:k.x,y:k.y+Rs(),a:0};k.rot=norm(k.W);k.e=0;}
else if(st==='held'){label=k.b>.5?'拎着小肉球':'拎着没长好壳的蜗牛';k.scr=at(mx,my);const r=SCR()[k.scr],m=edge(mx,my,r),nr=m.i>=0&&m.d<=TH(),ta=nr?-m.i*90:0,f=Math.min(1,dt*.022);k.a+=norm(ta-k.a)*Math.min(1,dt*.012);k.ph+=ds*7;
const c=cen(1,k.b>.5?.3:Math.max(.35,k.g)),cc=S0(c[0]*k.fl*V.S,c[1]*V.S,k.a),gx=mx-cc[0],gy=my-cc[1],x0=k.x;k.x+=(gx-k.x)*f;k.y+=(gy-k.y)*f;k.om+=(-k.sw*60-k.om*5-(k.x-x0)/Math.max(ds,.001)*.6)*ds;k.sw=Math.max(-35,Math.min(35,(k.sw||0)+k.om*ds));k.dr+=((nr?V.dr*.35:V.dr)-k.dr)*Math.min(1,dt*.008);if(nr)label+='，松手会吸到边上';P={x:k.x,y:k.y,a:k.a+k.sw,px:mx,py:my};}
else if(st==='fall'){label=k.whole?'掉下去了':k.brk?'从顶边掉下去了':'飞出去了';const r=SCR()[k.scr];k.vy+=V.gv*ds;k.x+=k.vx*ds;k.y+=k.vy*ds;const h=k.whole?56*V.S:Rs();const eb=k.whole?.4:V.wb/100,hitW=d=>{if(k.pass){k.pass=0;const j=beside(k.scr,d,k.x,k.y);if(j>=0&&(forceP!=null?forceP:Math.random()*100<V.pw)){forceP=null;k.scr=j;k.thru=d||2;return true;}forceP=null;}return false;};
let r1=r;if(k.thru===1&&k.x>=r.x0+h||k.thru===-1&&k.x<=r.x1-h||k.thru===2&&k.y<=r.y1-h)k.thru=0;
if(k.x<r.x0+h&&k.thru!==1&&!(k.vx<0&&hitW(-1))){k.x=r.x0+h;k.vx=Math.abs(k.vx)*eb;k.om=-k.om*.6;}else if(k.x>r.x1-h&&k.thru!==-1&&!(k.vx>0&&hitW(1))){k.x=r.x1-h;k.vx=-Math.abs(k.vx)*eb;k.om=-k.om*.6;}
if(!k.whole&&k.y<r.y0+h&&k.vy<0&&k.thru!==2&&!hitW(0)){k.y=r.y0+h;k.vy=Math.abs(k.vy)*eb;}
if(k.whole){k.a+=norm(-k.a)*Math.min(1,dt*.012);k.ph+=ds*14;P={x:k.x,y:k.y,a:k.a};if(k.y>=r.y1){P.y=r.y1;pose=P;hitFloor(r);}}
else{k.W+=k.om*ds;k.rot=norm(k.W);P={x:k.x,y:k.y+Rs(),a:0};k.e=0;const r=SCR()[k.scr];if(k.y>=r.y1-Rs()&&k.thru!==2){k.y=r.y1-Rs();P.y=r.y1;pose=P;hitFloor(r);}}}
if(k.st!==st&&['wait','ball','crawl'].includes(k.st)&&st==='fall'){const o=pathPose();P={x:o.x,y:o.y,a:o.a};}
k.mv+=(mv-k.mv)*Math.min(1,dt*.006);k.fl+=(k.dir-k.fl)*Math.min(1,dt*.007);
if(from){const u=ease((T-from.t)/from.ms);if(u>=1)from=null;else P={x:mix(from.x,P.x,u),y:mix(from.y,P.y,u),a:from.a+norm(P.a-from.a)*u};}
pose=P;for(const s of shards){s.t+=ds;s.vy+=V.gv*.6*ds;s.x+=s.vx*ds;s.y+=s.vy*ds;s.a+=s.w*ds;const fy=SCR()[k.scr].y1-2;if(s.y>fy){s.y=fy;s.vy*=-.3;s.vx*=.6;s.w*=.5;}}shards=shards.filter(s=>s.t<4);}
// 往某个地方爬：沿着这块屏幕的边，走近的那一侧
const gapTo=(i,x,y,j)=>{const t=track(SCR()[i],1),a=t.near(pose.x,pose.y,solid(k.p).j).s,b=t.near(x,y,j).s;let g=b-a;if(g>t.total/2)g-=t.total;else if(g<-t.total/2)g+=t.total;return g;};
function goalDir(){const o=k.goal,j=solid(k.p).j,g=gapTo(o.i,o.x,o.y,o.j);if(!o.d)o.d=g>=0?1:-1;if(j===o.j&&Math.abs(alo(j,pose.x,pose.y)-alo(j,o.x,o.y))<2.5){k.goal=null;forceX=null;o.f();return;}k.dir=Math.abs(g)<150?(g>=0?1:-1):o.d;}
function down(x,y,b){mx=x;my=y;press={t:T,x,y,b:b||'L'};}
function up(){if(!press)return;const p=press,st=k.st;press=null;
if(st==='roll'){const i=wside();if(i===2)dropTop();else if(i===0)toFloor(k.v);else{const o=rollT().at(k.q);k.h=SCR()[k.scr].y1-Rs()-o.y;k.sg=i===1?-1:1;k.v=k.sg*Math.max(0,k.sg*k.v*.3);if(k.h<4)toFloor(0);else go('wall');}return;}
if(st==='carry'){k.scr=at(k.x,k.y);const f=V.th/100,l=hyp(mvx,mvy)*f,m=l>3200?3200/l:1;k.vx=mvx*f*m;k.vy=mvy*f*m;k.om=k.vx*.8;k.brk=0;k.pass=1;k.thru=0;go('fall',90);return;}
if(st==='held'){const r=SCR()[k.scr=at(mx,my)],m=edge(mx,my,r);if(m.d<=TH()&&(m.i>=0)){setPath(k.scr,m.i,mx,my);k.sv=-5;go(k.b>.5?'ball':'wait',230);}else{k.scr=at(k.x,k.y);k.vx=Math.max(-300,Math.min(300,mvx*.2));k.vy=0;k.a+=k.sw||0;k.sw=0;go('fall');}return;}
if(p.done)return;if(p.b==='R'){if(onMenu)onMenu();return;}
if(st==='crawl'||st==='wait'||(st==='emerge'&&k.g>=.995)){k.em=0;retract();}
else if(st==='shell'||st==='floor'||st==='settle'){if(st==='floor'){k.q=rollT().near(k.x,1e4,0).s;k.v=0;}if(wside()===2)dropTop();else if(st!=='settle')wake();}else if(st==='ball')k.t=0;}
const FR=['M-9 -7Q0 -13 10 -8L7 5L-6 8Z','M-8 -5L6 -8L9 4L-3 7Z','M-6 -7L7 -3L3 7L-8 3Z'];

const attached=()=>onPath();
function shot(){const P=pose,s=V.S,qx=1-k.sq*.6,qy=1+k.sq,flp=Math.abs(k.fl)<.06?.06*k.dir:k.fl,c=S0(mx-P.x,my-P.y,-P.a),l=hyp(...c)||1,m=Math.min(1,l/80);
const h=snailSvg({bd:onPath()?bender(flp):null,e:k.e,b:k.b,g:k.g,ph:k.ph,up:k.up/s,dr:k.dr,rot:k.e<.98&&k.g>=.995?(k.rot+(k.rotA||0))*Math.sign(flp):0,mv:k.mv,lx:c[0]/l*m*Math.sign(k.fl||1),ly:c[1]/l*m,wob:k.wob*.06*(k.e>.5?1:0),shake:k.st==='ball'&&k.t<2500?.8*sin(T/22):0});
return{S:s,x:P.x,y:P.y,tf:`translate(${n(P.x)} ${n(P.y)}) rotate(${n(P.a)}) scale(${n(s*flp*qx)} ${n(s*qy)})`,h,sh:shards.map(p=>`<path transform="translate(${n(p.x)} ${n(p.y)}) rotate(${n(p.a)}) scale(${n(p.s*s)})" d="${FR[p.k]}" fill="${p.k?SH:SL}" stroke="${SD}" stroke-width="2" stroke-linejoin="round" opacity="${n(cl((4-p.t)/1.2))}"/>`).join('')};}
function fallIn(i){const r=scr[i];press=null;shards=[];from=null;Object.assign(k,{st:'crawl',t:0,scr:i,x:(r.x0+r.x1)/2,y:r.y0+60*V.S,vx:0,vy:0,a:0,sw:0,om:0,e:1,b:0,g:1,naked:false,up:0,dr:V.dr,rot:0,rotA:0,em:0,hitS:0,brk:0,pass:0,thru:0,whole:true,sq:0,sv:0,wob:0,wv:0});pose={x:k.x,y:k.y,a:0};k.st='fall';k.quick=true;}
return{
 k,V,get pose(){return pose;},force(f){forceX=f;},straight:()=>path.length>0&&!bender(1)&&segAt(k.p).ln==null,sideJ:()=>path.length?solid(k.p).j:0,dirTo:(i,j,x,y)=>gapTo(i,x,y,j),
 goTo(i,j,x,y,f){forceX='in';setPath(i,solid(k.p).j,pose.x,pose.y);k.goal={i,j,x,y,f};k.rest=0;},
 place(i,j,x,y,o){press=null;from=null;forceX=null;Object.assign(k,{st:'crawl',t:0,dir:o.dir,fl:o.dir,e:1,b:0,g:o.g,naked:o.naked,ph:o.ph||0,mv:0,rest:T+600,left:rnd(150,700),up:0,dr:0,sq:0,sv:0,wob:0,wv:0,sw:0,om:0,em:0,hitS:0,rot:0,rotA:0,whole:false,brk:0,goal:null,stay:0,cl:null});setPath(i,j,x,y);if(o.st==='ball'){k.st='ball';k.b=1;k.t=o.t*1000;}pose=pathPose();
  if(o.st==='shell'){k.st='shell';k.e=0;k.t=o.t*1000;k.scr=i;k.q=rollT().near(x,1e5,0).s;k.W=o.rot||0;pose=shellPose();}},
 step(dt){dt=Math.min(50,dt);const m=Math.max(1,Math.ceil(dt/8)),x0=mx,y0=my;for(let i=1;i<=m;i++){mx=x0+(cx-x0)*i/m;my=y0+(cy-y0)*i/m;step(dt/m);}if(k.quick&&k.st==='wait'){k.quick=false;k.t=(V.ws-1)*1000;}return shot();},
 cursor(x,y){cx=x;cy=y;},
 // 用上一帧真正画出来的（弯过的）身体来判断鼠标在不在蜗牛身上
 hit(){if(!pose||!seen)return false;const c=S0(cx-pose.x,cy-pose.y,-pose.a),f=Math.abs(k.fl)<.06?.06*k.dir:k.fl,m=4/V.S,x=c[0]/V.S/f,y=c[1]/V.S,o=seen;
  if(o.g>.3&&hyp(x-o.sh[0],y-o.sh[1])<R*o.g+3+m)return true;if(o.e<.3)return false;if(o.b>.5)return hyp(x,y+14)<22+m;
  return o.pts.some((p,i)=>hyp(x-p[0],y-p[1])<(i>=9&&i<=12?26:11)+m);},
 down(b){if(!press){mx=cx;my=cy;ox=mx;oy=my;down(cx,cy,b);}},up,cancel(){if(press){if(press.done)up();else press=null;}},
 get pressed(){return !!press;},get label(){return label;},get still(){return k.st==='shell'||k.st==='wait'||k.st==='ball'||(k.st==='crawl'&&(T<k.rest||paused));},
 screens(list){const id=scr[k.scr]&&scr[k.scr].id,same=JSON.stringify(list)===JSON.stringify(scr),j=path.length?solid(k.p).j:0;scr=list;if(same)return;const i=list.findIndex(s=>s.id===id);if(i<0){path=[];fallIn(Math.max(0,list.findIndex(s=>s.primary)));return;}k.scr=i;if(pose&&onPath())setPath(i,j,pose.x,pose.y);},
 fallIn,set(o){if(o.size)V.S=o.size;if(o.speed)V.sp=o.speed;if(o.paused!=null)paused=o.paused;if('onMenu'in o)onMenu=o.onMenu;},
 _:{k,V,cen:cenW,get path(){return path;},setPath,force(f){forceX=f;},get pose(){return pose;}},
};
function cenW(){const c=S0(0,-28*V.S,pose.a);return[pose.x+c[0],pose.y+c[1]];}

})();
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
// 角上的巢：顶边和侧边两面都粘着。墙在 x=WX，右半边和中间那种一样；墙在右边时整个翻过来画
const WX=-20,CELLC=(()=>{const o=[];for(let j=0;j<23;j++)for(let i=-6;i<=14;i++){const x=(i+(j%2)*.5)*dX,y=R*.55+j*dY,z=h2(i+3,j+50);if(x<WX+R*.8)continue;const q=max(0,x);o.push({x,y,v:rad(q-1.6*sin(y*.045)*min(1,q/12),y*(1-.05*cl(-x/20)))+.035*(z-.5),z,z2:h2(j+70,i-9),j,...(x<WX+R*.8+dX*.98?{wl:1}:{})})}return o.filter(c=>c.v<=1)})();
const tidy=L=>{for(let k=0;k<2;k++)L=L.filter(c=>c.j==0||L.filter(q=>q!==c&&hypot(q.x-c.x,q.y-c.y)<dX*1.1).length>(c.wl?1:2));return L};
const hex=(x,y,r)=>{let d='';for(let i=0;i<6;i++){const a=PI/6+i*PI/3;d+=(i?'L':'M')+f(x+cos(a)*r)+' '+f(y+sin(a)*r)}return d+'Z'};
const hx3=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(mix(parseInt(a.substr(i,2),16),parseInt(b.substr(i,2),16),t)).toString(16).padStart(2,'0')).join('');
// size 0..1；h 缺花程度 0..1；dead 0..1 废弃以后干掉的程度
function cells(size,h=0,co=0){const m=mix(.27,1,size);if(m<.04)return[];return tidy((co?CELLC:CELLS).filter(c=>c.v<=m)).map(c=>{const u=c.v/m,d=hypot((co?(c.x+8)*.92:c.x)/(50*m),(c.y/76-.5*m)/(.72*m))+.05*(c.z-.5);let k=u>.87?'new':d<.36&&size>.25?'brood':c.y/76<(.24+.05*sin(c.x*.16))*m?'cap':'honey';if(k=='brood'&&c.z2<.16)k='empty';if(k=='honey'&&c.z2<.12)k='empty';if(h>0&&(k=='cap'||k=='honey')&&c.z*.55+u*.45<h*1.05)k='empty';if(h>.5&&k=='brood'&&c.z2<(h-.4)*1.3)k='empty';return{...c,k,k0:k}})}
// 风干：蜜一格格干掉，零星剩几格
const dry=(c,dead)=>c.eat?'empty':dead<=0?c.k0:c.z<.075?'rest':dead>c.z2*.9+.05?'empty':c.k0;
const FILL={cap:'#EDC878',honey:'#E39A1F',brood:'#B98147',new:'#F4DFA6',empty:'#8C5A28',rest:'#C98A25'};
function draw(L,h=0,dead=0){const pale=cl(h*.55),dull=c=>hx3(hx3(c,'#C9B892',pale),'#8B7A66',dead*.72),wax=dull('#D59B3D'),edge=hx3(hx3('#6E4517','#7A6243',pale),'#4B4037',dead),by={};for(const c of L)(by[c.k]=by[c.k]||[]).push(c);let o=`<path d="${L.map(c=>hex(c.x,c.y,R*1.02)).join('')}" fill="${edge}" stroke="${edge}" stroke-width="2.4" stroke-linejoin="round"/><path d="${L.map(c=>hex(c.x,c.y,R*1.02)).join('')}" fill="${wax}" stroke="${wax}" stroke-width=".8" stroke-linejoin="round"/>`;
 for(const k in by){const c=dull(FILL[k]);o+=`<path d="${by[k].map(c=>hex(c.x,c.y,R*(k=='cap'||k=='brood'?.86:.78))).join('')}" fill="${k=='empty'&&dead?'#54463A':c}"/>`;if(k=='honey'||k=='rest')o+=`<path d="${by[k].map(c=>`M${f(c.x-R*.42)} ${f(c.y-R*.12)}q${f(R*.12)} ${f(-R*.34)} ${f(R*.46)} ${f(-R*.36)}`).join('')}" fill="none" stroke="#FFF0BE" stroke-width=".6" stroke-linecap="round" opacity=".85"/>`;if(k=='empty')o+=`<path d="${by[k].map(c=>`M${f(c.x-R*.6)} ${f(c.y-R*.3)}L${f(c.x)} ${f(c.y-R*.66)}L${f(c.x+R*.6)} ${f(c.y-R*.3)}`).join('')}" fill="none" stroke="${dead?'#33291F':'#5E3A17'}" stroke-width=".6" opacity=".75"/>`;if(k=='cap'||k=='brood')o+=`<path d="${by[k].map(c=>`M${f(c.x-R*.3)} ${f(c.y-R*.34)}h${f(R*.5)}`).join('')}" stroke="#fff" stroke-width=".5" opacity="${k=='cap'?.55:.25}" stroke-linecap="round"/>`}
 return o}
const root=(L,h,dead)=>{const T=L.filter(c=>c.j==0);if(!T.length)return'';const c=hx3(hx3('#A86E27','#A08559',h*.55),'#6B5C4D',dead*.8),e=hx3('#5E3B14','#4B4037',dead);let o='',a=0;for(let i=1;i<=T.length;i++)if(i==T.length||T[i].x-T[i-1].x>dX*1.5){const x0=T[a].x-R-2,x1=T[i-1].x+R+2,m=(x0+x1)/2;o+=`<path d="M${f(x0)} 0Q${f(mix(x0,m,.35))} 3.2 ${f(m)} 3.4Q${f(mix(x1,m,.35))} 3.2 ${f(x1)} 0Z" fill="${c}" stroke="${e}" stroke-width=".9"/>`;a=i}
 // 粘在侧墙上的那条蜡
 const V=L.filter(c=>c.wl).sort((p,q)=>p.y-q.y);for(let i=1,b=0;i<=V.length;i++)if(i==V.length||V[i].y-V[i-1].y>dY*2.6){const y0=V[b].j?V[b].y-R-2:0,y1=V[i-1].y+R+2.500,w=WX+R*1.500;o+=`<path d="M${f(WX)} ${f(y0)}Q${f(w)} ${f(y0+3)} ${f(w+.6)} ${f(mix(y0,y1,.45))}Q${f(w)} ${f(y1-4)} ${f(WX)} ${f(y1)}Z" fill="${c}" stroke="${e}" stroke-width=".9"/>`;b=i}return o};
const nest=(size,h=0)=>{const L=cells(size,h);return root(L,h,0)+draw(L,h,0)};
// 已经在风干的：格子是现成的一份，加上裂缝。cr 是一串线段
const comb=(L,h,dead,cr,w=1.25)=>root(L,h,dead)+draw(L.map(c=>({...c,k:dry(c,dead)})),h,dead)+(cr?`<path d="${cr}" fill="none" stroke="#0E0803" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity=".92"/>`:'');
const bit=(L,h,dead)=>draw(L.map(c=>({...c,k:dry(c,dead)})),h,dead);
const defs=()=>[['sit',side(0,'sit')],['back',back(0)],['f0',side(0,'fly',-14)],['f1',side(0,'fly',62)],['d0',side(0,'dive',-14)],['d1',side(0,'dive',62)]].map(([k,g])=>`<g id="bee_${k}">${g}</g>`).join('');
return{defs,side,back,nest,comb,bit,cells,draw,R,WX}})();
;
// 侧面挂巢。世界坐标：巢顶正中是 (0,0)，50=1 厘米；鸦在右边，脸朝左
const Side=(()=>{const F=v=>(+v).toFixed(2),mix=(a,b,u)=>a+(b-a)*u,PI=Math.PI,SEG=14;
const base={sx:-1,th:-50,tail:-20,hc:[30,-112],R:0,F:1,w:0,m:1,an:38,hu:0,hp:.55,G:0,ts:12,tt:2,bl:0,ex:0,ey:0,gl:12};
const st=(d,w,c)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`,P=p=>F(p[0])+' '+F(p[1]);
const pol=(q,a,l)=>[q[0]+Math.cos(a*PI/180)*l,q[1]+Math.sin(a*PI/180)*l];
// 一根脚趾：两节，中间拱起来，末端一只往掌心弯的爪。a 朝向，cv 往哪边弯（1 顺时针）
function toe(q,a,l,cv,arch,K,claw=3.6){const m=pol(q,a-cv*arch,l*.52),e=pol(m,a+cv*arch*.9,l*.5),d=`M${P(q)}Q${P(pol(m,a-cv*arch,.8))} ${P(e)}`,c1=pol(e,a+cv*(arch+18),claw*.6),c2=pol(c1,a+cv*(arch+72),claw*.62),c=`M${P(e)}Q${P(c1)} ${P(c2)}`;
 return st(d,2.9,K[0])+st(c,1.9,'#0F1013')+st(d,1.8,K[1])+st(c,.95,'#565B68')+`<circle cx="${F(m[0])}" cy="${F(m[1])}" r=".95" fill="${K[1]}"/>`}
// 骨头：髋、膝长在身体上（跟着身子转），膝到踝 TB1，踝到脚掌根 TB2，踝朝下朝后弯
const HIP=[-32,-52],KNEE=[4,-35],TB1=19.5,TB2=13.5,OFF=[4,-1.5];
const body=(s,p,pt)=>{const a=s.th*PI/180,x=pt[0]-20,y=pt[1]+84,X=20+x*Math.cos(a)-y*Math.sin(a),Y=-84+x*Math.sin(a)+y*Math.cos(a);return[p[0]+.5*s.sx*(X-6.5),p[1]+.5*(Y-s.gl)]};
function ankle(h,q){const dx=q[0]-h[0],dy=q[1]-h[1],L=Math.hypot(dx,dy)||1,d=Math.max(TB1-TB2+.5,Math.min(TB1+TB2-.3,L)),a=(d*d+TB1*TB1-TB2*TB2)/(2*d),z=Math.sqrt(Math.max(0,TB1*TB1-a*a)),u=[dx/L,dy/L],n=[-u[1]*-1,u[0]*-1];return[h[0]+u[0]*a+n[0]*z,h[1]+u[1]*a+n[1]*z]}
// o: h 小腿从羽毛里出来的地方，q 脚掌根，a 脚的朝向（180=朝左），m 'grip' 扣住巢边 / 'open' 张开 / 'soft' 半松
// 返回 [巢后面的, 巢前面的]
function leg(o,far){const K=far?['#46392F','#7D6D5F']:['#5E4E40','#A88F7B'],{h,q,m='grip',a=m=='grip'?222:240}=o,k=ankle(h,q),op=m=='open';let hind='',fr='';
 if(m=='grip')hind=toe(q,a-48,4.6,1,8,K,2);// 后趾绕到巢背后，和前趾对着扣，正面看不见
 else hind=toe(q,a-(op?128:105),op?6.4:5,1,op?6:18,K,3.4);
 const gx=o.g,ml=(A,B,u)=>A.map((p,i)=>p.map((v,j)=>mix(v,B[i][j],u)));const T=gx!=null?ml(ml([[24,7],[2,8],[-20,7]],[[38,8.2],[2,9.6],[-32,8.4]],o.op),[[30,7.2],[2,8.6],[-25,7.4]],gx):m=='grip'?[[30,7.2],[2,8.6],[-25,7.4]]:op?[[40,8.4],[2,10],[-34,8.6]]:[[24,7],[2,8],[-20,7]],ar=gx!=null?mix(mix(24,6,o.op),13,gx):m=='grip'?13:op?4:26;if(gx!=null)hind=toe(q,mix(a-122,a-48,gx),mix(6,4.6,gx),1,mix(10,8,gx),K,mix(3.3,2,gx));
 for(const[da,l]of T)fr+=toe(q,a+da,l,-1,ar,K);
 const bone=`M${P(k)}L${P(q)}`,ag0=Math.atan2(k[1]-h[1],k[0]-h[0]),sh=`M${P([h[0]+Math.cos(ag0)*6,h[1]+Math.sin(ag0)*6])}L${P(k)}`;fr+=st(sh,3.9,K[0])+st(bone,3.6,K[0])+st(sh,2.7,K[1])+st(bone,2.4,K[1])+`<circle cx="${F(k[0])}" cy="${F(k[1])}" r="1.75" fill="${K[1]}"/><circle cx="${F(q[0])}" cy="${F(q[1])}" r="1.7" fill="${K[1]}"/>`;
 // 裤腿：小腿上半截裹在羽毛里
 const D=far?'#262C3E':'#2F364B',R=far?'#4C5675':'#66729A',ag=Math.atan2(k[1]-h[1],k[0]-h[0]),c=Math.cos(ag),s=Math.sin(ag),w=(x,y)=>P([h[0]+c*(x+3.4)-s*y,h[1]+s*(x+3.4)+c*y]);
 // 羽毛的外沿画在身子后面，里面那半用同色填，跟肚子连成一片
 const tip=`L${w(5.2,2.5)}L${w(4.4,1.1)}L${w(7.4,.1)}L${w(4.6,-1)}L${w(5,-2.6)}`,sh1=`M${w(-1,0)}Q${w(-.5,3.9)} ${w(1.6,4.2)}Q${w(3.8,3.8)} ${w(5.2,2.5)}${tip}Q${w(3.4,-4)} ${w(1.4,-4.2)}Q${w(-.5,-3.8)} ${w(-1,0)}Z`;
 const pre=`<path d="${sh1}" fill="${D}" stroke="${R}" stroke-width="1.5" stroke-linejoin="round"/>`;
 fr+=`<path d="M${w(-1.6,0)}Q${w(-1,3.7)} ${w(1.6,3.9)}Q${w(3.6,3.6)} ${w(5.2,2.5)}${tip}Q${w(3.4,-3.3)} ${w(1.4,-3.9)}Q${w(-1,-3.6)} ${w(-1.6,0)}Z" fill="${D}"/><path d="M${w(2.6,4)}Q${w(4,3.4)} ${w(5.2,2.5)}${tip}Q${w(4,-3.500)} ${w(2.6,-4.1)}" fill="none" stroke="${R}" stroke-width=".75" stroke-linejoin="round" stroke-linecap="round"/>`;
 return[hind,fr,m,pre]}
return{leg,base,body,ankle,KNEE,OFF}})();
// 倒飞、转身：全部是时间 t 的函数，所以可以拖着看
const Turn=(()=>{const {PI,sin,cos,min,max,abs,floor}=Math,cl=v=>max(0,min(1,v)),ez=u=>{u=cl(u);return u*u*(3-2*u)},mix=(a,b,u)=>a+(b-a)*u,F=v=>(+v).toFixed(2);
const T={hang:.9,crouch:1.27,kick:1.40,back:2.02,turn:2.68,end:3.8};
// 关键帧 [t,值...]，中间平滑接
const tr=K=>t=>{let i=0;while(i<K.length-2&&t>K[i+1][0])i++;const a=K[max(0,i-1)],b=K[i],c=K[i+1],d=K[min(K.length-1,i+2)],h=c[0]-b[0],u=cl((t-b[0])/h),u2=u*u,u3=u2*u;return b.slice(1).map((v,j)=>{const q=j+1,m=(x,y,z)=>{const d0=(y[q]-x[q])/((y[0]-x[0])||1),d1=(z[q]-y[q])/((z[0]-y[0])||1);return d0*d1<=0?0:(abs(d0)<abs(d1)?d0*.6+d1*.4:d1*.6+d0*.4)},m1=i?m(a,b,c)*h:0,m2=i<K.length-2?m(b,c,d)*h:0;return(2*u3-3*u2+1)*v+(u3-2*u2+u)*m1+(-2*u3+3*u2)*c[q]+(u3-u2)*m2})};
const CT=[0,-55];// 身体中心（本体坐标）
const base=Side.base,P0={th:-58,sx:-1,gl:12},c0=Side.body({...base,th:-58},[76,82],CT);
const path=tr([[0,0,0],[T.hang,0,0],[T.crouch,-3,2],[T.kick,7,1],[1.62,34,4],[T.back,72,14],[2.3,97,22],[T.turn,128,22],[2.9,192,12],[3.4,320,0],[T.end,540,-20]]);
const BODY=tr([[0,-58],[T.hang,-58],[T.crouch,-63],[T.kick,-66],[1.7,-72],[T.back,-68],[2.3,-62],[T.turn,-46],[2.85,-20],[3.2,-7],[T.end,-5]]);
const AN=tr([[0,36],[T.crouch,36],[T.kick,40],[1.52,74],[T.back,74],[2.3,60],[T.turn,46],[2.9,28],[3.3,16],[T.end,14]]);
const TAIL=tr([[0,-14,16],[T.hang,-14,16],[T.crouch,-34,9],[T.kick,4,46],[1.7,16,70],[T.back,10,64],[2.3,12,72],[T.turn,4,48],[3.0,2,20],[T.end,0,16]]);
const HEAD=tr([[0,33,-103,-4],[T.hang,33,-103,-4],[T.crouch,30,-103,-9],[T.kick,31,-110,-4],[1.6,28,-114,9],[T.back,29,-113,6],[T.turn,38,-110,-2],[3.0,47,-104,-3],[T.end,50,-98,0]]);
const FOLD=tr([[0,1],[T.hang,1],[T.crouch,.40],[T.kick,0],[T.end,0]]);
const yaw=t=>180*ez((t-1.96)/.74);// 0 朝左，90 背对我们，180 朝右
const hyaw=t=>180*ez((t-1.84)/.56);// 头先转
// 翅膀节拍：0 举到最高，.5 拍到底
const phase=t=>{if(t<T.kick)return mix(.93,1,ez((t-T.crouch)/(T.kick-T.crouch)))-1;const a=3.5,b=2.5,s=2.5,e=3.3,x=t-T.kick,S=s-T.kick,E=e-T.kick;if(x<S)return a*x;if(x<E){const u=x-S;return a*S+a*u+(b-a)*u*u/2/(E-S)}return a*S+(a+b)/2*(E-S)+b*(x-E)};
const bump=(w,a,b)=>w<a||w>b?0:sin(PI*(w-a)/(b-a))**2;
const say=t=>t<T.hang?'挂着':t<T.crouch?'蹲紧':t<T.kick?'蹬开':t<1.98?'倒飞：身子立着，翅膀前后扫':t<T.turn+.02?'转身：头先到，身子跟上':'放平，往前飞';
// 腿跟着身体转：先在正侧面里算好，再按转角压到画面上
function legs(A,s,p,c,t,rel,y0,J){const C=cos(y0*PI/180),Sn=sin(y0*PI/180),kn=Side.body(s,p,Side.KNEE),kf=Side.body(s,p,[Side.KNEE[0]+Side.OFF[0],Side.KNEE[1]+Side.OFF[1]]);
 const one=(k,q0,far)=>{let foot,o;if(rel<=0){foot=[q0[0]-c[0],q0[1]-c[1]];o={g:1,op:0,a:222}}else{const L=far?.035:0,u=ez((rel-L)/.2),v=ez((rel-.38-L)/.45),z=ez((t-(J&&J.tk||2.62)-L*2)/.5),k1=cl(rel/.09),e0=[q0[0]-(c0[0]+path(T.kick)[0]),q0[1]-(c0[1]+path(T.kick)[1])],st0={...base,th:BODY(T.kick)[0]},pp=Side.body(st0,[0,0],CT),kk=Side.body(st0,[-pp[0],-pp[1]],far?[Side.KNEE[0]+Side.OFF[0],Side.KNEE[1]+Side.OFF[1]]:Side.KNEE),v0=[e0[0]-kk[0],e0[1]-kk[1]],vx=mix(mix(mix(v0[0],far?-20:-22,u),far?-9:-12,v),7,z),vy=mix(mix(mix(v0[1],far?9:14,u),far?22:24,v),1.5,z);foot=[k[0]+vx,k[1]+vy];const an=Side.ankle(k,foot),d=Math.atan2(foot[1]-an[1],foot[0]-an[0])*180/PI,a=((d+360)%360)+mix(24,8,v);o={g:J?J.g(rel-L):1-k1,op:mix(.95,.1,v),a:mix(222,a<90?a+360:a,ez(rel/.16))}}
  const l=Side.leg({h:k,q:foot,m:'soft',...o},y0>90?!far:far),z=far?-1:1,f=C<0?-1:1,qx=f*max(.34,abs(C)),w=x=>`<g transform="translate(${F(-7*z*Sn)} 0) scale(${F(qx)} 1)">${x}</g>`;return{hind:rel>0?w(l[0]):'',pre:w(l[3]),fr:w(l[1])}};
 if(t>(J&&J.tk||2.62)+.5){A.b.innerHTML=A.f.innerHTML='';return}
 const f=one(kf,Turn.QF,1),n1=one(kn,Turn.QN,0),bk=y0>38;// 背对我们时两条腿都在身子后面
 const N=y0>90?[n1,f]:[f,n1];
 A.b.innerHTML=N[0].hind+N[0].pre+N[0].fr+N[1].pre+(bk?N[1].hind+N[1].fr:'');A.f.innerHTML=bk?'':N[1].hind+N[1].fr}
function mk(g){g.innerHTML='<g class="s"><g class="b"></g><g class="m"></g><g class="f"></g></g>';const A=g.a={s:g.querySelector('.s'),b:g.querySelector('.b'),m:g.querySelector('.m'),f:g.querySelector('.f')};A.sc=SideCrow.make(A.m);A.sc.el.querySelectorAll('.far,.near').forEach(e=>e.remove());A.f.remove();A.sc.el.insertBefore(A.f,A.sc.el.querySelector('.lw'));return A}
// ov：只画某个角度的静态图时用 {yaw,w}
const M0={path,BODY,AN,TAIL,HEAD,phase,yaw,hyaw};
function pose(t,J){const ov=null;const{path,BODY,AN,TAIL,HEAD,phase,yaw,hyaw}=J&&J.M||M0,w=(ov?ov.w:phase(t))+(J?J.ph:0),fr=w-floor(w),y0=ov?ov.yaw:yaw(t),hy=ov?min(180,ov.yaw*1.12):hyaw(t),[dx,dy]=path(t).map((v,i)=>v+(J?J.c[i]:0)),air=J?1:ez((t-T.kick)/.2),lift=sin(2*PI*(fr-.3)),c=ov?[0,0]:[c0[0]+dx,c0[1]+dy-air*3.2*lift],tn=sin(PI*cl(y0/180))**2;
 const[ta,ts]=TAIL(t).map((v,i)=>v+(J?J.ta[i]:0)),h=HEAD(t).map((v,i)=>v+(J?J.h[i]:0)),s={...base,yw:y0,th:BODY(t)[0]+(J?J.th:0)-air*2.4*lift,tail:ta+air*3*sin(2*PI*(fr-.45)),ts,hc:[h[0],h[1]+air*1.6*lift],R:h[2],F:FOLD(t)[0],w:!ov&&t<T.kick?w+1:fr,m:1-.5*bump(fr,.52,.96)*air,an:AN(t)[0]+(J?J.an:0),k:J?J.k:0,bw:J?J.bw:0,ex:t<T.hang?0:t<T.kick?-.8:.3,ey:.1,ps:-hy,as:tn};
 Hang.fix(s);const p0=Side.body(s,[0,0],CT),p=[-p0[0],-p0[1]];s.p=p;const ab=mix(160,150,air),af=mix(220,190,air);return{s,c,y0,ab,af,say:say(t),rd(g){const A=g.a||mk(g);if(A.t)A.t.innerHTML='';SideCrow.V.ab=ab;SideCrow.V.af=af;SideCrow.draw(A.sc,s);
 A.f.setAttribute('transform',`translate(6.5 ${s.gl}) scale(-2 2) translate(${F(-p[0])} ${F(-p[1])})`);legs(A,s,p,c,t,t-T.kick,y0,J);
 A.s.setAttribute('transform',`translate(${F(c[0])} ${F(c[1])}) rotate(${F(13*tn)})`)}}}
return{T,pose,mk,phase,tr,c0,CT,path,BODY,AN,TAIL,HEAD,QN:null,QF:null}})();

// 新鲜的巢，整段。t 的纯函数：飞来、抓住、吃、扑一下，之后接 Turn 的起飞和转身
const Eat=(()=>{const {PI,sin,cos,min,max,abs,floor}=Math,cl=v=>max(0,min(1,v)),ez=u=>{u=cl(u);return u*u*(3-2*u)},mix=(a,b,u)=>a+(b-a)*u,F=v=>(+v).toFixed(2),{tr,c0,CT}=Turn,base=Side.base,DEG=180/PI;
const TC=1.55,LOOK=2.75,OFF=.72;// TC 爪子碰到巢
// 每一块：两下啄松，第三下扯下来
const G=[{g:[[30,37],[28.5,39],[31,38]],r:3.9},{g:[[27,32],[29,33],[26,33.5]],r:3.7},{g:[[33.5,32],[32,30],[34,31]],r:3.9},{g:[[30.5,44],[29,45.5],[32,43.5]],r:3.8}],AT=[.28,.58,.94];
// 这一趟吃几块、第几块之后扑一次翅膀（-1 就不扑），决定后面每件事的时间
let PC=[],FL=99,FE=99,K=0;const plan=(n,f)=>{let t=LOOK;PC=[];FL=FE=99;for(let i=0;i<n;i++){PC.push({t,...G[i]});t+=1.7;if(i==f){FL=t-.03;FE=FL+.83;t+=.9}}K=t+.03};
const path=tr([[0,330,66],[.7,176,46],[1.12,72,24],[1.38,27,8],[TC,7,1],[1.70,-4,4],[1.95,1,0],[2.2,0,0],[99,0,0]]);
const BODY=tr([[0,-7],[.65,-13],[1.05,-42],[1.36,-62],[TC,-61],[1.70,-53],[1.95,-59],[2.2,-58],[99,-58]]);
const AN=tr([[0,14],[.7,20],[1.1,48],[1.4,60],[TC,40],[1.8,36],[99,36]]);
const TAIL=tr([[0,0,16],[.7,2,22],[1.1,12,58],[1.38,8,72],[TC,-16,60],[1.70,-32,46],[2.0,-10,26],[2.35,-14,16],[99,-14,16]]);
const HEAD=tr([[0,50,-98,0],[.7,47,-102,-1],[1.1,41,-108,5],[1.4,36,-107,6],[1.70,35,-101,2],[2.2,33,-103,-4],[99,33,-103,-4]]);
const FOLD=tr([[0,0],[1.66,0],[2.08,1],[99,1]]);
// 翅膀节拍：落上去那一刻正好举在上面
const fq=t=>mix(2.6,3.5,ez((t-.6)/.5));const PH=[];{let a=0;for(let i=0;i<=160;i++){PH.push(a);a+=fq(i*.01)*.01}}const phase=t=>{const x=cl(t/1.6)*160,i=min(159,floor(x));return mix(PH[i],PH[i+1],x-i)-PH[160]+.93};
const bump=(w,a,b)=>w<a||w>b?0:sin(PI*(w-a)/(b-a))**2;
const rot=(v,a)=>[v[0]*cos(a/DEG)-v[1]*sin(a/DEG),v[0]*sin(a/DEG)+v[1]*cos(a/DEG)];
// 头要放在哪里，嘴尖才正好点到世界里的 q
const toLocal=(s,p,q)=>[(q[0]-p[0])/(.5*s.sx)+6.5,(q[1]-p[1])/.5+s.gl];
const say=t=>t<1?'从旁边飞过来':t<TC?'身子立起来刹住，两只爪往前伸':t<2.2?'抓住巢边，腿弯下去接住':t<LOOK?'挂稳，左右看看':t>=FL&&t<FE?'扑两下翅膀，重新抓稳':(()=>{const c=[...PC].reverse().find(c=>t>=c.t);const x=t-c.t;return x<AT[2]?'啄松一点':x<1.12?'扯下一块':x<1.6?'仰一点头，咽下去':'歇一下'})();
function pose(t){if(t>=K)return Turn.pose(t-K+OFF);const fl=t>=FL&&t<FE?t-FL:-1,air=t<TC?1:1-ez((t-TC)/.15);
 let w=t<1.6?phase(t)+Hang.ph(t):.93,fold=FOLD(t)[0],[dx,dy]=path(t),th=BODY(t)[0],[ta,ts]=TAIL(t),an=AN(t)[0],[hx,hyy,R]=HEAD(t),k=0,bl=0,ex=t<1.6?.3:0,ey=t<1.6?.1:0,lo=0;
 if(fl>=0){const D=FE-FL,u=fl/D,e=ez(fl/.13)*ez((D-fl)/.2);fold=1-e;w=.93+2*ez(u*1.02)*1;an=46;dx+=6.5*sin(PI*cl(u*1.05));dy-=2.500*sin(PI*u);th-=4*e;ta+=14*e;ts+=34*e;lo=e}
 let fr=w-floor(w);const lift=sin(2*PI*(fr-.3));dy-=(air+lo*.6)*3*lift;
 if(t>2.15&&t<LOOK){ex=.9*sin((t-2.15)*9);R+=3*sin((t-2.15)*7)*ez((t-2.15)/.1)*ez((LOOK-t)/.1)}
 const c=[c0[0]+dx,c0[1]+dy],s={...base,th:th-(air+lo*.5)*2.4*lift,tail:ta+(air+lo)*3*sin(2*PI*(fr-.45)),ts,hc:[hx,hyy+air*1.6*lift],R,F:fold,w:fr,m:1-.5*bump(fr,.52,.96)*max(air,lo),an,ex,ey};
 Hang.fix(s);const p0=Side.body(s,[0,0],CT),p=[-p0[0],-p0[1]],pw=[p[0]+c[0],p[1]+c[1]];s.p=p;let bite=null;
 // 啄和咽：只动头，尾巴反着摆
 for(const q of PC){const x=t-q.t;if(x<0||x>1.68)continue;s.ex=.7;s.ey=.4;let dip=0,to=q.g[0];AT.forEach((a,j)=>{const y=x-a;let d=0;if(y>-.10&&y<=0)d=((y+.10)/.10)**2;else if(y>0&&y<=.05)d=1;else if(y>.05&&y<(j==2?.24:.2))d=1-ez((y-.05)/(j==2?.19:.15));if(d>dip){dip=d;to=q.g[j]}if(abs(y)<.17&&d>=0&&!dip)to=q.g[j]});
  const RR=11,v=rot([64,14],RR),b=toLocal(s,pw,to),h=[b[0]-v[0],b[1]-v[1]];s.hc=[mix(s.hc[0],h[0],dip),mix(s.hc[1],h[1],dip)];s.R=mix(s.R,RR,dip);s.k=.16*ez((dip-.35)/.4);s.tail+=13*dip;s.ts+=5*dip;s.th-=.8*dip;
  if(x>AT[2]+.03){const u=ez((x-1.0)/.16)*ez((1.62-x)/.2),got=1-ez((x-1.2)/.16);s.hc=[s.hc[0]-2.500*u,s.hc[1]-2*u];s.R=mix(s.R,-13,u);s.k=max(s.k*0+.2*got,(.2+.12*sin((x-1.05)*26))*u*got);s.bl=.35*u*(1-got);s.tail-=12*u;s.ts-=7*u;s.ex=.2;if(got>.02)bite={got}}}
 const ab=mix(160,150,max(air,lo)),af=mix(220,190,max(air,lo));return{s,c,y0:0,ab,af,say:say(t),rd(g){const A=g.a||Turn.mk(g);SideCrow.V.ab=ab;SideCrow.V.af=af;SideCrow.draw(A.sc,s);
 A.f.setAttribute('transform',`translate(6.5 ${s.gl}) scale(-2 2) translate(${F(-p[0])} ${F(-p[1])})`);
 // 脚
 const kn=Side.body(s,p,Side.KNEE),kf=Side.body(s,p,[Side.KNEE[0]+Side.OFF[0],Side.KNEE[1]+Side.OFF[1]]);
 const leg=(k0,Q,far)=>{let foot,o;const L=far?.03:0;if(t<TC){const out=ez((t-.86-L)/.36),op=ez((t-1.02)/.25),hit=ez((t-1.36)/(TC-1.36)),gr=ez((t-TC+.05)/.05),v=[mix(7,far?-21:-23,out),mix(1.500,far?7:12,out)+7*sin(PI*out)];foot=[mix(k0[0]+v[0],Q[0]-c[0],hit),mix(k0[1]+v[1],Q[1]-c[1],hit)];{const X=foot[0]-k0[0],Y=foot[1]-k0[1],q=Math.hypot(X,Y),m=32.4;if(q>m)foot=[k0[0]+X*m/q,k0[1]+Y*m/q]}const n=Side.ankle(k0,foot),d=(Math.atan2(foot[1]-n[1],foot[0]-n[0])*DEG+360)%360;o={g:gr,op,a:mix((d<90?d+360:d)+mix(8,26,op),222,ez((t-1.3)/.2))}}
  else{const z=fl>=0?sin(PI*cl((fl-(far?.12:.22))/.36)):0;foot=[Q[0]-c[0]+3.2*z,Q[1]-c[1]-2.200*z];o={g:1-z,op:.6*z,a:222+8*z}}return Side.leg({h:k0,q:foot,m:'soft',...o},far)};
 if(t<.84)A.b.innerHTML=A.f.innerHTML='';else{const f=leg(kf,Turn.QF,1),n=leg(kn,Turn.QN,0),hv=l=>t<TC||fl>=0?l[0]:'';A.b.innerHTML=hv(f)+f[3]+f[1]+n[3];A.f.innerHTML=hv(n)+n[1]}
 // 嘴里那一格，往里滑
 let top='';if(bite){const v=rot([mix(38,56,bite.got),13],s.R),q=[s.hc[0]+v[0],s.hc[1]+v[1]],X=pw[0]-.5*(q[0]-6.5)-c[0],Y=pw[1]+.5*(q[1]-s.gl)-c[1];top=`<path transform="translate(${F(X)} ${F(Y)}) rotate(${F(-20*bite.got)}) scale(${F(.55+.45*bite.got)})" d="M-3.200 0L-1.600 -2.800H1.600L3.200 0L1.600 2.800H-1.600Z" fill="#E39A1F" stroke="#7A4A12" stroke-width=".8"/>`}
 if(!A.t){A.t=document.createElementNS('http://www.w3.org/2000/svg','g');A.s.append(A.t)}A.t.innerHTML=top;
 A.s.setAttribute('transform',`translate(${F(c[0])} ${F(c[1])})`)}}}
return{pose,plan,path,BODY,AN,TAIL,HEAD,phase,AT,TC,OFF,get PC(){return PC},get K(){return K}}})();
// 风干的巢：一碰就碎，不落地，倒飞转身飞走。乌鸦是 t 的函数；碎块先整段算好存下来，拖到哪里都对
const Dry=(()=>{const {PI,sin,cos,min,max,abs,floor,hypot}=Math,cl=v=>max(0,min(1,v)),ez=u=>{u=cl(u);return u*u*(3-2*u)},mix=(a,b,u)=>a+(b-a)*u,F=v=>(+v).toFixed(2),n1=v=>(+v).toFixed(1);
const TC=Eat.TC,KT=Turn.T.kick,END=TC+3.6-KT+1.1;
// 接缝：碰到那一刻的姿势差多少，慢慢补回来
// 往前飞：不刹了，身子放平，从塌下来的碎块前面冲过去
const FW=(()=>{const{tr}=Turn,k=KT,ph=x=>{const a=4,b=2.7,s=.55,e=1.2;return x<s?a*x:x<e?a*s+a*(x-s)+(b-a)*(x-s)**2/2/(e-s):a*s+(a+b)/2*(e-s)+b*(x-e)};return{path:tr([[k,7,1],[k+.13,-3,8],[k+.36,-25,21],[k+.7,-84,25],[k+1.1,-180,10],[k+1.6,-335,-10],[k+2.3,-590,-34]]),BODY:tr([[k,-61],[k+.13,-55],[k+.42,-31],[k+.85,-13],[k+1.3,-6],[k+3,-6]]),AN:tr([[k,40],[k+.15,46],[k+.5,35],[k+1.0,19],[k+3,14]]),TAIL:tr([[k,-16,60],[k+.16,8,68],[k+.5,8,38],[k+1.0,1,19],[k+3,0,16]]),HEAD:tr([[k,35,-104,4],[k+.16,33,-108,-9],[k+.6,45,-104,-3],[k+1.1,50,-98,0],[k+3,50,-98,0]]),phase:t=>ph(t-k),yaw:()=>0,hyaw:()=>0}})();
let mode={dir:'back',co:0};
const d0=(a,b)=>a(TC).map((v,i)=>v-b(KT)[i]),JB={c:d0(Eat.path,Turn.path),th:d0(Eat.BODY,Turn.BODY)[0],an:d0(Eat.AN,Turn.AN)[0],ta:d0(Eat.TAIL,Turn.TAIL),h:d0(Eat.HEAD,Turn.HEAD),ph:Eat.phase(TC)-1},J1={...JB,c:d0(Eat.path,FW.path),th:d0(Eat.BODY,FW.BODY)[0],an:d0(Eat.AN,FW.AN)[0],ta:d0(Eat.TAIL,FW.TAIL),h:d0(Eat.HEAD,FW.HEAD)};
const say=t=>t<1?'从旁边飞过来':t<TC-.02?'身子立起来，两只爪往前伸':t<TC+.32?'爪尖一碰，碎了':mode.dir=='fwd'?(t<TC+.75?'没落稳，顺着往前冲':'放平身子，往前飞走'):t<TC+.72?'没落稳，倒着扑翅膀退开':t<TC+1.3?'转身':'加速飞走，碎块落了一地';
function pose(t){if(t<TC)return{...Eat.pose(t),say:say(t)};const fw=mode.dir=='fwd',J0=fw?J1:JB,x=t-TC,q=1-ez(x/.26),dip=sin(PI*cl(x/.62))**1.2;
 const J={c:[J0.c[0]*q-(fw?0:8*sin(PI*cl(x/.3))),J0.c[1]*q+(fw?0:9*dip)],th:J0.th*q-5*sin(PI*cl(x/.4)),an:J0.an*q,ta:[J0.ta[0]*q,J0.ta[1]*q+14*dip],h:[J0.h[0]*q-3*dip,J0.h[1]*q-3*dip,J0.h[2]*q-9*dip],ph:J0.ph*(1-ez(x/.7)),k:.42*ez(x/.07)*ez((.55-x)/.25),bw:-3*dip,g:r=>.75*sin(PI*cl((r+.01)/.16)),...(fw?{M:FW,tk:KT+.5}:{})};
 return{...Turn.pose(KT+x,J),say:say(t)}}
return{pose,TC,tr:KT,set dir(v){mode.dir=v}}})();
// ================== 乌鸦挂在蜂巢上：吃新鲜的、碰碎干的、倒飞转身 ==================
// 隐藏页用 Hang.pose 知道它在哪；画面页拿同一份描述 d，用 Hang.draw 画。坐标都是“鸦在右边、脸朝左”，左边整个翻过来
// d：k 'eat'/'dry'/'esc'，t 时间，t0 从哪一刻接进来，ph 翅膀节拍差，n 吃几块，f 哪块后扑翅膀，v 'back'/'fwd'，qn qf 两只脚，x y m 位置和翻不翻，j 被吓到时和当时姿势的差，cw 张嘴叫
const Hang=(()=>{let D={};const ez=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)};
const fix=s=>{const j=D.j;if(j){const k=1-ez((D.t-D.t0)/.24);if(k>0){for(const q of['th','tail','ts','R','an','k','F'])s[q]+=(j[q]||0)*k;s.hc=[s.hc[0]+j.hc[0]*k,s.hc[1]+j.hc[1]*k]}}if(D.cw)s.k=Math.max(s.k||0,D.cw)};
const ph=t=>D.ph?D.ph*(1-ez((t-D.t0)/.8)):0;
const pose=d=>{D=d;Turn.QN=d.qn;Turn.QF=d.qf;Eat.plan(d.n||0,d.f??-1);if(d.k=='dry'){Dry.dir=d.v;return Dry.pose(d.t)}return d.k=='esc'?Turn.pose(d.t):Eat.pose(d.t)};
const draw=(g,d)=>{const p=pose(d);if(!g.w){g.innerHTML='<g></g>';g.w=g.firstChild}g.setAttribute('transform',`translate(${d.x.toFixed(2)} ${d.y.toFixed(2)}) scale(${d.m} 1)`);p.rd(g.w)};
return{fix,ph,pose,draw}})();
window.__w=(()=>{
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
 const D=Math.abs(x1-x0),dir=x1>=x0?1:-1,far=cl(D/620),arch=P.hh*mix(.42,1,far),T1=(mode==='stand'?.62:mode==='fall'?.5:.32)+(D<=600?D/P.sp:600/P.sp+(D-600)/(P.sp*2.9))+Math.abs(y1-y0)/(Math.abs(y1-y0)>420?380:900);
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

// ================== 世界 ==================
const Q={sz:.55,jump:45,up:50,carry:22,brk:40,eat:30,wall:45,back:45,small:15,hit:100,wait:12,gw:30,joy:100,neck:64};
const E={veg:1,snail:1,crow:1,pool:1,sun:1,worm:1,bee:1},RULE={small:50,hive:25,corner:30,smellc:40,fwd:60,lick:85,sturn:80,wax:75,hang:40,dig:20,hunt:50,grab:55,come:40,smell:60,half:50,re:70,cb:40,snap:30,cs:50,shake:40,eats:70,all:20,ignore:55,purple:50,pool:10,sun:10,fall:20,worm:40,hide:35,preen:50,visit:50};
let LV=1,resting=false,rstT=0;const lk=p=>Math.random()*100<p*LV,ck=p=>Math.random()*100<p*LV*(Nt.isNight()?.5:1);
const WL=0,OC=OldCrow,SB=OldSnail;let scr=[],F=0,RS=0,pace=1,OX=0,OY=0,snapG=null,snShot=null,cawT=-1e9,PX_=[0,0];
const use=i=>{if(i>=scr.length)i=0;F=i;const s=scr[i];ww=s.w;GY=hh=s.h;OX=s.x0;OY=s.y0;return s};
// 旁边（或下面）有没有别的屏幕：a、b 是当前屏幕里的坐标
const nbr=(a,b,i=F)=>{const o=scr[i],x=o.x0+a,y=o.y0+b;return scr.findIndex((q,j)=>j!==i&&x>=q.b.x&&x<=q.b.x+q.b.width&&y>=q.b.y&&y<=q.b.y+q.b.height)};
const scrAt=(x,y)=>{let k=0,bd=1e9;scr.forEach((s,i)=>{const b=s.b,d=Math.hypot(Math.max(b.x-x,0,x-b.x-b.width),Math.max(b.y-y,0,y-b.y-b.height));if(d<bd){bd=d;k=i}});return k};
const outer=(d,i=F)=>nbr(d>0?scr[i].w+5:-5,scr[i].h-60,i)<0;
const inW=x=>Math.max(24,Math.min(ww-24,x)),pick=p=>Math.random()*100<p;
let ww=868,hh=505,snap=null,msg='',seq=[],plants=[],seeds=[],EP=null,pl=null,batch=0,clk=0,logs=[],TXT='愿你取得神明的注视';var wm='溜达';
const log=t=>{logs.unshift({t:clk,s:t});if(logs.length>200)logs.pop();if(log.on)log.on()};
const C={act:'',big:-1e9,bathAt:-1e9,fromBath:-1e9,preen:-1e9,preenSoon:0,napAt:0,fe:0,feT:180,sv:null,ck:[],lookT:-1e9,stay:0,poopAt:1e9,poopN:0,tasks:[],m:'w',mt:0,fun:0,meetAt:1e9,eat:null,rolled:-1,rest:0,alone:0,off:0,cnt:{}};
const cnt=k=>C.cnt[k]=(C.cnt[k]||0)+1;
const hasVeg=()=>plants.some(p=>!PM.doomed(p))||PM.tosses.length>0||Rite.on,canLeave=()=>E.veg?hasVeg()||Hide.H.on:E.snail&&sn.st!='gone';
const BK=[64,14],rot2=(v,a)=>[v[0]*cos(a)-v[1]*sin(a),v[0]*sin(a)+v[1]*cos(a)],L2W=(s,l)=>[s.p[0]+S*s.sx*(l[0]-6.5),s.p[1]+S*(l[1]-s.gl)];
const inBeak=(s,t)=>{const y=(s.ps||0)/DEG,v=rot2([mix(14,63,t)*cos(y),mix(7,14.5,t)],(s.R||0)/DEG);return L2W(s,[s.hc[0]+v[0],s.hc[1]+v[1]])};
const UP={P:-2.5,x:36,y:-110,R:0};let cur={...UP};
const J0=()=>Q.joy/100,lxOf=(x,mx=me.x,f=face)=>(x-mx)/(S*f)+6.5,maxX=()=>43+Math.sqrt((Q.neck+62)**2-78*78)*.95,MINX=16;
function body(s,c){const v=rot2([13,-48],c.P/DEG),nb=[5+v[0],-36+v[1]],d=[c.x-nb[0],c.y-nb[1]],l=Math.hypot(...d)||1,m=Math.min(l,Q.neck+4);s.hip=1;s.th=c.P;s.hc=[nb[0]+d[0]/l*m,nb[1]+d[1]/l*m];s.R=c.R;s.tail=-3+.45*Math.max(0,c.P);cur={P:c.P,x:s.hc[0],y:s.hc[1],R:c.R};return s}
// 嘴尖要到 lx：身子弯多少、嘴朝哪边，挑最省力的
function reach(lx,y=H-3,jit=0,RP=null){const f=(lx-MINX)/(maxX()-MINX),pp=9+25*cl(f),rp=(RP??mix(104,34,cl(f)))+jit;let b=1e9,o=null;for(let P=2;P<=40;P+=2){const v=rot2([13,-48],P/DEG),nb=[5+v[0],-36+v[1]];for(let R=10;R<=122;R+=3){const t=rot2(BK,R/DEG),x=lx-t[0],yy=y-t[1],m=Math.hypot(x-nb[0],yy-nb[1]);const c=(m>Q.neck?(m-Q.neck)*9:0)+(m<27?(27-m)*3:0)+(m-42)**2*.012+(P-pp)**2*.03+(R-rp)**2*.012+(yy>-15?(yy+15)*5:0)+(x<nb[0]-12?(nb[0]-12-x)*1.2:0);if(c<b){b=c;o={P,x,y:yy,R}}}}return o}
const lerp=(a,b,k,kb=k)=>({P:mix(a.P,b.P,kb),x:mix(a.x,b.x,k),y:mix(a.y,b.y,k),R:mix(a.R,b.R,k)});
const J=(dur,f,end)=>({dur,step(t,dt){const s=stand();s.sx=face;s.p=[me.x,me.y];return f(Math.min(1,t/dur),t,s,dt)||s},end});
const wag=(s,k=1)=>{s.tail+=5*k*J0()*sin(T/48);s.ts+=5*k*J0()};

function wfoot(p){const A=22;p-=Math.floor(p);if(p<.6)return[A-2*A*p/.6,0,0];const u=(p-.6)/.4;return[-A+2*A*ease(u),-15*sin(PI*u),u<.6?42*sin(PI*u/.6):-12*sin(PI*(u-.6)/.4)]}
const walk=x1=>{const x0=me.x,D0=Math.max(.05,Math.abs(x1-x0)/S),dir=x1>=x0?1:-1,v=90,r=Math.min(.28,D0/v),dur=D0/v+r;return J(dur,(u,t,s)=>{msg=wm;const d=t<r?v*t*t/2/r:t<dur-r?v*(t-r/2):D0-v*(dur-t)*(dur-t)/2/r,ph=d/(44/.6),m=Math.min(ease(t/r),ease((dur-t)/r),1);body(s,UP);s.p=[x0+dir*S*d,GY];s.gl=H+2.2*m*cos(ph*4*PI+.6);s.th+=1.6*m*sin(ph*2*PI);s.tail+=2.5*m*sin(ph*4*PI);s.ey=.6;s.feet=[0,1].map(i=>{const f=wfoot((dir===face?1:-1)*ph+i*.5);return[mix(BX[i],f[0]+(i?8:-1),m),s.gl+f[1]*m,f[2]*m]})},()=>{me.x=x1})};

const flip=d=>{const f0=face;return J(.3,(u,t,s)=>{msg='倒两脚转个身';const c=cos(PI*u),a=4*u*(1-u);s.sx=(u<.5?f0:d)*Math.max(.1,Math.abs(c));s.p=[me.x,me.y];body(s,UP);s.feet=BX.map((b,i)=>{const e=i?cl(u/.6):cl((u-.4)/.6);return[b,H-9*sin(PI*e),10*sin(PI*e)]})},()=>{face=d})};
function flutterTo(x1,y1,tx){const y0=me.y;const x0=me.x,D=Math.abs(x1-x0),dir=x1>=x0?1:-1,h=mix(20,40,cl(D/170)),TA=.36+D/300,n0=Math.max(2,Math.round(TA*4.6)),t0=.13,t2=.24;return J(t0+TA+t2,(u,t,s)=>{msg=tx;
 if(t<t0){const v=ease(t/t0);body(s,{P:mix(-2.5,12,v),x:36+2*v,y:-110+10*v,R:4*v});s.gl=H-15*v;s.feet=BX.map(b=>[b,s.gl,0]);s.F=1-.6*v;s.w=.93;s.an=40;setWing(1);return}
 t-=t0;if(t<TA){const v=t/TA,a=1-Math.pow(Math.abs(2*v-1),2.2),x=mix(x0,x1,mix(v,ease(v),.35)),w=.93+v*n0,b=sin(2*PI*(w-.3)),e=ease(v/.18),z=ease((v-.72)/.28);body(s,{P:mix(12,mix(2,-17,z),e),x:mix(38,44,e)-5*z,y:mix(-100,-105,e)-6*z,R:mix(4,-6,e)+8*z});s.p=[x,mix(y0,y1,ease(v))-h*a-2.2*b*a];s.gl=H;s.F=.4*(1-ease(v/.12));s.w=w;s.an=mix(40,mix(28,54,z),e);setWing(mix(1.05,.95,z));s.ts=mix(26,80,z);s.tail+=12*z;s.off=1;s.hp=mix(.8,.3,z);const k=ease(v/.25)*(1-z);s.feet=BX.map((f,i)=>[mix(f+8*z,-22+i*10,k),mix(H,-14,k),mix(-10*z,55,k)]);s.ex=.9;s.ey=.6;return}
 t-=TA;const v=t/t2,q1=sin(PI*cl(v*1.3))*(1-v*.4);body(s,{P:mix(-17,-2.5,ease(v*2.2))+11*q1,x:mix(39,36,v),y:-110+7*q1,R:2*(1-v)});s.p=[x1,y1];s.gl=H-10*q1;s.feet=BX.map(b=>[b,s.gl,0]);s.F=cl(v*1.25);s.w=.93;s.an=mix(54,38,v);s.ts=mix(80,14,ease(v));setWing(1)},()=>{me.x=x1;me.y=y1;cur={...UP}})}

function snOut(st){if(['retract','grab','held','gone','ball','bfall','air'].includes(st)){sn.m=null;sn.lift=0;sn.mo=null}if(['grab','held','gone'].includes(st))sn.goal=null}
const bye=t=>{log('乌鸦'+t);cnt('走');C.tasks=[];C.eat=null;C.alone=rnd(180,540)};
let LP=0;                       // 花瓣、屎、碎屑在哪块屏幕
// ---------- 蜗牛 ----------
const RR=31;var sn={x:300,y:0,k:.55,fl:-1,e:1,b:0,g:1,ph:0,mv:0,st:'gone',t:0,rot:0,cr:0,shake:0,sq:0,sv:0,tp:null,tl:0,big:0,lk:0,vx:0,vy:0,ws:8,naked:0,hold:null,e0:1,om:0};
let shards=[],dust=[];
const R1=()=>RR*sn.k,to=(st,o={})=>{snOut(st);sn.st=st;sn.t=0;Object.assign(sn,o)},cenS=()=>[sn.x,sn.y-R1()],tailS=()=>[sn.x-sn.fl*sn.k*58,sn.y-sn.k*4];
const puff=(x,y,n0,v=70)=>{for(let i=0;i<n0;i++)dust.push({sc:F,gy:GY,x,y,vx:rnd(-v,v),vy:rnd(-v*1.2,-10),t:0})};
function smash(){const[x,y]=cenS(),k=sn.k;for(let i=0;i<10;i++){const a=rnd(0,2*PI),r=rnd(4,20)*k;shards.push({sc:F,gy:GY,x:x+cos(a)*r,y:y+sin(a)*r,vx:cos(a)*rnd(40,190),vy:-rnd(60,300),a:rnd(0,360),w:rnd(-600,600),t:0,s:rnd(.6,1.3)*k,k:i%3})}puff(x,y,8,110);
 const air=sn.y<GY-2;sn.g=0;sn.naked=1;sn.e=1;sn.b=1;sn.cr=0;sn.rot=0;sn.tl=0;sn.tp=null;if(air)to('bfall',{vy:0,vx:0});else to('ball',{sv:-5})}
function stepS(d){const s=sn;s.t+=d;s.ph+=d*1.4;let mv=0;s.sv+=(-s.sq*420-s.sv*13)*d;s.sq=Math.max(-.4,Math.min(.4,s.sq+s.sv*d));s.shake*=Math.exp(-d*14);
 if(s.naked&&s.st!='ball'&&s.st!='held'&&s.g<1){s.g=Math.min(1,s.g+d/Q.gw);if(s.g>=1)s.naked=0}
 if(s.st=='crawl'){s.e=1;mv=1;s.ph+=d*2.2;const v=20*Math.max(0,1+.8*sin(s.ph));if(!s.stay)s.x+=s.fl*v*d*(s.k/.55);else mv=.15;if(s.x<60&&s.fl<0||s.x>ww-60&&s.fl>0)s.fl*=-1}
 else if(s.st=='grab'){s.e=1}
 else if(s.st=='retract'){s.e=s.e0*(1-ease(s.t/.4));if(s.tp){const q=Math.exp(-d*16);s.tp=[s.tp[0]*q,s.tp[1]*q]}if(s.t>=.4){s.e=0;s.tp=null;to('shell',{sv:-3})}}
 else if(s.st=='shell'){s.e=0;s.rot+=(0-s.rot)*(s.settle?1-Math.exp(-d*5):0);if(s.pin)s.t=0;const l=s.ws-s.t;if(l<1.2&&s.t>1)s.shake=.9*sin(s.t*30);if(l<=0)to('emerge')}
 else if(s.st=='emerge'){const u=s.t/1.8;s.rot*=.9;s.e=cl(u*1.02-.06*sin(PI*Math.min(1,u*2)));s.cr*=.995;if(u>=1){s.e=1;s.stay=0;to('crawl')}}
 else if(s.st=='air'){s.tl=Math.max(0,s.tl-d*210);s.vy+=900*d;s.x+=s.vx*d;s.y+=s.vy*d;s.rot+=s.om*d;const r=R1();for(const w of[-1,1]){const W=w<0?WL+r:ww-WL-r;if((s.x-W)*w>0){s.x=W;puff(s.x+w*r,s.y-r,5);if(s.willBreak){s.willBreak=0;smash();s.vx=-w*30;return}s.vx*=-.6;s.om*=-.6;s.bounced=1}}
  if(s.y>=GY){s.y=GY;if(s.willBreak){s.willBreak=0;smash();return}s.vy*=-.35;s.vx*=.94;puff(s.x,GY,3,40);s.om=s.vx/r*DEG;if(Math.abs(s.vy)<50){s.vy=0;to('roll')}}}
 else if(s.st=='roll'){s.tl=0;const r=R1();s.y=GY;s.vx*=Math.exp(-d*1.5);s.x+=s.vx*d;s.rot+=s.vx*d/r*DEG;if(s.x<WL+r){s.x=WL+r;s.vx=Math.abs(s.vx)*.6}if(s.x>ww-WL-r){s.x=ww-WL-r;s.vx=-Math.abs(s.vx)*.6}if(Math.abs(s.vx)<4){s.rot=((s.rot+180)%360+360)%360-180;to('shell',{ws:Q.wait,settle:0,wait:1})}}
 else if(s.st=='bfall'){s.vy+=900*d;s.x+=s.vx*d;s.y+=s.vy*d;if(s.y>=GY){s.y=GY;to('ball',{sv:-6});puff(s.x,GY,3,30)}}
 else if(s.st=='ball'){s.b=1;s.shake=s.t<3?.8*sin(T/22):0;if(s.pin)s.t=Math.min(s.t,2.9);if(s.t>=8)to('uncurl')}
 else if(s.st=='uncurl'){s.b=1-ease(s.t/1.3);if(s.t>=1.3){s.b=0;s.stay=0;to('crawl')}}
 s.mv+=(mv-s.mv)*Math.min(1,d*6);
}
// ---------- 乌鸦的动作 ----------
const LY=y=>H+(y-me.y)/S,lookK=(s,y)=>{s.ps=55*y};
const rise=(txt,D=.2)=>{const a={...cur};return J(D,(u,t,s)=>{msg=txt;body(s,lerp(a,UP,ease(u)));s.ex=.8;s.ey=.5})};
const wait=(D,txt,f)=>J(D,(u,t,s)=>{msg=txt;body(s,UP);f&&f(s,u,t)});
// 头慢慢伸过去，斜着一口咬住蜗牛的尾巴
const lunge=()=>{const h=tailS(),d=reach(lxOf(h[0]),LY(h[1]),0,46),a={...cur};return J(.62,(u,t,s)=>{msg='头往前伸，凑近尾巴';sn.stay=1;const k=u<.72?.72*ease(u/.72):.72+.28*Math.pow((u-.72)/.28,2);body(s,lerp(a,d,k,ease(u)));s.k=.42*ease((u-.5)/.3);s.ex=.9;s.ey=.7;s.tail+=4*u},()=>{to('grab')})};
const tipM=s=>{const p=inBeak(s,.93),t=tailS();sn.tp=[(p[0]-t[0])/(sn.k*sn.fl),(p[1]-t[1])/sn.k]};
const tug=()=>{const a={...cur},b={P:a.P-10,x:a.x-20,y:a.y-10,R:a.R-12},x0=sn.x;return J(.5,(u,t,s)=>{msg='咬住尾巴，往后拉';const k=ease(u*1.15);body(s,lerp(a,b,k));s.k=.42*(1-ease(u/.12))+.1;s.ex=.8;s.ey=.5;s.bw=2;s.tail+=6*k;sn.x=x0-face*S*5*k;tipM(s)},()=>{to('retract',{e0:1,sv:-4,ws:8,pin:1,settle:1})})};
// 吓得往后退两步：前后脚交替，不并脚

function backSteps(n0=2){const x0=me.x,a={...cur},tj=.25,dd=15;return J(tj*n0+.12,(u,t,s)=>{msg='赶紧松口，吓得往后退两步';for(let i=0;i<n0;i++){if(t<tj){const v=t/tj,h=4*v*(1-v),z=i?1:ease(t/.12);body(s,lerp(a,{P:-9+4*v,x:31,y:-113,R:-5},z));s.p=[inW(x0-face*dd*(i+v)),me.y-3*h];s.feet=BX.map((b,j)=>{const e=(j^i&1)?cl(v/.62):cl((v-.38)/.62);return[b+15*(1-e)*(i||j?1:.4)-7+(j?3:0),H-14*sin(PI*e)+3*h,-14*sin(PI*e)]});s.k=.45*(1-(i+v)/n0);s.tail=-10-6*h;s.F=1-.36*h*(i?.4:1);s.w=.93;s.an=40;setWing(1);s.ex=1;s.ey=.3;return}t-=tj}
 body(s,UP);s.p=[inW(x0-face*dd*n0),me.y];const v=ease(t/.12);s.feet=BX.map((b,j)=>[b-(1-v)*(j?4:7),H,0]);s.ex=1},()=>{me.x=inW(x0-face*dd*n0);cur={...UP}})}
// 小心谨慎：压低身子，飞快地左瞄右瞄，提防别人偷袭
const wary=(txt='先左右看看，提防有人偷袭',D=1.35)=>{const a={...cur},g=Math.random()<.5?1:-1,K=[[0,0],[.12,-1],[.4,-1],[.47,1],[.76,1],[.83,-.35],[.93,-.35],[1,0]];return J(D,(u,t,s)=>{msg=txt;const z=ease(u/.16)*(1-ease((u-.9)/.1));body(s,lerp(lerp(a,UP,ease(u/.16)),{P:5,x:39,y:-101,R:3},z));let y=0;for(let i=1;i<K.length;i++)if(u<=K[i][0]){const w=ease((u-K[i-1][0])/(K[i][0]-K[i-1][0]));y=mix(K[i-1][1],K[i][1],w);break}s.ps=78*y*g;s.gl=H-5*z;s.feet=BX.map(b=>[b,s.gl,0]);s.ex=.5;s.bw=1.5})};
const peer=()=>{const g=Math.random()<.5?1:-1;return J(1,(u,t,s)=>{msg='蜗牛缩进壳里了，它歪头瞅瞅';const z=sin(PI*cl(u*1.05));body(s,{P:-2.5+4*z,x:36+4*z,y:-110+3*z,R:8*z});s.ro=(u<.5?18:-14)*g*Math.abs(sin(PI*2*u));s.ex=.9;s.ey=.6})};
// 跳到某处（跳上壳、跳下来）
function leap(x1,y1,h,txt,D=.4){const x0=me.x,y0=me.y,a={...cur};return J(.13+D+.13,(u,t,s)=>{msg=txt;if(t<.13){const v=ease(t/.13);body(s,lerp(a,{P:11,x:38,y:-101,R:4},v));s.gl=H-13*v;s.feet=BX.map(b=>[b,s.gl,0]);s.ex=.9;s.ey=-.2;return}t-=.13;if(t<D){const v=t/D,m=4*v*(1-v);body(s,{P:mix(mix(11,-13,ease(v*3)),4,ease(v*1.6-.6)),x:38,y:-109-3*m,R:-6*m+6*v});s.p=[mix(x0,x1,v),mix(y0,y1,v)-h*m];s.F=1-.8*ease(v*5)*(1-ease((v-.75)/.25));s.w=.93+v*2;s.an=42;setWing(.85);s.tail=9*m;s.ts=14+22*m;s.feet=BX.map(b=>[b-8*m+3*v,H+4*m,24*m*(1-v)]);s.ey=.7;return}t-=D;const v=t/.13;body(s,{P:mix(8,-2.5,v),x:37,y:mix(-104,-110,v),R:0});s.p=[x1,y1];s.gl=H-9*(1-v);s.feet=BX.map(b=>[b,s.gl,0])},()=>{me.x=x1;me.y=y1;cur={...UP}})}
// 一只脚踩在壳上，一只脚站地
let fk=0;const FC=()=>{const a=.62;return[sn.x-face*R1()*cos(a),sn.y-R1()*(1+sin(a))]},feetOn=(s,lift=0)=>{const c=sn.g>.5?(sn.fc=FC()):sn.fc,x=lxOf(c[0]),y=LY(c[1]);s.feet=[[BX[0],s.gl,0],[mix(BX[1],x,fk),mix(s.gl,y,fk)-lift,-26*fk]];s.hp=mix(1,.7,fk)};
const stepOn=()=>J(.46,(u,t,s)=>{msg='抬起一只脚，踩住壳';const k=ease(u);fk=k;body(s,{P:-2.5-4*k,x:36+2*k,y:-110-2*k,R:8*k});s.ey=.8;s.ex=.7;feetOn(s,10*sin(PI*u))});
// 啄一下：F 力度，pt 啄哪儿（世界坐标），R0 嘴的角度
function peck(pt,F,R0,txt,hit){const a={...cur},p=pt(),d=reach(lxOf(p[0]),LY(p[1]),0,R0),hi={P:-2.5-10*F,x:36-10*F,y:-110-11*F,R:-4*F},tu=.13+.09*F,td=.05+.03/F,th=.1+.05*F;let did=0;return J(tu+td+th,(u,t,s)=>{msg=txt;let c;if(t<tu)c=lerp(a,hi,ease(t/tu));else if(t<tu+td){const v=(t-tu)/td;c=lerp(hi,d,v*v)}else{const v=(t-tu-td)/th;c={P:d.P-4*F*sin(PI*v),x:d.x-7*F*sin(PI*v*.7),y:d.y-9*F*sin(PI*v*.7),R:d.R-6*F*sin(PI*v*.7)};if(!did){did=1;puff(p[0],p[1],2+3*F|0,60);sn.shake=3*F*face*sn.fl;sn.sv=-2.4*F;hit&&hit()}}
 body(s,c);if(fk>0){if(sn.g<.5)fk=Math.max(0,fk-.09);feetOn(s)}s.bl=Math.max(s.bl,t>tu+td*.6?.7:0);s.bw=2.5*F;s.ex=.7;s.ey=.7;if(t>tu)s.tail-=8*F})}
// 夹起来，往上一甩吞掉；whole=连壳
let held=0;const getB=()=>[sn.x,sn.y-(sn.g<.5?15:RR*1.25)*sn.k];
const grabB=()=>{const p=getB(),a={...cur},d=reach(lxOf(p[0]),LY(p[1]),0,sn.g<.5?72:58);return J(.26,(u,t,s)=>{msg=sn.g<.5?'一口叼住':'太小了，连壳一起叼';const k=ease(u);body(s,lerp(a,d,k,ease(u*1.2)));s.k=.7*ease((u-.2)/.5);s.ex=.8;s.ey=.8;wag(s)},()=>{held=1;sn.k0=sn.k;sn.y0=sn.y;to('held',{e:0,hold:.86,rot:0,shake:0});if(sn.b)sn.e=1})};
const toss1=()=>{const a={...cur},b={P:a.P*.3,x:34,y:-112,R:-24};return J(.56,(u,t,s)=>{msg='一仰头，赶紧吞了';const k=u<.42?ease(u/.42):1,back=ease((u-.72)/.28);body(s,lerp(lerp(a,b,k),UP,back));s.k=u<.3?mix(.62,.5,u/.3):u<.45?mix(.5,.95,ease((u-.3)/.15)):.95*(1-ease((u-.62)/.13));sn.hold=mix(.86,.02,ease((u-.34)/.28));sn.k=sn.k0*mix(1,sn.g<.5?.62:.72,ease(u/.3))*(1-ease((u-.5)/.14));s.bl=Math.max(s.bl,u>.7?.8*sin(PI*(u-.7)/.3):0);s.gl=H-3*sin(PI*cl((u-.6)/.4));s.feet=BX.map(b=>[b,s.gl,0]);wag(s)},()=>{held=0;to('gone',{b:0,cr:0});sn.k=.001})};
const look2=txt=>J(1.5,(u,t,s)=>{msg=txt;const y=u<.44?ease(u/.12)*(1-ease((u-.34)/.1)):-ease((u-.46)/.12)*(1-ease((u-.88)/.12));body(s,{...UP,x:36-3*Math.abs(y)});lookK(s,y);s.ex=.4});
const startle=()=>J(.26,(u,t,s)=>{msg='壳碎了！吓一大跳';const k=sin(PI*u);body(s,{P:-10*k-2.5,x:33,y:-111-4*k,R:-6*k});s.p=[me.x-face*5*u,me.y-11*k];s.feet=BX.map(b=>[b,H+10*k,18*k]);s.k=.8*k;s.ex=1;s.F=1;s.tail=8*k},()=>{me.x-=face*5});
const wrapF=(j,txt)=>{const st=j.step;j.step=(t,dt)=>{const s=st(t,dt);msg=typeof txt=='function'?txt(s,t):txt;return s};return j};
const flyOut=(d,txt)=>{if(!canLeave()){const x1=inW(me.x>ww/2?rnd(60,ww*.35):rnd(ww*.65,ww-60)),e=x1>me.x?1:-1;face=e;return wrapF(fly(x1,GY),'吓得飞开了')}bye('飞走了');face=d;return wrapF(fly(d>0?ww+110:-110,60,'out'),txt)};
const leave=()=>{let d=-face;if(me.x+d*110<30||me.x+d*110>ww-30)d=-d;return[()=>d===face?null:flip(d),()=>{wm='没意思，接着溜达';return walk(inW(me.x+d*rnd(80,150)))}]};
const step1=()=>{fk=0;return null},dash=()=>{const r=face>0?ww-me.x:me.x,d=r>170||r>=ww/2-1?face:-face;if(d!==face){seq.unshift(dash);return flip(d)}wm='边走边溜';return flutterTo(me.x+d*Math.min(rnd(95,130),Math.max(d>0?ww-me.x:me.x)-30),GY,'吃完马上小飞一下，走人')};
const goOff=()=>{wm='接着溜达';return walk(inW(me.x+face*60))},afterEat=()=>[dash,goOff];
const flyAway=()=>{const d=face,far=d>0?ww-me.x:me.x;wm='飞到远处，接着溜达';seq.unshift(goOff);return wrapF(fly(inW(d>0?ww*rnd(.78,.88):ww*rnd(.12,.22)),GY),'吃完就飞走，换个地方')};
const eatBall=()=>[()=>{sn.pin=1;return null},()=>goNear(getB()[0],62),()=>wary(),grabB,toss1];
const goNear=(x,l)=>{const d=x>=me.x?1:-1,x1=Math.max(24,Math.min(ww-24,x-d*S*(l-6.5)));if(d!==face)seq.unshift(()=>flip(d));wm='凑过去';return Math.abs(x1-me.x)>3?walk(x1):null};
// ---------- 叼起壳，飞起来，半空松口 ----------
const HR=.55,TLT=76,RO=66;
const tipR=(s,t)=>{const y=(s.ps||0)/DEG,v=rot2([mix(14,63,t)*cos(y),mix(7,14.5,t)*cos((s.ro||0)/DEG)],(s.R||0)/DEG);return L2W(s,[s.hc[0]+v[0],s.hc[1]+v[1]])};
const bdir=s=>{const a=((s.R||0)+9)/DEG;return[cos(a)*s.sx,sin(a)]};
const fixR=(d,ro)=>{const v=rot2([0,14.5*(1-cos(ro/DEG))],d.R/DEG);return{...d,x:d.x+v[0],y:d.y+v[1]}};
const grabShell=()=>{const c=cenS(),R0=48,g=(R0+9)/DEG,p=[c[0]-face*cos(g)*R1()*HR,c[1]-sin(g)*R1()*HR],a={...cur},d=fixR(reach(lxOf(p[0]),LY(p[1]),0,R0),RO);return J(.95,(u,t,s)=>{msg=u<.55?'歪过头，把嘴横过来':'横着卡住壳';const k=ease(u*1.02);body(s,lerp(a,d,k,ease(u*1.15)));s.ro=RO*ease(u/.6);s.k=.95*ease((u-.12)/.4)*(1-.2*ease((u-.82)/.18));s.ex=.9;s.ey=.6;s.bw=2*u},()=>{const h=cenS();to('held',{big:1,rot0:sn.rot,tl:0,off:null});sn.gx=h})};
const liftS=()=>{const a={...cur};return J(.75,(u,t,s)=>{msg='头正回来，壳就横过来了';const k=ease(u);body(s,lerp(a,{P:-8,x:32,y:-116,R:-7},k));s.ro=RO*(1-ease((u-.1)/.75));s.k=.76;sn.tl=TLT*ease((u-.1)/.75);sn.lk=k;s.ex=.6;s.tail-=6*u},()=>{sn.lk=1})};
let vlast=[0,0],plast=null;
const carry=br=>{const d=ww-me.x>me.x?1:-1;if(d!==face){seq.unshift(()=>carry(br));return flip(d)}const j=fly(d>0?ww+110:-110,40,'out'),st=j.step,x0=me.x,xr=d>0?Math.min(ww*.6,x0+Math.max(70,(ww-x0)*.36)):Math.max(ww*.4,x0-Math.max(70,x0*.36));let off=0;j.step=(t,dt)=>{const s=st(t,dt);msg=off?'空中突然松口':'叼着壳起飞';if(!off){s.k=.76;if((s.p[0]-xr)*d>0){off=t;log('乌鸦把蜗牛扔了出去');const dist=d>0?ww-WL-R1()-sn.x:sn.x-WL-R1(),v=Math.max(260,Math.min(820,dist/rnd(.36,.5)));to('air',{big:0,vx:d*v,vy:-rnd(20,70),om:d*rnd(200,420),willBreak:br?1:0,pin:0})}}else{s.k=.5*(1-ease((t-off)/.3));s.R+=8*Math.max(0,1-(t-off)*2)}return s};return j};
const comeBack=()=>{me.out=0;const d=sn.x>ww/2?1:-1;face=d;me.x=d>0?-80:ww+80;me.y=Math.max(50,hh*.2);const x=Math.max(30,Math.min(ww-30,sn.x-d*S*70));return wrapF(fly(x,GY,'in'),'飞回来吃掉')};
const until=(f,D,txt)=>({dur:99,step(t){const s=stand();s.p=[-300,-300];if(f()&&t>D)this.dur=0;msg=txt();return s}});
const peer2=()=>J(.9,(u,t,s)=>{msg='咦，回来看看小肉球';const z=sin(PI*cl(u*1.05));body(s,{P:3*z-2.5,x:36+5*z,y:-110+4*z,R:12*z});s.ro=18*sin(PI*2*u);s.ex=.9;s.ey=.8});

// ================== 天气：水坑、阳光、蜗牛的黏液 ==================
const Nt=(()=>{const abs=Math.abs;let hrs=null;const c0=document.createElement('canvas');
const hour=()=>{if(hrs!=null)return hrs;const d=new Date();return d.getHours()+d.getMinutes()/60},isNight=()=>{const h=hour();return h>=20||h<6},isDay=()=>{const h=hour();return h>=6&&h<18};
const front0=()=>{const f=F;let c=null;if(!me.out&&!me.wl&&me.sc===F){const x=snap&&snap.p?snap.p[0]:me.x;if(inP(x)||inP(x-30)||inP(x+30))c=x}if(c==null&&sn.st!='gone'&&sn.sc===F&&!sn.surf&&(inP(sn.x)||inP(sn.x+20)||inP(sn.x-20)))c=sn.x;if(c==null){const p=plants.find(p=>p.sc===F&&!p.wall&&p.X!=null&&inP(p.X));if(p)c=p.X}if(c==null)c=Cr.inWater(F);use(f);return c};
const Lt={x:0,h:0,wall:0,sc:0,w:5,g:0,st:0,t:0,dur:150,ph:0,mv:70,fast:1,used:0,hr:9};let DU=[];
const RXL=()=>Lt.w*25,H0=()=>230,SIDE=()=>Lt.hr<=12?-1:1,EL=()=>(14+cl((6-abs(Lt.hr-12))/-4+1)*34)/DEG;
const prof=d=>Lt.g*cl(1.25-abs(d)/RXL()*1.15),LIT=x=>Lt.wall||Lt.sc!==F?0:prof(x-Lt.x),frame=()=>Lt.wall?`translate(${n(Lt.wall>0?0:ww)} ${n(GY-Lt.h)}) rotate(${Lt.wall*90})`:`translate(${n(Lt.x)} ${n(GY)})`,tl=()=>Lt.wall?Lt.wall*EL():(12-Lt.hr)/6*52/DEG;
const BM=[[-.42,.52,.8,.31],[.12,.34,1,.23],[.52,.42,.62,.41]];


function sunStep(d){Lt.ph+=d;const N=Math.round(14);while(DU.length<N)DU.push({u:rnd(-.85,.85),h:rnd(.02,.95),r:rnd(.4,.95),p:rnd(0,9),v:rnd(.6,1.4),s:rnd(-1,1)});DU.length=Math.min(DU.length,N);
 for(const m of DU){m.h+=(.012*sin(Lt.ph*.23*m.v+m.p)+.006*m.s)*d;m.u+=(.03*sin(Lt.ph*.31*m.v+m.p*2)+.008*m.s)*d;if(m.h<0||m.h>1)m.s=-m.s,m.h=cl(m.h);if(abs(m.u)>.9)m.u*=.995}}
function beams(f){if(Lt.g<.01||0)return'';const h=H0(),W=RXL();return`<g transform="${frame()} skewX(${n(tl()*DEG)})">`+BM.map(([c,w,a,fr],i)=>{const al=.24*a*(.78+.22*sin(Lt.ph*fr*2+i*2))*Lt.g*1*f;return`<g mask="url(#bm0)" opacity="${Math.min(.8,al).toFixed(3)}"><rect x="${n((c-w)*W)}" y="${n(-h*(1-.12*i))}" width="${n(2*w*W)}" height="${n(h*(1-.12*i))}" fill="url(#bh0)"/></g>`}).join('')+'</g>'}
const spot=()=>Lt.g<.01?'':`<g transform="${frame()}"><ellipse rx="${n(RXL()*1.08)}" ry="7.5" fill="url(#sp0)" opacity="${(Lt.g*(.92+.08*sin(Lt.ph*.5))).toFixed(2)}"/></g>`;
function dust(){if(Lt.g<.02)return'';const h0=H0()*.92,W=RXL(),t=Math.tan(tl());return`<g transform="${frame()}">`+DU.map(m=>{const y=m.h*h0,tw=.5+.5*sin(Lt.ph*1.1*m.v+m.p*3);return`<circle cx="${n(m.u*W-y*t)}" cy="${n(-1-y)}" r="${m.r.toFixed(2)}" fill="#FFE9B8" stroke="#C99A3C" stroke-width=".15" stroke-opacity=".5" opacity="${(Lt.g*(.25+.65*tw)*(1-m.h*.55)*(1-abs(m.u)*.4)).toFixed(2)}"/>`}).join('')+'</g>'}
// ───── 水坑
const Pd={x:0,sc:0,g:0,st:0,t:0,w:5,h:9,dur:90,a:[0,0,0],rp:[],ph:0,busy:0,fast:1,seen:0};
const HT=()=>Pd.h*Math.min(1,Math.pow(Pd.g,.55)),RX=()=>Pd.w*25*(Pd.g<1?1-Math.pow(1-Pd.g,1.6):1),RY=()=>HT()*.55,WY=()=>GY-HT()*.52;
const inP=x=>Pd.sc===F&&Pd.g>.05&&Math.abs(x-Pd.x)<RX()*.97;
const rim=u=>{const v=cl((1-Math.abs(u)**2.4));return Math.pow(v,.62)*(1+(.07*sin(u*4.2+Pd.a[0])+.05*sin(u*8.5+Pd.a[1]))*v)*(1+Pd.a[2]*u)};
function pool(k=1,front=0,open=0){const rx=RX()*k,h=HT()*(k<1?mix(.45,1,k)*k**.35:1),N=48,W0=WY();let d='';for(let i=0;i<=N;i++){const a=-cos(PI*i/N),y=GY-h*rim(a);d+=(i?'L':'M')+n(Pd.x+a*rx)+' '+(front?Math.max(y,W0):y).toFixed(2)}return open?d:d+`V${GY+2}H${n(Pd.x-rx)}Z`}
const ripple=(x,r=14,a=.8)=>{if(inP(x)&&Math.abs(x-Pd.x)<RX()*.86&&Pd.rp.length<40)Pd.rp.push({x,r,a,t:0})};
function poolBack(){if(Pd.g<.01)return'';const h=HT(),rx=RX(),o=n(Math.min(1,Pd.g*6));let s=`<g opacity="${o}"><path d="${pool()}" fill="#7FB2CC" fill-opacity=".66"/><path d="${pool(.8)}" fill="#5E97B6" fill-opacity=".28"/><path d="${pool(.52)}" fill="#4A84A6" fill-opacity=".24"/>`;
 for(const[a,b,y]of[[-.6,-.34,.5],[-.2,-.09,.74],[.34,.62,.56],[.06,.19,.8]])s+=`<path d="M${n(Pd.x+rx*a+1.5*sin(Pd.ph*2+a*9))} ${n(GY-h*y)}H${n(Pd.x+rx*b+1.5*sin(Pd.ph*2+b*7))}" stroke="#EAF7FC" stroke-width=".8" stroke-linecap="round" opacity=".7"/>`;
 return s+rips(0)+`<path d="${pool(1,0,1)}" fill="none" stroke="#E3F3F9" stroke-width=".7" opacity=".8"/></g>`}
function rips(front){let s='';const cy=WY(),ry=RY(),rx=RX();for(const r of Pd.rp)for(const q0 of[0,.22]){const u=(r.t-q0)/(1-q0);if(u<=0)continue;const R0=2+r.r*Math.pow(u,.7),c=cl(1-Math.abs(r.x-Pd.x)/rx),m=Math.min(R0,Math.max(2,rx-Math.abs(r.x-Pd.x)));const h=Math.min(ry*.75,m*.24);s+=`<path d="M${n(r.x-m)} ${n(cy)}A${n(m)} ${n(h)} 0 0 ${front?0:1} ${n(r.x+m)} ${n(cy)}" fill="none" stroke="#EFF9FD" stroke-width="${(.9*(1-u)+.2).toFixed(2)}" opacity="${((1-u)*r.a).toFixed(2)}"/>`}return s}

function poolFront(){if(Pd.g<.02)return'';const o=n(Math.min(1,Pd.g*6)),c=front0();let s='';if(c!=null){const m=RX(),st=[[0,0],[.24,.76],[.76,.76],[1,0]].map(([o,a])=>`<stop offset="${o}" stop-color="#74AAC6" stop-opacity="${a}"/>`).join('');s=`<linearGradient id="pg" gradientUnits="userSpaceOnUse" x1="${n(c-60)}" x2="${n(c+60)}" y1="0" y2="0">${st}</linearGradient><path d="${pool(1,1)}" fill="url(#pg)"/><path d="M${n(c-15)} ${n(WY())}Q${n(c)} ${n(WY()+3.4)} ${n(c+15)} ${n(WY())}" fill="none" stroke="#EFF9FD" stroke-width=".8" opacity=".8" stroke-linecap="round"/>`}return`<g opacity="${o}">${s}${rips(1)}</g>`}
// 水面金光：每个闪点有自己的节奏，只有被照到的地方亮
const GL=Array.from({length:150},(_,i)=>({u:-1+2*((i*.618034)%1),v:(i*.7548777)%1,p:(i*2.399)%6.28,f:.7+((i*.5698)%1)*1.3,big:i%6==0}));
function glints(){if(Pd.g<.05||Lt.wall||Lt.g<.02||Lt.sc!==Pd.sc)return'';const N=Math.round(56*1),rx=RX();let s='';const L=[];for(let i=0;i<24;i++)L.push(LIT(Pd.x-rx+2*rx*i/23));const mx=Math.max(...L);if(mx<.02)return'';
 s+=`<linearGradient id="gw" gradientUnits="userSpaceOnUse" x1="${n(Pd.x-rx)}" x2="${n(Pd.x+rx)}" y1="0" y2="0">${L.map((a,i)=>`<stop offset="${(i/23).toFixed(3)}" stop-color="#FFD98A" stop-opacity="${(a*.5*Math.min(1.4,1)).toFixed(2)}"/>`).join('')}</linearGradient><path d="${pool(1)}" fill="url(#gw)"/><path d="${pool(1,0,1)}" fill="none" stroke="url(#gw)" stroke-width="1.6"/>`;
 for(const g of GL.slice(0,N)){const x=Pd.x+g.u*rx*.94+2*sin(Pd.ph*1.7+g.p),a=LIT(x);if(a<.03)continue;const h=HT()*rim(g.u*.94),y=GY-h*mix(.18,.97,Math.sqrt(g.v)),w=Math.pow(Math.max(0,sin(Lt.ph*g.f*2.1*1+g.p)),2.6),k=w*Math.min(1,a*1.2);if(k<.04)continue;const r=(g.big?5.6:3.3)*(.55+.45*k),z=g.big?r*.8:1.2;
  s+=`<path d="M${n(x-r)} ${n(y)}Q${n(x)} ${n(y)} ${n(x)} ${n(y-z)}Q${n(x)} ${n(y)} ${n(x+r)} ${n(y)}Q${n(x)} ${n(y)} ${n(x)} ${n(y+z)}Q${n(x)} ${n(y)} ${n(x-r)} ${n(y)}Z" fill="#FFF3C4" stroke="#F2B93B" stroke-width="${g.big?.5:.4}" stroke-linejoin="round" opacity="${Math.min(1,k*1.3).toFixed(2)}"/>`;if(g.big)s+=`<circle cx="${n(x)}" cy="${n(y)}" r="${(1.1*k).toFixed(2)}" fill="#fff" opacity="${k.toFixed(2)}"/>`}
 return s}
// 流向根部的细水纹
let FLW=[];
function wetLeaves(p){const w=100*3,h=100*1.7;c0.width=w;c0.height=h;const x=c0.getContext('2d',{willReadFrequently:true}),op=p.op1,DD=[.8,.9,1].map(v=>{p.op1=v;x.clearRect(0,0,w,h);x.save();x.translate(w/2,h-10);Cabbage.drawPlant(x,PM.opt(p));x.restore();return x.getImageData(0,0,w,h).data});p.op1=op;p.dws=[];const N=Math.round(9*1);for(let i=0;i<600&&p.dws.length<N;i++){const a=rnd(10,w-10)|0,b=rnd(20,h-34)|0,ok=[[0,0],[4,4],[-4,4],[0,6]].every(([u,v])=>DD.every(D=>D[((b+v)*w+a+u)*4+3]>240));if(ok&&p.dws.every(z=>Math.hypot(z.x-(a-w/2),z.y-(b-h+10))>13))p.dws.push({x:a-w/2,y:b-h+10,r:rnd(1.3,2.5),t:-p.dws.length*.22-rnd(0,.3),sl:rnd(4,11),v:0,b0:b-h+10})}}
function dewStep(p,d){for(const z of p.dws){z.t+=d;if(z.t>z.sl){z.v=Math.min(260,z.v+(z.v<9?7:520)*d);z.y+=z.v*d;if(z.y>-3&&!z.end){z.end=1;ripple(p.X+z.x,8,.7)}}}p.dws=p.dws.filter(z=>!z.end)}
const dew=p=>p.dws.map(z=>{if(z.t<0)return'';const k=ease(z.t/.6),r=z.r*k,x=p.X+z.x,y=GY+z.y,l=z.v>12?1.5:1.12;return`<g><ellipse cx="${n(x)}" cy="${n(y)}" rx="${r.toFixed(2)}" ry="${(r*l).toFixed(2)}" fill="#BFE3F2" fill-opacity=".72" stroke="#F4FBFE" stroke-width=".5"/><path d="M${n(x-r*.7)} ${n(y+r*.45)}Q${n(x)} ${n(y+r*1.15)} ${n(x+r*.7)} ${n(y+r*.45)}" fill="none" stroke="#4E8AA6" stroke-width=".55" opacity=".65"/><circle cx="${n(x-r*.34)}" cy="${n(y-r*.4)}" r="${(r*.33).toFixed(2)}" fill="#fff"/></g>`}).join('');
// 喝水：水碰到根 → 一口一口，叶子跟着一鼓一鼓 → 挺起来，挂水珠
function drink(p,d){if(p.wd==0){if(Pd.g>.05&&Pd.st&&abs(p.X-Pd.x)<RX()*.8){p.wd=1;p.wq=0}}
 if(p.wd==1){p.wq+=d;if(Pd.busy)p.wq=0;if(p.wq>1.6&&Pd.st>=2){p.wd=2;p.wq=0;log('菜在喝水');Pd.st=3;Pd.fast=2;p.wx=Pd.x;p.wg=Pd.g}}
 else if(p.wd==2){p.wq+=d;const T0=.95,u=(p.wq%T0)/T0;p.wsq=u<.3?-.8*sin(PI*u/.3):1.25*sin(PI*(u-.3)/.7)*(1-.35*u);p.op1=mix(1,.8,ease(p.wq/5));Pd.x=mix(p.X,p.wx,cl(Pd.g/p.wg));if(Math.floor(p.wq/T0)!=Math.floor((p.wq-d)/T0)){ripple(p.X+rnd(-4,4),22,.9);for(const s of[-1,1])for(let i=0;i<3;i++)FLW.push({s,x:rnd(.35,.95),y:rnd(.2,.8),t:-i*.12,p})}
  if(!p.wz&&p.wq>2){p.wz=1;wetLeaves(p)}if(Pd.g<.04){Pd.g=0;Pd.st=0;p.wd=3;p.wq=0}}
 else if(p.wd==3){p.wq+=d;p.wsq*=Math.exp(-d*5);p.wsq+=p.wq<.7?.9*d*4*(p.wq<.35?1:-1):0;if(p.wq>6)p.op1+=(1-p.op1)*Math.min(1,d*.25);if(p.wq>40&&!Pd.st){p.wd=0;p.wz=0;p.op1=1;p.wsq=0}}
 dewStep(p,d)}
function flow(){let o='';for(const f of FLW){if(f.t<0)continue;const m=RX()*.9,u=ease(f.t/.8),x=f.p.X+f.s*m*mix(f.x,.12,u),L=9*sin(PI*cl(f.t/.8));if(abs(x+f.s*L-Pd.x)<RX()*.82&&abs(x-Pd.x)<RX()*.82)o+=`<path d="M${n(x)} ${n(GY-HT()*.5*f.y)}h${n(f.s*L)}" stroke="#F2FBFE" stroke-width=".9" stroke-linecap="round" opacity="${sin(PI*cl(f.t/.8)).toFixed(2)}"/>`}return o}

// ── 来一滩水 / 一片光
const midOK=(x,r,i)=>!(Rite.on&&RS===i&&abs(x-scr[i].w/2)<r+130);
function addPool(force){if(Pd.st||!E.pool)return false;const L=scr.map((_,i)=>i).sort(()=>Math.random()-.5);if(force&&!me.out)L.unshift(me.sc);const w=3.2+3.3*(Math.random()+Math.random())/2;for(const i of L){const s=scr[i],r=w*25+66;if(s.w<r*2+20)continue;for(let k=0;k<8;k++){const x=rnd(r,s.w-r);if(!midOK(x,w*25,i))continue;
 Object.assign(Pd,{x,sc:i,w,h:9*mix(.88,1.12,(w-3.2)/3.3),g:0,t:0,st:1,rp:[],busy:0,fast:force?.3:1,quick:force?4:1,seen:0,dur:rnd(60,120),a:[rnd(0,6),rnd(0,6),rnd(-.16,.16)]});log('底边积起一滩水');cnt('水坑');return true}}return false}
function sun(force){if(Lt.st||!E.sun||!force&&!isDay())return false;let h=hour();if(!isDay()){h=Math.random()<.5?rnd(8,11):rnd(13.5,16.5)}const L=scr.map((_,i)=>i).sort(()=>Math.random()-.5);if(force&&!me.out)L.unshift(me.sc);const f0=F;for(const i of L){use(i);const wl=h<11?-1:h>13?1:0,okW=wl&&PM.solid(wl,GY-60)&&PM.solid(wl,GY-330)&&GY>430;
 if(okW&&Math.random()<.4){Object.assign(Lt,{wall:wl,w:4*rnd(.9,1.1),h:rnd(170,250)});Lt.mv=(wl<0?-1:1)*rnd(50,100)}else{const w=5.2*rnd(.88,1.12),r=w*25+20;if(ww<r*2+20)continue;let x=0,ok=0;for(let k=0;k<8&&!ok;k++){x=rnd(r+30,ww-r-30);ok=midOK(x,r,i)}if(!ok)continue;Object.assign(Lt,{wall:0,w,x});Lt.mv=-rnd(50,100)}
 Object.assign(Lt,{sc:i,g:0,st:1,t:0,hr:Math.max(6,Math.min(18,h)),dur:rnd(120,240),quick:force?4:1,used:0});log(Lt.wall?'阳光照到侧边上了':'底边照进来一片阳光');cnt('阳光');use(f0);return true}use(f0);return false}
// 某处晒到多少：surf 0 底边（位置是横坐标），1 左墙、-1 右墙（位置是离底边多高）
const lit=(sc,surf,p)=>Lt.g<.02||Lt.sc!==sc||(surf||0)!==Lt.wall?0:prof(p-(surf?Lt.h:Lt.x)),litMe=()=>me.wl?lit(me.sc,me.wl,me.wl<0?me.x:scr[me.sc].h-me.x):lit(me.sc,0,me.x);
const nearP=p=>Pd.g>.2&&Pd.sc===p.sc&&!p.wall&&abs(PM.pos(p)[0]-Pd.x)<RX()+40;
const boost=p=>1+((p.sl||0)>.3?.3:0)+(p.nw?.2:0)+(Cr.near(p)?.1:0);
let tm=0,rP=180,rS=300;
function step(d,f){const f0=F;sunStep(d);Pd.ph+=d*.35;
 if(Lt.st){const e=f*(Lt.st==1?Lt.quick:1),v=Lt.mv/(Lt.dur+40)*f;if(Lt.wall)Lt.h+=v;else Lt.x+=v;if(Lt.st==1&&(Lt.g+=e/20)>=1){Lt.g=1;Lt.st=2;Lt.t=0}else if(Lt.st==2&&((Lt.t+=e)>=Lt.dur||!E.sun))Lt.st=3;else if(Lt.st==3&&(Lt.g-=e/20)<=0){Lt.g=0;Lt.st=0}if(Lt.st==1&&!E.sun)Lt.st=3}
 if(Pd.st){const e=f*(Pd.st==1?Pd.quick:1);if(Pd.st==1&&(Pd.g+=e/30)>=1){Pd.g=1;Pd.st=2;Pd.t=0}else if(Pd.st==2&&!Pd.busy&&((Pd.t+=e)>=Pd.dur||!E.pool))Pd.st=3;else if(Pd.st==3&&!Pd.busy&&(Pd.g-=e/60*(Pd.fast==2?2:1))<=0){Pd.g=0;Pd.st=0;Pd.busy=0}if(Pd.st==1&&!E.pool)Pd.st=3}
 for(const r of Pd.rp)r.t+=d;Pd.rp=Pd.rp.filter(r=>r.t<1);for(const f of FLW)f.t+=d;FLW=FLW.filter(f=>f.t<.8);
 for(const p of plants){use(p.sc);const[x,y]=PM.pos(p);p.X=x;const t=p.mode!='grow'?0:p.wall&&!PM.isCorner(p)?lit(p.sc,p.wall,GY-y+46):lit(p.sc,0,x);p.sl=(p.sl||0)+(t-(p.sl||0))*Math.min(1,d*3);if(p.sl<.004)p.sl=0;p.nw=nearP(p);p.op1=p.op1??1;p.wd=p.wd||0;p.dws=p.dws||[];
  if(p.mode=='grow'&&!p.wall&&p.t>.12&&!(p.w>0)&&!p.L){if(p.wd||Pd.sc===p.sc)drink(p,d)}else if(p.wd){p.wd=0;p.op1=1;p.wsq=0;p.dws=[]}}
 tm+=d;if(tm>.25){tm=0;for(const s of seeds)if(s.stuck&&!s.end){use(s.sc);if(!s.wall&&inP(s.x))s.wt=1;if(lit(s.sc,s.wall,s.wall?GY-s.y:s.x)>.3)s.su=1}const H=Hide.H,l=Hide.Hl;if(H.on){use(l.sc);if(inP(l.x))H.w=1;if(LIT(l.x)>.3)H.s=1}}
 if(f>0){if((rP-=d)<=0){rP=180;if(lk(RULE.pool))addPool()}if((rS-=d)<=0){rS=300;if(lk(RULE.sun))sun()}}
 trailStep(d);for(const z of SW){z.t+=d;z.vy+=(z.w?500:90)*d;z.x+=z.vx*d;z.y+=z.vy*d}SW=SW.filter(z=>z.t<(z.w?.7:.9)&&z.y<z.gy);use(f0)}
// ── 黏液：分“哪块屏、哪条边”记，画的时候再转过去
let TR=[],lastD=null,TL0=()=>0,SW=[];const hsh=i=>{const v=sin(i*12.9898)*43758.5453;return v-Math.floor(v)};
function trailStep(d){for(const p of TR)p.t+=d;if(TR.length)TR=TR.filter(p=>p.t<13*(1+.35*p.h));const s=sn;if(s.st=='gone'||s.e<.5||!['crawl','come','turnW','wetOut','down'].includes(s.st)){lastD=null;return}const sf=s.surf||0,x=(sf==1||sf==-1?s.h:s.x)-s.fl*s.k*46,L=lit(s.sc,sf,x),dot=L>.3?1:0;if(lastD&&(lastD.sf!==sf||lastD.sc!==s.sc))lastD=null;
 if(dot){if(!lastD||abs(x-lastD.x)>9){TR.push({x,t:0,h:hsh(x),dot:1,r:rnd(2.6,3.5),sf,sc:s.sc});lastD={x,sf,sc:s.sc}}}else if(!lastD||abs(x-lastD.x)>1.4){const j=!!lastD&&abs(x-lastD.x)<4;TR.push({x,t:0,h:hsh(x*.7),dot:0,j,sf,sc:s.sc});lastD={x,sf,sc:s.sc}}if(TR.length>700)TR.splice(0,TR.length-700)}
const star=(x,y,r,z,o,w=.4)=>`<path d="M${n(x-r)} ${n(y)}Q${n(x)} ${n(y)} ${n(x)} ${n(y-z)}Q${n(x)} ${n(y)} ${n(x+r)} ${n(y)}Q${n(x)} ${n(y)} ${n(x)} ${n(y+z)}Q${n(x)} ${n(y)} ${n(x-r)} ${n(y)}Z" fill="#FFF6D2" stroke="#EDB23A" stroke-width="${w}" stroke-linejoin="round" opacity="${o.toFixed(2)}"/>`;
function trailDraw(TR,id0){if(!TR.length)return'';let o='',g='';const A=.13,al=p=>cl((13*(1+.35*p.h)-p.t)/(13*.3)),dry=p=>ease(p.t/(13*.5));
 const run=[];let cur=null;for(const p of TR){if(p.dot){const a=al(p),k=dry(p),L=TL0(p.x),h=1.9*mix(1,.7,k);o+=`<path d="M${n(p.x-p.r)} ${n(0)}A${n(p.r)} ${n(h)} 0 0 1 ${n(p.x+p.r)} ${n(0)}Z" fill="${k>.6?'#D6DAD7':'#C0D3CE'}" fill-opacity="${(a*.85*A).toFixed(2)}" stroke="#8F9F9B" stroke-width=".45" stroke-opacity="${(a*.8*A).toFixed(2)}"/><path d="M${n(p.x-p.r*.55)} ${n(0-h*.72)}q${n(p.r*.5)} -.55 ${n(p.r)} 0" stroke="#fff" stroke-width=".7" fill="none" stroke-linecap="round" opacity="${(a*A).toFixed(2)}"/>`}else{if(!p.j||!cur)run.push(cur=[]);cur.push(p)}}
 for(const r of run){if(r.length<3)continue;const top=[],hi=[[]];for(const p of r){const a=al(p),k=dry(p),h=(1.7+.16*sin(p.x*.16)+.08*sin(p.x*.41))*mix(1,.62,k)*ease(a*1.4);top.push([p.x,0-h]);if(hsh(Math.floor(p.x/13))>.5&&a>.3)hi[hi.length-1].push([p.x,0-h*.66]);else if(hi[hi.length-1].length)hi.push([])}
  const k=dry(r[r.length>>1]),x0=r[0].x,x1=r[r.length-1].x,id='tg'+id0+'_'+run.indexOf(r),lo=Math.min(x0,x1),up=Math.max(x0,x1),st=[];const q0=x0<x1?r:r.slice().reverse();for(let i=0;i<=12;i++){const p=q0[Math.min(q0.length-1,Math.round(i/12*(q0.length-1)))];st.push(`<stop offset="${(i/12).toFixed(2)}" stop-color="${dry(p)>.6?'#C9CECB':'#B9CDC8'}" stop-opacity="${(al(p)*.8*A).toFixed(2)}"/>`)}
  o+=`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${n(lo)}" x2="${n(up)}" y1="0" y2="0">${st.join('')}</linearGradient><path d="M${top.map(p=>n(p[0])+' '+p[1].toFixed(2)).join('L')}V${0+.5}H${n(x0)}Z" fill="url(#${id})" stroke="url(#${id})" stroke-width=".7"/>`+hi.filter(h=>h.length>1).map(h=>`<path d="M${h.map(p=>n(p[0])+' '+p[1].toFixed(2)).join('L')}" fill="none" stroke="#fff" stroke-width=".75" stroke-linecap="round" opacity="${(.85*A).toFixed(2)}"/>`).join('')}
 for(const p of TR){const L=TL0(p.x);if(L<.05)continue;const c=Math.floor(p.x/2.2);if(p._c!==c&&hsh(c+.5)<(p.dot?1:.75)*Math.min(1.3,1)){const w=Math.pow(Math.max(0,sin(Lt.ph*(1.5+2*hsh(c))+c*1.7)),3),k=w*Math.min(1,L*1.2)*al(p);if(k>.05&&(p.dot||abs(p.x-c*2.2)<.75)){const b=hsh(c+9)>.8||p.dot;g+=star(p.x,0-1.5,(b?5:2.6)*(.5+.5*k),(b?4.2:1.4)*(.5+.5*k),k)}}}
 return o+g}

const trails=i=>{if(!TR.length)return'';let o='';const s=scr[i];for(const sf of[0,1,-1,2]){const L=TR.filter(p=>p.sc===i&&p.sf===sf);if(!L.length)continue;TL0=x=>lit(i,sf,x);const tf=sf==0?`translate(${s.x0} ${s.y0+s.h})`:sf==1?`matrix(0 -1 -1 0 ${s.x0} ${s.y0+s.h})`:sf==-1?`matrix(0 -1 1 0 ${s.x0+s.w} ${s.y0+s.h})`:`matrix(1 0 0 -1 ${s.x0} ${s.y0})`;o+=`<g transform="${tf}">${trailDraw(L,i+'_'+(sf+1))}</g>`}return o};
const sweat=()=>SW.map(z=>`<path transform="translate(${n(z.x)} ${n(z.y)}) scale(${z.w?.55:.8})" d="M0 -4C2 -1 3 .6 3 2.2A3 3 0 0 1 -3 2.2C-3 .6 -2 -1 0 -4Z" fill="#9AD0EA" stroke="#F2FBFF" stroke-width=".8" opacity="${cl((.9-z.t)*3).toFixed(2)}"/>`).join('');
// ── 影子：晒到的菜、乌鸦、蜗牛
function shades(){if(Lt.g<.02)return'';let o='';const t=Math.tan(tl());if(!Lt.wall){for(const p of plants)if(p.sc===F&&p.sl>.02&&!p.wall)o+=`<ellipse cx="${n(p.X+t*16)}" cy="${n(GY-.6)}" rx="${n(34*p.t+abs(tl())*14)}" ry="3" fill="url(#sh0)" opacity="${Math.min(1,p.sl*1.2).toFixed(2)}"/>`;
 if(sn.st!='gone'&&sn.sc===F&&!sn.surf&&GY-sn.y<3){const a=LIT(sn.x);if(a>.03)o+=`<ellipse cx="${n(sn.x+t*7)}" cy="${n(GY-.6)}" rx="${n(sn.k*(34+18*sn.e))}" ry="2.2" fill="url(#sh0)" opacity="${(a*.8).toFixed(2)}"/>`}}
 const s=snap;if(s&&s.p&&!me.out&&me.sc===F&&C.m=='w'){const a=litMe(),fl=s.fl||0;if(a>.02&&GY-s.p[1]<3&&!me.wl&&!Lt.wall)o+=`<ellipse cx="${n(s.p[0]+t*13)}" cy="${n(GY-.6)}" rx="${n(26+fl*12+abs(t)*7)}" ry="2.6" fill="url(#sh0)" opacity="${(a*.8).toFixed(2)}"/>`}return o}
const back=i=>{let o='';const f=F;use(i);if(Lt.g>.01&&Lt.sc===i)o+=spot()+beams(.8)+shades();o+=Cr.mud(i);if(Pd.g>.01&&Pd.sc===i)o+=poolBack();const r=o?g2(OX,OY,o):'';use(f);return r};
const front=i=>{let o='';const f=F;use(i);if(Pd.g>.01&&Pd.sc===i)o+=poolFront()+glints()+flow();for(const p of plants)if(p.sc===i&&p.dws&&p.dws.length)o+=dew(p);if(Lt.g>.01&&Lt.sc===i)o+=beams(.42)+dust();const r=o?g2(OX,OY,o):'';use(f);return r};
// 照在身上的光：给画面用
const glow=(a)=>a<.05?0:[+a.toFixed(2),+(Lt.wall?Lt.wall*cos(EL()):-sin(tl())).toFixed(2),+(Lt.wall?-sin(EL()):-cos(tl())).toFixed(2)];
const sunOf=p=>{const a=Math.round((p.sl||0)*20)/20;if(a<.03)return null;const r=v=>Math.round(v*25)/25,t=tl();return[a*6,r(Lt.wall?Lt.wall*cos(EL()):-sin(t)),r(Lt.wall?sin(EL()):cos(t))]};
const fold=()=>{const h=hour();return h>=18&&h<20?ease((h-18)/2):h>=20||h<6?1:h<7.5?1-ease((h-6)/1.5):0};
return{Pd,Lt,HT,RX,RY,WY,inP,ripple,pool:addPool,sun,lit,litMe,LIT,step,back,front,trails,sweat,glow,sunOf,boost,isNight,isDay,hour,side:SIDE,foldO:()=>mix(1,.45,fold()),drop(x,y,vx,vy,w){SW.push({x,y,vx,vy,t:0,w,gy:OY+GY})},
midClear:i=>!(Pd.st&&Pd.sc===i&&abs(Pd.x-scr[i].w/2)<Pd.w*25+130)&&!(Lt.st&&!Lt.wall&&Lt.sc===i&&abs(Lt.x-scr[i].w/2)<Lt.w*25+90),
rolls:()=>[rP,rS],set hr(v){hrs=v},reset(){Object.assign(Pd,{g:0,st:0,rp:[],busy:0});Object.assign(Lt,{g:0,st:0});TR=[];SW=[];FLW=[];lastD=null},screens(map){for(const o of[Pd,Lt])if(o.st){const j=map[o.sc]??-1;if(j<0||(o===Lt&&o.wall)||(o.x>scr[j].w-60)){o.st=0;o.g=0;o.busy=0}else o.sc=j}TR=[];SW=[]}}})();

const goSide=(x,f,txt)=>[()=>{const d=x>=me.x?1:-1;return Math.abs(x-me.x)>6&&d!==face?flip(d):null},()=>{const D=Math.abs(x-me.x);wm=txt||'溜达';return D<4?null:D<260?walk(x):wrapF(fly(x,GY),txt||'飞过去')},()=>face!==f?flip(f):null];
const Lay=(()=>{const Q={look:6,dip:62,pull:1.15,tugs:2,force:100,sway:4,hold:9,stop:30,crack:.7,topple:90},base=()=>PM.pos(EP),WH=()=>EP.wall?(PM.isCorner(EP)?2:1):0;let bits=[];
const newL=st=>({st,ripe:st=='ripe',t:0,rel:0,a:0,av:0,dry:0,fade:1,sb:1,dir:1,relv:0,broke:0,la:0,lv:0,lg:0,lk:900,lc:20,sq:1,fall:0,hit:0,fr:0,rest:1.3,bx:0,bv:0,goal:0,kk:150,cc:6.5,tip:[0,0],stk:null});
const engage=(p,st)=>{EP=p;LP=p.sc;const rl=p.L?p.L.rel:0;p.L=newL(st);p.L.rel=Math.max(rl,p.rv||0);pl=p.L;PM.probe(p);FD=tdir();free()};
function plantStep(dt){pl.t+=dt;
 for(let i=0;i<4;i++){pl.bv+=((pl.goal-pl.bx)*pl.kk-pl.bv*pl.cc)*dt/4;pl.bx+=pl.bv*dt/4}pl.bx=Math.max(-.95,Math.min(.95,pl.bx));
 if(pl.relv){pl.rel=Math.min(1.01,pl.rel+pl.relv*dt);if(pl.rel>1)pl.relv=0}
 if(pl.ripe)layStep(dt);
 if(pl.broke){const lim=2.45;pl.av+=(9.5*Math.max(.12,sin(Math.min(pl.a,PI-.5)))-pl.av*1.2)*dt;pl.a+=pl.av*dt;if(pl.a>lim){pl.a=lim;pl.av*=-.32;if(Math.abs(pl.av)<.3)pl.av=0}
  if(!pl.ripe){const u=pl.t/Q.stop;pl.dry=ease((u-.12)/.6);pl.fade=1-ease((u-.8)/.2);if(u>=1){pl.st='re';pl.broke=0;pl.t=0;pl.sb=0}}}
 if(pl.st=='re'){pl.sb=Math.min(1,pl.t/90);if(pl.sb>=1){pl.st='bloom';pl.t=0;pl.again=1}}
 }
// ---------- 枯茎：又干又脆，根部没劲。整根是直的，只会从根那里整个歪、整个倒 ----------
const NT=.032;                                                  // 每“咯”一下歪这么多
function layStep(dt){if(pl.fall){const k=26*Q.topple*Q.topple/1e4;pl.lv+=k*Math.max(.18,sin(Math.min(Math.abs(pl.la),2)))*pl.dir*dt;pl.la+=pl.lv*dt;pl.fr=Math.min(1,pl.fr+dt*9);
  if(pl.la*pl.dir>pl.rest){pl.la=pl.rest*pl.dir;if(!pl.hit){pl.hit=1;pl.relv=9;const n0=pl.stk||[];for(let i=4;i<n0.length;i+=2)straw(4,n0[i][0],Math.min(GY-4,n0[i][1]),70);straw(10,pl.tip[0],Math.min(GY-6,pl.tip[1]),110)}pl.lv*=Math.abs(pl.lv)>.9?-.16:0}
  if(pl.hit)pl.sq+=(.62-pl.sq)*(1-Math.exp(-dt*20))}
 else{const g=Math.round(pl.lg/NT)*NT;if(g!==pl.g0){if(Math.abs(g)>Math.abs(pl.g0||0)){pl.rel=Math.min(.8,pl.rel+.035);const b=pl.stk&&pl.stk[1];if(b)straw(2,b[0],b[1],35)}pl.g0=g}for(let i=0;i<4;i++){pl.lv+=((g-pl.la)*pl.lk-pl.lv*pl.lc)*dt/4;pl.la+=pl.lv*dt/4}}}
const straw=(n0,x,y,v)=>{for(let i=0;i<n0;i++)bits.push({x:x+rnd(-8,8),y:y+rnd(-6,4),vx:rnd(-v,v),vy:rnd(-v*1.2,-v*.1),t:rnd(0,.7),r:rnd(0,6),w:rnd(-9,9),st:rnd(3,8)})};
function restAt(dir){const o={...PM.opt(EP),bx:0,lay:{a:0,sq:.62}},t=Cabbage.drawPlant(PM.tmp,o),pv=t.piv||[0,0],gy=GY-base()[1],P=[...t,{x:t.top.x,y:t.top.y}].map(v=>[v.x-pv[0],v.y-pv[1]]);
 for(let a=.6;a<2.7;a+=.02){let n0=0;for(const[x,y]of P)if(pv[1]+x*sin(a*dir)+y*cos(a*dir)>gy-3)n0++;if(n0>Math.max(1,P.length*.12))return a}return 2.7}
function topple(dir){pl.tip0=[...pl.tip];pl.rest=restAt(dir);pl.fall=1;pl.hit=0;pl.dir=dir;pl.lv=dir*Math.max(.9,Math.abs(pl.lv)*.3);pl.st='shed';pl.t=0;const b=pl.stk&&pl.stk[0];if(b)straw(9,b[0],b[1],80)}
function snapStalk(dir){pl.tip0=[...pl.tip];pl.broke=1;pl.st=pl.ripe?'shed':'broken';pl.t=0;pl.dir=dir;pl.a=Math.max(.2,Math.atan(1.3*Math.abs(pl.bx)));pl.av=2.6;pl.goal=0;pl.bx=pl.bv=0;if(pl.ripe)pl.relv=2.2;else petals(16,pl.tip[0],pl.tip[1])}
const at=f=>{if(!pl.stk)return[0,0];const g=cl(f)*20,i=Math.min(19,g|0);return[mix(pl.stk[i][0],pl.stk[i+1][0],g-i),mix(pl.stk[i][1],pl.stk[i+1][1],g-i)]};
const petals=(n0,x,y)=>{for(let i=0;i<n0;i++)bits.push({x:x+rnd(-24,24),y:y+rnd(-20,14),vx:rnd(-70,70),vy:rnd(-60,20),t:0,r:rnd(0,6),w:rnd(-6,6)})};
const W2L=(s,w)=>[(w[0]-s.p[0])/(S*s.sx)+6.5,(w[1]-s.p[1])/S+s.gl],L2W=(s,l)=>[s.p[0]+S*s.sx*(l[0]-6.5),s.p[1]+S*(l[1]-s.gl)];
let hw=null,hs=null;
// 身子动，头在空中定住；差得太远了才“咔”地跟上一步
function steady(s){const d=L2W(s,s.hc);if(!Q.hold)return s;if(!hw)hw=[...d];if(hs){const u=ease((T-hs.t)/110);hw=[mix(hs.a[0],d[0],u),mix(hs.a[1],d[1],u)];if(u>=1)hs=null}else if(Math.hypot(d[0]-hw[0],d[1]-hw[1])>Q.hold)hs={t:T,a:[...hw]};s.hc=W2L(s,hw);return s}
const free=()=>{hw=hs=null};
let FD=-1;const side=()=>EP.wall?EP.wall:EP.sd,tdir=()=>EP.wall?side():-side();
const poseJob=(dur,f,o={})=>({dur,perch:1,step(t,dt){const s=stand();return f(t/dur,t,s,dt)||s},end(){o.end&&o.end()}});
const turnHead=(s,y)=>{s.ps=165*y;s.pt=10*y;const m=sin(PI*cl(y));s.hc=[s.hc[0]-12*y+2*m,s.hc[1]-y-1.5*m]};
const topAt=()=>pl.tip;
const topLand=()=>{const j0=comeFly(topAt,()=>{pl.kk=26;pl.cc=9;pl.goal=.14*tdir()});FD=tdir();return j0}
const sag=()=>{const d=tdir(),b0=.14;return poseJob(Q.look,(u,t,s)=>{msg='站在顶上，花茎慢慢往下弯，它没当回事';pl.kk=70;pl.cc=16;pl.goal=d*mix(b0,Q.dip/100,Math.pow(u,1.7));s.p=[...pl.tip];s.feet=[[1,s.gl,10],[12,s.gl,-6]];s.ex=u>.3&&u<.42?-1:u>.6&&u<.7?.9:.2;s.ey=u>.86?.9:0;return steady(s)},{end(){snapStalk(d)}})};
// 刚断：先跟着掉一小截，这时才扇翅膀
const topDry=()=>comeFly(topAt,()=>{pl.lg=NT*2.2*tdir();pl.relv=0;pl.rel=Math.max(pl.rel,.12)});
const teeter=()=>poseJob(Q.crack,(u,t,s)=>{msg='刚站上去，“咔”';pl.lg=NT*(2.2+u*2.4)*tdir();s.p=[...pl.tip];s.feet=[[1,s.gl,10],[12,s.gl,-6]];s.ex=.6;s.ey=1;s.th+=4*u;return steady(s)},{end(){topple(tdir())}});
const dropOff=()=>{const p0=[...(pl.tip0||pl.tip)];let v=0,y=p0[1];return poseJob(.17,(u,t,s,dt)=>{msg=pl.ripe?'整根从根部倒下去':'断了！';v+=1500*dt;y+=v*dt;s.p=[p0[0]+u*6*face,y];s.F=1-ease(u*1.1);s.w=.93;s.an=40;setWing(1.1);s.ex=1;s.ey=1;s.th+=6*u;s.feet=[[2,s.gl+10*u,20],[14,s.gl+14*u,10]];return steady(s)},{end(){me.x=p0[0]+6*face;me.y=y;free()}})};
// ---------- 抓在茎的根部：一只爪在上一只爪在下，晃到停 ----------
const F_U=.60,F_L=.50,clingP=()=>{const l=at(F_L);return[l[0]-S*face*30,l[1]+2]};
const clingPose=s=>{const u=at(F_U),l=at(F_L);s.p=[l[0]-S*face*30,l[1]+2];s.th=-17;s.hc=[33,-114];s.tail=-14;s.feet=[W2L(s,l),W2L(s,u)].map((f,i)=>[f[0]+2,f[1]+2,-58]);s.hp=.55;return s};
const clingLand=()=>comeFly(clingP,()=>{pl.kk=62;pl.cc=1.6*4.6/Q.sway;pl.goal=0;pl.bv=2.5*face});
const clingHold=()=>poseJob(Q.sway+1.4,(u,t,s)=>{msg=t<Q.sway?'一爪上一爪下抓住茎，跟着左右晃':'晃停了';clingPose(s);s.ex=t>Q.sway?.8*sin(t*3):.2;return steady(s)});
// ---------- 咬住、拽 ----------
const BK=[64,14],rot2=(v,a)=>[v[0]*cos(a)-v[1]*sin(a),v[0]*sin(a)+v[1]*cos(a)];
// 嘴咬在 B（乌鸦自己的坐标），身体往后坐 e，求头和脖子
function biteAt(s,B,e,k=1){const P0=mix(4,-13,e),ox=-17*e,oy=7*e,v=rot2([13,-48],P0/DEG),nb=[5+ox+v[0],-36+oy+v[1]];let R=0,bd=1e9;for(let a=-50;a<=80;a+=1){const b=rot2(BK,a/DEG),d=Math.abs(Math.hypot(B[0]-b[0]-nb[0],B[1]-b[1]-nb[1])-mix(31,38,e))+Math.abs(a-8)*.06;if(d<bd){bd=d;R=a}}
 const b=rot2(BK,R/DEG),h=[B[0]-b[0],B[1]-b[1]],dd=[h[0]-nb[0],h[1]-nb[1]],l=Math.hypot(...dd)||1,m=Math.min(l,46);s.hip=1;s.th=mix(-2.5,P0,k);s.bx=ox*k;s.by=oy*k;s.hc=[mix(36,nb[0]+dd[0]/l*m,k),mix(-110,nb[1]+dd[1]/l*m,k)];s.R=mix(0,R,k);return s}
let bf=.25,bs=[0,0];                                            // 咬的位置、站的位置
const standAt=(f,y)=>{bf=f;const a=at(f);return[a[0]+side()*46,y??a[1]+54]};
const biteB=s=>W2L(s,at(bf));
const reach=(txt)=>poseJob(.75,(u,t,s)=>{msg=txt;s.p=[...bs];const k=ease(u/.8);const B=biteB(s);biteAt(s,B,0,k);s.k=.75*sin(PI*cl(u*1.15));s.ex=.7});
const pullGoal=e=>face*-1*e*(bf<.4?.62:.34)*Q.force/100;
// 一下一下慢慢使劲往后扯
function tugs(N,br,o={}){const list=[];let e=0;for(let i=0;i<N;i++){const last=i==N-1,amp=last?1.1:rnd(.72,.95),d=Q.pull*(last?1.35:rnd(.92,1.1));
  list.push(poseJob(d,(u,t,s)=>{msg=last&&br?'使出全力一扯':'咬住往外扯';s.p=[...bs];e=amp*(br&&last?Math.pow(ease(u),1.3):u<.55?ease(u/.55):u<.72?1:1-ease((u-.72)/.28));if(pl.ripe){pl.lk=900;pl.lc=20;pl.lg=side()*(.07*i+.2*e*Q.force/100)}else{pl.kk=300;pl.cc=26;pl.goal=pullGoal(e)}const tr=e>.5?sin(T/16)*1.2*e:0,B=biteB(s);B[0]+=tr*.4;biteAt(s,B,cl(e));s.bx+=tr;s.tail=9*e;s.ts=14+18*e;s.bl=Math.max(s.bl,.4*e);s.bw=2.4*e;s.ex=.5;
  }));
  if(!last)list.push(poseJob(.32,(u,t,s)=>{msg='根松了一点，缓口气';s.p=[...bs];pl.goal=0;pl.lg=side()*.07*(i+1);biteAt(s,biteB(s),0);s.ex=.4}))}
 return list}
// 扯断或松脱：往后一仰
const recoil=(txt,br)=>poseJob(.85,(u,t,s)=>{msg=txt;s.p=[bs[0]+side()*5*ease(u*4),bs[1]];const z=t*1000,q=z<130?ease(z/130):Math.exp(-(z-130)/240)*cos((z-130)/100);s.hip=1;s.th=mix(-2.5,-15,q);s.bx=-10*q;s.by=2*q;s.hc=[36-22*q,-110-6*q];s.R=-20*q;s.tail=-10*q;s.ex=1;s.ey=.5;s.k=.5*sin(PI*cl(u*2.2))},{end(){me.x=bs[0]+side()*5;me.y=bs[1]}});
// ---------- 吓一跳，跳两下跑路（沿用原来的逃跑） ----------
const jolt=()=>poseJob(.24,(u,t,s)=>{msg='吓一跳';const k=sin(PI*u);s.p=[me.x,me.y-9*k];s.th=-2.5-9*k;s.hc=[34,-113-5*k];s.feet=BX.map(b=>[b,H+10*k,18*k]);s.k=.8*k;s.ex=1;s.F=1;s.tail=10*k});
function hops(){const both=Math.random()<.5,N=2+(Math.random()*3|0),[h0,d0]=both?[23,26]:[45,34],dir=FD,L=[];let x=me.x;for(let i=0;i<N;i++){if(x+dir*S*50>ww-24||x+dir*S*50<24)break;const k=both?mix(1.2,.6,i/(N-1)):mix(1.1,.7,i/(N-1)),hh0=h0*k,dd=d0*(.4+.6*k)*1.35,tj=.0686*Math.sqrt(hh0);L.push({x,h:hh0,d:dd,tj});x+=dir*S*dd}
 const tc=.12,tot=L.reduce((a,l)=>a+l.tj+tc,0)+.3;return{dur:tot,perch:1,step(t){msg='跳几下跑开';face=dir;const s=stand();s.sx=face;let y=GY0;for(let i=0;i<L.length;i++){const l=L[i];if(t<tc){const v=sin(PI/2*t/tc);s.th=mix(i?4:-2.5,9,v);s.tail=-7*v;s.p=[l.x,y];s.gl=H-10*v;s.feet=BX.map(b=>[b,s.gl,0]);return s}t-=tc;if(t<l.tj){const u=t/l.tj,a=4*u*(1-u),st=both?0:9*a;s.p=[l.x+dir*S*l.d*u,y-S*l.h*a];s.th=mix(mix(9,-9,ease(u*4)),4,ease(u*1.4-.4));s.tail=mix(-7,9*a,ease(u*4));s.feet=[[BX[0]-st,H+4*a,28*a],[BX[1]+st,H-3*a,24*a*(both?1:-.3)]];return s}t-=l.tj}
  const v=1-ease(t/.3);s.p=[x,y];s.gl=H-11*v;s.th=-2.5+11*v;s.tail=-3-7*v;s.feet=BX.map(b=>[b,s.gl,0]);return s},end(){me.x=x;me.y=GY0}}}
let GY0=0;
const flipJob=()=>{GY0=GY;const d=FD;if(face===d)return null;const f0=face;return poseJob(.2,(u,t,s)=>{const c=cos(PI*u),a=4*u*(1-u);s.sx=(u<.5?f0:d)*Math.max(.1,Math.abs(c));s.p=[me.x,me.y-8*a];s.feet=BX.map(b=>[b,H+6*a,14*a])},{end(){face=d}})};
const room=()=>{if(me.x+FD*210>ww-20||me.x+FD*210<20)FD=me.x>ww/2?-1:1},down=()=>{GY0=GY;if(me.y>GY-4)return null;room();face=FD;return fly(inW(me.x+FD*rnd(70,110)),GY,'fall')};      // 从高处就先扑下来
const run4=()=>[jolt,down,()=>me.y>GY-4?flipJob():null,hops,glance];
const glance=()=>poseJob(2.4,(u,t,s)=>{msg='回头看一眼';s.p=[me.x,me.y];turnHead(s,ease(u*5)*(1-ease((u-.75)/.15)))});

// 飞到花上；本来就在场的，从地上起飞
function comeFly(target,then){free();const g=target();let j;if(me.out){const s=side();arrive0();if(outer(s)){me.x=s>0?ww+80:-80;me.y=Math.max(76,hh*.2)}else{me.x=inW(g[0]+s*260);me.y=-90}face=-s;j=fly(g[0],g[1],'in')}else{face=-side();j=fly(g[0],g[1],'stand')}
 const st=j.step;j.dur-=.12;let hit=0;j.step=(t,dt)=>{const s2=st(t,dt);msg='飞到花上去';if(label==='落地，收翅膀'){if(!hit){hit=1;then&&then()}s2.p=[...target()]}return s2};j.end=()=>{};return j}
const flyOff=()=>{free();me.x=snap.p[0];me.y=snap.p[1];const x=inW(base()[0]+side()*190);face=x>=me.x?1:-1;pl.kk=60;pl.cc=2.2;pl.bv=-1.6*face;return wrapF(fly(x,GY),'飞下来')};
const near=()=>me.out?[]:goSide(inW(base()[0]+side()*(WH()?200:140)),-side(),'绕到开阔的一边');
const fall=()=>{FD=tdir();room();face=FD;return wrapF(fly(inW(me.x+FD*rnd(90,120)),GY,'fall'),'吓一跳，扑着翅膀落下来')},run2=[()=>{GY0=GY;return hops()},glance];
const rel=()=>{EP=null;free();me.y=GY;cur={...UP};return null};
const walkUp=()=>WH()==1?[leafLand,freeze]:[()=>{if(!me.out)return null;const b=standAt(.25,GY);return enter(inW(b[0]+side()*110),-side(),EP.sc)},()=>{bs=standAt(.25,GY);bs[0]=inW(bs[0]);wm='走过去';return me.x===bs[0]?null:walk(bs[0])},()=>face!==-side()?flip(-side()):null];
const leafSpot=()=>{const h=pl.ripe?(WH()==1?16:30):(EP.kind=='lettuce'?88:92);bf=WH()==1&&pl.ripe?.36:pl.ripe?.38:.62;const a=at(bf);return[a[0]+side()*46,a[1]+54]},leafLand=()=>comeFly(()=>{bs=leafSpot();return bs},()=>{}),freeze=()=>{bs=leafSpot();return null};
const gone=p=>()=>{if(!plants.includes(p)||p.L!==pl||EP!==p){seq=[()=>rel()];return null}return null};
const A={topB:()=>[topLand,sag,dropOff,fall,...run2,rel],
 bite:()=>[leafLand,freeze,()=>reach('落在菜叶上，咬住花茎'),...tugs(1,1).map(j=>()=>j),()=>{snapStalk(side());return recoil('花茎自己就折了')},...run4(),rel],
 cling:()=>[clingLand,clingHold,...(clk>C.poopAt-60?[Poop.perch,Poop.watch]:[]),flyOff,glance,rel],
 topR:()=>[topDry,teeter,dropOff,fall,...run2,rel],
 tug:()=>[...walkUp(),()=>reach('张嘴咬住干枯的花茎'),...tugs(2,1).map(j=>()=>j),()=>{topple(side());return recoil('根部断了，整根倒下来')},...run4(),rel],
 give:()=>[...walkUp(),()=>reach('张嘴咬住干枯的花茎'),...tugs(2,0).map(j=>()=>j),()=>{pl.lk=34;pl.lc=1.5;pl.lg=side()*.16;pl.lv-=side()*.5;pl.st='shed';pl.t=0;pl.relv=1.4;return recoil('扯不动，松口算了')},()=>poseJob(1.6,(u,t,s)=>{msg='看着它晃，没意思';s.p=[me.x,me.y];s.ex=.8;s.ey=-.7*ease(u*4)}),...(WH()==1?[flyOff]:[()=>{FD=side();room();return flipJob()}]),glance,rel]};
const go=(p,k)=>{engage(p,['topR','tug','give'].includes(k)?'ripe':'bloom');p.wt=0;seq=[...(['topB','cling','topR','bite'].includes(k)||PM.isCorner(p)&&0?near():[]),...A[k]()]};
const stepB=dt=>{for(const b of bits){b.t+=dt;b.vy+=260*dt;b.vx*=1-1.5*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.r+=b.w*dt}bits=bits.filter(b=>b.t<1.8&&b.y<GY)};
return{get bits(){return bits},plantStep,go,rel,stepB,at,W2L,steady,clingPose,poseJob,F_U,F_L,free,glance,reset(){bits=[]}}})();
const plantStep=d=>Lay.plantStep(d);
const Peck=(()=>{const Q={down:.34,up:.36,gap:26,way:20,full:8,hit:100,fly:40,look:1.1,mv:'',neck:64};
let full=0,aim=null,down=null,eaten=0,belly=0,lim=8,toys=0,nap=0;
const HT=()=>held.l?.95:.86;
// ---------- 吃：探过去、夹住、往上一甩吞掉 ----------
const goDown=()=>{const a={...cur},d=down=reach(lxOf(aim.x),H-3,rnd(-9,9)),far=Math.hypot(d.x-a.x,d.y-a.y),D=Q.down*(.62+.38*cl(far/90));return J(D,(u,t,s)=>{msg=lxOf(aim.x)>95?'脚不动，脖子伸长了去够':lxOf(aim.x)<40?'脚边这颗，低头就是':'低头去夹';const k=ease(u),c=lerp(a,d,k,ease(cl(u*1.15)));c.x+=4*sin(PI*k);c.y-=5*sin(PI*k)*(far<50?1.6:.4);body(s,c);s.k=Q.gap/100*ease((u-.4)/.4);s.ex=.7;s.ey=.6;wag(s,.7)})};
const nip=()=>aim.end||aim.gone?(seq=[],rise('被它抢先发芽了')):J(.13,(u,t,s)=>{body(s,{...down,y:down.y+1.5*sin(PI*u)});s.k=Q.gap/100*mix(1,.4,ease(u/.6));s.ex=.7;s.ey=.6;aim.k=mix(1,.55,ease(u*1.4));if(u>.45&&!held){held=aim;aim.gone=1;held.t=1}if(held)held.t=mix(1,HT(),ease((u-.45)/.55));wag(s,.7)});
const toss=()=>{const a={...cur},d={P:a.P*.62,x:a.x-7,y:a.y-rnd(20,30),R:Math.max(4,a.R-rnd(30,46))};return J(Q.up,(u,t,s)=>{msg='一甩头吞下去';const k=u<.55?ease(u/.55):1-.28*ease((u-.55)/.45);body(s,lerp(a,d,k));s.k=u<.5?Q.gap/100*mix(.4,1.5,ease(u/.4)):Q.gap/100*1.5*(1-ease((u-.5)/.22));s.gl+=2.2*J0()*Math.abs(sin(PI*2*u));s.ex=.5;if(held){held.t=mix(HT(),.1,ease(cl((u-.08)/.42)));held.k=.55*(1-ease(cl((u-.26)/.24)))}wag(s)},()=>{held=null;eaten++;belly++})};
const liftHold=()=>{const a={...cur};return J(Q.up*1.3,(u,t,s)=>{msg='夹着种子抬起头';body(s,lerp(a,{...UP,R:-4},ease(u)));s.k=Q.gap/100*.4;held.t=HT();held.k=.55;wag(s)})};
const lookLR=()=>J(Q.look,(u,t,s)=>{msg='嘴夹着，左右看看';const y=u<.42?ease(u/.12)*(1-ease((u-.34)/.08)):-ease((u-.42)/.12)*(1-ease((u-.88)/.12));body(s,{...UP,x:36-3*Math.abs(y),y:-110-Math.abs(y),R:-4});s.ps=55*y;s.k=Q.gap/100*.4;s.ex=.3;held.t=HT();held.k=.55;wag(s,.6)});
const gulp=()=>J(.34,(u,t,s)=>{msg='头一撤，松口，吞了';const back=u<.36?ease(u/.36):1-ease((u-.36)/.3),fw=sin(PI*cl((u-.5)/.5));body(s,{P:-2.5,x:36-11*back+4*fw,y:-110-2*back,R:-4-9*back+4*fw});s.k=u<.62?mix(Q.gap/100*.4,.55,ease(u/.28)):.55*(1-ease((u-.62)/.2));
 if(held){if(u<.2)held.t=HT();else{if(!held.free)held.free=[...inBeak(s,HT())];const v=(u-.2)/.42,m=inBeak(s,.12),z=ease(cl(v));held.w=[mix(held.free[0],m[0],z),mix(held.free[1],m[1],z)-2.2*sin(PI*cl(v))];held.k=.55*(1-ease(cl(v*1.5-.5)));if(v>=1)held=null}}s.ex=.5},()=>{held=null;eaten++;belly++});
const rise=(txt,dur=.17)=>{const a={...cur};return J(dur,(u,t,s)=>{msg=txt;body(s,lerp(a,UP,ease(u)));s.ex=.8;wag(s)})};
function flutter(x1){const x0=me.x,D=Math.abs(x1-x0),dir=x1>=x0?1:-1,h=mix(20,40,cl(D/170)),TA=.36+D/300,n0=Math.max(2,Math.round(TA*4.6)),t0=.13,t2=.24;return J(t0+TA+t2,(u,t,s)=>{msg='小飞一步，赶紧吃那边的';
 if(t<t0){const v=ease(t/t0);body(s,{P:mix(-2.5,12,v),x:36+2*v,y:-110+10*v,R:4*v});s.gl=H-15*v;s.feet=BX.map(b=>[b,s.gl,0]);s.F=1-.6*v;s.w=.93;s.an=40;setWing(1);return}
 t-=t0;if(t<TA){const v=t/TA,a=1-Math.pow(Math.abs(2*v-1),2.2),x=mix(x0,x1,mix(v,ease(v),.35)),w=.93+v*n0,b=sin(2*PI*(w-.3)),e=ease(v/.18),z=ease((v-.72)/.28);body(s,{P:mix(12,mix(2,-17,z),e),x:mix(38,44,e)-5*z,y:mix(-100,-105,e)-6*z,R:mix(4,-6,e)+8*z});s.p=[x,GY-h*a-2.2*b*a];s.gl=H;s.F=.4*(1-ease(v/.12));s.w=w;s.an=mix(40,mix(28,54,z),e);setWing(mix(1.05,.95,z));s.ts=mix(26,80,z);s.tail+=12*z;s.off=1;s.hp=mix(.8,.3,z);const k=ease(v/.25)*(1-z);s.feet=BX.map((f,i)=>[mix(f+8*z,-22+i*10,k),mix(H,-14,k),mix(-10*z,55,k)]);s.ex=.9;s.ey=.6;return}
 t-=TA;const v=t/t2,q1=sin(PI*cl(v*1.3))*(1-v*.4);body(s,{P:mix(-17,-2.5,ease(v*2.2))+11*q1,x:mix(39,36,v),y:-110+7*q1,R:2*(1-v)});s.p=[x1,GY];s.gl=H-10*q1;s.feet=BX.map(b=>[b,s.gl,0]);s.F=cl(v*1.25);s.w=.93;s.an=mix(54,38,v);s.ts=mix(80,14,ease(v));setWing(1)},()=>{me.x=x1;cur={...UP}})}
// both：两只脚一起蹦；否则一前一后，像小跑着跳
function hop(x1,both){const x0=me.x,D=Math.abs(x1-x0),dir=x1>=x0?1:-1,N=Math.max(1,Math.round(D/(both?25:30))),L=[];const tc=both?.075:.035;let tot=0;for(let i=0;i<N;i++){const h=(both?27:17)*(1+.35*J0()*(Math.random()-.3)),tj=(both?.066:.07)*Math.sqrt(h*(.7+.5*Math.min(1.4,D/N/25)));L.push({h,tj});tot+=tj+tc}tot+=.1;const d=D/N;
 return J(tot,(u,t,s)=>{msg=both?'蹦蹦跳跳过去':'前后脚跳过去';s.ex=.8;s.ey=.4;for(let i=0;i<N;i++){const l=L[i],xa=x0+dir*d*i;if(t<tc){const v=sin(PI/2*t/tc);body(s,{P:mix(i?5:-2.5,10,v),x:37,y:-110+6*v,R:3*v});s.p=[xa,GY];s.gl=H-(both?10:6)*v;s.feet=BX.map((b,j)=>[b+(both?0:(j?9:-7)*(i?1:v)),s.gl,0]);wag(s,.5);return}t-=tc;
  if(t<l.tj){const v=t/l.tj,a=4*v*(1-v);body(s,{P:mix(mix(10,-9,ease(v*3.5)),5,ease(v*1.5-.5)),x:37+2*a,y:mix(-104,-113,a),R:-4*a+4*v});s.p=[xa+dir*d*v,GY-S*l.h*a];s.gl=mix(H-(both?10:6)*(1-ease(v*4)),H,.5);s.tail=mix(-7,11*a,ease(v*4))-3;
   if(both)s.feet=BX.map(b=>[b-6*a+3*v,H+3*a,30*a*(1-v*.5)]);else s.feet=BX.map((b,j)=>{const e=j?cl(v/.72):cl((v-.28)/.72),up=sin(PI*e),st=(j?9:-7);return[b+st-(j?-1:1)*9*a,H+S*0+(v<.28&&!j||v>.72&&j?2*S*l.h*a*.5:0)-7*up*(j?1:.6),up*(j?-16:34)]});return}t-=l.tj}
  const v=ease(t/.1);body(s,{P:mix(9,-2.5,v),x:36,y:mix(-105,-110,v),R:0});s.p=[x1,GY];s.gl=H-9*(1-v);s.feet=BX.map((b,j)=>[b+(both?0:(j?9:-7)*(1-v)),s.gl,0])},()=>{me.x=x1;cur={...UP}})}
const goTo=x1=>{const D=Math.abs(x1-me.x);if(D<14)return hop(x1,true);if(Q.mv=='fly'||(!Q.mv&&D>34&&Math.random()*100<Q.fly))return flutter(x1);return hop(x1,Q.mv=='both'||(!Q.mv&&Math.random()<.5))};
// ---------- 吃饱了：一只爪子踩住，用力啄着玩 ----------
const HX=46;let stepK=0;
const foot=(s,k,lift=0)=>{s.feet=[[BX[0],s.gl,0],[mix(BX[1],HX-11,k),s.gl-lift-3*k,-6*k-lift]]};
const pin=()=>J(.3,(u,t,s)=>{msg='吃饱了，伸爪子踩住一颗';const k=ease(u);body(s,{P:-2.5+7*k,x:36+6*k,y:-110+16*k,R:42*k});foot(s,k,20*sin(PI*u));s.ex=.8;s.ey=.9});
function peckHard(n0,last){const a={...cur},hi={P:-11,x:27,y:-120,R:-4},d=reach(HX+2,H-6),F=Q.hit/100,tu=.17/Math.sqrt(F),td=.065,th=.1;let did=0;return J(tu+td+th,(u,t,s)=>{msg='按在地上，使劲啄，就是不吃';stepK=1;let c;if(t<tu){c=lerp(a,{...hi,P:-2.5+(hi.P+2.5)*F,y:-110-10*F},ease(t/tu))}else if(t<tu+td){const v=(t-tu)/td;c=lerp({...hi,P:-2.5+(hi.P+2.5)*F,y:-110-10*F},d,v*v)}else{const v=(t-tu-td)/th,b=Math.exp(-v*3)*cos(v*9);c={...d,x:d.x+2.5*F*(1-b)*.4,y:d.y-7*F*sin(PI*v),P:d.P-3*F*sin(PI*v)};if(!did){did=1;chips(3+4*F);aim.q=1;shake=1}}
  body(s,c);foot(s,1);s.bl=Math.max(s.bl,t>tu+td*.6?.75:0);s.bw=3;s.ex=.6;s.ey=.8;s.tail-=t<tu?0:8*F},()=>{if(last&&!aim.fly){aim.fly=1;aim.vx=face*rnd(50,110);aim.vy=-rnd(50,95);aim.stuck=0;aim.toy=1}})}
const unpin=()=>{const a={...cur};return J(.34,(u,t,s)=>{msg='啪，崩飞了';const k=ease(u);body(s,lerp(a,UP,k));foot(s,1-k,12*sin(PI*u));s.ex=1;s.ey=-.2+.8*u;wag(s)})};
const glee=()=>J(.62,(u,t,s)=>{msg='乐得原地蹦两下';const v=(u*2)%1,a=4*v*(1-v);body(s,{P:-2.5-6*a,x:36,y:-110-3*a,R:-5*a});s.p=[me.x,GY-9*a*J0()];s.feet=BX.map(b=>[b,H+3*a,20*a]);s.ro=14*sin(PI*2*u);s.k=.35*a;wag(s,1.5)});
const tilt=()=>{const g=Math.random()<.5?1:-1;return J(.55,(u,t,s)=>{msg='歪头瞅瞅';body(s,{P:0,x:37,y:-107,R:14*sin(PI*u)});s.ro=20*g*sin(PI*u);s.ex=.7;s.ey=.7;wag(s,.6)})};
let chip=[],shake=0;const chips=n0=>{for(let i=0;i<n0;i++)chip.push({x:aim.x+rnd(-2,2),y:GY-1,vx:rnd(-60,60),vy:rnd(-75,-20),t:0})};
// ---------- 打算 ----------
const live=()=>seeds.filter(s=>s.stuck&&!s.wall&&!s.end&&!s.gone&&!s.toy&&s.sc===me.sc),inR=(s,x=me.x,f=face)=>{const l=lxOf(s.x,x,f);return l>=MINX&&l<=maxX()};
function spot(want){let b=-1e9,o=null;const v=live();for(const s of v)for(const f of[1,-1])for(const w of want){const x=s.x-f*S*(w-6.5);if(x<24||x>ww-24)continue;const n0=v.filter(z=>inR(z,x,f)).length,D=Math.abs(x-me.x),c=Math.min(6,n0)-D/75-(f!==face?.5:0)-((x-me.x)*f<-8?.7:0);if(c>b){b=c;o={x,f,s}}}return o}
const travel=p=>{const o=[],d=p.x>=me.x?1:-1,D=Math.abs(p.x-me.x);let f=face;if(D>5){if(D>16&&d!==f){o.push(()=>flip(d));f=d}o.push(()=>goTo(p.x))}if(p.f!==f)o.push(()=>flip(p.f));return o};
function planE(all){const v=live();if(!v.length)return[];const upd=cur.y>-104||cur.P>3,o=[];
 if(!all&&belly>=lim){if(toys>=(2)){belly=0;toys=0;lim=Math.max(2,Math.round(Q.full*rnd(.75,1.25)));full=1;return[()=>rise('饱了，歇会儿',.3),glee]}
  const p=spot([HX]);if(!p){belly=0;return[]}if(upd)o.push(()=>rise(toys?'再来一颗':'吃饱了',.22));if(!toys)o.push(glee);o.push(...travel(p),()=>{aim=p.s;return null},tilt,pin);const n0=3+(Math.random()*4|0);for(let i=0;i<n0;i++)o.push(()=>peckHard(i,i==n0-1));o.push(unpin,()=>{toys++;return Math.random()<.5?glee():tilt()});return o}
 let near=v.filter(s=>inR(s));if(!near.length){if(upd)o.push(()=>rise('这块吃完了，看看哪儿还有'));const p=spot([52,80]);if(!p){full=1;return[]}o.push(...travel(p));o.push(()=>null);return o}
 const bx=inBeak(snap||stand(),1)[0];aim=near.sort((a,b)=>Math.abs(a.x-bx)-Math.abs(b.x-bx))[0];
 const w=(Math.random()*100<Q.way?2:1);return[goDown,nip,...(w==2?[liftHold,lookLR,gulp]:[toss])]}

const step=d=>{for(const c of chip){c.t+=d;c.vy+=380*d;c.x+=c.vx*d;c.y=Math.min(GY,c.y+c.vy*d)}chip=chip.filter(c=>c.t<.5)};
const shp=s=>s.dark?'<circle r="2.1" fill="#180d1e" stroke="#060309" stroke-width=".45"/><circle cx="-.7" cy="-.8" r=".6" fill="#b096c0"/>':s.l?`<g stroke="#7d8782" stroke-width="1.5" opacity=".6"><path d="M0 0V-7M0 -7L-7 -11M0 -7L-4 -13M0 -7V-14M0 -7L4 -13M0 -7L7 -11"/></g><path d="M0 0V-7M0 -7L-7 -11M0 -7L-4 -13M0 -7V-14M0 -7L4 -13M0 -7L7 -11" stroke="#fff" stroke-width=".8"/><ellipse cy="2" rx="1.6" ry="4" fill="#a98f63" stroke="#6b5632" stroke-width=".4"/>`:`<circle r="2.6" fill="#8a4f2a" stroke="#4f2c14" stroke-width=".5"/><circle cx="-.8" cy="-.9" r=".7" fill="#c98a5a"/>`;
const draw=()=>{let h='';if(held&&held.gone&&snap){const p=held.w||inBeak(snap,held.t??1),a=Math.max(0,held.k??.55);if(a>.02)h=`<g transform="translate(${p[0].toFixed(2)} ${p[1].toFixed(2)}) scale(${a.toFixed(3)})">${shp(held)}</g>`}for(const c of chip)h+=`<circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="1" fill="#8f8266" opacity="${(1-c.t*2).toFixed(2)}"/>`;return h};
return{plan:planE,live,step,draw,glee,tilt,hop,begin(){belly=toys=full=0;eaten=0;lim=Math.max(2,Math.round(Q.full*rnd(.75,1.25)))},stop(){held=null;aim=null},get full(){return full},get eaten(){return eaten},get aim(){return held?aim:null}}})();
const Poop=(()=>{const Q={sink:15,push:.55,size:30,life:60,flow:46};let poops=[],drops=[],spl=[],flows=[];const base=()=>PM.pos(EP||plants[0]);
let msk=null;function mask(){const c=document.createElement('canvas');c.width=300;c.height=330;const g=c.getContext('2d',{willReadFrequently:true});g.translate(150,320);const[bx,by]=base();Cabbage.drawPlant(g,{...PM.opt(EP),bx:0});const a=g.getImageData(0,0,300,330).data;return(x,y)=>{const i=Math.round(x-bx+150),j=Math.round(y-by+320);return i>=0&&i<300&&j>=0&&j<330&&a[(j*300+i)*4+3]>120}}
function mk(x){const w=Q.size*rnd(.85,1.15),N=11,top=[],n0=1+(Math.random()*3|0),ds=[];for(let i=0;i<=N;i++){const u=i/N,e=Math.pow(sin(PI*u),.55);top.push([(u-.5)*w,-e*(3.1+rnd(-.7,1.1)+1.5*Math.exp(-(((u-.45)/.16)**2)))])}
 for(let i=0;i<n0;i++)ds.push([(((i+.5)/n0)-.5)*w*.52+rnd(-1.5,1.5),-1.7-rnd(0,1.1),rnd(1.15,1.5)]);return{sc:F,x,w,top,ds,t:0,c:rnd(-.08,.06)*w,sm:[rnd(-.62,-.56)*w,rnd(.58,.68)*w]}}
const blob=(p,k)=>'M'+p.map((a,i)=>{if(!i)return`${(a[0]*k).toFixed(2)} 0`;const b=p[i-1];return`Q${(b[0]*k).toFixed(2)} ${(b[1]*k).toFixed(2)} ${((a[0]+b[0])/2*k).toFixed(2)} ${((a[1]+b[1])/2*k).toFixed(2)}`}).join('')+`L${(p[p.length-1][0]*k).toFixed(2)} 0Z`;
function drawP(p){const a=Math.min(1,p.t/.22),sx=p.slow?mix(.25,1,1-Math.exp(-p.t*1.6)):p.t<.5?ease(a)*(1+.12*sin(PI*cl((p.t-.12)/.3))):1,sy=p.slow?mix(.6,1,ease(p.t/1.2)):p.t<.5?1+.9*(1-a)-.22*sin(PI*cl((p.t-.12)/.3)):1,old=ease((p.t/Q.life-.5)/.35),al=p.hold?1:1-ease((p.t/Q.life-.85)/.15),wh=[mix(243,214,old),mix(241,208,old),mix(229,186,old)].map(Math.round),mid=[mix(126,140,old),mix(128,122,old),mix(84,88,old)].map(Math.round);
 return`<g transform="translate(${p.x.toFixed(2)} ${GY}) scale(${sx.toFixed(3)} ${sy.toFixed(3)})" opacity="${al.toFixed(2)}"><path d="M${p.sm[0]} 0q1.6 -2.2 3.2 0ZM${p.sm[1]} 0q-1.8 -1.8 -3.4 0Z" fill="rgb(${wh})" stroke="#a9a48c" stroke-width=".6"/><path d="${blob(p.top,1)}" fill="rgb(${wh})" stroke="#a9a48c" stroke-width=".8" stroke-linejoin="round"/><path transform="translate(${p.c} -.3) scale(1 .78)" d="${blob(p.top,.6)}" fill="rgb(${mid})" opacity=".9"/><path d="M${-p.w*.3} -2.6q${p.w*.1} -1.5 ${p.w*.2} -1.2" fill="none" stroke="#fff" stroke-width=".8" stroke-linecap="round" opacity="${(.8*(1-old)).toFixed(2)}"/>${p.ds.map(d=>`<circle cx="${d[0].toFixed(1)}" cy="${d[1].toFixed(1)}" r="${d[2].toFixed(2)}" fill="#2a1d14"/><circle cx="${(d[0]-.35).toFixed(1)}" cy="${(d[1]-.4).toFixed(1)}" r=".35" fill="#8a6d58"/>`).join('')}</g>`}
const T1=.42,T3=.5;                                             // 沉下去、起来
const vent=s=>{const A=s.th/DEG,pv=s.hip?[5,-36]:PV,x=-42-pv[0],y=-31-pv[1],b=[pv[0]+(s.bx||0)+x*cos(A)-y*sin(A),pv[1]+(s.by||0)+x*sin(A)+y*cos(A)];return[s.p[0]+S*s.sx*(b[0]-6.5),s.p[1]+S*(b[1]-s.gl)]};
function bodyP(s,P,hc,R=0){const w=rot2([13,-48],P/DEG),nb=[5+(s.bx||0)+w[0],-36+(s.by||0)+w[1]],d=[hc[0]-nb[0],hc[1]-nb[1]],l=Math.hypot(...d)||1,m=Math.min(l,60);s.hip=1;s.th=P;s.hc=[nb[0]+d[0]/l*m,nb[1]+d[1]/l*m];s.R=R}

function route(x,y){const m=mask();x+=x<base()[0]?5:-5;let a=y;while(a<GY-2&&!m(x,a))a++;if(a>=GY-3)return null;const pts=[],b=base()[0],dir=x<b?-1:1;let X=x,ph=rnd(0,6);for(let Y=a+1.5;Y<GY-1;Y+=1.5){const on=m(X,Y);if(on){X+=dir*.22+.35*sin(Y/9+ph);if(!m(X,Y+2)&&m(X-dir*2.5,Y+2))X-=dir*1.4}pts.push([X,Y,on?1:0])}
 const dy=q=>{let k=a-14;while(k<a+16&&!m(q,k))k++;return k},sl=Math.atan2(dy(x+5)-dy(x-5),10);return{x,y:a,pts,rot:Math.max(-.7,Math.min(.7,sl))}}
function stuff(d){
 for(const o of drops){o.t+=d;if(o.t>.05)o.vy+=420*d;o.y+=o.vy*d;o.x+=o.vx*d;if(o.leaf&&o.y>=o.leaf.y){o.hit=1;o.leaf.go=1;for(let i=0;i<4;i++)spl.push({x:o.x+rnd(-3,3),y:o.leaf.y-1,vx:rnd(-45,45),vy:rnd(-55,-20),t:0})}else if(o.y>=GY-1){o.hit=1;const p=mk(o.x);poops.push(p);landed(p);for(let i=0;i<5;i++)spl.push({x:o.x+rnd(-3,3),y:GY-2,vx:rnd(-55,55),vy:rnd(-60,-25),t:0})}}
 drops=drops.filter(o=>!o.hit);for(const c of spl){c.t+=d;c.vy+=380*d;c.x+=c.vx*d;c.y=Math.min(GY,c.y+c.vy*d)}spl=spl.filter(c=>c.t<.45);
 for(const p of poops)p.t+=d;poops=poops.filter(p=>p.hold||p.t<Q.life);for(const p of poops)if(p.hold&&(p.hold.t>.2||!plants.includes(p.hold))){p.hold=null;p.t=Q.life*.85}

 for(const f of flows){if(!f.go)continue;f.t+=d;if(f.t>.25&&f.i<f.pts.length){const p=f.pts[f.i|0],sp=p[2]?Q.flow*mix(1.5,.75,f.i/f.pts.length):Math.min(230,60+(f.gap=(f.gap||0)+d*700));if(p[2])f.gap=0;f.i=Math.min(f.pts.length,f.i+sp*d/1.5)}
  if(!f.pud&&f.i>=f.pts.length){const e=f.pts[f.pts.length-1],p=mk(e[0]);p.slow=1;f.pud=p;poops.push(p);landed(p)}}
 flows=flows.filter(f=>f.t<Q.life+4)}
function drawF(f){if(!f.go)return'';const old=ease((f.t/Q.life-.5)/.35),al=f.pud?1-ease((f.pud.t-2)/5):1,wh=`rgb(${[mix(243,214,old),mix(241,208,old),mix(229,186,old)].map(Math.round)})`,md=`rgb(${[mix(126,140,old),mix(128,122,old),mix(84,88,old)].map(Math.round)})`,n0=f.i|0;let segs=[],c=null;for(let i=0;i<n0;i++){const p=f.pts[i];if(p[2]){p.k=i;if(!c)segs.push(c=[]);c.push(p)}else c=null}
 segs=segs.filter(a=>a.length>5);let h='';
 // 细细一道：粗处一两个像素，细处接近看不见，断断续续；刚淌过的地方还湿着，过一会儿更淡
 const N=f.pts.length,wd=(k,p)=>{const u=k/N,z=.5+.5*sin(p[1]*.17+f.x*1.7)*.62+.5*sin(p[1]*.071+f.x)*.38,wet=Math.max(0,1-(n0-k)/9);return Math.max(mix(1.25,.75,u)*ease((z-.2)/.6),.95*wet)*mix(1,.8,ease((n0-k)/70))};
 for(const a of segs)for(let k=0;k<a.length-1;k++){const w=wd(a[k].k,a[k]);if(w<.1)continue;const m=`M${a[k][0].toFixed(2)} ${a[k][1].toFixed(2)}L${a[k+1][0].toFixed(2)} ${a[k+1][1].toFixed(2)}`,o1=Math.min(1,.25+w).toFixed(2);if(w>.55)h+=`<path d="${m}" stroke="#8f8c70" stroke-width="${(w+.5).toFixed(2)}" opacity=".3"/>`;h+=`<path d="${m}" stroke="${wh}" stroke-width="${w.toFixed(2)}" stroke-linecap="round" opacity="${o1}"/>`}
 const p=f.pts[Math.min(n0,f.pts.length-1)];if(n0<f.pts.length&&f.t>.25)h+=`<ellipse cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" rx="${p[2]?1.15:.95}" ry="${p[2]?1.7:1.9}" fill="${wh}" stroke="#a9a48c" stroke-width=".35"/>`;
 // 叶子上那一小摊：小、只有白色，边淌边瘪下去，淌完就没了
 const a=ease(f.t/.2),left=1-ease((f.i/f.pts.length-.1)/.75);if(left>.02)h=`<g transform="translate(${f.x.toFixed(1)} ${(f.y+1.8).toFixed(1)}) rotate(${(f.rot*DEG).toFixed(1)}) scale(${(a*mix(.45,1,left)).toFixed(2)} ${((1+.8*(1-a))*mix(.3,1,left)).toFixed(2)})" opacity="${Math.min(1,left*1.6).toFixed(2)}"><ellipse rx="4.3" ry="1.9" fill="${wh}" stroke="#a9a48c" stroke-width=".5"/></g>`+h;
 for(const k of f.sp){let x,y;if(f.i<2||f.pud)continue;{const g=f.pts[Math.min(f.pts.length-1,Math.max(0,Math.min(k.i*f.pts.length,f.i-k.lag)))|0];if(!g[2])continue;x=g[0]+k.dx*.1;y=g[1]}h+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${k.i==null?k.r:(k.r*.72).toFixed(2)}" fill="#2a1d14"/>`}
 return`<g opacity="${al.toFixed(2)}">${h}</g>`}

const prof=t=>{const T2=Q.push;return[t<T1?ease(t/T1):t<T1+T2+.12?1:1-ease((t-T1-T2-.12)/T3),t>T1&&t<T1+T2?ease((t-T1)/.15):0,t>T1+T2&&t<T1+T2+.3?sin(PI*(t-T1-T2)/.3):0]},DUR=T1+Q.push+.12+T3+.3,tx=t=>t<T1?'气沉丹田……':t<T1+Q.push?'……':t<T1+Q.push+.4?'啪嗒':'若无其事';
const ground=()=>{let did=0;LP=me.sc;return J(DUR,(u,t,s)=>{const[k,sh,pop]=prof(t);msg=tx(t);s.p=[me.x,me.y];s.gl=H-Q.sink*k;s.by=3*k;s.bx=-2*k;bodyP(s,-2.5+11*k,[36,-110+(s.gl-H)]);s.tail=-3+15*k+9*pop;s.ts=14+14*k+8*pop;s.R=0;s.bl=Math.max(s.bl,.38*sh+.25*pop);s.ex=.25;s.ey=-.1*k;s.bw=-1.6*sh;s.feet=BX.map(b=>[b,s.gl,0]);if(t>T1+Q.push&&!did){did=1;const a=vent(s);drops.push({x:Math.max(4,Math.min(ww-4,a[0])),y:a[1],vy:18,vx:-face*8,t:0})}},()=>{cur={...UP}})};
const perch=()=>{let did=0;C.poopAt=clk+rnd(120,240);return Lay.poseJob(DUR,(u,t,s)=>{const[k,sh,pop]=prof(t);msg=t>T1+Q.push?'啪嗒，落在叶子上':tx(t);const a=Lay.at(Lay.F_U),l=Lay.at(Lay.F_L);s.p=[l[0]-S*face*30,l[1]+2+S*Q.sink*.8*k];s.th=-17+9*k;s.hc=[33,-114-Q.sink*.8*k];s.tail=-14+17*k+9*pop;s.ts=14+14*k+8*pop;s.feet=[Lay.W2L(s,l),Lay.W2L(s,a)].map(f=>[f[0]+2,f[1]+2,-58]);s.hp=.55;s.ex=.25;s.bl=Math.max(s.bl,.38*k*(t<T1+Q.push?1:0));if(t>T1+Q.push&&!did){did=1;const a=vent(s),f=route(a[0],a[1]+4);if(f)flows.push(Object.assign(f,{t:0,i:0,go:0,sp:[{i:1,lag:1,dx:0,dy:0,r:1.2}]}));drops.push({x:a[0],y:a[1],vy:18,vx:0,t:0,leaf:f})}return Lay.steady(s)})};
const watch=()=>Lay.poseJob(3.2,(u,t,s)=>{msg='顺着叶子往下淌';Lay.clingPose(s);s.ex=.5*sin(t*1.7);return Lay.steady(s)});
return{ground,perch,watch,step:stuff,under:()=>poops.map(p=>{use(p.sc);return`<g transform="translate(${OX} ${OY})">${drawP(p)}</g>`}),over:()=>flows.map(drawF).join('')+drops.map(o=>{const l=1+Math.min(1.1,o.vy/110);return`<g transform="translate(${o.x.toFixed(2)} ${o.y.toFixed(2)}) scale(${(1/Math.sqrt(l)).toFixed(2)} ${l.toFixed(2)})"><circle r="3" fill="#f3f1e5" stroke="#a9a48c" stroke-width=".7"/><circle cy=".5" r="1.5" fill="#7e8054"/></g>`}).join('')+spl.map(c=>`<circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r=".9" fill="#f3f1e5" stroke="#a9a48c" stroke-width=".3" opacity="${(1-c.t*2).toFixed(2)}"/>`).join(''),get list(){return poops},reset(){poops=[];drops=[];spl=[];flows=[]}}})();
const Exit=(()=>{const Q={near:58,look:1.5,yaw:74,hgt:34,go:100};
const look2=()=>{const g=-1,K=[[0,0],[.13,1],[.42,1],[.54,-1],[.84,-1],[1,0]];return J(Q.look,(u,t,s)=>{msg='临走前左右看看';let y=0;for(let i=1;i<K.length;i++)if(u<=K[i][0]){y=mix(K[i-1][1],K[i][1],ease((u-K[i-1][0])/(K[i][0]-K[i-1][0])));break}const m=Math.abs(y);body(s,{...UP,x:36-3*m,y:-110-1.5*m});s.ps=Q.yaw*y*g;s.ex=.4})};
// 一个小跳：蹲、蹬地，扇着翅膀低低地飞过屏幕边
const hopOut=()=>{const dir=face,x0=me.x,x1=dir>0?ww+75:-75,D=Math.abs(x1-x0),TA=(.34+D/260)*100/Q.go,n0=Math.max(2,Math.round(TA*4.4)),t0=.2;return J(t0+TA,(u,t,s)=>{
 if(t<t0){msg='往下一蹲';const v=ease(t/t0);body(s,{P:mix(-2.5,13,v),x:36+2*v,y:-110+11*v,R:4*v});s.gl=H-17*v;s.feet=BX.map(b=>[b,s.gl,0]);s.F=1-.6*v;s.w=.93;s.an=40;setWing(1);s.ey=-.2;return}
 t-=t0;msg='小跳一下，飞出屏幕';const v=t/TA,e=ease(v/.16),up=Q.hgt*(1-Math.pow(1-cl(v/.55),2.2))+8*ease((v-.55)/.45),w=.93+v*n0,b=sin(2*PI*(w-.3));body(s,{P:mix(13,-13+17*ease((v-.12)/.4),e),x:mix(38,45,e),y:mix(-99,-104,e),R:mix(4,-9+7*v,e)});s.p=[mix(x0,x1,mix(v,v*v,.45)),me.y-up-2.2*b*cl(v*4)];s.gl=H;s.F=.4*(1-ease(v/.12));s.w=w;s.an=mix(40,31,e);setWing(mix(1.08,.92,v));s.ts=mix(26,20,v);s.off=1;const k=ease(v/.3);s.hp=mix(.8,.95,k);s.feet=BX.map((f,i)=>[mix(f-9*e,-22+i*10,k),mix(H+6*e,-14,k),mix(20*e,56,k)]);s.ex=.9;s.ey=-.1},()=>{me.out=1})};

return{plan(){let d=me.x>ww/2?1:-1;if(!outer(d))d=-d;if(!outer(d)){const j=scr.findIndex((s,i)=>i!==me.sc&&(outer(1,i)||outer(-1,i)));if(j>=0)return goScreen(j);return[()=>{bye('飞走了');return wrapF(fly(face>0?ww+110:-110,60,'out'),'飞走了')}]}return[...goSide(d>0?ww-Q.near:Q.near,d,'照常溜达'),look2,()=>{bye('走出屏幕了');return hopOut()}]}}})();
// ================== 菜和种子（沿用「屏幕边上种白菜」） ==================
const PM=(()=>{
const {sin,cos,PI,min,max,abs,hypot,exp,sign,random:rnd}=Math,S={cm:2,sec:240,hold:60,bsec:90,wsec:120,rest:90,brk:30,live:20,rot:20,open:1,frill:1.2,boltH:2.2},PX=100,px=()=>PX,CL=()=>PX*.19;
let sn1=20,pid=0,tosses=[],bits=[],wait=0,rounds=0,press=null,held=null,trail=[],ptr={x:0,y:0};
const tmp=document.createElement('canvas').getContext('2d');
const at=(a,b)=>a>=0&&a<=ww&&b>=0&&b<=GY?0:-1;
// 旁边有屏幕的那一侧不是墙：d=1 左边，-1 右边
const solid=(d,b)=>nbr(d>0?-4:ww+4,b)<0;
const wallOK=(b,d)=>b>PX*(S.boltH+.75)&&b<GY-PX*.6&&solid(d,b)&&solid(d,b-PX*1.5);
const FREE={hand:1,air:1,sink:1},isCorner=p=>p.wall&&p.f>=1;
const pos=p=>FREE[p.mode]?[p.x,p.y]:p.wall?[p.wall>0?0:ww,p.f*GY]:[min(ww-PX*.3,max(PX*.3,p.f*ww)),GY];
const setGround=(p,a)=>{const c=a<PX*.55&&solid(1,GY-6)&&solid(1,GY-PX*1.4)?1:ww-a<PX*.55&&solid(-1,GY-6)&&solid(-1,GY-PX*1.4)?-1:0;if(c){p.wall=c;p.f=1}else{p.wall=0;p.f=a/ww}};
const mk=o=>{const p={t:0,h:0,b:0,w:0,rel:0,air:0,seed:sn1++,mode:'grow',re:0,cut:0,clod:0,tilt:0,roots:0,k:0,e:0,fix:0,wall:0,f:.5,rv:0,L:null,wt:0,sc:F,id:++pid,...o};p.sd=p.f*ww<290?1:p.f*ww>ww-290?-1:rnd()<.5?-1:1;return p};
const doomed=p=>p.mode=='dead'||p.die,done=p=>p.list&&p.rel>=p.list.length&&p.air<=0;
const alive=(i=F)=>plants.filter(p=>p.sc===i&&!doomed(p)&&!(p.w>0)&&(!p.cut||p.dec)).length+tosses.filter(t=>t.p.sc===i).length+(Rite.on&&RS===i?1:0)+((Hide.H.on||Hide.Sd.st<3)&&Hide.Hl.sc===i?1:0);
const busy=p=>p===sn.goal||p===EP||p.wt>0||(p.L&&['broken','re'].includes(p.L.st));
function spot(a,b){const c=[[GY-b,0]];for(const d of[1,-1]){const lo=PX*(S.boltH+.75),hi=GY-PX*.6,y=min(hi,max(lo,b));if(lo<hi&&solid(d,y)&&solid(d,y-PX*1.5))c.push([d>0?a:ww-a,d,y])}const w=c.sort((u,v)=>u[0]-v[0])[0];if(w[1])return{wall:w[1],f:w[2]/GY};const o={};setGround(o,a);return o}
function sow(a,b,kind){const p=mk({...spot(a,b),kind:kind||(rnd()<.5?'cabbage':'lettuce')}),[u,v]=pos(p);tosses.push({a,b,u,v,p,k:0,d:p.kind=='lettuce'?2.4:.7})}
const canPull=p=>p.mode=='grow'&&p.w<=0&&p.t>=(p.re?.5:.42)&&EP!==p;
const why=p=>EP===p?'乌鸦正站在上面，拔不动':p.w>0||doomed(p)?'已经枯了，拔不动':p.mode!='grow'?'还没站稳，先别拔':'还太小，长到莲座期才能拔';
function hit(gx,gy){for(let i=plants.length-1;i>=0;i--){const p=plants[i],o=scr[p.sc],a=gx-o.x0,b=gy-o.y0,w=p.w>=.4||p.b?300:210;use(p.sc);{const[px,py]=pos(p);if(Math.abs(a-px)>w||b>py+130||b<py-290)continue}sprite(tmp,p,1);const d=p.dr;if(!d||!p.c||a<d.x||b<d.y||a>d.x+d.w||b>d.y+d.h)continue;const g=p.c.getContext('2d').getImageData((a-d.x-4)*d.q,(b-d.y-4)*d.q,8*d.q,8*d.q).data;for(let k=3;k<g.length;k+=4)if(g[k]>60)return p}return null}
function snapF(p,from){p.sn=(p.sn||0)+1;p.from=from||0;p.c=null;p.key=''}
function pull(p){use(p.sc);const[a,b]=pos(p),P=PX,onWall=p.wall&&!isCorner(p),broke=onWall||rnd()*100<S.brk,X=(use(p.sc),a)+(p.wall?p.wall*P*.35:0),free={mode:'hand',sc:p.sc,x:X,y:b,wall:0,vx:0,vy:0};let h;
 if(sn.goal===p){sn.goal=null;if(['sniff','come','eat','done'].includes(sn.st))scareS()}p.wt=0;C.tasks=C.tasks.filter(t=>t.p!==p);
 if(broke){h=mk({kind:p.kind,seed:p.seed,t:p.t,h:p.h,b:p.b,re:p.re,e:p.e,fix:p.fix,side:p.side,cut:1,...free,f:0,stump:p});snapF(h,p.id);Object.assign(p,{re:1,t:.34,h:0,b:0,w:0,e:0,fix:0,seed:sn1++,mode:'grow',list:null,c:null,key:'',dr:null,L:null,mat:0,blo:0,rip:0});plants.push(h);log('菜被拔断了，根留在原地')}
 else{snapF(p);Object.assign(p,free,{clod:1,L:null});h=p;log('菜连根带土拔出来了');plants.splice(plants.indexOf(p),1);plants.push(p)}
 for(let i=0;i<9;i++)bits.push({sc:F,gy:GY,x:X+(rnd()-.5)*P*.3,y:b-2,vx:(rnd()-.5)*140,vy:-60-rnd()*120,t:0});h.gx=X-ptr.x+scr[p.sc].x0;h.gy=b+scr[p.sc].y0-ptr.y-P*.28;held=h;trail=[[performance.now(),ptr.x,ptr.y]];return h}
function drop(){if(!held)return;const p=held,now=performance.now(),l=trail.filter(q=>now-q[0]<90);let vx=0,vy=0;if(l.length>1){const a=l[0],z=l[l.length-1],d=max(16,z[0]-a[0])/1000;vx=(z[1]-a[1])/d;vy=(z[2]-a[2])/d}const m=min(1,1700/(hypot(vx,vy)||1));p.vx=vx*m;p.vy=vy*m;p.mode='air';held=null}
// ---- 种子 ----
function release(p){
 if(!p.list){const l=Cabbage.drawPlant(tmp,{t:1,b:1,w:.47,wall:p.wall,floor:isCorner(p)?1:0,re:p.re,kind:p.kind,seed:p.seed,px:PX,boltH:S.boltH}).slice().map((v,i)=>({x:v.x,y:v.y,h:v.h,i})).sort((a,b)=>a.h-b.h);if(!l.length)return;p.list=l.filter((_,i)=>p.kind=='lettuce'?i%2==0:i%3==0);p.gust=(rnd()<.5?-1:1)*(25+rnd()*70);p.rel=0;p.air=0;batch++}
 const rl=max(p.rv,p.L?p.L.rel:0);while(p.rel<p.list.length&&(p.w>.47+.28*p.list[p.rel].h||p.w>=1||p.list[p.rel].h<rl)){const q0=p.list[p.rel++],q=p.L&&p.L.tips&&p.L.tips[q0.i]||q0,[a,b]=pos(p),l=p.kind=='lettuce',g=p.gust*(.4+rnd()*1.1);
  const X=min(ww-1,max(1,a+q.x)),Y=min(GY-1,max(1,b+q.y));p.air++;seeds.push({sc:F,x:X,y:Y,l,g,vx:l?0:(rnd()-.5)*150+g,vy:l?-8-rnd()*18:-50-rnd()*70,ph:rnd()*6.3,fall:l?24+rnd()*14:0,age:0,from:p,r:0})}}
const land=(s,wall)=>{s.stuck=1;s.wall=wall;s.age=0;if(s.from){s.from.air--;s.from=null}};
// 所有植株都撒完、所有种子都落地，才开始统一等；等到点只发一颗
// 份数：普通 1，碰过水或晒过 3，两样都有 5；乌鸦藏的在这上面再加 2
const share=q=>1+(q.wt?2:0)+(q.su?2:0);
function rule(f){const rest=seeds.filter(s=>s.stuck&&!s.end&&!s.gone),hid=Hide.live();if(!rest.length&&!hid){wait=0;return}
 if(tosses.length||held||Rite.on||plants.some(p=>!doomed(p)&&!done(p))||seeds.some(s=>!s.stuck&&!s.gone)||Hide.Hl.busy||Hide.Sd.st<2){wait=0;return}
 wait+=f;if(wait<(rest.length&&rest.every(s=>s.wind)?5:S.rest))return;wait=0;
 const gap=q=>min(999,...plants.filter(p=>p.sc===q.sc).map(p=>{use(p.sc);const[a,b]=pos(p);return hypot(a-q.x,b-q.y)}));let c=rest.filter(q=>gap(q)>PX*1.2&&alive(q.sc)<2);if(!c.length)c=rest;
 const H=Hide.H,h=hid?{hid:1,wt:H.w,su:H.s}:null,L=h?[...c,h]:c,sh=q=>share(q)+(q.hid?2:0);let r=rnd()*L.reduce((a,q)=>a+sh(q),0),k=L[L.length-1];for(const q of L)if((r-=sh(q))<=0){k=q;break}
 for(const q of rest){q.end=q===k?'grow':'fade';q.age=0}
 if(k===h&&h){use(Hide.Hl.sc);const p=mk({kind:Hide.Sd.l?'lettuce':'cabbage'});setGround(p,Hide.Hl.x);plants.push(p);Hide.grow();log('乌鸦藏的那颗种子发芽了');cnt('藏的发芽')}
 else{log(`${rest.length} 颗种子里，有一颗发芽了`);if(h&&++H.r>=3){Hide.lose();log('藏的种子三轮没发芽，小土包没了')}}}
function stepSeed(s,dt){use(s.sc);s.age+=dt;if(s.q)s.q=max(0,s.q-dt*9);if(s.stuck||s.gone)return;
 if(s.fly){s.vy+=420*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;if(s.x<8||s.x>ww-8){s.vx*=-.5;s.x=max(8,min(ww-8,s.x))}if(s.y>=GY){s.y=GY;if(s.vy>30){s.vy*=-.35;s.vx*=.55}else{s.fly=0;land(s,0)}}return}
 if(s.age>60)s.vy=170;
 if(s.l){const t=T/1000,tx=s.g+sin(t*1.1+s.ph)*26,ty=s.fall+sin(t*1.9+s.ph)*12;s.vx+=(tx-s.vx)*dt*1.4;s.vy+=(ty-s.vy)*dt*1.4;s.r=s.vx*.006+sin(t*2+s.ph)*.15}
 else{s.vy+=230*dt;s.vx*=1-.25*dt;s.vy=min(s.vy,170)}
 const a=s.x+s.vx*dt,b=s.y+s.vy*dt;if(at(a,b)>=0){s.x=a;s.y=b;return}
 const nb=nbr(a,b);if(nb>=0){const o=scr[F],q=scr[nb];s.x=a+o.x0-q.x0;s.y=b+o.y0-q.y0;s.sc=nb;return}
 if(b>GY){s.x=min(ww,max(0,s.x));s.y=GY;return land(s,0)}
 if(a<0||a>ww){const wall=a<0?1:-1;if(wallOK(s.y,wall)){s.x=wall>0?0:ww;return land(s,wall)}s.vx*=-.4;s.g*=-.5;s.x=min(ww-1,max(1,s.x));if(s.age>60)s.y=min(GY,b);return}
 s.vy=abs(s.vy)*.4;s.y=max(1,s.y)}
function shape(x,l,k=0){if(l){for(const[c,w]of[['rgba(110,122,116,.6)',1.9],['rgba(255,255,255,.95)',.9]]){x.strokeStyle=c;x.lineWidth=w;x.beginPath();x.moveTo(0,0);x.lineTo(0,-7);for(let i=-4;i<=4;i++){x.moveTo(0,-7);x.lineTo(sin(i*.3)*8,-7-cos(i*.3)*7)}x.stroke()}x.fillStyle='#a98f63';x.strokeStyle='#6b5632';x.lineWidth=.5;x.beginPath();x.ellipse(0,2,1.6,4,0,0,7);x.fill();x.stroke()}
 else if(k){x.fillStyle='#180d1e';x.strokeStyle='#060309';x.lineWidth=.45;x.beginPath();x.arc(0,0,2.1,0,7);x.fill();x.stroke();x.fillStyle='rgba(176,150,192,.8)';x.beginPath();x.arc(-.7,-.8,.6,0,7);x.fill()}
 else{x.fillStyle='#8a4f2a';x.strokeStyle='#4f2c14';x.lineWidth=.7;x.beginPath();x.arc(0,0,2.6,0,7);x.fill();x.stroke()}}
function drawSeed(x,s){if(s.gone)return;x.save();x.translate(s.x,s.y);x.globalAlpha=s.end=='fade'?max(0,1-s.age/3):1;if(s.stuck){if(s.dark)x.translate(0,-2);else{x.rotate(s.wall?s.wall*PI/2*.8:s.l?1.1*(s.ph>3?1:-1):0);x.translate(0,-3)}}else x.rotate(s.r||0);if(s.k!=null&&s.k<1)x.scale(s.k,s.k);if(s.q)x.scale(1+.35*s.q,1-.4*s.q);shape(x,s.l,s.dark);x.restore()}
// ---- 甩出去 ----
function flyP(p,dt){const low=p.clod?CL():0;let left=dt;while(left>1e-6){const d=min(.006,left);left-=d;p.vy+=2200*d;const m=PX*.2,a=p.x+p.vx*d;const nb=a<m||a>ww-m?nbr(a+(a<m?-m:m),p.y):-1;if(nb>=0&&(a<0||a>ww)){const o=scr[F],q=scr[nb];p.x=a+o.x0-q.x0;p.y+=o.y0-q.y0;p.sc=nb;use(nb)}else if((a<m||a>ww-m)&&nb<0){p.x=min(ww-m,max(m,p.x));p.vx=0}else p.x=a;const b=p.y+p.vy*d;if(b>=GY-low){const nd=nbr(p.x,GY+4);if(nd>=0){const o=scr[F],q=scr[nd];p.x+=o.x0-q.x0;p.y=b+o.y0-q.y0;p.sc=nd;use(nd);p.y=max(4,p.y);continue}p.y=GY-low;touch(p);return}if(b<0&&p.vy<0){p.vy=0;p.y=max(0,p.y);continue}p.y=b}}
function touch(p){const full=plants.filter(q=>q!==p&&q.sc===p.sc&&!doomed(q)&&!(q.w>0)&&(!q.cut||q.dec)).length+tosses.filter(t=>t.p.sc===p.sc).length+(Rite.on&&RS===p.sc?1:0)>=2;
 for(let i=0;i<(p.clod?12:0);i++)bits.push({sc:F,gy:GY,x:p.x+(rnd()-.5)*PX*.4,y:GY-3,vx:(rnd()-.5)*160,vy:-30-rnd()*90,t:0});
 if(p.clod){p.mode='sink';p.k=0;p.y0=p.y;p.jolt=1;if(full){p.wilt=1;log('这块屏幕已经有两棵了，移过来的活不成')}}
 else{const v=sign(p.vx)||(rnd()<.5?-1:1);p.dir=p.x<PX*1.3?1:ww-p.x<PX*1.3?-1:v;p.mode='lie';p.k=0;p.age=0;p.f=p.x/ww;p.wall=0;p.jolt=1;
  if(!p.dec){p.dec=1;p.die=full||rnd()*100>=S.live?1:0;if(!p.die&&p.stump&&plants.includes(p.stump)&&rnd()*100<S.rot)p.stump.mode='dead';log(p.die?(full?'已经有两棵了，断菜活不成':'断菜没活，慢慢枯掉'):'断菜要重新扎根了')}}}
const ez=k=>k*k*(3-2*k);
const rebirth=p=>{p.mat=p.blo=p.rip=p.bz=p.bzd=p.bzr=0};
function stepPlant(p,f,dt){use(p.sc);
 if(p.wob)p.wob=max(0,p.wob-dt/.5);if(p.jolt)p.jolt=max(0,p.jolt-dt/.35);if(p.wt>0)p.wt=max(0,p.wt-f);if(p.rv>0&&p.rv<1.01){p.rv+=dt*2;}
 if(p.L){pl=p.L;const k=EP;EP=p;plantStep(dt);EP=k;if(pl.again){pl.again=0;p.L=null;p.blo=0}pl=EP?EP.L:null}
 switch(p.mode){
 case'grow':if(press&&press.p===p)return;if(p.list)release(p);if(busy(p))return;
  if(p.e>0){p.fix=min(1,p.fix+f*Nt.boost(p)/(240*max(.05,p.e)));if(p.fix>=1){p.e=p.fix=0;p.h=0;rebirth(p);log('菜把叶子补齐了')}return}
  if(p.t<1){p.t=min(1,p.t+f*Nt.boost(p)*(p.re?.66:1)/S.sec);return}
  if(!p.mat){p.mat=1;p.h=0;onMature(p);return}
  if(p.h<1){p.h=min(1,p.h+f/S.hold);return}
  if(p.b<1){p.b=min(1,p.b+f/S.bsec);return}
  if(!p.blo){p.blo=1;onBloom(p);if(p.wt)return}
  if(p.bz>0){p.bz-=f;return}
  if(!p.rip&&p.w>=.455){p.rip=1;onRipe(p);if(p.wt)return}
  p.w=min(1,p.w+f/S.wsec);if(p.w>.47)release(p);break;
 case'dead':p.w=min(1,p.w+f/S.wsec);break;
 case'hand':{const j=scrAt(ptr.x,ptr.y);if(j!==p.sc){const o=scr[p.sc],q=scr[j];p.x+=o.x0-q.x0;p.y+=o.y0-q.y0;p.sc=j}use(j);const o=scr[j];let a=ptr.x-o.x0+p.gx,b=min(GY-(p.clod?CL():0),max(4,ptr.y-o.y0+p.gy));const m=PX*.2;if(solid(1,b))a=max(m,a);if(solid(-1,b))a=min(ww-m,a);const k=1-exp(-dt*22);p.x+=(a-p.x)*k;p.y+=(b-p.y)*k;break}
 case'air':flyP(p,dt);break;
 case'sink':p.k=min(1,p.k+dt/.45);p.y=p.y0+CL()*ez(p.k);if(p.k>=1){p.clod=0;setGround(p,p.x);p.sd=p.x<290?1:p.x>ww-290?-1:p.sd;if(p.wall)snapF(p);p.mode=p.wilt?'dead':'grow'}break;
 case'lie':{p.k=min(1,p.k+dt/.9);const u=p.k,e=u<.6?(u/.6)**2:1-.10*sin((u-.6)/.4*PI)*(1-(u-.6)/.4*.3);p.tilt=p.dir*1.35*e;if(u<1)break;p.age+=f;
   if(p.die){p.ns=1;p.w=min(1,p.w+f/S.wsec)}else{p.lt=(p.lt||0)+dt;p.roots=min(1,max(p.roots,min(p.age/25,p.lt/2.5)));if(p.roots>=1){p.mode='rise';p.k=0}}break}
 case'rise':p.k=min(1,p.k+dt/2.6);p.tilt=p.dir*1.35*(1-ez(p.k));if(p.k>=1){p.tilt=0;p.roots=0;p.cut=0;setGround(p,p.f*ww);p.sd=p.f*ww<290?1:p.f*ww>ww-290?-1:1;if(p.wall)snapF(p);p.mode='grow';log('断菜长出新根，站起来了')}break}}
const HAND={hand:1,air:1,sink:1};
function step(dt,f){for(const p of plants.slice())if(!HAND[p.mode])stepPlant(p,f,dt);for(const s of seeds)stepSeed(s,dt);rule(f);
 for(const s of seeds)if(s.end=='grow'&&s.age>.6&&!s.dead){use(s.sc);const p=mk({kind:rnd()<.5?'cabbage':'lettuce'});if(s.wall)Object.assign(p,{wall:s.wall,f:s.y/GY});else setGround(p,s.x);plants.push(p);s.dead=1}
 seeds=seeds.filter(s=>!s.dead&&!(s.gone&&s!==Peck.aim)&&!(s.end=='fade'&&s.age>3));
 plants=plants.filter(p=>{const k=p.w<1||(!doomed(p)&&!(p.list&&p.rel>=p.list.length));if(!k&&sn.goal===p)sn.goal=null;return k||EP===p});
 for(const s of tosses){s.k+=dt/s.d;if(s.k>=1)plants.push(s.p)}tosses=tosses.filter(s=>s.k<1);
 for(const b of bits){b.t+=dt;b.vy+=700*dt;b.x+=b.vx*dt;b.y+=b.vy*dt}bits=bits.filter(b=>b.t<.9&&b.y<b.gy+2)}
// 手里和空中的用真实时间
function real(dt){for(const p of plants.slice())if(HAND[p.mode])stepPlant(p,dt,dt)}
// ---- 画 ----
function opt(p){const cn=isCorner(p),R=(v,k)=>Math.round(v*k)/k,o={t:R(p.t,1500),b:R(p.b,750),w:R(p.w,750),wall:p.wall,floor:cn?1:0,re:p.re,cut:p.cut,clod:p.clod?1:0,tilt:R(p.tilt,60),roots:R(p.roots,20),ns:p.ns||p.mode=='dead'?1:0,cL:9,cR:9,boltH:S.boltH,kind:p.kind,seed:p.seed,px:PX,open:R(S.open*(p.op1??1)*Nt.foldO(),50),frill:S.frill,e:R(p.e,2000),fix:R(p.fix,500),side:p.side||1,rel:R(max(p.rv,0),100)};
 if(!p.wall&&!p.tilt){const[a]=pos(p),l=a/PX,r=(ww-a)/PX;if(l<1&&solid(1,GY-6))o.cL=R(l,40);if(r<1&&solid(-1,GY-6))o.cR=R(r,40)}
 if(sn.goal===p&&sn.st=='eat'&&sn.mo){o.mouth={x:+sn.mo.x.toFixed(1),y:+sn.mo.y.toFixed(1)};if(sn.lay)o.bk=1}{const u=Nt.sunOf(p);if(u)o.sun=u}
 const l=p.L;if(l){o.rel=max(o.rel,l.rel);if(l.ripe){o.lay={a:l.la,sq:l.sq,fr:l.fr}}else o.bx=l.bx;if(l.broke)o.brk={a:l.a*l.dir,dry:l.dry,up:l.fade,low:1,bx:0};if(l.st=='re'){o.sb=l.sb;o.stub=1-ease(l.sb/.35)}}return o}
function tipsTo(p,t){if(p.L&&t&&t.top){const[a,b]=pos(p);p.L.tip=[a+t.top.x,b+t.top.y];p.L.stk=t.at.map(v=>[a+v[0],b+v[1]]);p.L.tips=t}if(sn.goal===p&&t){sn.E=t.eat||null;sn.nL=t.n||sn.nL}}
const probe=p=>{use(p.sc);const t=Cabbage.drawPlant(tmp,opt(p));tipsTo(p,t);return t};
function sprite(x,p,q){use(p.sc);const P=PX,[a,b]=pos(p),fr=FREE[p.mode],cn=isCorner(p),o=opt(p),key=JSON.stringify(o)+q;
 const tall=P*(o.b?S.boltH+.5:1.5),wide=o.tilt||o.lay||o.brk||o.bx,w=wide?2*max(tall,P*1.6)*1.15:P*4,up=tall+(p.wall?P*.3:0),dn=p.clod?P*.4:p.wall&&!cn?P*(o.lay?2.4:.7):p.cut?4:0;
 if(p.key!==key||!p.c){p.key=key;const c=p.c||(p.c=document.createElement('canvas')),g=c.getContext('2d',{willReadFrequently:true});c.width=w*q;c.height=(up+dn)*q;g.scale(q,q);g.translate(w/2,up);if(p.wall){g.beginPath();g.rect(p.wall>0?0:-w,-up,w,up+dn);g.clip()}tipsTo(p,Cabbage.drawPlant(g,o))}
 p.dr={x:a-w/2,y:b-up,w,h:up+dn,q};
 let sx=1,sy=1,ox=0,oy=0,rt=0;if(press&&press.p===p){const e=min(1,(performance.now()-press.t)/2000)*(press.ok?1:.15);if(p.wall&&!cn){sx=1+.13*e;rt=p.wall*.05*e}else sy=1+.17*e,sx=1-.05*e;ox=sin(performance.now()*.06)*2.4*e*e;oy=-3*e}
 if(p.wob){const v=sin((1-p.wob)*20)*p.wob;p.wall&&!cn?rt+=v*.04:(sy*=1+v*.05,rt+=v*.03)}if(p.jolt){const v=sin((1-p.jolt)*PI)*p.jolt;sy*=1-v*.12;sx*=1+v*.06}
 x.save();x.translate(a+ox,b+oy);x.rotate(rt);x.scale(sx,sy);x.globalAlpha=(1-max(0,p.w-.88)/.12);x.drawImage(p.c,-w/2,-up,w,up+dn);x.restore();}
// 给画面窗口的数据：坐标都换成全局的
function data(p){use(p.sc);const[a,b]=pos(p),o=opt(p),cn=isCorner(p),S0=scr[p.sc];let sx=1,sy=1,ox=0,oy=0,rt=0;
 if(press&&press.p===p){const e=min(1,(performance.now()-press.t)/2000)*(press.ok?1:.15);if(p.wall&&!cn){sx=1+.13*e;rt=p.wall*.05*e}else sy=1+.17*e,sx=1-.05*e;ox=sin(performance.now()*.06)*2.4*e*e;oy=-3*e}
 if(p.wob){const v=sin((1-p.wob)*20)*p.wob;p.wall&&!cn?rt+=v*.04:(sy*=1+v*.05,rt+=v*.03)}if(p.jolt){const v=sin((1-p.jolt)*PI)*p.jolt;sy*=1-v*.12;sx*=1+v*.06}if(p.wsq){sx*=1-.045*p.wsq;sy*=1+.06*p.wsq}
 return{id:p.id,sn:p.sn||0,from:p.from||0,o,cn,x:a+S0.x0,y:b+S0.y0,gy:GY+S0.y0,l:S0.x0,r:S0.x1,fr:FREE[p.mode]?1:0,sx,sy,ox,oy,rt,al:1-max(0,p.w-.88)/.12}}
return{data,get bits(){return bits},solid,S,PX,mk,pos,isCorner,setGround,doomed,done,alive,busy,sow,hit,canPull,why,pull,drop,step,real,opt,probe,shape,tmp,rebirth,flyP,
 get press(){return press},set press(v){press=v},get held(){return held},set held(v){held=v},get trail(){return trail},ptr,get wait(){return wait},get tosses(){return tosses},reset(){tosses=[];bits=[];wait=0;press=held=null}}})();

const Zz=(()=>{const Q={drow:1.6,wait:2.5,tuck:2,puff:70,low:6,br:3.8,sout:1.1,shold:2,wdir:4,ldir:66};let left=0,st=0;
const K=[[0,36,-110,0,0],[.16,33,-113,-2,55],[.34,20,-118,-3,176],[.5,9,-114,-10,180],[.74,6,-90,-20,180],[1,12,-58,-12,180]];
function kf(u){let i=1;while(i<K.length-1&&K[i][0]<u)i++;const a=K[i-1],b=K[i],h=b[0]-a[0],k=cl((u-a[0])/h),p=K[i-2]||a,n2=K[i+1]||b,s=(l,r,j)=>r[0]===l[0]?0:(r[j]-l[j])/(r[0]-l[0]);
 return a.map((_,j)=>{const m0=i>1?s(p,b,j)*h:0,m1=i<K.length-1?s(a,n2,j)*h:0,k2=k*k,k3=k2*k;return(2*k3-3*k2+1)*a[j]+(k3-2*k2+k)*m0+(3*k2-2*k3)*b[j]+(k3-k2)*m1})}
const smooth=u=>{u=cl(u);return u*u*u*(u*(6*u-15)+10)};
// lid 下眼睑 0–1，leg 收脚 0–1，z 藏头 0–1，pf 蓬，st 伸懒腰（wg 翅膀，lg 腿），br 呼吸
function pose2(s,{lid=0,leg=0,z=0,pf=0,wg=0,lg=0,tr=0,br=0}){
 const c=kf(z),lean=Math.max(wg,lg),b=br*pf,P=-2.5-2*pf+13*lean;
 body(s,{P,x:mix(36,49,lean),y:mix(-110,-95,lean),R:mix(0,-7,lean)});
 if(z>0){s.hc=[c[1],c[2]];s.R=c[3];s.ps=c[4]}
 s.ll=Math.max(lid,ease((z-.3)/.35));s.pf=pf*Q.puff/100+.3*b;s.gl=H-Q.low*pf;s.tail+=1*b+3*lean;s.ts+=34*lean;
 s.un=z>.5;s.cv=ease((z-.5)/.12);s.nk=1-ease((z-.2)/.28);s.sf=ease((z-.25)/.25);s.sl=1-ease((z-.8)/.2);
 // 站着的是远侧那只脚；近侧这只先收进肚子的羽毛里，醒了直接往后伸
 const f=[mix(17,-4,0),s.gl,0];let g=[f[0],f[1],0],cu=0;
 if(leg>0){const u=leg;g=[mix(mix(17,20,ease(u*2)),2,ease((u-.35)/.65)),mix(s.gl,-34,smooth(u)),35*sin(PI*cl(u))];cu=ease(u*2.2)}
 let op=0;if(lg>0){const A=Q.ldir/DEG,L=74*(1+.012*tr),hx=-16,hy=-33,k=smooth(lg);g=[mix(g[0],hx-sin(A)*L,k),Math.min(H-7,mix(g[1],hy+cos(A)*L,k)+16*sin(PI*k)*(leg>.5?1:.2)),mix(g[2],mix(100,150,Q.ldir/90),k)];cu*=1-k;op=ease((lg-.45)/.5)}
 s.fem=smooth(lg)*24;s.feet=[[BX[0]+2*Math.max(leg,lg),s.gl,0],g];s.toe=[[0,0],[cu,op]];
 if(wg>0){s.ow=smooth(wg);s.ost=1;s.osw=tr}
 return s}
const bre=t=>.5-.5*cos(t/Q.br*2*PI);
const wakeStart=t=>({pf:1,leg:1,z:1,lid:1,br:bre(t)});let NT=0;
const awake=(d,m='醒着，站一会儿')=>J(d,(u,t,s)=>{msg=m;pose2(s,{});s.bl=u>.4&&u<.6?sin((u-.4)/.2*PI):0}),
drowsy=()=>J(Q.drow,(u,t,s)=>{st=1;msg='犯困：下眼睑往上收到一半';pose2(s,{lid:.5*smooth(u)+.12*sin(PI*cl((u-.5)*2)),pf:.4*ease(u)})}),
legUp=()=>J(1.3,(u,t,s)=>{st=2;msg='收起一只脚，藏进肚子的羽毛';pose2(s,{lid:.5,leg:cl(u),pf:.4+.6*ease(u)})}),
doze=()=>J(Q.wait,(u,t,s)=>{st=3;msg='半睁着眼站一会儿';pose2(s,{lid:.5+.22*sin(PI*u)**2,leg:1,pf:1,br:bre(t)*ease(t*2)*ease((Q.wait-t)*2)})}),
tuck=()=>J(Q.tuck,(u,t,s)=>{st=4;msg=u<.45?'头往后转':'顺着背上蓬松的羽毛滑进去';pose2(s,{lid:.5,leg:1,pf:1,z:smooth(u)})}),
nap=()=>{const o=J(1e9,(u,t,s,dt)=>{st=5;if(!resting)left-=dt;msg='睡着了';pose2(s,{lid:1,leg:1,pf:1,z:1,br:bre(t)*ease(left*2)});if(left<=0)o.dur=0});return o},
untuck=()=>J(Q.tuck*.75,(u,t,s)=>{st=6;msg='醒了，头滑出来';pose2(s,{lid:.5,leg:1,pf:1,z:1-smooth(u)})}),
openE=()=>J(.7,(u,t,s)=>{msg='睁开眼';pose2(s,{lid:.5*(1-smooth(u)),leg:1,pf:1-.6*ease(u)})}),
stretch=()=>{const a=Q.sout,h=Q.shold,b=.8;return J(a+h+b+.35,(u,t,s)=>{const tt=t-a-h,k=cl(t/a),tr=t>a&&tt<0?sin(t*34)*.5*sin(PI*cl((t-a)/h)):0;let wg,lg,leg=1;msg=t<a?'伸懒腰：同一侧的脚和翅膀一起伸':tt<0?'撑到头，爪子全张开':'先收脚，再收翅膀';
 if(tt<0){lg=ease(k*1.05);wg=k}else{lg=1-cl(tt/(b*.75));wg=1-cl((tt-.3)/b);leg=0}
 pose2(s,{leg:tt<0?1-0*k:0,lg,wg,pf:.4*(1-k)*(tt<0),tr})})},
shakeIt=()=>J(.7,(u,t,s)=>{msg='抖抖毛';pose2(s,{pf:.9*sin(PI*u)});const k=sin(PI*u);s.ro=15*k*sin(t*46);s.bl=u<.6?1:0;s.tail+=6*k*sin(t*46)});

const wakeUp=()=>[untuck,openE,stretch,shakeIt,()=>{st=0;return null}];
return{get st(){return st},set st(v){st=v},get left(){return left},stretch:()=>[()=>{const j=stretch();j.str=1;return j},shakeIt],
plan(T1){left=T1;st=1;log('乌鸦打瞌睡了');return[drowsy,legUp,doze,tuck,nap,...wakeUp()]},
wake(k=0){if(!st||st>5)return;if(st==5)left=Math.min(left,k||.25);else if(st==4){left=.1}else{const a=st;st=0;job=null;seq=a>1?[openE,shakeIt]:[shakeIt]}}}})();
const Bath=(()=>{const Q={len:3,sub:33,vol:100,high:100},{Pd,HT,RX,RY,WY,inP,ripple}=Nt;let wT=90,SC=0,sipping=0;
let SH=[];const sheet=(x,a,h,w)=>{if(SH.length<14)SH.push({x,a:a/DEG,h:h*Q.high/100*rnd(.75,1.15),w,t:0,T:rnd(.2,.3),z:[rnd(.7,1),rnd(.55,.9),rnd(.75,1.05),rnd(.5,.85)]})};
function sheets(){let o='';const y0=WY();for(const p of SH){const u=p.t/p.T,h=p.h*sin(Math.min(1,u*1.15+.12)*PI*.62),w=p.w*(.55+.7*u),d=[sin(p.a),-cos(p.a)],q0=[-d[1],d[0]],P=(l,k)=>n(p.x+d[0]*h*l+q0[0]*w*k)+' '+n(y0+d[1]*h*l+q0[1]*w*k),op=(1-u)*.8;
 let e=`M${n(p.x-p.w*.35)} ${n(y0+1)}Q${P(.45,-.42)} ${P(p.z[0]*.92,-1)}`;[-.5,0,.5,1].forEach((k,i)=>{const z=p.z[(i+1)%4];e+=`Q${P(z*.62,k-.27)} ${P(z*(k==1?.9:1.05),k)}`});e+=`Q${P(.45,.42)} ${n(p.x+p.w*.35)} ${n(y0+1)}Z`;o+=`<path d="${e}" fill="#A9D2E4" fill-opacity="${op.toFixed(2)}" stroke="#F0FAFD" stroke-width=".8" stroke-opacity="${op.toFixed(2)}" stroke-linejoin="round"/>`}return o}
// ───── 水珠、水雾、小湿点
let WD=[],MS=[],spots=[];const GR=880;
function drop(x,y,vx,vy,r){if(WD.length<600)WD.push({x,y,vx,vy,r,t:0})}
const mist=(x,y,k=1)=>{for(let i=0;i<3*k*Q.vol/100;i++)if(MS.length<120)MS.push({x:x+rnd(-7,7),y:y+rnd(-3,3),vx:rnd(-50,50),vy:rnd(-85,-15),r:rnd(1.6,4.6),t:0,T:rnd(.22,.5)})};
// 一簇：a0 朝上偏多少（度，正数朝右），sp 速度
function burst(x,y,N,a0,da,sp,r=1.5){const k=Math.sqrt(Q.high/100);let c=N*Q.vol/100;c=Math.floor(c)+(Math.random()<c%1);for(let i=0;i<c;i++){const a=(a0+rnd(-da,da))/DEG,v=sp*k*rnd(.45,1.05);drop(x+rnd(-3,3),y+rnd(-2,1),sin(a)*v,-cos(a)*v,r*rnd(.45,1.25))}}
function waterStep(d){for(const p of WD){p.t+=d;p.vy+=GR*d;p.vx*=1-.5*d;p.x+=p.vx*d;p.y+=p.vy*d;const py=inP(p.x)?WY()+RY()*.4*sin(p.r*99):GY-.6;if(p.vy>0&&p.y>=py){p.dead=1;if(inP(p.x)){if(p.r>1.1&&Math.random()<.35)ripple(p.x,rnd(5,10),.6);if(p.r>1.4&&p.vy>230&&Math.random()<.4)drop(p.x,py-1,rnd(-35,35),-rnd(60,120),.7)}else{if(spots.length<60)spots.push({x:p.x,r:p.r*rnd(1.1,1.7),t:0});if(p.r>1.3&&p.vy>260&&Math.random()<.35)drop(p.x,GY-1.5,rnd(-55,55),-rnd(40,90),.6)}}}
 WD=WD.filter(p=>!p.dead);for(const p of MS){p.t+=d;p.vx*=1-3*d;p.vy=p.vy*(1-3*d)+60*d;p.x+=p.vx*d;p.y+=p.vy*d}MS=MS.filter(p=>p.t<p.T);for(const s of spots)s.t+=d/5;for(const p of SH)p.t+=d;SH=SH.filter(p=>p.t<p.T);spots=spots.filter(s=>s.t<1)}
const circ=(x,y,r)=>`M${n(x-r)} ${n(y)}a${r.toFixed(2)} ${r.toFixed(2)} 0 1 0 ${(2*r).toFixed(2)} 0a${r.toFixed(2)} ${r.toFixed(2)} 0 1 0 ${(-2*r).toFixed(2)} 0`;
function waterDraw(){let a='',h='',sp='';for(const p of WD){const v=Math.hypot(p.vx,p.vy)||1,L=Math.min(7,v*.011)*Math.min(1,p.t*14)*Math.min(1.4,p.r),ux=p.vx/v,uy=p.vy/v,r=p.r;a+=`M${n(p.x-ux*(L+r))} ${n(p.y-uy*(L+r))}L${(p.x+uy*r).toFixed(1)} ${(p.y-ux*r).toFixed(1)}A${r.toFixed(2)} ${r.toFixed(2)} 0 1 1 ${(p.x-uy*r).toFixed(1)} ${(p.y+ux*r).toFixed(1)}Z`;if(r>1)h+=circ(p.x-r*.25,p.y-r*.25,r*.34)}
 let m=MS.map(p=>`<circle cx="${n(p.x)}" cy="${n(p.y)}" r="${n(p.r*(.6+p.t/p.T))}" fill="#E6F4FA" opacity="${(.15*(1-p.t/p.T)).toFixed(2)}"/>`).join('');for(const s of spots)sp+=`<ellipse cx="${n(s.x)}" cy="${n(GY)}" rx="${n(s.r*(1-.4*s.t))}" ry=".9" fill="#7FB2CC" opacity="${(.5*(1-s.t)).toFixed(2)}"/>`;
 return[sheets()+m+`<path d="${a}" fill="#86B9D2" fill-opacity=".9" stroke="#EAF6FB" stroke-width=".35"/><path d="${h}" fill="#fff" opacity=".85"/>`,sp]}
// 身上某点（乌鸦局部坐标，跟着身体转）→ 屏幕
const TBw=(s,p)=>{const A=s.th/DEG,x=p[0]-5,y=p[1]+36;return L2W(s,[5+x*cos(A)-y*sin(A),-36+x*sin(A)+y*cos(A)])},HDw=(s,f,u)=>{const y=(s.ps||0)/DEG,v=rot2([f*cos(y),u],(s.R||0)/DEG);return L2W(s,[s.hc[0]+v[0],s.hc[1]+v[1]])};
let wet=0,dry=0,nR=2,rd=0,ev=0;const per=(t,dt,hz)=>Math.floor(t*hz)!==Math.floor((t-dt)*hz);
const look2=(d,txt,ex)=>{const K=[[0,0],[.14,1],[.42,1],[.55,-1],[.84,-1],[1,0]];return J(d,(u,t,s,dt)=>{msg=txt;let y=0;for(let i=1;i<K.length;i++)if(u<=K[i][0]){y=mix(K[i-1][1],K[i][1],ease((u-K[i-1][0])/(K[i][0]-K[i-1][0])));break}const m=Math.abs(y);body(s,{...UP,x:36-3*m,y:-110-1.5*m});s.ps=(y>0?-52:72)*Math.abs(y);s.ex=.4;ex&&ex(s,u,t,dt)})};
// 喝一口：嘴尖蘸到水面，兜起来，仰头，喉咙动两下咽下去
const sip=(i,wd=0)=>J(2.05,(u,t,s,dt)=>{msg=wd?'站在水里再喝两口':'低头蘸水，仰头咽下去';const wy=H-(GY-WY())/S,A=reach(62,wy+1,0,58),up={P:-9,x:33,y:-112,R:-36};
 if(t<.42)body(s,lerp(UP,A,ease(t/.42)));else if(t<.72){body(s,A);s.k=.32*sin(PI*cl((t-.42)/.3));s.hc[0]+=1.6*sin(t*40)*.5}else if(t<1.12)body(s,lerp(A,up,ease((t-.72)/.4)));else if(t<1.7){const g=Math.abs(sin((t-1.12)/.58*2*PI));body(s,{...up,y:up.y+1.2*g});s.k=.1+.16*g;s.bl=.35}else body(s,lerp(up,UP,ease((t-1.7)/.35)));
 s.ey=t<.72?.8:0;if(t-dt<.42&&t>=.42){const p=inBeak(s,1);ripple(p[0],12);}if(t>.8&&t<1.1&&per(t,dt,14)){const p=inBeak(s,1);drop(p[0],p[1]+1,rnd(-8,8),10,.8)}});
// 蹚水：抬脚高、放得慢，脚落下起一圈波纹
const wade=(x1,txt)=>{const x0=me.x,D0=Math.abs(x1-x0)/S,dir=x1>=x0?1:-1,v=52,r=Math.min(.3,D0/v),dur=D0/v+r,ft=[1,1];return J(dur,(u,t,s)=>{msg=txt;const d=t<r?v*t*t/2/r:t<dur-r?v*(t-r/2):D0-v*(dur-t)*(dur-t)/2/r,ph=d/(40/.6),m=Math.min(ease(t/r),ease((dur-t)/r),1);body(s,UP);s.p=[x0+dir*S*d,GY];s.gl=H+1.6*m*cos(ph*4*PI+.6);s.th+=2.2*m*sin(ph*2*PI);s.hc[0]+=2.5*m*sin(ph*4*PI);s.ey=.7;
 s.feet=[0,1].map(i=>{const p=ph+i*.5,f=wfoot(p),lift=f[1]*1.75*m,w=[mix(BX[i],f[0]*.9+(i?8:-1),m),s.gl+lift,f[2]*m*1.3],on=f[1]>-1;if(on&&!ft[i]){const q0=L2W(s,[w[0]+6,0])[0];ripple(q0,18);if(inP(q0))burst(q0,WY(),3,20*dir,45,75,.8)}ft[i]=on;return w})},()=>{me.x=x1})};
// 洗一轮：抖翅溅水 → 前半身扎进水里左右甩 → 抬头往背上泼水 → 再拍一阵
const SQ=(v,c,s)=>{body(s,{...c});s.gl=H-Q.sub*v;s.feet=BX.map((b,i)=>[b+(i?5:-5)*v,H,0]);s.pf=.75*v};
function flick(s,t,dt,k){const f=8.2;s.F=mix(1,.16,ease(k*2.4));s.w=.19-.19*cos(t*f*2*PI);s.wd=.09;s.m=.9;s.an=50;V.ab=mix(60,96,k);V.af=120;if(k>.35&&per(t,dt,f*2)){const b=k*(.7+.3*rd),near=Math.random()<.5;for(const[lx,a]of[[-44,-38],[30,34]]){const p=TBw(s,[lx+rnd(-10,10),-34]);if(!inP(p[0]))continue;burst(p[0],WY()-1,9*b,a*face,30,rnd(300,520),1.6);if(k>.55&&Math.random()<.75*Q.vol/100)sheet(p[0],a*face*rnd(.6,1.3),rnd(26,46)*b,rnd(9,15));mist(p[0],WY()-5,1.2*b)}if(near)ripple(me.x+rnd(-26,26),rnd(18,34),.7)}}
const LO={P:7,x:45,y:-93,R:6},DIVE={P:27,x:63,y:-44,R:36},BACK={P:-15,x:22,y:-112,R:-54};
const wash=()=>{const i=rd++,Tn=Q.len,k0=[.8,1,1.12][Math.min(2,i)];let last=0;return J(Tn,(u,t,s,dt)=>{const a=.2,b=.5,c=.72;let k=1;
 const bob=1.6*sin(t*52);
 if(u<a){const v=ease(u/(a*.55));msg='肚子贴到水面，翅膀拍水';SQ(1,lerp(i?LO:LO,LO,v),s);flick(s,t,dt,k0*Math.min(1,u/a*2.2));s.ll=.35*v;s.ts=mix(40,74,v);s.tail+=5*sin(t*44)}
 else if(u<b){const v=(u-a)/(b-a),e=ease(v*4)*ease((1-v)*5+.001),z=v*(b-a)*Tn*2.6;msg='头和胸扎进水里，左右甩';SQ(1,lerp(LO,DIVE,ease(v*4)),s);const sw=sin(z*2*PI);s.ps=62*sw*e;s.ro=30*sw*e;s.hc[0]+=4*cos(z*4*PI)*e;s.hc[1]+=5*sin(z*4*PI)*e;s.th+=2.5*sw*e;s.ll=e;flick(s,t,dt,k0*.45*(1-.3*e));s.ts=66;s.tail+=7*sin(t*38);
  if(per(t,dt,15)){const p=HDw(s,34,8);if(inP(p[0])){burst(p[0],WY()-1,8*k0,sw*46*face+14*face,26,rnd(230,430),1.45);if(Math.random()<.6)sheet(p[0],(sw*50+12)*face,rnd(20,36)*k0,10);mist(p[0],WY()-3,.7)}if(per(t,dt,5))ripple(p[0],rnd(20,34),.8)}}
 else if(u<c){const v=(u-b)/(c-b),e=ease(v*2.4);msg='抬起前身，把水泼到背上';SQ(1,lerp(DIVE,BACK,e),s);s.F=.33;s.wd=.04;s.w=.96+.05*sin(t*30);s.m=1;s.an=48;V.ab=mix(60,118,e);V.af=70;s.ts=mix(66,82,e);s.tail+=mix(0,34,e)+3*sin(t*40);s.ll=cl(1-v*1.6);s.k=.12;
  if(v<.62&&per(t,dt,34)){const p=HDw(s,mix(50,10,v),-14);burst(p[0],p[1],10*k0*(1-v*.8),mix(-6,-62,v)*face,20,rnd(230,390),1.45)}if(v<.5&&per(t,dt,30)){const p=TBw(s,[-40,-52]);burst(p[0],p[1],2.4*k0,18*face,40,250,1.1)}}
 else{const v=(u-c)/(1-c),e=ease(v*3);msg='翅膀和尾巴一起拍水';SQ(1,lerp(BACK,LO,e),s);s.th+=bob*.5;flick(s,t,dt,k0*e*1.12*ease((1-v)*5));s.ts=78;s.tail+=mix(34,0,e)+10*sin(t*40)*e;s.ro=12*sin(t*30)*e;s.ll=.75*e;if(e>.5&&per(t,dt,12)){const p=TBw(s,[-86,-30]);if(inP(p[0]))burst(p[0],WY()-1,4*k0,-34*face,24,330,1.3)}}
 wet=Math.min(1,wet+dt*.42);s.pf=.75+.1*sin(t*33)},()=>{setWing(1)})};
const squat=()=>J(.75,(u,t,s,dt)=>{msg='蓬起羽毛，蹲下去';SQ(ease(u),lerp(UP,LO,ease(u)),s);s.ts=mix(14,40,ease(u));if(t-dt<.5&&t>=.5)for(const x of[-18,6,22])ripple(me.x+x,34,.8)});
const pause=()=>J(1.7,(u,t,s,dt)=>{msg='站起来滴着水，看看四周';const v=1-ease(u*3.2)+ease((u-.86)/.14);SQ(v,lerp(UP,LO,v),s);s.pf=mix(.35,.75,v);const y=sin(PI*cl((u-.25)/.6)*2)*(1-v);s.ps=-64*y;s.ts=mix(22,40,v);if(per(t,dt,16))drip(s,1)});
const rise=()=>J(.5,(u,t,s,dt)=>{msg='洗好了，站起来';const v=1-ease(u);SQ(v,lerp(UP,LO,v),s);s.pf=mix(.3,.75,v);s.ts=mix(16,60,v);if(per(t,dt,20))drip(s,1)});
function drip(s,N=1){for(let i=0;i<N;i++){const p=TBw(s,Math.random()<.45?[-92+rnd(-8,14),-14]:[rnd(-34,30),-22]);drop(p[0],p[1],rnd(-6,6),rnd(0,30),rnd(.7,1.25))}}
const hopOut=()=>{const d=Pd.x+RX()+46<ww-20&&(face>0||Pd.x-RX()-46<20)?1:-1;Pd.busy=0;if(d!==face){seq.unshift(hopOut);return flip(d)}burst(me.x,WY(),16,0,60,260,1.3);ripple(me.x,40);return flutterTo(Pd.x+d*(RX()+40),GY,'跳出水坑')};
// 猛抖：从头往尾巴传过去，水珠甩一圈
const shakeOff=()=>J(1.15,(u,t,s,dt)=>{dry=1;msg='猛抖一下，把水甩掉';const e=ease(u*6)*ease((1-u)*4),g=c=>ease((u-c)*7)*ease((c+.55-u)*7);body(s,{P:mix(-2.5,6,e),x:mix(36,40,e),y:mix(-110,-103,e),R:mix(0,8,e)});s.gl=H-7*e;s.feet=BX.map((b,i)=>[b+(i?4:-4)*e,s.gl,0]);s.pf=1.25*e;s.ro=34*g(0)*sin(t*74);s.ps=26*g(0)*sin(t*74+.6);s.th+=3.4*g(.12)*sin(t*70);s.tail+=13*g(.3)*sin(t*66);s.ts=mix(14,58,e);s.ll=e;s.lift=9*g(.12)*Math.abs(sin(t*35));
 if(e>.5&&per(t,dt,44)){const c=u<.35?HDw(s,rnd(-10,20),rnd(-20,10)):TBw(s,u<.62?[rnd(-40,34),rnd(-90,-34)]:[rnd(-95,-50),rnd(-40,-18)]);burst(c[0],c[1],5,rnd(-90,90),30,rnd(200,330),1.1)}if(e>.6&&per(t,dt,12)){const c=TBw(s,[rnd(-40,30),-60]);mist(c[0],c[1],.7)}wet=Math.max(.72,wet-dt*.3)});
const stay=(d,txt)=>J(d,(u,t,s)=>{msg=txt;body(s,UP)});

const edge=()=>{const d=me.x<Pd.x?1:-1,a=x=>x>26&&x<ww-26,x1=Pd.x-d*(Pd.w*25+10);return a(x1)?[x1,d]:[Pd.x+d*(Pd.w*25+10),-d]};
const come=()=>{const[x1,d]=edge();return[...goSide(inW(x1),d,'走到水坑边上'),()=>Pd.st==1&&Pd.g<.9?({dur:1e9,step(){msg='在水边等着';const s=stand();s.sx=face;s.p=[me.x,GY];body(s,UP);if(Pd.st!=1||Pd.g>.9)this.dur=0;return s}}):null,()=>{if(!Pd.st||Pd.sc!==me.sc)seq=[];return null}]};
const sp=(i,w)=>()=>{const j=sip(i,w);j.sip=1;return j};
return{get wet(){return wet},set wet(v){wet=v},wash:()=>job&&job.wsh,
plan(){SC=me.sc;nR=Math.random()<.5?2:3;rd=0;C.bathAt=clk;wT=rnd(60,120);log('乌鸦去洗澡');cnt('洗澡');const w=()=>{const j=wash();j.wsh=1;return j};
 return[...come(),()=>look2(1.9,'左右看看，有没有危险'),sp(0),sp(1),()=>{Pd.busy=1;dry=0;return wade(Pd.x+4*face,'一步一步蹚进水里')},()=>look2(1.7,'站在水里，再左右看看'),sp(0,1),sp(1,1),squat,...Array.from({length:nR},(_,i)=>i?[pause,w]:[w]).flat(),rise,hopOut,shakeOff,()=>{Pd.busy=0;dry=1;C.big=clk;C.fromBath=clk;const d=me.x>ww/2?-1:1;return Math.random()<.5?(face===d?null:flip(d)):null},
  ()=>{const fl=Math.random()<.5,d=face,r=d>0?ww-me.x:me.x;if(fl&&r>200)return wrapF(fly(inW(me.x+d*rnd(180,Math.max(190,r-60))),GY),'飞走了，一路滴水');const e=r>150?d:-d;if(e!==face){seq.unshift(()=>flutterTo(inW(me.x+e*110),GY,'小飞一段'));return flip(e)}return flutterTo(inW(me.x+e*110),GY,'小飞一段')},()=>{wm='接着走路，边走边滴水';return walk(inW(me.x+face*60))}]},
drink(){SC=me.sc;log('乌鸦来喝水');return[...come(),()=>look2(1.9,'左右看看，有没有危险'),sp(0),sp(1),sp(0)]},
// 被点了：停一下看你，甩你一身水
splash:()=>J(1.7,(u,t,s,dt)=>{msg='停下来看你一眼，甩你一身水';SQ(1,lerp(LO,{P:2,x:40,y:-103,R:0},ease(t/.3)*ease((1.7-t)/.3)),s);const e=ease((t-.6)/.15)*ease((1.35-t)/.2);s.ps=46*ease(t/.25)*ease((1.7-t)/.25);s.ro=30*e*sin(t*74);s.pf=.75+.4*e;s.F=mix(1,.3,e);s.w=.19-.19*cos(t*16*PI);s.wd=.09;s.m=.9;s.an=50;V.ab=80;V.af=110;if(e>.4&&per(t,dt,40)){const p=TBw(s,[rnd(-30,40),rnd(-70,-30)]);burst(p[0],p[1],7,rnd(-60,60),30,rnd(260,430),1.5)}},()=>setWing(1)),
step(d,s){const f=F;use(SC);waterStep(d);use(f);if(dry)wet=Math.max(0,wet-d/wT);if(s&&wet>.35&&dry&&!me.wl&&s.p&&GY-s.p[1]>-3&&Math.random()<d*14*wet){SC=me.sc;drip(s)}},
draw(){if(!WD.length&&!MS.length&&!SH.length&&!spots.length)return'';const f=F;use(SC);const[a,b]=waterDraw(),o=g2(OX,OY,b+a);use(f);return o},reset(){WD=[];MS=[];SH=[];spots=[];wet=0}}})();
const Preen=(()=>{const Q={puff:70,hz:13,str:3,sd:1,flake:100,puf:100,sc:9,neck:64},pick=a=>a[Math.random()*a.length|0];let SC=0;
let FK=[],TB2=[];const tube=(x,y,L)=>TB2.push({x,y,L,a:rnd(150,210),w:rnd(-260,260),vx:rnd(-16,16),vy:-14,l:0,t:0});
const flake=(x,y,N)=>{let c=N*Q.flake/100;c=Math.floor(c)+(Math.random()<c%1);for(let i=0;i<c;i++)if(FK.length<90)FK.push({x:x+rnd(-1.5,1.5),y:y+rnd(-1.5,1.5),vx:rnd(-26,26),vy:rnd(-34,6),r:rnd(.8,1.9),a:rnd(0,360),w:rnd(-300,300),p:rnd(0,6),t:0,l:0})};
function flakeStep(d){for(const f of FK){f.t+=d;if(f.l){f.l+=d/5;continue}f.vy+=(24-f.vy)*2.2*d;f.vx*=1-1.8*d;f.x+=(f.vx+11*sin(f.t*3.1+f.p))*d;f.y+=f.vy*d;f.a+=f.w*d*(.4+.6*Math.abs(cos(f.t*3.1+f.p)));if(f.y>=GY-.6){f.y=GY-.6;f.l=.001}}FK=FK.filter(f=>f.l<1);for(const f of TB2){if(f.l){f.l+=d/7;continue}f.vy+=(90-f.vy)*2*d;f.x+=f.vx*d;f.y+=f.vy*d;f.a+=f.w*d;if(f.y>=GY-1){f.y=GY-1;f.a=0;f.l=.001}}TB2=TB2.filter(f=>f.l<1)}
const flakes=()=>TB2.map(f=>`<g transform="translate(${n(f.x)} ${n(f.y)}) rotate(${n(f.a)})" opacity="${(f.l>.6?(1-f.l)/.4:1).toFixed(2)}"><rect x="${n(-f.L/2)}" y="-.95" width="${n(f.L)}" height="1.9" rx=".7" fill="#E9ECF2" fill-opacity=".8" stroke="#A3ABBD" stroke-width=".3"/></g>`).join('')+FK.map(f=>`<path d="M-1 0Q-.4 -.62 .5 -.42L1 .1Q.2 .6 -.6 .4Z" transform="translate(${n(f.x)} ${n(f.y)}) rotate(${n(f.l?0:f.a)}) scale(${n(f.r)} ${(f.r*(f.l?.5:.95)).toFixed(2)})" fill="#F4F3EE" stroke="#A9AFBC" stroke-width=".22" opacity="${(f.l>.6?(1-f.l)/.4:1).toFixed(2)}"/>`).join('');
// ───── 头转到背后，嘴尖够到 (x,y)：挑脖子最舒服的转角
const rb=(R,y=180)=>{const c=cos(y/DEG);return rot2([64*c,14],R/DEG)};
function back(x,y,o={}){let b=1e9,r=null;for(let R=o.lo??-78;R<=(o.hi??24);R+=2){const v=rb(R),h=[x-v[0],y-v[1]],px=o.px??26,py=o.py??-107,d=Math.hypot(h[0]-16,h[1]+84),c=(h[0]-px)**2+1.3*(h[1]-py)**2+(d>Q.neck?(d-Q.neck)**2*30:0)+(d<24?(24-d)**2*20:0)+(R+(o.R??38))**2*.35;if(c<b){b=c;r=[h[0],h[1],R]}}return r}
// 把“从现在的站姿到够背后”的过程拆开：先转头再低下去
const setH=(s,h,k,o={})=>{const t=cl(k);s.ps=180*ease(t*1.25);const m=ease(t),u=sin(PI*m);s.hc=[mix(36,h[0],m),mix(-110,h[1],m)-7*u];s.R=mix(0,h[2],ease((t-.25)/.75))};
const TO=.55,BK2=.5;// 过去、回来
// 折起的翅膀上第 i 根：根、方向（画在 fold 的坐标里）；转到身体坐标
const DW=Math.atan2(-1,.44),WF=i=>i<6?{b:[-16+i*.8,-37-i*2.6],th:DW-.07+i*.035,L:64-i*5,w:7.5}:{b:[2+(i-6)*.6,-37-(i-6)*5.4],th:DW-.17+(i-6)*.06,L:47+(i-6)*1.2-(i-6)**2*.35,w:9.5};
const wpt=(s,b,th,l,up=0,off=0)=>{const a=th-up/DEG,x=b[0]+sin(a)*l-cos(a)*off-20,y=b[1]+cos(a)*l+sin(a)*off+74,r=(s.lift||0)/DEG;return bodyP(s,[20+x*cos(r)-y*sin(r),-74+x*sin(r)+y*cos(r)])};
const bodyP=(s,p)=>{const A=s.th/DEG,x=p[0]-5,y=p[1]+36;return[5+x*cos(A)-y*sin(A),-36+x*sin(A)+y*cos(A)]};
const tpt=(s,i,l,up=0,off=0)=>{const tr=bodyP(s,[-34,-41]),u=(i-4)/4,a=(155+s.th-s.tt+s.tail+up)/DEG+u*s.ts/DEG/2;return[tr[0]-sin((155+s.th-s.tt+s.tail)/DEG)*u*7+cos(a)*l-sin(a)*off,tr[1]+cos((155+s.th-s.tt+s.tail)/DEG)*u*7+sin(a)*l+cos(a)*off]};
const nib=t=>.5-.5*cos(t*Q.hz*2*PI);
const fl=(s,k=1)=>{s.pf=Q.puff/100*k};
const spring=t=>t<0?1:Math.exp(-t*7)*cos(t*30);
// 起手：把毛蓬开
const fluff=()=>J(.7,(u,t,s)=>{msg='先把羽毛蓬松开';body(s,UP);fl(s,ease(u));s.th+=1.2*sin(t*40)*sin(PI*u);s.ts+=8*sin(PI*u)});
const glance=()=>J(rnd(1.1,1.7),(u,t,s)=>{msg='停一下，看看四周';body(s,UP);fl(s,1);const y=sin(PI*cl((u-.1)/.8)*2);s.ps=y>0?-50*y:-64*y;s.ex=.4});
// 1 胸口：羽毛不动，嘴尖埋进去原地小口啃，抬一下，换个地方
const chest=()=>{const N=Q.str+1,one=Q.sd,D=TO+N*one+BK2,pts=Array.from({length:N},(_,i)=>[47-rnd(0,3),-76+((i*7)%19)]);return J(D,(u,t,s)=>{msg='理胸口：嘴尖埋进毛里，原地小口啃';const at=(p,R)=>{const v=rot2(BK,R/DEG);return{P:-5,x:p[0]-v[0],y:p[1]-v[1],R}};let c;const tt=t-TO,i=Math.max(0,Math.min(N-1,Math.floor(tt/one))),w=cl((tt-i*one)/one),R0=99;
 if(tt<0)c=lerp(UP,at([pts[0][0]+5,pts[0][1]-5],R0),ease(t/TO));else if(tt<N*one){const a=pts[i],b=pts[Math.min(N-1,i+1)],in1=ease(w/.16)*(1-ease((w-.84)/.16)),k=ease((w-.84)/.16);c=at([mix(a[0],b[0],k)+5*(1-in1)+.7*in1*sin(t*Q.hz*3.1),mix(a[1],b[1],k)-5*(1-in1)],R0+3*in1*sin(t*7));s.k=(.03+.13*nib(t))*in1}else c=lerp(at([pts[N-1][0]+5,pts[N-1][1]-5],R0),UP,ease((tt-N*one)/BK2));body(s,c);fl(s,1.15);s.ll=.3;s.ey=.4})};
// 2 翅膀、尾巴，一根分六步：①回头够到根部 ②咬住根部啃几下 ③往外啃到脖子够不着 ④嘴留条缝把羽毛卡住 ⑤抬头，羽毛从缝里滑过去 ⑥滑到尖，弹回去
const HB=(R)=>rot2([-55,12],R/DEG);// 羽毛卡在嘴里的位置（离嘴尖一点）
function hold(x,y,o){let b=1e9,r=null;for(let R=o.lo??-70;R<=(o.hi??12);R+=2){const v=HB(R),h=[x-v[0],y-v[1]],d=Math.hypot(h[0]-16,h[1]+84),c=(h[0]-o.px)**2+(h[1]-o.py)**2+(d>Q.neck?(d-Q.neck)**2*30:0)+(d<24?(24-d)**2*20:0)+(R-o.R)**2*.3;if(c<b){b=c;r=[h[0],h[1],R]}}return r}
// 弯着的羽毛中线：根 A 朝 a0 出去，经过嘴 B（离根 l），剩下的一截顺势拖着
function fcurve(A,a0,L,B,l){const d=[cos(a0),sin(a0)],c=Math.hypot(B[0]-A[0],B[1]-A[1]),C=[A[0]+d[0]*c*.55,A[1]+d[1]*c*.55],o=[];for(let i=0;i<=9;i++){const u=i/9,v=1-u;o.push([v*v*A[0]+2*u*v*C[0]+u*u*B[0],v*v*A[1]+2*u*v*C[1]+u*u*B[1]])}
 const n0=Math.max(0,(1-l)*L);if(n0>1){let a=Math.atan2(B[1]-C[1],B[0]-C[0]),x=B[0],y=B[1],df=((a0-a+3*PI)%(2*PI))-PI;for(let i=1;i<=6;i++){a+=df*.09;x+=cos(a)*n0/6;y+=sin(a)*n0/6;o.push([x,y])}}return o}
const straight=(A,a,L,b=0)=>Array.from({length:12},(_,i)=>{const l=i/11;return[A[0]+cos(a)*L*l-sin(a)*b*l*l*L,A[1]+sin(a)*L*l+cos(a)*b*l*l*L]});
const TS=.86;// 尾巴往这边转过来，看着短一点
const tailPose=(s,e)=>{body(s,{...UP,P:mix(-2.5,3,e)});s.tail+=50*e;s.ts=mix(14,58,e);s.tl=mix(1,TS,e)};
const rootOf=(s,k,i)=>{if(k=='w'){const f=WF(i),A=wpt(s,f.b,f.th,0),Z=wpt(s,f.b,f.th,f.L);return{A,a:Math.atan2(Z[1]-A[1],Z[0]-A[0]),L:f.L,w:f.w}}const L=82*(s.tl||1),A=tpt(s,i,0),Z=tpt(s,i,L);return{A,a:Math.atan2(Z[1]-A[1],Z[0]-A[0]),L,w:12.5}};
const wingP=()=>draws([0,2,4,1,3].sort(()=>Math.random()-.5).slice(0,Math.max(1,Q.str-1)),'w'),tailP=()=>draws([5,3,6].slice(0,Math.max(1,Math.min(3,Q.str-1))),'t');
function draws(L,k){const z=Q.sd,S=[.3,.5*z,.6*z,.18,.85*z,.4],one=S.reduce((a,b)=>a+b,0),N=L.length,D=TO+N*one+BK2,nm=k=='w'?'翅膀':'尾巴',TX=['回头够到根部','咬住根部，小口啃','一点点往外啃','脖子够不着了，嘴留条缝卡住羽毛','抬头，羽毛从嘴缝里滑过去','滑到尖，松开弹回去'];
 const l0=k=='w'?.3:.2,l1=k=='w'?.48:.4,near=k=='w'?{px:24,py:-106,R:-34}:{px:12,py:-104,R:-26},far=k=='w'?{px:30,py:-124,R:-14}:{px:20,py:-128,R:-6};let last=null;
 return J(D,(u,t,s)=>{const e=Math.min(ease(t/TO),ease((D-t)/BK2)),tt=t-TO;if(k=='w'){body(s,{...UP,P:-1.5});s.lift=-6*e;s.ts+=8*e}else tailPose(s,e);fl(s,1);s.nk=1-(k=='t'?.9:.6)*e;
 const i=Math.max(0,Math.min(N-1,Math.floor(tt/one)));let r=Math.max(0,tt-i*one),st=0;while(st<5&&r>=S[st]){r-=S[st];st++}const v=cl(r/S[st]),f=rootOf(s,k,L[i]),on=(l,up=0)=>[f.A[0]+cos(f.a)*f.L*l-sin(f.a)*up,f.A[1]+sin(f.a)*f.L*l+cos(f.a)*up];
 // 滑过去时嘴的终点：在根的斜上方，刚好把羽毛拉直
 const E=k=='w'?[f.A[0]-f.L*.5,f.A[1]-f.L*.78]:[f.A[0]-f.L*.46,f.A[1]-f.L*.82];let B,l=null,o=near,h;s.ey=.5;s.ll=.2;
 const P0=on(l0),P1=on(l1);
 if(st==0){h=hold(P0[0],P0[1]-6*(1-ease(v)),near);s.k=.22*sin(PI*Math.min(1,v*1.1))}
 else if(st==1){h=hold(P0[0],P0[1],near);h[0]+=.8*sin(t*Q.hz*3);s.k=.03+.13*nib(t);l=l0}
 else if(st==2){const g=Math.floor(v*4),w=v*4-g,l2=mix(l0,l1,Math.min(1,(g+ease((w-.45)/.4))/4));B=on(l2);h=hold(B[0],B[1],near);s.k=.03+.13*nib(t);l=l2}
 else if(st==3){h=hold(P1[0],P1[1],near);s.k=mix(.12,.055,ease(v*2));l=l1}
 else if(st==4){const m=Math.pow(ease(v),.95);B=[mix(P1[0],E[0],m),mix(P1[1],E[1],m)-6*sin(PI*m)];l=Math.max(mix(l1,1,Math.pow(v,1.15)),Math.hypot(B[0]-f.A[0],B[1]-f.A[1])/f.L*1.015);const a=hold(P1[0],P1[1],near),b=hold(E[0],E[1],far),R=mix(a[2],b[2],m),hv=HB(R);h=[B[0]-hv[0],B[1]-hv[1],R];s.k=.055+.012*sin(t*60)}
 else{const b=hold(E[0],E[1],far),n1=rootOf(s,k,L[Math.min(N-1,i+1)]),c=i<N-1?hold(n1.A[0]+cos(n1.a)*n1.L*l0,n1.A[1]+sin(n1.a)*n1.L*l0-6,near):b,m=ease((v-.35)/.65);h=b.map((x,q0)=>mix(x,c[q0],m));h[1]-=3*sin(PI*cl(v*2.5));s.k=.1*(1-v)}
 msg=tt<0?'回头':t>D-BK2?'转回来':`理${nm} ${'①②③④⑤⑥'[st]} ${TX[st]}`;
 setH(s,h,e);
 if(tt>0&&t<D-BK2){if(st<5&&l!=null){const v0=HB(s.R),bk=[s.hc[0]+v0[0],s.hc[1]+v0[1]];s.fc={k,w:f.w,pts:st==4?fcurve(f.A,f.a,f.L,B,Math.min(1,l)):straight(f.A,f.a,f.L)};last=null}else if(st==5){const g=Math.exp(-r*6.5)*cos(r*27),a=f.a+(k=='w'?.42:.62)*g;s.fc={k,w:f.w,pts:straight(f.A,a,f.L,.1*g)};if(k=='t')s.tail+=5*g}}})}
// 5 挠头
const scratch=()=>{const D=.45+1.9+.45;return J(D,(u,t,s)=>{msg='单脚站着，用爪子挠头';const e=Math.min(ease(t/.45),ease((D-t)/.45)),a=ease((t-.4)/.1)*ease((D-.4-t)/.1),c=sin(t*Q.sc*2*PI);body(s,lerp(UP,{P:2,x:47,y:-86,R:22},e));fl(s,.9);s.ro=-14*e;s.ps=22*e;s.hc[0]+=.9*c*a;s.hc[1]-=1.1*c*a;s.ll=.85*e;s.tail+=4*e;s.gl=H-3*e;
 const hd=s.hc,ft=[hd[0]-19+3.5*c*a,hd[1]+13+6*c*a],p=t/.45;s.feet=[[BX[0]+2*e,s.gl,0],[mix(BX[1],ft[0],e)+10*sin(PI*e),mix(s.gl,ft[1]+2,e),mix(0,-62+12*c*a,e)]];s.toe=[[0,0],[.25*e,.35*e]];s.leg2=e>.03;s.legk=ease(e*3)})};
// 羽管。第一次：夹住中间往外一拉，远处半截壳像套子一样顺着滑出去，滑过的地方跟着蓬开；后两次：根部一点点咬松，掉一块蓬开一块
const pinRoot=(s,k)=>{const G=PIN.geo[k];if(k=='w'){const A=wpt(s,G.b,G.th,0),Z=wpt(s,G.b,G.th,G.L);return{A,a:Math.atan2(Z[1]-A[1],Z[0]-A[0]),L:G.L}}const L=G.L*(s.tl||1),A=tpt(s,G.i,0),Z=tpt(s,G.i,L);return{A,a:Math.atan2(Z[1]-A[1],Z[0]-A[0]),L}};
function pinStep(d){for(const k of['w','t']){const P=PIN[k],e=P.p>=1?0:PIN.e(P.hold??P.p),o=P.ed;P.ed=e>P.ed?e:P.ed+(e-P.ed)*(1-Math.exp(-d*16));P.pv+=(o-P.ed)*26*Q.puf/100;P.pv+=(-P.pop*520-P.pv*13)*d;P.pop=Math.max(-.25,Math.min(.55,P.pop+P.pv*d))}}
function pinA(k){const P=PIN[k];if(P.p>=1)Object.assign(P,{p:0,lo:0,wb:0,ed:1,pop:0,pv:0});const q0=P.p,first=q0<.45,ST=first?[.35,.55,1,.55]:[.35,2.9,.6],one=ST.reduce((a,b)=>a+b,0),D=TO+one+BK2,near=k=='w'?{px:24,py:-106,R:-34}:{px:12,py:-104,R:-26},far=k=='w'?{px:30,py:-124,R:-14}:{px:20,py:-128,R:-6},q1=first?.5:q0<.7?.78:1,NB=9,e0=.46;let c0=-1,drp=0;
 return J(D,(u,t,s)=>{const e=Math.min(ease(t/TO),ease((D-t)/BK2)),tt=t-TO;if(k=='w'){body(s,{...UP,P:-1});s.lift=-3*e}else tailPose(s,e);fl(s,1);s.nk=1-(k=='t'?.9:.6)*e;let r=Math.max(0,tt),st=0;while(st<ST.length-1&&r>=ST[st]){r-=ST[st];st++}const v=cl(r/ST[st]),f=pinRoot(s,k),on=l=>[f.A[0]+cos(f.a)*f.L*l,f.A[1]+sin(f.a)*f.L*l];let B;s.ey=.6;s.ll=.2;
 if(first){const P1=on(e0),E=k=='w'?[f.A[0]-f.L*.74,f.A[1]-f.L*.52]:[f.A[0]-f.L*.46,f.A[1]-f.L*.82];msg=tt<0?'发现一根羽管：整根细得像筷子':['① 够到羽管中间','② 夹住，轻轻晃两下','③ 往外一拉，远处那截壳滑出去，羽毛跟着蓬开','④ 甩掉空壳'][st];let h;
  if(st<2){B=P1;h=hold(B[0],B[1],near);if(st==1)h[0]+=1.4*sin(v*PI*5);P.wb=st==1?1.8*sin(v*PI*5):0;P.p=0;P.slv=null}
  else if(st==2){const m=Math.pow(ease(v),1.05),l=Math.max(mix(e0,1.02,Math.pow(v,1.2)),0);B=[mix(P1[0],E[0],m),mix(P1[1],E[1],m)-6*sin(PI*m)];const lc=Math.max(Math.min(1,l),Math.hypot(B[0]-f.A[0],B[1]-f.A[1])/f.L*1.015),a=hold(P1[0],P1[1],near),b=hold(E[0],E[1],far),R=mix(a[2],b[2],m),hv=HB(R);h=[B[0]-hv[0],B[1]-hv[1],R];P.hold=.5;P.ed=Math.min(P.ed,e0);P.slv=l;P.p=.5*v;P.wb=0;s.grab=l;
   // 羽毛按嘴的真实位置弯
   s.k0=[lc]}
  else{const b=hold(E[0],E[1],far);h=b;h[1]-=4*ease(v*3);P.slv=null;P.hold=null;P.p=.5;B=E}
  s.k=st==0?.2*sin(PI*v):st==3&&v>.5?.22*sin(PI*cl((v-.5)/.4)):.05;setH(s,h,e);const v0=HB(s.R),bk=[s.hc[0]+v0[0],s.hc[1]+v0[1]];
  if(st==2&&tt>0){const C=fcurve(f.A,f.a,f.L,bk,Math.min(1,s.k0[0]));s.pfc={k,pts:C};const m=C.length;P.ta=Math.atan2(C[m-1][1]-C[m-2][1],C[m-1][0]-C[m-2][0])}
  if(st==3&&t<D-BK2+.05){const g=Math.exp(-r*6.5)*cos(r*27);s.pfc={k,pts:straight(f.A,f.a+(k=='w'?.42:.62)*g,f.L,.1*g)};if(k=='t')s.tail+=4*g;const SLL=PIN.SL*f.L;if(!drp){const a=(P.ta??PI)+.35*ease(v*3)*(k=='t'?-1:-1)+.5*sin(v*38)*ease(v*4);s.tube={x:bk[0]+cos(a)*SLL*.44,y:bk[1]+sin(a)*SLL*.44,a,L:SLL}}if(!drp&&v>.55){drp=1;s.tube=null;const w=L2W(s,bk);tube(w[0],w[1],SLL*S);flake(w[0],w[1],4)}}
 }else{const lo0=k=='w'?.1:.2,ed=P.ed,x=Math.max(lo0,ed-.05-.07*(.5+.5*sin((st==1?v:0)*PI*5))),A=on(x),n1=st==1?Math.floor(v*NB):-1,w=v*NB-n1;P.hold=null;P.slv=null;
  msg=tt<0?'发现没掐完的羽管':['① 够到根部那截壳','② 一口一口咬松，掉一块，蓬开一块','③ '][st];if(st==2)msg=q1>=1?'③ 最后一圈脱落，整根都蓬开了':'③ 又掉了一块，剩下的下次再咬';
  let h=hold(A[0],A[1],near);if(st==1){h[0]+=1.2*sin(w*PI*2);h[1]-=sin(PI*w)}s.k=st==0?.2*sin(PI*v):st==1?.03+.15*Math.max(0,sin(w*PI*2)):.12*(1-v);setH(s,h,e);
  if(st==1){P.lo=Math.min(1,((n1%3)+ease(w*2))/3);P.wb=2.4*P.lo*sin(t*34)*(w<.5?1:.2);const gone=Math.floor(n1/3)+(n1%3==2&&w>.6?1:0);P.p=mix(q0,q1,gone*.27);if(n1!==c0&&w>.6){c0=n1;const z=L2W(s,A);flake(z[0],z[1],n1%3==2?6:1.5)}}
  else if(st==2){P.lo=1-ease(v*4);P.wb=0;P.p=v>.12?(q1>=1?.985:q1):P.p;if(!drp&&v>.12){drp=1;const z=L2W(s,A);flake(z[0],z[1],5);tube(z[0],z[1],3)}}}
 },()=>{P.p=q1;P.lo=0;P.wb=0;P.hold=null;P.slv=null})}
// 收尾猛抖
const rouse=()=>J(1.05,(u,t,s,dt)=>{msg='猛抖一下，把毛理顺';const e=ease(u*6)*ease((1-u)*4),g=c=>ease((u-c)*7)*ease((c+.55-u)*7);body(s,{P:mix(-2.5,5,e),x:mix(36,40,e),y:mix(-110,-104,e),R:mix(0,8,e)});s.gl=H-6*e;s.feet=BX.map((b,i)=>[b+(i?4:-4)*e,s.gl,0]);s.pf=mix(Q.puff/100,1.35,e)*ease((1-u)*5);s.ro=32*g(0)*sin(t*74);s.th+=3.2*g(.12)*sin(t*70);s.tail+=12*g(.3)*sin(t*66);s.ts=mix(14,56,e);s.ll=e;s.lift=8*g(.12)*Math.abs(sin(t*35))});

const ACT={chest,wing:wingP,tail:tailP,scratch,pw:()=>pinA('w'),pt:()=>pinA('t')},rdy=k=>PIN[k].p<1&&(PIN[k].gl??1)>=1;
return{rdy,fluff,plan(){SC=me.sc;FK=[];TB2=[];log(rdy('w')||rdy('t')?'乌鸦理毛，掐羽管':'乌鸦理毛');cnt('理毛');const L=['chest','wing','tail','scratch'].sort(()=>Math.random()-.5).slice(0,3);if(rdy('w'))L.splice(L.indexOf('wing')+1||1,0,'pw');if(rdy('t'))L.push('pt');const o=[fluff];L.forEach((a,i)=>{if(i)o.push(glance);o.push(()=>{const j=ACT[a]();if(a[0]=='p')j.beak=1;return j})});o.push(rouse,()=>{C.big=clk;C.preen=clk;return null});return o},
fix(){for(const k of['w','t']){const p=PIN[k];p.slv=p.hold=null;p.lo=p.wb=0;if(p.p<1){p.p=p.p>=.78?.78:p.p>=.5?.5:0;p.ed=PIN.e(p.p)}}},
step(d){const f=F;use(SC);flakeStep(d);pinStep(d);use(f)},draw(){if(!FK.length&&!TB2.length)return'';const s=scr[SC];return s?g2(s.x0,s.y0,flakes()):''}}})();
let HC=null;const GEO=s=>{HC=HC||make(document.createElementNS('http://www.w3.org/2000/svg','g'));draw(HC,s)};
const Fe=(()=>{const wrapF=(j,txt,on)=>{const st=j.step;j.step=(t,d)=>{const s=st.call(j,t,d);msg=txt;on&&on(t/j.dur,s,t);return s};return j};const Q={fA:46,fB:110,ang:16,sp:1.5,cone:20,up:85,arc:15,slip:8,lie:40,neck:64,joy:100,Tm:15,sT:30},GAP=2400,GROW=3000,FS={w:{st:0,t:0},t:{st:0,t:0}};
let FE=[],HF=null,uid=0;const DEGR=PI/180,CG=.36;
const LEN=k=>(k=='w'?84:78)*S,WID=k=>(k=='w'?12.5:15)*S,ARC=k=>Q.arc*(k=='w'?1:.45)*DEGR/8;
const angD=(a,b)=>{let d=(a-b)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;return d};
const curve=(x,y,a,L,b,k0=.5)=>Array.from({length:35},(_,i)=>{const t=i/34-k0,s=t*L,o=b*L*(4*(t+k0-.5)**2-4*(k0-.5)**2);return[x+cos(a)*s-sin(a)*o,y+sin(a)*s+cos(a)*o]});
// wash 往下的风，vx 带走的速度；a 根→尖的方向
function shed(k,root,a,vx,wash){const L=LEN(k),f={sc:F,id:++uid,k,x:root[0]+cos(a)*L*CG,y:root[1]+sin(a)*L*CG,a,a0:a,t:0,h:0,vx,wash,ph:rnd(-.5,.5),s:Math.random()<.5?1:-1,dir:cos(a)>=0?1:-1,om:2*PI/rnd(1.25,1.5),H:(k=='w'?Q.up:Q.up*.68)*rnd(.85,1.15),up:0,sp:0,psi:rnd(-.4,.4),st:0,l:0,b:0,r:1,xs:0};f.x0=f.x;FE.push(f);return f}
function featherStep(d){for(const f of FE){use(f.sc);f.t+=d;const L=LEN(f.k),fl=f.dir>0?0:PI,b0=ARC(f.k);
 if(f.st==9){const k=1-Math.exp(-d*22),x0=f.hx,y0=f.hy;f.hx+=(f.mx-f.hx)*k;f.hy+=(Math.min(f.my,GY-4)-f.hy)*k;const vx=(f.hx-x0)/d,vy=(f.hy-y0)/d;
  // 捏着羽根，羽片被风往后带，停下来慢慢垂下去
  const w=[-vx*.0022,1-Math.max(-.7,Math.min(1.6,vy*.0016))],ta=Math.atan2(w[1],w[0])+.09*sin(f.t*2.1);f.av+=(angD(ta,f.a)*52-f.av*6.2)*d;f.a+=f.av*d;f.b+=(Math.max(-.2,Math.min(.2,-f.av*.022))-f.dir*b0*.6-f.b)*Math.min(1,d*9);f.r+=((f.r>=0?1:-1)*(.8+.15*sin(f.t*1.7))-f.r)*Math.min(1,d*6);f.x=f.hx+cos(f.a)*L*CG;f.y=f.hy+sin(f.a)*L*CG;f.vh=vx;continue}
 if(f.st==5){f.l+=d/Q.lie;continue}
 if(f.st==0){f.wash*=Math.exp(-d/.22);f.vx*=Math.exp(-d/.14);f.x0+=f.vx*d;
  // 先荡：绕弧心来回摆，中间快两头慢；落够高度，羽根沉下去竖起来，边转边落
  const g=ease((f.h/f.H-.55)/.6),on=cl(f.t*2.2)*(1-g);f.ph+=f.om*d;const th=Q.ang*DEGR*sin(f.ph)*on,R0=62;f.up=g;
  const vA=Q.fA*(.55+.9*cos(f.ph)**2*on+.45*(1-on)),v=mix(vA,Q.fB,g)*cl(.35+f.t*1.8)+f.wash;f.h+=v*d;const yb=(f.yb??(f.yb=f.y))+v*d;f.yb=yb;
  f.x=f.x0+R0*sin(th)*f.s;f.y=yb-R0*(1-cos(th));
  f.sp+=(g*Q.sp*2*PI-f.sp)*Math.min(1,d*3);f.psi+=f.sp*f.s*d;
  const A=fl-th*f.s-.10*f.dir*(1-g)*on,V=-PI/2+Q.cone*DEGR*sin(f.psi)*ease(f.sp/(2*PI*Q.sp)*1.2)+.12*f.dir*(1-ease(g*1.3-.3));// A 近水平、羽根略低；V 尖朝上
  const T1=A+angD(V,A)*g;f.a+=angD(T1,f.a)*Math.min(1,d*(3.5+8*cl(f.t*1.5)));
  f.r=mix(.82+.12*cos(f.ph*.7),cos(f.psi),g);f.b=-f.dir*b0*mix(1,cos(f.psi),g);
  const rt=[f.x-cos(f.a)*L*CG,f.y-sin(f.a)*L*CG],tp=[f.x+cos(f.a)*L*(1-CG),f.y+sin(f.a)*L*(1-CG)],low=Math.max(rt[1],tp[1],f.y+Math.abs(cos(f.a))*L*b0*.7);
  if(low>=GY-.9){f.y-=low-(GY-.9);f.st=Math.abs(sin(f.a))>.62?2:1;f.q=0;f.xv=(f.st==1?R0*f.om*Q.ang*DEGR*cos(f.ph)*f.s*on:rnd(-1,1)*20);f.xg=0;f.sg=Math.sign(f.xv)||1;f.aL=f.a;f.P=rt;f.fall=f.st==2?(cos(f.a)>=0?1:-1):0;f.q=0}
 }else if(f.st==1){// 平着落：贴地滑一小段就停，只微微晃一下
  f.q+=d;const D=Q.slip,go=D*(1-Math.exp(-f.q*7));f.x+=(go-f.xg)*f.sg;f.xg=go;const e=ease(f.q/.28);f.a=fl+angD(f.aL,fl)*(1-e)+.028*sin(f.q*13)*Math.exp(-f.q*7)*f.sg;f.r=mix(f.r,.36*(f.r>=0?1:-1),Math.min(1,d*7));f.b=-f.dir*b0*mix(1,.55,e);{const ty=GY-1-Math.abs(sin(f.a))*L*.3;f.y+=(ty-f.y)*Math.min(1,d*13)}if(f.q>1){f.st=5;f.a=fl;f.y=GY-1}
 }else if(f.st==2){// 竖着落：羽根点地，软软倒下
  f.q+=d;const k=cl((f.q-.05)/.62),e=k*k*(1.75-.75*k),end=f.fall>0?0:-PI,a=f.aL+(end-(f.aL>0?f.aL-2*PI:f.aL))*e;f.a=a;f.dir=f.fall;const go=Q.slip*.6*ease((f.q-.45)/.35);const px=f.P[0]-go*f.fall*.5;f.x=px+cos(a)*L*CG;f.y=GY-1+sin(a)*L*CG;f.b=-f.fall*b0*.55*e-f.fall*.05*sin(PI*k);f.r=mix(f.r,.36*(f.r>=0?1:-1),Math.min(1,d*6));if(f.q>1){f.st=5;f.a=end;f.y=GY-1}
 }else if(f.st==3){// 从身上滑脱：尖已经在地上，羽根落下来躺平
  f.q+=d;const k=cl(f.q/.3),e=k*k,a=f.aL+angD(fl,f.aL)*e;f.a=a;const T0=[f.P[0]+f.vx*.12*(1-Math.exp(-f.q*8)),GY-1];f.x=T0[0]-cos(a)*L*(1-CG);f.y=T0[1]-sin(a)*L*(1-CG);f.b=-f.dir*b0*mix(1.5,.55,e);f.r=mix(f.r,.36,Math.min(1,d*8));if(f.q>.7){f.st=5;f.a=fl;f.y=GY-1}}
 if(f.st==4){f.st=5}}
 FE=FE.filter(f=>f.l<1)}
function feathers(){return FE.map(f=>`<g transform="translate(${scr[f.sc].x0} ${scr[f.sc].y0})" opacity="${(f.l>.75?(1-f.l)/.25:1).toFixed(2)}">${plume(curve(f.x,f.y-(f.st==5?.4:0),f.a+(f.rk||0)*.05*sin(f.t*22),LEN(f.k),f.b,CG),WID(f.k),Math.sign(f.r||1)*Math.max(.22,Math.abs(f.r)),f.k)}</g>`).join('')}
// ───── 松了还挂在身上的羽毛：大松拖地，小松只露出一截
let LS=null;const bodyP=(s,p)=>{const A=s.th/DEG,x=p[0]-5,y=p[1]+36;return[5+x*cos(A)-y*sin(A),-36+x*sin(A)+y*cos(A)]};
function looseStep(s,d){const l=LS;if(!l)return;l.sl=Math.min(l.big?1:.42,l.sl+d/(l.fast||Q.sT));if(!l.big||l.sl>=1)l.t+=d;const L=LEN(l.k)/S;let r0,a0;
 if(l.k=='w'){const u=[sin(PIN.geo.w.th),cos(PIN.geo.w.th)],b=[11,-58],p=bodyP(s,[b[0]+u[0]*30*l.sl,b[1]+u[1]*30*l.sl]),z=bodyP(s,[b[0]+u[0]*60,b[1]+u[1]*60]);r0=p;a0=Math.atan2(z[1]-p[1],z[0]-p[0])}
 else{const tr=bodyP(s,[-34,-41]),ta=(155+s.th-s.tt+s.tail)/DEG,u=(slot.t-4)/4,a=ta+u*s.ts/DEG/2;r0=[tr[0]-sin(ta)*u*7+cos(a)*26*l.sl,tr[1]+cos(ta)*u*7+sin(a)*26*l.sl];a0=a}
 let be=PI-(a0<0?a0+2*PI:a0);const mx=Math.asin(Math.max(-.2,Math.min(.97,(s.gl-1.2-r0[1])/L))),want=l.big?mix(be+.02,mx,ease((l.sl-.35)/.65)):be+.05*l.sl;l.be=l.be==null?be:l.be+(want-l.be)*Math.min(1,d*7);l.wv=(l.wv||0)+(-(l.jx||0)*160-(l.wv||0)*10)*d+(l.kick||0);l.kick=0;l.jx=(l.jx||0)+l.wv*d;let B=l.be+l.jx+(l.big?.02*sin(T/33)*cl((s.mv||0)):0);if(l.big)B=Math.min(B,mx);l.drag=l.big&&B>mx-.03;
 const a=PI-B;l.root=r0;l.a=a;s.lo={k:l.k,C:curve(r0[0],r0[1],a,L,ARC(l.k)*(l.drag?1.5:1),0),w:WID(l.k)/S,r:l.k=='w'?.72:.9}}
function release(s,how){const l=LS;if(!l||!l.root)return null;const r=L2W(s,l.root),c=[cos(l.a),sin(l.a)],t=L2W(s,[l.root[0]+c[0]*50,l.root[1]+c[1]*50]),a=Math.atan2(t[1]-r[1],t[0]-r[0]);LS=null;const f=shed(l.k,r,a,how=='slip'?face*36:how=='fly'?face*70:face*10,how=='fly'?55:how=='mid'?25:18);
 if(how=='slip'){f.st=3;f.q=0;f.aL=a;f.r=.8;f.P=[r[0]+cos(a)*LEN(l.k),GY-1]}if(how=='shake')f.ph=0;CUR=f;return f}
function loosen(k,big,fast){slot.k=k;if(k=='w'){slot.w=(slot.w+1)%10;DROP.w=[slot.w];DROP.gw=1}else{slot.t=[3,5,2,6][(slot.tn=(slot.tn??-1)+1)%4];DROP.t=[slot.t];DROP.gt=1}LS={k,big,t:0,T:rnd(3,Q.Tm),sl:0,be:null,fast}}
// 叼在嘴里：角度有惯性，头一甩羽毛就跟着扇
function holdStep(s,d){if(!HF)return;const h=HF,R=(s.R||0),y=(s.ps||0)*DEGR,c=cos(y),tgt=(R*.55+(h.o>0?-44:224))*DEGR,hx=s.hc[0]+rot2([54*c,11],R/DEG)[0],hy=s.hc[1]+rot2([54*c,11],R/DEG)[1];h.t+=d;
 const ax=h.px==null?0:(hx-h.px)/Math.max(.004,d),ay=h.py==null?0:(hy-h.py)/Math.max(.004,d);h.px=hx;h.py=hy;const dv=[(ax-(h.vx||0)),(ay-(h.vy||0))];h.vx=ax;h.vy=ay;
 const nx=-sin(h.a),ny=cos(h.a);h.av+=-(dv[0]*nx+dv[1]*ny)*.006;h.av+=(angD(tgt,h.a)*150-h.av*11)*d;h.av=Math.max(-14,Math.min(14,h.av));h.a+=h.av*d;h.b+=((-h.av*.018)-h.b)*Math.min(1,d*18);h.roll+=(.88-h.roll)*Math.min(1,d*8);
 h.x=hx;h.y=hy;const g=h.g;s.hfp={C:curve(hx,hy,h.a,LEN(h.k)/S,Math.max(-.16,Math.min(.16,h.b))*1,g),w:WID(h.k)/S,r:h.roll*(1-.45*Math.abs(sin(y)))-.2*Math.min(1,Math.abs(h.av)/9),k:h.k}}
const stay=(d,m,o={})=>J(d,(u,t,s)=>{msg=m;body(s,UP);if(o.y)s.ps=o.y*sin(PI*cl((u-.15)/.7));if(o.bl)s.bl=u>.5&&u<.62?1:0});
let CUR=null,slot={w:-1,t:3},cyc=0;const NAME=k=>k=='w'?'飞羽':'尾羽';
// 溜达：能随时慢慢停下，走到边上自己掉头
const strl=(txt,until)=>{let x=me.x,v=0,ph=0,stop=0,rel=0;const j={dur:1e9,step(t,d){const s=stand();s.sx=face;const edge=face>0?ww-64-x:x-64;if(edge<14||until&&until(t))stop=1;v+=((stop?0:90)-v)*Math.min(1,d*(stop?7:4));if(stop&&v<3)v=0;x+=face*S*v*d;ph+=v*d/(44/.6);const m=cl(v/90);me.x=x;body(s,UP);s.p=[x,GY];s.gl=H+2.2*m*cos(ph*4*PI+.6);s.th+=1.6*m*sin(ph*2*PI);s.tail+=2.5*m*sin(ph*4*PI);s.ey=.6;s.mv=m;s.feet=[0,1].map(i=>{const f=wfoot(ph+i*.5);return[mix(BX[i],f[0]+(i?8:-1),m),s.gl+f[1]*m,f[2]*m]});msg=typeof txt=='function'?txt():txt;if(stop&&v==0){j.dur=0;if(!until||!until(t+.01))if(edge<14)seq.unshift(()=>flip(-face),()=>strl(txt,until))}return s}};return j};
// 走着掉：松了 → 拖着走 → 掉 → 又走两步 → 停
const dragWalk=()=>{let rel=null,t1=0;return strl(()=>LS?(LS.sl<1?`一根${NAME(slot.k)}松了，边走边慢慢滑出来 ${Math.round(LS.sl*100)}%`:`拖着走，再过 ${Math.max(0,LS.T-LS.t).toFixed(0)} 秒掉`):'滑出来掉在地上，它又走了一两步',t=>{if(LS)return false;t1=t1||t;return t-t1>.75})};
const notice=()=>J(1.15,(u,t,s)=>{msg='咦？回头看';const e=ease(t/.38)*ease((1.15-t)/.3);body(s,{...UP,x:mix(36,24,e),y:-110-2*e});s.ps=170*ease(t/.42)*(1-ease((t-.85)/.3));s.R=8*e;s.ex=.6;s.ey=.5*e;s.ro=8*e});
const flipTo=d=>d!==face?flip(d):null;
// 站的位置：让嘴尖正好够到羽毛靠根的那一段
const gx=()=>{const f=CUR,cx=f.x+cos(f.a)*LEN(f.k)*(.5-CG),side=me.x<cx?1:-1,o=cos(f.a)*side>0?1:-1,g=o>0?.2:.8;return{f,side,o,g,x:cx+cos(f.a)*LEN(f.k)*((o>0?.2:.8)-.5)}};
const goF=()=>{if(!CUR||CUR.st!=5)return null;const a=gx(),x=a.x-a.side*(61-6.5)*S;const d=x>=me.x?1:-1;if(Math.abs(x-me.x)<3)return null;if(d!==face){seq.unshift(goF);return flip(d)}wm='走过去看看';return walk(x)};
const faceF=()=>CUR?flipTo(CUR.x>me.x?1:-1):null;
const tilt=()=>J(1.7,(u,t,s)=>{msg='歪着头打量';const e=ease(u*6)*ease((1-u)*6),y=u<.5?ease(u*7):1-2*ease((u-.5)*7);body(s,lerp(UP,{P:9,x:46,y:-94,R:20},e));s.ro=30*y*e;s.ps=(24+10*y)*e;s.ex=.6;s.ey=.7*e;if(u>.44&&u<.5)s.bl=1});
const poke=()=>{let h=0;return J(.75,(u,t,s)=>{msg='先啄一下试试';const A=reach(61,H-3,0,70),B={P:9,x:46,y:-94,R:20},v=t<.18?ease(t/.18):t<.26?1:1-ease((t-.26)/.4);body(s,lerp(lerp(UP,B,ease(t*5)*ease((.75-t)*4)),A,v));s.ey=.8;if(!h&&t>.18&&CUR){h=1;CUR.rk=2.2;CUR.x+=face*1.6;CUR.t=0}})};
const pickUp=()=>{let g=0;return J(1.05,(u,t,s)=>{msg='叼起来';const A=reach(61,H-3,0,66),up={P:-5,x:35,y:-111,R:-8};if(t<.34)body(s,lerp(UP,A,ease(t/.34)));else if(t<.5)body(s,A);else body(s,lerp(A,up,ease((t-.5)/.45)));s.k=t<.42?.2*sin(PI*cl(t/.42)):.05;s.ey=.7;if(!g&&t>.42&&CUR){g=1;const a=gx(),f=CUR;FE=FE.filter(q0=>q0!==f);HF={k:f.k,o:a.o,g:a.g>.5?.8:.2,a:a.o>0?0:PI,av:0,b:0,roll:.34,t:0};CUR=null;HF.a=face>0?f.a:PI-f.a;HF.a=Math.atan2(sin(HF.a),cos(HF.a))}})};
const letGo=()=>{let g=0;return J(.95,(u,t,s)=>{msg='张嘴，丢掉';const k=ease(t/.25)*ease((.95-t)/.3);body(s,lerp(UP,{P:3,x:42,y:-103,R:12},k));s.k=t>.2?.3*sin(PI*cl((t-.2)/.4)):.05;s.ey=.8;if(!g&&t>.27&&HF){g=1;const h=HF,p=[h.x,h.y],c=[p[0]+cos(h.a)*LEN(h.k)/S*(.5-h.g),p[1]+sin(h.a)*LEN(h.k)/S*(.5-h.g)],w=L2W(s,c),a=s.sx>0?h.a:PI-h.a,f=shed(h.k,[w[0]-cos(a)*LEN(h.k)*.5,w[1]-sin(a)*LEN(h.k)*.5],a,face*12,6);f.ph=0;HF=null}})};
const glance2=()=>J(1.2,(u,t,s)=>{msg='看了一眼，没兴趣了';const e=ease(u*4)*ease((1-u)*4);body(s,lerp(UP,{P:4,x:43,y:-101,R:18},e));s.ro=-14*e;s.ey=.7*e});
const waitDown=()=>({dur:1e9,step(t,d){const s=stand(),f=CUR;s.sx=face;s.p=[me.x,me.y];body(s,UP);msg='等它落稳';if(!f||f.st==5)this.dur=0;return s}});
const two=()=>{wm='叼着走两步';const room=face>0?ww-46-me.x:me.x-46;if(room<34){seq.unshift(two);return flip(-face)}return walk(me.x+face*Math.min(38,room))};
const PLAY=()=>[notice,faceF,waitDown,goF,faceF,tilt,poke,pickUp,two,letGo,glance2];
// 起飞甩脱 / 飞到一半掉：不回头，照常飞、照常落
const flyOff=k=>()=>{let dn=0;const right=me.x<ww/2,x1=right?ww-80:80;face=right?1:-1;return wrapF(fly(x1,GY,'stand'),'',(u,s,t)=>{msg=dn?'羽毛自己落，它照常飞，不回头':LS?'小松的那根露着一小截，起飞':'起飞';if(!dn&&s.off&&LS&&u>.23){dn=1;release(s,'fly')}})};
const midFly=k=>()=>{let dn=0;const right=me.x<ww/2,x1=right?ww-80:80;face=right?1:-1;loosen(k,0);LS=null;const g=k=='w'?slot.w:slot.t;if(k=='w'){DROP.w=[];DROP.gw=0;DROP.rw=g}else{DROP.t=[];DROP.gt=0;DROP.rt=g}return wrapF(fly(x1,GY,'stand'),'',(u,s,t)=>{msg=dn?`飞到一半掉了一根${NAME(k)}，它不回头`:'起飞';if(!dn&&s.off&&u>.42){dn=1;GEO(s);const G=k=='w'?DROP.geoW:DROP.geoT,a=L2W(s,G?.[0]||[-10,-60]),b=L2W(s,G?.[1]||[-70,-40]);if(k=='w'){DROP.w=[g];DROP.gw=1;DROP.rw=-1}else{DROP.t=[g];DROP.gt=1;DROP.rt=-1}CUR=shed(k,a,Math.atan2(b[1]-a[1],b[0]-a[0]),face*70,30)}})};
const rouse=()=>{let dn=0;return J(1.1,(u,t,s)=>{msg=dn?'抖掉了':'猛抖一下';const e=ease(u*6)*ease((1-u)*4),g=c=>ease((u-c)*7)*ease((c+.55-u)*7);body(s,{P:mix(-2.5,5,e),x:mix(36,40,e),y:mix(-110,-104,e),R:8*e});s.gl=H-6*e;s.feet=BX.map((b,i)=>[b+(i?4:-4)*e,s.gl,0]);s.pf=1.2*e;s.ro=32*g(0)*sin(t*74);s.th+=3.2*g(.12)*sin(t*70);s.tail+=12*g(.3)*sin(t*66);s.ts=mix(14,56,e);s.ll=e;s.lift=8*g(.12)*Math.abs(sin(t*35));if(LS){LS.kick=sin(t*70)*.5;if(!dn&&u>.42){dn=1;release(s,'shake')}}})};
const settle=()=>({dur:1e9,step(t,d){const s=stand();s.sx=face;s.p=[me.x,me.y];body(s,UP);msg='落地了，没理它';if(t>.8&&FE.every(f=>f.st==5))this.dur=0;return s}});

const mark=k=>()=>{FS[k]={st:1,t:0};C.big=clk;return null};
const show=(k,st)=>{const P=PIN[k];if(st==1){P.p=1;P.gl=1;if(k=='w'){DROP.w=[Math.max(0,slot.w)];DROP.gw=1}else{DROP.t=[slot.t];DROP.gt=1}}else{if(k=='w'){DROP.w=[];DROP.gw=0}else{DROP.t=[];DROP.gt=0;PIN.geo.t.i=slot.t}}};
const drop=cawIt=>{if(HF){const h=HF,w=L2W(snap,[h.x,h.y]),a=snap.sx>0?h.a:PI-h.a;HF=null;const f=shed(h.k,[w[0]-cos(a)*LEN(h.k)*.5,w[1]-sin(a)*LEN(h.k)*.5],a,face*12,6);f.ph=0}if(LS&&snap)release(snap,'shake');LS=null;CUR=null};
// 命中最低一档：乌鸦嘴里的、正在啄的拿不到；拿走乌鸦正走过去要玩的那根，它看一眼就算了
const hitF=(x,y)=>{let b=null,m=11;for(const f of FE){if(f.sc!==F||f.st==9)continue;const L=LEN(f.k),c=cos(f.a),z=sin(f.a),u=Math.max(-CG*L,Math.min((1-CG)*L,(x-f.x)*c+(y-f.y)*z)),e=Math.hypot(x-f.x-c*u,y-f.y-z*u);if(e<m){m=e;b=f}}return b},
grabF=(f,x,y)=>{if(!f||f.st==9)return false;const L=LEN(f.k);let lost=0;if(CUR===f){CUR=null;lost=1}Object.assign(f,{st:9,t:0,l:0,mx:x,my:y,hx:f.x-cos(f.a)*L*CG,hy:f.y-sin(f.a)*L*CG,av:0,rk:0,vh:0});if(lost){job=null;cur={...UP};seq=[glance2,()=>{C.act='';return null}]}return true},
freeF=f=>{if(!f||f.st!=9)return;Object.assign(f,{st:0,t:0,h:0,x0:f.x,yb:f.y,a0:f.a,vx:Math.max(-160,Math.min(160,(f.vh||0)*.25)),wash:0,ph:rnd(-.3,.3),up:0,sp:0,psi:0,dir:cos(f.a)>=0?1:-1,H:(f.k=='w'?Q.up:Q.up*.68)*rnd(.85,1.15),b:0,r:1,xs:0,q:0})};
return{shed,hitF,grabF,freeF,FS,slot,get FE(){return FE},get HF(){return HF},get LS(){return LS},drop,left:()=>['w','t'].filter(k=>!FS[k].st),
plan(){const L=['w','t'].filter(k=>!FS[k].st);if(!L.length)return[];const k=L[Math.random()*L.length|0],big=Math.random()<.5,m=big?'walk':['fly','mid','shake'][Math.random()*3|0],to=()=>flipTo(me.x<ww/2?1:-1);log('乌鸦掉了一根'+NAME(k));cnt('掉羽毛');
 if(m=='walk')return[to,()=>strl('溜达',t=>t>.9),()=>{loosen(k,1);FS[k]={st:1,t:0};return null},dragWalk,...PLAY(),mark(k)];
 if(m=='fly')return[to,()=>{loosen(k,0,3);FS[k]={st:1,t:0};return stay(2.2,'一根羽毛松了，只露出一小截')},()=>strl('一根羽毛松了，只露出一小截',t=>t>1.4),()=>flyOff(k)(),mark(k)];
 if(m=='mid')return[to,midFly(k),mark(k)];
 return[to,()=>{loosen(k,0,3);FS[k]={st:1,t:0};return stay(1.4,'一根羽毛松了')},rouse,()=>stay(.3,'抖掉了'),...PLAY(),mark(k)]},
shake:()=>[rouse,()=>{CUR=null;return null}],glance2,
// 空着 → 冒羽管 → 长长 → 等它自己掐开
age(d){for(const k of['w','t']){const s=FS[k];if(!s.st)continue;if(s.st==1){s.t+=d;if(s.t>GAP){s.st=2;s.t=0;show(k,2);Object.assign(PIN[k],{p:0,lo:0,wb:0,ed:1,pop:0,pv:0,slv:null,hold:null,gl:0})}}else if(s.st==2){s.t+=d;PIN[k].gl=Math.min(1,Math.round(ease(s.t/GROW)*200)/200);if(s.t>=GROW){s.st=3;PIN[k].gl=1}}else if(PIN[k].p>=1){s.st=0;log('羽管全掐开了，新羽毛长好了')}}},
save:()=>({w:[FS.w.st,Math.round(FS.w.t),PIN.w.p,slot.w],t:[FS.t.st,Math.round(FS.t.t),PIN.t.p,slot.t]}),
load(o){for(const k of['w','t']){const[a,b,c,e]=o&&o[k]||[0,0,1,k=='w'?-1:3];FS[k]={st:a,t:b};slot[k]=e;Object.assign(PIN[k],{p:1,gl:1,lo:0,wb:0,ed:1,pop:0,pv:0,slv:null,hold:null});if(k=='w'){DROP.w=[];DROP.gw=0}else{DROP.t=[];DROP.gt=0}if(a==1)show(k,1);if(a>1){show(k,2);PIN[k].p=a==3?c:0;PIN[k].ed=PIN.e(PIN[k].p);PIN[k].gl=a==3?1:Math.min(1,ease(b/GROW));if(a==3&&c>=1)FS[k].st=0}}},
body(s,d){if(LS){if(snap&&snap.sx*s.sx<0)LS.kick=(LS.kick||0)-1.6;looseStep(s,d);if(LS&&LS.big&&LS.t>LS.T&&Math.abs(s.sx)>.98)release(s,'slip')}holdStep(s,d)},
step(d){const f=F;featherStep(d);use(f)},draw(){return FE.length?feathers():''},reset(){FE=[];HF=LS=CUR=null}}})();
const Bask=(()=>{const Q={open:100,slip:35},UPF=()=>me.wl>0?-1:1;
function sunPose(s,{e=0,m=0,fl=0,t=0,pant=1,look=0,hs=1,ow=null,ofw=null}){// e 蹲好 0–1；m 张嘴；fl 趴平
 const br=.5-.5*cos(t*2*PI/2.9),pn=sin(t*2*PI*1.55);// 永远背朝太阳：背、翅膀、尾巴都晒得到
 const A={P:6,x:mix(33,30,(1-hs)/2),y:-103,R:mix(-26,-36,(1+hs)/2)},B={P:7,x:62,y:-41,R:-9},c=lerp(lerp(UP,A,e),B,fl);body(s,c);
 s.gl=H-mix(17*e,31,fl);const g=s.gl;s.feet=BX.map((b,i)=>[mix(b+(i?5:-5)*e,[-2,8][i],ease(fl*2)),mix(g,-36,ease((fl-.25)/.5)),0]);s.fl=fl;
 s.fy=fl;s.nk=1-.75*fl;s.pf=mix(1.05*e,.25,fl)+.14*br*Math.max(e,fl);s.ro=-29*hs*Math.max(e,fl)*mix(1,.9,fl)*(1-look);s.ps=18*Math.max(e,fl)*(1-look);
 s.k=m*Q.open/100*(.36+.035*pn*pant);if(m>.5)s.hc[1]+=.7*pn*m*pant;s.ll=Math.max(.5*e,.72*fl)*(1-look*.9);s.ex=-.2*e;s.ey=-.5*e*(1-fl);
 const o=Math.max(e,fl);s.tq=o;s.ta=mix(165,171,fl)+.8*br;s.ts=mix(14,mix(92,108,fl),o);
 s.ow=ow??ease(o);s.of=fl;s.ofw=0;s.wbr=br*o;
 return s}

const squint=()=>J(1.9,(u,t,s)=>{msg='抬头，被太阳照得眯起眼';const e=ease(u*4)*ease((1-u)*5);body(s,lerp(UP,{P:-7,x:31,y:-113,R:-30},e));s.ll=.62*e;s.ro=8*e*sin(t*3);s.pf=.25*e});
const nudge=()=>walk(me.x+face*rnd(9,15));
const OPEN=2.1,WB=u=>cl(u)+.045*sin(PI*cl((u-.8)/.35));// 开到头再往外送一点点，放松落回
const down=()=>J(3.1,(u,t,s)=>{const e=ease(t/1.1);msg=t<.75?'背对太阳蹲下，蓬起羽毛':'翅膀往外撑开：肘和腕一起打开，飞羽一根根滑出来';sunPose(s,{e,m:ease((t-2.2)/.8),ow:WB((t-.75)/OPEN),t:0});s.th+=1.2*sin(t*11)*sin(PI*cl(t/1.1))});
let start=0,hs=1,left=0,end=0,flat=0;
const bask=d=>{let bk=rnd(2,4),r=0;start=0;return J(d,(u,t,s,dt)=>{r+=((start>0?1:0)-r)*Math.min(1,dt*(start>0?14:3));start=Math.max(0,start-dt);msg=start>0?'合上嘴，看你一眼，叫一声':'背朝太阳，翼尖对着太阳，张着嘴一动不动';sunPose(s,{e:1,m:1-ease(r*1.3),t,hs,look:r});if(r<.1&&t>bk){const v=(t-bk)/.35;s.ll=Math.max(s.ll,sin(PI*cl(v)));if(v>1)bk=t+rnd(2.5,5)}})};
const shift=()=>{const a=hs;return J(1.6,(u,t,s)=>{msg='头换一边歪，翅膀往里收一点再撑开';const k=ease((u-.15)/.7),b=sin(PI*cl(u));sunPose(s,{e:1,m:1-.8*b,hs:mix(a,-a,k),ow:1-.3*b*b,t:0});s.th+=1.1*sin(t*9)*b},()=>{hs=-a})};
const up=()=>J(2.3,(u,t,s)=>{msg=t<1.5?'合上嘴，翅膀一节节收回去':'站起来';sunPose(s,{e:1-ease((t-1.15)/1.1),m:1-ease(t/.4),hs,ow:1-cl((t-.15)/1.6),t:0})});
const lie=()=>J(3.2,(u,t,s)=>{msg=t<1.1?'肚子贴地，趴下来':'翅膀贴着地慢慢摊开';sunPose(s,{e:ease(t/.8),fl:ease((t-.35)/1.1),m:ease((t-2.4)/.7),ow:WB((t-.8)/OPEN),ofw:cl((t-1)/OPEN),t:0});s.th+=1.6*sin(t*13)*sin(PI*cl(t/1.5))});
const dead=d=>{let bk=rnd(2.5,5);start=0;let r=0;return J(d,(u,t,s,dt)=>{r+=((start>0?1:0)-r)*Math.min(1,dt*(start>0?16:3));start=Math.max(0,start-dt);const near=start>0;msg=near?'突然惊醒，抬头看你一眼':r>.3?'没事，接着晒':'趴着不动，像死了一样';sunPose(s,{e:1,fl:1,m:1-ease(r*1.5),t,look:r});if(r>.01){const v0=s.hc;s.hc=[mix(v0[0],56,r),mix(v0[1],-88,r)];s.R=mix(s.R,-6,r);s.k*=1-r;s.ex=.4*r;s.pf*=1-.5*r}else if(t>bk){const v=(t-bk)/.4;s.ll=Math.max(s.ll,sin(PI*cl(v)));if(v>1)bk=t+rnd(3,6)}})};
const getUp=()=>J(2.7,(u,t,s)=>{msg=t<1.4?'抬起头，翅膀收回来':'爬起来';sunPose(s,{e:1-ease((t-1.8)/.85),fl:1-ease((t-.7)/1.1),m:1-ease(t*3),ow:1-cl((t-.1)/1.8),ofw:1-cl(t/1.5),t:0})});
const rouse=()=>J(1.1,(u,t,s)=>{msg='晒够了，猛抖一下';const e=ease(u*6)*ease((1-u)*4),g=c=>ease((u-c)*7)*ease((c+.55-u)*7);body(s,{P:mix(-2.5,5,e),x:mix(36,40,e),y:mix(-110,-104,e),R:8*e});s.gl=H-6*e;s.feet=BX.map((b,i)=>[b+(i?4:-4)*e,s.gl,0]);s.pf=1.3*e;s.ro=32*g(0)*sin(t*74);s.th+=3.2*g(.12)*sin(t*70);s.tail+=12*g(.3)*sin(t*66);s.ts=mix(14,56,e);s.ll=e;s.lift=8*g(.12)*Math.abs(sin(t*35))});
let tap=0,wing0=0;
const claws=(s,k,a=0,b=0)=>{s.feet=[0,1].map(i=>[mix(BX[i],[17,33][i]+(i?b:a),k),s.gl-Math.max(0,i?Math.abs(b):Math.abs(a))*.5*k,(i?b:a)*2])};
const clingP=(s,o)=>{sunPose(s,o);const f=o.fl||0;s.hc=[mix(s.hc[0],66,f),mix(s.hc[1],-50,f)];if(f>0)claws(s,ease(f*1.4),o.a||0,o.b||0);return s};
const cling=()=>J(3.3,(u,t,s)=>{msg=t<1.2?'肚子贴到墙上，爪子抠住':'翅膀贴着墙摊开，尾巴撑住';clingP(s,{e:ease(t/.8),fl:ease((t-.3)/1.1),m:ease((t-2.5)/.7),ow:WB((t-.9)/OPEN),t:0});s.th+=1.5*sin(t*13)*sin(PI*cl(t/1.4))});
const wbask=d=>{let bk=rnd(2,4),r=0,hold=0,sl=null,nx=rnd(2.5,5);return J(d,(u,t,s,dt)=>{if(tap){tap=0;hold=1.7}hold=Math.max(0,hold-dt);r+=((hold>0?1:0)-r)*Math.min(1,dt*(hold>0?9:3.2));
 if(!sl&&t>nx&&t<d-1.6&&hold<=0){nx=t+rnd(4,8);if(Math.random()*100<Q.slip)sl={t:0,x:me.x}}
 let a=0,b=0,look=0;if(sl){sl.t+=dt;const v=sl.t;me.x=sl.x-UPF()*11*ease(v/.32);if(v<1.05){a=7*Math.max(0,sin(v*19));b=7*Math.max(0,-sin(v*19))}look=sin(PI*cl(v/1.2));if(v>1.3)sl=null}
 msg=hold>0?'扭头看你一眼，叫一声':sl?'哎，滑下去一截，爪子扒拉两下':r>.3?'没事，接着晒':'贴在墙上，背朝太阳，一动不动';
 clingP(s,{e:1,fl:1,m:1,t,look:Math.max(r,look),a,b});const q0=Math.max(r,look*.55);if(q0>.01){s.hc=[mix(s.hc[0],58,q0),mix(s.hc[1],-88,q0)];s.R=mix(s.R,-4,q0);s.ex=.4*q0;s.ll*=1-q0;s.k*=1-q0;s.ps=mix(s.ps||0,128,ease(r*1.05));const c=1.7-hold;if(hold>0&&c>.45&&c<1.05){s.k=.95*Math.abs(sin((c-.45)/.6*2*PI));}}
 else if(t>bk){const v=(t-bk)/.4;s.ll=Math.max(s.ll,sin(PI*cl(v)));if(v>1)bk=t+rnd(3,6)}})};
const unCling=()=>J(2.7,(u,t,s)=>{msg=t<1.5?'合上嘴，翅膀收回来':'撑起身子';clingP(s,{e:1-ease((t-1.8)/.85),fl:1-ease((t-1)/1.1),m:1-ease(t*3),ow:1-cl((t-.1)/1.8),t:0})});

const lim=j=>{const st=j.step;j.step=(t,d)=>{const s=st.call(j,t,d);left-=d;if(t>2.5&&(Nt.litMe()<.22||left<=0||!E.sun)){end=1;j.dur=0}return s};return j};
const loop=()=>{if(end)return null;const j=lim(bask(rnd(24,42)));j.bask=1;seq.unshift(()=>end?null:shift(),loop);return j};
const fin=()=>{C.big=clk;C.fromBath=-1e9;C.preenSoon=clk+rnd(2,6);return null};
return{squint,poke(){if(job&&job.wall)tap=1;else{start=job&&job.flat?2.2:1.5;cawT=T+(job&&job.flat?450:300)}},
plan(){const L=Nt.Lt,sd=L.x>me.x?1:-1;left=rnd(70,170);end=0;hs=1;flat=Math.random()<.2;L.used=1;log(flat?'乌鸦趴下来晒太阳':'乌鸦去晒太阳');cnt('晒太阳');return[()=>Math.abs(L.x-me.x)>280?(sd!==face?flip(sd):null):null,()=>Math.abs(L.x-me.x)>280?wrapF(fly(inW(L.x-sd*70),GY),'看到光斑，飞过去'):null,...goSide(inW(L.x-sd*14),sd,'看到光斑，走进去'),()=>{if(Nt.litMe()<.2)seq=[];return null},squint,()=>{wm='挪两步，找个舒服的位置';return walk(inW(me.x+face*rnd(9,15)))},()=>face===Nt.side()?flip(-Nt.side()):null,...(flat?[lie,()=>{const j=lim(dead(1e3));j.flat=j.bask=1;return j},getUp]:[down,loop,up]),rouse,fin]},
wall(){left=rnd(70,170);end=0;tap=0;Nt.Lt.used=1;log('乌鸦贴着墙晒太阳');cnt('晒太阳');return[squint,cling,()=>{const j=lim(wbask(1e3));j.bask=j.wall=1;return j},unCling,rouse,fin]}}})();
const Worm=(()=>{const Q={snap:10,live:60,stomp:40,len:1,thk:.09,wig:100,sets:3,shake:100,neck:64};let SC=0;
const NN=22,BKL=49*S,CLA=.27,CLB=.345,GRV=1500;
const WM={hole:0,em:0,q:4,D:0,hx:0,dir:'head',a:0,L0:50,ct:0,bk:null,t:0,stub:0,sq:0};let RP=[],bits=[];
const beakAt=(s,d)=>inBeak(s,1-d/BKL),crumbs=(k,x=WM.hx)=>{for(let i=0;i<k;i++)bits.push({x:x+rnd(-4,4),y:GY-1,vx:rnd(-40,40),vy:-rnd(40,110),r:rnd(.7,1.5),t:0})};
const mkRope=(n,l,s0,o)=>({n,l,s0,a:1,q:0,held:0,foot:null,ac:0,pt:0,p0:0,cut0:0,cut1:0,...o});
// 刚拽出来：地上那段绷着，地下那段还在洞里，被一节节带出来
function pop(len=WM.L0,o={}){const a=WM.bk(0),h=[WM.hx,GY+1],l=WM.L0/(NN-1),D=Math.hypot(a[0]-h[0],a[1]-h[1])||1,N=Math.max(4,Math.round(len/l)+1),n=[];for(let i=0;i<N;i++){const d=Math.max(0,i*l-WM.q),u=d/D,x=u<1?mix(a[0],h[0],u):h[0],y=u<1?mix(a[1],h[1],u):h[1]+(d-D);n.push({x,y,px:x,py:y,in:u>=1})}RP=[mkRope(n,l,0,{held:1,q:WM.q,a:WM.a,...o})];WM.hole=0;crumbs(9)}
function wormStep(d){WM.t+=d;for(const b of bits){b.t+=d;b.vy+=700*d;b.x+=b.vx*d;b.y+=b.vy*d;if(b.y>GY-1){b.y=GY-1;b.vy*=-.2;b.vx*=.6}}bits=bits.filter(b=>b.t<1.4);if(WM.stub>0)WM.stub=Math.max(0,WM.stub-d*26);for(const R of RP)ropeStep(R,d)}
function ropeStep(R,d){const h=.003,l=R.l,N=R.n.length;R.ac+=d;while(R.ac>=h){R.ac-=h;R.pt+=h;const A=R.a*Math.min(1.6,Q.wig/100)*mix(.12,1,ease((R.pt-R.p0-.5)/1.1)),tm=R.pt,pin=R.n.map((p,i)=>R.held&&i*l<=R.q?1:R.foot&&i===R.foot.i?2:0);
 R.n.forEach((p,i)=>{if(pin[i]==1){const b=WM.bk(Math.min(BKL*1.02,R.q-i*l));p.px=p.x;p.py=p.y;p.x+=(b[0]-p.x)*.4;p.y+=(b[1]-p.y)*.4;return}if(pin[i]==2){p.px=p.x=R.foot.x;p.py=p.y=GY-1.6;return}let vx=(p.x-p.px)*.972,vy=(p.y-p.py)*.972;const V=Math.hypot(vx,vy),VM=.62;if(V>VM){vx*=VM/V;vy*=VM/V}p.px=p.x;p.py=p.y;p.x+=vx;p.y+=vy+GRV*h*h;if(p.in){p.x+=(WM.hx-p.x)*.5;if(p.y<GY-2)p.in=0}});
 // 肌肉：慢而有力地卷紧、再使劲蹬直
 R.cu=0;if(A>.01){const sq=Math.sin(tm*2.1+.6),cu=.36*Math.sign(sq)*Math.pow(abs(sq),.5)*(.65+.35*sin(tm*.83+1));R.cu=cu*A;for(let i=1;i<N-1;i++){if(pin[i-1]&&pin[i]&&pin[i+1])continue;const o=R.n[i-1],p=R.n[i],r=R.n[i+1];if(p.in||r.in)continue;const ex=p.x-o.x,ey=p.y-o.y,m=Math.hypot(ex,ey)||1,th=Math.min(1.25,A)*(cu*mix(.5,1.25,i/N)+.2*sin(i*.55-tm*4.6)),c=cos(th),e=sin(th),tx=p.x+(ex*c-ey*e)/m*l,ty=p.y+(ex*e+ey*c)/m*l,g=.17,dx=(tx-r.x)*g,dy=(ty-r.y)*g;if(!pin[i+1]){r.x+=dx;r.y+=dy;r.px+=dx*.55;r.py+=dy*.55}if(!pin[i]){p.x-=dx*.5;p.y-=dy*.5;p.px-=dx*.3;p.py-=dy*.3}}}
 else for(let i=1;i<N-1;i++){if(pin[i])continue;const o=R.n[i-1],p=R.n[i],r=R.n[i+1],mx=(o.x+r.x)/2-p.x,my=(o.y+r.y)/2-p.y;p.x+=mx*.05;p.y+=my*.05}
 for(let it=0;it<9;it++)for(let i=0;i<N-1;i++){const p=R.n[i],r=R.n[i+1],dx=r.x-p.x,dy=r.y-p.y,m=Math.hypot(dx,dy)||1,f=(m-l)/m;if(pin[i]&&pin[i+1])continue;if(pin[i]){r.x-=dx*f;r.y-=dy*f}else if(pin[i+1]){p.x+=dx*f;p.y+=dy*f}else{p.x+=dx*f*.5;p.y+=dy*f*.5;r.x-=dx*f*.5;r.y-=dy*f*.5}}
 R.n.forEach((p,i)=>{if(!pin[i]&&!p.in&&p.y>GY-1.8){p.y=GY-1.8;p.px=mix(p.px,p.x,.35);p.py=p.y}})}}
const hexc=[[173,112,100],[175,114,102],[178,119,107]],colAt=h=>{const c=h<.3?[0,1,2].map(i=>mix(hexc[0][i],hexc[1][i],ease(h/.3))):[0,1,2].map(i=>mix(hexc[1][i],hexc[2][i],ease((h-.3)/.7)));return`rgb(${c.map(Math.round)})`};
// 粗细：头尖，环带最粗，尾巴扁宽
const wdt=h=>{const t=Math.min(1,.34+Math.pow(h*7,.7)*.66)*Math.min(1,.45+Math.pow(Math.max(0,1-h)*14,.6)*.55),r=ease((h-CLA+.012)/.018)*ease((CLB+.012-h)/.018);return t*(1+.1*ease((h-.7)/.2))+.22*r};
// P 中线点，每点带身上的位置（从嘴咬的那头量，厘米画布单位）
function body2(P,M,a,ct,ph,c0,c1,wf){if(P.length<2)return'';const R=[],Z=[];for(let i=0;i<P.length-1;i++){const p0=P[Math.max(0,i-1)],b=P[i],c=P[i+1],e=P[Math.min(P.length-1,i+2)];for(let j=0;j<4;j++){const t=j/4,t2=t*t,t3=t2*t,f=k=>.5*(2*b[k]+(c[k]-p0[k])*t+(2*p0[k]-5*b[k]+4*c[k]-e[k])*t2+(3*b[k]-p0[k]-3*c[k]+e[k])*t3);R.push([f(0),f(1)]);Z.push(mix(M[i],M[i+1],t))}}R.push(P[P.length-1]);Z.push(M[M.length-1]);
 const zo=ct<.66?.6:1,N=R.length-1,T0=Q.thk*25*ct,hd=z=>{const u=cl(z/WM.L0);return WM.dir=='head'?u:1-u},A=[],B=[];for(let i=0;i<=N;i++){const p=R[Math.max(0,i-1)],r=R[Math.min(N,i+1)],dx=r[0]-p[0],dy=r[1]-p[1],m=Math.hypot(dx,dy)||1,h=hd(Z[i]),bl=(c0&&i<2?.7:1)*(c1&&i>N-2?.7:1),w=T0*wdt(h)*(wf?wf(Z[i]):1+.17*a*sin(Z[i]*.42-ph*6))*bl;A.push([R[i][0]-dy/m*w,R[i][1]+dx/m*w]);B.push([R[i][0]+dy/m*w,R[i][1]-dx/m*w])}
 const F=p=>p[0].toFixed(2)+' '+p[1].toFixed(2);let o=`<path d="M${A.map(F).join('L')}L${B.slice().reverse().map(F).join('L')}Z" fill="#7A4C44" stroke="#744840" stroke-width="${1.5*zo}" stroke-linejoin="round"/>`,rg='',cl2='',hi='';for(let i=0;i<N;i++){const h=hd((Z[i]+Z[i+1])/2),ring=h>CLA&&h<CLB,c=ring?'#C1907F':colAt(h),q0=`M${F(A[i])}L${F(A[i+1])}L${F(B[i+1])}L${F(B[i])}Z`;if(ring)cl2+=q0;else o+=`<path d="${q0}" fill="${c}" stroke="${c}" stroke-width=".35"/>`;if(!ring&&i&&zo==1)rg+=`M${F(A[i])}L${F(B[i])}`;if(i>1&&i<N-1)hi+=(hi?'L':'M')+n(R[i][0])+' '+n(R[i][1]-T0*.42)}
 return o+`<path d="${rg}" stroke="#875449" stroke-width=".4" opacity=".5"/><path d="${hi}" fill="none" stroke="#DDB3A5" stroke-width=".6" stroke-linecap="round" stroke-linejoin="round" opacity=".5"/>`+(cl2?`<path d="${cl2}" fill="#C1907F" stroke="#C1907F" stroke-width=".4"/>`:'')}
function wormDraw(){let o='';if(WM.hole&&WM.bk){const a=WM.bk(0),h=[WM.hx,GY+3],dx=h[0]-a[0],dy=h[1]-a[1],D=Math.hypot(dx,dy)||1,P=[],M=[];for(let i=0;i<4;i++){P.push(WM.bk(WM.q*(1-i/4)));M.push(WM.q*i/4)}for(let i=0;i<=10;i++){const u=i/10,k=sin(PI*u)*(.9*sin(WM.t*31)*WM.st+1.6*WM.back*sin(u*5+WM.t*9));P.push([a[0]+dx*u-dy/D*k,a[1]+dy*u+dx/D*k]);M.push(WM.q+WM.em*u)}if(D>3)o+=body2(P,M,.8+.4*WM.back,WM.ct,WM.t,0,0)}
 if(WM.stub>.4){const h=WM.stub,P=[0,1,2,3].map(i=>[WM.hx+sin(WM.t*26+i)*.5,GY+2-(h+2)*(1-i/3)]);o+=body2(P,P.map((_,i)=>WM.s1+(h+2)*i/3),.6,1.2,WM.t,1,0)}
 for(const R of RP){const P=[],M=[];R.n.forEach((p,i)=>{const z=i*R.l;if(!R.held||R.q-z<BKL*.98){P.push([p.x,p.y]);M.push(R.s0+z)}});o+=body2(P,M,R.a*.9,(1+.1*R.a)*(R.z||1),R.pt,R.cut0,R.cut1)}return o}
const bitsDraw=()=>bits.map(b=>`<circle cx="${n(b.x)}" cy="${n(b.y)}" r="${n(b.r)}" fill="#7d5638" opacity="${cl((1.4-b.t)*3).toFixed(2)}"/>`).join('');
// ───── 拽地面：前半段和程序里的一样
const TXG=66,tors=(P,ox,oy,p)=>{const v=rot2([p[0]-5,p[1]+36],P/DEG);return[5+ox+v[0],-36+oy+v[1]]},REST={P:0,ox:0,oy:0,hc:[36,-110],R:0},lerpP=(a,b,u)=>({P:mix(a.P,b.P,u),ox:mix(a.ox,b.ox,u),oy:mix(a.oy,b.oy,u),hc:[mix(a.hc[0],b.hc[0],u),mix(a.hc[1],b.hc[1],u)],R:mix(a.R,b.R,u)});
function tugP(e,tr,l=0){const P=34-5*e-15*l,ox=1-17*e+tr-4*l,oy=H-6+4*e-tr*.4-3*l,nb=tors(P,ox,oy,[18,-84]),want=mix(31,37,Math.min(1,e)),tx=TXG-28*l,ty=H+3-58*l;let R=60,bd=1e9;for(let a=66-34*l;a<=100;a+=.5){const b=rot2(BK,a/DEG),d=Math.abs(Math.hypot(tx-b[0]-nb[0],ty-b[1]-nb[1])-want)+.004*Math.abs(a-(88-30*l));if(d<bd){bd=d;R=a}}const b=rot2(BK,R/DEG);return{P,ox,oy,hc:[tx-b[0],ty-b[1]],R}}
const setP=(s,p)=>{s.hip=1;s.th=p.P;s.bx=p.ox;s.by=p.oy;s.hc=p.hc.slice();s.R=p.R;cur={P:p.P,x:p.hc[0],y:p.hc[1],R:p.R}};
function tug(kind){const M=kind?4:2+(Math.random()*3|0),pl=[];let e=.9,l0=0;for(let i=0;i<M;i++){const L=i==M-1,d=(kind?1.05:.9)*(L?1.6:rnd(.9,1.1)),l1=kind?[0,.42,.78,1.1][i]:0,c=kind?[0,.16,.42,1.1][i]:0;pl.push([e,d,L?1.1:rnd(.6,.9),l0,l1,c]);l0=c;e+=d+(L?0:.17*rnd(.7,1.3))}const ge=e,g0=.52,up=lerpP(REST,tugP(0,0),.55),tail=WM.dir=='tail',jam=(1-CLB)*Q.len*50+6.4;let done=0,jm=0;
 return J(ge+(kind?1:1.9),(u,b,s)=>{let p,hit=1e9;s.tail=0;s.ex=.4;s.ey=.7;const lk=(a,z,t)=>ease((t-a)/(z-a));
 if(b<g0){msg='低头瞄准';p=lerpP(REST,up,lk(0,.47,b))}else if(b<g0+.13)p=lerpP(up,tugP(0,0),((b-g0)/.13)**2);
 else if(b<ge){let e=0,l=0,k=-1,v=0;pl.forEach(([t1,d,m,a,z,c],i)=>{if(b>=t1){k=i;v=Math.min(1,(b-t1)/d);const y=ease((v-.72)/.16);e=v>=1?0:m*(i==M-1?ease(v/.4):v<.5?ease(v/.5):1-y);l=i==M-1?mix(a,z,ease(v/.5)):v<.72?mix(a,z,ease(v/.55)):mix(z,c,y)}});
  const L=k==M-1,back=kind&&k>0&&!L?ease((v-.7)/.08)*ease((1-v)/.12):0;if(kind&&k>0&&!WM.hole&&!done)Object.assign(WM,{hole:1,L0:Q.len*50,a:1,q:9,em:0,back:0,st:0,hx:L2W({p:[me.x,GY],sx:face,gl:H},[TXG,0])[0]});
  if(kind)e=Math.max(e,l*.6);const sh=e>.4?1:0;p=tugP(e,(sin(b/.021)*1.2+.7*sin(b/.037))*e*sh,l);s.tail=-14*e;s.bw=2*e;s.bl=Math.max(s.bl,.35*e);s.pf=.25*l;
  msg=!kind||k<1?'咬住地面往后拽':back>.3?'蚯蚓使劲往回缩，把头都拽低了':L?(tail?'环带卡在洞口了，憋着劲拔':'憋足劲，往后坐'):k==1?'咦，下面有东西':tail&&k==2?'咬低一点，再来':'扒着土不放，跟它较劲';
  if(WM.hole){const D=Math.hypot(WM.bk(0)[0]-WM.hx,WM.bk(0)[1]-GY-3);WM.D=D;WM.back=back;WM.st=e>.5?1:.2;const want=tail&&k>=2?Math.min(20,Math.max(9,jam-30)):9;WM.q=mix(WM.q,want,.03);let em=D/1.05;if(tail)em=Math.min(em,jam-WM.q);if(tail&&L&&v>.4)em=jam-WM.q;WM.em=em;WM.ct=1+.24*back-.07*(L?1:e);if(tail&&L&&v>.45&&!jm){jm=1;crumbs(6)}if(tail&&jm==1&&v>.72){jm=2;crumbs(4)}}}
 else{const z=b-ge,sn=kind=='snap',A=sn?1.5:1,bk={P:-14*A,ox:-10*A,oy:2,hc:[14-6*(A-1),-116],R:-22*A};if(kind&&!done){done=1;WM.a=kind=='dead'?0:1;if(sn){const cut=WM.q+WM.em*.72;WM.stub=WM.em*.28;WM.s1=cut;pop(cut,{a:.55,cut1:1})}else pop()}
  msg=!kind?'什么都没有，自己往后一仰':sn?'啪，拽断了！往后一个趔趄':WM.a?(tail?'啵！连头一起拔出来了':'啵！拔出来了，还在使劲扭'):'啵！拔出来了，已经耷拉了';p=z<.13?lerpP(tugP(1.1,0,kind?1.1:0),bk,ease(z/.13)):lerpP(REST,bk,Math.exp(-(z-.13)/.26)*cos((z-.13)/.095));if(!kind&&z>.9){p=lerpP(REST,{P:8,ox:0,oy:0,hc:[46,-100],R:22},lk(.9,1.15,z)*(1-lk(1.5,1.75,z)));msg='低头看看，没有就算了'}}
 if(b>=g0+.13)hit=b-g0-.13;if(b>=ge)hit=b-ge;if(hit<.24)s.hit=[hit/.24,TXG];if(hit<.2)s.tail+=5*(1-hit/.2);setP(s,p);if(WM.hole||RP.length)s.k=.07})}
const HOLD={P:-3,x:37,y:-108,R:4},R0=()=>RP[0],GRIP=s=>{if(!(s.k>.07))s.k=.07};
// 蚯蚓一使劲，头跟着被带一下
const drag=s=>{const R=R0();if(R&&R.a>.05){const f=R.cu||0;s.hc[0]+=7*f;s.hc[1]+=5*abs(f);s.R+=13*f;s.th+=2*f}};
const watch=(d,txt,ex=.7)=>{const a={...cur};return J(d,(u,t,s)=>{msg=txt;body(s,lerp(a,HOLD,ease(t/.3)));GRIP(s);drag(s);s.ex=ex;s.ey=.55;s.pf=.25*(R0()?R0().a:0)})};
const shakeJ=(i,M)=>{const a1=i==M-1?0:mix(1,0,Math.pow((i+1)/M,.8))*.9;let a0=1;return J(.98,(u,t,s,dt)=>{const R=R0();if(t<=dt)a0=R.a;msg=['叼紧了猛甩','再甩','还动？接着甩'][Math.min(2,i)];const k=ease(t/.08)*ease((.62-t)/.12),z=sin(t*2*PI*4.2),A=Q.shake/100;body(s,{P:-3+4*k*z*A,x:37+7*k*z*A,y:-107+3*k*abs(z),R:4+25*k*z*A});s.ps=34*k*sin(t*2*PI*4.2+.5)*A;GRIP(s);s.ll=.4*k;s.bw=2.5*k;s.tail+=7*k*z;s.pf=.35*k;s.ex=.5;s.ey=.4;R.a=mix(a0,a1,cl(t/.6));if(t>.65)drag(s)})};
const peek=txt=>J(1.25,(u,t,s)=>{msg=txt;const k=ease(u*5)*ease((1-u)*5);body(s,{...HOLD,R:HOLD.R+7*k,y:-108+3*k});s.ro=36*k;s.ps=20*k;GRIP(s);s.ex=.6;s.ey=.7;s.bl=Math.max(s.bl,.8*sin(PI*cl((u-.55)/.15)))});
// 看洞口：断在地里那截缩回去了
const lookHole=()=>J(1.7,(u,t,s)=>{msg=u<.55?'低头看看洞口，那截早缩回去了':'算了，有半截也行';const k=ease(t/.4)*ease((1.7-t)/.4);body(s,lerp(HOLD,{P:12,x:52,y:-92,R:30},k));s.ro=22*k*sin(t*2.6);GRIP(s);s.ex=.7;s.ey=.9});
// ───── 吃：头往后一甩，食物跟着往嘴里飞，松口；头往前一送，嘴套上去，再咬住
const throwJ=txt=>{let q0=0;const DN={P:0,x:41,y:-103,R:6},UPB={P:-12,x:21,y:-117,R:-34},FW={P:0,x:45,y:-112,R:-20},EN={P:-4,x:36,y:-110,R:-8},a0={...cur};return J(.66,(u,t,s,dt)=>{const R=R0();if(t<=dt&&R)q0=R.q;msg=txt||(t<.27?'头往后一甩':t<.42?'松口，头往前一送，嘴套上去':'咬住');const A=t<.14?lerp(a0,DN,ease(t/.14)):t<.27?lerp(DN,UPB,ease((t-.14)/.13)):t<.41?lerp(UPB,FW,ease((t-.27)/.14)):lerp(FW,EN,ease((t-.41)/.25));body(s,A);s.k=t<.24?.07:t<.3?mix(.07,.62,ease((t-.24)/.06)):t<.38?.62:mix(.62,.07,ease((t-.38)/.06));if(R&&t>.27)R.q=q0+17*ease((t-.27)/.14);s.tail+=6*sin(PI*cl((t-.14)/.27));s.ex=.3;s.ey=-.2})};
const gulp=()=>J(.75,(u,t,s)=>{msg='咽下去';const b={P:-7,x:34,y:-112,R:-22},k=ease(t/.16)*ease((.75-t)/.28);body(s,lerp({P:-4,x:36,y:-110,R:-8},b,k));if(u>.6){const f=ease((u-.6)/.4);body(s,lerp({...cur},UP,f))}const y=sin(PI*cl((t-.18)/.3));s.hc[1]+=3*y;s.gl=H-2.5*y;s.pf=.4*y;s.bl=Math.max(s.bl,.85*y);s.k=.12*(1-ease(t/.12))},()=>{RP.shift()});
// 小蚯蚓：一啄就整条出来，顺势仰头，落进嘴里，咽。不拽、不断、洞里不留
const nip=()=>{let got=0,c0=null,ln=0;const T1=.4,T2=.5,T3=.6,up=lerpP(REST,tugP(0,0),.6);return J(1.75,(u,b,s)=>{s.ex=.4;s.ey=.7;
 if(b<T1){msg='小的，瞄准';setP(s,lerpP(REST,up,ease(b/(T1-.04))));return}
 if(b<T2){const v=(b-T1)/(T2-T1);msg='一啄';setP(s,lerpP(up,tugP(0,0),v*v));s.k=.32*sin(PI*Math.min(1,v*1.15+.1));return}
 if(b<T3){const v=(b-T2)/(T3-T2);msg='一啄';setP(s,tugP(0,0));s.k=.05;s.hit=[v,TXG];if(!got){got=1;Object.assign(WM,{hole:0,L0:Q.len*50/3,q:5,em:9,a:1,hx:L2W({p:[me.x,GY],sx:face,gl:H},[TXG,0])[0]});ln=WM.L0}if(got==1&&v>.5){got=2;const b0=bits.length;pop(ln,{z:.5});bits.length=Math.min(bits.length,b0+4)}return}
 const z=b-T3,R=R0(),UPB={P:-14,x:19,y:-117,R:-46},OP={P:-9,x:26,y:-117,R:-40};c0=c0||{...cur};
 msg=z<.2?'整条叼出来，顺势一仰':z<.4?'一口闷':'咽了';
 const A=z<.2?lerp(c0,UPB,ease(z/.2)):z<.36?lerp(UPB,OP,ease((z-.2)/.16)):z<.72?OP:lerp(OP,UP,ease((z-.72)/.4));body(s,A);
 s.k=z<.15?.06:z<.21?mix(.06,.6,ease((z-.15)/.06)):z<.33?.6:z<.39?mix(.6,0,ease((z-.33)/.06)):0;if(R){R.q=5+ease((z-.17)/.17)*(ln+BKL);if(z>.37)RP.shift()}
 s.tail+=7*sin(PI*cl(z/.3));const y=sin(PI*cl((z-.42)/.3));s.hc[1]+=3*y;s.gl=H-2.5*y;s.pf=.4*y;s.bl=Math.max(s.bl,.9*y);s.ex=.3;s.ey=-.2})};
// ---- 青蛙 ---- FG：st 0 没事、1 夹在嘴尖、2 往里咽、3 没了；v 往里走了多少；a 嘴尖、b 嘴根（这块屏幕里的坐标）；open 张嘴；cr 挣扎多厉害
const FG={st:0,v:0,a:[0,0],b:[0,0],cr:0,sw:0};
const FUP={P:-15,x:18,y:-117,R:-50},FOP={P:-9,x:27,y:-117,R:-42};
const bite=kind=>{let c0=null;const T1=.42,T2=.5,T3=.58,A0=reach(70,H-34),up=lerp(UP,A0,.55);return J(kind=='miss'?1.7:1.02,(u,b,s)=>{s.ex=.5;s.ey=.6;
 if(b<T1){msg='盯住青蛙';body(s,lerp(UP,up,ease(b/(T1-.04))));s.bw=1.5;return}
 if(b<T2){const v=(b-T1)/(T2-T1);msg='一啄';body(s,lerp(up,kind=='miss'?reach(72,H-4):A0,v*v));s.k=.5*sin(PI*Math.min(1,v*.9+.1));return}
 if(kind=='miss'){const z=b-T2;c0=c0||{...cur};msg=z<.35?'啄了个空':'咦，跑了';if(z<.12)s.hit=[z/.12,70];s.k=z<.08?.2*(1-z/.08):0;body(s,z<.16?c0:lerp(c0,z<.8?{P:6,x:46,y:-100,R:14}:UP,ease((z<.8?z-.16:z-.8)/.3)));s.ro=z>.3&&z<.8?20*sin(PI*(z-.3)/.5):0;return}
 if(!FG.st){FG.st=1;FG.v=0;FG.cr=0}
 if(b<T3){body(s,A0);s.k=.2;return}const z=b-T3;c0=c0||{...cur};msg='叼住了';s.k=.2;FG.cr=ease(z/.3);body(s,lerp(c0,HOLD,ease(z/.3)));s.tail+=6*sin(PI*cl(z/.3))})};
// 叼着：青蛙四条腿轮流蹬，乌鸦左右看看
const lookR=()=>{const D=3.4;return J(D,(u,t,s)=>{const K=[[0,0],[.08,0],[.17,-1],[.36,-1],[.47,1],[.68,1],[.8,0],[1,0]];let y=0;for(let i=1;i<K.length;i++)if(u<=K[i][0]){y=mix(K[i-1][1],K[i][1],ease((u-K[i-1][0])/(K[i][0]-K[i-1][0])));break}msg=u<.12?'叼着，它还在蹬腿':u<.8?'四处看看，有没有人抢':'没人，吃了';body(s,lerp(HOLD,{P:-1,x:38,y:-109,R:2},ease(u*7)*ease((1-u)*7)));s.ps=(y>0?46:74)*y;s.ex=.6;s.ey=.1;s.k=.2;FG.cr=1;s.hc[1]+=.9*sin(t*15);s.R+=1.6*sin(t*15+1);if(u>.24&&u<.27||u>.55&&u<.58)s.bl=1})};
// 往后一仰，松口，张大嘴，整只滑进去，脖子鼓两下
const down=()=>{let c0=null;return J(2.05,(u,z,s)=>{c0=c0||{...cur};const DN={P:2,x:42,y:-102,R:8};msg=z<.32?'往后一仰':z<.62?'一口闷':z<1.5?'有点大，脖子鼓了两下':'咽下去了';
 const A=z<.12?lerp(c0,DN,ease(z/.12)):z<.32?lerp(DN,FUP,ease((z-.12)/.2)):z<.5?lerp(FUP,FOP,ease((z-.32)/.18)):z<1.5?FOP:lerp(FOP,UP,ease((z-1.5)/.4));body(s,A);
 s.k=z<.24?.2:z<.3?mix(.2,.72,ease((z-.24)/.06)):z<.56?.72:z<.64?mix(.72,0,ease((z-.56)/.08)):0;FG.cr=z<.24?1-ease(z/.2):0;if(z>=.24&&FG.st==1)FG.st=2;if(FG.st==2){FG.v=ease((z-.24)/.32);if(z>.6)FG.st=3}
 const y=Math.max(sin(PI*cl((z-.68)/.34)),.8*sin(PI*cl((z-1.08)/.34)));s.hc[1]+=4*y;s.gl=H-3*y;s.pf=.65*y;s.bl=Math.max(s.bl,.9*y);s.tail+=8*sin(PI*cl((z-.1)/.35));s.ex=.3;s.ey=-.2})};
const eat=()=>{const j=throwJ();const R=R0();const left=R?(R.n.length-1)*R.l-R.q-17:-9;seq.unshift(left>-2?eat:gulp);return j};
// ───── 踩住，撕开
let ft=null;const FX=37,put2=(s,k,lift=0)=>{s.feet=[[BX[0],H,0],[mix(BX[1],FX,k),H-lift,lift*1.3]]};
const footX=()=>L2W({p:[me.x,GY],sx:face,gl:H},[FX+3,0])[0];
const layDown=()=>{const a={...cur};return J(.75,(u,t,s)=>{msg='低头把它按到地上';body(s,lerp(a,reach(70,H-5),ease(t/.55)));GRIP(s);drag(s);s.ex=.5;s.ey=.8})};
const stamp=()=>J(.62,(u,t,s,dt)=>{const v=t/.3;msg=t<.3?'抬脚':'一脚踩住！';body(s,reach(70,H-5));GRIP(s);const up=sin(PI*cl(v));put2(s,ease(v),18*up);s.th+=-2*up;if(t>=.3&&t-dt<.3){const R=R0(),x=footX(),N=R.n.length,i=Math.round((N-1)*.62);R.foot={i,x:R.n[i].x};R.fx=x;crumbs(3,x)}if(t>.3){const R=R0(),z=(t-.3)/.32;R.foot.x=mix(R.foot.x,R.fx,.2);s.gl=H+1.5*sin(PI*cl(z*2));s.hit=[cl(z),FX]}});
const rip=()=>{let kB=null;return J(2.05,(u,t,s,dt)=>{const T1=1.35,R=R0(),A=reach(70,H-5),B={P:4,x:46,y:-92,R:8};let k;if(t<T1){const p=t/T1*3,i=Math.floor(p),z=p-i;k=mix(i*.3,Math.min(1,i*.3+.42),ease(z/.5))-(i<2?.1*ease((z-.6)/.4):0);msg=i<2?'嘴咬紧往上拽，脚下踩死':'再使劲……';k=cl(k);const av=R.foot?(R.foot.i*R.l-R.q)*1.07:99;for(let g=0;g<60;g++){body(s,lerp(A,B,k));const z=inBeak(s,1);if(k<=0||Math.hypot(z[0]-R.foot.x,z[1]-GY+1.6)<=av)break;k-=.02}kB={...cur};s.th+=1.2*sin(t/.02);s.hc[0]+=.9*sin(t/.021);s.bw=2;s.tail-=8*k}else{const z=t-T1;if(t-dt<T1&&R&&R.foot){const i=R.foot.i,n2=R.n.splice(i+1);const j=R.n[i];RP.push(mkRope([{...j},...n2],R.l,R.s0+i*R.l,{p0:-9,a:R.a*.55,cut0:1,cut1:R.cut1,foot:{i:0,x:R.foot.x}}));R.foot=null;R.cut1=1;R.a*=.45;crumbs(2,j.x)}msg='扯断了！';const b={P:-9,x:27,y:-115,R:-16};body(s,z<.12?lerp(kB,b,ease(z/.12)):lerp(HOLD,b,Math.exp(-(z-.12)/.2)*cos((z-.12)/.1)))}put2(s,1);GRIP(s);s.ex=.5;s.ey=t<T1?.7:.2})};
const keep=f=>()=>{const j=f(),st=j.step;j.step=(t,d)=>{const s=st.call(j,t,d);put2(s,1);const B=RP[1];if(B)B.a*=1-.25*d;return s};return j};
const eatHalf=()=>{const j=keep(()=>throwJ('先吃这半截'))(),R=R0(),left=(R.n.length-1)*R.l-R.q-17;seq.unshift(left>-2?eatHalf:keep(gulp));return j};
const second=()=>J(1.25,(u,t,s,dt)=>{const R=R0(),A=reach(FX+6,H-4);msg=t<.6?'低头，咬住脚下那半截':'松脚，叼起来';const g=.55;if(t<g)body(s,lerp(UP,A,ease(t/.5)));else body(s,lerp(A,HOLD,ease((t-g-.12)/.45)));s.k=t<.4?.3*ease(t/.3):mix(.3,.07,ease((t-.4)/.12));if(t>=g&&t-dt<g&&R){R.held=1;R.q=8;R.foot=null}const b=ease((t-g-.15)/.3);put2(s,1-b,10*sin(PI*b))});
const calm=(d,m)=>J(d,(u,t,s)=>{msg=m;body(s,UP)}),abs=Math.abs;

return{bodyOf(P,M,L,ct,wf){const a=WM.L0,b=WM.dir;WM.L0=L;WM.dir='head';const o=body2(P,M,1,ct,0,0,0,wf);WM.L0=a;WM.dir=b;return o},
FG,save(){if(FG.st!=1)return null;const at=[...FG.a];FG.st=0;let c0={...cur};job=null;seq=[()=>J(1.15,(u,t,s)=>{msg=t<.6?'“嘎！”一张嘴，青蛙掉了':'低头找了找';const U2={P:-6,x:33,y:-114,R:-12},LK={P:8,x:47,y:-97,R:24};body(s,t<.14?lerp(c0,U2,ease(t/.14)):t<.6?U2:lerp(U2,LK,ease((t-.6)/.3)));s.k=t<.09?mix(.2,.62,ease(t/.09)):t<.42?.62:mix(.62,0,ease((t-.42)/.14));s.pf=.5*ease(t*6)*ease((.7-t)*4);s.ex=.5;s.ey=t>.6?.7:0;if(t>.85)s.ro=14*sin((t-.85)*14)}),()=>calm(.5,'算了，接着溜达'),()=>{C.act='';return null}];return at},frogPlan(kind,X){SC=me.sc;FG.st=0;FG.v=0;const sd=me.x<X()?1:-1,tx=abs(L2W({p:[0,GY],sx:1,gl:H},[70,0])[0]),at=()=>inW(X()-sd*tx);cnt('青蛙');return[()=>sd!==face?flip(sd):null,()=>abs(at()-me.x)>30?walk(inW(at()-sd*22)):null,()=>abs(at()-me.x)>2?walk(at()):null,()=>sd!==face?flip(sd):null,()=>{cur={...UP};return bite(kind)},...(kind=='miss'?[]:[...(kind=='hold'?[lookR]:[]),down]),()=>{log(kind=='miss'?'乌鸦扑空了，青蛙跑了':'乌鸦把青蛙吃了');return calm(.6,'接着溜达')}]},
nip(dd){SC=me.sc;Object.assign(WM,{hole:0,em:0,stub:0,q:5,dir:'head',ct:1});RP=[];bits=[];log('乌鸦一口闷了条小蚯蚓');cnt('小蚯蚓');const d=dd||(me.x+face*95<20||me.x+face*95>ww-20?-face:face);return[()=>d!==face?flip(d):null,()=>{cur={...UP};return nip()},()=>{RP=[];return calm(.5,'接着溜达')}]},
miss(){SC=me.sc;Object.assign(WM,{hole:0,em:0,stub:0});RP=[];bits=[];return[()=>{cur={...UP};return tug(0)},()=>calm(.6,'算了，接着溜达')]},
plan(only,dd){const r=p=>Math.random()*100<p,kind=only||(r(Q.snap)?'snap':!r(Q.live)?'dead':r(Q.stomp)?'stomp':'shake');SC=me.sc;Object.assign(WM,{hole:0,em:0,D:0,q:9,a:0,stub:0,ct:1,back:0,st:0,L0:Q.len*50,dir:Math.random()<.5?'head':'tail'});RP=[];bits=[];log('乌鸦拽出一条蚯蚓');cnt('蚯蚓');const d=dd||(me.x+face*95<20||me.x+face*95>ww-20?-face:face);
 const o=[()=>d!==face?flip(d):null,()=>{cur={...UP};return tug(kind)}];if(kind=='shake')o.push(()=>watch(1.5,'蚯蚓劲很大，把头拽得一歪一歪'),...Array.from({length:Q.sets},(_,i)=>()=>shakeJ(i,Q.sets)),()=>watch(.5,'不动了'),()=>peek('歪头确认一下'),eat);
 else if(kind=='dead')o.push(()=>watch(.5,'软塌塌挂着'),()=>peek('歪头看看，不动了'),eat);else if(kind=='snap')o.push(()=>watch(.6,'嘴里只剩半截'),lookHole,eat);
 else o.push(()=>watch(1.1,'还挺有劲，换个办法'),layDown,stamp,rip,eatHalf,second,eat);o.push(()=>{WM.hole=0;RP=[];return calm(.8,'接着溜达')});return o},
get on(){return WM.hole||RP.length||bits.length||WM.stub>0},step(d,s){if(s){WM.bk=d2=>beakAt(s,d2);if(FG.st){FG.a=beakAt(s,2);FG.b=beakAt(s,BKL*.86)}}if(!this.on)return;const f=F;use(SC);wormStep(d);use(f)},reset(){WM.hole=0;WM.stub=0;RP=[]},
draw(){if(!this.on||!WM.bk||!scr[SC])return'';const f=F;use(SC);const h=wormDraw()+bitsDraw(),o=g2(OX,OY,`<g clip-path="url(#flc)">${h}</g>`),c=`<clipPath id="flc"><rect x="-200" y="-400" width="${ww+400}" height="${GY+400}"/></clipPath>`;use(f);return c+o}}})();
const Hide=(()=>{const Q={digs:3,rakes:3,pats:2,neck:64},H1={on:0,r:0,w:0,s:0,keep:0,at:0};
const Sd={x:0,y:0,st:0,q:.9,vx:0,vy:0,k:1},Hl={x:0,d:0,m:0,cv:0,fl:0,op:0,al:1,n:0};let bits=[];// st 0 地上 1 嘴里 2 坑里 3 没了
const crumbs=(x,k,dir=0,v=1)=>{for(let i=0;i<k;i++)bits.push({x:x+rnd(-3,3),y:GY-1,vx:(dir*rnd(20,70)+rnd(-22,22))*v,vy:-rnd(30,95)*v,r:rnd(.6,1.4),t:0})};
function wstep(d){if(Hl.op){Hl.cv=Math.max(0,Hl.cv-d*5);if(Hl.cv<=0)Hl.op=0}if(Hl.fade){Hl.al=Math.max(0,Hl.al-d/2.5);if(!Hl.al)clear()}if(Hl.gr){Hl.gr+=d;if(Hl.gr>7&&(Hl.m=Math.max(0,Hl.m-d/12))<=0)clear()}if(Hl.back>0&&(Hl.back-=d)<=0){Hl.back=0;Hl.op=0;Hl.busy=0;Hl.cv=.01}if(Hl.cv>0&&Hl.cv<1&&!Hl.busy&&!Hl.op&&H1.on)Hl.cv=Math.min(1,Hl.cv+d*1.6);for(const b of bits){b.t+=d;b.vy+=700*d;b.x+=b.vx*d;b.y+=b.vy*d;if(b.y>GY-1){b.y=GY-1;b.vy*=-.2;b.vx*=.55}}bits=bits.filter(b=>b.t<1.6)}
const seedPos=s=>{if(Sd.st==1){const p=inBeak(s,Sd.q);Sd.x=p[0];Sd.y=p[1]}};
function draw2(){let a='',b='';const x=Hl.x,m=Hl.m,cv=Hl.cv;
 // 坑：挖出来的土堆在两边，中间凹一点；盖上以后是一个小鼓包
 if(m>.02){const h=(3.1*m*(1-cv)+4.1*cv)*(1-.86*Hl.fl),w=(8.5+3*m)*(1+.4*Hl.fl);const mid=mix(-.6*m,1,cv);a+=`<g opacity="${Hl.al.toFixed(2)}"><path d="M${n(x-w)} ${GY+1}C${n(x-w*.7)} ${n(GY-h*.6)} ${n(x-w*.52)} ${n(GY-h)} ${n(x-w*.3)} ${n(GY-h*mix(.75,1,cv))}Q${n(x)} ${n(GY-h*mid*1.12)} ${n(x+w*.3)} ${n(GY-h*mix(.75,1,cv))}C${n(x+w*.52)} ${n(GY-h)} ${n(x+w*.7)} ${n(GY-h*.6)} ${n(x+w)} ${GY+1}Z" fill="#7a5236" stroke="#5b3a25" stroke-width=".7" stroke-linejoin="round"/>`;for(const[u,v,r]of[[-.55,.42,.75],[-.2,.62*mix(.3,1,cv),.6],[.25,.66*mix(.3,1,cv),.8],[.58,.4,.6]])a+=`<circle cx="${n(x+u*w)}" cy="${n(GY-h*v)}" r="${(r*(1-.5*Hl.fl)).toFixed(2)}" fill="#9a6d49"/>`;a+='</g>'}
 if(Sd.st<3&&!(Sd.st==2&&cv>.75)){const s=`<circle cx="${n(Sd.x)}" cy="${n(Sd.y)}" r="${n(2.7*Sd.k)}" fill="${Sd.l?'#a98f63':'#8a4f2a'}" stroke="${Sd.l?'#6b5632':'#4f2c14'}" stroke-width=".7"/><circle cx="${n(Sd.x-.8)}" cy="${n(Sd.y-.9)}" r=".65" fill="#C98E5E"/>`;if(Sd.st==2)a=s+a;else b+=s}
 return[b+a,bits.map(b=>`<circle cx="${n(b.x)}" cy="${n(b.y)}" r="${n(b.r)}" fill="#7d5638" opacity="${cl((1.6-b.t)*3).toFixed(2)}"/>`).join('')]}
const HOLD={P:-3,x:37,y:-109,R:2},grip=s=>{if(Sd.st==1&&!(s.k>.06))s.k=.06};
const to=(A,d,txt,f)=>{const a={...cur};return J(d,(u,t,s,dt)=>{msg=txt;body(s,lerp(a,A,ease(u)));grip(s);f&&f(s,u,t,dt)})};
const calm=(d,m)=>J(d,(u,t,s)=>{msg=m;body(s,Sd.st==1?HOLD:UP);grip(s)});
const pickUp=()=>{const lx=lxOf(Sd.x),A=reach(lx,H-4);return J(.95,(u,t,s,dt)=>{msg='捡起一颗种子';body(s,t<.42?lerp(UP,A,ease(t/.4)):lerp(A,HOLD,ease((t-.52)/.4)));s.k=t<.42?.34*ease(t/.3):mix(.34,.06,ease((t-.42)/.1));s.ey=.7*(t<.5);if(t>=.5&&t-dt<.5){Sd.st=1;Sd.q=.93}})};
// 看看左右，再抬眼看一下屏幕外的你
const wary=(txt,you)=>{const D=you?2.5:1.5,a={...cur};return J(D,(u,t,s)=>{msg=txt;const K=[[0,0],[.1,-1],[.3,-1],[.38,1],[.58,1],[.66,0],[1,0]];let y=0;for(let i=1;i<K.length;i++)if(u<=K[i][0]){y=mix(K[i-1][1],K[i][1],ease((u-K[i-1][0])/(K[i][0]-K[i-1][0])));break}body(s,lerp(lerp(a,HOLD,ease(u*6)),{P:4,x:39,y:-102,R:4},ease(u*7)*ease((1-u)*7)));s.ps=(y>0?74:58)*y;s.ex=.5;s.bw=1.5;grip(s);if(you&&u>.66){const v=ease((u-.68)/.08)*ease((1-u)/.06);s.ps=46*v;s.ro=-10*v;s.ex=0;s.ey=-.1;s.ll=.35*v;msg='瞟你一眼：没在看吧？'}})};
const carry=x1=>{const j=walk(x1),st=j.step;j.step=(t,d)=>{const s=st.call(j,t,d);msg='叼着找个地方';s.hc[1]+=1;grip(s);s.pf=.1;return s};return j};
// 坑在嘴前面 LX 处
const LX=62,holeAt=()=>L2W({p:[me.x,GY],sx:face,gl:H},[LX,0])[0];
// 先把种子放在旁边，啄坑
const setDown=()=>{const A=reach(LX+15,H-4);Hl.x=holeAt();return J(.85,(u,t,s,dt)=>{msg='先放在旁边';body(s,t<.42?lerp(HOLD,A,ease(t/.42)):lerp(A,reach(LX,H-22),ease((t-.5)/.35)));grip(s);if(t>.42)s.k=.3*(1-ease((t-.5)/.2));if(t>=.46&&t-dt<.46){Sd.st=0;Sd.y=GY-2.7;Sd.x=L2W({p:[me.x,GY],sx:face,gl:H},[LX+15,0])[0]}s.ey=.8})};
const dig=()=>{const N=Q.digs,a={...cur},D=.46;return J(N*D+.15,(u,t,s,dt)=>{const i=Math.min(N-1,Math.floor(t/D)),z=(t-i*D)/D,up=reach(LX,H-24),dn=reach(LX,H+1.5);msg='啄个小坑';const k=z<.3?1-Math.pow(1-z/.3,2)*1:1;const v=t>N*D?0:z<.34?0:z<.46?Math.pow((z-.34)/.12,2):z<.62?1:1-ease((z-.62)/.38);const B=lerp(up,dn,v);body(s,i==0&&z<.34?lerp(a,B,ease(z/.34)):B);s.ey=.9;s.k=.05;const h=D*(i+.46);if(t>=h&&t-dt<h){Hl.m=(i+1)/N;crumbs(Hl.x,5);s.hit=[0,LX]}if(z>=.46&&z<.8)s.hit=[(z-.46)/.34,LX];if(z>.46&&z<.62){const w=(z-.46)/.16;s.hc[0]+=2.2*sin(w*2*PI);s.R+=5*sin(w*2*PI)}})};
// 叼起种子，按进坑里，往下顶两下
const putIn=()=>{const a={...cur},P1=reach(LX+15,H-4),up=reach(LX,H-20),dn=reach(LX,H-1);return J(2.05,(u,t,s,dt)=>{let A;if(t<.35){A=lerp(a,P1,ease(t/.33));msg='叼起种子'}else if(t<.75)A=lerp(P1,up,ease((t-.4)/.33));else if(t<1)A=lerp(up,dn,ease((t-.75)/.22));else{const z=(t-1)/.85,v=Math.abs(sin(z*2*PI))*.32;A=lerp(dn,up,z<1?v:0);msg='塞进坑里，往下顶两下'}body(s,A);s.ey=.9;s.k=t<.3?.3*ease(t/.25):t<.4?mix(.3,.06,ease((t-.3)/.1)):t<1?.06:.05;if(t>=.38&&t-dt<.38){Sd.st=1;Sd.q=.95}if(t>=1&&t-dt<1){Sd.st=2;Sd.x=Hl.x;Sd.y=GY-1.2}if(t>1.05&&t<1.85){const z=(t-1)/.85;Sd.y=GY-mix(1.2,-1.4,z);if(Math.abs(sin(z*2*PI))<.12&&t-dt<1.9&&Math.random()<.2)crumbs(Hl.x,1)}})};
// 用嘴横着扒土
const rake=()=>{const N=Q.rakes,a={...cur},D=.56;return J(N*D,(u,t,s,dt)=>{msg='用嘴把土扒过来盖上';const i=Math.min(N-1,Math.floor(t/D)),z=(t-i*D)/D,far=i%2?LX-14:LX+15,sg=i%2?1:-1,A0=reach(far,H-15),A1=reach(far,H-1.5),A2=reach(LX-sg*-1,H-2),A=z<.25?lerp(i?reach(LX,H-14):a,A0,ease(z/.25)):z<.36?lerp(A0,A1,ease((z-.25)/.11)):z<.7?lerp(A1,A2,ease((z-.36)/.34)):lerp(A2,reach(LX,H-14),ease((z-.7)/.3));body(s,A);s.k=.04;s.ey=.9;s.ro=14*sg*sin(PI*cl((z-.3)/.45));if(z>.38&&z<.68&&Math.random()<dt*40)crumbs(mix(Hl.x+(far-LX)*S,Hl.x,(z-.36)/.34),1,sg*face,.7);if(z>.4)Hl.cv=Math.max(Hl.cv,(i+ease((z-.4)/.3))/N)},()=>{Hl.cv=1;Sd.st=2})};
const pat=()=>{const N=Q.pats;if(!N)return null;const D=.3,a={...cur},up=reach(LX,H-17,0,70),dn=reach(LX,H-8.5,0,70);return J(N*D+.1,(u,t,s,dt)=>{msg='拍实';const z=(t%D)/D,v=t>N*D?0:sin(PI*z);body(s,lerp(t<D*.5?lerp(a,up,ease(t/D*2)):up,dn,v));s.ey=.9;Hl.sq=v;const h=D*(Math.floor(t/D)+.5);if(t>=h&&t-dt<h)crumbs(Hl.x,2,0,.6)})};
const admire=()=>{const a={...cur};return J(1.5,(u,t,s)=>{msg='歪头看看，藏好了';const k=ease(u*5)*ease((1-u)*4);body(s,lerp(lerp(a,UP,ease(u*4)),{P:7,x:47,y:-97,R:22},k));s.ro=34*k*(u<.5?1:mix(1,-1,ease((u-.45)/.15)));s.ps=16*k;s.ey=.5*k})};
const digUp=()=>{const N=2,a={...cur},D=.5;return J(N*D+.1,(u,t,s,dt)=>{msg='就是这儿，扒开';const i=Math.min(N-1,Math.floor(t/D)),z=(t-i*D)/D,sg=i%2?-1:1,A0=reach(LX,H-14),A1=reach(LX,H-1),A2=reach(LX+13*sg,H-5),A=z<.3?lerp(i?A0:a,A1,ease(z/.3)):z<.65?lerp(A1,A2,ease((z-.3)/.35)):lerp(A2,A0,ease((z-.65)/.35));body(s,A);s.ey=.9;if(z>.3&&z<.65){if(Math.random()<dt*45)crumbs(Hl.x,1,sg*face,1);Hl.cv=Math.min(Hl.cv,1-(i+ease((z-.3)/.35))/N)}},()=>{Hl.cv=0;Sd.st=2;Sd.x=Hl.x;Sd.y=GY-1.5})};
const takeOut=()=>{const A=reach(LX,H-2),a={...cur};return J(.95,(u,t,s,dt)=>{msg='找到了！';body(s,t<.35?lerp(a,A,ease(t/.33)):lerp(A,HOLD,ease((t-.45)/.4)));s.k=t<.35?.3*ease(t/.25):mix(.3,.06,ease((t-.35)/.1));if(t>=.42&&t-dt<.42){Sd.st=1;Sd.q=.95;crumbs(Hl.x,4)}})};
const toss=()=>{const DN={P:0,x:41,y:-103,R:6},UPB={P:-12,x:21,y:-117,R:-34},FW={P:0,x:44,y:-112,R:-20};return J(1.25,(u,t,s)=>{msg=t<.45?'头一甩，松口，嘴往前一套':'咽下去';const A=t<.14?lerp(HOLD,DN,ease(t/.14)):t<.27?lerp(DN,UPB,ease((t-.14)/.13)):t<.41?lerp(UPB,FW,ease((t-.27)/.14)):lerp(FW,UP,ease((t-.6)/.5));body(s,A);s.k=t<.24?.06:t<.3?mix(.06,.6,ease((t-.24)/.06)):t<.38?.6:.6*(1-ease((t-.38)/.07));if(t>.27)Sd.q=mix(.93,.05,ease((t-.27)/.13));if(t>.42)Sd.st=3;const y=sin(PI*cl((t-.5)/.3));s.hc[1]+=3*y;s.pf=.4*y;s.bl=Math.max(s.bl,.85*y)})};
const alarm=()=>{const a={...cur};return J(.9,(u,t,s)=>{msg='谁动了我的种子？';const k=ease(u*6)*ease((1-u)*5);body(s,lerp(lerp(a,UP,ease(u*5)),{P:8,x:49,y:-95,R:26},k));s.ex=.9;s.ey=.6*k;s.pf=.4*k;s.ro=14*k*sin(t*7)})};
// 瞪你一眼，叫两声
const glare=N=>{const a={...cur};return J(1.1+.42*N,(u,t,s)=>{const D=1.1+.42*N,v=ease(t/.22)*ease((D-t)/.25);msg='瞪你一眼：别动我的东西';body(s,lerp(a,{P:2,x:38,y:-106,R:4},ease(t/.3)));s.ps=44*v;s.ll=.3*v;s.pf=.5*v;s.bw=2.5*v;const c=(t-.5)/.42,i=Math.floor(c);if(c>=0&&i<N){const z=c-i;s.k=.9*ease(z/.2)*(1-ease((z-.55)/.25));s.hc[0]+=4*s.k;s.tail-=5*s.k}})};
// 站上去，两脚交替踩平
const onTop=()=>{wm='站到土包上';return walk(Hl.x+S*.5)};
const stomp=()=>{const N=8,D=.27;return J(N*D+.25,(u,t,s,dt)=>{msg='两只脚换着踩，踩平它';body(s,{P:5,x:41,y:-101,R:18});s.ey=.9;s.pf=.3;const h=9*(1-.86*Hl.fl),i=Math.floor(t/D),z=(t-i*D)/D,on=i<N;const lift=on?(z<.62?sin(PI*z/.62*.5)*16:16*(1-Math.pow((z-.62)/.2,2))):0,L=Math.max(0,z<.82?lift:0);s.gl=H;s.p=[me.x,GY-h*S];s.feet=[0,1].map(j=>[[-2,13][j],H-(on&&j==i%2?L:0),on&&j==i%2?L*1.2:0]);const dn=on&&z>.8?sin(PI*(z-.8)/.2):0;s.by=0;s.th+=(i%2?1:-1)*2.2*(on?sin(PI*z):0);s.hc[1]+=3*dn;s.tail+=5*dn;const q0=D*(i+.82);if(on&&t>=q0&&t-dt<q0){Hl.fl=(i+1)/N;crumbs(Hl.x,4,i%2?1:-1,.8)}},()=>{Hl.fl=1;Sd.st=3;Hl.fade=1;H1.on=0;log('小土包被踩平了，种子也没了')})};

function clear(){Object.assign(Hl,{m:0,cv:0,fl:0,op:0,al:1,n:0,fade:0,busy:0,req:0,gr:0,back:0});if(Sd.st!=1)Sd.st=3;H1.on=0}
Sd.st=3;const DX=S*(LX-6.5),okH=h=>h>60&&h<ww-60&&Math.abs(h-ww/2)>75&&!Nt.inP(h)&&!plants.some(p=>p.sc===F&&Math.abs(PM.pos(p)[0]-h)<75);
const spotH=x0=>{for(let i=0;i<30;i++){const d=i%2?-face:face,x1=x0+d*rnd(60,90+i*8);if(x1>30&&x1<ww-30&&okH(x1+d*DX))return[x1,d]}return null};
const atHole=()=>{const d=Hl.x>ww/2?(Hl.x-DX>me.x?1:me.x>Hl.x+DX&&Hl.x+DX<ww-26?-1:1):(me.x>Hl.x+DX?-1:Hl.x-DX>26?1:-1);return[Hl.x-d*DX,d]};
return{H:H1,Hl,Sd,clear,get busy(){return Hl.m>0||Sd.st<3},live:()=>H1.on&&!Hl.op&&!Hl.busy&&!Hl.fade,
can:()=>E.veg&&!H1.on&&!(Hl.m>0)&&Sd.st==3&&PM.alive(me.sc)<2&&seeds.some(s=>s.stuck&&!s.wall&&!s.end&&!s.gone&&!s.toy&&!s.dark&&s.sc===me.sc),
plan(){const L=seeds.filter(s=>s.stuck&&!s.wall&&!s.end&&!s.gone&&!s.toy&&!s.dark&&s.sc===me.sc).sort((a,b)=>Math.abs(a.x-me.x)-Math.abs(b.x-me.x)),g=S*(66-6.5);let sd=null,x0=0,d=1,sp=null;for(const s of L.slice(0,8)){for(const e of[s.x>=me.x?1:-1,s.x>=me.x?-1:1]){const x=s.x-e*g;if(x>28&&x<ww-28){sd=s;x0=x;d=e;break}}if(sd)break}if(!sd)return[];
 const ab=()=>{seq=[];return null};
 return[...goSide(x0,d,'看中一颗种子'),()=>{if(!seeds.includes(sd)||sd.end||sd.gone)return ab();sp=spotH(me.x);if(!sp)return ab();sd.gone=sd.dead=1;Object.assign(Hl,{sc:me.sc,m:0,cv:0,fl:0,op:0,al:1,n:0,fade:0,busy:0,req:0,gr:0,back:0});Object.assign(Sd,{st:0,q:.9,k:1,x:sd.x,y:GY-2.7,l:sd.l});cur={...UP};log('乌鸦叼起一颗种子，想藏起来');return pickUp()},()=>wary('左右看看有没有人',0),()=>sp[1]!==face?(()=>{const j=flip(sp[1]),st=j.step;j.step=(t,q0)=>{const s=st.call(j,t,q0);grip(s);return s};return j})():null,()=>carry(sp[0]),()=>wary('再确认一遍',1),setDown,dig,putIn,rake,()=>{Object.assign(H1,{on:1,r:0,w:0,s:0,keep:Math.random()<.3,at:clk+rnd(50,200)});log('乌鸦把种子埋好了');cnt('藏种子');return pat()},admire,()=>wary('装作什么都没发生',0),()=>{C.big=clk;return null}]},
// 还记得：回来挖出来吃
back(){H1.keep=0;const[x,d]=atHole();return[...goSide(inW(x),d,'走回来找'),()=>{if(!H1.on){seq=[];return null}Hl.busy=1;const j=admire(),f=j.step;j.step=(t,q0)=>{const s=f.call(j,t,q0);msg='歪头想想，是这儿吧';return s};return j},digUp,takeOut,()=>{H1.on=0;log('乌鸦记得藏在哪，挖出来吃了');return toss()},()=>{Hl.fade=1;return null}]},
// 你点开土包
poke(){if(!H1.on||Hl.m<.9||Hl.cv<.98||Hl.op||Hl.busy||Hl.fade||Sd.st!=2)return false;const f=F;use(Hl.sc);Hl.op=1;Hl.busy=1;Sd.x=Hl.x;Sd.y=GY-1.6;crumbs(Hl.x,8,1,1.1);crumbs(Hl.x,8,-1,1.1);use(f);if(!E.crow||Rite.on||C.off||resting)Hl.back=10;else{Hl.n++;Hl.req=1;log('小土包被挖开了')}return true},
cover(){const last=Hl.n>=3,[x,d]=atHole();return[...goSide(inW(x),d,'乌鸦急忙赶过来'),()=>{cur={...UP};return alarm()},rake,pat,...(last?[()=>glare(1),onTop,stomp,()=>{const a={...cur};Hl.req=0;return J(1,(u,t,s)=>{msg='踩平了，这地方不要了';body(s,lerp(a,UP,ease(u*3)));s.p=[me.x,GY];s.ro=14*sin(PI*u)})}]:[()=>{Hl.req=0;Hl.busy=0;return glare(Hl.n)}])]},
abort(){if(!H1.on&&(Sd.st<3)){const x=Sd.st==2?Hl.x:Sd.x;if(Sd.st==1||Sd.st==0||Sd.st==2)seeds.push({sc:Hl.sc,x:Math.max(3,Math.min(scr[Hl.sc].w-3,x)),y:Sd.st==1?Math.min(Sd.y,scr[Hl.sc].h-1):scr[Hl.sc].h,vx:0,vy:0,l:Sd.l,g:0,fall:30,ph:rnd(0,6),age:0,r:0,from:null,stuck:Sd.st==1?0:1,wall:0});Sd.st=3;if(Hl.m>0)Hl.fade=1}else if(H1.on&&Sd.st==1)Sd.st=3,H1.on=0,Hl.fade=1},
grow(){H1.on=0;Sd.st=3;Hl.gr=1},lose(){H1.on=0;Sd.st=3;Hl.fade=1},put(sc,x,l,o){clear();Object.assign(Hl,{sc,x,m:1,cv:1,n:o.n||0});Object.assign(Sd,{st:2,x,y:scr[sc].h-1.2,k:1,l});Object.assign(H1,{on:1,r:o.r||0,w:o.w||0,s:o.s||0,keep:!!o.keep,at:clk+rnd(30,150)})},
hit(x,y){const s=scr[Hl.sc];return!!s&&H1.on&&Hl.m>.9&&Hl.cv>.98&&!Hl.busy&&Math.abs(x-s.x0-Hl.x)<15&&y>s.y0+s.h-13&&y<=s.y0+s.h+2},
seed(s){if(Sd.st==1)seedPos(s)},step(d){if(Hl.sc==null)return;const f=F;use(Hl.sc);wstep(d);use(f)},draw(){if(Hl.sc==null||!scr[Hl.sc]||!(Hl.m>0)&&Sd.st>2&&!bits.length)return['',''];const f=F;use(Hl.sc);const r=draw2(),o=[g2(OX,OY,`<g clip-path="url(#hlc)">${r[0]}</g>`)+`<clipPath id="hlc"><rect x="-200" y="-400" width="${ww+400}" height="${GY+400}"/></clipPath>`,g2(OX,OY,r[1])];use(f);return o},holding:()=>Sd.st==1}})();
// ================== 蚯蚓：从四条边钻出来 ==================
// sf：0 底边、1 左墙、-1 右墙、2 顶边。每条蚯蚓在自己那条边的坐标里算：p 沿着边（底、顶是横坐标，墙是离底边多高），h 是离边多远；画的时候再转过去
// 一条路线：洞里竖着 → 拱出来 → 贴着边走 → 拱起来 → 钻下去。身上每一点只记自己在路线上走到哪儿（q，0 是洞口）
const Cr=(()=>{const abs=Math.abs;let YG=2.3,L=56,SP=11,TK=.92,LB=56,SB=11,TB=.92,ZG=1,ZH=1,WS=[],holes=[],bits=[],lf=null,soil=[],muds=[],live=null,plan=[],rT=180,cd=0,slime=new Map(),slT=0,tgt=null;
const AR=(()=>{const o=[[0,0]];let x=0,y=0,a=0;for(let i=0;i<200;i++){a=Math.min(2.05,a+.105);x+=sin(a)*.5;y+=cos(a)*.5;if(a>PI/2&&y<YG+3.2)a=Math.max(PI/2,PI/2+.5*Math.max(0,(y-YG)/3.2)-.105);if(a>PI/2-.2&&y<=YG+.06){o.push([x,YG]);break}o.push([x,y])}return o})(),A1=(AR.length-1)*.5,AX1=AR[AR.length-1][0];let A=A1,AX=AX1,ED=AX1+4.4;
// 大小两号：小的长三分之一、粗一半，别的一律照旧。算哪条就先 siz(哪条)
const siz=w=>{const k=w&&w.small;ZG=k?.5:1;ZH=k?.42:1;L=k?LB/3:LB;SP=k?SB*.62:SB;TK=k?TB*.5:TB;YG=2.3*ZG;A=A1*ZG;AX=AX1*ZG;ED=AX+4.4*ZG};
const arc=q=>{if(q<=0)return[0,q];q/=ZG;const i=Math.min(AR.length-2,Math.floor(q*2)),t=Math.min(1,q*2-i);return[mix(AR[i][0],AR[i+1][0],t)*ZG,mix(AR[i][1],AR[i+1][1],t)*ZG]};
const at=(q,D)=>{if(q<=A)return arc(q);if(q<=A+D)return[AX+q-A,YG];const e=q-A-D,RR=4.4*ZG,a=Math.min(PI/2,e/RR);return[AX+D+RR*sin(a),YG-RR*(1-cos(a))-Math.max(0,e-RR*PI/2)]};
// 边上的坐标 → 这块屏幕里的坐标（先 use 好屏幕）
const xy=(sf,p,h)=>sf==0?[p,GY-h]:sf==2?[p,h]:sf==1?[h,GY-p]:[ww-h,GY-p];
const len=sf=>sf==1||sf==-1?GY:ww;
const crumb=(w,p,k,v=1)=>{for(let i=0;i<k;i++){const q=xy(w.sf,p+rnd(-4,4),1.5),up=w.sf==0;bits.push({sc:w.sc,x:q[0],y:q[1],vx:rnd(-24,24)*v+(w.sf==1?14:w.sf==-1?-14:0),vy:up?-rnd(25,80)*v:rnd(-12,20),r:rnd(.6,1.3),t:0})}};
const hole=(w,p,g=0)=>{const h={sc:w.sc,sf:w.sf,x:p,m:g,t:0,on:1,z:w.small?.58:1};holes.push(h);w.hs.push(h);return h};
const wet=(i,x,m=0)=>{const P=Nt.Pd;return P.st>0&&P.g>.03&&P.sc===i&&abs(x-P.x)<Nt.RX()+m};
const slimy=(i,sf,p)=>{const k=Math.round(p/12);for(let j=-1;j<=1;j++)if(clk-(slime.get(i+'|'+sf+'|'+(k+j))??-1e9)<180)return true;return false};
const onG=()=>!me.out&&!me.wl&&!(C.m=='b'&&OC.ground().wall)&&(!snap||!snap.p||GY-snap.p[1]<30);
// 这个位置能不能出：返回份数，0 就是一定不出
function odds(i,sf,p,me0){use(i);const n0=len(sf);if(p<60||p>n0-60)return 0;if(sf==1||sf==-1){if(!PM.solid(sf,GY-p)||!PM.solid(sf,GY-p-40)||!PM.solid(sf,GY-p+40))return 0}else if(sf==2&&nbr(p,-60)>=0)return 0;
 if(slimy(i,sf,p)||Bz.near(i,sf,p))return 0;if(WS.some(w=>w!==me0&&w.sc===i&&w.sf===sf&&abs(w.x-p)<70))return 0;if(sn.st!='gone'&&sn.sc===i&&(sn.surf||0)===sf&&abs((sf==1||sf==-1?sn.h:sn.x)-p)<110)return 0;
 if(sf==0){const P=Nt.Pd;if(P.st&&P.sc===i&&abs(p-P.x)<P.w*25+14)return 0;if(!me.out&&me.sc===i&&abs(me.x-p)<130)return 0;if(Hide.H.on&&Hide.Hl.sc===i&&abs(Hide.Hl.x-p)<40)return 0;if(Rite.on&&RS===i&&abs(p-ww/2)<170)return 0}
 let k=1;for(const q of plants){if(q.sc!==i||q.cut||PM.isCorner(q))continue;const wl=q.wall||0;if(wl!==sf)continue;const a=PM.pos(q),d=abs((wl?GY-a[1]:a[0])-p);if(d<24)return 0;if(d<110)k=Math.max(k,q.w>.3||PM.doomed(q)?3:2)}
 if(Nt.lit(i,sf,p)>.05)k*=.2;return k}
const vegBy=(i,x,r)=>plants.find(p=>p.sc===i&&!p.wall&&p.mode=='grow'&&!PM.doomed(p)&&p.t>.75&&abs(PM.pos(p)[0]-x)<r);
const mk=(i,sf,x,o)=>{const w={sc:i,sf,x,d:Math.random()<.5?-1:1,st:'rise',t:0,T:rnd(0,20),o:0,Q:-6,D:0,ph:0,lift:0,sq:0,c:1,out:0,kind:'peek',seed:rnd(0,9),small:Math.random()*100<RULE.small,look:rnd(1.8,4),h1:sf==2?rnd(8,10):rnd(6,8),lean:.2,wait:0,next:rnd(3,6),mv:0,wt:0,hs:[],...o};if(w.small){w.h1*=.42;w.ph0=1}siz(w);WS.push(w);hole(w,x);return w};
// 平时来一条。o：{kind,sf,sc,x} 指定的就照着来
function come(o={}){if(!o.kind&&(WS.length||Worm.on))return null;const f=F,L0=[];for(let k=0;k<70;k++){const i=o.sc??(Math.random()*scr.length|0);use(i);let sf=o.sf??(o.kind=='leaf'||o.kind=='hunt'?0:o.kind=='fall'?2:[0,1,-1,2][Math.random()*4|0]);let x=o.x??rnd(60,len(sf)-60);if(o.kind=='leaf'){const v=plants.filter(p=>p.sc===i&&!p.wall&&p.mode=='grow'&&p.t>.75);if(!v.length)continue;x=PM.pos(v[Math.random()*v.length|0])[0]+(Math.random()<.5?-1:1)*rnd(52,95)}if(sf==2&&(o.kind=='fall'||!o.kind)&&(x<150||x>ww-150)&&o.x==null)continue;const k0=odds(i,sf,x);if(k0>0)L0.push([k0,i,sf,x])}
 if(!L0.length){use(f);return null}let r=Math.random()*L0.reduce((a,q)=>a+q[0],0),b=L0[L0.length-1];for(const q of L0)if((r-=q[0])<=0){b=q;break}
 const[,i,sf,x]=b;use(i);let kind=o.kind;const v=sf==0&&vegBy(i,x,110),sun=Nt.lit(i,sf,x)>.05;if(sun)kind='sun';else if(!kind){const z=Math.random();kind=sf==2?(z<.2?'fall':'peek'):v&&z<.4?'leaf':z<.4?'peek':'crawl'}
 const w=mk(i,sf,x,o.small!=null?{kind,small:o.small}:{kind});if(kind=='hunt')Object.assign(w,{kind:'peek',force:1,look:16});if(v&&kind=='leaf'){w.d=Math.sign(PM.pos(v)[0]-x);w.look=rnd(4,6)}else if(sf==2)w.d=x>ww/2?-1:1;if(kind=='crawl')w.look=rnd(2.5,5);
 cnt('蚯蚓出来');log({0:'底边的土拱了拱，钻出一条蚯蚓',1:'左边墙上钻出一条蚯蚓','-1':'右边墙上钻出一条蚯蚓',2:'顶上垂下来一条蚯蚓'}[sf]);use(f);return w}
function dropLeaf(w){const p=vegBy(w.sc,w.x,115);if(!p||lf)return false;const px=PM.pos(p)[0],x=w.x+w.d*(AX+rnd(15,24)),dry=p.w>.3;lf={sc:w.sc,w,x0:mix(px,x,.55),x,y:rnd(38,50),t:0,st:'fall',r:0,l:12.5,c:dry?0:p.kind=='lettuce'?1:2,al:0,cx:x,cy:45,ph:rnd(0,6),d:w.d};w.lf=1;return true}
const go=(w,st,o)=>{Object.assign(w,{st,t:0},o)};
function room(w,d,a=80,b=200){let D=rnd(a,b);while(D>40&&!odds(w.sc,w.sf,w.x+d*(ED+D),w))D-=12;return D>40?D:0}
const headX=w=>w.P&&w.P.length?w.P[0][0]:w.x,tailX=w=>w.out&&w.P&&w.P.length?w.P[w.P.length-1][0]:w.x;
function scare(w,txt){const z0=SZ;siz(SZ=w);scare1(w,txt);siz(SZ=z0)}
let SZ=null;function scare1(w,txt){if(['flee','jerk','dig','end','air','splat','shiver','swim','back'].includes(w.st))return;if(txt)log(txt);if(w.st=='rise'){go(w,'end');return}if(lf&&lf.w===w&&lf.st=='bite'){lf.st='lie';lf.t=0}
 if(w.out){if(w.Q>A+w.D-1)go(w,'dig',{fast:1});else{w.D=Math.max(0,w.Q-A)+7;go(w,'jerk')}}else go(w,'flee',{pk:w.bl==null?1:0})}
const nameOf=w=>w.sf==0?'':w.sf==2?'顶上的':'墙上的';
function danger(w){if(w.st=='swim'||w.st=='back'||w.st=='dig'||w.st=='shiver')return;const x=headX(w),y=tailX(w),i=w.sc;if(resting||!E.worm)return scare(w);
 if(w.sf==0&&!['splat','air'].includes(w.st)&&(wet(i,x)||wet(i,y))){if(!w.out)return scare(w,'水漫过来，蚯蚓缩回去了');return swim(w)}
 if(w.kind!='sun'&&Math.max(Nt.lit(i,w.sf,x),Nt.lit(i,w.sf,y))>.14)return scare(w,'阳光照过来，蚯蚓赶紧往下钻');
 if(sn.st!='gone'&&sn.sc===i&&(sn.surf||0)===w.sf&&sn.e>.5){const s=w.sf==1||w.sf==-1?sn.h:sn.x;if(Math.min(abs(s-x),abs(s-y))<sn.k*52+8)return scare(w,'蜗牛爬到跟前，蚯蚓缩回去了')}
 if(w.sf)return;if(Rite.on&&RS===i&&abs(x-ww/2)<120)return scare(w);
 if(!me.out&&me.sc===i&&onG()){const r=Math.min(abs(me.x-x),abs(me.x-y));if(r<92&&!w.near){w.near=1;for(const q of WS)if(q!==w&&q.sc===i&&!q.sf)scare(q);return scare(w,C.act=='worm'?'':'乌鸦走近，蚯蚓感觉到震动，缩回去了')}
  if((r<360||w.force||w.fell)&&!w.see&&!['rise','air','splat'].includes(w.st)&&(w.fell||w.t>(w.force?2.6:.8))&&free1()){w.see=1;if(w.force||(w.fell?Math.random()<.8:ck(RULE.hunt))){tgt=w;C.fq='hunt';C.big=Math.min(C.big,clk)}}}}
// 被水漫到：往最近的水边去。头朝着岸就往前爬，尾巴朝着岸就倒着退
function swim(w){const P=Nt.Pd,R=P.w*25+12,m=(headX(w)+tailX(w))/2,o=m>=P.x?1:-1;w.lift=0;w.wait=0;log('水漫过来了，蚯蚓扭着往岸上爬');if(o===w.d){const e=P.x+o*(R+L+10);w.D=Math.max(w.Q-A+8,abs(e-w.x)-ED);go(w,'swim')}else{const nx=P.x+o*(R+12),dq=(w.x-nx)*w.d;w.x=nx;w.Q+=dq;w.D=Math.max(w.D+dq,w.Q);go(w,'back')}}
// ---- 身体 ----
function peekShape(w){const o=Math.max(0,w.o),K=12,B=[[0,-7],[0,-2]],T=w.T;let x=0,y=0;for(let i=1;i<=K;i++){const s=o*i/K,u=i/K,g=cl(o/12/ZH);let a;
  if(w.sf==2)a=(.34*sin(T*1.25+w.seed)*u**.8+.3*sin(T*2.1+w.seed-u*2.2)*u*u)*g*(1-.45*cl((o-30)/20));
  else if(w.sf)a=-w.d*1.15*u**1.1*cl(o/6/ZH)+(.3*w.lean+.22*sin(T*1.1+w.seed-u*1.5))*u*cl(o/6/ZH);
  else a=(.95+.35*sin(T*.83+w.seed))*w.lean*u**1.1*cl(o/5/ZH)+.24*sin(T*1.1+w.seed-u*1.5)*u*cl(o/6/ZH);
  if(w.shv)a+=.3*w.shv*sin(T*60+u*5)*u;x+=sin(a)*o/K;y+=cos(a)*o/K;B.push([x,y])}
 const n0=w.L||L;return[B.map(p=>[w.x+w.d*p[0],-p[1]]).reverse(),B.map((_,i)=>(i<2?o+(i?2:7):o*(1-(i-1)/K))*L/n0).reverse()]}
function shape(w){if(w.st=='air'||w.st=='splat')return[w.P,w.M];if(w.bl==null)return peekShape(w);const N=15,P=[],M=[],Lc=L*w.c,sw=w.sm||0;
 for(let i=0;i<=N;i++){const u=i/N,wv=1.45*ZH*w.mv*sin(2*PI*(1.6*u-w.ph))*Math.min(1,u*5),q=w.Q-u*Lc+wv;if(q<-9){if(P.length>1)break}if(q>A+w.D+19)continue;const p=at(q,w.D),s=u*Lc;let x=p[0],y=p[1];if(w.lift>.01&&s<17*ZH&&q>A*.7&&q<A+w.D+2){const k=(1-s/17/ZH)**1.7;y+=ZH*w.lift*k*(8+2.4*sin(w.T*2.1));x-=ZH*w.lift*k*(3+3*sin(w.T*1.3+1))}if(w.sq)y+=ZH*w.sq*1.6*(1+sin(i*1.25+w.T*24))*sin(PI*u);if(sw)y+=ZH*sw*(1.6+2.1*sin(i*.85-w.T*8.5));if(w.lean2&&s<12*ZH)y+=ZH*Math.max(-.5,w.lean2)*(1-s/12/ZH)**1.4;P.push([w.x+w.d*x,-y]);M.push(u*L)}
 if(w.bl<1&&P.length>2){const[a,b]=peekShape(w),e=ease(w.bl),Q2=[],M2=[],f=(X,i)=>{const z=i/12*(X.length-1),k=Math.min(X.length-2,Math.floor(z)),t=z-k;return Array.isArray(X[0])?[mix(X[k][0],X[k+1][0],t),mix(X[k][1],X[k+1][1],t)]:mix(X[k],X[k+1],t)};for(let i=0;i<=12;i++){const p=f(a,i),r=f(P,i);Q2.push([mix(p[0],r[0],e),mix(p[1],r[1],e)]);M2.push(mix(f(b,i),f(M,i),e))}return[Q2,M2]}
 return[P,M]}
// ---- 从顶上掉下来 ----
function letGo(w){const[P,M]=peekShape(w),n0=14,Z=P.slice(0,13);let cx=0,cy=0;for(const p of Z){cx+=p[0]/13;cy+=-p[1]/13}const hx=Z[0][0]-Z[12][0];for(const h of w.hs)if(h.sf==2)h.on=0;crumb(w,w.x,7);w.sf=0;go(w,'air',{cx,cy:cy,vy:30,vx:clamp(hx*.8,-14,14),rot:0,sp:(Math.random()<.5?-1:1)*rnd(1.1,2),N:n0,M0:Array.from({length:n0+1},(_,i)=>i/n0*L)});log('没扒住，掉下来了');cnt('蚯蚓掉下来');airShape(w)}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function airShape(w){const N=w.N,k=ease(w.t/.35),P=[[0,0]];let x=0,y=0;for(let i=1;i<=N;i++){const a=w.rot+k*(1.25*sin(i*.42+w.T*8.5)+.5*sin(i*.2-w.T*5));x+=sin(a)*L/N;y-=cos(a)*L/N;P.push([x,y])}let mx=0,my=0;for(const p of P){mx+=p[0]/(N+1);my+=p[1]/(N+1)}w.P=P.map(p=>[w.cx+p[0]-mx,w.cy-GY+p[1]-my]);w.M=w.M0}
// ---- 每一帧 ----
function leafStep(d){const l=lf;l.t+=d;if(l.st=='fall'){const u=cl(l.t/1.9);l.cx=mix(l.x0,l.x,u)+7*sin(u*9+l.ph)*(1-u);l.cy=mix(l.y,1.2,u);l.r=.9*sin(u*9+l.ph+1)*(1-u);l.al=cl(l.t*4);if(u>=1){l.st='lie';l.t=0;l.r=0}}else if(l.st=='lie'){l.cx=l.x;l.cy=1.2;if(!WS.includes(l.w)||l.t>25){l.al-=d/4;if(l.al<=0)lf=null}}else if(l.st=='plug'&&l.t>28){l.al-=d/8;if(l.al<=0)lf=null}}
const loose=(w,x)=>{if(w.sf==2)return;soil=soil.filter(s=>!(s.sc===w.sc&&s.sf===w.sf&&abs(s.x-x)<30));soil.push({sc:w.sc,sf:w.sf,x,t:300})};
function step(d){const f0=F;for(const b of bits){b.t+=d;const g=scr[b.sc];if(!g)continue;const gy=g.h;b.vy+=520*d;b.x+=b.vx*d;b.y+=b.vy*d;if(b.y>gy-1){b.y=gy-1;b.vy*=-.2;b.vx*=.5;b.ld=(b.ld||0)+d}}bits=bits.filter(b=>scr[b.sc]&&(b.ld?b.ld<.12||b.t<1.4:b.t<3)&&b.t<3.4);
 for(const h of holes){if(h.on){const g=h.g??1;h.m=h.m<g?Math.min(g,h.m+d*.55):h.m}else{h.t+=d;if(h.t>40)h.m-=d/9}}holes=holes.filter(h=>h.m>0||h.on);for(const s of soil)s.t-=d;soil=soil.filter(s=>s.t>0);if(lf)leafStep(d);
 slT+=d;if(slT>.2){slT=0;if(sn.st!='gone'&&sn.e>.5&&['crawl','come','turnW','wetOut','down'].includes(sn.st)){const sf=sn.surf||0;slime.set(sn.sc+'|'+sf+'|'+Math.round((sf==1||sf==-1?sn.h:sn.x)/12),clk)}if(slime.size>900)for(const[k,v]of slime)if(clk-v>180)slime.delete(k)}
 // 水坑干了：水底的薄土露出来，陆续出两三条
 const P=Nt.Pd;for(const z of muds)z.t+=d;muds=muds.filter(z=>z.t<MT);
 if(P.st){if(!live||live.id!==P.a){live={id:P.a,sc:P.sc,x:P.x,rx:0,H:0,a:P.a,t:-1};muds=muds.filter(z=>!(z.sc===P.sc&&abs(z.x-P.x)<z.rx*.6+P.w*20))}if(P.st<3){live.x=P.x;live.rx=Nt.RX()*.97;live.H=Nt.HT()}}
 else if(live){const z=live;live=null;plan=[];if(z.rx>25&&scr[z.sc]){z.t=0;muds.push(z);if(E.worm&&!resting&&Math.random()<.85){const n1=2+(Math.random()<.5?1:0);let t=rnd(3,8);for(let i=0;i<n1;i++){plan.push(t);t+=rnd(6,20)}}}}
 {const z=muds[muds.length-1];if(!z)plan=[];else if(plan.length&&z.t>plan[0]&&!resting&&E.worm){plan.shift();rain(z)}}
 cd=Math.max(0,cd-d);if(!WS.length&&!resting&&E.worm&&(rT-=d)<=0){rT=180;if(!cd&&lk(RULE.dig*(Nt.isNight()?2:1)))come()}
 for(const w of[...WS])one(w,d);WS=WS.filter(w=>!w.dead);if(tgt&&tgt.dead&&C.act!='worm')tgt=null;use(f0)}
// 泥里出来一条，往近的那边爬，爬出那片土再钻
function rain(z=muds[muds.length-1]){if(!z)return null;use(z.sc);for(let k=0;k<30;k++){const x=z.x+rnd(-.72,.72)*z.rx;if(!odds(z.sc,0,x))continue;const o=x>=z.x?1:-1;let d=o,X2=z.x+o*(z.rx+rnd(18,40));if(!odds(z.sc,0,X2)){d=-o;X2=z.x-o*(z.rx+rnd(18,40));if(!odds(z.sc,0,X2))continue}const w=mk(z.sc,0,x,{kind:'crawl',look:rnd(1.6,3),wt:1,d,D0:Math.max(30,abs(X2-x)-ED)});cnt('蚯蚓出来');log('水干了，泥里钻出一条蚯蚓');return w}return null}
function one(w,d){use(w.sc);siz(SZ=w);w.t+=d;w.T+=d;const t=w.t;let mv=0;const move=v=>{w.Q+=v*d;w.ph+=v*d/10;mv=1},outNow=()=>{if(!w.out&&w.Q-L*w.c>1){w.out=1;for(const h of w.hs)if(h!==w.h2)h.on=0;loose(w,w.x)}};if(w.wt)w.wt=Math.max(0,w.wt-d/40);
 switch(w.st){
 case'rise':w.o=0;if(Math.random()<d*5)crumb(w,w.x,1,.7);if(t>1.6){crumb(w,w.x,4);go(w,'peek')}break;
 case'peek':{const k=w.kind;if(k=='sun'){w.o+=(6*ZH-w.o)*Math.min(1,d*2);if(t>1.5)go(w,'shiver');break}
  if(k=='fall'&&t>w.look){const u=t-w.look;w.o+=d*(5+u*5);w.L=Math.max(L,w.o);w.lean=1;if(Math.random()<d*3)crumb(w,w.x,1);if(w.o>L*1.02){letGo(w);w.fell=1}break}
  const want=t<w.look?w.h1*(.86+.14*sin(t*.9))*(t>2.2&&sin(t*.8+w.seed)>.86?.55:1):k=='peek'?-8:Math.min(9*ZH,w.h1);w.o+=(want-w.o)*Math.min(1,d*(want<w.o?2.4:1.6));w.lean=mix(w.lean,sin(t*.55+w.seed)>-.2||t>w.look?1:-.9,Math.min(1,d*1.3));
  if(k=='leaf'&&!w.lf&&t>1.6&&!dropLeaf(w))w.kind='peek';
  if(t>w.look){if(k=='peek'){if(w.o<-4)go(w,'end')}else if(k=='leaf'){if(!lf||lf.w!==w)w.kind='peek';else if(lf.st=='lie'&&w.lean>.3&&w.o<11){w.Q=w.o;w.D=60;w.bl=0;go(w,'reach')}}else{if(!w.D0){let D=room(w,w.d);if(!D){w.d=-w.d;w.lean=-w.lean;D=room(w,w.d)}if(!D){w.kind='peek';break}w.D0=D}if((w.lean>.3||w.sf)&&w.o<11){w.Q=w.o;w.D=w.D0;w.bl=0;go(w,'crawl')}}}break}
 case'shiver':w.shv=ease(t/.08)*ease((.6-t)/.15);w.o-=d*3;if(t>.55){w.shv=0;log('外面有太阳，蚯蚓一哆嗦缩回去了');go(w,'flee',{pk:1})}break;
 case'air':{w.vy+=1050*d;w.cy+=w.vy*d;w.cx=clamp(w.cx+w.vx*d,50,ww-50);w.rot+=w.sp*d*Math.min(1,t*3);airShape(w);const lo=Math.max(...w.P.map(p=>p[1]));if(lo>=-YG){for(const p of w.P)p[1]-=lo+YG;const x0=w.P[0][0],x1=w.P[w.N][0];w.d=w.cx<110?1:w.cx>ww-110?-1:x0>=x1?1:-1;w.P0=w.P.map(p=>[...p]);go(w,'splat');for(let i=0;i<6;i++)bits.push({sc:w.sc,x:w.cx+rnd(-22,22),y:GY-2,vx:rnd(-50,50),vy:-rnd(20,60),r:rnd(.5,1),t:0})}break}
 case'splat':{const N=w.N,k=1-(1-cl(t/.11))**2,b1=t>.11&&t<.41?sin(PI*(t-.11)/.3)*5.5:0,rl=ease((t-.5)/.9),hd=ease((t-1)/.5)*ease((3-t)/.4),wg=ease((t-2.5)/.2)*ease((3.3-t)/.25);w.fat=1+.38*Math.exp(-t*5)*k;w.dz=ease((t-.45)/.25)*ease((2.7-t)/.4);
  w.P=w.P0.map((p,i)=>{const u=i/N,x=w.cx+w.d*(.5-u)*L*mix(.86,1,rl),h=YG+(1-rl)*1.5*(1+sin(i*1.5))+b1*(.4+.6*abs(2*u-1))+wg*1.5*(1+sin(i*1.25+w.T*24))*sin(PI*u)+(u<.3?hd*(1-u/.3)**1.6*(7+1.5*sin(w.T*5)):0);return[mix(p[0],x-(u<.3?w.d*hd*(1-u/.3)*(2.5+2.5*sin(w.T*3.4)):0),k),mix(p[1],-h,k)]});
  if(t>3.35){w.Q=A+2+L;w.x=w.cx+w.d*L/2-w.d*(AX+w.Q-A);w.bl=1;w.out=1;w.fat=1;w.dz=0;let D=w.Q-A+rnd(35,90);while(D>w.Q-A+10&&!odds(w.sc,0,w.x+w.d*(ED+D),w))D-=8;w.D=D;go(w,'crawl',{next:9})}break}
 case'crawl':w.bl=Math.min(1,(w.bl??1)+d*.9);if(w.wait>0){w.wait-=d;w.lift+=(ease(Math.min(1,w.wait*1.6))-w.lift)*Math.min(1,d*4)}else{w.lift*=1-Math.min(1,d*4);move(SP);if((w.next-=d)<0&&w.Q>A+20&&w.Q<A+w.D-16){w.next=rnd(4,8);w.wait=rnd(1.4,2.8)}}outNow();if(w.Q>A+w.D-1){w.lift=0;go(w,'dig')}break;
 case'swim':{const x=headX(w),y=tailX(w),in1=wet(w.sc,x)||wet(w.sc,y);w.sm=mix(w.sm||0,in1?1:0,Math.min(1,d*3));w.wt=1;move(in1?15:SP);if(in1&&Math.random()<d*3.5)Nt.ripple(mix(x,y,Math.random()),13,.8);outNow();if(w.Q>A+w.D-1){w.sm=0;go(w,'dig')}break}
 case'back':{const x=headX(w),y=tailX(w),in1=wet(w.sc,x)||wet(w.sc,y);w.sm=mix(w.sm||0,in1?1:0,Math.min(1,d*3));w.wt=1;move(in1?-15:-SP);if(in1&&Math.random()<d*3.5)Nt.ripple(mix(x,y,Math.random()),13,.8);if(!w.h3&&w.Q-L<3.5){w.h3=hole(w,w.x);w.h3.g=.2}if(w.h3)w.h3.g=Math.min(1,Math.max(.2,.2+(3.5-w.Q+L)/26));if(w.h3&&Math.random()<d*4)crumb(w,w.x,1,.8);if(w.Q<-5){loose(w,w.x);go(w,'end')}break}
 case'jerk':w.bl=1;w.lift*=.8;w.wait=0;w.c+=(.7-w.c)*Math.min(1,d*16);w.sq=ease(t/.08)*ease((.75-t)/.3);if(t>.75){w.sq=0;go(w,'dig',{fast:1})}break;
 case'dig':{ // 头收细往土里挤 → 鼓粗把洞撑开、卡住 → 把身子拖进去，一下一下来。洞是它自己顶出来的
  const Z=A+w.D,fa=w.fast,TP=fa?.45:2.7,hx=w.x+w.d*(ED+w.D);w.bl=1;w.lift*=.8;w.c+=(1-w.c)*Math.min(1,d*1.2);if(!w.h2){w.h2=hole(w,hx);w.h2.g=.06}
  if(t<TP){const n1=fa?1:3,u=t/TP*n1,k=Math.floor(u),z=u-k,dn=z<.4?ease(z/.4):1-ease((z-.62)/.38)*.75,q=Z+(k+1)/n1*4.6*dn+(k?k/n1*2.2*(1-dn):0);w.Q+=(q-w.Q)*Math.min(1,d*12);w.pu=mix(w.pu||0,z<.4?-.26:.12,Math.min(1,d*9));w.lean2=(1-dn)*2.2*sin(w.T*5);if(z>.38&&z<.6){if(Math.random()<d*16)crumb(w,hx,1,.75);w.h2.g=Math.max(w.h2.g,.12+.26*(k+1)/n1)}}
  else{const dep=w.Q-Z,P0=fa?.34:1.3,z=((t-TP)%P0)/P0,sp=(fa?46:SP*1.05)*mix(.6,1.7,cl(dep/26)),push=z<.46,hold=z>=.46&&z<.7;w.lean2=0;w.pu=mix(w.pu||0,push?-.26:.3,Math.min(1,d*(fa?22:9)));move(push?sp*1.75*sin(PI*z/.46)**.6:hold?0:sp*.7);if(hold)w.mv*=.97;if(hold&&dep<L*.95&&Math.random()<d*(fa?20:8))crumb(w,hx,1,.8);w.h2.g=Math.min(1,Math.max(w.h2.g,.38+dep/30));outNow();if(w.Q-L*w.c>Z+11){w.pu=0;w.h2.g=1;loose(w,hx);go(w,'end')}}break}
 case'reach':w.bl=Math.min(1,w.bl+d*.9);if(!lf||lf.w!==w){go(w,'flee',{pk:0});break}{const q=A+abs(lf.x-w.x)-AX-lf.l*.5;if(w.Q<q)move(Math.min(SP,3+(q-w.Q)*2));else go(w,'bite')}break;
 case'bite':w.bl=1;w.lift=.75*ease(sin(PI*cl(t/1.1)));if(t>1.25){w.lift=0;if(lf&&lf.w===w&&lf.st=='lie'){lf.st='bite';log('蚯蚓咬住一片菜叶，往洞里拖');cnt('蚯蚓拖叶子');go(w,'pull')}else go(w,'flee',{pk:0})}break;
 case'pull':{const z=(t%1.5)/1.5,v=z<.55?sin(PI*z/.55)*17:z>.8?-2.5:0;w.Q-=v*d;w.ph-=v*d/10;mv=.8;if(w.Q<4&&Math.random()<d*3)crumb(w,w.x,1,.7);if(!lf||lf.w!==w){go(w,'flee',{pk:0});break}if(w.Q<-lf.l*.62){lf.st='plug';lf.t=0;log('叶子塞在洞口，当门用了');loose(w,w.x);go(w,'end')}break}
 case'flee':if(w.pk){w.o-=d*150;if(w.o<-5){crumb(w,w.x,3);go(w,'end')}}else{w.bl=1;w.lift*=.7;w.Q-=d*170;if(w.Q<-5){crumb(w,w.x,3);go(w,'end')}}break;
 case'end':w.P=null;if(t>.3){for(const h of w.hs)h.on=0;if(lf&&lf.w===w&&lf.st=='bite'){lf.st='lie';lf.t=0}w.dead=1;cd=40;rT=Math.max(rT,60)}return}
 w.mv+=(mv-w.mv)*Math.min(1,d*5);if(w.st!='end'){const[P,M]=shape(w);w.P=P;w.M=M;if(lf&&lf.w===w&&lf.st=='bite'&&P.length){const h=P[0],q=w.Q;lf.sx=q<1?w.x:h[0];lf.sy=q<1?Math.min(0,q)*-1:h[1];lf.up=ease(cl((A*.95-q)/(A*.95+lf.l*.3)))}danger(w)}else w.P=null}
// ---- 画 ----
const LC=[['#B79A5B','#7C6232','#8E7340'],['#A9C95A','#5F7F2C','#DCEBA6'],['#B9CF86','#6C8A45','#EEF4D2']];
const leafSvg=(l,x,y,a,sx,sy)=>{const[c0,c1,c2]=LC[l.c],w=l.l;return`<g transform="translate(${n(x)} ${n(y)}) rotate(${n(a)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)})" opacity="${cl(l.al).toFixed(2)}"><path d="M0 0C${n(w*.2)} -4.2 ${n(w*.55)} -5.4 ${n(w*.86)} -3.2Q${n(w*1.04)} -.6 ${n(w*.9)} 1.8C${n(w*.6)} 3.2 ${n(w*.24)} 2.4 0 0Z" fill="${c0}" stroke="${c1}" stroke-width=".8" stroke-linejoin="round"/><path d="M1 -.1Q${n(w*.5)} -1.5 ${n(w*.9)} -.8M${n(w*.35)} -.9L${n(w*.5)} -3.4M${n(w*.6)} -1.1L${n(w*.74)} -3.2M${n(w*.45)} -1L${n(w*.62)} 1.2" fill="none" stroke="${c2}" stroke-width=".7" stroke-linecap="round"/></g>`};
function drawLeaf(){const l=lf,d=l.d;if(l.st=='fall')return leafSvg(l,l.cx-d*l.l/2,GY-l.cy,l.r*57,d,1);if(l.st=='lie')return leafSvg(l,l.cx-d*l.l/2,GY-1.6,0,d,.8);if(l.st=='bite')return leafSvg(l,l.sx,GY+l.sy,-d*mix(4,84,l.up),d,mix(.8,.5,l.up));return leafSvg(l,l.w.x,GY+l.l*.62,-d*84,d,.5)}
// 土堆：消失的时候往两边塌平
const holeSvg=h=>{const m=cl(h.m),fl=h.on?0:1-m,w=(7+3*(h.on?m:1))*(1+.45*fl)*(h.z||1),k=2.7*m*(h.z||1),op=h.on?cl(m*3):cl(m*4);return`<path d="M${n(h.x-w)} 1Q${n(h.x-w*.6)} ${n(-k*.5)} ${n(h.x-w*.38)} ${n(-k)}Q${n(h.x-1.5)} ${n(-k*.9)} ${n(h.x)} ${n(-k*mix(.62,.95,fl))}Q${n(h.x+2)} ${n(-k*1.1)} ${n(h.x+w*.42)} ${n(-k*.86)}Q${n(h.x+w*.7)} ${n(-k*.4)} ${n(h.x+w)} 1Z" fill="#7a5236" stroke="#5b3a25" stroke-width=".6" stroke-linejoin="round" opacity="${op.toFixed(2)}"/><circle cx="${n(h.x-w*.45)}" cy="${n(-k*.45)}" r="${n(.8*m)}" fill="#9a6d49"/><circle cx="${n(h.x+w*.3)}" cy="${n(-k*.5)}" r="${n(.7*m)}" fill="#9a6d49"/>`};
function bodySvg(w){siz(w);const ct=TK*(w.fat||1)*(w.c<.98?1/Math.sqrt(w.c):1)*(w.st=='peek'&&w.o>L*.5?mix(1,.86,cl((w.o-L*.5)/(L*.5))):1);let o=Worm.bodyOf(w.P,w.M,L,ct,z=>{let k=1+.3*w.mv*sin(2*PI*(1.6*z/L-w.ph)+PI/2);if(w.pu){const e=(z*w.c-(w.Q-A-w.D)+1.5)/7;k*=1+w.pu*Math.exp(-e*e)}return k});
 if(w.wt>.03){let g='';const T=w.T;for(let i=1;i<w.P.length-1;i++){const p=w.P[i],a=w.P[i-1],b=w.P[i+1],dx=b[0]-a[0],dy=b[1]-a[1],m=Math.hypot(dx,dy)||1;if(p[1]>-1)continue;const k=.45+.55*sin(T*2.3+i*2.1);if(k<.1)continue;const s=(w.sf?1:1)*(dx>0?1:-1),x=p[0]+dy/m*1.1*s,y=p[1]-dx/m*1.1*s;g+=`<ellipse cx="${n(x)}" cy="${n(y)}" rx="1.1" ry=".35" transform="rotate(${n(Math.atan2(dy,dx)*DEG)} ${n(x)} ${n(y)})" fill="#F3DDD4" opacity="${(k*.3*Math.min(1,w.wt*2)).toFixed(2)}"/>`}o+=g}
 if(w.dz>.03&&w.P){const h=w.P[0];for(let i=0;i<3;i++){const a=w.T*4.2+i*2.094,x=h[0]+cos(a)*7,y=h[1]-6.5+sin(a)*2.1,r=1.7*(1+.3*sin(a));let s='';for(let j=0;j<10;j++){const b=j*PI/5-PI/2,q=j%2?r*.45:r;s+=(j?'L':'M')+n(x+cos(b)*q)+' '+n(y+sin(b)*q)}o+=`<path d="${s}Z" fill="#FFD84A" stroke="#A97B12" stroke-width=".35" opacity="${w.dz.toFixed(2)}"/>`}}
 return o}
// 水底的薄土：水在的时候就铺在下面，水退到哪儿露到哪儿；干了以后从外往里慢慢没掉
const MT=150,MG=95;
function mudSvg(z){const N=64,rx=z.rx,k=z.t<0?1.2:mix(1.2,-.12,ease(cl((z.t-(MT-MG))/MG)));if(k<=0)return'';const h=u=>{const e=Math.pow(Math.max(0,1-abs(u)**5),.8),b=.5+.2*sin(u*8.3+z.a[0])+.17*sin(u*17.7+z.a[1]*2.1)+.13*sin(u*37+z.a[0]*3);let v=e*mix(1.5,4.1,cl(b));if(z.t<0)v=Math.min(v,z.H*.72*Math.pow(Math.max(0,1-abs(u)**2.4),.62));return v*ease(cl((k-abs(u)-.05*sin(u*23+z.a[1]))/.26))};
 let d='',on=0,o='';for(let i=0;i<=N;i++){const u=-1+2*i/N,y=h(u);if(y>.12){if(!on){on=1;d+=`M${n(z.x+u*rx)} 1`}d+='L'+n(z.x+u*rx)+' '+(-y).toFixed(2);if(i==N)d+='V1Z'}else if(on){on=0;d+=`L${n(z.x+u*rx)} 1Z`}}for(let i=0;i<22;i++){const u=-.95+i*.0905+.03*sin(i*7.1+z.a[0]),y=h(u);if(y>1.3)o+=`<circle cx="${n(z.x+u*rx)}" cy="${(-y*(.3+.35*((i*.618)%1))).toFixed(2)}" r="${(.4+.45*((i*.377)%1)).toFixed(2)}" fill="${i%3?'#96693F':'#5F4029'}"/>`}return`<path d="${d}" fill="#7a5236" stroke="#5b3a25" stroke-width=".5" stroke-linejoin="round"/>${o}`}
function mud(i){let o='';for(const z of[...muds,live])if(z&&z.sc===i)o+=mudSvg(z);return o?`<g transform="${`translate(0 ${n(GY)})`}">${o}</g>`:''}
const TF=sf=>sf==0?`translate(0 ${n(GY)})`:sf==1?`matrix(0 -1 -1 0 0 ${n(GY)})`:sf==-1?`matrix(0 -1 1 0 ${n(ww)} ${n(GY)})`:'matrix(1 0 0 -1 0 0)';
function draw(i){if(!(WS.some(w=>w.sc===i)||holes.some(h=>h.sc===i)||bits.some(b=>b.sc===i)||lf&&lf.sc===i))return'';const f=F;use(i);let o='';if(lf&&lf.sc===i&&lf.st!='fall')o+=drawLeaf();
 for(const sf of[0,1,-1,2]){let s='';for(const w of WS)if(w.sc===i&&w.sf===sf&&w.P&&w.P.length>1)s+=bodySvg(w);for(const h of holes)if(h.sc===i&&h.sf===sf)s+=holeSvg(h);if(s)o+=`<g transform="${TF(sf)}">${s}</g>`}
 if(lf&&lf.sc===i&&lf.st=='fall')o+=drawLeaf();for(const b of bits)if(b.sc===i)o+=`<circle cx="${n(b.x)}" cy="${n(b.y)}" r="${n(b.r)}" fill="#7d5638" opacity="${cl(((b.ld?1.4:3)-b.t)*3).toFixed(2)}"/>`;const r=g2(OX,OY,o);use(f);return r}
// ---- 乌鸦来抓：走到洞口前，对着洞拽。蚯蚓多半已经缩回去了
const TX=()=>abs(L2W({p:[0,GY],sx:1,gl:H},[66,0])[0]);
let hx0=0,hsc=0;const holeX=()=>tgt&&!tgt.dead?tgt.h2?tgt.h2.x:tgt.out?headX(tgt):tgt.x:hx0;
function huntPlan(){const w0=tgt;if(!w0||w0.dead||w0.sc!==me.sc||w0.sf)return[];hx0=holeX();hsc=w0.sc;log('乌鸦盯上了蚯蚓');cnt('抓蚯蚓');const k=()=>{hx0=holeX();return hx0},sd=me.x<hx0?1:-1,fits=s=>k()-s*TX()>30&&k()-s*TX()<ww-30,s=fits(sd)?sd:-sd;let i=0,got=Math.random()*100<RULE.grab;
 const near=()=>{const x=inW(k()-s*TX());wm='盯着洞口，走过去';return abs(x-me.x)<2?null:walk(x)},wt=()=>{if(!w0.dead&&w0.st!='end'&&i++<9){seq.unshift(wt);return wait(.45,'蚯蚓往土里钻，它盯着看')}return null};
 return[()=>{const x=k()-s*TX(),e=x>me.x?1:-1;return abs(x-me.x)>4&&e!==face?flip(e):null},()=>{const x=k()-s*TX(),e=x>me.x?1:-1;const far=inW(x-e*26);wm='看见蚯蚓，压低身子走过去';return abs(x-me.x)>280?wrapF(fly(inW(x-e*110),GY),'看见蚯蚓，飞过去'):abs(x-me.x)>30?walk(far):null},()=>{const x=k()-s*TX(),e=x>me.x?1:-1;wm='看见蚯蚓，压低身子走过去';return abs(x-me.x)>60?walk(inW(x-e*26)):null},near,()=>face!==s?flip(s):null,wt,near,()=>face!==s?flip(s):null,
  ()=>{tgt=null;if(got){cd=240;rT=Math.max(rT,240);seq=[...(w0.small?Worm.nip(s):Worm.plan('',s))]}else{log('慢了一步，蚯蚓早钻深了');seq=Worm.miss()}return null}]}
const hit1=(x,y)=>{for(const w of WS){const s=scr[w.sc];if(!s||!w.P||w.st=='end')continue;const f=F;use(w.sc);const a=x-s.x0,b=y-s.y0,ok=w.P.some(p=>{if(p[1]>2)return false;const q=xy(w.sf,p[0],-p[1]);return Math.hypot(q[0]-a,q[1]-b)<8});use(f);if(ok)return w}return null};
return{set(o){if(o.L)LB=o.L;if(o.SP)SB=o.SP;if(o.TK)TB=o.TK;siz(SZ)},step,draw,come,rain,huntPlan,A,AX,get list(){return WS},get leaf(){return lf},mud,get muds(){return muds},get plan(){return plan},set plan(v){plan=v},odds,
 near:p=>soil.length>0&&soil.some(s=>s.sc===p.sc&&s.sf===(PM.isCorner(p)?0:p.wall||0)&&abs(s.x-(s.sf?scr[p.sc].h-PM.pos(p)[1]:p.X??-1e4))<135),
 inWater:i=>{const w=WS.find(w=>w.sc===i&&w.sf==0&&w.sm>.05&&w.P);return w?(headX(w)+tailX(w))/2:null},
 hit:(x,y)=>!!hit1(x,y),poke(x,y){const w=hit1(x,y);if(w)scare(w,'你碰了'+nameOf(w)+'蚯蚓一下，它缩回去了')},reset(){WS=[];lf=null;holes=[];bits=[];soil=[];muds=[];live=null;plan=[];slime.clear();tgt=null;rT=rnd(60,180);cd=0}}})();

// ================== 蜜蜂 ==================
// 蜂巢 N：挂在某块屏幕的顶边。蜂 BS：坐标是全局的，可以跨屏幕、飞出世界。每只蜂的行为是一个生成器，一帧走一步
const Bz=(()=>{const abs=Math.abs,hyp=Math.hypot,K0=.56;let K=K0, N=null,BS=[],bits=[],SP=1,nid=0,cool=0,sent='',ns='',D={night:0};
const st=()=>N&&N.st,live=()=>N&&(N.st=='live'||N.st=='new'),M=()=>mix(.27,1,Math.max(-.33,N.ds)),S0=()=>scr[N.sc],gx=()=>S0().x0+N.x,gy=()=>S0().y0,night=()=>D.night||Nt.isNight();
// 角上的巢：co 1 左上角、-1 右上角；格子横坐标朝屏幕里算
const ctr=()=>gx()+(N.co||0)*16*M(),cellsN=()=>{const L=Bee.cells(N.ds,N.dh,N.co?1:0);if(N.co<0)for(const c of L)c.x=-c.x;return L};
const onNest=()=>{if(N&&N.co){const m=M();return[N.co*rnd(-4,32*m),6+rnd(4,52*m)]}const a=rnd(0,2*PI),r=Math.sqrt(Math.random())*.62,m=M();return[Math.cos(a)*r*46*m,8+34*m+Math.sin(a)*r*34*m]},home=q=>()=>N?[gx()+q[0],gy()+q[1]]:null;
// ---- 飞 ----
function*go(b,to,v=100,stop=2.6){b.pose='fly';for(;;){const d=(yield)*SP,t=to();if(!t)return false;const dx=t[0]-b.x,dy=t[1]-b.y,l=hyp(dx,dy);if(l<stop)return true;const s=Math.min(v,l*3.4+14),w=Math.min(1,l/46)*34,k=1-Math.exp(-d*5.2),tx=dx/l*s+w*sin(b.T*3.1+b.s)+w*.5*sin(b.T*7.3+b.s*2),ty=dy/l*s+w*.9*sin(b.T*3.9+b.s*1.7)+w*.4*sin(b.T*8.9);b.vx+=(tx-b.vx)*k;b.vy+=(ty-b.vy)*k;b.x+=b.vx*d;b.y+=b.vy*d}}
function*hold(b,t){while(t>0)t-=yield}
// 绕圈：c 圆心，一圈一圈，半径慢慢起伏
function*orbit(b,c,rx,ry,v,ok){let a=null;b.pose=b.pose=='dive'?'dive':'fly';for(;;){const d=yield,p=c();if(!p||!ok(d))return;if(a==null)a=Math.atan2((b.y-p[1])/ry,(b.x-p[0])/rx);a+=d*v*b.dir;const w=1+.16*sin(b.T*2.3+b.s),tx=p[0]+Math.cos(a)*rx*w,ty=p[1]+Math.sin(a)*ry*w,k=1-Math.exp(-d*6);b.vx+=((tx-b.x)*7-b.vx)*k;b.vy+=((ty-b.y)*7-b.vy)*k;const l=hyp(b.vx,b.vy);if(l>240){b.vx*=240/l;b.vy*=240/l}b.x+=b.vx*d;b.y+=b.vy*d}}
function*back(b){const q=onNest();if(!(yield*go(b,home(q),115)))return;b.pose='back';b.a=rnd(0,360);b.nq=q;b.vx=b.vy=0;if(b.load&&N&&live()){honey(b.load);b.load=0}yield*hold(b,rnd(1.2,2.6));yield*(function*(){b.al=1;while(b.al>0)b.al-=(yield)*2})()}
const out=()=>{const L=[];scr.forEach((s,i)=>{for(const d of[1,-1])if(outer(d,i))L.push([d>0?s.x1+70:s.x0-70,s.y0+rnd(60,s.h*.6)])});return L[Math.random()*L.length|0]||[scr[0].x1+70,120]};
function mk(f,o={}){const q=N?onNest():[0,0],b={id:++nid,x:N?gx()+q[0]:0,y:N?gy()+q[1]:0,vx:0,vy:20,f:Math.random()<.5?-1:1,T:rnd(0,9),s:rnd(0,9),dir:Math.random()<.5?-1:1,pose:'fly',al:1,a:0,load:0,...o};b.g=f(b);b.g.next();BS.push(b);return b}
const fliers=()=>BS.filter(b=>b.kind!='guard').length;
// ---- 采蜜 ----
const flow=p=>plants.includes(p)&&p.mode=='grow'&&!PM.doomed(p)&&p.b>.3&&!(p.w>.06)&&!p.e&&!(p.L&&(p.L.broke||p.L.st=='re'))&&!(PM.press&&PM.press.p===p);
const crowOn=p=>{if(EP!==p||me.out)return false;const c=snapG;if(!c||!c.p)return true;const f=F;use(p.sc);const a=PM.pos(p),x=OX+a[0],y=OY+a[1]-150;use(f);return hyp(c.p[0]-x,c.p[1]-60-y)<150};
function tips(p){const f=F;use(p.sc);const[a,b]=PM.pos(p),L=Cabbage.drawPlant(PM.tmp,PM.opt(p)).map(v=>[OX+a+v.x,OY+b+v.y-5]);use(f);return L.filter(v=>v[1]>gyOf(p.sc)+6)}const gyOf=i=>scr[i].y0;
function*forage(b,p){const L=tips(p),ok=()=>flow(p)&&!crowOn(p)&&!resting;if(!L.length){yield*back(b);return}let n1=4+(Math.random()*3|0),bad=0,q=L[Math.random()*L.length|0];
 for(let i=0;i<n1&&!bad;i++){const t=q;if(!(yield*go(b,()=>ok()?t:null,i?55:105,1.6))){bad=1;break}b.pose='sit';b.vx=b.vy=0;b.x=t[0];b.y=t[1];let s=rnd(2.4,4.6),fl=rnd(.8,1.8);while(s>0){const d=yield;s-=d;if((fl-=d)<0){fl=rnd(1,2.2);b.f=-b.f}b.bob=sin(b.T*5)*.5;if(!ok()){bad=1;break}}b.bob=0;if(!bad&&!p.bzd){p.bzd=1;p.bz=90;log('蜜蜂采到蜜了，这棵花多开一会儿')}const z=L.filter(v=>v!==t).sort((u,v)=>hyp(u[0]-t[0],u[1]-t[1])-hyp(v[0]-t[0],v[1]-t[1]));q=z[Math.random()*Math.min(6,z.length)|0]||t}
 if(bad){if(crowOn(p)){log('乌鸦跳上花，把蜜蜂吓跑了');cnt('蜜蜂被吓跑')}b.vy=-150;b.vx=(b.x>gx()?1:-1)*-60;b.pose='fly';yield*hold(b,.05)}
 else{b.load=1;cnt('采蜜')}
 yield*back(b)}
function honey(v){N.size=Math.min(1,N.size+v/15);N.hT=v>=1?0:Math.max(0,N.hT-60);if(v>=1)N.n++}
function*patrol(b,t){const c=()=>N?[gx()+(N.co||0)*34,gy()+34+46*M()]:null;yield*orbit(b,c,34+56*M()+rnd(0,22),26+34*M(),rnd(2,2.8),d=>(t-=d)>0&&!resting);yield*back(b)}
function*away(b){const o=out();yield*go(b,()=>o,125,14);b.hid=1;yield*hold(b,rnd(30,75));const o2=out();b.x=o2[0];b.y=o2[1];b.vx=b.vy=0;b.hid=0;b.load=.25;yield*back(b)}
// ---- 赶蜗牛 ----
const snP=()=>{if(sn.st=='gone'||sn.sc!==N.sc)return null;const s=S0();return[s.x0+(sn.surf===1?0:sn.surf===-1?s.w:sn.x),s.y0+(sn.surf===2?0:sn.y)]},snN=()=>sn.surf===2?[0,1]:sn.surf?[sn.surf,0]:[0,-1];
function*chase(b,i){b.pose='dive';yield*hold(b,i*.16);const tg=()=>{const p=N&&snP(),v=snN(),a=(i-1)*13,h=44+9*(i%2);return p&&[p[0]+v[0]*h+abs(v[1])*a,p[1]+v[1]*h+abs(v[0])*a]};b.pose='dive';let t=0;const g=go(b,tg,190,9);g.next();for(;;){const d=yield;b.pose='dive';t+=d;const r=g.next(d);if(r.done||t>2.2)break}if(i==0)run();yield*orbit(b,()=>{const p=snP(),v=snN();return p&&[p[0]+v[0]*40,p[1]+v[1]*40]},24,13,5.5,()=>sn.run>1.2);yield*back(b)}
function turn(){if(!sn.br||!straight()||SB.pressed)return false;sn.goal=null;sn.back=null;take();to('turnW');return true}
function run(){if(turn()){sn.run=6;log('蜜蜂冲出来，蜗牛掉头就跑');cnt('赶蜗牛')}else sn.run=2}
let lx=0,ls=9;function snailWatch(){const side=N.co&&sn.surf===N.co,on=side||sn.surf===2,q=side?sn.y:sn.x;if(st()!='live'||resting||sn.st=='gone'||sn.sc!==N.sc||!sn.br||!on||SB.k.st!='crawl'||ls!==sn.surf){if(N&&(sn.st=='gone'||!on))N.sw=0;lx=q;ls=sn.surf;return}const dx=side?-sn.y:N.x-sn.x,v=q-lx,g=abs(dx)-(side?76:50)*M();lx=q;if(g>190){N.sw=0;return}if(v*dx<=0)return;
 if(!N.sw&&g<105){if(Math.random()*100<RULE.sturn){if(turn()){N.sw=0;log('蜗牛看见蜂巢，掉头了')}}else{N.sw=1;log('蜗牛没当回事，接着往前')}}
 else if(N.sw==1&&g<74&&straight()){N.sw=2;for(let i=0;i<3;i++)mk(b=>chase(b,i),{pose:'dive',kind:'guardian'})}}
// ---- 点蜂巢 ----
function poke(){if(!N)return;if(!live()){if(N.st=='empty')knock();return}N.wob=.6;N.clicks++;cnt('点蜂巢');if(N.clicks>=10){leave('你点了太多次，蜜蜂搬家了');return}const n1=N.clicks>=7?5:3;N.mu=T/1000+(n1>3?8:5.5);log(n1>3?`蜜蜂很生气（第 ${N.clicks} 次），再点就要搬家了`:'蜜蜂出来绕着你飞');for(let i=BS.filter(b=>b.kind=='mouse').length;i<n1;i++)mk(b=>angry(b,i),{kind:'mouse',dir:i%2?1:-1})}
function*angry(b,i){yield*hold(b,i*.1);const hot=()=>N&&N.clicks>=7;yield*orbit(b,()=>mouse,26+7*i,20+5*i,hot()?6.4:4.4,()=>N&&live()&&T/1000<N.mu);yield*back(b)}
// ---- 筑巢、搬家、掉下来 ----
const cornerOK=(i,co)=>{const f=F;use(i);const ok=ww>=660&&outer(-co,i)&&nbr(co>0?40:ww-40,-60)<0&&!(sn.st!='gone'&&sn.sc===i&&(sn.surf===2&&abs(sn.x-(co>0?0:ww))<260||sn.surf===co&&sn.y<330));use(f);return ok};
function found(o={}){if(N||!E.bee)return false;const f=F,L=[];if(o.x==null&&(o.co||Math.random()*100<RULE.corner)){const K1=[];scr.forEach((_,i)=>{if(o.sc!=null&&o.sc!==i)return;for(const co of o.co?[o.co]:[1,-1])if(cornerOK(i,co))K1.push([i,co])});if(K1.length){const[i,co]=K1[Math.random()*K1.length|0];return born(i,co>0?-Bee.WX:scr[i].w+Bee.WX,co)}if(o.co)return false}for(let k=0;k<60;k++){const i=o.sc??(Math.random()*scr.length|0);use(i);const x=o.x??rnd(150,ww-150);if(ww<360&&o.x==null||nbr(x,-60)>=0)continue;let q=1;if(plants.some(p=>p.sc===i&&!p.wall&&abs(PM.pos(p)[0]-x)<140))q*=.15;if(sn.st!='gone'&&sn.sc===i&&sn.surf===2&&abs(sn.x-x)<260)continue;if(Cr.list.some(w=>w.sc===i&&(w.sf===2||w.fell)&&abs(w.x-x)<140))continue;L.push([q,i,x])}use(f);if(!L.length)return false;L.sort((a,b)=>b[0]*Math.random()-a[0]*Math.random());const[,i,x]=L[0];return born(i,x,0)}
function born(i,x,co){
 N={sc:i,x,co,size:0,ds:-.33,h:0,dh:0,dead:0,dd:0,clicks:0,hT:0,n:0,t:0,st:'new',life:rnd(3600,7200),next:rnd(6,14),gt:0,ang:0,y:0,wob:0,eat:0,mu:0};cnt('蜂筑巢');log(co?'蜜蜂看中了屏幕的角，开始筑巢':'蜜蜂看中了顶边，开始筑巢');for(let j=0;j<3;j++){const p=out();mk(b=>scout(b,j),{x:p[0],y:p[1],kind:'scout'})}return true}
function*scout(b,j){yield*hold(b,j*.9);yield*go(b,home([rnd(-12,12),24]),125,16);let t=rnd(2,4);yield*orbit(b,()=>N&&[gx()+(N.co||0)*12,gy()+30],24,16,3,d=>(t-=d)>0);const q=[(j-1)*7,5+3*(j%2)];yield*go(b,home(q),80);b.pose='back';b.nq=q;b.a=90+(j-1)*30;b.vx=b.vy=0;while(N&&N.st=='new'){const d=yield;b.a+=sin(b.T*2+j)*24*d}yield*back(b)}
function leave(t){if(!live())return false;log(t||'花太久没开，蜜蜂搬走了');cnt('蜂搬家');N.st='leave';N.t=0;N.mu=0;const o=out();for(let i=0;i<8;i++){const g=BS.find(b=>b.kind=='guard');if(g&&i<2){g.kind='go';g.g=quit(g,i,o);g.g.next()}else mk(b=>quit(b,i,o),{kind:'go',al:0})}for(const b of BS)if(b.kind!='go'){b.kind='go';b.g=quit(b,0,o);b.g.next()}return true}
function*quit(b,i,o){yield*hold(b,i*.35);b.al=1;let t=5.6-i*.3;yield*orbit(b,()=>N&&[gx()+(N.co||0)*36,gy()+40+50*M()],40+i*8,24+i*4,3.4,d=>(t-=d)>0);yield*go(b,()=>[o[0]+i*9,o[1]+(i%3)*22],150,20)}
function guards(d){N.gt-=d;if(N.gt>0)return;N.gt=rnd(14,40);const want=st()!='live'?0:night()?(Math.random()<.45?0:Math.random()<.6?1:2):N.ds>.25&&Math.random()<.6?2:1,L=BS.filter(b=>b.kind=='guard'&&!b.end);for(let i=L.length;i<want;i++){const q=onNest();mk(guard,{kind:'guard',pose:'back',al:0,nq:q,a:rnd(0,360)})}for(let i=want;i<L.length;i++)L[i].end=1}
function*guard(b){let v=0,t=0,ta=b.a;for(;;){const d=yield;if(!N)return;b.al=cl(b.al+d*(b.end||!live()?-1:1)*1.4);if(b.end&&b.al<=0||!live())return;if((t-=d)<0){t=rnd(.8,3);v=Math.random()<.45?0:rnd(3,9);ta=b.a+rnd(-90,90)}b.a+=(ta-b.a)*Math.min(1,d*2);const r=b.a*PI/180,nx=b.nq[0]+Math.cos(r)*v*d,ny=b.nq[1]+Math.sin(r)*v*d,m=M();const cx=(N.co||0)*15*m;if(hyp((nx-cx)/((N.co?21:40)*m),(ny-34*m)/(30*m))<1){b.nq=[nx,ny]}else ta=Math.atan2(34*m-ny,cx-nx)*180/PI,t=1.2;b.wig=v?sin(b.T*22)*4:0}}
// ================== 空巢：风干、开裂、掉块 ==================
// 每格重 1，靠和邻居相连的边吊着，一路吊到顶排。边越干越脆、越靠外越脆，再加点随机。每次断掉最撑不住的一条，它吃的力转给旁边，再重新算
const CR=Bee.R,DN=CR*Math.sqrt(3)*1.1;let FR=[],PC=[],fver=0;
function graph(){const L=cellsN(),E=[],n0=L.length;L.forEach((c,i)=>{c.i=i;c.on=1});for(let i=0;i<n0;i++)for(let k=i+1;k<n0;k++){const a=L[i],b=L[k];if(abs(a.y-b.y)<CR*1.7&&hyp(a.x-b.x,a.y-b.y)<DN)E.push({a:i,b:k,x:(a.x+b.x)/2,y:(a.y+b.y)/2,v:(a.v+b.v)/2/M(),on:1,F:0,S:1})}
 const m=M(),pt=Array.from({length:26},()=>[rnd(-50,50)*m,rnd(0,76)*m,Math.random()]),pf=(x,y)=>{let a=0,w=0;for(const p of pt){const k=Math.exp(-((x-p[0])**2+(y-p[1])**2)/(90*m*m+8));a+=k*p[2];w+=k}return w?a/w:.5};
 const g={L,E,n0,u:new Float64Array(n0),left:n0,ver:0};solve(g);for(const e of E)e.S=(e.F+2.2)*(1+3.2*Math.pow(pf(e.x,e.y),1.5)*rnd(.7,1.3))*(1.6-1.05*Math.min(1,e.v));return g}
function solve(g){const{L,E,u,n0}=g,nb=g.nb=L.map(()=>[]);for(const e of E)if(e.on&&L[e.a].on&&L[e.b].on){nb[e.a].push(e.b);nb[e.b].push(e.a)}
 const fx=i=>!L[i].on||L[i].j==0||L[i].wl,A=p=>{const o=new Float64Array(n0);for(let i=0;i<n0;i++){if(fx(i))continue;let s=nb[i].length*p[i];for(const k of nb[i])if(L[k].j&&!L[k].wl)s-=p[k];o[i]=s}return o};for(let i=0;i<n0;i++)if(fx(i))u[i]=0;
 const r=A(u);for(let i=0;i<n0;i++)r[i]=(fx(i)?0:1)-r[i];const p=r.slice();let rr=0;for(const v of r)rr+=v*v;for(let k=0;k<300&&rr>1e-3;k++){const q=A(p);let pq=0;for(let i=0;i<n0;i++)pq+=p[i]*q[i];if(!(pq>0))break;const a=rr/pq;let n1=0;for(let i=0;i<n0;i++){u[i]+=a*p[i];r[i]-=a*q[i];n1+=r[i]*r[i]}const b=n1/rr;rr=n1;for(let i=0;i<n0;i++)p[i]=r[i]+b*p[i]}
 for(const e of E)e.F=e.on&&L[e.a].on&&L[e.b].on?abs(u[e.a]-u[e.b]):0}
// 断一条边。near：只在这附近找。返回掉下来的块数
function snap1(near){const g=N.g;let b=null,bq=0;for(const e of g.E){if(!e.F||near&&hyp(e.x-near[0],e.y-near[1])>near[2])continue;const q=e.F/e.S;if(q>bq){bq=q;b=e}}if(!b)return 0;b.on=0;g.ver++;g.last=[b.x,b.y];const k=split(b);if(g.left)solve(g);return k}
function split(b){const g=N.g,{L}=g,nb=L.map(()=>[]);for(const e of g.E)if(e.on&&L[e.a].on&&L[e.b].on){nb[e.a].push(e.b);nb[e.b].push(e.a)}const seen=new Uint8Array(g.n0),walk1=q=>{const o=[];for(const i of q)seen[i]=1;while(q.length){const i=q.pop();o.push(i);for(const k of nb[i])if(!seen[k]){seen[k]=1;q.push(k)}}return o};walk1(L.filter(c=>c.on&&(c.j==0||c.wl)).map(c=>c.i));let k=0;for(let i=0;i<g.n0;i++)if(L[i].on&&!seen[i]){k++;release(walk1([i]),[b.x,b.y])}return k}
const lowest=(o,a=o.a)=>{const c=Math.cos(a),s=sin(a);let m=-1e9;for(const q of o.L)m=Math.max(m,q.x*s+q.y*c);return m+CR};
function release(ids,piv,big){const g=N.g,Q=ids.map(i=>g.L[i]);let x=0,y=0;for(const c of Q){c.on=0;x+=c.x/Q.length;y+=c.y/Q.length}g.left-=Q.length;g.ver++;const o={sc:N.sc,L:Q.map(c=>({...c,x:c.x-x,y:c.y-y})),x:N.x+x,y,vx:0,vy:0,a:0,w:0,n:Q.length,h:N.dh,dead:N.dead,t:0};o.svg=Bee.bit(o.L,o.h,o.dead);
 const dx=x-piv[0],dy=y-piv[1];if(!big&&abs(dx)>2.5&&Q.length>3){o.pv=[N.x+piv[0],piv[1]];o.r=[dx,dy];o.out=rnd(.2,.62);o.I=dx*dx+dy*dy+Q.length*CR*CR*.55}else{o.w=rnd(-.5,.5);o.vy=10}PC.push(o);N.big=Math.max(N.big||0,Q.length);cnt('掉块');for(let i=0;i<Math.min(7,2+Q.length/8);i++)chip(S0().x0+o.x+rnd(-9,9),S0().y0+y-8+rnd(-4,4),.7);if(Q.length>7&&big!==2)log(big&&Q.length>g.n0*.6?'整个蜂巢掉下来了':'空蜂巢掉下来一块');
 // 掉的时候撬一下挨着的：本来就快断的，最多再带下来一块
 if(!big&&!N.pry&&Q.length>5){const n1=[piv[0],piv[1],20*M()+6];let mx=0;solve(g);for(const e of g.E)if(e.F&&hyp(e.x-n1[0],e.y-n1[1])<n1[2])mx=Math.max(mx,e.F/e.S);let top=0;for(const e of g.E)if(e.F)top=Math.max(top,e.F/e.S);if(mx>top*.5&&Math.random()<.55){N.pry=1;N.pq={p:n1,k:14,t:.12}}}else if(!big)N.pry=0}
// 落地、砸到东西就碎
function shatter(o,why){const s=scr[o.sc],c=Math.cos(o.a),n1=sin(o.a),pool=o.L.slice();let gx0=o.x;while(pool.length){const p=pool.splice(Math.random()*pool.length|0,1),want=Math.random()<.4?1:2+(Math.random()*5|0);for(let k=0;k<pool.length&&p.length<want;k++)if(p.some(q=>hyp(q.x-pool[k].x,q.y-pool[k].y)<DN)){p.push(pool.splice(k,1)[0]);k=-1}if(p.length==1&&Math.random()<.35){chip(s.x0+o.x+p[0].x*c-p[0].y*n1,s.y0+o.y+p[0].x*n1+p[0].y*c,1.3);continue}let x=0,y=0;for(const q of p){x+=q.x/p.length;y+=q.y/p.length}const wx=x*c-y*n1,wy=x*n1+y*c,e={sc:o.sc,L:p.map(q=>({...q,x:q.x-x,y:q.y-y})),x:o.x+wx,y:o.y+wy,a:o.a,w:rnd(-5,5),sh:why&&why.R?why:0,vx:o.vx*.3+wx*rnd(1,3)+rnd(-34,34)+(why?Math.sign(wx||rnd(-1,1))*rnd(40,110):0),vy:-rnd(20,90)-(why?50:0),t:0,hold:rnd(110,170),al:1};if(e.sh){const h=e.sh,l=hyp(e.x-h.x,e.y-h.y)||1,q=[(e.x-h.x)/l,(e.y-h.y)/l],v=rnd(50,150);e.vx=q[0]*v+rnd(-40,40);e.vy=q[1]*v*.8-rnd(0,40);e.sh=0}e.svg=Bee.bit(e.L,o.h,o.dead);{let bh=1e9;for(let k=0;k<24;k++){const a=k*PI/12;let hi=1e9;for(const q of e.L)hi=Math.min(hi,q.x*sin(a)+q.y*Math.cos(a));const h=lowest(e,a)-hi;if(h<bh-.2){bh=h;e.fa=a}}}FR.push(e)}while(FR.length>110)FR.shift();fver++;
 for(let i=0;i<Math.min(16,4+o.n/6);i++)chip(s.x0+o.x+rnd(-16,16),s.y0+o.y+rnd(-2,8),1.7);if(o.n>9)landed1(o)}
function hitWhat(o,lo){const p=plants.find(p=>p.sc===o.sc&&!p.wall&&!p.cut&&p.mode=='grow'&&p.t>.3&&p.X!=null&&abs(p.X-o.x)<44*p.t&&lo>GY-(p.b>.3&&!(p.w>.8)?120:78)*p.t);if(p)return['veg',p];return null}
// 蜗牛壳：一个圆。碎块哪一格先碰到壳，就在哪里碎；落在旁边只把它吓得缩回去
const NEAR=75;
function shell(sc){if(sn.sc!==sc||sn.naked||['gone','hide','out','sinkS','held','air'].includes(sn.st))return null;const k=sn.k,R=31*k,c=sn.surf===1?[R,sn.y]:sn.surf===-1?[ww-R,sn.y]:sn.surf===2?[sn.x,R]:[sn.x,GY-R-7*k*cl(sn.e)];return{x:c[0],y:c[1],R}}
function onShell(o,x0,y0){const h=shell(o.sc);if(!h)return null;const x1=o.x,y1=o.y,n1=Math.max(1,Math.ceil(hyp(x1-x0,y1-y0)/4)),c=Math.cos(o.a),s=sin(o.a),q=h.R+CR*.8,W1=o.L.map(p=>[p.x*c-p.y*s,p.x*s+p.y*c]).filter(p=>abs(x1+p[0]-h.x)<q+abs(x1-x0));if(!W1.length)return null;for(let i=1;i<=n1;i++){const x=mix(x0,x1,i/n1),y=mix(y0,y1,i/n1);for(const p of W1)if(hyp(x+p[0]-h.x,y+p[1]-h.y)<q){o.x=x;o.y=y;return h}}return null}
function nearBy(o){if(sn.surf||sn.sc!==o.sc||sn.st=='gone')return false;const c=Math.cos(o.a),s=sin(o.a);let m=1e9;for(const p of o.L)m=Math.min(m,abs(o.x+p.x*c-p.y*s-sn.x));return m<sn.k*31+NEAR}
function duck(hit){if(sn.br&&SB.k.st=='shell'){SB.k.t=0;if(hit)SB.k.sv=-3;return}if(hit){sn.sv=-5;if(!sn.br&&sn.st=='shell'&&!sn.pin)sn.t=Math.min(sn.t,.05)}else if(!sn.br&&sn.st=='shell'&&!sn.pin)sn.t=Math.min(sn.t,.05);if(!sn.br||!straight()||SB.pressed){if(!sn.br&&['eat','sniff','come','done','lick'].includes(sn.st))scareS();return}const g=sn.goal,e0=sn.e;take();sn.e=e0;sn.goal=null;sn.back=g||null;to('retract',{e0,sv:-4,ws:8,pin:0,settle:1})}
function startle(o){if(me.out||me.wl||me.sc!==o.sc||abs(me.x-o.x)>46||!free1())return;const d=me.x>ww-150?-1:me.x<150?1:me.x>=o.x?1:-1;if(C.m=='b')toWorld();else{halt();clean();me.y=GY}cur={...UP};cawT=T;log('碎块差点砸到乌鸦，它跳开了');seq=[()=>d!==face?flip(d):null,()=>wrapF(fly(inW(me.x+d*rnd(110,170)),GY),'吓一跳，跳开')]}
function landed1(o){if(N)N.fallen=(N.fallen||0)+o.n;if(!E.crow||me.out||resting||C.fq||wxT>0||!free1())return;if(Math.random()*100<RULE.wax*.45){wxT=200;setTimeout0=1.8}}
let wxT=0,setTimeout0=0,bk=0;
function pieces(d){wxT=Math.max(0,wxT-d);if(setTimeout0>0&&(setTimeout0-=d)<=0){setTimeout0=0;if(free1()&&E.crow&&!C.fq){C.fq='wax';C.big=Math.min(C.big,clk)}else if(bk>0)setTimeout0=2}
 for(const o of PC){use(o.sc);o.t+=d;const px=o.x,py=o.y;if(!o.warn&&o.vy>60){o.warn=1;startle(o)}if(o.pv){const c=Math.cos(o.a),s=sin(o.a),dx=o.r[0]*c-o.r[1]*s,dy=o.r[0]*s+o.r[1]*c;o.w+=900*dx/o.I*d;o.a+=o.w*d;const c2=Math.cos(o.a),s2=sin(o.a);o.x=o.pv[0]+o.r[0]*c2-o.r[1]*s2;o.y=o.pv[1]+o.r[0]*s2+o.r[1]*c2;if(abs(o.a)>o.out||o.t>1.2){o.vx=clamp(-o.w*(o.r[0]*s2+o.r[1]*c2),-70,70);o.vy=clamp(o.w*(o.r[0]*c2-o.r[1]*s2),-20,140);o.w=clamp(o.w,-5,5);o.pv=null}}
  else{o.vy+=1300*d;o.x+=o.vx*d;o.y+=o.vy*d;o.a+=o.w*d;if(o.x<12||o.x>ww-12){o.vx*=-.4;o.x=clamp(o.x,12,ww-12)}}
  const hs=!o.pv&&onShell(o,px,py),lo=o.y+lowest(o),h=!hs&&o.vy>0&&hitWhat(o,lo);if(hs){log('蜂巢碎块砸在蜗牛壳上，碎了');cnt('砸壳');shatter(o,hs);duck(1);o.dead1=1}else if(h){h[1].wob=1;log('蜂巢碎块砸在菜上，碎了');shatter(o,1);o.dead1=1;if(nearBy(o))duck()}else if(lo>=GY){o.y-=lo-GY;if(nearBy(o)&&sn.e>.2){duck();log('蜂巢碎块掉在旁边，蜗牛缩回壳里')}else if(nearBy(o))duck();shatter(o,0);o.dead1=1}}
 if(PC.some(o=>o.dead1))PC=PC.filter(o=>!o.dead1);
 for(const e of FR){if(e.st){e.hold-=d;if(e.hold<0){e.al=Math.max(0,1+e.hold/9);const q=Math.round(e.al*10);if(q!==e.q){e.q=q;fver++}}continue}use(e.sc);e.t+=d;e.vy+=1200*d;e.x+=e.vx*d;e.y+=e.vy*d;e.a+=e.w*d;if(e.x<8||e.x>ww-8){e.vx*=-.5;e.x=clamp(e.x,8,ww-8)}{const h=shell(e.sc);if(h){const q=h.R+CR*.9;for(const p of e.L){const c=Math.cos(e.a),s=sin(e.a),x=e.x+p.x*c-p.y*s-h.x,y=e.y+p.x*s+p.y*c-h.y,l=hyp(x,y)||1;if(l<q&&y<h.R*.6){const nx=x/l,ny=y/l,vn=e.vx*nx+e.vy*ny;e.x+=nx*(q-l);e.y+=ny*(q-l);if(vn<0){e.vx-=1.3*vn*nx;e.vy-=1.3*vn*ny;e.w=clamp(e.w+nx*2,-7,7)}if(abs(nx)<.12)e.vx+=(nx<0?-1:1)*60*d}}}}const lo=e.y+lowest(e);if(lo>=GY){e.y-=lo-GY;if(e.vy>90){e.vy*=-.24;e.vx*=.55;e.w*=.4}else{e.w=0;e.vx*=.8;e.vy=0;let q=(e.fa-e.a)%PI;if(q>PI/2)q-=PI;if(q<-PI/2)q+=PI;e.a+=clamp(q,-7*d,7*d);if(abs(q)<.03){e.y+=GY-e.y-lowest(e);e.st=1;e.vx=0;fver++}}}}
 if(FR.some(e=>e.al<=0)){FR=FR.filter(e=>e.al>0);fver++}}
const FRESH=120,DRY=120;
function fall(d){const n1=N;n1.t+=d;const q=n1.quick||1;
 if(n1.st=='leave'){if(!BS.length||n1.t>25){n1.st='empty';n1.t=0;n1.ct=2;log('蜂都走了，剩一个空巢')}return}
 if(n1.st=='fade'){n1.fd=(n1.fd??1)-d/(n1.fs||14);if(n1.fd<=0){N=null;cool=600}return}
 if(n1.st!='empty')return;if(!n1.g){n1.g=graph()}
 n1.age=(n1.age||0)+d*(n1.qd||1);if(n1.busy&&C.act!='hang')n1.busy=0;n1.dead=cl((n1.age-FRESH)/DRY);
 // 乌鸦：新鲜时来挂着吃；干了以后一碰就碎。蜂刚走时它不在，也可能闻着味飞来
 if(E.crow&&me.out&&!seq.length&&!C.tasks.length&&!resting&&!Rite.on&&!C.off&&!n1.c1&&n1.age>6&&n1.age<FRESH*.45&&big1()){n1.c1=1;if(Math.random()*100<RULE.smellc){log('蜂走了，乌鸦闻着蜜味飞来了');cnt('来');C.fq='hang';arrive(n1.sc)}}
 if(E.crow&&!me.out&&!resting&&!C.fq&&free1()&&big1()){if(n1.age>12&&n1.age<FRESH*.7&&!n1.c1){n1.c1=1;if(Math.random()*100<RULE.hang)C.fq='hang'}else if(n1.dead>=1&&!n1.c2){n1.c2=1;if(Math.random()*100<RULE.hang*.7)C.fq='hang'}if(C.fq)C.big=Math.min(C.big,clk)}
 if(n1.dead<1)return;if(n1.pq&&!n1.busy){if((n1.pq.t-=d)<0){n1.pq.t=.05;if(snap1(n1.pq.p)||--n1.pq.k<=0)n1.pq=null}}
 else if(!n1.busy&&(n1.ct-=d*q)<0){n1.ct=Math.random()<.25?rnd(.12,.4):rnd(.8,2.7);snap1()}
 const L=n1.g.L;let mj=-1;for(const c of L)if(c.on&&!c.wl&&c.j>mj)mj=c.j;if((n1.g.left<n1.g.n0*.2||mj<3)&&!n1.busy){n1.st='fade';if(C.fq=='hang')C.fq=0;log('蜂巢只剩一点边，慢慢没了')}}
const big1=()=>N&&N.st=='empty'&&N.g&&N.ds>=.8&&N.g.left>N.g.n0*.6;
// 点干巢：点的地方多裂几条，运气好震下来一块
function knock(){const x=mouse[0]-gx(),y=mouse[1]-gy();if(!N.g||N.dead<1||N.busy){N.wob=.4;return}cnt('敲空巢');N.wob=.5;let k=0;for(let i=0;i<3+(Math.random()*3|0)&&!k;i++)k=snap1([x,y,13]);if(!k&&Math.random()<.35)N.pq={p:[x,y,24],k:22,t:.05};for(let i=0;i<4;i++)chip(mouse[0]+rnd(-4,4),mouse[1],.8)}
const crackPath=()=>{let o='';const g=N.g;for(const e of g.E){if(e.on)continue;const a=g.L[e.a],b=g.L[e.b];if(!a.on||!b.on)continue;const dx=b.x-a.x,dy=b.y-a.y,l=hyp(dx,dy),k=CR*.54;const v=N.co<0?-1:1;o+=`M${n(v*(e.x-dy/l*k))} ${n(e.y+dx/l*k)}L${n(v*(e.x+dy/l*k))} ${n(e.y-dx/l*k)}`}return o};
const chip=(x,y,k)=>bits.push({x,y,vx:rnd(-50,50)*k,vy:k>1?-rnd(40,170):rnd(0,30),r:rnd(.7,1.7),c:Math.random()<.2?'#DB9A2B':'#9A8262',t:0});
// ================== 乌鸦挂在巢边 ==================
// 动作本身在 hang.js 里，是时间的函数。这里管：从哪边来、飞过去接上、吃掉格子、碰碎、最后落回地上
let HV=null;const NX=[29.4,36.5],BODY0=[0,-55];
const bodyAt=s=>Side.body(s,[0,0],BODY0);
// 鸦那边的巢边在哪（都按“鸦在右边”算）
const edge=(hd,y)=>{let x=-1e9;for(const c of N.g.L)if(c.on&&abs(c.y-y)<2.7)x=Math.max(x,hd*c.x);return x+3.2};
function hangGeo(hd){const k=M()/mix(.27,1,.95),yn=Math.min(66,65*Math.min(1,k)),a=edge(hd,yn),b=edge(hd,yn-12);if(a<0||b<0)return null;let ox=b-NX[1];ox+=clamp((a-ox-NX[0])*.6,-4,0);const oy=yn-65;return{qn:[clamp(a-ox,25,32),65],qf:[b-ox,53],ox,oy}}
// 鸦那一帧的样子，搬到屏幕坐标里（给点击、接下一个动作用）
function hangSnap(d){const p=Hang.pose(d),s=p.s,o=stand(),f=p.y0>90?1:-1;Object.assign(o,{th:s.th,tail:s.tail,ts:s.ts,tt:s.tt,hc:[...s.hc],R:s.R,F:s.F,w:s.w,m:s.m,an:s.an,k:s.k||0,bl:s.bl||0,ex:s.ex,ey:s.ey,gl:12,hp:.55,off:1,nl:1,sx:f*d.m});const b=bodyAt({...s,sx:f});o.p=[d.x-OX+d.m*(p.c[0]-b[0]),d.y-OY+p.c[1]-b[1]];o.c1=[d.x-OX+d.m*p.c[0],d.y-OY+p.c[1]];V.ab=p.ab;V.af=p.af;V.still=0;msg=p.say;return o}
const posKeys=['th','tail','ts','tt','R','an'];
// 从地上起飞，一路拐到“第 t0 秒”的位置，速度也对上
function hangFly(d,p0){const e=Hang.pose({...d,t:d.t0}),e2=Hang.pose({...d,t:d.t0+.03}),m=d.m,ex=d.x-OX+m*e.c[0],ey=d.y-OY+e.c[1],v1=[m*(e2.c[0]-e.c[0])/.03,(e2.c[1]-e.c[1])/.03],hd=m,x0=me.x,y0=me.y,L=hyp(ex-x0,ey-y0),TT=clamp(L/430+.55,1.25,2.7),D1=(TT-.32)*P.sp,j=fly(x0-hd*D1,y0,'out'),st0=j.step,tf=.73,T1=j.pl.T1,es=e.s,wE=e.s.w;let c0=null,u1=0;j.dur=tf+T1;j.end=()=>{};
 j.step=(t,dt)=>{const s=st0(Math.min(t,tf+T1-1e-4),dt);msg=t<tf?'盯住上面的蜂巢':'飞到蜂巢那边去';if(t<=tf||!s.off)return s;const u=cl((t-tf)/T1),b=bodyAt(s);if(!c0)c0=[s.p[0]+b[0],s.p[1]+b[1]];const u2=u*u,u3=u2*u,h=[2*u3-3*u2+1,(u3-2*u2+u)*T1,3*u2-2*u3,(u3-u2)*T1],V0=[-hd*110,-230],k=ease((u*T1-T1+.5)/.5);
  for(const q of posKeys)s[q]=mix(s[q],es[q],k);s.hc=[mix(s.hc[0],es.hc[0],k),mix(s.hc[1],es.hc[1],k)];s.ex=mix(s.ex,es.ex,k);s.ey=mix(s.ey,es.ey,k);V.ab=mix(V.ab,e.ab,k);V.af=mix(V.af,e.af,k);if(k>.5)V.still=0;s.nl=ease((u-.55)/.3);
  const w=s.w-Math.floor(s.w),bob=2.6*sin(2*PI*(w-.3))*ease(u*5),b2=bodyAt(s);s.p=[c0[0]*h[0]+V0[0]*h[1]+ex*h[2]+v1[0]*h[3]-b2[0],c0[1]*h[0]+V0[1]*h[1]+(ey+0)*h[2]+v1[1]*h[3]-b2[1]-bob*(1-k)];
  d.ph=w-wE;d.ph-=Math.round(d.ph);return s};return j}
// 挂上去之后的整段
function hangRun(d,plan){const tE=plan.tE;let n0=0,i0=-1,did=0,ps=null;const PCs=(Hang.pose({...d,t:d.t0}),Eat.PC.slice()),K=Eat.K,j={dur:tE-d.t0,hang:1,step(t,dt){d.t=Math.min(tE,d.t0+t);const cb=T-cawT;d.cw=cb>=0&&cb<520?.8*ease(cb/80)*ease((520-cb)/140):0;label='挂巢';const s=hangSnap(d);
  if(d.k=='eat'&&N&&N.g){let c=0;PCs.forEach((q,i)=>Eat.AT.forEach((a,l)=>{if(d.t>=q.t+a+.02)c=i*3+l+1}));while(n0<c){const q=PCs[n0/3|0],l=n0%3,g=q.g[l];n0++;bite1(d,g,l==2?q.r+1.1:2.4,l)}}
  if(d.k=='dry'&&!did&&d.t>=Eat.TC){did=1;cawT=T+60;C.big=clk;crumble(d);msg='爪尖一碰，碎了'}
  s.hg={k:d.k,t:+d.t.toFixed(3),t0:d.t0,ph:+(d.ph||0).toFixed(3),n:d.n,f:d.f,v:d.v,qn:d.qn,qf:d.qf,x:d.x,y:d.y,m:d.m,...(d.cw?{cw:+d.cw.toFixed(2)}:{}),...(d.j?{j:d.j}:{})};me.x=s.p[0];me.y=s.p[1];ps=s;return s},end(){},
  // 点它一下：还挂着就吓得马上蹬开
  scare(){cawT=T;if(d.k!='eat'||d.t<Eat.TC+.35||d.t>K-.05)return;const a=Hang.pose(d).s,d2={...d,k:'esc',t:1,t0:1,j:null,cw:0},b=Hang.pose(d2).s,o={hc:[a.hc[0]-b.hc[0],a.hc[1]-b.hc[1]]};for(const q of['th','tail','ts','R','an','k','F'])o[q]=(a[q]||0)-(b[q]||0);d2.j=o;log('正吃着被吓一跳，乌鸦蹬开就跑');cnt('吓跑吃蜜');Object.assign(plan,{tE:plan.tT});const j2=hangRun(d2,plan);j2.t=0;job=j2}};return j}
// 半空接回原来的飞法，往前再滑一段落地
function hangLand(d,plan){const s0=hangSnap({...d,t:plan.tE}),s1=hangSnap({...d,t:plan.tE-.03}),dir=s0.sx>0?1:-1,v=[(s0.p[0]-s1.p[0])/.03,(s0.p[1]-s1.p[1])/.03],Va=V.ab,Vf=V.af;me.x=s0.p[0];me.y=s0.p[1];face=dir;const room=dir>0?ww-26-me.x:me.x-26,j=fly(me.x+dir*clamp(room,30,330),GY,'in'),st0=j.step,p0=[me.x,me.y],vx=v[0]*.9,TA=.95,e0=j.end;let o=null;
 j.step=(t,dt)=>{const s=st0(t,dt);msg=s.off?'飞下来':'落地';if(t<TA){const q=t*(1-t/TA)**2;s.p=[inW(s.p[0]+vx*q),Math.min(GY,s.p[1]+v[1]*q)];if(!o){o={hc:[s0.hc[0]-s.hc[0],s0.hc[1]-s.hc[1]]};for(const k of posKeys)o[k]=s0[k]-s[k];o.ab=Va-V.ab;o.af=Vf-V.af}const k=1-ease(t/.6);for(const q of posKeys)s[q]+=o[q]*k;s.hc=[s.hc[0]+o.hc[0]*k,s.hc[1]+o.hc[1]*k];V.ab+=o.ab*k;V.af+=o.af*k;s.nl=1-ease((t-.1)/.4)}return s};j.end=()=>{e0.call(j);if(N)N.busy=0;me.y=GY;C.big=clk};return j}
function hangPlan(){if(!big1())return[];const dry1=N.dead>=.6,rR=ww-N.x,rL=N.x,hd=N.co||(me.x>N.x?(rR>=620||rR>=rL?1:-1):(rL>=620||rL>=rR?-1:1)),room=hd>0?rR:rL;if(room<330)return[];const g0=hangGeo(hd);if(!g0)return[];
 const far=Math.min(room-32,640),x0=N.x+hd*far;let v='back';if(dry1&&!N.co&&(hd>0?rL:rR)>=440&&Math.random()*100<RULE.fwd)v='fwd';
 log(dry1?'乌鸦想落到干掉的空巢上':'蜂刚走，乌鸦飞上去偷吃蜜');cnt(dry1?'落干巢':'挂巢吃蜜');let d=null,pl=null;
 return[...goSide(x0,-hd,'盯着上面的蜂巢'),()=>{const g=big1()&&hangGeo(hd);if(!g||N.pq&&!N.busy&&N.dead>=1&&N.g.left<N.g.n0*.5){seq=[];return null}N.busy=1;N.pq=null;d={k:dry1?'dry':'eat',t:0,t0:0,ph:0,n:dry1?0:2+(Math.random()*3|0),f:-1,v,qn:g.qn,qf:g.qf,x:OX+N.x+hd*g.ox,y:OY+g.oy,m:hd,j:null,cw:0};if(d.n&&Math.random()<.5)d.f=Math.random()*(d.n-1)|0;
  // 从哪一刻接：离得近就晚一点接，免得要往外绕
  const c1=62.3+g.ox;while(d.t0<.75&&c1+Eat.path(d.t0)[0]>far-110)d.t0=+(d.t0+.05).toFixed(2);
  Hang.pose({...d,t:d.t0});const tT=room>=700?3.24:2.86;pl={tT,tE:dry1?(v=='fwd'?Eat.TC+1.43:Eat.TC+tT-Dry.tr):Eat.K-Eat.OFF+tT};return hangFly(d)},
  ()=>hangRun(d,pl),()=>{if(!snap)return null;const e=snap.hg||d;return hangLand({...e,cw:0,j:null},pl)},()=>{me.y=GY;C.big=clk;if(dry1){wxT=0;setTimeout0=rnd(9,18);bk=1}return null}]}
// 啄掉几格：格子空了，掉几粒渣，最后一下还会滴蜜
function bite1(d,g,r,l){const X=d.x-gx()+d.m*g[0],Y=d.y-gy()+g[1];let k=0;for(const c of N.g.L)if(c.on&&!c.eat&&hyp(c.x-X,c.y-Y)<r){c.eat=1;k++}if(k)N.g.ver++;for(let i=0;i<(l==2?6:3);i++)bits.push({x:gx()+X+rnd(-3,3),y:gy()+Y,vx:rnd(-16,30)*d.m,vy:-rnd(0,34),r:rnd(.6,1.3),c:['#E39A1F','#D59B3D','#F0B64A'][i%3],t:0});if(l==2)for(let i=0,m=1+(Math.random()*2|0);i<m;i++)drip(N.sc,N.x+X+rnd(-3,3),Y+2)}
// 干巢碰碎：离爪子越近碎得越细、裂得越早，一块块散着往下掉
function crumble(d){const g=N.g,m=d.m,q1=[(d.x-gx())+m*d.qn[0],d.y-gy()+d.qn[1]],q2=[(d.x-gx())+m*d.qf[0],d.y-gy()+d.qf[1]],near=(x,y)=>Math.min(hyp(x-q1[0],y-q1[1]),hyp(x-q2[0],y-q2[1])),fwd=d.v=='fwd',B1=g.L.filter(c=>c.on&&c.j>0&&!c.wl),S1=[];if(!B1.length)return;log('爪尖一碰，干巢整个碎了');
 for(let i=0;i<900&&S1.length<19;i++){const c=B1[Math.random()*B1.length|0],q=mix(8,21,cl(near(c.x,c.y)/70));if(S1.every(s=>hyp(s.x-c.x,s.y-c.y)>q))S1.push(c)}
 const G=S1.map(()=>[]);for(const c of B1){let b=0,bm=1e9;S1.forEach((s,i)=>{const l=hyp(c.x-s.x,(c.y-s.y)*1.1)+3.2*sin(c.x*.55+i*2)*Math.cos(c.y*.6+i);if(l<bm){bm=l;b=i}});G[b].push(c)}
 const Ps=[];for(const l of G){const left=new Set(l);while(left.size){const q=[left.values().next().value],o=[];left.delete(q[0]);while(q.length){const a=q.pop();o.push(a);for(const b of left)if(hyp(a.x-b.x,a.y-b.y)<DN){left.delete(b);q.push(b)}}let x=0,y=0;for(const c of o){c.pi=Ps.length;x+=c.x/o.length;y+=c.y/o.length}const dd=near(x,y);Ps.push({ids:o.map(c=>c.i),x,y,d:dd,t0:.05+dd/330+rnd(0,.05)})}}
 const cr=g.E.filter(e=>e.on&&g.L[e.a].on&&g.L[e.b].on&&g.L[e.a].pi!==g.L[e.b].pi).map(e=>({e,t:near(e.x,e.y)/620}));N.cb={t:0,Ps,cr,q1,m,fwd};N.dead=1;for(const q of[q1,q2])for(let i=0;i<14;i++)bits.push({x:gx()+q[0]+rnd(-4,4),y:gy()+q[1]+rnd(-5,5),vx:rnd(-95,75)*m,vy:-rnd(-10,120),r:rnd(.6,1.7),t:rnd(0,.07),c:Math.random()<.3?'#DB9A2B':'#9A8262'})}
function crumbling(d){const b=N.cb,g=N.g;b.t+=d;let v=0;b.cr=b.cr.filter(c=>c.t>b.t||(c.e.on=0,v=1,0));if(v)g.ver++;b.Ps=b.Ps.filter(p=>{if(p.t0>b.t)return true;const n0=PC.length;release(p.ids,[p.x,p.y],2);const o=PC[n0],k=1-cl(p.d/80);if(o){o.vx=((p.x-b.q1[0])*b.m/60*22+rnd(-14,14)-26*k-(b.fwd?rnd(20,95)*(1-cl(abs(p.y-52)/60)):0))*b.m;o.vy=-rnd(0,30)*k;o.w=rnd(-2.4,2.4)*(1.2+k);o.warn=1}return false});if(!b.Ps.length&&b.t>2){N.cb=null;N.st='fade';N.fs=1.3;N.busy=0}}
// ================== 蜜滴、舔蜜、喝水 ==================
let HD=[],lickCd=0;const drip=(sc,x,y)=>{if(HD.length>14)HD.shift();HD.push({sc,x,y,vy:0,r:rnd(1.7,2.7),t:0,st:0,seen:0,lick(d){this.r=Math.max(.2,this.r-d*.75)}})};
function honeyStep(d){for(const h of HD){h.t+=d;if(!h.st){h.vy+=1100*d;h.y+=h.vy*d;const H=scr[h.sc].h;if(h.y>=H){h.y=H;h.st=1}}}HD=HD.filter(h=>h.t<1200&&h.r>.25&&h.sc<scr.length);lickCd=Math.max(0,lickCd-d);
 if(lickCd||resting||!snFree()||sn.surf||sn.naked||sn.goal||sn.off||sn.run>0||sn.k<.3||!straight())return;const mx=sn.x+sn.fl*sn.k*58,ok=o=>o.sc===sn.sc&&o.st&&!o.seen&&abs(o.x-mx)<4&&!Nt.inP(o.x);use(sn.sc);
 let g=HD.find(ok),w=0;if(!g){g=FR.find(e=>ok(e)&&e.hold>8&&e.al>=1);w=1}if(!g)return;for(const o of w?FR:HD)if(o.sc===sn.sc&&abs(o.x-g.x)<(w?46:5))o.seen=1;if(Math.random()*100>RULE.lick*(w?.6:1))return;
 const t=w?{st:1,r:1,lick(){}}:g;lickCd=20;log(w?'蜗牛停下来，舔碎蜂巢上剩的蜜':'蜗牛停下来舔地上的蜜');cnt('舔蜜');take();to('lick',{lkT:t,lkD:rnd(4.2,6),lkE:0})}
const hdSvg=(i,on)=>{let o='';for(const h of HD)if(h.sc===i&&!!h.st===!!on){const x=scr[i].x0+h.x,y=scr[i].y0+h.y,a=cl((1200-h.t)/20).toFixed(1);o+=on?`<g opacity="${a}"><path d="M${n(x-h.r*1.9)} ${n(y)}Q${n(x-h.r*1.7)} ${n(y-h.r*1.25)} ${n(x)} ${n(y-h.r*1.3)}Q${n(x+h.r*1.7)} ${n(y-h.r*1.25)} ${n(x+h.r*1.9)} ${n(y)}Z" fill="#E39A1F" stroke="#8A5410" stroke-width=".5"/><path d="M${n(x-h.r*.9)} ${n(y-h.r*.75)}q${n(h.r*.4)} ${n(-h.r*.32)} ${n(h.r)} ${n(-h.r*.24)}" fill="none" stroke="#FFF0BE" stroke-width=".6" stroke-linecap="round"/></g>`:`<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(h.r*.7)}" ry="${n(h.r*1.35)}" fill="#E39A1F" stroke="#8A5410" stroke-width=".4"/>`}return o};
const poolOK=()=>{const P1=Nt.Pd;return P1.st>0&&P1.st<3&&P1.g>.7&&!P1.busy};
// 停在水边喝几口；水退了、乌鸦走近了就飞回去
function*drink(b){const P1=Nt.Pd,sd=Math.random()<.5?-1:1,sc=P1.sc,at=()=>{if(!poolOK()||P1.sc!==sc||resting)return null;const s=scr[sc],x=P1.x+sd*Nt.RX()*.97;if(!me.out&&me.sc===sc&&snap&&snap.p&&abs(snap.p[0]-x)<90&&snap.p[1]>s.h-120)return null;return[s.x0+x+sd*3,s.y0+s.h-5]};if(!at()||!(yield*go(b,at,105,1.8))){yield*back(b);return}
 log('一只蜜蜂停在水坑边喝水');cnt('蜂喝水');b.pose='sit';b.vx=b.vy=0;b.f=-sd;let t=rnd(5,9),r=.5;while(t>0){const d=yield,q=at();if(!q)break;t-=d;b.x=q[0];b.y=q[1];b.f=-sd;b.bob=.7*Math.max(0,sin(b.T*3.4));if((r-=d)<0){r=rnd(.9,1.6);const f=F;use(sc);Nt.ripple(P1.x+sd*Nt.RX()*.82,6,.6);use(f)}}b.bob=0;b.vy=-70;yield*back(b)}
// 啄地上的碎块
const heap=()=>{const L=FR.filter(e=>e.st&&e.hold>8);if(L.length<3)return null;let b=null,bn=0;for(const e of L){const k=L.filter(q=>q.sc===e.sc&&abs(q.x-e.x)<34).length;if(k>bn){bn=k;b=e}}return b};
function waxPlan(){const e0=heap();if(!e0||e0.sc!==me.sc)return[];const px=e0.x,TX=abs(L2W({p:[0,GY],sx:1,gl:H},[62,0])[0]),s=me.x<px&&px-TX>30||px+TX>ww-30?1:-1,x0=inW(px-s*TX);bk=0;log('乌鸦来啄掉下来的蜂巢');cnt('啄蜂巢');for(const e of FR)if(e.sc===me.sc)e.hold=Math.max(e.hold,45);const o=[...goSide(x0,s,'蜂走光了？过去看看'),()=>wary('左右看看，没蜂了吧')];let tg=null;
 for(let i=0;i<6;i++){o.push(()=>{tg=FR.filter(e=>e.st&&e.sc===me.sc&&abs(e.x-px)<26&&!e.go).sort(()=>Math.random()-.5)[0];if(!tg)return null;return peck(()=>[tg.x,GY-4],.7,84,'啄碎块里剩的蜜',()=>{tg.go=1;tg.hold=0;for(let j=0;j<5;j++)chip(OX+tg.x+rnd(-5,5),OY+GY-5,1.3)})});if(i%2)o.push(()=>J(.75,(u,t,s)=>{msg='仰头咂咂嘴，甜的';const k=ease(u/.25)*ease((1-u)/.3);body(s,lerp(UP,{P:-7,x:32,y:-113,R:-22},k));s.k=.12*k*(1+sin(t*22));s.bl=Math.max(s.bl,.5*k)}))}
 o.push(Peck.glee,()=>{C.big=clk;return null});return o}
// ---- 每一帧 ----
function step(d){for(const b of bits){b.t+=d;b.vy+=620*d;b.x+=b.vx*d;b.y+=b.vy*d;const s=scr[scrAt(b.x,b.y)],fl=s.y0+s.h-1;if(b.y>fl){b.y=fl;b.vy*=-.25;b.vx*=.5}}bits=bits.filter(b=>b.t<2.2);cool=Math.max(0,cool-d);if(sn.run>0)sn.run-=d;const f0=F;
 for(const b of BS){b.T+=d;const r=b.g.next(d);if(r.done)b.dead=1;if(abs(b.vx)>14&&b.pose!='sit')b.f=b.vx>0?1:-1}BS=BS.filter(b=>!b.dead);if(N&&N.cb)crumbling(d);pieces(d);honeyStep(d);
 if(!N){if(E.bee&&!cool&&!night()&&!resting)for(const p of plants)if(p.mode=='grow'&&p.b>.35&&!p.bzr&&!(p.w>0)){p.bzr=1;if(lk(RULE.hive)){found();break}}use(f0);return}
 if(N.wob)N.wob=Math.max(0,N.wob-d*1.6);N.ds+=Math.max(-d,Math.min(d*(N.st=='new'?.0165:.02),N.size-N.ds));N.dh+=(N.h-N.dh)*Math.min(1,d*.25);
 if(!live()){fall(d);use(f0);return}
 if(!E.bee){leave('蜜蜂走了');use(f0);return}
 guards(d);if(N.st=='new'){if(N.ds>=-.002){N.ds=0;N.st='live';log('蜂巢筑好了')}use(f0);return}
 snailWatch();if(!resting){N.life-=d;if(!night())N.hT+=d;N.h=cl((N.hT-540)/780);if(N.hT>1560){leave();use(f0);return}if(N.life<=0){leave('住够了，蜜蜂搬家了');use(f0);return}
  if((N.fq=(N.fq??2)-d)<=0&&!night()){N.fq=rnd(3,7);const fl=plants.filter(p=>flow(p)&&p.b>.38&&!crowOn(p)&&!(p.wt>0));if(fl.length&&BS.filter(b=>b.kind=='forage').length<2&&fliers()<5)send(fl[Math.random()*fl.length|0])}
  if((N.wt=(N.wt??rnd(8,25))-d)<=0){N.wt=rnd(25,60)/LV;if(!night()&&poolOK()&&fliers()<4&&!BS.some(b=>b.kind=='drink')&&Math.random()<.6)mk(drink,{kind:'drink'})}
  if((N.next-=d)<=0&&!night()&&fliers()<3){N.next=rnd(12,30)/LV;if(!plants.some(p=>flow(p)&&p.b>.38)){if(Math.random()<.35)mk(away,{kind:'away'});else round()}}}
 use(f0)}
const send=p=>mk(b=>forage(b,p),{kind:'forage'}),round=()=>{const k=1+(Math.random()*3|0);for(let i=0;i<k&&fliers()<4;i++)mk(b=>patrol(b,rnd(6,11)),{kind:'patrol'})};
// ---- 画 ----
const qz=(v,k)=>Math.round(v*k)/k,nestSvg=()=>N.g?Bee.comb(N.g.L.filter(c=>c.on).map(c=>N.co<0?{...c,x:-c.x}:c),qz(N.dh,12),qz(N.dead,14),crackPath()):N.co?Bee.comb(Bee.cells(qz(N.ds,80),qz(N.dh,12),1),qz(N.dh,12),0):Bee.nest(qz(N.ds,80),qz(N.dh,12));
const fr1=(e,s)=>`<g transform="translate(${n(s.x0+e.x)} ${n(s.y0+e.y)}) rotate(${n(e.a*DEG)})"${e.al<1?` opacity="${e.al.toFixed(1)}"`:''}>${e.svg}</g>`;let gk=[],gh=[];
let nk='',nh='';function draw(i){let hv='',ht='',be='',hg='',hf='';if(N&&N.sc===i){const s=S0(),key=[Math.round(N.ds*80),Math.round(N.dh*12),Math.round(N.dead*14),N.g?'g'+N.g.ver:'',N.co||0].join();if(key!==nk){nk=key;nh=nestSvg()}hv=nh;const a=N.wob?1.1*N.wob*sin(T/16):0;ht=`translate(${n(s.x0+N.x+(N.co?0:a))} ${n(s.y0)})${N.co<0?' scale(-1 1)':''}|${(N.fd??1).toFixed(2)}`}
 if(FR.length){if(gk[i]!==fver){gk[i]=fver;gh[i]=FR.filter(e=>e.sc===i&&e.st).map(e=>fr1(e,scr[i])).join('')}hg=gh[i]}hg=hdSvg(i,1)+hg;hf=hdSvg(i,0)+FR.filter(e=>e.sc===i&&!e.st).map(e=>fr1(e,scr[i])).join('')+PC.filter(o=>o.sc===i).map(o=>fr1(o,scr[i])).join('');
 const B=scr[i].b,inn=(x,y)=>x>B.x-20&&x<B.x+B.width+20&&y>B.y-20&&y<B.y+B.height+20;
 for(const b of BS){if(b.hid||b.al<=.02)continue;let x=b.x,y=b.y+(b.bob||0),tf,id;if(b.pose=='back'){if(!N)continue;x=gx()+b.nq[0];y=gy()+b.nq[1];b.x=x;b.y=y;id='back';tf=`translate(${n(x)} ${n(y)}) rotate(${n(b.a+(b.wig||0))}) scale(${K})`}else{id=b.pose=='sit'?'sit':(b.pose=='dive'?'d':'f')+(Math.floor(b.T*26)%2);const r=b.pose=='sit'?0:clamp(b.vy*.09,-24,24)+clamp(abs(b.vx)*.05,0,9);tf=`translate(${n(x)} ${n(y)}) scale(${b.f*K} ${K}) rotate(${n(r)})`}if(inn(x,y))be+=`<use href="#bee_${id}" transform="${tf}"${b.al<1?` opacity="${b.al.toFixed(2)}"`:''}/>`}
 for(const b of bits)if(inn(b.x,b.y))be+=`<circle cx="${n(b.x)}" cy="${n(b.y)}" r="${n(b.r)}" fill="${b.c}" opacity="${cl((2.2-b.t)*2).toFixed(2)}"/>`;return[hv,ht,be,hg,hf]}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
return{get FR(){return FR},get PC(){return PC},heap,hangPlan,snap1,HD:()=>HD,big1,drink:()=>mk(drink,{kind:'drink'}),poolOK,drip,set(o){if(o.K)K=o.K;if(o.SP)SP=o.SP},
 shell,dropAt(n,x,bigAll){const g=N.g=N.g||graph(),L=g.L,a=L.filter(c=>c.on).sort((p,q)=>q.y-p.y||abs(p.x)-abs(q.x))[0],Q=[a.i],S1=new Set(Q);if(bigAll)for(const c of L)if(c.on&&c.j)S1.add(c.i);for(let i=0;i<Q.length&&S1.size<n;i++)for(const e of g.E){const k=e.a===Q[i]?e.b:e.b===Q[i]?e.a:-1;if(k>=0&&L[k].on&&L[k].j&&!S1.has(k)&&S1.size<n){S1.add(k);Q.push(k)}}const id=[...S1];let mx=0;for(const i of id)mx+=L[i].x/id.length;N.x=x-mx;release(id,[mx,0],1)},demoSnail(dir,force){if(sn.st!='gone')return;spawnS();Object.assign(sn,{st:'crawl',e:1,b:0,pop:1,surf:2,y:0,x:N.x-dir*(50*M()+130),fl:dir,flv:dir,k:.55,kk:.55});N.sw=force?1:0;give();SB.k.left=2000;SB.k.rest=0},step,draw,found,leave,poke,waxPlan,send,round,D,get N(){return N},get list(){return BS},away:()=>mk(away,{kind:'away'}),
 near:(i,sf,p)=>N&&N.sc===i&&(N.co&&sf===N.co&&scr[i].h-p<170||sf===2&&abs(N.x-p)<135||sf===0&&N.st=='empty'&&N.dead>.5&&abs(N.x-p)<120),
 hit(x,y){if(!N||!['live','empty'].includes(N.st))return false;const a=N.co?Math.max(0,(x-gx())*N.co):x-gx(),b=y-gy(),m=M();return b>=-2&&b<78*m&&Math.pow(abs(a)/(52*m),2.1)+Math.pow(Math.max(0,b)/(78*m),2.1)<1},
 grow(){if(live())honey(3)},hungry(){if(N)N.hT=1000},put(o){N={co:0,ds:0,h:0,dh:0,dead:0,clicks:0,hT:0,n:0,t:0,st:'live',life:rnd(3600,7200),next:rnd(4,9),gt:0,ang:0,y:0,wob:0,eat:0,mu:0,size:0,...o};N.ds=o.ds??N.size;N.h=N.dh=cl((N.hT-540)/780)},
 save:()=>N&&['live','new','leave','empty'].includes(N.st)?{id:scr[N.sc].id,x:N.x/scr[N.sc].w,co:N.co||0,size:N.size,hT:N.hT,clicks:N.clicks,life:N.life,e:N.st=='empty'||N.st=='leave'?1:0,age:N.age||0,dh:N.dh}:null,
 load(o,i){const co=o.co||0;if(co&&!cornerOK(i,co))return;this.put({sc:i,co,x:co?(co>0?-Bee.WX:scr[i].w+Bee.WX):Math.max(110,Math.min(scr[i].w-110,o.x*scr[i].w)),size:o.size,hT:o.hT,clicks:o.clicks,life:o.life,...(o.e?{st:'empty',ct:3,age:o.age||0,c1:o.age>84?1:0}:{})})},
 screens(map,old){BS=[];PC=[];FR=[];HD=[];fver++;if(N){N.busy=0;if(N.cb){N=null;cool=600}}if(!N)return;const j=map[N.sc]??-1;if(j<0||!live()&&N.st!='empty'){N=null;return}if(N.co){if(!cornerOK(j,N.co)){N=null;return}N.x=N.co>0?-Bee.WX:scr[j].w+Bee.WX}else N.x=Math.max(110,Math.min(scr[j].w-110,N.x/old[N.sc].w*scr[j].w));N.sc=j},
 reset(){N=null;BS=[];bits=[];FR=[];PC=[];HD=[];lickCd=0;fver++;wxT=setTimeout0=bk=0;cool=0;sn.run=0}}})();

// ---------- 屎里发芽：一定要没菜了才开始数，数到第几泡，就从刚拉的那一泡里长 ----------
function landed(p){cnt('拉屎');if(!E.veg||hasVeg()||seeds.some(s=>!s.gone&&!s.end)||Hide.H.on){C.poopN=0;return}if(!C.poopN)C.poopN=1+(Math.random()*4|0);if(--C.poopN>0){log(`没有菜了，再拉 ${C.poopN} 泡就会发芽`);return}
 const x=p.x+p.ds[0][0],q0=PM.mk({kind:Math.random()<.5?'cabbage':'lettuce'});q0.f=x/ww;q0.sc=F;plants.push(q0);p.hold=q0;log('屎里长出了一棵菜');cnt('屎里发芽')}
// ---------- 菜的三个节点：长成、盛花、结籽 ----------
function onMature(p){if(!E.snail||Rite.on)return;
 if(sn.st=='gone'){if(lk(RULE.come*(Nt.isNight()?1.4:1)))spawnS(p);return}
 if(snFree()&&sn.sc===p.sc&&!sn.naked&&sn.k>.4&&!sn.goal&&!sn.off&&lk(RULE.smell*(Nt.isNight()?1.4:1)))smell(p)}
const snFree=()=>sn.br&&sn.st=='crawl'&&!SB.pressed,straight=()=>SB.straight();
function smell(p){sn.goal=p;setGoal(p);sn.half=null;log('蜗牛闻到菜味，爬过来了');if(sn.br&&straight()){take();to('sniff')}}
const crowBusy=()=>Rite.on&&!Rite.left()||C.off;
function onBloom(p){if(Zz.st)Zz.wake();if(!E.crow||crowBusy())return;const here=!me.out;if(!here&&!ck(RULE.cb))return;if(!here)cnt('来');const k=pick(RULE.snap)?(Math.random()<.5?'topB':'bite'):here&&Math.random()<.5?null:'cling';if(!k)return;C.tasks.push({p,k});p.wt=45;if(!here)log('开花了，乌鸦飞来了')}
function onRipe(p){if(Zz.st)Zz.wake();if(!E.crow||crowBusy())return;const here=!me.out;if(!here&&!ck(RULE.cs))return;if(!here){cnt('来');log('结籽了，乌鸦飞来了')}if(pick(RULE.shake)){C.tasks.push({p,k:['topR','tug','give'][Math.random()*3|0]});p.wt=45}else if(!here)arrive()}
// ---------- 蜗牛 ----------
const WK=()=>{const p=sn.goal;return p.wall?(PM.isCorner(p)?2:1):0};
Object.assign(sn,{br:0,sc:0,surf:0,h:0,goal:null,gd:1,snf:0,sw:0,chew:0,m:null,ml:null,mo:null,lift:0,E:null,nL:18,half:0,pop:1,off:0,cu:0,cd:0,flv:-1});sn.st='gone';
function setGoal(p){const x=PM.pos(p)[0];sn.gd=p.wall?(PM.isCorner(p)?-p.wall:1):(sn.st=='gone'?(x>ww/2?1:-1)*(Math.abs(x-ww/2)<150&&Math.random()<.5?-1:1):x>=sn.x?1:-1)}
const nearS=()=>{const p=sn.goal,[x,y]=PM.pos(p),w=WK();return w==1?GY-y-42:x-sn.gd*56};
function spawnS(p){const sc0=p?p.sc:Math.random()*scr.length|0;use(sc0);sn.br=0;sn.sc=sc0;const small=pick(Q.small)&&!p,k=Q.sz*rnd(.95,1.05);Object.assign(sn,{hot:0,slow:0,ate:0,back:null,wt:0,rest:0,sv0:0,out0:0,lay:0,k:small?.22:k,kk:k,e:0,b:0,g:1,naked:0,cr:0,rot:0,tp:null,tl:0,big:0,lk:0,stay:0,pin:0,settle:0,wait:0,ws:8,willBreak:0,shake:0,sq:0,sv:0,vx:0,vy:0,om:0,surf:0,h:0,goal:null,snf:0,sw:0,lift:0,off:0,mv:0,y:GY});cnt('蜗牛来');
 if(p){setGoal(p);sn.goal=p;sn.surf=WK()==1?p.wall:0;const s=nearS()-sn.gd*70;if(sn.surf){sn.h=Math.max(20,s);sn.x=p.wall>0?0:ww}else sn.x=Math.max(30,Math.min(ww-30,s));sn.fl=sn.gd;log('蜗牛闻着味，从边上冒出来了')}
 else{sn.x=rnd(90,ww-90);sn.fl=Math.random()<.5?-1:1;log(small?'冒出来一只小蜗牛':'冒出来一只蜗牛')}sn.flv=sn.fl;sn.pop=0;to('hide')}
const scareS=()=>{if(sn.st!='gone'&&sn.e>.3)to('retract',{e0:sn.e,sv:-4,ws:8,pin:0,settle:1})};
const MINE={sunIn:1,sunOut:1,turnW:1,wetOut:1,lick:1,hide:1,out:1,sniff:1,come:1,eat:1,done:1,corner:1,down:1,sinkS:1};
const EAT={eat:140,chew:1.1,rest:40};
const sPos=()=>sn.surf===1||sn.surf===-1?sn.h:sn.x,litS=()=>Nt.lit(sn.sc,sn.surf,sPos());
// 爬着的时候碰上太阳和水。返回 true 表示已经接手
function weather(d){const s=sn,k=SB.k,L=litS();s.h=GY-s.y;if(resting){if(s.off)return false;take();to('sunIn',{rest:1});return true}
 if(L>.3&&!s.hot){s.hot=1;if(!s.naked&&!s.goal&&(s.ate||Math.random()<.5)){s.ate=0;take();to('sunIn');return true}s.slow=1}else if(L<.05){s.hot=0;s.slow=0;s.ate=0}
 k.ec=mix(k.ec??1,s.slow&&L>.12?.74:1,Math.min(1,d*2));SB.V.sp=20*mix(1,.45,cl((1-k.ec)/.26))*(s.run>0?2.3:1);if(s.slow&&L>.12&&Math.random()<d*.75&&!s.surf)Nt.drop(OX+s.x+s.fl*s.k*rnd(28,44),OY+GY-s.k*rnd(34,46),-s.fl*rnd(8,18),-rnd(18,30));
 const P=Nt.Pd;if(!s.surf&&P.sc===s.sc&&P.g>.12){const rx=Nt.RX(),dx=P.x-s.x;if(Math.abs(dx)<rx+s.k*36){take();to('wetOut',{ox:dx>=0?-1:1});return true}if(dx*k.dir>0&&Math.abs(dx)-rx<s.k*50+2){const g0=s.goal;take();s.back=g0||s.back;s.goal=null;to('turnW');Nt.ripple(P.x-Math.sign(dx)*rx*.84,13,.9);return true}}
 return false}
const REST_={shell:1,ball:1,crawl:1,come:1,down:1};
// 从原来的大脑接过来
function take(){const k=SB.k,P=SB.pose,j=SB.sideJ();sn.sc=k.scr;use(sn.sc);sn.br=0;sn.surf=j===0?0:j===1?-1:j===3?1:2;sn.x=P.x-OX;sn.y=P.y-OY;sn.h=GY-sn.y;const f=j===0||j===1?k.dir:-k.dir;sn.fl=sn.flv=f;Object.assign(sn,{st:'crawl',t:0,e:1,b:0,g:k.g,naked:k.naked?1:0,rot:0,cr:0,sq:0,sv:0,tp:null,tl:0,big:0,lk:0,pin:0,stay:0,settle:0,ws:8,willBreak:0,shake:0,ph:k.ph,mv:k.mv,snf:0,sw:0,lift:0,m:null,mo:null,pop:1,vx:0,vy:0,om:0});SB.k.goal=null}
// 交还给原来的大脑
function give(){use(sn.sc);const j=[0,3,2,1][sn.surf<0?3:sn.surf],x=OX+(sn.surf===1?0:sn.surf===-1?ww:sn.x),y=OY+(sn.surf===2?0:sn.surf?GY-sn.h:GY),dir=(j===0||j===1?1:-1)*sn.fl;SB.V.S=sn.k;SB.place(sn.sc,j,x,y,{dir,g:sn.g,naked:!!sn.naked,st:sn.st=='ball'?'ball':sn.st=='shell'?'shell':'crawl',t:sn.t,rot:sn.rot,ph:sn.ph});sn.br=1;sn.stay=sn.pin=0;sn.m=null;sn.lift=0}
function goalStep(){const p=sn.goal,k=SB.k;if(!plants.includes(p)||PM.doomed(p)||p.mode!='grow'||p.w>0||p.b>0||(k.st=='crawl'&&p.sc!==k.scr)||['carry','held','fall','roll'].includes(k.st)){sn.goal=null;k.goal=null;SB.force(null);return}
 if(k.st!='crawl'){k.goal=null;return}if(k.goal||!straight())return;use(p.sc);const[px,py]=PM.pos(p),w=WK();
 if(w==0)sn.gd=SB.dirTo(p.sc,0,OX+px,OY+GY)>0?1:-1;const j=w==1?(p.wall>0?3:1):0,x=OX+(w==1?(j==3?0:ww):Math.max(20,Math.min(ww-20,nearS()))),y=OY+(w==1?GY-nearS():GY);
 SB.goTo(p.sc,j,x,y,()=>{if(sn.goal!==p||!sn.br)return;take();sn.goal=p;beginEat(p)})}
function beginEat(p){const s=sn;if(s.half==null||!(p.e>0))s.half=pick(RULE.half)?1:0;s.fl=s.gd;p.side=-s.gd;s.lay=0;s.swp=false;s.want=null;s.hold0=0;s.back=null;to('eat');log(p.e>0?'蜗牛接着啃':s.half?'蜗牛开始啃菜（只想啃一半）':'蜗牛开始啃菜');cnt('啃菜')}
function brainSnail(d){const s=sn;if(s.k<s.kk)s.k=Math.min(s.kk,s.k+d*.33/300);SB.V.S=s.k;if(s.goal)goalStep();if(!s.br)return;snShot=SB.step(d*1000);if(!s.br)return;const k=SB.k,P=SB.pose,j=SB.sideJ();s.sc=k.scr;use(s.sc);s.x=P.x-OX;s.y=P.y-OY;s.surf=j===0?0:j===1?-1:j===3?1:2;s.st=k.st=='crawl'?'crawl':'busy';if(k.st=='crawl'&&straight()&&!SB.pressed&&weather(d))return;s.naked=k.naked?1:0;s.g=k.g;s.e=k.e;s.b=k.b;s.fl=j===0||j===1?k.dir:-k.dir;if(s.off&&k.st=='crawl'&&straight()&&!SB.pressed){take();to('sinkS')}}
function snailTick(d){const s=sn;if(s.st=='gone'){stepBits(d);return}
 if(s.br){stepBits(d);brainSnail(d);return}use(s.sc);
 if(REST_[s.st]&&!C.mt&&!s.pin&&!(s.off&&s.st=='crawl')){give();stepBits(d);return}
 if(s.k<s.kk&&s.st!='held'&&!s.naked){s.k=Math.min(s.kk,s.k+d*.33/300)}
 if(resting&&!s.off&&['crawl','sniff','come','eat','done'].includes(s.st)&&s.g>.99&&!C.mt){s.goal=null;to('sunIn',{rest:1})}
 if(s.st=='crawl'){if(s.off){to('sinkS');return}if(s.goal){if(plants.includes(s.goal)&&!PM.doomed(s.goal)&&s.goal.mode=='grow'&&!s.goal.w&&!s.goal.b)to('come');else s.goal=null}else if(s.surf)to('down')}
 if(!MINE[s.st]){stepS(d);if(s.surf===2)s.y=0;else if(s.surf){s.y=GY-s.h;s.x=s.surf>0?0:ww}s.flv+=(s.fl-s.flv)*Math.min(1,d*7);s.snf*=Math.exp(-d*4);s.lift=Math.max(0,s.lift-d*3);return}
 stepBits(d);s.t+=d;s.ph+=d*.8;let mv=0;const p=s.goal,sG=()=>s.surf?s.h:s.x,sS=v=>{if(s.surf)s.h=v;else s.x=v};
 const crawl=(to1,v)=>{const q0=to1-sG(),dir=Math.sign(q0);s.fl=dir||s.fl;const m=d*v*Math.max(0,1+.8*sin(s.ph));mv=1;s.ph+=d*3.4;if(Math.abs(q0)<=m){sS(to1);return 1}sS(sG()+dir*m);return 0};
 if(['sniff','come','eat'].includes(s.st)&&(!p||!plants.includes(p)||PM.doomed(p)||p.mode!='grow')){s.goal=null;s.m=null;to('crawl')}
 else switch(s.st){
 case'sunIn':{const t=s.t;if(t<.5)s.e=1-.2*sin(PI*Math.min(1,t*2.4));else if(t<.85){s.e=mix(1,.62,ease((t-.5)/.35));s.sw=5*sin(t*30)*(1-(t-.5)/.35)}else if(t<1.3)s.e=mix(.62,0,ease((t-.85)/.45));else{s.e=0;s.sw=0;if(!s.sv0){s.sv0=1;s.sv=-3}s.wt=resting||litS()>.05?0:(s.wt||0)+d;if(s.off)to('sinkS');else if(s.wt>1.3){s.wt=0;s.sv0=0;s.rest=0;to('sunOut')}}break}
 case'sunOut':{const t=s.t;if(t<.9)s.e=.76*ease(t/.9);else if(t<2){const u=(t-.9)/1.1;s.e=.76+.06*sin(t*3);s.sw=8*sin(t*5)*sin(PI*u);s.snf=sin(PI*u)}else{s.e=mix(s.e,1,ease((t-2)/.9));s.snf*=.95;s.sw*=.9}if(t>2.9){s.e=1;s.hot=litS()>.05?1:0;to('crawl')}break}
 case'turnW':{const t=s.t;if(t<.55){s.e=1-.32*sin(PI*Math.min(1,t*2));s.x-=s.fl*d*7*(1-t/.55)}else if(t<1.85){const u=(t-.55)/1.3;s.e=1;s.sw=9*sin(t*5.4)*sin(PI*u);s.snf=sin(PI*u)}else{s.sw=s.snf=0;s.fl=-s.fl;to('crawl');SB.k.left=300;SB.k.rest=0}break}
 case'wetOut':{const t=s.t,P=Nt.Pd,rx=Nt.RX();if(t<.5)s.e=1-.2*sin(PI*Math.min(1,t*2.4));else if(t<1.7){const u=(t-.5)/1.2;s.e=1;s.sw=10*sin(t*5.2)*sin(PI*u);s.snf=sin(PI*u)}else if(P.st&&P.sc===s.sc&&Math.abs(s.x-P.x)<rx+s.k*50&&!s.out0){s.sw=s.snf=0;let o=s.ox;const x1=P.x+o*(rx+s.k*52);if(x1<20||x1>ww-20)s.ox=o=-o;if((s.wt=(s.wt||0)+d)>.75){s.wt=0;Nt.ripple(s.x+rnd(-14,14),14,.8)}crawl(P.x+o*(rx+s.k*56),30)}else{s.out0=(s.out0||0)+d;s.shake=1.6*sin(T/22)*(1-cl(s.out0/.6));if(Math.random()<d*22)Nt.drop(OX+s.x+rnd(-20,20)*s.k,OY+GY-rnd(4,30)*s.k,rnd(-40,40),-rnd(30,70),1);if(s.out0>.6){s.out0=0;s.shake=0;to('crawl');SB.k.left=300;SB.k.rest=0}}break}
 case'lick':{const t=s.t,g=s.lkT,go=g&&(g.r>.25||g.st)&&t<s.lkD;s.m=s.ml=[76+2.5*sin(t*2.1),-1];if(t>.7&&go){s.chew=Math.abs(sin(t*3.6));if(g.lick)g.lick(d)}else s.chew=0;if(go)s.lkE=t;else if(t>(s.lkE||0)+.75){s.m=null;s.lift=0;s.lkT=null;to('crawl');SB.k.left=300;SB.k.rest=0}break}
 case'hide':s.e=0;s.pop=ease(s.t/1.5);if(s.t>2.1)to('out');break;
 case'out':s.pop=1;s.e=cl(s.t/1.8*1.02-.06*sin(PI*Math.min(1,s.t/1.8*2)));if(s.t>=1.8){s.e=1;to(s.goal?'sniff':'crawl')}break;
 case'sniff':{const u=s.t/2;s.snf=ease(u*5)*(1-ease((u-.85)/.15)*.5);s.sw=sin(s.t*5.2)*9*ease(u*4)*(1-ease((u-.75)/.25));if(u>=1)to('come');break}
 case'come':if(!C.mt)break;s.snf=mix(s.snf,.35,d*2);s.sw*=1-d*4;if(WK()==1&&!s.surf){const wx=p.wall>0?34:ww-34;if(crawl(wx,25))to('corner',{cd:1,surf:p.wall,h:0,cu:0})}else if(s.surf&&(WK()!=1||s.surf!==p.wall))to('down');else if(crawl(nearS(),25))beginEat(p);break;
 case'corner':s.cu=Math.min(1,s.t/1.6);mv=1;s.ph+=d*3;if(s.cu>=1){if(s.cd>0){s.h=34;s.fl=1;to('come')}else{const w=s.surf;s.surf=0;s.x=w>0?34:ww-34;s.y=GY;s.fl=w;s.flv=w;to('crawl')}}break;
 case'down':if(crawl(34,24))to('corner',{cd:-1,cu:0});break;
 case'eat':{s.snf*=1-d*2;s.sw*=1-d*4;const stop=s.half?Math.ceil(s.nL*.5)/s.nL:1,cyc=5/EAT.chew,TT=T/1000,z=(TT%(cyc*(1+EAT.rest/100)))/cyc,work=z<1,Et=s.E,W=s.want,dist=W&&s.m?Math.hypot(s.m[0]-W[0],s.m[1]-W[1]):99;
  // 换到茎的另一侧：先退出来，再从那一边探进去；嘴没到位就不咬
  s.swp=!!Et&&Et.ph=='cut'&&!!Et.back!==!!s.lay;if(s.swp&&dist<7){s.lay=Et.back?1:0;s.swp=false;s.hold0=0}const wait=s.swp||Et&&Et.ph=='cut'&&Et.c<.05&&dist>5&&(s.hold0||0)<5;s.hold0=wait?(s.hold0||0)+d:0;
  if(s.t>1.2&&work&&!wait){const v=Et&&Et.ph=='eat'?.35+1.3*sin(TT*EAT.chew*PI)**2:1;p.e=Math.min(stop,p.e+d/EAT.eat*(1+EAT.rest/100)*v)}p.fix=0;s.chew=work?Math.abs(sin(TT*EAT.chew*PI)):mix(s.chew,0,Math.min(1,d*6));
  if(p.e>=stop){s.chew=0;if(p.e>=1){if(pick(RULE.re)){Object.assign(p,{e:0,fix:0,re:1,t:.34,h:0,b:0,seed:p.seed+7});PM.rebirth(p);log('菜被啃光了，残根还能再长')}else{Object.assign(p,{e:0,fix:0,re:1,t:.34,h:0,b:0,mode:'dead'});log('菜被啃光，残根也死了')}}else log('蜗牛啃了一半，不想吃了');s.goal=null;s.ate=1;to('done')}break}
 case'done':if(s.t>1.3){s.fl=-s.gd;if(s.surf)to('down');else to('crawl')}break;
 case'sinkS':s.e=1-ease(s.t/.8);if(s.t>.9){s.e=0;s.pop=1-ease((s.t-.9)/1.3)}if(s.t>2.3){to('gone');log('蜗牛缩回壳里，沉下去了')}break}
 s.mv+=(mv-s.mv)*Math.min(1,d*6);s.flv+=(s.fl-s.flv)*Math.min(1,d*7);if(s.surf===2)s.y=0;else if(s.surf){s.y=GY-s.h;s.x=s.surf>0?0:ww}else s.y=GY;
 const eating=s.st=='eat'&&s.goal;if(eating)eatPose(d);const lk1=s.st=='lick';s.lift=mix(s.lift||0,eating||lk1&&s.lkE>s.t-.05?1:0,Math.min(1,d*(eating?1.6:lk1?5:2.6)));if(!eating&&!lk1&&s.lift<.02)s.m=null}
// 嘴跟着正在啃的那片叶子走
function eatPose(d){const s=sn,p=s.goal,t=s.E,w=WK(),dd=s.gd,K=s.k,[px,py]=PM.pos(p),P0=w==1?GY-py:px,R=36*K/.6,c=(t?t.ph:'cut')=='cut',bx=t&&t.bx!=null?t.bx:0,bz=t&&t.bz!=null?t.bz:0,sp=t&&t.sp!=null?t.sp*dd:0,far=Math.max(0,sp);let want,body;
 if(w==1){const y=P0+bz*84;want=s.swp?[y-34,30]:c?[y-4+(s.lay?5:0),Math.max(11,Math.abs(bx)*84+9)]:[y-(s.lay?20:12),24];body=want[0]-R}
 else{const b0=P0+bx*84,hz=w==2?bz*84:0;want=s.swp?[b0-dd*66,13]:c?(s.lay?[b0+dd*(sp*10+3),12+hz]:[b0+dd*(far*11-8),8.5+hz]):[b0-dd*(s.lay?46:34),12.5+hz*.4];body=want[0]-dd*(c&&!s.swp?46:40)*K/.6}
 s.want=want;const g=s.surf?s.h:s.x;if(!s.m)s.m=[want[0]-dd*18,want[1]-10];const r=1-Math.exp(-d*3.6);s.m[0]+=(want[0]-s.m[0])*r;s.m[1]+=(want[1]-s.m[1])*r;const q0=body-g,v=Math.max(-1,Math.min(1,q0/8));if(Math.abs(q0)>3){const n1=g+v*20*.85*d;if(s.surf)s.h=n1;else s.x=n1;s.mv=mix(s.mv,.6,Math.min(1,d*5));s.ph+=d*2*Math.abs(v)}
 const g2=s.surf?s.h:s.x,ch=s.chew||0;s.ml=Snail.reach((s.m[0]-g2)*s.fl/K+ch*2.2,-(s.m[1])/K+ch*1.5);const ms=g2+s.ml[0]*K*s.fl,mh=-s.ml[1]*K;s.mo=w==1?{x:(mh-2)*p.wall,y:ms-P0-3}:{x:ms-P0-dd*3.5,y:mh}}
const stepBits=d=>{for(const p of shards){p.t+=d;p.vy+=900*d;p.x+=p.vx*d;p.y+=p.vy*d;p.a+=p.w*d;if(p.y>p.gy-2){p.y=p.gy-2;p.vy*=-.3;p.vx*=.6;p.w*=.5}}shards=shards.filter(p=>p.t<4);for(const c of dust){c.t+=d;c.vy+=300*d;c.x+=c.vx*d;c.y=Math.min(c.gy,c.y+c.vy*d)}dust=dust.filter(c=>c.t<.5)};
const snTxt=()=>({air:'壳飞出去了',roll:'弹回来，滚来滚去',shell:`躲在壳里，${Math.max(0,Math.ceil(sn.ws-sn.t))} 秒后出来`,emerge:'探头出来，接着爬',crawl:sn.naked?`没壳了，自己慢慢长 ${Math.round(sn.g*100)}%`:'到处爬',ball:'吓成一团小肉球',uncurl:'慢慢伸开，光着身子爬',bfall:'撞碎了',retract:'缩进壳里',grab:'被咬住了',held:'被叼住了'}[sn.st]||'');
const snTx=()=>({hide:'蜗牛的壳从边上冒出来',out:'蜗牛探出头来',sniff:'蜗牛闻到味，竖起触角',come:'蜗牛闻着味爬过去',eat:sn.goal?`蜗牛在啃菜，已经啃了 ${Math.round(sn.goal.e*100)}%`:'',done:'蜗牛吃好了',corner:'蜗牛转过墙角',down:'蜗牛从墙上爬下来',sinkS:'蜗牛要走了',sunIn:resting?'蜗牛缩在壳里休息':'蜗牛晒到了，缩回壳里等光走',sunOut:'蜗牛探出来看看',turnW:'蜗牛碰到水，掉头',wetOut:'蜗牛脚下冒水了，从近的那边爬出去',lick:'蜗牛在舔地上的蜜'}[sn.st]||snTxt());
// ---------- 乌鸦的打算 ----------
function arrive0(){me.out=0;C.m='w';job=null;C.stay=rnd(3300,3900);C.big=clk-rnd(60,150);C.napAt=0;C.fromBath=-1e9;C.poopAt=clk+rnd(120,240);C.meetAt=clk+rnd(15,90);C.rolled=-1;C.eat=null;C.rest=0;cur={...UP};snap=null;bl0=null;V.still=0}
const enter=(x,f,sc)=>{me.sc=sc??me.sc;use(me.sc);arrive0();let d=f||(x>ww/2?-1:1);if(!f&&!outer(-d))d=-d;face=d;if(outer(-d)){me.x=d>0?-80:ww+80;me.y=Math.max(60,hh*.2)}else{me.x=inW(x-d*300);me.y=-90}return wrapF(fly(x,GY,'in'),'乌鸦飞来了')};
function arrive(sc,x){if(!me.out)return;const j=sc??(Math.random()*scr.length|0);seq=[()=>{use(j);return enter(x??rnd(ww*.2,ww*.8),0,j)}]}
// 飞到另一块屏幕
const goScreen=(j,x)=>j===me.sc?[]:[()=>{const a=scr[me.sc],b=scr[j],x1=(x??rnd(b.w*.2,b.w*.8)),X=x1+b.x0-a.x0;return X>me.x!==face>0?flip(-face):null},()=>{const a=scr[me.sc],b=scr[j],x1=x??rnd(b.w*.2,b.w*.8),f=fly(x1+b.x0-a.x0,b.y0+b.h-a.y0),e=f.end;f.end=()=>{e.call(f);me.sc=j;me.x=x1;use(j);me.y=GY;snap=null;prv=from=null};return wrapF(f,'飞到另一块屏幕')}];
const meetOK=()=>E.snail&&sn.st!='gone'&&sn.sc===me.sc&&(!sn.br||SB.k.st=='crawl'&&!SB.pressed&&straight())&&!sn.surf&&!sn.naked&&!sn.off&&sn.g>.99&&['crawl','sniff','come','eat','done'].includes(sn.st)&&sn.x>70&&sn.x<ww-70&&!Nt.inP(sn.x);
function meetPlan(mode){sn.hit=clk;const tiny=sn.k<.35;mode=tiny?'tiny':mode||(pick(Q.jump)?'jump':Math.random()*100<Q.carry/(1-Q.jump/100)?'carry':'side');let meet=tiny||mode=='carry';
 let f=meet?-sn.fl:sn.fl;const L=mode=='carry'?120:tiny?88:108,tx=ff=>(ff===-sn.fl?sn.x-ff*sn.k*50:tailS()[0])-ff*S*(L-6.5),ok=v=>v>26&&v<ww-26;if(!ok(tx(f))){if(!meet){mode='carry';meet=true;f=-f;if(!ok(tx(f)))return[]}else return[]}
 const eating=sn.st=='eat',br0=eating?'，打断了它啃菜':'';log({jump:'乌鸦盯上了蜗牛',side:'乌鸦盯上了蜗牛',carry:'乌鸦想把蜗牛叼走',tiny:'乌鸦发现一只小蜗牛'}[mode]+br0);cnt('动蜗牛');if(eating)cnt('打断啃菜');
 held=0;fk=0;const x0=()=>tx(f),wrong=(sn.x-me.x)*f<40,chk=()=>{if(!meetOK()){seq=[];sn.stay=sn.pin=0;C.mt=0;C.meetAt=clk+rnd(60,180);return null}return null};if(sn.br){const g0=sn.goal;take();sn.goal=g0}C.mt=1;
 const stand1=()=>{const v=inW(x0());wm='悄悄走近';return Math.abs(v-me.x)<3?null:walk(v)};
 const ap=[...(wrong?[()=>{const v=inW(sn.x-f*190),d=v>me.x?1:-1;return d!==face?flip(d):null},()=>wrapF(fly(inW(sn.x-f*190),GY),'绕到另一边')]:[]),()=>face!==f?flip(f):null,chk,()=>{sn.stay=1;return stand1()},()=>face!==f?flip(f):null,chk,stand1,()=>{sn.goal=null;return null}];
 const bite=[lunge,tug,()=>backSteps(2),peer],near=l=>()=>{const x=inW(sn.x-face*l());wm='再走过去';return Math.abs(x-me.x)>3?walk(x):null},end=[()=>{fk=0;held=0;C.mt=0;if(sn.st!='gone')sn.pin=sn.stay=0;return null}];
 if(mode=='tiny')return[...ap,()=>{to('retract',{e0:1,pin:1});return wait(.5,'小蜗牛看见它，自己先缩起来')},()=>goNear(getB()[0],70),()=>wary('左右看看，没人吧'),grabB,toss1,()=>{log('小蜗牛被整只吞了');cnt('蜗牛被吃');return null},flyAway,...end];
 if(mode=='jump'||mode=='fly'||mode=='step'){const up=mode=='fly'||mode=='jump'&&pick(Q.up),top=()=>up?[sn.x+face*R1()*.55,sn.y-R1()*1.82]:[sn.x+face*R1()*.08,sn.y-R1()*1.97],n0=3+(Math.random()*2|0),T0=up?'站在壳上，使劲啄':'一只脚踩着壳，使劲啄',o=[...ap,...bite,...(up?[near(()=>R1()+58),()=>flutterTo(sn.x,sn.y-2*R1()+.6,'小飞一下，落到壳上')]:[near(()=>R1()*cos(.62)+S*(38-6.5)),stepOn])];
  for(let i=0;i<n0;i++)o.push(()=>peck(top,1.15*Q.hit/100,up?96:74,T0,()=>{sn.cr=Math.min(5,Math.ceil((i+1)/n0*5));if(i==n0-1)smash()}));
  return[...o,()=>{sn.pin=1;return up?leap(inW(sn.x-face*30),GY,5,'啪！壳碎了',.2):rise('啪！壳碎了',.25)},step1,...eatBall(),()=>{log('乌鸦啄碎壳，把蜗牛吃了');cnt('蜗牛被吃');return null},...afterEat(),...end]}
 if(mode=='side'){const br=pick(Q.brk),ea=pick(Q.eat),pt=()=>[sn.x-face*R1()*.74,sn.y-R1()*1.62],n0=br?3+(Math.random()*2|0):4,T0='站在旁边，斜着啄两下',o=[...ap,...bite,near(()=>R1()*.74+S*(84-6.5))];
  for(let i=0;i<n0;i++){o.push(()=>peck(pt,(i%2?.5:.62)*Q.hit/100,40,T0,()=>{sn.cr=br?Math.min(5,Math.ceil((i+1)/n0*5)):Math.min(1,sn.cr+.5);if(br&&i==n0-1)smash()}));if(!br&&i==1)o.push(()=>rise('没碎？再来两下',.35))}
  if(!br)return[...o,()=>{sn.pin=0;return rise('啄不动')},()=>look2('没意思，左右看看'),...leave(),...end];
  if(ea)return[...o,startle,peer2,...eatBall(),()=>{log('乌鸦把没壳的蜗牛吃了');cnt('蜗牛被吃');return null},...afterEat(),...end];
  return[...o,startle,()=>{sn.pin=0;return flip(-face)},()=>{log('壳碎了，乌鸦自己吓跑了');return flyOut(face,'碎了，吓得直接飞走')},...end]}
 const br=pick(Q.wall),ea=pick(Q.back);return[...ap,()=>{to('retract',{e0:1,pin:1,ws:Q.wait});return wait(.55,'蜗牛一看不对，先缩了',s=>{s.ex=.9;s.ey=.6})},()=>goNear(sn.x-face*R1()*.35,84),grabShell,liftS,()=>carry(br),
  ...(br&&ea?[()=>until(()=>sn.st=='ball',.7,snTxt),()=>{sn.pin=1;return comeBack()},...eatBall(),()=>{log('蜗牛撞碎了壳，被乌鸦吃了');cnt('蜗牛被吃');return null},...afterEat()]:[()=>{C.back=rnd(6,14);return null}]),...end]}
const midFree=i=>{use(i);const ok=PM.alive(i)<2&&ww>560&&Nt.midClear(i)&&!(Hide.H.on&&Hide.Hl.sc===i&&Math.abs(Hide.Hl.x-ww/2)<115)&&!plants.some(p=>p.sc===i&&Math.abs(PM.pos(p)[0]-ww/2)<115);return ok},riteAt=()=>{const f=F,L=scr.map((_,i)=>i).filter(midFree);use(f);return L.includes(me.sc)?me.sc:L.length?L[Math.random()*L.length|0]:-1};
let RITE0=[0,0],rid=0;
const canRite=()=>E.veg&&!Rite.on&&sn.st=='gone'&&!PM.held&&riteAt()>=0;
const ritePlan=()=>{const j=riteAt();return j!==me.sc?[...goScreen(j,scr[j].w/2-170),()=>{seq=canRite()?rite2():[];return null}]:rite2()};
const rite2=()=>[...goSide(ww/2-170,1,'走向正中间'),()=>{const f=canRite()&&midFree(me.sc);use(me.sc);if(!f)return null;RS=me.sc;cnt('紫芽');log('乌鸦要变成紫芽了');C.tasks=[];C.eat=null;Rite.begin(640,TXT);RITE0=[OX+ww/2,OY+GY];rid++;me.out=1;C.alone=rnd(180,540);return null}];
const big=()=>clk>C.big+180,poolFor=()=>E.crow&&Nt.Pd.st&&Nt.Pd.st<3&&Nt.Pd.g>.7&&!Nt.Pd.seen&&(big()||clk>C.big+20&&C.act0=='sun')&&!Rite.on,sunFor=()=>E.crow&&Nt.Lt.st&&Nt.Lt.st<3&&Nt.Lt.g>.7&&!Nt.Lt.used&&(big()||clk<C.fromBath+90)&&!Rite.on;
const napFor=()=>big()&&clk>C.napAt&&idleT>(Nt.isNight()?90:180)&&!(Nt.Lt.st&&Nt.litMe()>.2);
const act=(k,l)=>{C.act=C.act0=k;return l};
// 要做的大事，一次一件
function bigThing(){
 if(Hide.Hl.req){if(Hide.Hl.sc!==me.sc)return goScreen(Hide.Hl.sc,Hide.Hl.x+90);return act('cover',Hide.cover())}
 if(resting)return act('sleep',Zz.plan(1e9));
 if(C.fq){const f=C.fq;const g=()=>{C.fq=0};
  if(f=='bath'||f=='drink'){if(!Nt.Pd.st||Nt.Pd.st==3){g();return null}if(Nt.Pd.sc!==me.sc)return goScreen(Nt.Pd.sc);g();Nt.Pd.seen=1;return act('bath',Bath.plan())}
  if(f=='bask'){if(!Nt.Lt.st||Nt.Lt.st==3){g();return null}if(Nt.Lt.sc!==me.sc)return goScreen(Nt.Lt.sc);if(Nt.Lt.g<.6)return[()=>wait(1,'等太阳照亮一点')];g();return bask()}
  if(f=='preen'){g();return act('preen',Preen.plan())}if(f=='feather'){g();return act('feather',Fe.plan())}if(f=='sleep'){g();return act('sleep',Zz.plan(rnd(60,120)))}if(f=='stretch'){g();return act('stretch',Zz.stretch())}
  if(f=='frog'){g();return act('frog',Worm.frogPlan(C.fk,C.fx))}
  if(f=='worm'){g();return act('worm',C.wk!='big'&&Math.random()*100<RULE.small?Worm.nip():Worm.plan(C.wk=='big'?'':C.wk));}if(f=='hide'){g();return act('hide',Hide.plan())}if(f=='wax'){const h=Bz.heap();if(!h){g();return null}if(h.sc!==me.sc)return goScreen(h.sc);g();return act('wax',Bz.waxPlan())}if(f=='hang'){const h=Bz.N;if(!h||h.st!='empty'){g();return null}if(h.sc!==me.sc)return goScreen(h.sc);g();const p=Bz.hangPlan();if(p.length)return act('hang',p)}if(f=='hunt'){g();const h=Cr.huntPlan();if(h.length)return act('worm',h)}}
 if(C.poopAt<clk+4||C.tasks.length)return null;
 if(Hide.live()&&Hide.H.keep&&clk>Hide.H.at&&Hide.Hl.sc===me.sc&&!C.eat)return act('back',Hide.back());
 if(poolFor()){const P=Nt.Pd;if(P.sc!==me.sc){if(Math.random()<.6)return goScreen(P.sc);P.seen=1;return null}P.seen=1;if(clk>C.bathAt+1500)return act('bath',Bath.plan());if(Math.random()<.5)return act('drink',Bath.drink())}
 if(sunFor()){if(Nt.Lt.sc!==me.sc){if(Math.random()<.6)return goScreen(Nt.Lt.sc);Nt.Lt.used=1;return null}return bask()}
 if(C.preenSoon&&clk>C.preenSoon){C.preenSoon=0;return act('preen',Preen.plan())}
 if(C.fe&&big()&&!C.eat){C.fe=0;const v=Fe.plan();if(v.length)return act('feather',v)}
 if(napFor()&&!C.eat){C.napAt=clk+rnd(500,900);return act('sleep',Zz.plan(rnd(120,300)*(Nt.isNight()?2:1)))}
 return null}
function bask(){const L=Nt.Lt;if(!L.wall)return act('sun',Bask.plan());L.used=1;C.act0='sun';return[()=>{C.goB={ws:-L.wall,h:Math.max(80,L.h-4)};return null}]}
const waitFor=null;
function think(){C.mt=0;C.act='';C.sv=null;if(HOLDS())clean();if(sn.st!='gone'&&!sn.br)sn.stay=sn.pin=0;
 if(C.off){C.off=0;const d=me.x>ww/2?1:-1;return[()=>face!==d?flip(d):null,()=>{log('乌鸦飞走了');return wrapF(fly(d>0?ww+110:-110,60,'out'),'飞走了')}]}
 if(!me.out){const v=bigThing();if(v&&v.length)return v}
 while(C.tasks.length){const t=C.tasks.shift();if(plants.includes(t.p)&&t.p.mode=='grow'&&(t.k in{topR:1,tug:1,give:1}?t.p.w>=.45&&t.p.w<.6:t.p.b>=1&&t.p.w<.05)){const nm={topB:'站到花顶上，把花茎压断',bite:'去咬断花茎',cling:'抓着花茎晃一晃',topR:'落到枯枝上，压倒了',tug:'去扯枯花茎',give:'去扯枯花茎，扯不动'};if(me.out||me.sc===t.p.sc)log('乌鸦'+nm[t.k]);if(me.out||me.sc===t.p.sc)cnt(t.k in{topB:1,bite:1}?'踩断花':t.k=='cling'?'站花':'摇种子');if(!me.out&&me.sc!==t.p.sc){C.tasks.unshift(t);t.p.wt=45;return goScreen(t.p.sc)}me.sc=t.p.sc;use(me.sc);Lay.go(t.p,t.k);return seq}t.p.wt=0}
 if(me.out)return[];
 if(C.fq&&['meet','leave','purple'].includes(C.fq)&&!me.out){const f=C.fq;C.fq=0;if(f=='meet'&&sn.st!='gone'){if(sn.sc!==me.sc){C.fq='meet';return goScreen(sn.sc)}if(meetOK()){const m=meetPlan(['fly','step','side','carry'][dj++%4]);if(m.length)return m}}if(f=='leave'&&canLeave())return Exit.plan();if(f=='purple'&&canRite())return ritePlan()}
 if(clk>C.poopAt){C.poopAt=clk+rnd(120,240);const f=me.x-face*30;return[()=>f<20||f>ww-20?flip(-face):null,()=>rise('',.12),Poop.ground]}
 if(C.stay<=0&&canLeave()){if(canRite()&&pick(RULE.purple))return ritePlan();return Exit.plan()}
 if(clk>C.meetAt){C.meetAt=clk+rnd(60,180)/LV;if(sn.br&&sn.st=='crawl'&&!sn.surf&&!sn.naked&&sn.sc!==me.sc&&Math.random()<.5){C.meetAt=clk;return goScreen(sn.sc)}if(meetOK()){if(pick(Nt.isNight()?100-(100-RULE.ignore)/2:RULE.ignore))log('乌鸦看见蜗牛，装没看见');else{const m=meetPlan();if(m.length)return m}}}
 if(C.eat&&!Peck.live().length){const o=seeds.filter(s=>s.stuck&&!s.wall&&!s.end&&!s.gone&&!s.toy&&s.sc!==me.sc);if(o.length>2&&(C.eat=='all'||!Peck.eaten))return goScreen(o[0].sc)}
 if(C.eat){if(C.eat=='some'&&!Peck.eaten&&!C.hid){C.hid=1;if(ck(RULE.hide)&&Hide.can()){const h=Hide.plan();if(h.length)return act('hide',h)}}C.act='eat';const v=Peck.plan(C.eat=='all');if(v.length)return v;log(`乌鸦吃了 ${Peck.eaten} 颗种子`);if(Peck.eaten&&!seeds.some(s=>!s.gone&&!s.end)&&!Hide.H.on){log('种子被吃光了');cnt('吃光种子')}C.eat=null}
 else if(C.rolled!==batch&&liveAll()>2){C.rolled=batch;if(ck(RULE.eats)){C.eat=pick(RULE.all)?'all':'some';C.hid=0;Peck.begin();cnt('吃种子');log(C.eat=='all'?'乌鸦想把种子吃光':'乌鸦来吃种子')}}
 if(clk>C.fun){C.fun=clk+rnd(35,90)/LV*(Nt.isNight()?2:1);if(big()&&clk>C.preen+480&&(Preen.rdy('w')||Preen.rdy('t')||ck(RULE.preen*.4)))return act('preen',Preen.plan());const r=Math.random(),x=inW(me.x+(Math.random()<.5?-1:1)*rnd(60,180));if(r<.4)return[()=>x>me.x!==face>0?flip(-face):null,()=>Peck.hop(x,Math.random()<.5)];if(r<.6)return[Peck.glee];if(r<.8)return[()=>wary('疑神疑鬼')];return[Peck.tilt]}
 return[]}
const liveAll=()=>seeds.filter(s=>s.stuck&&!s.wall&&!s.end&&!s.gone&&!s.toy).length;
// 平时由原来的乌鸦大脑做主；这几样到点了才接手
const due=()=>C.off||resting||Hide.Hl.req||poolFor()||sunFor()||napFor()||C.fe&&big()||C.preenSoon&&clk>C.preenSoon||Hide.live()&&Hide.H.keep&&clk>Hide.H.at&&Hide.Hl.sc===me.sc||C.fq||C.tasks.length||clk>C.poopAt||C.stay<=0&&canLeave()||clk>C.meetAt&&sn.st!='gone'||C.eat||C.rolled!==batch&&liveAll()>2||clk>C.fun;
// 东西还叼着、翅膀还摊着就被打断：都收拾好
const HOLDS=()=>Fe.HF||Fe.LS||Hide.holding()||Worm.on&&!C.act||Zz.st||Nt.Pd.busy;
function clean(){Hide.abort();if(Hide.H.on&&!Hide.Hl.req&&Hide.Hl.busy&&!Hide.Hl.back)Hide.Hl.busy=0;Worm.reset();Fe.drop();Preen.fix();Zz.st=0;Nt.Pd.busy=0;C.sv=null;C.goB=0;C.up=0;C.act=''}
// 墙上：把墙当地面来算，画的时候再转 90 度
const wallP=p=>me.wl<0?[ww0+p[1]-GY,GY0w-p[0]]:[GY-p[1],p[0]];let ww0=0,GY0w=0;
const useWall=()=>{use(me.sc);ww0=ww;GY0w=GY;if(me.wl){ww=GY0w;GY=hh=1000;me.y=GY}};
function onWall(){const h=OC.wallAt();me.wl=h.ws>0?-1:1;use(h.i);me.sc=h.i;me.x=me.wl<0?h.h:GY-h.h;face=me.wl<0?1:-1;C.m='w';OC.yield(0);cur={...UP};snap=null;bl0=null;prv=from=null;job=null;seq=act('sun',Bask.wall());C.goB=0;C.up=0;useWall()}
function offWall(){use(me.sc);const h=me.wl<0?me.x:GY-me.x,ws=-me.wl;me.wl=0;me.y=GY;me.x=inW(ws>0?ww:0);clean();if(snapG)OC.setSnap(snapG);OC.placeWall(me.sc,ws,h);C.m='b';C.fun=clk+20;snap=null}
function toBrain(){use(me.sc);if(snapG)OC.setSnap(snapG);OC.place(me.sc,OX+inW(me.x),face);OC.yield(0);C.m='b';C.fun=Math.max(C.fun,clk+rnd(20,60))}
function toWorld(){const g=OC.ground();me.sc=g.i;use(g.i);me.x=inW(g.x-OX);me.y=GY;face=g.dir;cur={...UP};snap=null;bl0=null;prv=from=null;job=null;seq=[];C.m='w';OC.yield(0)}
const dress=s=>{if(!s)return s;for(const k of['w','t'])if(PIN[k].p<1){const f=v=>v==null?null:+v.toFixed(3);s.pn=['w','t'].map(k=>{const p=PIN[k];return[f(p.p),f(p.lo),f(p.wb),f(p.ed),f(p.pop),f(p.slv),f(p.gl??1)]});s.pn.push(PIN.geo.t.i);break}if(DROP.gw||DROP.gt)s.dp=[DROP.w,DROP.gw,DROP.t,DROP.gt];if(Bath.wet>.01)s.wet=+Bath.wet.toFixed(2);const a=!me.out&&s.p?(me.wl||C.m=='w'&&!s.off||C.m=='b'&&!s.phi)?Nt.litMe():0:0;if(a>.05)s.lit=Nt.glow(a);for(const k of['hfp','lo'])if(s[k])s[k]={...s[k],C:s[k].C.filter((_,i)=>i%2==0).map(p=>[+p[0].toFixed(1),+p[1].toFixed(1)])};for(const k of['fc','pfc'])if(s[k])s[k]={...s[k],pts:s[k].pts.map(p=>[+p[0].toFixed(1),+p[1].toFixed(1)])};return s};
const wsnap=s=>({...s,p:[s.p[0]+OX,s.p[1]+OY],S,V:[V.ab,V.af,50,V.still?1:0]});
function brainCrow(d){if(!resting)C.stay-=d;if(C.goB){if(OC.held||!Nt.Lt.st){C.goB=0;OC.stopGo()}else if(OC.arrived()&&!OC.pressed){onWall();return}}if(!OC.pressed&&!OC.held&&!C.goB){if(due()){OC.yield(1);if(OC.ready()){toWorld();return}}else OC.yield(0)}
 const s=OC.step(d*1000);snapG=dress({...s});const g=OC.ground();me.sc=g.i;use(g.i);me.x=inW(g.x-OX);me.y=GY;face=g.dir;msg=OC.label;snap=null}
let lastJ=null,bl0=null,blT=0;
function crowTick(d){use(me.sc??=0);if(C.m=='b'&&!me.out){brainCrow(d);return}
 if(!me.out&&OC.pressedFor()>=2000){dropCrow(1);C.m='b';me.wl=0;OC.setSnap(snapG);brainCrow(d);return}
 if(me.out&&!job&&!seq.length&&!C.tasks.length){snap=null;snapG=null;C.mt=0;return}
 if(!me.out&&!resting)C.stay-=d;if(me.wl)useWall();
 let s,i=0;while(!job&&i++<14){if(!seq.length){if(me.wl){offWall();brainCrow(d);return}if(me.out&&!C.tasks.length)break;const v=think();if(!v||!v.length)break;if(v!==seq)seq=v}job=seq.shift()();if(job){job.t=job.rt||0;job.rt=0}if(C.goB&&!me.wl&&!job&&!seq.length){if(snap)me.x=inW(snap.p[0]);const g=C.goB;toBrain();C.goB=g;OC.climbTo(g.ws,g.h);brainCrow(d);return}}
 useWall();const ox0=OX,oy0=OY;if(job){const j=job;j.t+=d;if(j.t>=j.dur){s=j.step(Math.max(0,j.dur),d);if(j.pl&&j.pl.mode=='out')s.p=[-900,-900];V.still=0;job=null;j.end&&j.end()}else s=j.step(j.t,d);if(job===j&&j.dur===0)job=null}
 else if(me.out){snap=null;snapG=null;return}
 else{if(snap){me.x=inW(snap.p[0]);}toBrain();brainCrow(d);return}
 s=soft(s);
/*BLEND*/
 {const HK={preen:.06,feather:0,sun:.05,worm:.03,hide:.03,cover:.03,back:.03}[C.act];if(HK&&snap&&snap.sx===s.sx&&snap.hc&&!/甩|啵|断|松口|咬住$|往后/.test(msg)){const k=1-Math.exp(-d/HK);s.hc=[mix(snap.hc[0],s.hc[0],k),mix(snap.hc[1],s.hc[1],k)]}}
 if(C.act=='feather')Fe.body(s,d);Hide.seed(s);Worm.step(d,s);
 {const l=(T-C.lookT)/1000;if(l<1){const k=ease(l/.2)*ease((1-l)/.25);s.ro=(s.ro||0)-14*k;s.ex=0;s.ey=-.1*k;s.ll=Math.max(s.ll||0,.3*k);s.bw=2*k}}
 if(sn.st=='held'){const p=inBeak(s,sn.hold);if(!sn.big)sn.x=p[0],sn.y=p[1]+(sn.g<.5?13:RR)*sn.k*.8;else{const p1=tipR(s,1),b=bdir(s),cx=p1[0]+b[0]*R1()*HR,cy=p1[1]+b[1]*R1()*HR,w=ease((sn.lk||0)*5);sn.x=mix(sn.gx[0],cx,w);sn.y=mix(sn.gx[1],cy,w)+R1();sn.rot=mix(sn.rot0,(s.R+9)*s.sx*.8,ease(sn.lk||0))}}
 const cb=T-cawT;if(cb>=0&&cb<570&&!(s.k>.3)&&!Peck.aim&&!Hide.holding()&&sn.st!='held'){const k=cb<80?ease(cb/80):cb<430?1-.12*Math.abs(sin((cb-80)/70)):1-ease((cb-430)/140);s.k=k;s.mm=2;if(s.hc)s.hc=[s.hc[0]+4.5*k*((s.ps||0)>80?-1:1),s.hc[1]-2.5*k]}
 const S1=scr[me.sc];snap=me.wl||S1.x0===ox0&&S1.y0===oy0?s:{...s,p:[s.p[0]+ox0-S1.x0,s.p[1]+oy0-S1.y0]};if(me.wl){const q0=wallP(s.p);snapG=dress({...wsnap(s),p:[q0[0]+ox0,q0[1]+oy0],phi:me.wl*90});use(me.sc);return}snapG=s.p[0]<-250&&s.p[1]<-250?null:dress({...wsnap(s),p:[s.p[0]+ox0,s.p[1]+oy0]})}
// ---------- 保底：勾了的角色，没有别的路能回来时，自己会回来 ----------
const G={wind:0,sn:0,no:0};
function timers(d){if(C.back>0&&me.out&&!seq.length){C.back-=d;if(C.back<=0&&E.crow&&!Rite.on){arrive();return}}
 if(resting)return;if(Hide.Hl.req&&me.out&&!seq.length&&E.crow&&!Rite.on){log('乌鸦急忙飞过来');arrive(Hide.Hl.sc,Math.max(60,Math.min(scr[Hide.Hl.sc].w-60,Hide.Hl.x+(Math.random()<.5?-1:1)*70)));return}
 if((C.feT-=d)<=0){C.feT=180;if(!me.out&&Fe.left().length&&lk(RULE.fall))C.fe=1}
 if(me.out&&!seq.length&&E.crow&&!Rite.on&&!C.off)for(const[o,k]of[[Nt.Pd,'水坑'],[Nt.Lt,'阳光']])if(o.st&&o.g>.6&&!o.ask){o.ask=1;if(ck(RULE.visit)){cnt('来');log('乌鸦被'+k+'引来了');arrive(o.sc,o.wall?scr[o.sc].w*(o.wall<0?.8:.2):o.x+(o.x>scr[o.sc].w/2?-190:190));return}}
 for(const o of[Nt.Pd,Nt.Lt])if(!o.st)o.ask=0;
 if(sn.back&&!Nt.Pd.st&&snFree()&&sn.br){const p=sn.back;sn.back=null;if(plants.includes(p)&&!PM.doomed(p)&&p.mode=='grow'&&!p.w&&!p.b&&p.sc===sn.sc)smell(p)}
 const veg=hasVeg()||seeds.some(s=>!s.gone)||Hide.H.on||Hide.Hl.req,sna=sn.st!='gone',cr=!me.out||seq.length>0||Rite.on&&!Rite.left();
 if(!veg&&!sna&&!cr&&!Rite.on){G.no+=d;if(G.no>3){G.no=0;const k=['veg','snail','crow'].filter(k=>E[k]);start(k[Math.random()*k.length|0])}}else G.no=0;
 if(E.crow&&!cr&&!Rite.on){const no=!hasVeg();if(sna&&no&&!seeds.length||!sna&&!veg){C.alone-=d*(sna?1:6);if(C.alone<=0){C.alone=rnd(180,540);cnt('来');log('乌鸦飞来了');arrive(sna?sn.sc:null)}}}
 if(E.veg&&!veg&&!E.crow){G.wind+=d;if(G.wind>180){G.wind=0;use(Math.random()*scr.length|0);const l=Math.random()<.6,x=rnd(ww*.15,ww*.85);seeds.push({sc:F,x:Math.max(2,Math.min(ww-2,x+(Math.random()<.5?-140:140))),y:4,l,g:x>ww/2?-18:18,vx:0,vy:8,ph:rnd(0,6),fall:30,age:0,from:null,r:0,wind:1});log('风吹来一颗种子');cnt('风带来种子')}}else G.wind=0;
 if(E.snail&&!sna&&!E.veg){G.sn+=d;if(G.sn>150){G.sn=0;spawnS()}}else G.sn=0}
let rf=1;
function riteTick(d){if(!Rite.on||resting)return;if(!E.veg&&Rite.left()){rf=Math.max(0,rf-d/1.5);if(rf<=0){Rite.end();rf=1;log('没勾菜，紫花收走了')}return}rf=1;if(Rite.tt>3.2&&Rite.tt<243.2)d*=pace;for(let k=d;k>0;k-=.017)Rite.step(Math.min(.017,k));
 if(Rite.done()){use(RS);for(const s of Rite.seeds())seeds.push({sc:RS,x:Math.max(3,Math.min(ww-3,ww/2+s.x)),y:GY,stuck:1,wall:0,dark:1,l:false,ph:rnd(0,6),age:0,r:0});batch++;Rite.end();log('紫花落了一地黑种子')}}
// 菜被啃、被站着的时候，要知道叶子和花茎此刻在哪
function prep(){for(const p of plants)if(p===EP||p===sn.goal&&sn.st=='eat'||p.L&&(p.L.fall&&!p.L.hit||p.L.broke))PM.probe(p)}
let idleT=0;const useOf=()=>use(me.sc??0);
let pt=0;function tick(d){if(!scr.length)return;const f=resting?0:d*pace;T+=d*1000;if(!resting)clk+=d;idleT+=d;Nt.step(d,f);PM.step(d,f);snailTick(d);crowTick(d);useOf();Bath.step(d,C.m=='w'&&!me.out?snap:null);Preen.step(d);Fe.step(d);if(!resting)Fe.age(d);Hide.step(d);Cr.step(d);Bz.step(d);if(C.m!='w'||me.out)Worm.step(d);use(LP);Poop.step(d);Lay.stepB(d);use(me.sc??0);Peck.step(d);riteTick(d);timers(d);pt+=d;if(pt>.05){pt=0;prep()}}
// ---------- 勾选 ----------
const vis=()=>[hasVeg()||seeds.some(s=>!s.gone)||Hide.Hl.m>0,sn.st!='gone',!me.out||seq.length>0||Rite.on&&!Rite.left()];
// 半路叫停：站在哪儿就从哪儿接着；人在半空就不能停
const inAir=()=>!me.wl&&!!(snap&&job&&(GY-snap.p[1]>7||snap.off));
function halt(){if(snap&&job){me.x=inW(snap.p[0]);if(!inAir())me.y=GY}job=null;seq=[]}
function dropCrow(noFall){C.mt=0;clean();if(me.wl){use(me.sc);me.x=inW(me.wl<0?ww:0);me.wl=0;me.y=GY;snap=null}if(C.m=='b')return;use(me.sc);const P=snap&&!me.out&&snap.p[0]>-60&&snap.p[0]<ww+60?[...snap.p]:null;if(EP)EP.wt=0;Lay.rel();seq=[];job=null;Peck.stop();if(sn.st=='held'){sn.y=GY;sn.x=inW(sn.x);sn.big=0;sn.tl=0;to(sn.g<.5?'ball':'shell',{ws:4})}sn.pin=0;sn.stay=0;held=0;fk=0;V.still=0;if(P){me.x=inW(P[0]);if(GY-P[1]>12&&!noFall){me.y=P[1];face=me.x>ww/2?-1:1;seq=[()=>wrapF(fly(inW(me.x+face*90),GY,'fall'),'扑着翅膀落下来')]}else me.y=GY}}
function setE(k,v){if(k=='pool'||k=='sun'||k=='worm'||k=='bee'){E[k]=v?1:0;return true}if(!v&&!['veg','snail','crow'].some(i=>i!==k&&E[i]))return false;E[k]=v?1:0;
 if(k=='veg'){if(v)start('veg');else{for(const p of plants){p.L=null;p.wt=0;if(!PM.doomed(p)){p.mode=p.cut?p.mode:'dead';p.die=1;p.ns=p.b>0?0:1}}if(EP)dropCrow();if(Rite.on&&!Rite.left());C.tasks=[];C.eat=null;for(const s of seeds)if(!s.end){s.end='fade';s.stuck=1;s.age=0;s.from=null}if(Hide.H.on)Hide.lose()}}
 if(k=='snail'){if(v){sn.off=0;if(sn.st=='gone')start('snail')}else if(sn.st!='gone'){sn.off=1;sn.goal=null;SB.k.goal=null;if(['held','air'].includes(sn.st)||!me.out&&sn.stay)dropCrow();if(['sniff','come','eat','done','hide','out','sunIn','sunOut','turnW','wetOut','lick'].includes(sn.st))to('sinkS')}}
 if(k=='crow'){if(v){C.off=0;if(me.out&&!Rite.on)start('crow')}else{C.tasks=[];if(!me.out||seq.length)C.off=1;else C.back=0}}
 return true}
function plantOne(kind){if(!E.veg)return false;const L=scr.map((_,i)=>i).filter(i=>PM.alive(i)<2);if(!L.length)return false;use(L[Math.random()*L.length|0]);let x=rnd(ww*.12,ww*.88);for(let i=0;i<8&&plants.some(p=>p.sc===F&&Math.abs(PM.pos(p)[0]-x)<190);i++)x=rnd(ww*.12,ww*.88);PM.sow(x,GY-rnd(60,200),kind);return true}
function start(k){if(k=='veg'&&!scr.some((_,i)=>PM.alive(i)))plantOne();if(k=='snail'&&sn.st=='gone'&&!Rite.on)spawnS();if(k=='crow'&&me.out){cnt('来');log('乌鸦飞来了');arrive()}}
function reset(only){clean();Bz.reset();Cr.reset();Worm.FG.st=0;Nt.reset();Hide.clear();Bath.reset();Fe.reset();Fe.load(null);me.wl=0;Object.assign(C,{big:-1e9,bathAt:-1e9,fromBath:-1e9,preen:-1e9,preenSoon:0,napAt:0,fe:0,fq:0});plants=[];seeds=[];EP=pl=null;PM.reset();Poop.reset();Lay.reset();Peck.stop();if(Rite.on)Rite.end();rf=1;OC.cancel();SB.cancel();sn.br=0;C.m='w';C.mt=0;me.sc=0;shards=[];dust=[];sn.st='gone';sn.goal=null;sn.off=0;sn.surf=0;sn.naked=0;sn.pin=0;sn.stay=0;me.out=1;me.y=GY;job=null;seq=[];snap=null;logs=[];Object.assign(C,{tasks:[],eat:null,off:0,back:0,poopN:0,alone:rnd(180,540),cnt:{},rolled:-1});G.wind=G.sn=0;const ks=['veg','snail','crow'].filter(k=>E[k]);start(only||ks[Math.random()*ks.length|0])}
// ---------- 现在就做 ----------
const gp=f=>plants.find(p=>p.mode=='grow'&&f(p)),free1=()=>!resting&&!me.out&&!me.wl&&!C.goB&&!EP&&!C.mt&&!C.off&&!C.eat&&!C.act&&!OC.pressed&&!OC.held&&(C.m=='b'?OC.calm():me.y>GY-2&&!inAir());
const fresh=p=>p.t>.8&&!p.b&&!p.w&&!p.e&&p!==sn.goal;
const CAN={grow:()=>!!gp(p=>p.t<1),bloom:()=>!!gp(p=>p.b<1&&!p.e&&sn.goal!==p),seed:()=>!!gp(p=>p.b>=1&&p.w<.44&&p!==EP),snail:()=>E.snail&&!Rite.on&&sn.st=='gone',
 eat:()=>snFree()&&!sn.naked&&sn.k>.4&&!sn.goal&&!!gp(p=>p.sc===sn.sc&&fresh(p)),crow:()=>E.crow&&me.out&&!seq.length&&!(Rite.on&&!Rite.left()),
 flower:()=>free1()&&!!gp(p=>p.b>=1&&p.w<.05),shake:()=>free1()&&!!gp(p=>p.b>=1&&p.w<.6),seeds:()=>free1()&&liveAll()>0,poop:()=>free1(),meet:()=>free1()&&sn.st!='gone'&&sn.br&&sn.st=='crawl'&&!sn.surf&&!sn.naked,
 bath:()=>free1()&&!Nt.Pd.busy,bask:()=>free1(),preen:()=>free1(),feather:()=>free1()&&Fe.left().length>0,sleep:()=>free1(),stretch:()=>free1(),worm:()=>free1(),bhive:()=>!resting&&!Bz.N,bfor:()=>!resting&&Bz.N&&Bz.N.st=='live'&&!!gp(p=>p.b>=.45&&!(p.w>.05)&&!p.e),bpat:()=>!resting&&Bz.N&&Bz.N.st=='live',bdrink:()=>!resting&&Bz.N&&Bz.N.st=='live'&&Bz.poolOK(),bhang:()=>free1()&&!!Bz.big1(),bgrow:()=>Bz.N&&Bz.N.st=='live'&&Bz.N.size<1,bleave:()=>Bz.N&&Bz.N.st=='live',wpeek:()=>!resting&&!Cr.list.length,wcrawl:()=>!resting&&!Cr.list.length,wleaf:()=>!resting&&!Cr.list.length&&!Cr.leaf&&!!gp(p=>!p.wall&&p.t>.75),wfall:()=>!resting&&!Cr.list.length,whunt:()=>free1()&&!Cr.list.length,hide:()=>free1()&&(use(me.sc),Hide.can()),pool:()=>!Nt.Pd.st,sun:()=>!Nt.Lt.st,leave:()=>free1()&&canLeave(),purple:()=>free1()&&canRite()};
OC.onTug(()=>{if(resting||!E.worm||C.m!='b'||C.fq||C.goB||!snapG||!lk(RULE.worm+(plants.some(p=>p.sc===me.sc&&!p.wall&&p.mode=='grow'&&Math.abs(PM.pos(p)[0]-me.x)<130)?20:0)))return false;C.fq='worm';C.wk='';return true});
let di=0,dj=0;const force=v=>{C.fq=v};
const DO={grow(){gp(p=>p.t<1).t=.985},bloom(){const p=gp(p=>p.b<1&&!p.e&&sn.goal!==p);p.t=1;p.mat=1;p.h=1;p.b=.97},seed(){const p=gp(p=>p.b>=1&&p.w<.44&&p!==EP);p.blo=1;p.w=.44;p.wt=0},
 snail(){const p=gp(p=>p.t>=1&&!p.b);spawnS(p)},eat(){const p=gp(p=>p.sc===sn.sc&&fresh(p));p.t=1;p.mat=1;use(p.sc);smell(p)},crow(){C.alone=9;C.off=0;start('crow')},
 flower(){const p=gp(p=>p.b>=1&&p.w<.05);p.blo=1;p.wt=45;C.tasks.push({p,k:['topB','bite','cling'][di++%3]})},shake(){const p=gp(p=>p.b>=1&&p.w<.6);p.blo=p.rip=1;p.w=Math.max(p.w,.455);p.wt=45;C.tasks.push({p,k:['topR','tug','give'][di++%3]})},
 seeds(){C.eat='some';C.rolled=batch;Peck.begin()},poop(){C.poopAt=0},meet(){force('meet')},pool(){E.pool=1;Nt.pool(1)},sun(){E.sun=1;Nt.sun(1)},bath(){E.pool=1;if(!Nt.Pd.st||Nt.Pd.st==3){Nt.Pd.st=0;Nt.pool(1)}Nt.Pd.dur+=60;force('bath')},bask(){E.sun=1;if(!Nt.Lt.st||Nt.Lt.st==3){Nt.Lt.st=0;Nt.sun(1)}force('bask')},preen(){force('preen')},feather(){force('feather')},sleep(){force('sleep')},stretch(){force('stretch')},worm(){E.worm=1;C.wk='';force('worm')},bhive(){E.bee=1;Bz.found()},bfor(){Bz.send(gp(p=>p.b>=.45&&!(p.w>.05)&&!p.e))},bpat(){Bz.round()},bdrink(){Bz.drink()},bhang(){force('hang')},bgrow(){Bz.grow()},bleave(){Bz.leave('蜜蜂搬家了')},wpeek(){E.worm=1;Cr.come({kind:'peek'})},wcrawl(){E.worm=1;Cr.come({kind:'crawl',sf:[0,1,-1][Math.random()*3|0]})||Cr.come({kind:'crawl',sf:0})},wleaf(){E.worm=1;Cr.come({kind:'leaf'})},wfall(){E.worm=1;Cr.come({kind:'fall'})},whunt(){E.worm=1;Cr.come({kind:'hunt',sc:me.sc})},hide(){force('hide')},leave(){force('leave')},purple(){force('purple')},
 peck(){OC.force('peck')},tug(){OC.force('tug')},back(){OC.force('back')},tilt(){OC.force('tilt')},climb(){OC.force('climb')},jump(){OC.force('jump')}};
for(const k of['peck','tug','back','tilt','climb','jump'])CAN[k]=()=>free1()&&C.m=='b';
const doIt=k=>{if(DO[k]&&CAN[k]()){DO[k]();return true}return false};
// ---------- 画 ----------
const FR=['M-9 -7Q0 -13 10 -8L7 5L-6 8Z','M-8 -5L6 -8L9 4L-3 7Z','M-6 -7L7 -3L3 7L-8 3Z'];
function snailSvg(){const s=sn;if(s.st=='gone'||s.k<.01)return'';const K=s.k,w=s.surf,c=snap?snap.p[0]+face*18:-999,lk=w||s.st=='eat'?0:cl((90-Math.abs(c-s.x))/60)*Math.sign((c-s.x)*s.fl||1);let f=Math.abs(s.flv)<.08?.08*s.fl:s.flv;if(!MINE[s.st]&&s.st!='crawl')f=s.fl;const qx=1-s.sq*.6,qy=1+s.sq;let tf;const hid=(s.st=='hide'||s.st=='sinkS')?(1-s.pop)*70*K:0,rock=s.st=='hide'?sin(s.t*9)*7*(1-s.pop)+(s.t>1.6?sin(s.t*26)*3:0):0;
 if(s.st=='corner'){const u=s.cd>0?ease(s.cu):1-ease(s.cu),a=u*90,r=34,X=mix(r,0,u*u*(3-2*u)>.5?1:u*2>1?1:u*2),x=r*(1-u)**1.4,y=r*u**1.4;tf=w>0?`translate(${x.toFixed(2)} ${(GY-y).toFixed(2)}) rotate(${a.toFixed(1)}) scale(${(-K*s.cd).toFixed(4)} ${K.toFixed(4)})`:`translate(${(ww-x).toFixed(2)} ${(GY-y).toFixed(2)}) rotate(${(-a).toFixed(1)}) scale(${(K*s.cd).toFixed(4)} ${K.toFixed(4)})`}
 else if(w===2)tf=`translate(${s.x.toFixed(2)} ${(-hid).toFixed(2)}) rotate(180) scale(${(-f*K*qx).toFixed(4)} ${(K*qy).toFixed(4)})`;
 else if(w)tf=w>0?`translate(${(-hid).toFixed(2)} ${s.y.toFixed(2)}) rotate(90) scale(${(-f*K*qx).toFixed(4)} ${(K*qy).toFixed(4)})`:`translate(${(ww+hid).toFixed(2)} ${s.y.toFixed(2)}) rotate(-90) scale(${(f*K*qx).toFixed(4)} ${(K*qy).toFixed(4)})`;
 else tf=`translate(${s.x.toFixed(2)} ${(s.y+hid).toFixed(2)}) scale(${(K*f*qx).toFixed(4)} ${(K*qy).toFixed(4)})`;
 const m2=s.ml&&s.lift>.02&&s.m?[mix(Snail.MO[0],s.ml[0],ease(s.lift)),mix(Snail.MO[1],s.ml[1],ease(s.lift))]:null;
 return`<g transform="${tf}">${Snail.svg({e:s.e,b:s.b,g:s.g,ph:s.ph,mv:s.mv,rot:rock||(s.e<.98&&s.g>.99&&!['sunIn','sunOut','turnW','wetOut','lick'].includes(s.st)?s.rot*s.fl:0),shake:s.shake,cr:s.cr,tp:s.tp,tl:s.tl,lx:s.st=='eat'||s.st=='lick'?.6:lk*.7,ly:-.3*Math.abs(lk),sniff:s.st=='crawl'&&s.stay?.7:s.snf,sw:s.sw,mouth:m2,lift:ease(s.lift*1.4),chew:s.chew||0})}</g>`}
// ---------- 单击乌鸦：看它正在干什么 ----------
function caught(){const now=T;C.ck=C.ck.filter(t=>now-t<1500);C.ck.push(now);use(me.sc);
 if(Zz.st){Zz.wake();return}
 if(C.ck.length>=3&&!me.wl&&!resting){const ok=C.m=='b'?OC.calm()&&!OC.ground().wall:!inAir()&&!C.mt&&!EP&&!C.goB;if(ok){C.ck=[];if(C.m=='b')toWorld();else{halt();clean();me.y=GY}cur={...UP};const d=me.x>ww/2?-1:1;cawT=T+150;log('乌鸦被点烦了，飞走一小段');seq=[()=>d!==face?flip(d):null,()=>wrapF(fly(inW(me.x+d*rnd(150,260)),GY),'烦了，飞走一小段')];return}}
 if(C.m=='b'||!job){cawT=T;return}
 if(sn.st=='held'){if(sn.big&&!C.snFly&&sn.lk>.98&&!inAir()){C.snFly=1;const drop=Math.random()<.5;log(drop?'被你一点，乌鸦叼着蜗牛飞走，半路掉了':'被你一点，乌鸦叼着蜗牛飞到别处去吃');job=null;seq=drop?[()=>carry(pick(Q.wall)),()=>{C.snFly=0;C.mt=0;held=0;fk=0;C.back=rnd(6,14);return null}]:flyEat()}else C.lookT=T;return}
 const a=C.act;if(a=='sun'){if(job.bask)Bask.poke();else cawT=T;return}
 if(a=='bath'||a=='drink'){if(job.sip||!Nt.Pd.busy){cawT=T;return}if(C.sv)return;if(Bath.wash()){const j=job;C.sv=j;j.rt=j.t;job=Bath.splash();job.t=0;seq.unshift(()=>{C.sv=null;return j})}else cawT=T;return}
 if(a=='feather'){if(Fe.HF){cawT=T;Fe.drop();job=null;cur={...UP};seq=[()=>rise('张嘴一叫，羽毛掉了',.4),Fe.glance2,()=>{C.big=clk;return null}]}else if(Fe.LS&&!inAir()){job=null;seq=[...Fe.shake(),()=>{C.big=clk;return null}]}else cawT=T;return}
 if(a=='hang'&&job.scare){job.scare();return}
 if(job.str){cawT=T+(job.dur-job.t)*1000;C.lookT=T;return}
 if(a=='worm'||a=='hide'||a=='cover'||a=='back'||a=='eat'&&Peck.aim||a=='preen'&&job.beak){C.lookT=T;return}
 cawT=T}
// 叼着壳飞到别处，放下，啄开再吃
function flyEat(){const d=me.x>ww/2?-1:1,x1=inW(me.x+d*rnd(190,300)),end=()=>{C.snFly=0;fk=0;held=0;C.mt=0;if(sn.st!='gone')sn.pin=sn.stay=0;return null},near=l=>()=>{const x=inW(sn.x-face*l());wm='再走过去';return Math.abs(x-me.x)>3?walk(x):null};
 const top=()=>[sn.x+face*R1()*.08,sn.y-R1()*1.97],o=[()=>{if(d!==face){const j=flip(d),st=j.step;j.step=(t,q0)=>{const s=st.call(j,t,q0);s.k=.76;return s};return j}return null},()=>{const j=fly(x1,GY),st=j.step;j.step=(t,q0)=>{const s=st.call(j,t,q0);msg='叼着蜗牛飞走';s.k=.76;return s};return j},
 ()=>{const a={...cur},b=reach(78,H-14,0,48);return J(.6,(u,t,s)=>{msg='把壳放到地上';body(s,lerp(a,b,ease(u)));s.k=.76*(1-ease((u-.75)/.25));if(u>.72&&sn.st=='held'){sn.x=inW(sn.x);sn.y=GY;to('shell',{big:0,tl:0,tp:null,pin:1,rot:0,cr:0,e:0,ws:8})}})},()=>{if(sn.st=='held')to('shell',{big:0,tl:0,pin:1,e:0});sn.y=GY;return rise('抬头看看',.3)},near(()=>R1()*cos(.62)+S*(38-6.5)),stepOn];
 for(let i=0;i<3;i++)o.push(()=>peck(top,1.15,74,'一只脚踩着壳，使劲啄',()=>{sn.cr=Math.min(5,Math.ceil((i+1)/3*5));if(i==2)smash()}));return[...o,()=>{sn.pin=1;return rise('啪！壳碎了',.25)},step1,...eatBall(),()=>{log('乌鸦把蜗牛吃了');cnt('蜗牛被吃');return null},...afterEat(),end]}
// ---------- 全部休息 ----------
function setRest(v){if(v===resting)return;resting=v;if(v)C.eat=null;else if(Zz.st)Zz.wake(rnd(1,4))}
// ================== 每一帧给各块屏幕的画面 ==================
const g2=(x,y,h)=>h?`<g transform="translate(${x} ${y})">${h}</g>`:'';
let shot={},natT=0,nat={};const NAT=1000/20;
function seedData(i){const o=[];for(const s of seeds){if(s.gone||s.sc!==i)continue;o.push([+s.x.toFixed(1),+s.y.toFixed(1),(s.l?1:0)|(s.dark?2:0)|(s.stuck?4:0),s.wall||0,s.stuck?(s.ph>3?1:-1):+(s.r||0).toFixed(2),s.end=='fade'?+Math.max(0,1-s.age/3).toFixed(2):1,+(s.k??1).toFixed(2),+(s.q||0).toFixed(2)])}
 for(const t of PM.tosses)if(t.p.sc===i){const k=t.k,l=t.p.kind=='lettuce',e=l?k:k*k*.7+k*.3;o.push([+(t.a+(t.u-t.a)*e+(l?sin(k*9)*14*(1-k):0)).toFixed(1),+(t.b+(t.v-t.b)*e-sin(k*PI)*(l?18:30)).toFixed(1),l?1:0,0,l?+(sin(k*9+1)*.3*(1-k)).toFixed(2):0,1,1,0])}return o}
function bitData(i){const o=[];for(const b of PM.bits)if(b.sc===i)o.push([0,+b.x.toFixed(1),+b.y.toFixed(1),+Math.max(0,1-b.t/.9).toFixed(2)]);if(LP===i)for(const p of Lay.bits)o.push([p.st?1:2,+p.x.toFixed(1),+p.y.toFixed(1),+Math.min(1,(1.8-p.t)*2).toFixed(2),+p.r.toFixed(2),+(p.st||0).toFixed(1)]);return o}
function frame(){const f0=F,P=plants.map(p=>PM.data(p));let sg='',sp=null,fx='',ss='';const hold=sn.st=='held'&&!sn.big;
 if(sn.st!='gone'){if(sn.br){if(snShot){sg=`<g transform="${snShot.tf}">${snShot.h}</g>`;ss=snShot.sh;sp=[snShot.x,snShot.y]}}else{use(sn.sc);sg=g2(OX,OY,snailSvg());sp=[OX+sn.x,OY+sn.y]}const a=sg?litS():0;if(a>.05){const g=Nt.glow(a);sg=`<g style="filter:brightness(${(1+.13*a).toFixed(2)}) drop-shadow(${g[1]}px ${g[2]}px 0 rgba(255,215,120,${(.8*a).toFixed(2)}))">${sg}</g>`}sg+=Nt.sweat()}
 use(me.sc??0);if(hold){fx+=sg;sg=''}fx+=g2(OX,OY,Peck.draw());
 for(const p of shards){use(p.sc);fx+=`<path transform="translate(${(p.x+OX).toFixed(1)} ${(p.y+OY).toFixed(1)}) rotate(${p.a.toFixed(0)}) scale(${p.s.toFixed(2)})" d="${FR[p.k]}" fill="${p.k?'#B8743C':'#E3AE6C'}" stroke="#6E3E21" stroke-width="2" stroke-linejoin="round" opacity="${cl((4-p.t)/1.2).toFixed(2)}"/>`}
 for(const c of dust){use(c.sc);fx+=`<circle cx="${(c.x+OX).toFixed(1)}" cy="${(c.y+OY).toFixed(1)}" r="1.2" fill="#a08a63" opacity="${(1-c.t*2).toFixed(2)}"/>`}
 fx+=ss+Bath.draw()+Preen.draw()+Fe.draw();{const h=Hide.draw();fx+=h[1];var cu=h[0]+Worm.draw()}const fresh=T-natT>=NAT||T<natT;if(fresh){natT=T;nat={}}use(LP);const over=g2(OX,OY,Poop.over()),under=Poop.under(),pu=Poop.list;
 const c=snapG,cx=c?(c.p?c.p[0]:c.x):0,cy=c?(c.p?c.p[1]:c.y):0,rit=Rite.on?{id:rid,at:RITE0,al:rf,txt:TXT,d:Rite.dump()}:null,out={};
 scr.forEach((s,i)=>{const inn=(x,y,m)=>x>s.b.x-m&&x<s.b.x+s.b.width+m&&y>s.b.y-m&&y<s.b.y+s.b.height+m,v={};
  const nt=nat[i]||(nat[i]={bk:Nt.back(i),fr:Nt.front(i),tr:Nt.trails(i)});v.bk=nt.bk;v.fr=nt.fr;v.tr=nt.tr;v.wo=Cr.draw(i);[v.hv,v.ht,v.be,v.hg,v.hf]=Bz.draw(i);v.cu=cu&&(Hide.Hl.sc===i||me.sc===i)?cu:'';
  v.pl=P.filter(p=>inn(p.x,p.y-(p.o.b?90:0),p.o.b||p.o.w?300:150));v.sd=seedData(i);v.bt=bitData(i);v.un=under.filter((_,k)=>pu[k].sc===i).join('');v.sn=sg&&sp&&inn(sp[0],sp[1],110)?sg:'';v.ov=LP===i?over:'';v.fx=fx&&(inn(cx,cy,260)||sp&&inn(sp[0],sp[1],260)||Fe.FE.some(p=>p.sc===i)||shards.some(p=>p.sc===i))?fx:'';v.cr=c&&inn(cx,cy,190)?c:null;v.ri=rit&&RS===i?rit:null;
  const old=shot[s.id]||(shot[s.id]={}),d={};let any=0;for(const k in v){const t=typeof v[k]=='string'?v[k]:JSON.stringify(v[k]);if(old[k]!==t){old[k]=t;d[k]=v[k];any=1}}
  if(any)out[s.id]=d});use(f0);return out}
// ================== 鼠标 ==================
let mouse=[0,0],grab=null,busyC=()=>Rite.on&&!Rite.left();
function snailHit(){if(sn.st=='gone')return false;if(sn.br)return SB.hit();if(C.mt||sn.pin||['hide','out','sinkS','held','air'].includes(sn.st))return false;const s=scr[sn.sc],k=sn.k,c=sn.surf===1?[s.x0+31*k,s.y0+sn.y]:sn.surf===-1?[s.x1-31*k,s.y0+sn.y]:[s.x0+sn.x,s.y0+sn.y-(sn.surf===2?-31:31)*k];return Math.hypot(mouse[0]-c[0],mouse[1]-c[1])<46*k+4}
const crowHit=()=>!!snapG&&!busyC()&&(C.m=='b'?0:(OC.setSnap(snapG),0),OC.hit());
function under(){if(crowHit())return'crow';if(snailHit())return'snail';if(Hide.hit(mouse[0],mouse[1]))return'mound';if(Cr.hit(mouse[0],mouse[1]))return'worm';if(Bz.hit(mouse[0],mouse[1]))return'hive';const f=F,p=PM.hit(mouse[0],mouse[1]);use(f);return p?(hp=p,'veg'):null}
let hp=null,overT='';
function cursor(x,y){if(x!==mouse[0]||y!==mouse[1])idleT=0;mouse=[x,y];PM.ptr.x=x;PM.ptr.y=y;OC.cursor(x,y);SB.cursor(x,y);if(PM.held){PM.trail.push([performance.now(),x,y]);if(PM.trail.length>40)PM.trail.shift()}}
function down(b){if(grab)return;const t=under();if(!t)return;grab={t,b};
 if(t=='crow'){if(b=='L')OC.down()}
 else if(t=='mound'){if(b=='L')Hide.poke()}
 else if(t=='hive'){if(b=='L')Bz.poke()}
 else if(t=='worm'){if(b=='L')Cr.poke(mouse[0],mouse[1])}
 else if(t=='snail'){if(!sn.br&&!C.mt&&['sunIn','sunOut','turnW','wetOut','lick'].includes(sn.st)){const sh=sn.e<.3;sn.shake=sn.snf=sn.sw=sn.sv0=sn.out0=0;if(sh)to('shell',{ws:8,settle:1,rot:0});else{sn.e=1;to('crawl')}give();SB.step(1)}
 else if(!sn.br&&!C.mt&&['eat','sniff','done','crawl','come','shell','ball'].includes(sn.st)){if(sn.st=='eat'||sn.st=='sniff'||sn.st=='done')sn.st='crawl';const g=sn.goal;give();sn.goal=g;SB.step(1)}if(sn.br)SB.down(b)}
 else if(b=='L')PM.press={p:hp,t:performance.now(),ok:PM.canPull(hp)}}
function up(){const g=grab;grab=null;if(!g){if(PM.held)PM.drop();return}
 if(g.t=='crow'){if(g.b=='R')return menuAt();if(OC.pressed){const h=OC.held;if(h)OC.up();else{OC.cancel();if(C.m=='b')OC.caw();caught()}if(h)C.fun=clk+30}}
 else if(g.t=='mound'||g.t=='worm'||g.t=='hive'){if(g.b=='R')menuAt()}
 else if(g.t=='snail'){if(SB.pressed)SB.up();else if(g.b=='R')menuAt()}
 else{const q0=PM.press;PM.press=null;if(g.b=='R')return menuAt();if(PM.held)return PM.drop();if(q0){const p=q0.p;p.wob=1;if(p.w>=.45&&p.mode=='grow'&&!(p.rv>0)&&EP!==p)p.rv=.01}}}
function cancel(){if(grab&&grab.t=='crow'&&OC.pressed)OC.cancel();if(SB.pressed)SB.cancel();PM.press=null;grab=null;if(PM.held)PM.drop()}
let menuAt=()=>{};SB.set({onMenu:()=>menuAt()});
// 每一帧：真实时间 dt（秒）
let ut=0;function run(dt,paused){const q0=PM.press;setRest(!!paused);if(q0&&q0.ok&&performance.now()-q0.t>=2000){PM.press=null;PM.pull(q0.p)}
 PM.real(dt);{let d=dt;while(d>0){const e=Math.min(.012,d);tick(e);d-=e}}
 ut+=dt;if(ut>.03||grab){ut=0;overT=grab||PM.held?'grab':paused&&0?'':under()||''}return!!overT}
// ================== 屏幕、存档 ==================
OC.set({size:S});
function screens(list){if(!list.length)return;const ids=scr.map(s=>s.id),old=scr;scr=list.map(s=>({...s,w:s.x1-s.x0,h:s.fl-s.top}));shot={};const map=ids.map(id=>scr.findIndex(s=>s.id===id));
 const fixP=o=>{const j=map[o.sc??0]??-1;return j};
 if(ids.length){Cr.reset();Bz.screens(map,old);Nt.screens(map);if(me.wl||C.goB){me.wl=0;C.goB=0;me.y=GY}Bath.reset();Fe.reset();Worm.reset();{const h=Hide.Hl;if(Hide.busy&&h.sc!=null){const j=map[h.sc]??-1,H={...Hide.H},l=Hide.Sd.l,ok=H.on&&!h.fade,x=h.x/old[h.sc].w,n0=h.n;Hide.clear();if(ok){const t=j>=0?j:-1;if(t>=0)Hide.put(t,Math.max(60,Math.min(scr[t].w-60,x*scr[t].w)),l,{...H,n:n0})}}}for(const t of PM.tosses){const j=map[t.p.sc]??-1;t.p.sc=Math.max(0,j)}if(PM.held)PM.held.sc=Math.max(0,map[PM.held.sc]??-1);const lost=[];for(const p of plants){if(p===PM.held)continue;const j=fixP(p);if(j<0){lost.push(p);p.sc=-1}else p.sc=j}for(const p of lost){const t=scr.findIndex((_,i)=>PM.alive(i)<2);if(t<0||p.mode!='grow'||p.cut)p.dead1=1;else{p.sc=t;p.L=null;p.wt=0;if(p.wall){p.wall=0}p.f=Math.random()*.8+.1;p.sd=p.f<.5?1:-1}}plants=plants.filter(p=>!p.dead1);if(sn.goal)sn.goal=null;seeds=seeds.filter(s=>{const j=fixP(s);if(j<0)return false;const a=old[s.sc],b=scr[j];s.sc=j;if(s.stuck){if(s.wall)s.x=s.wall>0?0:b.w;else{s.y=b.h;s.x=Math.min(b.w-2,s.x*b.w/a.w)}}return true});
  for(const p of plants)if(p.wall&&(use(p.sc),!PM.solid(p.wall,GY-60))&&p.f>=1){p.wall=0;p.f=p.f>=1?.03:p.f}
  Poop.reset();shards=[];dust=[];LP=0;if(Rite.on){const j=map[RS]??-1;if(j<0){Rite.end()}else{RS=j;use(j);RITE0=[OX+ww/2,OY+GY]}}
  const mj=map[me.sc??0]??-1;if(!me.out){if(C.m!='b'){dropCrow(1);C.m='b';if(EP)EP=null}}me.sc=Math.max(0,mj);
  if(sn.st!='gone'&&!sn.br){const j=map[sn.sc]??-1;C.mt=0;sn.pin=sn.stay=0;if(j<0){sn.sc=0;use(0);sn.surf=0;sn.x=ww/2}else sn.sc=j;use(sn.sc);sn.y=GY;sn.x=inW(sn.x);sn.goal=null;if(!sn.surf)sn.y=GY;sn.st='crawl';if(sn.e<1||sn.b)sn.e=1,sn.b=0}}
 use(Math.min(F,scr.length-1));const f=me.out||C.m!='b';OC.screens(scr,scr.length>1);SB.screens(scr);if(!me.out&&C.m=='b'&&!OC.held){if(!f){const g=OC.ground();me.sc=g.i;use(g.i);me.x=g.x-OX}else use(me.sc);OC.place(me.sc,OX+inW(me.x),face)}if(sn.st!='gone'&&!sn.br)give();if(EP&&!plants.includes(EP))EP=null}
const PK=['t','h','b','w','re','e','fix','kind','seed','wall','f','mode','mat','blo','rip','die','ns','rv','side','sd','rel','bz','bzd','bzr'];
function save(){const ob=plants.filter(p=>!p.cut&&!['hand','air','sink'].includes(p.mode)).map(p=>{const o={id:scr[p.sc].id};for(const k of PK)if(p[k]!=null)o[k]=p[k];if(p.L&&p.L.broke&&!p.L.ripe||p.L&&p.L.st=='re')o.b=p.L.st=='re'?p.L.sb:0,o.blo=0;return o});
 const HH=Hide.H,HL=Hide.Hl;return{v:1,E:{...E},hive:Bz.save(),hid:HH.on&&!HL.fade?{id:scr[HL.sc].id,x:HL.x/scr[HL.sc].w,l:Hide.Sd.l,r:HH.r,w:HH.w,s:HH.s,keep:HH.keep,n:HL.n}:null,fe:Fe.save(),bath:Math.max(-1e6,C.bathAt-clk),plants:ob,seeds:seeds.filter(s=>s.stuck&&!s.end&&!s.gone).map(s=>({id:scr[s.sc].id,x:s.x/scr[s.sc].w,y:s.y/scr[s.sc].h,l:s.l,dark:s.dark,wall:s.wall,wt:s.wt,su:s.su})),snail:sn.st=='gone'||sn.off?null:{id:scr[sn.sc].id,k:sn.k,kk:sn.kk,g:sn.g,naked:sn.naked},crow:!me.out||busyC()||seq.length>0,rite:Rite.on&&Rite.left()?{id:scr[RS].id,d:Rite.dump()}:null,batch}}
function load(o){if(!o||o.v!==1)return false;const at=id=>{const j=scr.findIndex(s=>s.id===id);return j<0?0:j};reset('none');Object.assign(E,o.E);
 for(const q0 of o.plants||[]){const j=at(q0.id);use(j);if(PM.alive(j)>=2)continue;const{id,rel,...r}=q0,p=PM.mk(r);if(p.mode!='dead')p.mode='grow';if(p.wall&&!PM.solid(p.wall,GY*p.f-60)){p.wall=0;p.f=Math.random()*.8+.1}if(p.w>.47)p.w=Math.max(.47,p.w);plants.push(p)}
 for(const s of o.seeds||[]){const j=at(s.id);use(j);seeds.push({sc:j,x:s.x*ww,y:s.wall?s.y*GY:GY,l:s.l,dark:s.dark,wall:s.wall,wt:s.wt,su:s.su,stuck:1,ph:rnd(0,6),age:0,r:0})}
 if(seeds.length)batch++;if(o.rite&&E.veg){RS=at(o.rite.id);use(RS);Rite.begin(640,TXT);Rite.load(o.rite.d);RITE0=[OX+ww/2,OY+GY];rid++}
 if(o.snail&&E.snail){spawnS();Object.assign(sn,{sc:at(o.snail.id),k:o.snail.k,kk:o.snail.kk});use(sn.sc);sn.x=rnd(90,ww-90)}
 if(o.hive&&E.bee)Bz.load(o.hive,at(o.hive.id));Fe.load(o.fe);if(o.bath)C.bathAt=clk+o.bath;if(o.hid&&E.veg&&PM.alive(at(o.hid.id))<2){const j=at(o.hid.id);Hide.put(j,Math.max(60,Math.min(scr[j].w-60,o.hid.x*scr[j].w)),o.hid.l,o.hid)}
 if(o.crow&&E.crow)start('crow');if(!plants.length&&!seeds.length&&!o.hid&&!o.snail&&!o.crow&&!o.rite)start(['veg','snail','crow'].filter(k=>E[k])[0]);return true}
const info=()=>{const can={};for(const k in CAN){try{can[k]=!!CAN[k]()}catch{can[k]=false}}return{E:{...E},can,room:scr.some((_,i)=>PM.alive(i)<2),scr:scr.length}};
return{E,RULE,C,DO:{},CAN,PM,Rite,OC,SB,tick,run,frame,cursor,down,up,cancel,screens,reset,setE,start,plantOne,doIt,info,save,load,vis,snTx,use,
 Nt,Cr,Bz,Zz,Bath,Preen,Fe,Bask,Worm,Worm,Hide,rest:setRest,caught,set lively(v){LV=v},get resting(){return resting},set idle(v){idleT=v},set pace(v){pace=v},get pace(){return pace},get text(){return TXT},set text(v){TXT=v||'愿你取得神明的注视'},set onMenu(f){menuAt=f},set onLog(f){log.on=f},odds(o){OC.set(o)},redraw(){shot={}},cntOf:()=>C.cnt,due,free1,arrive,
 get:()=>({plants,seeds,sn,me,job,seq,snap,snapG,clk,logs,scr,F,EP,msg,face,cur,poops:Poop.list,shards,grab,mouse,RS})}})();

;// 隐藏页：接主进程的指令，算完把画面发回去
(()=>{const w=window.__w,io=window.deskIO;if(!io)return;let ready=false,paused=false,last=performance.now(),st=0;
w.onMenu=()=>io.send('menu');
io.on('init',o=>{w.screens(o.screens);Object.assign(w.RULE,o.rule);w.odds(o.odds);w.pace=o.pace;w.lively=o.lively||1;w.text=o.text;paused=!!o.paused;if(!w.load(o.world)){Object.assign(w.E,o.E||{});w.reset()}ready=true;last=performance.now();io.send('info',w.info())});
io.on('screens',l=>w.screens(l));
io.on('set',o=>{if('rule'in o)Object.assign(w.RULE,o.rule);if('odds'in o)w.odds(o.odds);if('pace'in o)w.pace=o.pace;if('lively'in o)w.lively=o.lively;if('text'in o)w.text=o.text;if('paused'in o)paused=o.paused});
io.on('cmd',(k,a)=>{if(k=='do')w.doIt(a);else if(k=='E'){w.setE(a[0],a[1])}else if(k=='sow')w.plantOne(a||undefined);else if(k=='reset')w.reset();else if(k=='redraw')w.redraw();io.send('info',w.info())});
io.on('btn',(v,b)=>{if(v=='down')w.down(b);else if(v=='up')w.up();else w.cancel()});
io.on('save?',()=>io.send('save',ready?w.save():null,1));
io.on('tick',(x,y)=>{if(!ready)return;const t=performance.now(),dt=Math.min(.05,(t-last)/1000);last=t;w.cursor(x,y);let over=false;try{over=w.run(dt,paused)}catch(e){io.send('err',String(e&&e.stack||e));try{const o=JSON.parse(JSON.stringify(w.save()));if(!w.load(o))w.reset()}catch{try{w.reset()}catch{}}}
 io.send('frame',w.frame(),over);st+=dt;if(st>1){st=0;io.send('info',w.info())}w.sv=(w.sv||0)+dt;if(w.sv>20){w.sv=0;io.send('save',w.save())}});
io.send('sim-ready')})();

})();