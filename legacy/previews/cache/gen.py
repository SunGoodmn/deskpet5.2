import re,os
src=open('/home/claude/sun/gen.py').read()
exec(src[:src.index("main=open('sun.js')")]);os.chdir('/home/claude/cache')
w=open('/home/claude/worm/worm.js').read();m=open('cache.js').read()
mid=w[w.index("try{const o=JSON"):w.index("// ───── 蚯蚓：身上的位置")].replace("'worm2'","'cache1'").replace("PIN.w.p=PIN.t.p=1;","")
rest=w[w.index("let lastJ=null,bl0=null,blT=0;"):]
def rp(s,a,b):
    assert s.count(a)==1,(s.count(a),a);return s.replace(a,b)
rest=rp(rest,"snap=s;WM.bk=d2=>beakAt(s,d2);wormStep(d)}","snap=s;seedPos(s);world(d)}")
rest=re.sub(r"!/甩\|[^/]*/\.test\(msg\)","!/甩/.test(msg)",rest)
rest=rp(rest,"q('wo').innerHTML=wormDraw()+bitsDraw();","{const r=draw2();q('wo').innerHTML=r[0];q('wf').innerHTML=r[1];plant()}")
rest=rp(rest,"乌鸦拽蚯蚓参数 ","藏种子参数 ");rest=rp(rest,"get:()=>({snap,msg,W:WM,RP,ww,GY,me})","open:()=>openM(),get:()=>({snap,msg,Sd,Hl,Sp,ww,GY,me})")
rest=rp(rest,"me.y=GY}","me.y=GY;const c=q('cv'),d=Math.min(2,devicePixelRatio||1);c.width=r.width*d;c.height=r.height*d}")
rest=rp(rest,"q('slow').onclick","q('sv').addEventListener('pointerdown',e=>{const r=q('sv').getBoundingClientRect(),x=(e.clientX-r.left)*ww/r.width,y=(e.clientY-r.top)*hh/r.height;if(Math.abs(x-Hl.x)<20&&y>GY-20&&(only=='poke'||only=='flat'))openM()});q('slow').onclick")
m=m.replace('/*MID*/',mid).replace('/*REST*/',rest).replace('/*POSE*/',pose).replace('/*WALK*/',walk).replace('/*MOVE*/',move).replace('/*BLEND*/',tail)
h=open('/home/claude/worm/index.html').read();css=h[h.index('<style>'):h.index('</style>')+8]
cab=open('/home/claude/mix/cabbage.js').read()
page='''<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>乌鸦藏种子</title>
<meta name="claude:search" content="桌面宠物的动作预览：卡通乌鸦叼起种子，左右看看，啄个坑埋进去，扒土盖好拍实，后来忘了，长出一棵小菜。">
'''+css+'''</head><body><main><h1>乌鸦藏种子</h1><p>深色那条线是屏幕底边。</p>
<div id="st" style="height:clamp(280px,42vh,400px);border-radius:0" role="img" aria-label="乌鸦藏种子"><canvas id="cv"></canvas><svg id="sv"><g id="wo"></g><g id="a1"></g><g id="wf"></g><path id="fl" fill="var(--gd)"/></svg></div>
<p id="t1"></p>
<div class="row"><button data-m="">按几率随机</button><button data-m="forget">藏完忘了，长出菜</button><button data-m="keep">还记得，回来吃</button><button data-m="poke">点开土包</button><button data-m="flat">第三次被挖开</button><button id="slow">慢放</button><button id="play">暂停</button></div>
<div class="g" id="sl"></div><div class="row"><button id="cb">复制参数</button></div></main>
<script>'''+crow+'''</script><script>'''+cab+'''</script><script>
'''+f+'\n'+m+'''
</script></body></html>'''
open('index.html','w').write(page)
