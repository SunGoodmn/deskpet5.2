// ---------- 蜗牛 ----------
const RR=31;var sn={x:300,y:0,k:.55,fl:-1,e:1,b:0,g:1,ph:0,mv:0,st:'gone',t:0,rot:0,cr:0,shake:0,sq:0,sv:0,tp:null,tl:0,big:0,lk:0,vx:0,vy:0,ws:8,naked:0,hold:null,e0:1,om:0};
let shards=[],dust=[];
const R1=()=>RR*sn.k,to=(st,o={})=>{snOut(st);sn.st=st;sn.t=0;Object.assign(sn,o)},cenS=()=>[sn.x,sn.y-R1()],tailS=()=>[sn.x-sn.fl*sn.k*58,sn.y-sn.k*4];
const puff=(x,y,n0,v=70)=>{for(let i=0;i<n0;i++)dust.push({sc:F,gy:GY,x,y,vx:rnd(-v,v),vy:rnd(-v*1.2,-10),t:0})};
function smash(){const[x,y]=cenS(),k=sn.k;for(let i=0;i<10;i++){const a=rnd(0,2*PI),r=rnd(4,20)*k;shards.push({sc:F,gy:GY,x:x+cos(a)*r,y:y+sin(a)*r,vx:cos(a)*rnd(40,190),vy:-rnd(60,300),a:rnd(0,360),w:rnd(-600,600),t:0,s:rnd(.6,1.3)*k,k:i%3})}puff(x,y,8,110);
 const air=sn.y<GY-2;sn.g=0;sn.naked=1;sn.e=1;sn.b=1;sn.cr=0;sn.rot=0;sn.tl=0;sn.tp=null;if(air)to('bfall',{vy:0,vx:0});else to('ball',{sv:-5})}
