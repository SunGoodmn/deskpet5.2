// ================== 乌鸦踩冰、凿冰（5.0 冬） ==================
// 和 acts.js 一样的写法：用世界里那套 J、body、reach、me、face、GY、S、H
const IceAct=(()=>{const Q={slip:1,flap:2,glide:40,nod:1,peck:4};const per=(t,dt,hz)=>Math.floor(t*hz)!==Math.floor((t-dt)*hz);
const foot=(s,i)=>L2W(s,[s.feet[i][0]+6,0])[0];
// 一踩上去脚底打滑：脚往前窜，身子往后仰 → 慌忙扇翅膀 → 不找平衡了，直接扇着飞走
const slip=(v0=95)=>{const n=Math.max(1,Math.round(Q.flap)),T0=.34,TF=.27*n,x0=me.x,F0=face;const go=t=>v0*S*Q.slip*(1-Math.exp(-t*2.3))/2.3*1.6;return J(T0+TF,(u,t,s)=>{msg=t<T0?'脚底一滑':'站不住，扇着翅膀起飞';
 const a=ease(t/T0),b=cl((t-T0)/TF),c=ease((b-.45)/.55),e=a*(1-.75*c),w=Math.max(0,t-T0*.45);
 body(s,{P:mix(-2.5,-33,e)+7*e*sin(t*17)-8*c,x:36-34*e+5*e*sin(t*15),y:-110+11*e,R:-20*e+9*e*sin(t*17+1)});const hop=7*c*c;s.p=[x0+F0*go(t),me.y-hop];
 const k=e*Q.slip;s.gl=H-7*e+2.5*e*sin(t*21);const gl=s.gl;s.feet=BX.map((q,i)=>[mix(q+k*(24+(i?15:-4)+13*sin(t*22+i*PI)),q-8,c),mix(gl-Math.max(0,9*k*cos(t*22+i*PI)),gl+3,c),mix(-20*k,26,c)]);
 // 翅膀一直扇到离地，最后停在举起来的那一格，正好接上起飞
 const z=ease(w/.16);s.F=mix(1,0,z);s.w=.93+(w/(T0*.55+TF))*n;s.m=1;s.an=mix(46,34,c);setWing(mix(.85,1.08,c));s.ts=mix(14,60,Math.max(e,c*.7));s.tail+=20*e+6*e*sin(t*18);s.ex=.6;s.ey=-.4*c;s.pf=.25*e;s.off=1;
 if(hop<1){Ice.wipe(foot(s,0),5);Ice.wipe(foot(s,1),5)}},()=>{me.x=x0+F0*go(T0+TF);me.lift0=7})};
// 从半空里接着飞：跳过“看准、下蹲、蹬地”
const away=()=>{const right=face>0,y=me.y;me.y-=me.lift0||0;me.lift0=0;const j=wrapF(fly(right?ww+110:-110,GY-240,'out'),'直接飞走了');j.rt=.731;me.y=y;return j};
// 慢慢滑：脚不动，头照走路那样点——头先锁在原地，身子滑过去，再往前一送
const glide=x1=>{const x0=me.x,D0=Math.abs(x1-x0),dir=x1>=x0?1:-1,v=Q.glide,r=.35,dur=D0/v+r,A=11*Q.nod;return J(dur,(u,t,s,dt)=>{msg='慢慢滑过去，头还照走路那样点';const d=t<r?v*t*t/2/r:t<dur-r?v*(t-r/2):D0-v*(dur-t)**2/2/r,m=Math.min(ease(t/r),ease((dur-t)/r),1);
 // 一个周期走 2A/.76：前 76% 头在世界里不动，后 24% 往前送
 const L=2*A/.76*S,ph=d/L,f=ph-Math.floor(ph),h=f<.76?A-f/.76*2*A*1:A-2*A+2*A*ease((f-.76)/.24),lock=f<.76;
 body(s,{P:-3.5+1.2*sin(ph*2*PI),x:36+m*h*.98,y:-109-m*(lock?0:2.2*sin(PI*(f-.76)/.24)),R:lock?0:-3*m});s.p=[x0+dir*d,me.y];s.gl=H;s.feet=BX.map((q,i)=>[q+m*(i?7:-3),H,0]);s.ts=mix(14,24,m);s.tail+=4*m+2*sin(t*2.2)*m;s.ey=.45;s.ex=.3;Ice.wipe(foot(s,0),4);Ice.wipe(foot(s,1),4)},()=>{me.x=x1})};
// 凿冰：歪头看 → 一下一下凿 → 换只眼睛看，凿不穿
// 头的位置一点不动，只把脑袋歪过去，一只眼睛朝下盯着
const peek=(txt,y=1,T1=1.25)=>J(T1,(u,t,s)=>{msg=txt;const e=ease(u*6)*ease((1-u)*6),q=u>.5?ease((u-.5)*9):0;body(s,UP);tilt(s,e*y*mix(1,.62,q*(1-ease((u-.8)*9))));s.ey=.9*e;s.ex=.3*e});
const tilt=(s,k)=>{s.ro=34*k;s.ps=26*k;s.R=9*Math.abs(k)};
const peckAt=()=>{const P=reach(62,H-(Ice.up(me.x)?1.5:0),0,72),R0={P:-7,x:33,y:-112,R:-14};return{P,R0}};
const hew=(n,f=1)=>{const T1=.36,{P,R0}=peckAt();let hits=0;return J(n*T1+.25,(u,t,s,dt)=>{msg='凿冰，只凿出一点白印';const i=Math.min(n-1,Math.floor(t/T1)),w=t-i*T1,v=w/T1;if(t>n*T1){body(s,lerp(P,UP,ease((t-n*T1)/.25)));return}
 const up=i?lerp(P,R0,.62):R0;let q;if(v<.45)q=lerp(i?P:UP,up,ease(v/.45));else if(v<.66)q=lerp(up,P,((v-.45)/.21)**2);else{const b=(v-.66)/.34;q={...lerp(P,up,.11*sin(PI*b)*1.3)};q.R+=5*sin(b*22)*(1-b)}body(s,q);s.ey=.9;s.ll=v>.55&&v<.72?.8:0;s.tail-=6*sin(PI*cl((v-.4)/.4));if(v>.6&&v<.8)s.pf=.12;
 if(hits<=i&&v>=.66){hits=i+1;Ice.chip(inBeak(s,1)[0],f)}})};
const huh=()=>J(1.7,(u,t,s)=>{msg='凿不穿，歪头想了想';const e=ease(u*6)*ease((1-u)*6);body(s,UP);tilt(s,-e*mix(1,-1,ease((u-.5)*8)));s.ey=.7*e;if(u>.47&&u<.53)s.bl=1});
const onIce=()=>{const p=Ice.list.find(p=>p.st=='ice'&&!p.th);return p||null};
const go=(x,txt)=>goSide(inW(x),Math.sign((onIce()||{x}).x-x)||face,txt);
return{Q,slip,glide,hew,peek,huh,onIce,
// 走到冰边上，一脚踩上去滑一下
planSlip(){const p=onIce();if(!p)return[];const d=me.x<p.x?1:-1,e=p.x-d*(p.rx+12);return[...goSide(inW(e),d,'走到冰边上'),()=>{wm='一脚踩上去';return walk(e+d*26)},()=>slip(105),away]},
planGlide(){const p=onIce();if(!p)return[];const d=me.x<p.x?1:-1,a=p.x-d*p.rx*.72,b=p.x+d*p.rx*.74;return[...(Math.abs(me.x-a)>8?goSide(inW(a),d,'走到冰上'):[()=>face!==d?flip(d):null]),()=>glide(b)]},
planPeck(){const p=onIce();if(!p)return[];const d=me.x<p.x?1:-1,a=Math.abs(me.x-p.x)<p.rx*.7?me.x:p.x-d*p.rx*rnd(.1,.5);return[...(Math.abs(me.x-a)>8?goSide(inW(a),d,'走到冰上'):[]),()=>peek('歪头盯着冰看',-1),()=>hew(Q.peck),()=>peek('歪头换只眼睛看',1),()=>hew(Q.peck+1,1.2),()=>huh()]}}})();
