# 给 cabbage.js 打补丁：①晒太阳明暗 ②分前后两层画 ③叶子收拢进嘴
def patch(C):
    def r(a,b,n=1):
        nonlocal C
        assert C.count(a)==n,(C.count(a),a[:90]);C=C.replace(a,b)
    r("const lit = (-.45 * nx + .55 * ny + .7 * nz) / n;","const lit = (-.45 * nx + .55 * ny + .7 * nz) / n, sv = o.sun ? o.sun[0] * (.72 * (nx * o.sun[1] + .25 * ny + nz * o.sun[2] - .3 * n) / n + 1.05 * a[0] * o.sun[1]) : 0;")
    r("quads.push([a, b, c, d, lit, ate","quads.push([a, b, c, d, [lit, sv], ate")
    r("const k = lit * .34 - .16; col = k > 0 ? mixc(col, [255, 255, 226], k * .9) : mixc(col, [30, 66, 40], -k * 1.1);","const k = lit[0] * .34 - .16, v = lit[1]; col = k > 0 ? mixc(col, [255, 255, 226], k * .9) : mixc(col, [30, 66, 40], -k * 1.1); if (v) col = v > 0 ? mixc(col, [255, 240, 140], .62 * (1 - Math.exp(-v * .68))) : mixc(col, [18, 44, 58], .66 * (1 - Math.exp(v * .64)));")
    # 分层：part 1 只画茎后面的叶子，2 只画茎和前面的，0 全画
    r("bite = .1, sb = b","bite = .1, part = 0, sb = b")
    r("const stump = k => { if (k <= 0) return;","const stump = k => { if (k <= 0 || part === 1) return;")
    r("if (wall && !floor) soil(wall * PI / 2);","if (wall && !floor && part !== 1) soil(wall * PI / 2);")
    r("if (roots) {","if (roots && part !== 1) {")
    r("if (wall && e > 0 && climb > 0) {","if (wall && e > 0 && climb > 0 && part !== 1) {")
    r("L: l.len * g * (1 - ate) };","L: l.len * g * (1 - ate), back: cos(l.phi) < 0, sp: sin(l.phi), bx: tip[0] + baseX(l.rank), bz: tip[1] + baseZ(l.rank), c };")
    r("key: c > .24 ? 999 :","key: c > .24 ? (cos(l.phi) < 0 ? -1e-6 : 999) :")
    r("for (const q of list) { if (!stemDone && q.key >= 0) {","for (const q of list) { if (part === 1 ? q.key >= 0 : part === 2 && q.key < 0) continue; if (!stemDone && q.key >= 0) {")
    r("if (!stemDone) stem();\n","if (!stemDone && part !== 1) stem();\n")
    r("if (up > 0 && fall < 1) {","if (up > 0 && fall < 1 && part !== 1) {")
    r("if ((!wall || floor) && !cut && !clod) soil(0);","if ((!wall || floor) && !cut && !clod && part !== 1) soil(0);")
    r("    if (cut) { const c","    if (cut && part !== 1) { const c");r("    if (clod) { const R","    if (clod && part !== 1) { const R")
    # 叼住：在茎后面的叶子留在后面
    r("cp = Math.sqrt(max(0, 1 - sp * sp)); }     // 叼住","cp = (cp < 0 ? -1 : 1) * Math.sqrt(max(0, 1 - sp * sp)); }     // 叼住")
    r("const NS = cab ? 18 : 28, NU = 8,","const NS = fall ? 30 : cab ? 18 : 28, NU = fall ? 24 : 8, GT = ss(.15, 1, fall),")
    # 收拢：离嘴越近越窄，挤出来的布料变成一道道褶子
    r("si = min(1, ate + s * (1 - ate) + bite * (.5 + .5 * cos(u * 7.5 + l.ph * 3 + ate * 40)) * (1 - s) * (1 - ate) * .8);","si = min(1, ate + pow(s, 1.25) * (1 - ate));")
    r("const w = half(ate ? si : s, u < 0 ? -1 : 1) * u, ang","const dm = fall ? (si - ate) * len : 9, gk = 1 - (1 - mix(.075, 1, pow(ss(-.02, .46, dm), 1.15))) * GT, pl = (1 - gk) * GT; const w = half(ate ? si : s, u < 0 ? -1 : 1) * u * gk * (fall ? mix(1, .5, ss(.45, 1, ate) * GT) : 1), pa = pl * (1 - .85 * ss(.82, 1, si)) * min(1, half(si, 1) * gk / .055), ang")
    r("const inn = -cup * (1 - cos(ang)) + wav, tan","const inn = -cup * (1 - cos(ang)) + wav * (fall ? mix(1, .12 + .88 * gk * gk, GT) * mix(1, .3, ss(.35, .9, ate)) : 1) + (pl ? .05 * pa * min(1, dm / .10 + .12) * cos(u * PI * 4.6 + l.ph + dm * 5) + .02 * pa * sin(u * 9 + dm * 16) : 0), tan")
    r("const at = (s, u) => { if (ate) s = cl((s - ate) / (1 - ate));","const at = (s, u) => { if (ate) s = pow(cl((s - ate) / (1 - ate)), .8);")
    r("ribW(s) * (l.cot ? .5 : 1), y = m[0] * cp","ribW(s) * (l.cot ? .5 : 1) * (fall ? 1 - (1 - mix(.35, 1, ss(0, .4, (s - ate) * len))) * GT : 1), y = m[0] * cp")
    return C
