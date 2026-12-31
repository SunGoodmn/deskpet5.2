// 预览用的小舞台：乌鸦的画法、飞、走、洗澡全是程序里的原件，这里只补上它们要的几个全局变量
const Crow=(()=>{const window=globalThis;
/*CROW*/
;let msg='',seq=[],snap=null,ww=900,clk=0;var wm='溜达';
/*FLY*/
const Q={neck:64,joy:100};
/*BODY*/
/*WRAP*/
const inW=x=>Math.max(24,Math.min(ww-24,x)),goSide=(x,f,txt)=>[()=>{const d=x>=me.x?1:-1;return Math.abs(x-me.x)>6&&d!==face?flip(d):null},()=>{const D=Math.abs(x-me.x);wm=txt||'溜达';return D<4?null:D<260?walk(x):wrapF(fly(x,GY),txt||'飞过去')},()=>face!==f?flip(f):null];
let resting=false,cawT=0;const E={sun:1,veg:1},log=()=>{},cnt=()=>{},C={},F=0,use=()=>{},OX=0,OY=0,g2=(x,y,h)=>h;me.sc=0;let hh=0;
// 洗澡、喝水认的是 4.2 的水坑，这里换成温泉的水
let lift=0,pool=null;const Pd={sc:0,rp:[],get x(){return pool?pool.x:0},get w(){return pool?pool.rx/25:4},get g(){return pool?pool.g:0},get st(){return pool&&Ice.list.includes(pool)?2:0},set busy(v){if(pool)pool.busy=v},get busy(){return pool?pool.busy:0}};
const Nt={Lt:{},Pd,HT:()=>pool?Ice.HT(pool):0,RX:()=>pool?Ice.RX(pool):0,RY:()=>Nt.HT()*.55,WY:()=>GY-Nt.HT()*.52,inP:x=>Ice.wet(x),ripple:(x,r,a)=>Ice.ripple(x,r,a)};
/*BATH*/
/*ZZ*/
/*BASK*/
/*ICE*/
/*WINCR*/
let bl0=null,lastJ=null,blT=0,wait=0,away=0,ft=[1,1];
const warm=()=>Ice.list.find(p=>p.op>.98&&p.g>.95&&(p.st=='mist'||p.st=='lift'));
const idle=t=>J(t,(u,t1,s)=>{msg='站着看看';body(s,UP);const k=sin(u*PI*2);s.ps=(k>0?-40:55)*Math.abs(k);s.ey=.3});
const come=()=>{const c=Snow.view||[0,ww];face=Math.random()<.5?-1:1;me.x=face>0?-70:ww+70;me.y=GY-190;me.out=0;let x=mix(c[0],c[1],rnd(.35,.65));const sp=Win.sprout;const ob=Win.shells().map(b=>b.x);if(sp)ob.push(sp.x);for(let i=0;i<14&&ob.some(o=>Math.abs(o-x)<62);i++)x=mix(c[0],c[1],rnd(.1,.9));return wrapF(fly(inW(x),GY,'in'),'飞过来')};
const PL={dig:WinAct.planDig,snow:WinAct.planBath,sleep:()=>{const L=WinAct.planSleep();return[()=>{WinAct.sleepy=1;return null},...L]},wall:WinAct.planWall,man:WinAct.planMan,shell:WinAct.planShell,poop:()=>WinAct.planPoop(),icepoop:()=>{const p=IceAct.onIce();return WinAct.planPoop(p?p.x:null)},slip:()=>IceAct.planSlip(),glide:()=>IceAct.planGlide(),peck:()=>IceAct.planPeck(),drink:()=>{pool=warm();return pool?Bath.drink():[]},bath:()=>{pool=warm();return pool?Bath.plan():[]},out:()=>[()=>{const d=me.x>ww/2?1:-1;return d!==face?flip(d):null},()=>wrapF(fly(face>0?ww+110:-110,GY-240,'out'),'飞走了')]};
const inAir=()=>job&&job.pl;
const down=()=>{const hi=WinAct.on,x=inW(hi=='wall'?(me.x>ww/2?ww-100:100):me.x+face*70);WinAct.stop();if(hi=='wall')face=me.x>ww/2?-1:1;return wrapF(fly(x,GY,'stand'),'飞下来')};
function doit(k){if(job&&!inAir()&&snap){if(!WinAct.on)me.x=inW(snap.p[0]);job=null}if(pool)pool.busy=0;setWing(1);if(!WinAct.on&&!inAir()&&!me.out){WinAct.stop();me.y=GY}const f=()=>{if(WinAct.on){seq=[down,f];return null}WinAct.stop();me.y=GY;const L=PL[k]();seq=L&&L.length?L:[];return null};seq=me.out&&!inAir()?[come,f]:[()=>me.out?come():null,f]}
let selfGo=1;PL.stand=()=>goSide(inW(PL.at||ww/2),1,'走过来').concat([()=>idle(9)]);PL.nap=()=>[...goSide(inW(PL.at||ww/2),1,'找个地方睡'),...PL.sleep()];
function think(){if(!selfGo)return[()=>idle(rnd(2,4)),...PL.out()];const L=['snow','sleep','poop'];if(Win.live().length>1)L.push('dig','dig');if(Win.shells().length)L.push('shell');if(Man.m&&Man.m.free&&Man.m.nose)L.push('man');const k=L[Math.random()*L.length|0];return[()=>idle(rnd(1,2.5)),...PL[k]()]}
function step(d,pace=1){clk+=d;T+=d*1000;let s,i=0;if(me.out&&!job&&!seq.length){away+=selfGo?d:0;if(away>3.5){away=0;seq=[come]}}else away=0;while(!job&&i++<14){if(!seq.length){if(me.out)break;seq=think()}job=seq.shift()();if(job){job.t=job.rt||0;job.rt=0}}
 if(!job){s=stand();s.p=[-900,GY]}else{const j=job;j.t+=d;if(j.t>=j.dur){s=j.step(Math.max(0,j.dur),d);if(j.pl&&j.pl.mode=='out')s.p=[-900,-900];V.still=0;job=null;j.end&&j.end()}else s=j.step(j.t,d);if(job===j&&j.dur===0)job=null}
 if(job!==lastJ){lastJ=job;bl0=snap&&snap.sx*s.sx>0?{...snap,hc:[...snap.hc]}:null;blT=0}blT+=d;if(bl0){const u=ease(blT/.11);if(u>=1)bl0=null;else{for(const k of['th','tail','ts','R','an','hp','gl'])s[k]=mix(bl0[k],s[k],u);s.hc=[mix(bl0.hc[0],s.hc[0],u),mix(bl0.hc[1],s.hc[1],u)]}}
 s.wet=0;WinAct.Pp.step(d);
 // 站在雪上、冰上就抬高一点；水里踩到底
 const x=s.p[0],inside=x>0&&x<ww,g=inside?(Ice.wet(x)?0:Math.max(Ice.up(x),Win.avg(x,9)*(s.sink?.2:.74))):0;lift+=(g-lift)*Math.min(1,d*(s.sink?5:12));s.p=[s.p[0],s.p[1]-lift*cl(1-(GY-s.p[1]-4)/46)];snap=s;hh=GY;WinAct.pile(d,pace);
 // 踩一步留一个脚印
 if(!s.off&&inside&&GY-s.p[1]<30&&!WinAct.on)[0,1].forEach(i=>{const f=s.feet[i],on=s.gl-f[1]<1.2;if(on&&!ft[i])Win.foot(L2W(s,[f[0]+5,0])[0],Math.sign(s.sx)||1,i);ft[i]=on?1:0});else ft=[1,1]}
let el=null;return{PL,set auto(v){selfGo=v},bonk:()=>WinAct.bonk(),init(g){el=make(g)},size(w,h){ww=w;const k=h-GY;GY=h;me.y+=k},step,draw(){if(el&&snap)draw(el,snap)},svg:()=>WinAct.svg(snap),land:q=>WinAct.land(q),poke:()=>WinAct.poke(),hit(x,y){if(!snap||me.out)return 0;const c=snap.phi?[snap.p[0]-Math.sign(-snap.phi)*-26,snap.p[1]]:[snap.p[0],snap.p[1]-28];return Math.hypot(x-c[0],y-c[1])<32},get lift(){return lift},A:WinAct,doit,get x(){return snap?snap.p[0]:0},get y(){return snap?snap.p[1]:0},get out(){return me.out},get msg(){return msg},get snap(){return snap},Q:WinAct.Q,busy:()=>!!job,start(){me.out=1;me.x=-300;job=null;seq=[]},GY:()=>GY}})();