function stepS(d){const s=sn;s.t+=d;s.ph+=d*1.4;let mv=0;s.sv+=(-s.sq*420-s.sv*13)*d;s.sq=Math.max(-.4,Math.min(.4,s.sq+s.sv*d));s.shake*=Math.exp(-d*14);
 if(s.naked&&s.st!='ball'&&s.st!='held'&&s.g<1){s.g=Math.min(1,s.g+d/Q.gw);if(s.g>=1)s.naked=0}
 if(s.st=='crawl'){s.e=1;mv=1;s.ph+=d*2.2;const v=20*Math.max(0,1+.8*sin(s.ph));if(!s.stay)s.x+=s.fl*v*d*(s.k/.55);else mv=.15;if(s.x<60&&s.fl<0||s.x>ww-60&&s.fl>0)s.fl*=-1}
 else if(s.st=='grab'){s.e=1}
 else if(s.st=='retract'){s.e=s.e0*(1-ease(s.t/.4));if(s.tp){const q=Math.exp(-d*16);s.tp=[s.tp[0]*q,s.tp[1]*q]}if(s.t>=.4){s.e=0;s.tp=null;to('shell',{sv:-3})}}
 else if(s.st=='shell'){s.e=0;s.rot+=(0-s.rot)*(s.settle?1-Math.exp(-d*5):0);if(s.pin)s.t=0;const l=s.ws-s.t;if(l<1.2&&s.t>1)s.shake=.9*sin(s.t*30);if(l<=0)to('emerge')}
 else if(s.st=='emerge'){const u=s.t/1.8;s.rot*=.9;s.e=cl(u*1.02-.06*sin(PI*Math.min(1,u*2)));s.cr*=.995;if(u>=1){s.e=1;s.stay=0;to('crawl')}}
 else if(s.st=='air'){s.tl=Math.max(0,s.tl-d*210);s.vy+=900*d;s.x+=s.vx*d;s.y+=s.vy*d;s.rot+=s.om*d;const r=R1();for(const w of[-1,1]){const W=w<0?WL+r:ww-WL-r;if((s.x-W)*w>0){s.x=W;puff(s.x+w*r,s.y-r,5);if(s.willBreak){s.willBreak=0;smash();s.vx=-w*30;return}s.vx*=-.6;s.om*=-.6;s.bounced=1}}
  if(s.y>=GY){s.y=GY;if(s.willBreak){s.willBreak=0;smash();return}s.vy*=-.35;s.vx*=.94;puff(s.x,GY,3,40);s.om=s.vx/r*DEG;if(Math.abs(s.vy)<50){s.vy=0;to('roll')}}}
 else if(s.st=='roll'){s.tl=0;const r=R1();s.y=GY;s.vx*=Math.exp(-d*1.5);s.x+=s.vx*d;s.rot+=s.vx*d/r*DEG;if(s.x<WL+r){s.x=WL+r;s.vx=Math.abs(s.vx)*.6}if(s.x>ww-WL-r){s.x=ww-WL-r;s.vx=-Math.abs(s.vx)*.6}if(Math.abs(s.vx)<4){s.rot=((s.rot+180)%360+360)%360-180;to('shell',{ws:Q.wait,settle:0,wait:1})}}
 else if(s.st=='bfall'){s.vy+=900*d;s.x+=s.vx*d;s.y+=s.vy*d;if(s.y>=GY){s.y=GY;to('ball',{sv:-6});puff(s.x,GY,3,30)}}
 else if(s.st=='ball'){s.b=1;s.shake=s.t<3?.8*sin(T/22):0;if(s.pin)s.t=Math.min(s.t,2.9);if(s.t>=8)to('uncurl')}
 else if(s.st=='uncurl'){s.b=1-ease(s.t/1.3);if(s.t>=1.3){s.b=0;s.stay=0;to('crawl')}}
 s.mv+=(mv-s.mv)*Math.min(1,d*6);
}
// ---------- 乌鸦的动作 ----------
const LY=y=>H+(y-me.y)/S,lookK=(s,y)=>{s.ps=55*y};
const rise=(txt,D=.2)=>{const a={...cur};return J(D,(u,t,s)=>{msg=txt;body(s,lerp(a,UP,ease(u)));s.ex=.8;s.ey=.5})};
const wait=(D,txt,f)=>J(D,(u,t,s)=>{msg=txt;body(s,UP);f&&f(s,u,t)});
// 头慢慢伸过去，斜着一口咬住蜗牛的尾巴
const lunge=()=>{const h=tailS(),d=reach(lxOf(h[0]),LY(h[1]),0,46),a={...cur};return J(.62,(u,t,s)=>{msg='头往前伸，凑近尾巴';sn.stay=1;const k=u<.72?.72*ease(u/.72):.72+.28*Math.pow((u-.72)/.28,2);body(s,lerp(a,d,k,ease(u)));s.k=.42*ease((u-.5)/.3);s.ex=.9;s.ey=.7;s.tail+=4*u},()=>{to('grab')})};
const tipM=s=>{const p=inBeak(s,.93),t=tailS();sn.tp=[(p[0]-t[0])/(sn.k*sn.fl),(p[1]-t[1])/sn.k]};
const tug=()=>{const a={...cur},b={P:a.P-10,x:a.x-20,y:a.y-10,R:a.R-12},x0=sn.x;return J(.5,(u,t,s)=>{msg='咬住尾巴，往后拉';const k=ease(u*1.15);body(s,lerp(a,b,k));s.k=.42*(1-ease(u/.12))+.1;s.ex=.8;s.ey=.5;s.bw=2;s.tail+=6*k;sn.x=x0-face*S*5*k;tipM(s)},()=>{to('retract',{e0:1,sv:-4,ws:8,pin:1,settle:1})})};
// 吓得往后退两步：前后脚交替，不并脚

function backSteps(n0=2){const x0=me.x,a={...cur},tj=.25,dd=15;return J(tj*n0+.12,(u,t,s)=>{msg='赶紧松口，吓得往后退两步';for(let i=0;i<n0;i++){if(t<tj){const v=t/tj,h=4*v*(1-v),z=i?1:ease(t/.12);body(s,lerp(a,{P:-9+4*v,x:31,y:-113,R:-5},z));s.p=[inW(x0-face*dd*(i+v)),me.y-3*h];s.feet=BX.map((b,j)=>{const e=(j^i&1)?cl(v/.62):cl((v-.38)/.62);return[b+15*(1-e)*(i||j?1:.4)-7+(j?3:0),H-14*sin(PI*e)+3*h,-14*sin(PI*e)]});s.k=.45*(1-(i+v)/n0);s.tail=-10-6*h;s.F=1-.36*h*(i?.4:1);s.w=.93;s.an=40;setWing(1);s.ex=1;s.ey=.3;return}t-=tj}
 body(s,UP);s.p=[inW(x0-face*dd*n0),me.y];const v=ease(t/.12);s.feet=BX.map((b,j)=>[b-(1-v)*(j?4:7),H,0]);s.ex=1},()=>{me.x=inW(x0-face*dd*n0);cur={...UP}})}
