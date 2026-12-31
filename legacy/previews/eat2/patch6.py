s=open('/home/claude/cabbage/cabbage.js').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a); s=s.replace(a,b)
r("cL = 9, cR = 9 } = o;","cL = 9, cR = 9, e = 0, fix = 0, side = 1, mouth = null, bite = .1 } = o;\n    // e 被啃掉多少；fix 补叶子的进度；side 蜗牛在哪边；mouth 蜗牛嘴的位置（相对根部，y 朝上）\n    // 每片叶子分三步：先咬断根部 → 叼住 → 从断口往叶尖吃\n   ")
stalk='''    // 贴墙的菜，下层啃掉后露出中间那截茎
    if (wall && e > 0 && climb > 0) { const h = (baseZ(12) + tip[1]) * (fix ? 1 : 1 - ss(.88, 1, e)); if (h > .02) { const c = kind === 'cabbage' ? [232, 238, 204] : [198, 220, 146], X = (baseX(12) + tip[0]) * P; ctx.lineCap = 'round'; for (const [w0, k] of [[.085 * P + 1.6, rgbs(mixc(c, [70, 96, 40], .6))], [.085 * P, rgbs(c)]]) { ctx.lineWidth = w0; ctx.strokeStyle = k; ctx.beginPath(); ctx.moveTo(wall * .02 * P, 0); ctx.quadraticCurveTo(X, -h * P * .3, X, -h * P); ctx.stroke(); }
      ctx.lineWidth = .9; ctx.strokeStyle = rgbs(mixc(c, [70, 96, 40], .45)); for (let i = 1; i < 6; i++) { const y = -h * P * i / 6.2; ctx.beginPath(); ctx.moveTo(X - .035 * P, y); ctx.quadraticCurveTo(X, y + .03 * P, X + .035 * P, y); ctx.stroke(); } } }
'''
r("    const list = [];\n    for (const l of leaves(kind, seed)) {","""    // 啃的顺序：地上先啃靠蜗牛的外叶；墙上和墙角从最下面的老叶啃起
    const EO = new Map(); if (e > 0 || o.side !== undefined) { const a = leaves(kind, seed).filter(l => !l.cot && !(re && l.rank <= 4)).map(l => ({ l, k: wall ? l.rank : l.rank * .55 - sin(l.phi) * side * 5 })).sort((p, q) => p.k - q.k), n = a.length; tips.n = n; if (e > 0) a.forEach(({ l }, i) => EO.set(l, { c: cl(e * n - i), i: i / n })); }
    if (e > 0) stump(ss(.45, .9, e) * (1 - ss(.25, .7, fix)));
"""+stalk+"""    const list = [];
    for (const l of leaves(kind, seed)) {""")
r("      list.push({ l, g, wilt, key:","""      const E = EO.get(l); let c = E ? E.c : 0, gg = g;
      if (c > 0 && fix > 0) { gg = g * ss(.02 + .3 * E.i, 1, fix); c = 0; if (gg < .015) continue; }   // 补叶子：新叶从中间冒
      if (c >= 1) continue;
      const nb = c > 0 ? cl(c / .24) : 0, fall = ss(.24, .36, c), ate = cl((c - .36) / .64);
      if (c > 0) tips.eat = { ph: c < .24 ? 'cut' : c < .36 ? 'fall' : 'eat', L: l.len * g * (1 - ate) };
      list.push({ l, g: gg, wilt, nb, fall, ate, key: c > .24 ? 999 :""")
r("function leaf({ l, g, wilt }) {","function leaf({ l, g, wilt, nb = 0, fall = 0, ate = 0 }) {")
r("      let th0 = (l.cot","""      if (tips.eat && nb) { tips.eat.bx = tip[0] + bX; tips.eat.bz = tip[1] + bZ; }
      const fd = wall ? (floor ? -side : wall) : -side; if (fall) { sp = mix(sp, fd * .93, fall); cp = Math.sqrt(max(0, 1 - sp * sp)); }     // 叼住以后，叶子横在蜗牛嘴前
      let th0 = (l.cot""")
