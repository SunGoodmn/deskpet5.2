function plantStep(dt){pl.t+=dt;
 for(let i=0;i<4;i++){pl.bv+=((pl.goal-pl.bx)*pl.kk-pl.bv*pl.cc)*dt/4;pl.bx+=pl.bv*dt/4}pl.bx=Math.max(-.95,Math.min(.95,pl.bx));
 if(pl.relv){pl.rel=Math.min(1.01,pl.rel+pl.relv*dt);if(pl.rel>1)pl.relv=0}
 if(pl.ripe)layStep(dt);
 if(pl.broke){const lim=2.45;pl.av+=(9.5*Math.max(.12,sin(Math.min(pl.a,PI-.5)))-pl.av*1.2)*dt;pl.a+=pl.av*dt;if(pl.a>lim){pl.a=lim;pl.av*=-.32;if(Math.abs(pl.av)<.3)pl.av=0}
  if(!pl.ripe){const u=pl.t/Q.stop;pl.dry=ease((u-.12)/.6);pl.fade=1-ease((u-.8)/.2);if(u>=1){pl.st='re';pl.broke=0;pl.t=0;pl.sb=0}}}
 if(pl.st=='re'){pl.sb=Math.min(1,pl.t/90);if(pl.sb>=1){pl.st='bloom';pl.t=0;pl.again=1}}
 }
// ---------- 枯茎：又干又脆，根部没劲。整根是直的，只会从根那里整个歪、整个倒 ----------
const NT=.032;                                                  // 每“咯”一下歪这么多
function layStep(dt){if(pl.fall){const k=26*Q.topple*Q.topple/1e4;pl.lv+=k*Math.max(.18,sin(Math.min(Math.abs(pl.la),2)))*pl.dir*dt;pl.la+=pl.lv*dt;pl.fr=Math.min(1,pl.fr+dt*9);
  if(pl.la*pl.dir>pl.rest){pl.la=pl.rest*pl.dir;if(!pl.hit){pl.hit=1;pl.relv=9;const n0=pl.stk||[];for(let i=4;i<n0.length;i+=2)straw(4,n0[i][0],Math.min(GY-4,n0[i][1]),70);straw(10,pl.tip[0],Math.min(GY-6,pl.tip[1]),110)}pl.lv*=Math.abs(pl.lv)>.9?-.16:0}
  if(pl.hit)pl.sq+=(.62-pl.sq)*(1-Math.exp(-dt*20))}
 else{const g=Math.round(pl.lg/NT)*NT;if(g!==pl.g0){if(Math.abs(g)>Math.abs(pl.g0||0)){pl.rel=Math.min(.8,pl.rel+.035);const b=pl.stk&&pl.stk[1];if(b)straw(2,b[0],b[1],35)}pl.g0=g}for(let i=0;i<4;i++){pl.lv+=((g-pl.la)*pl.lk-pl.lv*pl.lc)*dt/4;pl.la+=pl.lv*dt/4}}}
const straw=(n0,x,y,v)=>{for(let i=0;i<n0;i++)bits.push({x:x+rnd(-8,8),y:y+rnd(-6,4),vx:rnd(-v,v),vy:rnd(-v*1.2,-v*.1),t:rnd(0,.7),r:rnd(0,6),w:rnd(-9,9),st:rnd(3,8)})};
function restAt(dir){const o={...PM.opt(EP),bx:0,lay:{a:0,sq:.62}},t=Cabbage.drawPlant(PM.tmp,o),pv=t.piv||[0,0],gy=GY-base()[1],P=[...t,{x:t.top.x,y:t.top.y}].map(v=>[v.x-pv[0],v.y-pv[1]]);
 for(let a=.6;a<2.7;a+=.02){let n0=0;for(const[x,y]of P)if(pv[1]+x*sin(a*dir)+y*cos(a*dir)>gy-3)n0++;if(n0>Math.max(1,P.length*.12))return a}return 2.7}
