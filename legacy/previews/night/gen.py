src=open('/home/claude/snail/gen.py').read()
src=src.replace("open('sn.js')","open('/home/claude/snail/sn.js')")
a,b=src.split("sun=cut(S,\"const BM=\"",1)
exec(a)
i=s.index("const DEF=");j=s.index("try{const o=JSON");s=s[:i]+'''const DEF={sz:.55,life:13,sl:13,gl:100,fold:45,slowV:45,sweat:0,hideT:.45,stay:6,eatT:42,beam:100,bh:4.6,dust:100,shade:600,glint:100,gsp:100,thk:9,ff:3,speed:1,zoom:2.4,gulp:100,drops:100,mv:1e9},Q={...DEF};
const pc=v=>v+'%',SD=[['life','黏液多久干掉',6,60,1,v=>v+' 秒'],['sl','黏液多明显',5,130,5,pc],['gl','晒到时多闪',0,250,10,pc],['fold','菜叶晚上收到多小',20,100,5,v=>v>=100?'不收':'白天的 '+v+'%'],['speed','播放速度',.2,3,.1,v=>'× '+v.toFixed(1)],['zoom','画面放大',1,4,.1,v=>v.toFixed(1)+' 倍']];
'''+s[j:]
s=s.replace("'snl2'","'ngt2'");r("scene='hide'","scene='trail'")
r("function play(){",open('sc.js').read()+"\nfunction play(){TR=[];lastD=null;S.dot=0;Lt.T=60;hrs=20;")
r("ACT=SC[scene]","ACT=NS[scene]");r("Lt.u+=e/60","Lt.u+=e/Lt.T");r("snailTick(e);","snailTick(e);trailStep(e);for(const p of P)p.open=mix(1,Q.fold/100,foldK(hrs));")
r("q('snl').innerHTML=snailDraw()","q('snl').innerHTML=trailDraw()+(S.x>-150?snailDraw():'')")
r("q('back').innerHTML=","q('back').innerHTML=(scene=='leaf'?`<rect width=\"${ww}\" height=\"${hh}\" fill=\"#0A1222\" opacity=\"${(.62*foldK(hrs)).toFixed(2)}\"/>`:'')+")
r("if(q('t1').textContent!==msg)q('t1').textContent=msg","const mm=scene=='leaf'?`${Math.floor(hrs)%24}:${String(Math.floor(hrs*6)%6*10).padStart(2,'0')}　${msg}`:msg;if(q('t1').textContent!==mm)q('t1').textContent=mm")
r("蜗牛参数 ","黏液菜叶参数 ")
exec("sun=cut(S,\"const BM=\""+b.split("page='''")[0])
page='''<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>蜗牛黏液和菜叶收拢</title>
<meta name="claude:search" content="桌面宠物的细节预览：蜗牛爬过留下一条会干掉的黏液，晒到太阳会闪，菜叶天黑收拢、天亮打开。">
'''+css+'''</head><body><main><h1>蜗牛黏液和菜叶收拢</h1><p>深色那条线是屏幕底边。</p>
<div id="st" role="img" aria-label="蜗牛黏液和菜叶收拢"><svg id="s1"><g id="sd"></g><g id="bgd"></g><g id="back"></g></svg><canvas id="cv"></canvas><svg id="s2"><g id="snl"></g><g id="front"></g><path id="fl" fill="var(--gd)"/></svg></div>
<p id="t1"></p>
<div class="row"><button data-m="trail">爬过留黏液</button><button data-m="dots">晒热的地上变圆点</button><button data-m="shine">黏液晒到反光</button><button data-m="leaf">菜叶晚上收拢</button><button id="slow">慢放</button><button id="play">暂停</button></div>
<div class="row"><span>背景</span><button data-b="page">网页</button><button data-b="white">纯白</button><button data-b="dark">深色</button><button data-b="wall">壁纸</button></div>
<div class="g" id="sl"></div><div class="row"><button id="cb">复制参数</button></div></main>
<script>'''+C+'''</script><script>'''+open('/home/claude/meet2/snail.js').read()+'''</script><script>{
'''+m+'''
}</script></body></html>'''
open('index.html','w').write(page)
