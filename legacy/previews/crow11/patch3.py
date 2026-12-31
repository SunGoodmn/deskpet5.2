# 接在 crow10/patch2.py 后面：点乌鸦救青蛙、左键长按拾羽毛
import sys;sys.path.insert(0,'../crow10')
import patch2
def apply(D):
    patch2.apply(D)
    def R(s,a,b,c=1):
        assert s.count(a)==c,(s.count(a),a[:90]);return s.replace(a,b)
    p=D+'/parts/acts.js';s=open(p).read()
    # 救：乌鸦张嘴一叫，青蛙从嘴尖掉下去；乌鸦低头看一眼，接着溜达
    s=R(s,"FG,frogPlan(kind,X){","""FG,save(){if(FG.st!=1)return null;const at=[...FG.a];FG.st=0;let c0={...cur};job=null;seq=[()=>J(1.15,(u,t,s)=>{msg=t<.6?'“嘎！”一张嘴，青蛙掉了':'低头找了找';const U2={P:-6,x:33,y:-114,R:-12},LK={P:8,x:47,y:-97,R:24};body(s,t<.14?lerp(c0,U2,ease(t/.14)):t<.6?U2:lerp(U2,LK,ease((t-.6)/.3)));s.k=t<.09?mix(.2,.62,ease(t/.09)):t<.42?.62:mix(.62,0,ease((t-.42)/.14));s.pf=.5*ease(t*6)*ease((.7-t)*4);s.ex=.5;s.ey=t>.6?.7:0;if(t>.85)s.ro=14*sin((t-.85)*14)}),()=>calm(.5,'算了，接着溜达'),()=>{C.act='';return null}];return at},frogPlan(kind,X){""")
    # 羽毛：st=9 拿在手里；松手从手的位置重新飘，只落底边
    s=R(s," if(f.st==5){f.l+=d/Q.lie;continue}",""" if(f.st==9){const k=1-Math.exp(-d*22),x0=f.hx,y0=f.hy;f.hx+=(f.mx-f.hx)*k;f.hy+=(Math.min(f.my,GY-4)-f.hy)*k;const vx=(f.hx-x0)/d,vy=(f.hy-y0)/d;
  // 捏着羽根，羽片被风往后带，停下来慢慢垂下去
  const w=[-vx*.0022,1-Math.max(-.7,Math.min(1.6,vy*.0016))],ta=Math.atan2(w[1],w[0])+.09*sin(f.t*2.1);f.av+=(angD(ta,f.a)*52-f.av*6.2)*d;f.a+=f.av*d;f.b+=(Math.max(-.2,Math.min(.2,-f.av*.022))-f.dir*b0*.6-f.b)*Math.min(1,d*9);f.r+=((f.r>=0?1:-1)*(.8+.15*sin(f.t*1.7))-f.r)*Math.min(1,d*6);f.x=f.hx+cos(f.a)*L*CG;f.y=f.hy+sin(f.a)*L*CG;f.vh=vx;continue}
 if(f.st==5){f.l+=d/Q.lie;continue}""")
    s=R(s,"return{FS,slot,get FE(){return FE},","""// 命中最低一档：乌鸦嘴里的、正在啄的拿不到；拿走乌鸦正走过去要玩的那根，它看一眼就算了
const hitF=(x,y)=>{let b=null,m=11;for(const f of FE){if(f.sc!==F||f.st==9)continue;const L=LEN(f.k),c=cos(f.a),z=sin(f.a),u=Math.max(-CG*L,Math.min((1-CG)*L,(x-f.x)*c+(y-f.y)*z)),e=Math.hypot(x-f.x-c*u,y-f.y-z*u);if(e<m){m=e;b=f}}return b},
grabF=(f,x,y)=>{if(!f||f.st==9)return false;const L=LEN(f.k);let lost=0;if(CUR===f){CUR=null;lost=1}Object.assign(f,{st:9,t:0,l:0,mx:x,my:y,hx:f.x-cos(f.a)*L*CG,hy:f.y-sin(f.a)*L*CG,av:0,rk:0,vh:0});if(lost){job=null;cur={...UP};seq=[glance2,()=>{C.act='';return null}]}return true},
freeF=f=>{if(!f||f.st!=9)return;Object.assign(f,{st:0,t:0,h:0,x0:f.x,yb:f.y,a0:f.a,vx:Math.max(-160,Math.min(160,(f.vh||0)*.25)),wash:0,ph:rnd(-.3,.3),up:0,sp:0,psi:0,dir:cos(f.a)>=0?1:-1,H:(f.k=='w'?Q.up:Q.up*.68)*rnd(.85,1.15),b:0,r:1,xs:0,q:0})};
return{shed,hitF,grabF,freeF,FS,slot,get FE(){return FE},""")
    open(p,'w').write(s)
