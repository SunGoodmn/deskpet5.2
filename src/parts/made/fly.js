// ---------- 飞：起飞 → 平飞（拍几下滑一下）→ 立身减速 → 落地收翅 ----------
const P={fq:2.5,am:80,gl:85,sp:230,hh:80,bob:250,up:160,br:80,pl:100};
const BX=[-4,17],sg=(a,b,t)=>ease((t-a)/(b-a)),rnd=(a,b)=>a+Math.random()*(b-a);
let GY=470;
let T=0,face=1,bT=-1e9,bN=1800,job=null,rest=0,auto=true,label='';
const me={x:200,y:GY};
const lid=()=>{if(T>bN){bT=T;bN=T+rnd(1800,5000);}const b=T-bT;return b<70?b/70:b<100?1:b<190?1-(b-100)/90:0;};
const stand=()=>({sx:face,th:-2.5,tail:-3,hc:[36,-110],R:0,F:1,w:0,m:1,an:38,hu:0,hp:1,G:1,ts:14,tt:2,bl:lid(),ex:0,ey:0,gl:H,p:[me.x,me.y],feet:BX.map(b=>[b,H,0])});
const setWing=k=>{V.ab=135*k*P.am/100;V.af=150*k*P.am/100;};
// 一趟飞行：先算好路线和拍翅的节拍，结尾正好停在翅膀举起的那一格
function plan(x0,y0,x1,y1,mode){          // mode: 'stand' 站着起飞并落下；'in' 从外面飞来；'out' 飞出去
 const D=Math.abs(x1-x0),dir=x1>=x0?1:-1,far=cl(D/620),arch=P.hh*mix(.42,1,far),T1=(mode==='stand'?.62:mode==='fall'?.5:.32)+(D<=600?D/P.sp:600/P.sp+(D-600)/(P.sp*2.9))+Math.abs(y1-y0)/(Math.abs(y1-y0)>420?380:900);
 const ac=mode==='in'?.0:.24,de=mode==='out'?.0:.34,area=1-ac/2-de/2;
 const X=u=>{let a;if(u<ac)a=u*u/2/ac;else if(u<1-de||!de)a=u-ac/2;else{const v=1-u;a=1-ac/2-de/2-v*v/2/de;}return x0+(x1-x0)*a/area;};
 const Y=u=>{const top=Math.min(y0,y1)-arch;
  if(mode==='out')return y0+(-90-y0)*(1-Math.pow(1-u,1.5));
  if(mode==='fall'){return mix(y0,y1,u<.12?-.03*sin(PI*u/.12):Math.pow(ease((u-.12)/.88),1.1));}
  if(mode==='in'){const v=ease(u);return mix(y0,y1,Math.pow(v,1.15));}
  const m=y1<y0?.62:.42;if(u<m)return mix(y0,top,1-Math.pow(1-u/m,2.2));const v=(u-m)/(1-m);return mix(top,y1,ease(v));};
 // 节拍：起飞最急，平飞放慢，落地前又变急；中段插滑翔
 const N=Math.ceil(T1*240),freq=u=>P.fq*(mode==='fall'?mix(2.1,1.5,u):mode==='in'?mix(.92,1.15,sg(.7,.95,u)):mode==='out'?mix(1.3,.92,sg(.1,.45,u)):mix(mix(1.35,.9,sg(.08,.34,u)),1.18,sg(.7,.92,u)));
 const g0=mode==='fall'?9:mode==='in'?.04:.34,g1=mode==='out'?.95:.70;let ph=0,gl=0,since=0;const raw=[0],gli=[0];
 for(let i=1;i<=N;i++){const u=i/N,dt=T1/N;
  if(gl>0){gl-=dt;since=0;}
  else{const a=ph;ph+=freq(u)*dt;since+=dt;const f=Math.floor(ph-.29),was=Math.floor(a-.29);if(P.gl>0&&f>was&&u>g0&&u<g1-.10&&since>1.5/P.fq*(1+(100-P.gl)/45)){ph=f+.29;gl=Math.min((g1-u)*T1,mix(.12,.75,P.gl/100)*rnd(.8,1.2));}}
  raw.push(ph);gli.push(gl>0?1:0);}
 const end=raw[N],want=Math.max(1,Math.round(end-.93))+.93,k=mode==='out'?1:want/end;
 // 只在没滑翔的地方找补，避免滑翔姿势漂掉
 let fix=0;const lastG=gli.lastIndexOf(1),pw=[];const e0=lastG>0?raw[lastG]:0,w2=mode==='out'?end:Math.max(1,Math.round(end-.93))+.93;for(let i=0;i<=N;i++)pw.push(i<=lastG||lastG<0&&0?raw[i]:mode==='out'?raw[i]:e0+(raw[i]-e0)*(w2-e0)/Math.max(.01,end-e0));
 const at=u=>{const f=cl(u)*N,i=Math.min(N-1,f|0);return[mix(pw[i],pw[i+1],f-i),gli[i]];};
 return{D,dir,T1,X,Y,at,arch,mode,y1};}
