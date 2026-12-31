import os,json;os.chdir(os.path.dirname(os.path.abspath(__file__)))
A=lambda f:open(f).read();P='../../src/parts/'
G=A('../crow12/gen.py');ns={'__file__':os.path.abspath('../crow12/gen.py')}
exec(G[:G.index('SL=[')],ns);os.chdir(os.path.dirname(os.path.abspath(__file__)));css=ns['css'];host=ns['host']
page=G[G.index("page='''")+8:G.index("\n'''\nesc=")].replace('\\\\','\\')
cut=lambda a,b:page[page.index(a):page.index(b,page.index(a))]
SL=[('霜和冰溜子',[('frost','霜多厚','.4','1.6','.05',1),('len','冰溜子多长','.4','2','.05',1),('num','冰溜子多少','.3','2','.05',1),('snow','菜上积雪多厚','.4','2','.05',1),('back','抖落后多久长回来','2','15','1',5)]),
('蜂胶壳',[('puff','多鼓','.5','2','.05',1),('rough','边缘多毛糙','0','2','.05',1),('tone','颜色深浅','.6','1.6','.05',1),('bees','几只蜂在糊','2','9','1',5)])]
sl=''.join(f'<h2>{t}</h2><div class="s">'+''.join(f'<label for="r_{k}">{n}<output id="o_{k}"></output><input type="range" id="r_{k}" data-p="{k}" min="{a}" max="{b}" step="{s}" value="{v}"></label>' for k,n,a,b,s,v in L)+'</div>' for t,L in SL)
DEF=json.dumps({k:v for _,L in SL for k,_,_,_,_,v in L})
B=lambda L:'<div class="g">'+''.join(f'<button id="{i}"'+(f' aria-pressed="{p}"' if p is not None else '')+f'>{t}</button>' for i,t,p in L)+'</div>'
t,f,n='true','false',None
bt='<h2>过渡</h2>'+B([('all','从入冬看到开春',n),('in','结霜',n),('leaf','落叶',n),('snow1','第一场雪',n),('out','开春',n)])+'<h2>菜和冰溜子</h2>'+B([('full','直接挂满霜和冰',n),('shake','抖一下',n),('hcrow','砸乌鸦',n),('hman','砸雪人',n),('hshell','砸壳',n)])+'<h2>蜂巢</h2>'+B([('seal','从头糊壳',n),('done','全封好',n),('half','只封一半',n),('small','不到一半大',n),('tap','点一下巢',n),('knock','敲掉一根冰溜子',n),('warm','附近冒温泉',n),('gnaw','啃开壳',n)])+'<h2>看法</h2>'+B([('v0','看全景',t),('v1','拉近看菜',f),('v2','拉近看蜂巢',f),('v3','看墙上的菜',f)])+B([('play','暂停',n),('slow','慢放',f),('fast','时间快 10 倍',t),('bg0','深色桌面',t),('bg1','白色窗口',f),('bg2','壁纸',f)])
js=A('page.js').replace('/*FEET*/',cut("const feet=c=>","const at=e=>")).replace('__DEF__',DEF)
html='''<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8"><title>肃霜：菜和蜂巢</title>
<meta name="claude:search" content="桌宠 DeskPet 冬天的菜和蜂巢，可以上手玩的预览：结霜、冻枯、落叶、挂冰溜子，蜜蜂往巢上糊蜂胶壳，第一场雪停工，开春雪一块块化开，蜜蜂啃开壳飞出来。">
<meta name="viewport" content="width=device-width,initial-scale=1"><style>'''+css+'''
#bx{height:clamp(320px,56vh,540px)}#bx>*{position:absolute;inset:0;width:100%;height:100%}#cv{touch-action:none;user-select:none;-webkit-user-select:none}#sv,#c2,#s0{pointer-events:none}body[data-bg=l] #bx{background:#fff}body[data-bg=p] #bx{background:linear-gradient(#7FA6B8,#C9B79C 62%,#8C8A6B)}
#say,#st{font-variant-numeric:tabular-nums}#st{margin:0 0 10px}.hint{margin:0 0 12px;max-width:44em}
</style></head><body data-bg="d"><div id="bx"><canvas id="cv" role="img" aria-label="冬天的枯菜和顶边的蜂巢"></canvas><svg id="s0" aria-hidden="true"><g id="un"></g></svg><svg id="sv" aria-hidden="true"><defs id="bd"></defs><g id="sn"></g><g id="be"></g><g id="a1"></g><g id="ov"></g></svg><canvas id="c2" aria-hidden="true"></canvas></div>
<main><h1>菜和蜂巢</h1><p id="say"></p><p id="st"></p><p class="hint">点一下菜，霜、雪和冰溜子就抖落。点一下蜂巢的冰溜子，它就掉下来；点在壳上，壳颤一下，震下来两三根。</p>
'''+bt+'<div id="sl">__SL__</div><div class="g" style="margin-top:18px"><button id="copy">复制这组数</button><button id="reset">恢复默认</button></div></main>\n'+''.join(f'<script>__{k}__</script>' for k in('SN','CORE','SNOW','MAN','ICEJ','WIN','HOST','CAB','BEE','FROST','TC','HIVE','PAGE'))+'</body></html>\n'
esc=lambda s:s.replace('</script','<\\/script')
for k,v in(('SL',sl),('SN',A('../rain4/snail.js')),('CORE',A(P+'made/snowcore.js')),('SNOW',A(P+'snow.js')),('MAN',A(P+'man.js')),('ICEJ',A(P+'ice.js')),('WIN',A(P+'win.js')),('HOST',host),('CAB',A('../../src/cabbage.js')),('BEE',A(P+'bee.js')),('FROST',A(P+'frost.js')),('TC',A(P+'tacai.js')),('HIVE',A(P+'hivew.js')),('PAGE',js)):html=html.replace(f'__{k}__',v if k=='SL' else esc(v))
open('index.html','w').write(html);print(len(html)//1024,'KB')
