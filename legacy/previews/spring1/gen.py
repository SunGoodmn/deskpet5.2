# 拼“春天和太阳雨”动画预览：python3 previews/spring1/gen.py
import os,json;os.chdir(os.path.dirname(os.path.abspath(__file__)))
A=lambda f:open(f,encoding='utf8').read();P='../../src/parts/'
g=A('../grass1/gen.py');css=g[g.index(':root{color-scheme'):g.index('.bd,#sc{')]
SL=[('spd','长得多快','.2','3','.1',1),('fg','雨雾多浓','0','2','.05',1),('ln','太阳雨的雨线多密','0','3','.1',1),('bw','彩虹多明显','0','2','.05',1),('bd','彩虹多宽','.5','3','.1',1),('sl','水雾散得多慢','.3','3','.1',1),('sk','阳光多强','.3','1.5','.05',1)]
sl=''.join(f'<label for="r_{k}">{n}<output id="o_{k}"></output><input type="range" id="r_{k}" data-p="{k}" min="{a}" max="{b}" step="{s}" value="{v}"></label>' for k,n,a,b,s,v in SL);DEF=json.dumps({k:v for k,_,_,_,_,v in SL})
B=lambda L:'<div class="g">'+''.join(f'<button id="{i}"'+(f' aria-pressed="{p}"' if p else '')+f'>{t}</button>' for i,t,p in L)+'</div>'
t,f,n='true','false',None
bt='<h2>春天</h2>'+B([('grow','从头长一遍',n),('deal','野菜重抽一次',n),('bolt','白菜抽薹开花',n),('gust','刮一阵风',n),('bee','来只蜜蜂',n),('crow','乌鸦来拉一泡',n),('end','春天过完',n)])+'<h2>雨和太阳</h2>'+B([('sr0','太阳雨：小',n),('sr1','太阳雨：中',n),('sr2','太阳雨：大',n),('bowb','雨停，看彩虹',n),('rain0','小雨',n),('rain1','中雨',n),('rain2','大雨',n),('rstop','雨停',n),('sunb','只出太阳',n),('night','晚上',f)])+'<h2>看法</h2>'+B([('v_all','看全景',t),('v_veg','拉近看野菜',f),('v_cress','拉近看菜花',f)])+B([('play','暂停',n),('slow','慢放',f),('bd','深色桌面',t),('bl','白色窗口',f),('bp','壁纸',f)])
html='''<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8"><title>载阳：春天和太阳雨</title>
<meta name="claude:search" content="桌宠 DeskPet 春天的动画预览，可以上手玩：每次抽两到四种野菜，蕨菜从卷着的拳头慢慢松开，白菜从种子长到抽薹开黄花，还有太阳雨和一小段彩虹。">
<meta name="viewport" content="width=device-width,initial-scale=1"><style>
'''+css.replace('h2{font-size:21px;margin:40px 0 4px}','h2{font-size:18px;margin:22px 0 0}')+'''
#bx{position:relative;height:clamp(300px,50vh,480px);background:#262a2e;overflow:hidden}body[data-bg=l] #bx{background:#fff;box-shadow:inset 0 -1px var(--ln)}body[data-bg=p] #bx{background:linear-gradient(#7FA6B8,#C9B79C 62%,#8C8A6B)}#bx>*{position:absolute;inset:0;width:100%;height:100%}#c2,#bx svg{pointer-events:none}#cv{touch-action:manipulation}
.g{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}button{font:inherit;font-size:15px;min-height:44px;padding:0 15px;border:1px solid var(--ln);border-radius:10px;background:none;color:inherit;cursor:pointer}button[aria-pressed=true]{background:#3f7a35;border-color:#3f7a35;color:#fff}button:focus-visible,input:focus-visible{outline:3px solid #8cbb48;outline-offset:2px}
#say{margin:0 0 4px;min-height:1.6em;color:var(--ink)}#sl{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr));gap:12px 26px;margin-top:10px}label{font-size:15px;display:block}output{float:right;color:var(--mu);font-variant-numeric:tabular-nums}input[type=range]{width:100%;height:30px;accent-color:#3f7a35;display:block}
</style></head><body data-bg="d"><div id="bx"><canvas id="cv" role="img" aria-label="春天的空地，有几棵野菜和一棵白菜"></canvas><svg id="s1" aria-hidden="true"><g id="un"></g><g id="sa"></g><g id="a1"></g><g id="hh"></g><g id="ov"></g><g id="hp"></g></svg><canvas id="c2" aria-hidden="true"></canvas><svg id="s2" aria-hidden="true"><defs id="bdf"></defs>'''+A(P+'sundefs.svg').strip()+'''<g id="be"></g></svg></div>
<main><h1>春天和太阳雨</h1><p id="say"></p><p>打开就从头长一遍。时间快进了十倍。</p>
'''+bt+'<h2>可以调的数</h2><div id="sl">'+sl+'</div><div class="g"><button id="copy">复制这组数</button><button id="reset">恢复默认</button></div></main>\n'
G=A('../crow12/gen.py');ns={'__file__':os.path.abspath('../crow12/gen.py')};exec(G[:G.index('SL=[')],ns);os.chdir(os.path.dirname(os.path.abspath(__file__)));host=ns['host'].replace('let selfGo=1;',A(P+'crhop.js')+'let selfGo=1;').replace('A:WinAct,doit','A:WinAct,Hop:CrHop,doit');fw=A(P+'frogw.js');i=fw.index('const Fg=(()=>{');fw=fw[i:fw.index('\n})();',i)+6] if '\n})();' in fw[i:] else fw[i:fw.index('\nconst FVg',i)]
esc=lambda s:s.replace('</script','<\\/script')
for x in('../rain4/snail.js',P+'bee.js',P+'grass.js',P+'hopper.js',P+'turf.js',P+'wild.js',P+'hopw.js',P+'rain.js',P+'sunrain.js','../summer1/crowstub.js','@','../../src/cabbage.js',P+'frog.js','../frog8/stage.js','#','page.js'):html+='<script>\n'+esc(host if x=='@' else fw if x=='#' else A(x)).replace('__DEF__',DEF)+'\n</script>\n'
open('index.html','w',encoding='utf8').write(html+'</body></html>\n');print(len(html)//1024,'KB')