function topple(dir){pl.tip0=[...pl.tip];pl.rest=restAt(dir);pl.fall=1;pl.hit=0;pl.dir=dir;pl.lv=dir*Math.max(.9,Math.abs(pl.lv)*.3);pl.st='shed';pl.t=0;const b=pl.stk&&pl.stk[0];if(b)straw(9,b[0],b[1],80)}
function snapStalk(dir){pl.tip0=[...pl.tip];pl.broke=1;pl.st=pl.ripe?'shed':'broken';pl.t=0;pl.dir=dir;pl.a=Math.max(.2,Math.atan(1.3*Math.abs(pl.bx)));pl.av=2.6;pl.goal=0;pl.bx=pl.bv=0;if(pl.ripe)pl.relv=2.2;else petals(16,pl.tip[0],pl.tip[1])}
const at=f=>{if(!pl.stk)return[0,0];const g=cl(f)*20,i=Math.min(19,g|0);return[mix(pl.stk[i][0],pl.stk[i+1][0],g-i),mix(pl.stk[i][1],pl.stk[i+1][1],g-i)]};
const petals=(n0,x,y)=>{for(let i=0;i<n0;i++)bits.push({x:x+rnd(-24,24),y:y+rnd(-20,14),vx:rnd(-70,70),vy:rnd(-60,20),t:0,r:rnd(0,6),w:rnd(-6,6)})};
const W2L=(s,w)=>[(w[0]-s.p[0])/(S*s.sx)+6.5,(w[1]-s.p[1])/S+s.gl],L2W=(s,l)=>[s.p[0]+S*s.sx*(l[0]-6.5),s.p[1]+S*(l[1]-s.gl)];
let hw=null,hs=null;
// 身子动，头在空中定住；差得太远了才“咔”地跟上一步
function steady(s){const d=L2W(s,s.hc);if(!Q.hold)return s;if(!hw)hw=[...d];if(hs){const u=ease((T-hs.t)/110);hw=[mix(hs.a[0],d[0],u),mix(hs.a[1],d[1],u)];if(u>=1)hs=null}else if(Math.hypot(d[0]-hw[0],d[1]-hw[1])>Q.hold)hs={t:T,a:[...hw]};s.hc=W2L(s,hw);return s}
const free=()=>{hw=hs=null};
let FD=-1;const side=()=>EP.wall?EP.wall:EP.sd,tdir=()=>EP.wall?side():-side();
const poseJob=(dur,f,o={})=>({dur,perch:1,step(t,dt){const s=stand();return f(t/dur,t,s,dt)||s},end(){o.end&&o.end()}});
const turnHead=(s,y)=>{s.ps=165*y;s.pt=10*y;const m=sin(PI*cl(y));s.hc=[s.hc[0]-12*y+2*m,s.hc[1]-y-1.5*m]};
const topAt=()=>pl.tip;
const topLand=()=>{const j0=comeFly(topAt,()=>{pl.kk=26;pl.cc=9;pl.goal=.14*tdir()});FD=tdir();return j0}
const sag=()=>{const d=tdir(),b0=.14;return poseJob(Q.look,(u,t,s)=>{msg='站在顶上，花茎慢慢往下弯，它没当回事';pl.kk=70;pl.cc=16;pl.goal=d*mix(b0,Q.dip/100,Math.pow(u,1.7));s.p=[...pl.tip];s.feet=[[1,s.gl,10],[12,s.gl,-6]];s.ex=u>.3&&u<.42?-1:u>.6&&u<.7?.9:.2;s.ey=u>.86?.9:0;return steady(s)},{end(){snapStalk(d)}})};
// 刚断：先跟着掉一小截，这时才扇翅膀
const topDry=()=>comeFly(topAt,()=>{pl.lg=NT*2.2*tdir();pl.relv=0;pl.rel=Math.max(pl.rel,.12)});
const teeter=()=>poseJob(Q.crack,(u,t,s)=>{msg='刚站上去，“咔”';pl.lg=NT*(2.2+u*2.4)*tdir();s.p=[...pl.tip];s.feet=[[1,s.gl,10],[12,s.gl,-6]];s.ex=.6;s.ey=1;s.th+=4*u;return steady(s)},{end(){topple(tdir())}});
const dropOff=()=>{const p0=[...(pl.tip0||pl.tip)];let v=0,y=p0[1];return poseJob(.17,(u,t,s,dt)=>{msg=pl.ripe?'整根从根部倒下去':'断了！';v+=1500*dt;y+=v*dt;s.p=[p0[0]+u*6*face,y];s.F=1-ease(u*1.1);s.w=.93;s.an=40;setWing(1.1);s.ex=1;s.ey=1;s.th+=6*u;s.feet=[[2,s.gl+10*u,20],[14,s.gl+14*u,10]];return steady(s)},{end(){me.x=p0[0]+6*face;me.y=y;free()}})};
// ---------- 抓在茎的根部：一只爪在上一只爪在下，晃到停 ----------
const F_U=.60,F_L=.50,clingP=()=>{const l=at(F_L);return[l[0]-S*face*30,l[1]+2]};
const clingPose=s=>{const u=at(F_U),l=at(F_L);s.p=[l[0]-S*face*30,l[1]+2];s.th=-17;s.hc=[33,-114];s.tail=-14;s.feet=[W2L(s,l),W2L(s,u)].map((f,i)=>[f[0]+2,f[1]+2,-58]);s.hp=.55;return s};
const clingLand=()=>comeFly(clingP,()=>{pl.kk=62;pl.cc=1.6*4.6/Q.sway;pl.goal=0;pl.bv=2.5*face});
const clingHold=()=>poseJob(Q.sway+1.4,(u,t,s)=>{msg=t<Q.sway?'一爪上一爪下抓住茎，跟着左右晃':'晃停了';clingPose(s);s.ex=t>Q.sway?.8*sin(t*3):.2;return steady(s)});
// ---------- 咬住、拽 ----------
const BK=[64,14],rot2=(v,a)=>[v[0]*cos(a)-v[1]*sin(a),v[0]*sin(a)+v[1]*cos(a)];
// 嘴咬在 B（乌鸦自己的坐标），身体往后坐 e，求头和脖子
function biteAt(s,B,e,k=1){const P0=mix(4,-13,e),ox=-17*e,oy=7*e,v=rot2([13,-48],P0/DEG),nb=[5+ox+v[0],-36+oy+v[1]];let R=0,bd=1e9;for(let a=-50;a<=80;a+=1){const b=rot2(BK,a/DEG),d=Math.abs(Math.hypot(B[0]-b[0]-nb[0],B[1]-b[1]-nb[1])-mix(31,38,e))+Math.abs(a-8)*.06;if(d<bd){bd=d;R=a}}
 const b=rot2(BK,R/DEG),h=[B[0]-b[0],B[1]-b[1]],dd=[h[0]-nb[0],h[1]-nb[1]],l=Math.hypot(...dd)||1,m=Math.min(l,46);s.hip=1;s.th=mix(-2.5,P0,k);s.bx=ox*k;s.by=oy*k;s.hc=[mix(36,nb[0]+dd[0]/l*m,k),mix(-110,nb[1]+dd[1]/l*m,k)];s.R=mix(0,R,k);return s}
