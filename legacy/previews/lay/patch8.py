s=open('/home/claude/perch2/cabbage.js').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a); s=s.replace(a,b)
# lay：枯茎整根绕根部倒：a 倒多少，sq 压扁多少，fr 根部扯出来的纤维
r("rel = 0, brk = null } = o, ns","rel = 0, brk = null, lay = null } = o, n0 = tips.length, ns")
r("wk = ns ? 0 : ss(.45, 1, wz),","wk = ns ? 0 : ss(.45, 1, lay ? lay.w ?? .45 : wz),")
r("    q.filter(v => v.z < 0).forEach(go);","    const LQ = lay ? lay.sq ?? 1 : 1; if (lay) { ctx.save(); ctx.rotate(lay.a); ctx.scale(LQ, 1); }\n    q.filter(v => v.z < 0).forEach(go);")
r("0, op, .75, .5); } });\n","""0, op, .75, .5); } });
    if (lay) { if (lay.fr > 0) { ctx.lineCap = 'round'; for (let i = 0; i < 7; i++) { const x = (i / 6 - .5) * W * 1.1, l = W * (.8 + .9 * ((i * 37) % 10) / 10) * lay.fr; for (const [c, w] of [[rgb(DK), 1.7], [rgb([222, 200, 146]), .9]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x * .7, -2); ctx.quadraticCurveTo(x, l * .5, x * 1.7 + (i % 2 ? 2 : -2), l); ctx.stroke(); } } }
      ctx.restore(); const c = cos(lay.a), n = sin(lay.a), rt = (x, y) => [x * LQ * c - y * n, x * LQ * n + y * c];
      for (let i = n0; i < tips.length; i++) { const v = rt(tips[i].x, tips[i].y); tips[i].x = v[0]; tips[i].y = v[1]; } const v = rt(tips.top.x, tips.top.y); tips.top.x = v[0]; tips.top.y = v[1]; tips.at = tips.at.map(v => rt(...v)); }
""")
r("tips.top.x += X * P;","tips.piv = [X * P, -Z * P]; tips.top.x += X * P;")
open('cabbage.js','w').write(s)
