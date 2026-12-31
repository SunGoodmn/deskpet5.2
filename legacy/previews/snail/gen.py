import re
exec(open('/home/claude/mix/gen.py').read().split("open('cabbage.js','w')")[0])
def cut(s,a,b): i=s.index(a);return s[i:s.index(b,i)]
s=open('/home/claude/mix/mix.js').read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]);s=s.replace(a,b)
i=s.index("const DEF=");j=s.index("try{const o=JSON");s=s[:i]+r'''const DEF={sz:.55,hideT:.45,stay:6,slowV:45,sweat:100,eatT:42,beam:100,bh:4.6,dust:100,shade:600,glint:100,gsp:100,thk:9,ff:3,speed:1,zoom:2.4,gulp:100,drops:100,mv:1e9},Q={...DEF};
const pc=v=>v+'%',SD=[['hideT','缩壳用多久',.2,1.6,.05,v=>v.toFixed(2)+' 秒'],['stay','在壳里躲多久（预览用）',2,30,1,v=>v+' 秒'],['slowV','晒着爬的速度',15,90,5,v=>'平时的 '+v+'%'],['sweat','汗珠多少',0,300,10,v=>v?v+'%':'不要'],['eatT','啃完一棵要多久（预览用）',15,120,1,v=>v+' 秒'],['speed','播放速度',.2,3,.1,v=>'× '+v.toFixed(1)],['zoom','画面放大',1,4,.1,v=>v.toFixed(1)+' 倍']];
'''.replace("r'''","")+s[j:]
s=s.replace("'mix2'","'snl2'");r("scene='leaf'","scene='hide'")
i=s.index("// ───── 一场一场");j=s.index("function fit()",i)
s=s[:i]+open('sn.js').read()+'''
function play(){P=[];FLW=[];T=0;end=0;sweat=[];EG=null;Object.assign(Lt,{g:0,on:0,wall:0,w:4,u:0,x:0,x0:0,x1:0});Object.assign(Pd,{g:0,st:0,rp:[],fast:1});Object.assign(S,{e:1,ph:0,mv:0,sq:0,sv:0,sn:0,sw:0,lx:0,ly:0,sh:0,L:0,v:1,lift:0,m:null,ml:null,chew:0});ACT=SC[scene](ww/2,Math.min(ww-20,420))}
function tick(d){d*=Q.speed;while(d>0){const e=Math.min(.02,d);d-=e;T+=e;sunStep(e);poolStep(e);if(Lt.on)Lt.u+=e/60;Lt.x=mix(Lt.x0,Lt.x1,Math.min(1,Lt.u));for(const p of P){p.L+=(LIT(p.x)-p.L)*Math.min(1,e*3)}snailTick(e);if(end&&T>end){play();return}}}
'''+s[j:]
r("sun=[p.L","sun=[p.L") if 0 else None
r("open:p.open,wall:p.wall","open:p.open,e:p.e||0,side:p.side||1,wall:p.wall");r("if(p.L>.01&&Q.shade)","if(p.mouth&&EG===p){o.mouth=p.mouth;o.bite=.22}if(p.L>.01&&Q.shade)")
r("Cabbage.drawPlant(x,plantOpt(p));x.restore()}x.restore()}","p.tips=Cabbage.drawPlant(x,plantOpt(p));x.restore()}x.restore()}")
r("x.rect(WX,0,ww-2*WX,GY)","x.rect(0,0,ww,GY)")
r("M0 0H${WX}V${GY}H${ww-WX}V0H${ww}V${hh}H0Z","M0 ${GY}H${ww}V${hh}H0Z")
r("p=P.find(p=>!p.wall&&inP(p.x))","p=inP(S.x)||inP(S.x+40*K()*S.fl)||inP(S.x-40*K()*S.fl)?{x:S.x}:null")
r("q('front').innerHTML=poolFront()","q('snl').innerHTML=snailDraw();q('front').innerHTML=poolFront()")
r("菜水坑阳光参数 ","蜗牛参数 ");r("get:()=>({msg,","get:()=>({msg,S,")
sun=cut(S,"const BM=","q('sd').innerHTML");paper=cut(S,"function paper(){","sync();const c1")
pl=cut(B,"const HT=()=>","function newPool")+cut(B,"const rim=u=>","function poolStep")+cut(B,"function poolBack(){","function poolFront")
m=s.replace('/*SUN*/',sun).replace('/*POOL*/',pl).replace('/*PAPER*/',paper)
h=open('/home/claude/mix/index.html').read();css=h[h.index('<style>'):h.index('</style>')+8]
page='''<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>蜗牛遇到阳光和水</title>
<meta name="claude:search" content="桌面宠物的互动预览：蜗牛被阳光晒到会缩回壳里或慢慢爬过去，碰到水坑会掉头，啃完菜还晒着就躲进壳里。">
'''+css+'''</head><body><main><h1>蜗牛遇到阳光和水</h1><p>深色那条线是屏幕底边。</p>
<div id="st" role="img" aria-label="蜗牛遇到阳光和水"><svg id="s1"><g id="sd"></g><g id="bgd"></g><g id="back"></g></svg><canvas id="cv"></canvas><svg id="s2"><g id="snl"></g><g id="front"></g><path id="fl" fill="var(--gd)"/></svg></div>
<p id="t1"></p>
<div class="row"><button data-m="hide">晒到：缩壳</button><button data-m="slow">晒到：慢慢爬过去</button><button data-m="eat">啃菜时来了阳光</button><button data-m="turn">遇水掉头</button><button data-m="under">脚下冒水</button><button id="slow">慢放</button><button id="play">暂停</button></div>
<div class="row"><span>背景</span><button data-b="page">网页</button><button data-b="white">纯白</button><button data-b="dark">深色</button><button data-b="wall">壁纸</button></div>
<div class="g" id="sl"></div><div class="row"><button id="cb">复制参数</button></div></main>
<script>'''+C+'''</script><script>'''+open('/home/claude/meet2/snail.js').read()+'''</script><script>{
'''+m+'''
}</script></body></html>'''
open('index.html','w').write(page)