function fly(x1,y1,mode='stand'){
 const pl=plan(me.x,me.y,x1,y1,mode),{T1,X,Y,at,dir}=pl;let glA=0,x0=me.x,y0=me.y;
 const tA=mode==='stand'||mode==='out'?.30:0,tB=tA?.09:0,tL=mode==='out'?0:.62;
 return{dur:tA+tB+T1+tL+(tA?.34:0),pl,step(t,dt){
  if(tA){ // 看准 → 下蹲
   if(t<.34){const u=t/.34,s=stand();s.ex=ease(u*3);s.ey=y1<y0-40?-.8:0;s.hc=[36+3*ease(u*2),-110-(y1<y0-40?3:0)*ease(u*2)];s.R=(y1<y0-40?-7:0)*ease(u*2);label='看准了';return s;}t-=.34;
   if(t<tA){const u=t/tA,v=ease(u/.8),s=stand(),C=17;label='下蹲';s.th=11*v;s.tail=6*v;s.hc=[36+1*v,-110+7*v];s.gl=H-C*v;s.feet=BX.map(b=>[b,H-C*v,0]);s.F=1-.62*sg(.45,1,u);s.w=.93;s.an=40;setWing(1.1);s.ex=1;s.ey=-.4;return s;}t-=tA;
   if(t<tB){const u=t/tB,v=u*u*.4+u*.6,s=stand();label='蹬地';s.th=mix(11,-20,v);s.tail=mix(6,10,v);s.ts=mix(14,34,u);s.hc=[mix(37,42,v),mix(-103,-114,v)];s.R=-10*v;s.gl=mix(H-17,H+9,v);s.p=[me.x+dir*5*v,me.y];s.feet=BX.map(b=>[b-10*v,s.gl,10*v]);s.F=mix(.38,0,ease(u));s.w=mix(.93,1,u);s.an=40;setWing(1.15);s.ex=1;s.ey=-.4;s.off=1;return s;}t-=tB;}
  if(t<T1){const u=t/T1,e=.012,sx=mode==='in'?0:dir*5,x=X(u)+sx*(1-sg(0,.2,u)),y=Y(u),vx=(X(Math.min(1,u+e))-X(Math.max(0,u-e)))*dir,vy=-(Y(Math.min(1,u+e))-Y(Math.max(0,u-e)));
   const pitch=Math.atan2(vy,Math.max(6,vx))*DEG,[ph,g]=at(u);glA+=((g?1:0)-glA)*Math.min(1,dt*(g?14:18));
   const to=mode==='in'?0:mode==='fall'?1-sg(.0,.5,u):1-sg(.05,.36,u),fl=mode==='out'?0:sg(.70,.97,u)*P.br/100,cr=Math.max(0,1-to-Math.min(1,fl)),w=ph-Math.floor(ph);
   const s=stand();s.sx=face;setWing(mix(mix(.74,1.08,to),1.0,fl)*mix(1,.8,glA));V.af*=mix(1,.66,fl);V.still=glA>.6;
   const beat=(1-glA)*P.bob/100,lift=sin(2*PI*(w-.30));      // 下拍后身体被托起来，上抬时沉一点
   const ld=mode==='out'?0:sg(.86,1,u);s.th=mix(mix(mix(21,-6*P.up/100,to),-29,fl),-15*P.br/100,ld)-cl((pitch+0)/60)*16*cr+cl(-pitch/45)*9*cr-2.2*beat*lift*(1-fl*.4);
   s.an=mix(mix(13,34,to),58,fl)-glA*5;s.F=0;s.w=w;s.m=1;
   s.tail=mix(mix(0,8,fl),26,ld)+2.5*beat*sin(2*PI*(w-.45));s.ts=mix(mix(17,40,to),98,fl)+glA*14;s.tt=mix(mix(3,20,fl),10,ld);
   // 头稳：抵掉大半身体起伏
   s.hc=[mix(mix(50,43,to),35,fl),mix(mix(-91,-107,to),-113,fl)+1.4*beat*lift];s.R=mix(mix(1,-9,to),4,fl)-cl(pitch/60)*8*cr+cl(-pitch/45)*10*cr;s.ex=.9;s.ey=mix(0,.8,sg(.55,.75,u))*(mode==='out'?0:1);
   let bob=3.6*beat*lift*mix(1,1.5,to);if(mode!=='out'&&u>.5)bob=Math.max(bob,-Math.max(0,y1-y)*.5)*(1-sg(.86,1,u));if(mode!=='in'&&u<.3)bob=Math.max(bob,-Math.max(0,me.y-y)*.5);/* 离地近时不往下沉 */s.gl=H;s.p=[x,y-9*S*(tB?1-sg(0,.15,u):0)-bob];
   // 腿：蹬完往后拖，收到肚子下，落地前往前伸
   const A=s.th/DEG,TB=(px,py)=>{const a=px-PV[0],b=py-PV[1];return[PV[0]+a*cos(A)-b*sin(A),PV[1]+a*sin(A)+b*cos(A)];},tuck=sg(.04,.24,u),out=mode==='out'?0:sg(.74,.94,u);
   s.hp=mix(mix(.6,1,tuck),.25,out);
   s.feet=[0,1].map(i=>{const a=[-20+i*20,H+12],b=TB(-30+i*9,-25+i*1),c=[20+i*17,H-9+(1-sg(.93,1,u))*-8];const z=mode==='in'?1:tuck;return[mix(mix(a[0],b[0],z),c[0],out),mix(mix(a[1],b[1],z),c[1],out),mix(mix(48,62,z),-22,out)];});
   if(u>.93){const v=sg(.93,1,u);s.feet=s.feet.map((f,i)=>[mix(f[0],BX[i]+9,v),mix(f[1],H,v),mix(f[2],-6,v)]);}
   label=to>.5?'起飞，拍得最急':fl>.35?'立起身子减速':glA>.5?'滑翔':'平飞';if(mode==='out')label=to>.5?'起飞':'飞走了';if(mode==='fall')label='吓一跳，扑着翅膀落下来';s.off=1;return s;}
  t-=T1;V.still=0;{const s=stand(),x=x1,C=13;me.x=x1;me.y=y1;label='落地，收翅膀';setWing(1);
   const a=ease(t/.12),b=sg(.12,.42,t),dn=a*(1-b);s.p=[x,y1];s.gl=H-C*dn;s.th=mix(mix(-15*P.br/100,13,a),-2.5,b);s.hc=[mix(mix(35,40,a),36,b),mix(mix(-113,-106,a),-110,b)];s.R=mix(4,0,a);s.F=cl((t-.05)/.40);s.w=.93;s.an=mix(58,38,sg(0,.3,t));s.ts=mix(98,14,sg(.05,.45,t));s.tt=mix(10,2,sg(0,.4,t));s.tail=mix(26,-3,sg(.05,.35,t))-7*dn;s.hp=mix(.25,1,a);
   s.feet=BX.map((f,i)=>[f+9*(1-sg(.0,.10,t)),s.gl,-6*(1-a)]);return s;}
 },end(){if(mode==='out'){me.out=1;me.x=x1;}else{me.x=x1;me.y=y1;}rest=T+rnd(900,1700);}};}
// 换动作时把身体各处的角度用 0.16 秒接过去，不突然跳
let prv=null,from=null,sT=0,sL='';const KS2=['th','tail','ts','tt','R','an','hp'];
function soft(s){const st=job?(s.off?(label==='蹬地'?'p':'f'):label==='落地，收翅膀'?'l':'g'):'i';if(prv&&st!==sL&&prv.sx*s.sx>0){from=prv;sT=T;}sL=st;const raw={...s,hc:[...s.hc]};
 if(from){const u=ease((T-sT)/(st==='p'?60:170));if(u>=1)from=null;else{for(const k of KS2)s[k]=mix(from[k],s[k],u);s.hc=[mix(from.hc[0],s.hc[0],u),mix(from.hc[1],s.hc[1],u)];}}prv={...s,hc:[...s.hc]};return s;}
