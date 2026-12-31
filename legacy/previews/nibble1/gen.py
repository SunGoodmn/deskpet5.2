# 拼“蚂蚱啃白菜”单独预览：python3 previews/nibble1/gen.py
import os,json;os.chdir(os.path.dirname(os.path.abspath(__file__)))
A=lambda f:open(f,encoding='utf8').read();P='../../src/parts/'
g=A('../grass1/gen.py');css=g[g.index(':root{color-scheme'):g.index('.bd,#sc{')];s=A('../autumn2/gen.py');i=s.index('#bx{position');css+=s[i:s.index('</style>',i)].replace('clamp(300px,50vh,480px)','clamp(340px,62vh,620px)')
SL=[('pace','啃得多快','.4','2','.1',1),('amp','胸口跟着动多少','0','1.5','.1',1),('r','一口多大','2.6','5.4','.2',3.6),('st','啃一处往前挪几次','2','6','1',4)]
sl=''.join(f'<label for="r_{k}">{n}<output id="o_{k}"></output><input type="range" id="r_{k}" data-p="{k}" min="{a}" max="{b}" step="{c}" value="{v}"></label>' for k,n,a,b,c,v in SL);DEF=json.dumps({k:v for k,_,_,_,_,v in SL})
B=lambda L:'<div class="g">'+''.join(f'<button id="{i}"'+(f' aria-pressed="{p}"' if p else '')+f'>{t}</button>' for i,t,p in L)+'</div>'
t,f,n='true','false',None
html='''<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8"><title>流火：蚂蚱啃白菜</title>
<meta name="claude:search" content="桌宠 DeskPet 单独的动画预览：一只褐蚂蚱跳上白菜叶边，脚踩住不动，头一刀一刀往下切，咬出一个缺口。可以慢放、换边、调快慢。">
<meta name="viewport" content="width=device-width,initial-scale=1"><style>
'''+css.replace('h2{font-size:21px;margin:40px 0 4px}','h2{font-size:18px;margin:22px 0 0}')+'''</style></head><body data-bg="d"><div id="bx"><canvas id="cv" role="img" aria-label="一棵白菜，一只褐蚂蚱骑在叶边上啃"></canvas><svg id="s1" aria-hidden="true" preserveAspectRatio="none"><g id="hp"></g></svg><canvas id="c2" aria-hidden="true"></canvas></div>
<main><h1>蚂蚱啃白菜</h1><p id="say"></p><p>六只脚踩住叶子不动，只有头绕着脖子切。同一处一刀比一刀深，够不着了才往前挪一步。</p>'''+B([('again','从头再来',n),('skip','跳过走路',n),('other','换一边啃',n),('slow','慢放',f),('close','拉近',t),('play','暂停',n)])+B([('bd','深色桌面',t),('bl','白色窗口',f),('bp','壁纸',f)])+'<h2>可以调的数</h2><div id="sl">'+sl+'</div><div class="g"><button id="copy">复制这组数</button><button id="reset">恢复默认</button></div></main>\n'
for x in(P+'grass.js',P+'hopper.js',P+'turf.js',P+'hopw.js','../../src/cabbage.js',P+'nib.js','page.js'):html+='<script>\n'+A(x).replace('</script','<\\/script').replace('__DEF__',DEF)+'\n</script>\n'
open('index.html','w',encoding='utf8').write(html+'</body></html>\n');print(len(html)//1024,'KB')