let bf=.25,bs=[0,0];                                            // 咬的位置、站的位置
const standAt=(f,y)=>{bf=f;const a=at(f);return[a[0]+side()*46,y??a[1]+54]};
const biteB=s=>W2L(s,at(bf));
const reach=(txt)=>poseJob(.75,(u,t,s)=>{msg=txt;s.p=[...bs];const k=ease(u/.8);const B=biteB(s);biteAt(s,B,0,k);s.k=.75*sin(PI*cl(u*1.15));s.ex=.7});
const pullGoal=e=>face*-1*e*(bf<.4?.62:.34)*Q.force/100;
// 一下一下慢慢使劲往后扯
function tugs(N,br,o={}){const list=[];let e=0;for(let i=0;i<N;i++){const last=i==N-1,amp=last?1.1:rnd(.72,.95),d=Q.pull*(last?1.35:rnd(.92,1.1));
  list.push(poseJob(d,(u,t,s)=>{msg=last&&br?'使出全力一扯':'咬住往外扯';s.p=[...bs];e=amp*(br&&last?Math.pow(ease(u),1.3):u<.55?ease(u/.55):u<.72?1:1-ease((u-.72)/.28));if(pl.ripe){pl.lk=900;pl.lc=20;pl.lg=side()*(.07*i+.2*e*Q.force/100)}else{pl.kk=300;pl.cc=26;pl.goal=pullGoal(e)}const tr=e>.5?sin(T/16)*1.2*e:0,B=biteB(s);B[0]+=tr*.4;biteAt(s,B,cl(e));s.bx+=tr;s.tail=9*e;s.ts=14+18*e;s.bl=Math.max(s.bl,.4*e);s.bw=2.4*e;s.ex=.5;
  }));
  if(!last)list.push(poseJob(.32,(u,t,s)=>{msg='根松了一点，缓口气';s.p=[...bs];pl.goal=0;pl.lg=side()*.07*(i+1);biteAt(s,biteB(s),0);s.ex=.4}))}
 return list}