// 小心谨慎：压低身子，飞快地左瞄右瞄，提防别人偷袭
const wary=(txt='先左右看看，提防有人偷袭',D=1.35)=>{const a={...cur},g=Math.random()<.5?1:-1,K=[[0,0],[.12,-1],[.4,-1],[.47,1],[.76,1],[.83,-.35],[.93,-.35],[1,0]];return J(D,(u,t,s)=>{msg=txt;const z=ease(u/.16)*(1-ease((u-.9)/.1));body(s,lerp(lerp(a,UP,ease(u/.16)),{P:5,x:39,y:-101,R:3},z));let y=0;for(let i=1;i<K.length;i++)if(u<=K[i][0]){const w=ease((u-K[i-1][0])/(K[i][0]-K[i-1][0]));y=mix(K[i-1][1],K[i][1],w);break}s.ps=78*y*g;s.gl=H-5*z;s.feet=BX.map(b=>[b,s.gl,0]);s.ex=.5;s.bw=1.5})};
const peer=()=>{const g=Math.random()<.5?1:-1;return J(1,(u,t,s)=>{msg='蜗牛缩进壳里了，它歪头瞅瞅';const z=sin(PI*cl(u*1.05));body(s,{P:-2.5+4*z,x:36+4*z,y:-110+3*z,R:8*z});s.ro=(u<.5?18:-14)*g*Math.abs(sin(PI*2*u));s.ex=.9;s.ey=.6})};
// 跳到某处（跳上壳、跳下来）
function leap(x1,y1,h,txt,D=.4){const x0=me.x,y0=me.y,a={...cur};return J(.13+D+.13,(u,t,s)=>{msg=txt;if(t<.13){const v=ease(t/.13);body(s,lerp(a,{P:11,x:38,y:-101,R:4},v));s.gl=H-13*v;s.feet=BX.map(b=>[b,s.gl,0]);s.ex=.9;s.ey=-.2;return}t-=.13;if(t<D){const v=t/D,m=4*v*(1-v);body(s,{P:mix(mix(11,-13,ease(v*3)),4,ease(v*1.6-.6)),x:38,y:-109-3*m,R:-6*m+6*v});s.p=[mix(x0,x1,v),mix(y0,y1,v)-h*m];s.F=1-.8*ease(v*5)*(1-ease((v-.75)/.25));s.w=.93+v*2;s.an=42;setWing(.85);s.tail=9*m;s.ts=14+22*m;s.feet=BX.map(b=>[b-8*m+3*v,H+4*m,24*m*(1-v)]);s.ey=.7;return}t-=D;const v=t/.13;body(s,{P:mix(8,-2.5,v),x:37,y:mix(-104,-110,v),R:0});s.p=[x1,y1];s.gl=H-9*(1-v);s.feet=BX.map(b=>[b,s.gl,0])},()=>{me.x=x1;me.y=y1;cur={...UP}})}
// 一只脚踩在壳上，一只脚站地
let fk=0;const FC=()=>{const a=.62;return[sn.x-face*R1()*cos(a),sn.y-R1()*(1+sin(a))]},feetOn=(s,lift=0)=>{const c=sn.g>.5?(sn.fc=FC()):sn.fc,x=lxOf(c[0]),y=LY(c[1]);s.feet=[[BX[0],s.gl,0],[mix(BX[1],x,fk),mix(s.gl,y,fk)-lift,-26*fk]];s.hp=mix(1,.7,fk)};
const stepOn=()=>J(.46,(u,t,s)=>{msg='抬起一只脚，踩住壳';const k=ease(u);fk=k;body(s,{P:-2.5-4*k,x:36+2*k,y:-110-2*k,R:8*k});s.ey=.8;s.ex=.7;feetOn(s,10*sin(PI*u))});
// 啄一下：F 力度，pt 啄哪儿（世界坐标），R0 嘴的角度
function peck(pt,F,R0,txt,hit){const a={...cur},p=pt(),d=reach(lxOf(p[0]),LY(p[1]),0,R0),hi={P:-2.5-10*F,x:36-10*F,y:-110-11*F,R:-4*F},tu=.13+.09*F,td=.05+.03/F,th=.1+.05*F;let did=0;return J(tu+td+th,(u,t,s)=>{msg=txt;let c;if(t<tu)c=lerp(a,hi,ease(t/tu));else if(t<tu+td){const v=(t-tu)/td;c=lerp(hi,d,v*v)}else{const v=(t-tu-td)/th;c={P:d.P-4*F*sin(PI*v),x:d.x-7*F*sin(PI*v*.7),y:d.y-9*F*sin(PI*v*.7),R:d.R-6*F*sin(PI*v*.7)};if(!did){did=1;puff(p[0],p[1],2+3*F|0,60);sn.shake=3*F*face*sn.fl;sn.sv=-2.4*F;hit&&hit()}}
 body(s,c);if(fk>0){if(sn.g<.5)fk=Math.max(0,fk-.09);feetOn(s)}s.bl=Math.max(s.bl,t>tu+td*.6?.7:0);s.bw=2.5*F;s.ex=.7;s.ey=.7;if(t>tu)s.tail-=8*F})}
