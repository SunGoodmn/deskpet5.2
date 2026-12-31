# 拼“草和蚂蚱的静态图”：python3 previews/grass1/gen.py
import os;os.chdir(os.path.dirname(os.path.abspath(__file__)))
A=lambda f:open(f,encoding='utf8').read();P='../../src/parts/'
html='''<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8"><title>鸣蜩：草和蚂蚱的静态图</title>
<meta name="claude:search" content="桌宠 DeskPet 夏天的静态图：小草、蒲公英、苦荬菜、一年蓬、荠菜、蕨菜和一只绿蚂蚱。每片叶子、花瓣和每节腿都单独拆开摆出来，还有真实大小和放大三倍的合影。">
<meta name="viewport" content="width=device-width,initial-scale=1"><style>
:root{color-scheme:light dark;--bg:light-dark(#fff,#16191c);--ink:light-dark(#1c211d,#e9ede6);--mu:light-dark(#5a655b,#a3ada2);--ln:light-dark(#d5dbd2,#363c3a)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.6 "PingFang SC","Noto Sans SC","Microsoft YaHei",sans-serif;overflow-x:clip}
main{max-width:1120px;margin:0 auto;padding:0 18px 56px}h1{font-size:30px;line-height:1.2;margin:22px 0 6px}h2{font-size:21px;margin:40px 0 4px}h3{font-size:16px;margin:20px 0 8px}p{margin:0 0 12px;color:var(--mu);max-width:46em}
.bd,#sc{background:#262a2e;color:#d6dcd6;border-radius:12px}body[data-bg=l] :is(.bd,#sc){background:#fff;color:#39423b;box-shadow:inset 0 0 0 1px var(--ln)}body[data-bg=p] :is(.bd,#sc){background:linear-gradient(#7FA6B8,#C9B79C);color:#1f2a2c}
#sc{position:relative;height:min(46vh,330px);border-radius:0;overflow:hidden}#sc>canvas,#sc>svg{position:absolute;inset:0;width:100%;height:100%}#k{position:absolute;left:16px;top:12px;font-size:13px}#rl{height:7px;border:1.5px solid;border-top:0;margin-bottom:2px}
.g{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}button{font:inherit;font-size:15px;min-height:44px;padding:0 15px;border:1px solid var(--ln);border-radius:10px;background:none;color:inherit;cursor:pointer}button[aria-pressed=true]{background:#3f7a35;border-color:#3f7a35;color:#fff}button:focus-visible{outline:3px solid #8cbb48;outline-offset:2px}
.bd{padding:18px 14px 10px;display:flex;flex-wrap:wrap;gap:12px 26px;align-items:flex-end;justify-content:space-evenly}.parts{margin-top:10px}figure{margin:0;display:flex;flex-direction:column;align-items:center;gap:6px}figure>canvas,figure>svg{max-width:100%;overflow:visible}figcaption{font-size:14px;text-align:center}
#hbig{display:block;padding:8px 14px 14px}#hbig svg{display:block;width:100%;max-width:820px;height:auto;margin:auto}.poses{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,400px),1fr));gap:10px;align-items:stretch;margin-top:10px;background:none!important;padding:0;box-shadow:none!important}.poses figure{background:#262a2e;border-radius:12px;padding:12px;justify-content:flex-end}body[data-bg=l] .poses figure{background:#fff;box-shadow:inset 0 0 0 1px var(--ln)}body[data-bg=p] .poses figure{background:linear-gradient(#7FA6B8,#C9B79C)}.poses svg{width:100%;height:auto;overflow:hidden}@media(min-width:900px){.two{display:grid;grid-template-columns:5fr 6fr;column-gap:10px}.two>h2,.two>p{grid-column:1/-1}.two .parts{margin:0}}
</style></head><body data-bg="d"><div id="sc"><canvas id="c0" role="img" aria-label="白菜、草地、野菜、蚂蚱、青蛙和蜗牛放在一起比大小"></canvas><svg id="ss" aria-hidden="true"></svg><canvas id="c1" aria-hidden="true"></canvas><svg id="s2" aria-hidden="true"></svg><div id="k"><div id="rl"></div>1 厘米</div></div>
<main><h1>草和蚂蚱的静态图</h1><p>上面是和白菜、青蛙、蜗牛放在一起的大小。下面每样先看整只整棵，再看拆开的零件，零件全是单独画的。</p>
<div class="g"><button id="z1" aria-pressed="true">真实大小</button><button id="z3" aria-pressed="false">放大 3 倍</button><button id="bd" aria-pressed="true">深色桌面</button><button id="bl" aria-pressed="false">白色窗口</button><button id="bp" aria-pressed="false">壁纸</button><button id="eg" aria-pressed="true">叶子留细边</button></div>
<h2>绿蚂蚱</h2><p>身子连翅膀 4.5 毫米，比青蛙小一圈。照稻蝗画：眼后一条褐色带子，前胸像马鞍，膝盖深褐，后腿胫节背面一排小刺。</p><div class="bd" id="hbig"></div><div class="bd poses" id="tib"></div><div class="bd poses" id="poses"></div><h3>拆开的零件</h3><p>另一侧的腿、翅膀和触角也各有一份，颜色暗一点。</p><div class="bd parts" id="hparts" style="margin:0"></div>
<h2>小草</h2><p>高 2–3 毫米。一丛 5–9 片，每片自己有长短、弯度和颜色，能单独弯、单独被啃、单独被压倒。</p><div class="bd" id="blades"></div>
<div id="plants"></div></main>
'''
esc=lambda s:s.replace('</script','<\\/script')
for f in('../rain4/snail.js','../../src/cabbage.js',P+'frog.js',P+'grass.js',P+'hopper.js','page.js'):html+='<script>\n'+esc(A(f))+'\n</script>\n'
open('index.html','w',encoding='utf8').write(html+'</body></html>\n');print(len(html)//1024,'KB')
