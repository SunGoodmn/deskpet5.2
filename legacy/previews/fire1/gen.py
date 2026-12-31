# 拼“火”动画预览：python3 previews/fire1/gen.py
import os,json;os.chdir(os.path.dirname(os.path.abspath(__file__)))
A=lambda f:open(f,encoding='utf8').read();P='../../src/parts/'
g=A('../grass1/gen.py');css=g[g.index(':root{color-scheme'):g.index('.bd,#sc{')]
SL=[('fh','火多高','.4','2','.05',.75),('red','多红','0','1','.05',0),('pa','多淡','0','1','.05',.5),('br','多亮','.4','1.5','.05',.6),('sp','蔓延多快','.3','3','.1',1),('la','草捆烧多久','.3','3','.1',1),('so','黑烟多浓','0','2.5','.1',.3),('wh','白烟多浓','0','2.5','.1',1),('sh','热浪多强','0','2.5','.1',.3),('pu','往火里吸多强','0','2.5','.1',.8),('as','灰多厚','0','2.5','.1',1.6)]
sl=''.join(f'<label for="r_{k}">{n}<output id="o_{k}"></output><input type="range" id="r_{k}" data-p="{k}" min="{a}" max="{b}" step="{s}" value="{v}"></label>' for k,n,a,b,s,v in SL);DEF=json.dumps({k:v for k,_,_,_,_,v in SL})
B=lambda L:'<div class="g">'+''.join(f'<button id="{i}"'+(f' aria-pressed="{p}"' if p else '')+f'>{t}</button>' for i,t,p in L)+'</div>'
t,f,n='true','false',None
bt='<h2>烧什么</h2>'+B([('s_thin','薄薄一层枯草',f),('s_sheaf','稻草把',f),('s_pile','一堆散草',f),('s_round','圆草捆',t),('s_square','方草捆',f),('s_many','一起烧',f)])+B([('again','重来',n),('b_butt','扔个烟头',n),('b_leaf','吹来几片枫叶',n)])+'<h2>风</h2>'+B([('w0','没风',t),('wl','往左吹',f),('wr','往右吹',f)])+'<h2>看法</h2>'+B([('z1','看全景',t),('z2','拉近',f),('play','暂停',n),('slow','慢放',f),('bd','深色桌面',t),('bl','白色窗口',f),('bp','壁纸',f)])
html='''<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8"><title>流火：火</title>
<meta name="claude:search" content="桌宠 DeskPet 秋天的火，可以上手玩：点哪儿哪儿着。火苗、热浪、黑烟都是按热气怎么流算出来的，薄草一扫而过，草捆烧得久、冒黑烟，枫叶会被吸进火里。">
<meta name="viewport" content="width=device-width,initial-scale=1"><style>
'''+css.replace('h2{font-size:21px;margin:40px 0 4px}','h2{font-size:18px;margin:22px 0 0}')+'''
#bx{position:relative;height:clamp(320px,56vh,540px);background:#262a2e;overflow:hidden}body[data-bg=l] #bx{background:#fff;box-shadow:inset 0 -1px var(--ln)}body[data-bg=p] #bx{background:linear-gradient(#7FA6B8,#C9B79C 62%,#8C8A6B)}#bx>*{position:absolute;inset:0;width:100%;height:100%}#c2{pointer-events:none}#fc{touch-action:manipulation;cursor:crosshair}
.g{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}button{font:inherit;font-size:15px;min-height:44px;padding:0 15px;border:1px solid var(--ln);border-radius:10px;background:none;color:inherit;cursor:pointer}button[aria-pressed=true]{background:#a3551f;border-color:#a3551f;color:#fff}button:focus-visible,input:focus-visible{outline:3px solid #e0a04a;outline-offset:2px}
#say{margin:0 0 4px;min-height:1.6em;color:var(--ink)}#sl{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr));gap:12px 26px;margin-top:10px}label{font-size:15px;display:block}output{float:right;color:var(--mu);font-variant-numeric:tabular-nums}input[type=range]{width:100%;height:30px;accent-color:#a3551f;display:block}
</style></head><body data-bg="d"><div id="bx"><canvas id="fc" role="img" aria-label="枯草和草捆在烧"></canvas><canvas id="c2" aria-hidden="true"></canvas></div>
<main><h1>火</h1><p id="say"></p><p>点一下草，点哪儿哪儿着。</p>
'''+bt+'<h2>可以调的数</h2><div id="sl">'+sl+'</div><div class="g"><button id="copy">复制这组数</button><button id="reset">恢复默认</button></div></main>\n'
esc=lambda s:s.replace('</script','<\\/script')
for x in(P+'grass.js',P+'turf.js',P+'maple.js',P+'fall.js',P+'bale.js',P+'hay.js',P+'butt.js',P+'fire.js','page.js'):html+='<script>\n'+esc(A(x)).replace('__DEF__',DEF)+'\n</script>\n'
open('index.html','w',encoding='utf8').write(html+'</body></html>\n');print(len(html)//1024,'KB')
