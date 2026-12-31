# 拼“风和枫叶”动画预览：python3 previews/autumn2/gen.py
import os,json;os.chdir(os.path.dirname(os.path.abspath(__file__)))
A=lambda f:open(f,encoding='utf8').read();P='../../src/parts/'
g=A('../grass1/gen.py');css=g[g.index(':root{color-scheme'):g.index('.bd,#sc{')]
SL=[('leaf','枫叶多大','4','10','.5',6.5),('gn','一阵风带几片','1','8','1',5),('max','每屏最多几片','4','25','1',15),('gk','风多大','.5','1.5','.05',1),('wm','草多久枯完','10','50','5',25),('del','一场雨拖慢多少','0','.5','.05',.2),('n','蚂蚱几只','1','12','1',9),('nw','啃的缺口多大','.6','1.5','.05',1)]
sl=''.join(f'<label for="r_{k}">{n}<output id="o_{k}"></output><input type="range" id="r_{k}" data-p="{k}" min="{a}" max="{b}" step="{s}" value="{v}"></label>' for k,n,a,b,s,v in SL);DEF=json.dumps({k:v for k,_,_,_,_,v in SL})
B=lambda L:'<div class="g">'+''.join(f'<button id="{i}"'+(f' aria-pressed="{p}"' if p else '')+f'>{t}</button>' for i,t,p in L)+'</div>'
t,f,n='true','false',None
bt='<h2>风和枫叶</h2>'+B([('gl','从左边刮一阵',n),('gr','从右边刮一阵',n),('autow','风自己来',t),('worm','蚯蚓拖一片叶子',n),('roll','壳滚走 / 放回',n)])+'<h2>枯黄和下雨</h2>'+B([('again','从刚入秋重来',n),('fallgo','接着枯',n),('rain0','小雨',n),('rain1','中雨',n),('rain2','大雨',n),('rain3','特大雨',n),('rstop','雨停',n)])+'<h2>褐蚂蚱</h2>'+B([('eat','去啃白菜',n),('newc','换一棵没啃过的',n),('chunt','乌鸦来抓蚂蚱',n),('den','入冬前钻起来',n),('h_hop','跳一下',n),('h_fly','张翅膀飞',n),('h_grass','啃草',n),('h_groom','擦触角',n)])+'<h2>看法</h2>'+B([('v_all','看全景',t),('v_cab','拉近看白菜',f),('v_hop','跟着蚂蚱',f),('v_leaf','跟着一片叶子',f),('next','换一只蚂蚱跟',n)])+B([('play','暂停',n),('slow','慢放',f),('fast','枯得快 10 倍',t),('bd','深色桌面',t),('bl','白色窗口',f),('bp','壁纸',f)])
html='''<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8"><title>流火：风和枫叶</title>
<meta name="claude:search" content="桌宠 DeskPet 秋天的动画预览，可以上手玩：枫叶被风从屏幕边吹进来，翻滚、挂在枯菜和蜗牛壳上、又被吹走；草和野菜慢慢枯黄；褐蚂蚱跳上白菜叶边啃出缺口；蚯蚓把叶子拖进洞。">
<meta name="viewport" content="width=device-width,initial-scale=1"><style>
'''+css.replace('h2{font-size:21px;margin:40px 0 4px}','h2{font-size:18px;margin:22px 0 0}')+'''
#bx{position:relative;height:clamp(300px,50vh,480px);background:#262a2e;overflow:hidden}body[data-bg=l] #bx{background:#fff;box-shadow:inset 0 -1px var(--ln)}body[data-bg=p] #bx{background:linear-gradient(#7FA6B8,#C9B79C 62%,#8C8A6B)}#bx>*{position:absolute;inset:0;width:100%;height:100%}#c2,#bx svg{pointer-events:none}#cv{touch-action:manipulation}
.g{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}button{font:inherit;font-size:15px;min-height:44px;padding:0 15px;border:1px solid var(--ln);border-radius:10px;background:none;color:inherit;cursor:pointer}button[aria-pressed=true]{background:#a3551f;border-color:#a3551f;color:#fff}button:focus-visible,input:focus-visible{outline:3px solid #e0a04a;outline-offset:2px}
#say{margin:0 0 4px;min-height:1.6em;color:var(--ink)}#sl{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr));gap:12px 26px;margin-top:10px}label{font-size:15px;display:block}output{float:right;color:var(--mu);font-variant-numeric:tabular-nums}input[type=range]{width:100%;height:30px;accent-color:#a3551f;display:block}
</style></head><body data-bg="d"><div id="bx"><canvas id="cv" role="img" aria-label="秋天的草地，有枫叶、白菜、枯菜、蜗牛壳和褐蚂蚱"></canvas><svg id="s1" aria-hidden="true"><g id="un"></g><g id="hd"></g><g id="sa"></g><g id="a1"></g><g id="hh"></g><g id="ov"></g><g id="hp"></g></svg><canvas id="c2" aria-hidden="true"></canvas></div>
<main><h1>风和枫叶</h1><p id="say"></p><p>点一下枫叶，它会弹起来。点一下蚂蚱，它就飞走，正在啃叶子的会先跳下来。</p>
'''+bt+'<h2>可以调的数</h2><div id="sl">'+sl+'</div><div class="g"><button id="copy">复制这组数</button><button id="reset">恢复默认</button></div></main>\n'
G=A('../crow12/gen.py');ns={'__file__':os.path.abspath('../crow12/gen.py')};exec(G[:G.index('SL=[')],ns);os.chdir(os.path.dirname(os.path.abspath(__file__)));host=ns['host'].replace('let selfGo=1;',A(P+'crhop.js')+'let selfGo=1;').replace('A:WinAct,doit','A:WinAct,Hop:CrHop,doit')
esc=lambda s:s.replace('</script','<\\/script')
for x in('../rain4/snail.js',P+'grass.js',P+'hopper.js',P+'turf.js',P+'wild.js',P+'hopw.js',P+'maple.js',P+'fall.js',P+'rain.js','../summer1/crowstub.js','@','../../src/cabbage.js',P+'nib.js','page.js'):html+='<script>\n'+esc(host if x=='@' else A(x)).replace('__DEF__',DEF)+'\n</script>\n'
open('index.html','w',encoding='utf8').write(html+'</body></html>\n');print(len(html)//1024,'KB')
