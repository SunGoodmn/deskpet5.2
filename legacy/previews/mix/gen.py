import re
def cut(s,a,b): i=s.index(a);return s[i:s.index(b,i)]
def rp(s,a,b):
    assert s.count(a)==1,(s.count(a),a);return s.replace(a,b)
S=open('/home/claude/sun/sun.js').read();B=open('/home/claude/bath/bath.js').read()
sun=cut(S,"const BM=","q('sd').innerHTML");paper=cut(S,"function paper(){","sync();const c1")
pl=cut(B,"const HT=()=>","function newPool")+cut(B,"const rim=u=>","function poolStep")+cut(B,"function poolBack(){","function poolFront")
C=open('/home/claude/desk/src/cabbage.js').read()
C=rp(C,"const lit = (-.45 * nx + .55 * ny + .7 * nz) / n;","const lit = (-.45 * nx + .55 * ny + .7 * nz) / n, sv = o.sun ? o.sun[0] * (.72 * (nx * o.sun[1] + .25 * ny + nz * o.sun[2] - .3 * n) / n + 1.05 * a[0] * o.sun[1]) : 0;")
C=rp(C,"quads.push([a, b, c, d, lit, ate","quads.push([a, b, c, d, [lit, sv], ate")
C=rp(C,"const k = lit * .34 - .16; col = k > 0 ? mixc(col, [255, 255, 226], k * .9) : mixc(col, [30, 66, 40], -k * 1.1);","const k = lit[0] * .34 - .16, v = lit[1]; col = k > 0 ? mixc(col, [255, 255, 226], k * .9) : mixc(col, [30, 66, 40], -k * 1.1); if (v) col = v > 0 ? mixc(col, [255, 240, 140], .62 * (1 - Math.exp(-v * .68))) : mixc(col, [18, 44, 58], .66 * (1 - Math.exp(v * .64)));")
open('cabbage.js','w').write(C)
m=open('mix.js').read().replace('/*SUN*/',sun).replace('/*POOL*/',pl).replace('/*PAPER*/',paper)
h=open('/home/claude/sun/page.html').read()
css=h[h.index('<style>'):h.index('</style>')+8]
page='''<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>菜、水坑和阳光</title>
<meta name="claude:search" content="桌面宠物的互动预览：阳光照在菜上有明暗、照在水坑上闪金光，菜泡到水会喝水，挂上水珠。">
'''+css+'''</head><body><main><h1>菜、水坑和阳光</h1><p>深色边框是屏幕的左、右和底边。</p>
<div id="st" role="img" aria-label="菜、水坑和阳光"><svg id="s1"><g id="sd"></g><g id="bgd"></g><g id="back"></g></svg><canvas id="cv"></canvas><svg id="s2"><g id="front"></g><path id="fl" fill="var(--gd)"/></svg></div>
<p id="t1"></p>
<div class="row"><button data-m="leaf">阳光照菜</button><button data-m="water">阳光照水面</button><button data-m="drink">菜喝水</button><button data-m="wall">阳光照墙上</button><button data-m="all">三样一起</button><button id="slow">慢放</button><button id="play">暂停</button></div>
<div class="row"><span>背景</span><button data-b="page">网页</button><button data-b="white">纯白</button><button data-b="dark">深色</button><button data-b="wall">壁纸</button></div>
<div class="g" id="sl"></div><div class="row"><button id="cb">复制参数</button></div></main>
<script>'''+C+'''</script><script>
'''+m+'''
</script></body></html>'''
open('index.html','w').write(page)
