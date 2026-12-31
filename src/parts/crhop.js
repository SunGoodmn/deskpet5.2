// ================== 乌鸦抓蚂蚱（夏、秋） ==================
// 写法同 acts.js：用世界里的 J、body、reach、lerp、inBeak、me、face、GY、S、H。
// 盯住 → 一步步靠近 → 压低 → 一嘴扎下去。没扎中：蚂蚱飞走，它抬头看。扎中：叼在嘴尖蹬腿，甩两下，一抛咽掉。
// h 是蚂蚱：要有 x、y、mark（被盯上，别急着跑）、miss()、grab()、eaten()
const CrHop=(()=>{const PI=Math.PI,sin=Math.sin,Q={hit:55};let miss0=0,T=null,held=0,q=.93;const DX=()=>Math.abs(L2W({p:[0,GY],sx:1,gl:H},[66,0])[0]),HOLD={P:-3,x:37,y:-109,R:2},gone=()=>!T||T.out||T.air;
const tilt=(s,k)=>{s.ro=34*k;s.ps=26*k;s.R=9*Math.abs(k)};
const stare=()=>J(.95,(u,t,s)=>{msg='歪头盯住蚂蚱';const e=ease(u*6)*ease((1-u)*5);body(s,UP);tilt(s,-e);s.ey=.9*e;s.ex=.3*e;if(gone())T&&(T.lost=1)});
const strike=ok=>{let done=0;return J(.78,(u,t,s,dt)=>{const LOW={P:6,x:44,y:-88,R:6},A=reach(Math.abs((T?T.x:me.x)-me.x)/S,H-7,0,74);msg=t<.34?'压低身子':done==2?'叼住了':'扑过去';let p;
  if(t<.34)p=lerp(UP,LOW,ease(t/.34));else if(t<.43)p=lerp(LOW,A,((t-.34)/.09)**1.6);else p=lerp(A,ok?HOLD:{P:-6,x:34,y:-113,R:-8},ease((t-.5)/.26));body(s,p);s.k=t<.34?.05:t<.43?.5:ok?.1:.5*(1-ease((t-.43)/.08));s.ey=.7*(t<.45);s.tail+=8*ease(t/.3)*(1-ease((t-.45)/.2));
  if(!done&&t>=.42){done=ok&&!gone()?2:1;miss0=done==2?0:miss0+1;if(done==2){T.grab();held=1;q=.95}else if(T&&!T.out)T.miss(me.x)}})};
const huh=()=>J(1.5,(u,t,s)=>{msg='扑空了，抬头看它飞走';const e=ease(u*7)*ease((1-u)*6);body(s,lerp(UP,{P:-9,x:31,y:-114,R:-16},e));s.ps=22*sin(t*3)*e;s.ex=.4*e},()=>{if(T)T.mark=0;T=null});
const shake=()=>J(1.25,(u,t,s)=>{msg='叼着，甩两下';body(s,HOLD);const e=ease(u*8)*ease((1-u)*6);s.ps=(s.ps||0)+38*sin(t*17)*e;s.R=(s.R||0)+7*sin(t*17+.6)*e;s.k=.1});
const toss=()=>{const DN={P:0,x:41,y:-103,R:6},UPB={P:-12,x:21,y:-117,R:-34},FW={P:0,x:44,y:-112,R:-20};return J(1.25,(u,t,s)=>{msg=t<.45?'一抛，嘴往前一套':'咽下去';const A=t<.14?lerp(HOLD,DN,ease(t/.14)):t<.27?lerp(DN,UPB,ease((t-.14)/.13)):t<.41?lerp(UPB,FW,ease((t-.27)/.14)):lerp(FW,UP,ease((t-.6)/.5));body(s,A);s.k=t<.24?.1:t<.3?mix(.1,.75,ease((t-.24)/.06)):t<.38?.75:.75*(1-ease((t-.38)/.07));if(t>.27)q=mix(.95,.05,ease((t-.27)/.14));if(t>.42&&held){held=0;T&&T.eaten();T=null}const y=sin(PI*cl((t-.5)/.3));s.hc[1]+=3*y;s.pf=.4*y;s.bl=Math.max(s.bl,.85*y)})};
function plan(h,force){T=h;h.mark=1;held=0;const ok=force??(Q.hit>0&&miss0>0||Math.random()*100<Q.hit),D=()=>{const d=T&&me.x<T.x?1:-1;return d};let d=D();if(T.x-d*DX()<30||T.x-d*DX()>ww-30)d=-d;
 return[...goSide(inW(T.x-d*(DX()+34)),d,'盯上一只蚂蚱，一步步靠过去'),()=>gone()?null:stare(),()=>{if(gone())return null;const x=inW(T.x-d*DX());return Math.abs(x-me.x)<2?null:walk(x)},()=>gone()?huh():strike(ok),()=>held?shake():huh(),()=>held?toss():null,()=>{if(T)T.mark=0;T=null;return null}]}
return{Q,plan,get held(){return held},get T(){return T},pos:s=>s?inBeak(s,q):null,q:()=>q,stop(){if(T){T.mark=0;if(held)T.miss(me.x)}T=null;held=0}}})();
