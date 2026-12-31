# 拼“秋天的静态图”：python3 previews/autumn1/gen.py
import os;os.chdir(os.path.dirname(os.path.abspath(__file__)))
A=lambda f:open(f,encoding='utf8').read();P='../../src/parts/'
html='''<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8"><title>流火：枫叶、褐蚂蚱和枯草的静态图</title>
<meta name="claude:search" content="桌宠 DeskPet 秋天的静态图：四种枫叶和翻滚的样子、褐色蚂蚱、草和野菜枯黄的过程、蚂蚱在白菜叶边上啃出的缺口。">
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
.cb{position:relative}.cb canvas,.cb svg{display:block}.cb svg{position:absolute;inset:0;overflow:visible}#lb{display:flex;align-items:center;gap:12px;min-height:44px}#dr{width:min(46vw,320px);accent-color:#b5652a}</style></head><body data-bg="d"><div id="sc"><canvas id="c0" role="img" aria-label="白菜、枯黄的草和野菜、枫叶、褐蚂蚱放在一起"></canvas><svg id="ss" aria-hidden="true"></svg><canvas id="c1" aria-hidden="true"></canvas><svg id="s2" aria-hidden="true"></svg><div id="k"><div id="rl"></div>1 厘米</div></div>
<main><h1>枫叶、褐蚂蚱和枯草的静态图</h1><p>上面是放在一起的真实大小。拖下面的条，看草和野菜怎么一起枯。</p>
<div class="g"><label id="lb">枯了多少 <input id="dr" type="range" min="0" max="100" value="50"> <span id="dv">50%</span></label></div>
<div class="g"><button id="z1" aria-pressed="true">真实大小</button><button id="z3" aria-pressed="false">放大 3 倍</button><button id="bd" aria-pressed="true">深色桌面</button><button id="bl" aria-pressed="false">白色窗口</button><button id="bp" aria-pressed="false">壁纸</button></div>
<h2>枫叶</h2><p>整片一张，不描边。宽 5–7 毫米，四种叶形，颜色混着来。</p><div class="bd" id="mk"></div><h3>翻滚的时候</h3><p>同一片叶子转到不同角度。背面颜色浅，正反面和明暗跟着角度自己变。</p><div class="bd" id="mt"></div>
<h2>褐蚂蚱</h2><p>照稻蝗的黄褐色画，眼后留一条深褐带子。肚子只比身体浅一点，小腿也是黄褐，全身没有红色。</p><div class="bd poses" id="hb"></div>
<h2>草枯黄</h2><p>一片草叶只有一种颜色。枯多少，看有多少片变了，不是一片叶子黄一半。</p><div class="bd" id="gr"></div>
<h2>野菜枯黄</h2><p>和白菜一样连着变：先发黄、塌下来，再变褐、卷边，花瓣一片片掉。从左到右是活着到枯透。</p><div class="bd" id="wd"></div>
<h2>蚂蚱啃菜叶</h2><p>跳上去骑在叶边上，从边往里一口口挖，留下勺子挖过一样的缺口，边上有一小弧一小弧的牙印。叶子不收拢，缺口一直留着。</p><div class="bd" id="bt"></div></main>
'''
esc=lambda s:s.replace('</script','<\\/script')
for f in('../rain4/snail.js','../../src/cabbage.js',P+'frog.js',P+'grass.js',P+'hopper.js',P+'maple.js','page.js'):html+='<script>\n'+esc(A(f))+'\n</script>\n'
open('index.html','w',encoding='utf8').write(html+'</body></html>\n');print(len(html)//1024,'KB')