// 夹起来，往上一甩吞掉；whole=连壳
let held=0;const getB=()=>[sn.x,sn.y-(sn.g<.5?15:RR*1.25)*sn.k];
const grabB=()=>{const p=getB(),a={...cur},d=reach(lxOf(p[0]),LY(p[1]),0,sn.g<.5?72:58);return J(.26,(u,t,s)=>{msg=sn.g<.5?'一口叼住':'太小了，连壳一起叼';const k=ease(u);body(s,lerp(a,d,k,ease(u*1.2)));s.k=.7*ease((u-.2)/.5);s.ex=.8;s.ey=.8;wag(s)},()=>{held=1;sn.k0=sn.k;sn.y0=sn.y;to('held',{e:0,hold:.86,rot:0,shake:0});if(sn.b)sn.e=1})};
const toss1=()=>{const a={...cur},b={P:a.P*.3,x:34,y:-112,R:-24};return J(.56,(u,t,s)=>{msg='一仰头，赶紧吞了';const k=u<.42?ease(u/.42):1,back=ease((u-.72)/.28);body(s,lerp(lerp(a,b,k),UP,back));s.k=u<.3?mix(.62,.5,u/.3):u<.45?mix(.5,.95,ease((u-.3)/.15)):.95*(1-ease((u-.62)/.13));sn.hold=mix(.86,.02,ease((u-.34)/.28));sn.k=sn.k0*mix(1,sn.g<.5?.62:.72,ease(u/.3))*(1-ease((u-.5)/.14));s.bl=Math.max(s.bl,u>.7?.8*sin(PI*(u-.7)/.3):0);s.gl=H-3*sin(PI*cl((u-.6)/.4));s.feet=BX.map(b=>[b,s.gl,0]);wag(s)},()=>{held=0;to('gone',{b:0,cr:0});sn.k=.001})};
const look2=txt=>J(1.5,(u,t,s)=>{msg=txt;const y=u<.44?ease(u/.12)*(1-ease((u-.34)/.1)):-ease((u-.46)/.12)*(1-ease((u-.88)/.12));body(s,{...UP,x:36-3*Math.abs(y)});lookK(s,y);s.ex=.4});
const startle=()=>J(.26,(u,t,s)=>{msg='壳碎了！吓一大跳';const k=sin(PI*u);body(s,{P:-10*k-2.5,x:33,y:-111-4*k,R:-6*k});s.p=[me.x-face*5*u,me.y-11*k];s.feet=BX.map(b=>[b,H+10*k,18*k]);s.k=.8*k;s.ex=1;s.F=1;s.tail=8*k},()=>{me.x-=face*5});
const wrapF=(j,txt)=>{const st=j.step;j.step=(t,dt)=>{const s=st(t,dt);msg=typeof txt=='function'?txt(s,t):txt;return s};return j};
const flyOut=(d,txt)=>{if(!canLeave()){const x1=inW(me.x>ww/2?rnd(60,ww*.35):rnd(ww*.65,ww-60)),e=x1>me.x?1:-1;face=e;return wrapF(fly(x1,GY),'吓得飞开了')}bye('飞走了');face=d;return wrapF(fly(d>0?ww+110:-110,60,'out'),txt)};
const leave=()=>{let d=-face;if(me.x+d*110<30||me.x+d*110>ww-30)d=-d;return[()=>d===face?null:flip(d),()=>{wm='没意思，接着溜达';return walk(inW(me.x+d*rnd(80,150)))}]};
const step1=()=>{fk=0;return null},dash=()=>{const r=face>0?ww-me.x:me.x,d=r>170||r>=ww/2-1?face:-face;if(d!==face){seq.unshift(dash);return flip(d)}wm='边走边溜';return flutterTo(me.x+d*Math.min(rnd(95,130),Math.max(d>0?ww-me.x:me.x)-30),GY,'吃完马上小飞一下，走人')};
const goOff=()=>{wm='接着溜达';return walk(inW(me.x+face*60))},afterEat=()=>[dash,goOff];
const flyAway=()=>{const d=face,far=d>0?ww-me.x:me.x;wm='飞到远处，接着溜达';seq.unshift(goOff);return wrapF(fly(inW(d>0?ww*rnd(.78,.88):ww*rnd(.12,.22)),GY),'吃完就飞走，换个地方')};
const eatBall=()=>[()=>{sn.pin=1;return null},()=>goNear(getB()[0],62),()=>wary(),grabB,toss1];
const goNear=(x,l)=>{const d=x>=me.x?1:-1,x1=Math.max(24,Math.min(ww-24,x-d*S*(l-6.5)));if(d!==face)seq.unshift(()=>flip(d));wm='凑过去';return Math.abs(x1-me.x)>3?walk(x1):null};
// ---------- 叼起壳，飞起来，半空松口 ----------
const HR=.55,TLT=76,RO=66;
const tipR=(s,t)=>{const y=(s.ps||0)/DEG,v=rot2([mix(14,63,t)*cos(y),mix(7,14.5,t)*cos((s.ro||0)/DEG)],(s.R||0)/DEG);return L2W(s,[s.hc[0]+v[0],s.hc[1]+v[1]])};
const bdir=s=>{const a=((s.R||0)+9)/DEG;return[cos(a)*s.sx,sin(a)]};
const fixR=(d,ro)=>{const v=rot2([0,14.5*(1-cos(ro/DEG))],d.R/DEG);return{...d,x:d.x+v[0],y:d.y+v[1]}};
const grabShell=()=>{const c=cenS(),R0=48,g=(R0+9)/DEG,p=[c[0]-face*cos(g)*R1()*HR,c[1]-sin(g)*R1()*HR],a={...cur},d=fixR(reach(lxOf(p[0]),LY(p[1]),0,R0),RO);return J(.95,(u,t,s)=>{msg=u<.55?'歪过头，把嘴横过来':'横着卡住壳';const k=ease(u*1.02);body(s,lerp(a,d,k,ease(u*1.15)));s.ro=RO*ease(u/.6);s.k=.95*ease((u-.12)/.4)*(1-.2*ease((u-.82)/.18));s.ex=.9;s.ey=.6;s.bw=2*u},()=>{const h=cenS();to('held',{big:1,rot0:sn.rot,tl:0,off:null});sn.gx=h})};
const liftS=()=>{const a={...cur};return J(.75,(u,t,s)=>{msg='头正回来，壳就横过来了';const k=ease(u);body(s,lerp(a,{P:-8,x:32,y:-116,R:-7},k));s.ro=RO*(1-ease((u-.1)/.75));s.k=.76;sn.tl=TLT*ease((u-.1)/.75);sn.lk=k;s.ex=.6;s.tail-=6*u},()=>{sn.lk=1})};
let vlast=[0,0],plast=null;
const carry=br=>{const d=ww-me.x>me.x?1:-1;if(d!==face){seq.unshift(()=>carry(br));return flip(d)}const j=fly(d>0?ww+110:-110,40,'out'),st=j.step,x0=me.x,xr=d>0?Math.min(ww*.6,x0+Math.max(70,(ww-x0)*.36)):Math.max(ww*.4,x0-Math.max(70,x0*.36));let off=0;j.step=(t,dt)=>{const s=st(t,dt);msg=off?'空中突然松口':'叼着壳起飞';if(!off){s.k=.76;if((s.p[0]-xr)*d>0){off=t;log('乌鸦把蜗牛扔了出去');const dist=d>0?ww-WL-R1()-sn.x:sn.x-WL-R1(),v=Math.max(260,Math.min(820,dist/rnd(.36,.5)));to('air',{big:0,vx:d*v,vy:-rnd(20,70),om:d*rnd(200,420),willBreak:br?1:0,pin:0})}}else{s.k=.5*(1-ease((t-off)/.3));s.R+=8*Math.max(0,1-(t-off)*2)}return s};return j};
const comeBack=()=>{me.out=0;const d=sn.x>ww/2?1:-1;face=d;me.x=d>0?-80:ww+80;me.y=Math.max(50,hh*.2);const x=Math.max(30,Math.min(ww-30,sn.x-d*S*70));return wrapF(fly(x,GY,'in'),'飞回来吃掉')};
const until=(f,D,txt)=>({dur:99,step(t){const s=stand();s.p=[-300,-300];if(f()&&t>D)this.dur=0;msg=txt();return s}});
const peer2=()=>J(.9,(u,t,s)=>{msg='咦，回来看看小肉球';const z=sin(PI*cl(u*1.05));body(s,{P:3*z-2.5,x:36+5*z,y:-110+4*z,R:12*z});s.ro=18*sin(PI*2*u);s.ex=.9;s.ey=.8});