// 扯断或松脱：往后一仰
const recoil=(txt,br)=>poseJob(.85,(u,t,s)=>{msg=txt;s.p=[bs[0]+side()*5*ease(u*4),bs[1]];const z=t*1000,q=z<130?ease(z/130):Math.exp(-(z-130)/240)*cos((z-130)/100);s.hip=1;s.th=mix(-2.5,-15,q);s.bx=-10*q;s.by=2*q;s.hc=[36-22*q,-110-6*q];s.R=-20*q;s.tail=-10*q;s.ex=1;s.ey=.5;s.k=.5*sin(PI*cl(u*2.2))},{end(){me.x=bs[0]+side()*5;me.y=bs[1]}});
// ---------- 吓一跳，跳两下跑路（沿用原来的逃跑） ----------
const jolt=()=>poseJob(.24,(u,t,s)=>{msg='吓一跳';const k=sin(PI*u);s.p=[me.x,me.y-9*k];s.th=-2.5-9*k;s.hc=[34,-113-5*k];s.feet=BX.map(b=>[b,H+10*k,18*k]);s.k=.8*k;s.ex=1;s.F=1;s.tail=10*k});
function hops(){const both=Math.random()<.5,N=2+(Math.random()*3|0),[h0,d0]=both?[23,26]:[45,34],dir=FD,L=[];let x=me.x;for(let i=0;i<N;i++){if(x+dir*S*50>ww-24||x+dir*S*50<24)break;const k=both?mix(1.2,.6,i/(N-1)):mix(1.1,.7,i/(N-1)),hh0=h0*k,dd=d0*(.4+.6*k)*1.35,tj=.0686*Math.sqrt(hh0);L.push({x,h:hh0,d:dd,tj});x+=dir*S*dd}
 const tc=.12,tot=L.reduce((a,l)=>a+l.tj+tc,0)+.3;return{dur:tot,perch:1,step(t){msg='跳几下跑开';face=dir;const s=stand();s.sx=face;let y=GY0;for(let i=0;i<L.length;i++){const l=L[i];if(t<tc){const v=sin(PI/2*t/tc);s.th=mix(i?4:-2.5,9,v);s.tail=-7*v;s.p=[l.x,y];s.gl=H-10*v;s.feet=BX.map(b=>[b,s.gl,0]);return s}t-=tc;if(t<l.tj){const u=t/l.tj,a=4*u*(1-u),st=both?0:9*a;s.p=[l.x+dir*S*l.d*u,y-S*l.h*a];s.th=mix(mix(9,-9,ease(u*4)),4,ease(u*1.4-.4));s.tail=mix(-7,9*a,ease(u*4));s.feet=[[BX[0]-st,H+4*a,28*a],[BX[1]+st,H-3*a,24*a*(both?1:-.3)]];return s}t-=l.tj}
  const v=1-ease(t/.3);s.p=[x,y];s.gl=H-11*v;s.th=-2.5+11*v;s.tail=-3-7*v;s.feet=BX.map(b=>[b,s.gl,0]);return s},end(){me.x=x;me.y=GY0}}}
let GY0=0;
const flipJob=()=>{GY0=GY;const d=FD;if(face===d)return null;const f0=face;return poseJob(.2,(u,t,s)=>{const c=cos(PI*u),a=4*u*(1-u);s.sx=(u<.5?f0:d)*Math.max(.1,Math.abs(c));s.p=[me.x,me.y-8*a];s.feet=BX.map(b=>[b,H+6*a,14*a])},{end(){face=d}})};
const room=()=>{if(me.x+FD*210>ww-20||me.x+FD*210<20)FD=me.x>ww/2?-1:1},down=()=>{GY0=GY;if(me.y>GY-4)return null;room();face=FD;return fly(inW(me.x+FD*rnd(70,110)),GY,'fall')};      // 从高处就先扑下来
const run4=()=>[jolt,down,()=>me.y>GY-4?flipJob():null,hops,glance];
const glance=()=>poseJob(2.4,(u,t,s)=>{msg='回头看一眼';s.p=[me.x,me.y];turnHead(s,ease(u*5)*(1-ease((u-.75)/.15)))});
