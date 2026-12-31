// ================== 乌鸦淋雨 ==================
// 雨下在哪、多大，由外面每帧告诉它：feel(雨势 0..1, 雨的大小 0..1, 脚下水深)
const Rk=(()=>{let on=0,sz=0,deep=0,t1=0,t0=0,state='',nx=0,WT=60,force=null,saw=0,dryT=0,fl=0;
// 头几滴落在身上：缩一下脖子，抬头看天，眨眨眼
const lookUp=()=>J(2.5,(u,t,s)=>{msg='嗯？抬头看看天';const f=sin(PI*cl(t/.3)),e=ease((t-.32)/.34)*ease((2.5-t)/.4),b=c=>sin(PI*cl((t-c)/.17));body(s,lerp({...UP,x:36-3*f,y:-110+7*f,R:6*f},{P:-9,x:30,y:-111,R:-40},e));s.pf=.25*f;s.ex=.2;s.ey=-.9*e;s.bl=Math.max(s.bl,f,b(1.02),b(1.3),b(1.95));s.ro=(s.ro||0)+7*sin((t-.8)*2.6)*e;s.tail-=4*e});
// 毛毛雨里偶尔甩一下头
const flickH=()=>J(.75,(u,t,s,dt)=>{msg='甩一下头';const e=ease(u*6)*ease((1-u)*4);body(s,lerp(UP,{P:0,x:37,y:-107,R:5},e));s.ro=30*e*sin(t*60);s.ps=20*e*sin(t*60+.6);s.ll=.8*e;if(e>.5&&Math.floor(t*30)!==Math.floor((t-dt)*30))Bath.spray(s)});
const shake=()=>()=>{const j=Bath.shakeOff();return wrapF(j,'羽毛湿透了，猛抖一下')};
const away=()=>{const L=scr.map((_,i)=>i).filter(i=>i!==me.sc);if(L.length&&Math.random()<.7)return[()=>{log('下雨了，乌鸦飞去别的屏幕');return null},...goScreen(L[Math.random()*L.length|0])];const d=me.x>ww/2?1:-1;return[()=>face!==d?flip(d):null,()=>{C.off=0;bye('嫌雨大，飞走了');state='gone';return wrapF(fly(d>0?ww+110:-110,60,'out'),'下雨了，飞走')}]};
const P1=()=>sz<.34?10:sz<.7?35:70;
const plan=k=>k=='look'?[lookUp,()=>{const go=force??Math.random()*100<P1();state=go?'go':'stay';if(go)seq=away();return null}]:k=='go'?away():k=='flick'?[flickH]:k=='shake'?[shake(),()=>{nx=clk+rnd(9,15);return null}]:k=='after'?[()=>wrapF(Bath.shakeOff(),'雨停了，抖干净'),()=>{C.big=clk;if(Math.random()<.5||force===false)seq=Preen.plan();return null}]:[];
const ask=k=>{if(C.fq||me.out||C.act||Zz.st||C.mt||EP||me.wl)return false;C.fq='rain';C.rk=k;return true};
function feel(a,size,h){on=a;sz=size;deep=h}
function step(d){if(me.out){t1=0;return}const w=on>.05;
 if(w){dryT=0;t1+=d;t0+=d}else{dryT+=d;if(dryT>6)t1=0}
 // 睡着了：小雨接着睡；中雨以上，或者脚下积了水，就醒，醒了直接飞走
 if(Zz.st){if(Zz.st<6&&w&&(sz>=.34&&t1>2.2||deep>1.1)){log(deep>1.1&&sz<.34?'脚下积水了，乌鸦醒了':'雨大了，乌鸦被淋醒');Zz.rouse();state='go';C.act='';C.fq='rain';C.rk='go'}return}
 if(w){if(!state&&t1>.5&&ask('look'))state='look';
  if(t1>WT){Bath.soak(Math.min(1,Bath.wet+d*(WT<30?.12:.05)));if(Bath.wet>.75&&clk>nx&&state=='stay'&&ask('shake'))nx=clk+9}
  else if(state=='stay'&&sz<.7&&clk>nx){if(nx&&ask('flick')){}nx=clk+rnd(7,14)}}
 else if(dryT>2.5&&state=='stay'){if(Bath.wet>.35){if(ask('after'))state=''}else state=''}else if(dryT>2.5&&state&&state!='stay'&&!C.act&&!C.fq)state=''}
return{plan,feel,step,get state(){return state},get wet(){return Bath.wet},get t1(){return t1},set force(v){force=v},set WT(v){WT=v},get WT(){return WT},reset(){state='';on=deep=0;t1=t0=nx=0;dryT=9}}})();
