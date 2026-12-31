s=open('/home/claude/eat2/cabbage.js').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a); s=s.replace(a,b)
r("mouth = null, bite = .1 } = o;","mouth = null, bite = .1, sb = b, brk = null, stub = 0 } = o;\n    // sb 花茎自己的进度（折断后重抽用）；brk 折断：a 折多少，dry 枯了多少，up/low 上下两截的透明度；stub 残桩；bx 花茎被压弯多少；rel 种子抖掉多少\n    const bx0 = o.bx || 0;")
i=s.index("if (b > 0) { const X = tip[0] + baseX(12)"); j=s.index("}; stemDone = true;",i)
old=s[i:j+1]
new=old.replace("if (b > 0) {","if (b > 0 || sb > 0) {").replace("const n = tips.length; ","const n = tips.length, DB = v => ").replace("; ctx.restore();","; if (brk) DB({ ...o, b: 1, brk, bx: brk.bx ?? bx0 }); else { if (stub > 0) DB({ ...o, b: 1, bx: 0, brk: { a: 0, dry: 1, up: 0, low: stub } }); if (sb > 0) DB({ ...o, b: sb }); } ctx.restore(); if (tips.top) { tips.top.x += X * P; tips.top.y -= Z * P; for (const a of tips.at) { a[0] += X * P; a[1] -= Z * P; } }",1).replace("drawBloom(ctx, o, P,","drawBloom(ctx, v, P,")
assert new.count("DB = v =>")==1 and "drawBloom(ctx, v" in new
s=s.replace(old,new)
r("w: wz = 0, ns = 0 } = o,","w: wz = 0, ns: ns0 = 0, bx = 0, rel = 0, brk = null } = o, ns = ns0 || (brk && !(wz > 0) ? 1 : 0),")
r("const dry = ss(.12, .6, wz),","const dry = max(ss(.12, .6, wz), brk ? brk.dry : 0),")
r("+ dirW * .38 * H * f * f * wk, -f * H * (1 - .2 * wk * f));","+ dirW * .38 * H * f * f * wk + bx * H * f * f, -f * H * (1 - .2 * wk * f) * (1 - .42 * bx * bx * f * f));\n    const rB = f => Math.atan(2 * bx * f) * .9;")
r("split = !ns && wz > .47 + .28 * h;","split = !ns && (wz > .47 + .28 * h || h < rel);")
r("gone = wz > .47 + .28 * h;","gone = wz > .47 + .28 * h || h < rel;")
r("const raceme = (pts, from, n, t0, r) => {","const raceme = (pts, from, n, t0, r, rb = 0) => {")
r("a = q.d * mix(.45, 1.15, q.z * .5 + .5 * (1 - q.s)),","a = rb + q.d * mix(.45, 1.15, q.z * .5 + .5 * (1 - q.s)),")
r("q.push({ z: cos(p0 + G * i), f: () => stemLeaf(ax(.24 + i * .075)","q.push({ z: cos(p0 + G * i), h: .24 + i * .075, f: () => stemLeaf(ax(.24 + i * .075)")
r("q.push({ z: cos(p0 + G * i), f: () => stemLeaf(ax(.22 + i * .062)","q.push({ z: cos(p0 + G * i), h: .22 + i * .062, f: () => stemLeaf(ax(.22 + i * .062)")
r("curve(ax(.50 + i * .075), d * (.78 - i * .03),","curve(ax(.50 + i * .075), rB(.5 + i * .075) + d * (.78 - i * .03),")
r(".62 + (4 - i) * .02, P * .062);",".62 + (4 - i) * .02, P * .062, rB(.7));")
r("curve(ax(f0), d * (.86 - i * .045),","curve(ax(f0), rB(f0) + d * (.86 - i * .045),")
r("curve(on(c, s), e * .6 + d * .15,","curve(on(c, s), rB(.85) + e * .6 + d * .15,")
i=s.index("    q.filter(v => v.z < 0).forEach(v => v.f());"); j=s.index("\n  }\n",i)
s=s[:i]+"""    tips.top = { x: ax(.9)[0], y: ax(.9)[1], a: rB(.9) }; tips.at = []; for (let i = 0; i <= 20; i++) tips.at.push(ax(i / 20)); tips.H = H;
    const hi = main[7], U = f => { if (!brk) return f(); if (brk.up <= 0) return; ctx.save(); ctx.globalAlpha = brk.up; ctx.translate(...hi); ctx.rotate(brk.a); ctx.translate(-hi[0], -hi[1]); f(); ctx.restore(); };
    const Lw = f => { if (!brk) return f(); ctx.save(); ctx.globalAlpha = brk.low ?? 1; f(); ctx.restore(); }, go = v => (v.h ?? 1) < .5 ? Lw(v.f) : U(v.f);
    q.filter(v => v.z < 0).forEach(go);
    if (brk) { Lw(() => line(main.slice(0, 8), W, W * .7, ST)); U(() => line(main.slice(7), W * .7, W * .4, ST));
      const sp = (s, y) => { ctx.fillStyle = rgb(mixc([240, 244, 206], STRAW, dry)); ctx.strokeStyle = rgb(mixc(ST, DK, .5)); ctx.lineWidth = .7; ctx.beginPath(); ctx.moveTo(hi[0] - W * .4, hi[1] + y); ctx.lineTo(hi[0] - W * .3, hi[1] - s * W * .9); ctx.lineTo(hi[0] - W * .08, hi[1] - s * W * .2); ctx.lineTo(hi[0] + W * .1, hi[1] - s * W * 1.3); ctx.lineTo(hi[0] + W * .22, hi[1] - s * W * .3); ctx.lineTo(hi[0] + W * .4, hi[1] + y); ctx.closePath(); ctx.fill(); ctx.stroke(); }; Lw(() => sp(1, 0)); if (abs(brk.a) > .5) U(() => sp(-.7, 0)); }
    else line(main, W, W * .4, ST);
    q.filter(v => v.z >= 0).forEach(go);
    U(() => { if (cab) raceme(main, .76, 14, .54, P * .068, rB(.9));
    else { const r = P * .07, T = main[14], op = ss(0, .08, b - .57), z = ss(.25, .5, b); if (z > 0) daisy(T[0], T[1] - r * .4, r * mix(.5, 1, op) * z, 0, op, .75, .5); } });"""+s[j:]
open('cabbage.js','w').write(s)