r("* (l.head ? s : 1); mid.push([r, z, a]);","""* (l.head ? s : 1);
        // 叼着的样子：地上往前平躺，叶尖微翘；墙角顺着墙翘起来；墙上斜着往外翘、叶尖垂下来
        const hold = wall && !floor ? .50 + 1.75 * ss(0, .9, s) : wall ? 1.5 - 1.25 * ss(.1, .6, s * len * 1.4) : 1.50 + .10 * sin(s * 5 + l.ph) - .28 * s, aa = fall ? mix(a, hold, fall) : a + (nb && nb < 1 ? .05 * nb * sin(e * 900) + .10 * nb : 0); mid.push([r, z, aa]);""")
r("r += sin(a) * len / NS; z += cos(a) * len / NS; }\n      const proj","""r += sin(aa) * len / NS; z += cos(aa) * len / NS; }
      const m0 = (() => { const f = ate * NS, i = min(NS - 1, f | 0); return [mix(mid[i][0], mid[i + 1][0], f - i), mix(mid[i][1], mid[i + 1][1], f - i)]; })();
      if (fall) { const hx = mouth ? mouth.x / P : 0, hz = mouth ? mouth.y / P : .1; for (const m of mid) { m[0] -= m0[0]; m[1] -= m0[1]; } var FX = hx, FZ = hz; }
      const proj""")
r("return fl(push(tip[0] + bX + X) * P, -(tip[1] + bZ + Z * CT - y * ST) * P); };","if (fall) return [push(mix(tip[0] + bX, FX, fall) + X) * P, -max(wall && !floor ? -9 : .006, mix(tip[1] + bZ, FZ, fall) + Z * CT - y * ST * (1 - .6 * fall)) * P];\n        return fl(push(tip[0] + bX + X) * P, -(tip[1] + bZ + Z * CT - y * ST) * P); };")
r("        if (x <= 0) return base;","        if (x <= 0) return base * (nb && !fall ? 1 - .7 * nb * (1 - ss(.0, .16, s)) : 1);")
r("          const f = si * NS,","          if (ate) si = min(1, ate + s * (1 - ate) + bite * (.5 + .5 * cos(u * 7.5 + l.ph * 3 + ate * 40)) * (1 - s) * (1 - ate) * .8);      // 从断口往叶尖吃，边上留牙印\n          const f = si * NS,")
r("const w = half(s, u < 0 ? -1 : 1) * u,","const w = half(ate ? si : s, u < 0 ? -1 : 1) * u,")
r("lit, (i + .5) / NS, abs","lit, ate + (i + .5) / NS * (1 - ate), abs")
r("for (let i = NS - 1; i >= 0; i--) edge.push(grid[i][NU]);","for (let i = NS - 1; i >= 0; i--) edge.push(grid[i][NU]); if (ate) for (let k = NU - 1; k > 0; k--) edge.push(grid[0][k]);")
r("if (!l.cot && g > .2) {\n        const at = (s, u) => {","if (!l.cot && g > .2) {\n        const at = (s, u) => { if (ate) s = cl((s - ate) / (1 - ate));")
r("const s = l.pet + .1 + v * (.72 - l.pet) / 5; ctx.beginPath();","const s = l.pet + .1 + v * (.72 - l.pet) / 5; if (ate && s < ate + .06) continue; ctx.beginPath();")
r("const m = mid[i], s = i / NS, zr =","const s = ate + i / NS * (1 - ate), F0 = s * NS, I0 = min(NS - 1, F0 | 0), m = ate ? [0, 1, 2].map(k => mix(mid[I0][k], mid[I0 + 1][k], F0 - I0)) : mid[i], zr =")
r("if (wi && !wall) zt = max(zt,","if (fall) { const ro = .95 * fall; k1 = tan * sin(ro), r1 = rr + k1 * cos(m[2]); x = r1 * sp + tan * cp * cos(ro); y = r1 * cp - tan * sp * cos(ro); zt -= k1 * sin(m[2]); }   // 露出叶面\n          if (wi && !wall) zt = max(zt,") if s.count("if (wi && !wall) zt = max(zt,")==1 else r("if (wi && !wall && !ns) zt = max(zt,","if (fall) { const ro = .95 * fall; k1 = tan * sin(ro), r1 = rr + k1 * cos(m[2]); x = r1 * sp + tan * cp * cos(ro); y = r1 * cp - tan * sp * cos(ro); zt -= k1 * sin(m[2]); }\n          if (wi && !wall && !ns) zt = max(zt,")
open('cabbage.js','w').write(s)
