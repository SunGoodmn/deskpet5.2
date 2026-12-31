import re,sys
sys.path.insert(0,'/home/claude/eat3')
from cabfix import patch
C=patch(open('/home/claude/desk/src/cabbage.js').read());open('cabbage.js','w').write(C)
s=open('/home/claude/eat2/eat.js').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]);s=s.replace(a,b)
r("DEF={eat:80,bite:22,chew:1.6,rest:35","DEF={eat:140,chew:1.1,rest:40");r("zoom:1.7","zoom:2");s=s.replace("'eat2'","'eat3'")
r("['eat','啃光一棵用时',20,160","['eat','啃光一棵用时（不算挪位置）',60,300");r("['bite','缺口深浅',0,60,2,v=>v+'%'],","");r("['speed','预览倍速',1,12,1","['speed','预览倍速',1,8,1")
r("const cv=$('pl'),x=cv.getContext('2d'),PX=100;","const cv=$('pl'),x=cv.getContext('2d'),cf=$('pr'),xf=cf.getContext('2d'),PX=100;let EE=null,hold=0;")
r("cv.height=r.height*q;","cv.height=r.height*q;cf.width=cv.width;cf.height=cv.height;")
r("half:0,goal:0,pop:0,...o}","half:0,goal:0,pop:0,lay:0,...o}")
r("if(k.t>1.2&&work){p.e=min(stop,p.e+f/S.eat*(1+S.rest/100))}","""const E=EE,dist=want&&k.m?hypot(k.m[0]-want[0],k.m[1]-want[1]):99;
   // 换到茎的另一侧：先退出来，再从那一边探进去；嘴没到位就不咬
   k.sh=!!E&&E.ph=='cut'&&!!E.back!==!!k.lay;if(k.sh&&dist<7){k.lay=E.back?1:0;k.sh=0;hold=0}
   const wait=k.sh||E&&E.ph=='cut'&&E.c<.05&&dist>5&&hold<5;hold=wait?hold+f:0;
   if(k.t>1.2&&work&&!wait){const v=ph=='eat'?.35+1.3*sin(T*S.chew*PI)**2:1;p.e=min(stop,p.e+f/S.eat*(1+S.rest/100)*v)}""")
r("ph=='cut'?'咬断叶子根部':ph=='fall'?'叶子断了，叼住':'从断口往叶尖吃'","k.sh?(EE.back?'退出来，绕到茎后面去':'退出来，换到前面'):ph=='cut'?(k.lay?'头伸到茎后面，咬断叶子根部':'咬断叶子根部'):ph=='fall'?'断了，叼住往外拖':'叶子收拢，一口口拽进嘴里'")
r("k.s+=v*S.sp*.55*dt","k.s+=v*S.sp*.85*dt")
r("const t=Cabbage.drawPlant(x,{t:p.t,","const back=k.st=='eat'&&k.lay?1:0,op={t:p.t,")
r("mouth:k.st=='eat'?mo:null,bite:S.bite/100});x.restore();","mouth:k.st=='eat'&&mo?(S.where==1?{x:mo.x-2,y:mo.y-3}:{x:mo.x-d*3.5,y:mo.y}):null};let t=Cabbage.drawPlant(x,{...op,part:back});x.restore();xf.setTransform(1,0,0,1,0,0);xf.clearRect(0,0,cf.width,cf.height);if(back){xf.setTransform(z,0,0,z,0,0);xf.save();xf.beginPath();xf.rect(S.where?wallX:0,0,W,S.where==1?H:G);xf.clip();xf.translate(ax,ay);t=Cabbage.drawPlant(xf,{...op,part:2});xf.restore()}")
r("const E=t.eat;","const E=t.eat;EE=E;")
i=s.index("  if(S.where==1){const y=P0+bz*84;want");j=s.index(" const m2=ml",i)
s=s[:i]+"""  const sp=E?E.sp*d:0,bk=k.lay&&!k.sh||k.sh&&E&&E.back,far=max(0,sp);
  if(S.where==1){const y=P0+bz*84;want=k.sh?[y-34,30]:c?[y-4+(k.lay?5:0),max(11,bx*84+9)]:[y-(k.lay?20:12),24];body=want[0]-R}
  else{const b0=(S.where==2?wallX:P0)+bx*PX*.84,hz=S.where==2?bz*84:0;want=k.sh?[b0-d*PX*.66,PX*.13]:c?(k.lay?[b0+d*(sp*10+3),PX*.12+hz]:[b0+d*(far*11-8),PX*.085+hz]):[b0-d*PX*(k.lay?.46:.34),PX*.125+hz*.4];body=want[0]-d*(c&&!k.sh?46:40)*K/.6}}
"""+s[j:]
r("for(let i=0;i<40;i++)","for(let i=0;i<140;i++)")
r('window.__e={step','window.__e={fit,step')
h=open('/home/claude/eat2/page.html').read()
h=h.replace('</g></g></svg></div>','</g></g></svg><canvas id="pr"></canvas></div>',1)
assert 'id="pr"' in h
for a,t in [('CAB',C),('SN',open('/home/claude/meet2/snail.js').read()),('EAT',s)]:h=h.replace('/*%s*/'%a,t)
open('index.html','w').write(h)
