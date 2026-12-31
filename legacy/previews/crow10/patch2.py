# 乌鸦吃青蛙：接在 crow9/patch.py 之后。Worm.frogPlan(kind,x) kind: gulp 一口闷 / hold 叼着看看再吃 / miss 扑空
import sys;sys.path.insert(0,'../crow9')
import patch
def apply(D):
    patch.apply(D)
    rd=lambda f:open(f).read()
    def R(s,a,b,c=1):
        assert s.count(a)==c,(s.count(a),a[:90]);return s.replace(a,b)
    p=D+'/parts/acts.js';s=rd(p)
    s=R(s,"const eat=()=>{const j=throwJ();",r'''// ---- 青蛙 ---- FG：st 0 没事、1 夹在嘴尖、2 往里咽、3 没了；v 往里走了多少；a 嘴尖、b 嘴根（这块屏幕里的坐标）；open 张嘴；cr 挣扎多厉害
const FG={st:0,v:0,a:[0,0],b:[0,0],cr:0,sw:0};
const FUP={P:-15,x:18,y:-117,R:-50},FOP={P:-9,x:27,y:-117,R:-42};
const bite=kind=>{let c0=null;const T1=.42,T2=.5,T3=.58,A0=reach(70,H-34),up=lerp(UP,A0,.55);return J(kind=='miss'?1.7:1.02,(u,b,s)=>{s.ex=.5;s.ey=.6;
 if(b<T1){msg='盯住青蛙';body(s,lerp(UP,up,ease(b/(T1-.04))));s.bw=1.5;return}
 if(b<T2){const v=(b-T1)/(T2-T1);msg='一啄';body(s,lerp(up,kind=='miss'?reach(72,H-4):A0,v*v));s.k=.5*sin(PI*Math.min(1,v*.9+.1));return}
 if(kind=='miss'){const z=b-T2;c0=c0||{...cur};msg=z<.35?'啄了个空':'咦，跑了';if(z<.12)s.hit=[z/.12,70];s.k=z<.08?.2*(1-z/.08):0;body(s,z<.16?c0:lerp(c0,z<.8?{P:6,x:46,y:-100,R:14}:UP,ease((z<.8?z-.16:z-.8)/.3)));s.ro=z>.3&&z<.8?20*sin(PI*(z-.3)/.5):0;return}
 if(!FG.st){FG.st=1;FG.v=0;FG.cr=0}
 if(b<T3){body(s,A0);s.k=.2;return}const z=b-T3;c0=c0||{...cur};msg='叼住了';s.k=.2;FG.cr=ease(z/.3);body(s,lerp(c0,HOLD,ease(z/.3)));s.tail+=6*sin(PI*cl(z/.3))})};
// 叼着：青蛙四条腿轮流蹬，乌鸦左右看看
const lookR=()=>{const D=3.4;return J(D,(u,t,s)=>{const K=[[0,0],[.08,0],[.17,-1],[.36,-1],[.47,1],[.68,1],[.8,0],[1,0]];let y=0;for(let i=1;i<K.length;i++)if(u<=K[i][0]){y=mix(K[i-1][1],K[i][1],ease((u-K[i-1][0])/(K[i][0]-K[i-1][0])));break}msg=u<.12?'叼着，它还在蹬腿':u<.8?'四处看看，有没有人抢':'没人，吃了';body(s,lerp(HOLD,{P:-1,x:38,y:-109,R:2},ease(u*7)*ease((1-u)*7)));s.ps=(y>0?46:74)*y;s.ex=.6;s.ey=.1;s.k=.2;FG.cr=1;s.hc[1]+=.9*sin(t*15);s.R+=1.6*sin(t*15+1);if(u>.24&&u<.27||u>.55&&u<.58)s.bl=1})};
// 往后一仰，松口，张大嘴，整只滑进去，脖子鼓两下
const down=()=>{let c0=null;return J(2.05,(u,z,s)=>{c0=c0||{...cur};const DN={P:2,x:42,y:-102,R:8};msg=z<.32?'往后一仰':z<.62?'一口闷':z<1.5?'有点大，脖子鼓了两下':'咽下去了';
 const A=z<.12?lerp(c0,DN,ease(z/.12)):z<.32?lerp(DN,FUP,ease((z-.12)/.2)):z<.5?lerp(FUP,FOP,ease((z-.32)/.18)):z<1.5?FOP:lerp(FOP,UP,ease((z-1.5)/.4));body(s,A);
 s.k=z<.24?.2:z<.3?mix(.2,.72,ease((z-.24)/.06)):z<.56?.72:z<.64?mix(.72,0,ease((z-.56)/.08)):0;FG.cr=z<.24?1-ease(z/.2):0;if(z>=.24&&FG.st==1)FG.st=2;if(FG.st==2){FG.v=ease((z-.24)/.32);if(z>.6)FG.st=3}
 const y=Math.max(sin(PI*cl((z-.68)/.34)),.8*sin(PI*cl((z-1.08)/.34)));s.hc[1]+=4*y;s.gl=H-3*y;s.pf=.65*y;s.bl=Math.max(s.bl,.9*y);s.tail+=8*sin(PI*cl((z-.1)/.35));s.ex=.3;s.ey=-.2})};
const eat=()=>{const j=throwJ();''')
    s=R(s,"nip(dd){SC=me.sc;","""FG,frogPlan(kind,X){SC=me.sc;FG.st=0;FG.v=0;const sd=me.x<X()?1:-1,tx=abs(L2W({p:[0,GY],sx:1,gl:H},[70,0])[0]),at=()=>inW(X()-sd*tx);cnt('青蛙');return[()=>sd!==face?flip(sd):null,()=>abs(at()-me.x)>30?walk(inW(at()-sd*22)):null,()=>abs(at()-me.x)>2?walk(at()):null,()=>sd!==face?flip(sd):null,()=>{cur={...UP};return bite(kind)},...(kind=='miss'?[]:[...(kind=='hold'?[lookR]:[]),down]),()=>{log(kind=='miss'?'乌鸦扑空了，青蛙跑了':'乌鸦把青蛙吃了');return calm(.6,'接着溜达')}]},
nip(dd){SC=me.sc;""")
    s=R(s,"step(d,s){if(s)WM.bk=d2=>beakAt(s,d2);","step(d,s){if(s){WM.bk=d2=>beakAt(s,d2);if(FG.st){FG.a=beakAt(s,2);FG.b=beakAt(s,BKL*.86)}}")
    open(p,'w').write(s)
    p=D+'/world.js';s=rd(p)
    s=R(s,"if(f=='worm'){g();","if(f=='frog'){g();return act('frog',Worm.frogPlan(C.fk,C.fx))}\n  if(f=='worm'){g();")
    s=R(s,"Cr.reset();Nt.reset();","Cr.reset();Worm.FG.st=0;Nt.reset();")
    open(p,'w').write(s)
    p=D+'/tail.js';s=rd(p);s=R(s,"Bath,Preen,Fe,Bask,","Bath,Preen,Fe,Bask,Worm,");open(p,'w').write(s)
