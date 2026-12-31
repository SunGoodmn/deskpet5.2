// ================== 冬天装进世界（5.0） ==================
// 雪、冰、雪人、霜这些零件一次只管一块屏幕：每块屏幕一份（mkWinter），放在 WS 里；use(i) 换屏幕时，全局的 Snow、Ice、Win…… 跟着换。
// 这里管：什么时候结霜、落叶、下雪、开春；菜、蜗牛、蜂巢、水坑怎么交接；乌鸦冬天的日程；鼠标；存档。
const Wn=(()=>{const abs=Math.abs,max=Math.max,min=Math.min,hyp=Math.hypot,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},THICK={thin:1.2,mid:2.5,thick:5};
let on=0,cap=0,thick='mid',Y=null,drag=null;
const each=f=>{const f0=F;for(let i=0;i<scr.length;i++){if(!WS[i])continue;use(i);f(WS[i],i)}use(f0)};
// 这个冬天的账：c 冻到几成，fa 叶子落了几成，nx 下一场雪，spr 还欠几次温泉
const fresh=()=>({c:0,c0:0,fa:0,snows:0,nx:0,pond:Math.random()<.6?rnd(150,330):-1,puddle:0,spr:[],big:Math.random()<.5?1:0,cw:rnd(60,540),wake:0,sow:0,gone:0,leafT:0});
function build(){WS=scr.map(()=>null);scr.forEach((s,i)=>{const w=WS[i]=mkWinter();w.id=s.id;w.map=new Map();w.manT=0;w.Snow.init(s.w,s.h);w.Snow.conf({thick:THICK[thick]});w.Man.low=rnd(4,6);w.crow=p=>me.sc===i&&!me.out?WinAct.land(p):0;w.hit=(x,y)=>me.sc===i&&!me.out&&cap&&snap&&!snap.phi&&abs(x-snap.p[0])<17&&y>snap.p[1]-54&&y<snap.p[1]-8&&WinAct.bonk();w.Fr.hooks.said=t=>{if(/乌鸦|雪人/.test(t))log('冰溜子'+t)}});use(F)}
// ---------- 菜：冻住的菜归这里画 ----------
const optOf=p=>{const o=PM.opt(p);o.w=Math.round(p.w*44)/44;o.fallen=Math.round((p.fa||0)*9)/9;o.rel=p.w>.45?1.01:0;delete o.sun;delete o.mouth;delete o.flex;delete o.lost;return o};
const boxOf=p=>{const u=p.b>0?292:133,h=p.b>0?128:105;return p.wall?{x:p.wall>0?-1:-(h+26),y:-(u+20),w:h+27,h:u+20+(PM.isCorner(p)?0:46)}:{x:-h,y:-u,w:2*h,h:u+8}};
const render=(o,wall,b)=>g=>{g.save();if(wall){g.beginPath();g.rect(b.x+(wall>0?1:0),b.y,b.w-1,b.h);g.clip()}Cabbage.drawPlant(g,o);g.restore()};
let bakeT=0;
function plantsSync(w,i,d){const m=w.map;for(const[p,t]of m)if(!plants.includes(p)||p.sc!==i||!p.fz){m.delete(p);Fr.list=Fr.list.filter(q=>q!==t)}
 for(const p of plants){if(p.sc!==i)continue;
  if(p.fz&&(PM.doomed(p)||!E.veg)){p.fz=0;continue}
  if(!p.fz){if(Se.ph=='out'||p.mode!='grow'||p.cut||p.L||p.sk||EP===p||p.wt>0||PM.held===p||PM.press&&PM.press.p===p||!E.veg)continue;if(sn.goal===p){sn.goal=null;SB.k.goal=null}p.fz=1;p.w0=p.w;p.fa=p.fa||0;if(!(p.b>0))p.ns=1}
  let t=m.get(p);const[x,y]=PM.pos(p);
  if(!t){const o=optOf(p),b=boxOf(p);t=Fr.add({x,y:p.wall?y:GY,box:b,q:3,wall:p.wall,snow:!p.wall||PM.isCorner(p),mx:p.b>0?17:7,o:JSON.stringify(o),render:render(o,p.wall,b)});t.fr=p.w>.8?1:0;if((p.fa||0)>=1){Fr.hang(t);t.hv=1}m.set(p,t)}
  t.x=x;t.y=p.wall?y:GY}
 // 样子变了才重画，一帧最多一棵
 if((bakeT-=d)<0)for(const[p,t]of m){const o=JSON.stringify(optOf(p));if(o===t.o)continue;bakeT=.05;t.o=o;t.render=render(JSON.parse(o),p.wall,t.box);Fr.bake(t);if((p.fa||0)>=1){Fr.hang(t);t.hv=(t.hv||0)+1}break}
 const L=[...m.keys()].filter(p=>!p.wall).map(p=>PM.pos(p)[0]);Man.plant=L.length?{x:L.reduce((a,v)=>!Man.m||abs(v-Man.m.x)<abs(a-Man.m.x)?v:a),own:1,all:L,wide:34}:null}
// 一块没东西的空地
const freeX=(r,w)=>{const B=[];for(const[p]of w.map)if(!p.wall)B.push([PM.pos(p)[0],40]);for(const b of w.Snow.w.balls.list)B.push([b.x,b.radius]);for(const p of w.Ice.list)B.push([p.x,p.rx]);if(w.Man.m)B.push([w.Man.m.x,30]);if(w.Win.sprout)B.push([w.Win.sprout.x,30]);let x=ww/2,b=-1;for(let k=0;k<24;k++){const q=rnd(r+30,ww-r-30),g=min(...B.map(v=>abs(v[0]-q)-v[1]),999);if(g>b){b=g;x=q}if(g>r+20)break}return{x,ok:b>r*.6}};
// ---------- 蜗牛：爬到底边缩好，只剩一只壳 ----------
const shellIn=(i,x,y,o={})=>{use(i);const b=Snow.shell(Math.max(20,Math.min(ww-20,x)),y??GY-Snow.hAt(x)-17.2,o.vx||0,0,o.a||0,o.c||0);b.fl=o.fl||1;b.cr=o.cr||0;return b};
function snailWinter(){if(sn.st=='gone'||C.mt||['held','air'].includes(sn.st))return;const now=Y.snows>0,big=sn.k>.4&&!sn.naked&&sn.g>.99;
 if(sn.br&&(SB.pressed||SB.k.st!='crawl'&&SB.k.st!='shell'))return;
 if(!big){if(sn.br&&straight()){take();to('sinkS')}return}
 if(now){if(sn.br){if(!straight()&&SB.k.st=='crawl')return;take()}const i=sn.sc,z=sn.surf===2?[sn.x,18]:sn.surf===1?[18,sn.y]:sn.surf===-1?[scr[i].w-18,sn.y]:[sn.x,null];const f=sn.fl;sn.st='gone';sn.br=0;sn.goal=null;shellIn(i,z[0],z[1]==null?null:min(z[1],scr[i].h-40),{fl:f});log(z[1]==null?'蜗牛缩进壳里过冬了':'蜗牛来不及爬下来，壳掉进雪里，没碎');return}
 if(Y.c<.12)return;
 if(sn.br&&straight()&&SB.k.st=='crawl'){if(sn.surf===0&&Y.c>.3&&sn.x>40&&sn.x<ww-40){sn.goal=null;take();to('sunIn',{pre:1e9});log('蜗牛在底边缩好，准备过冬')}else if(sn.surf!==0&&!SB.k.goal){sn.goal=null;const s=scr[sn.sc],x=sn.surf===2?max(120,min(s.w-120,sn.x)):sn.surf===1?150:s.w-150;SB.goTo(sn.sc,0,s.x0+x,s.y0+s.h,()=>{SB.k.goal=null})}}
 else if(!sn.br&&sn.st=='sunIn'&&sn.pre>0&&sn.t>4&&!sn.done1){const i=sn.sc,x=sn.x,f=sn.fl;sn.st='gone';shellIn(i,x,null,{fl:f})}}
function wakeSnail(){if(sn.st!='gone'||!E.snail)return;let hit=null;each((w,i)=>{const b=!hit&&Win.shells().find(b=>Win.bare(b)&&abs(b.vx)<5&&!b.held);if(b)hit=[w,i,b]});if(!hit)return;const[w,i,b]=hit;w.Snow.w.balls.remove(b);spawnS();use(i);Object.assign(sn,{sc:i,k:.55,kk:.55,x:Math.max(40,Math.min(ww-40,b.x)),y:GY,fl:b.fl||1,flv:b.fl||1,e:0,pop:1,cr:0,wr:((b.angle*DEG)%360+540)%360-180});sn.rot=sn.wr*sn.fl;to('out');log('蜗牛探出头来，冬天过去了');cnt('蜗牛醒来')}
// ---------- 蜂巢 ----------
function hiveIn(){const N=Bz.N;if(!N||N.hold||!['live','new'].includes(N.st))return;if(N.size<.5||N.st=='new'){Bz.leave('巢不到一半大，蜜蜂搬走了');return}holdHive()}
function holdHive(o={}){const N=Bz.N,i=N.sc;use(i);N.hold=1;for(const b of Bz.list)if(b.kind=='guard')b.end=1;Hw.init(N.x,{size:max(.5,N.ds),co:N.co||0,dh:N.dh});return Hw}
const hiveW=()=>{const N=Bz.N;return N&&N.hold&&WS[N.sc]&&WS[N.sc].Hw.n?WS[N.sc]:null};
function hiveOut(w){const N=Bz.N;if(w.Hw.n)w.Fr.list=w.Fr.list.filter(t=>t!==w.Hw.n.t1);w.Hw.clear();if(N){N.hold=0;N.hT=0;N.next=4}}
// ---------- 进和出 ----------
function begin(quick){on=1;Y=fresh();build();Rn.stop();Frog1.leave(1);for(const v of Cr.list)v.gone1=1;cap=0;Y.hold=0;log('开始结霜了');if(quick)deep()}
function deep(){Y.c=1;Y.fa=1;Y.snows=1;Y.cw=min(Y.cw,30);const n=scr.length;for(const p of plants)if(p.mode=='grow'&&!p.cut&&!p.L&&!p.sk&&EP!==p&&p!==PM.held){p.fz=1;p.w=.87;p.fa=1;if(!(p.b>0))p.ns=1}
 each((w,i)=>{Fr.cold=1;plantsSync(w,i,9);for(const t of Fr.list)t.fr=1;Snow.lay(1);bury(w,i);w.manT=rnd(5,40)});snailWinter();const h=Bz.N;if(h&&['live','new'].includes(h.st)){if(!h.hold)hiveIn();const w=hiveW();if(w){w.Hw.start();w.Hw.set(rnd(.4,1.3))}}
 if(Y.puddle||Y.pond>0){Y.pond=-1;const i=Math.random()*n|0;use(i);const q=freeX(60,WS[i]);if(q.ok&&!Ice.list.length)Ice.add('pond',q.x,{st:'ice'})}}
// 地上的种子埋进雪里；一颗没有也埋几颗，开春才有东西发芽
function bury(w,i){const L=seeds.filter(s=>s.sc===i&&s.stuck&&!s.wall&&!s.end&&!s.gone);for(const s of L)s.gone=1;const X=[];if(Hide.H.on&&!Hide.Hl.fade&&Hide.Hl.sc===i){X.push(Hide.Hl.x);Hide.clear()}for(const s of L)if(X.every(x=>abs(x-s.x)>34))X.push(s.x);const n=3+(Math.random()*3|0);for(let k=0;k<60&&X.length<n;k++){const x=rnd(40,ww-40);if(X.every(v=>abs(v-x)>46))X.push(x)}Win.seeds=X.map(x=>({x,st:0,s:Math.random()}));}
function unfreeze(p){p.fz=0;p.list=[];p.rel=0;p.air=0;p.rm=0;if(p.b>0){p.b=1;p.t=1;p.h=1;p.mat=p.blo=p.rip=1;p.w=.87}else{p.mode='dead';p.w=.87}if(p.w0!=null&&Y&&Y.c1<.45){p.w=max(p.w0,.02);if(p.mode=='dead')p.ns=1}}
function finish(){each((w,i)=>{// 剩下的种子、没用掉的发芽点，变回平常的种子一起抽签
  const X=[...Win.seeds.filter(s=>!s.st).map(s=>s.x),...Win.poops.filter(p=>p.sow).slice(-3).map(p=>p.x)];for(const x of X)seeds.push({sc:i,x,y:GY,l:Math.random()<.4,stuck:1,wall:0,age:0,r:0,ph:rnd(0,6)});
  const s=Win.sprout;if(s&&!s.dead&&PM.alive(i)<2){const p=PM.mk({kind:'cabbage',t:.16});p.sc=i;PM.setGround(p,s.x);plants.push(p);log('熬过冬天的塔菜，接着长')}
  if(hiveW()===w)hiveOut(w);for(const b of Win.shells())if(sn.st=='gone'&&E.snail){wakeSnail();break}});
 if(seeds.length)batch++;for(const p of plants)if(p.fz)unfreeze(p);if(!me.out&&cap){if(C.m!='b'){WinAct.stop();if(!job||!job.pl){halt();clean();me.y=GY}}}poolOff();WinAct.stop();lift=0;cap=0;on=0;WS=[];Y=null;drag=null;C.poopAt=clk+rnd(120,240);C.big=clk;log('冬天过去了')}
// ---------- 下雪的安排 ----------
const snowing=()=>WS.some(w=>w&&w.Snow.S);
function snowOn(o={}){const all1=o.all??(!Y.snows||(QW.snow?Dist.pick(QW.snow)==1:pick(30))),q=WS[0].Snow.roll(),life=o.life||dz('snowl',180,360),i0=o.sc??Math.random()*scr.length|0;each((w,i)=>{if(all1)Snow.start({kind:'all',size:Y.snows?q.size:max(.45,q.size),life:Y.snows?life:max(280,life)});else if(i===i0){Snow.start({kind:pick(60)?'drift':'pop',size:q.size,wide:min(q.wide,ww/50*.95),puff:q.puff,life})}});
 if(!Y.snows){each(bury);const w=hiveW();if(w&&w.Hw.n.st=='work')w.Hw.stop()}Y.snows++;Y.nx=dz('snowg',480,900);cnt('下雪');log(all1?'下雪了，整条底边一起下':'飘来一片雪')}
function season(d){const t=Se.left,ph=Se.ph;
 if(ph=='in'){Y.c=max(Y.c,cl(1-t/600));if(!hiveW()&&!Y.hv&&Y.c>.01){Y.hv=1;hiveIn();const w=hiveW();if(w)w.Hw.start()}}
 else if(ph=='on'){Y.c=1;if(!Y.on1){Y.on1=1;const n=1+(Math.random()<.5?1:0),T1=t;for(let k=0;k<n;k++)Y.spr.push(rnd(.18+.36*k,.18+.36*k+.3)*T1)}
  if(Y.fa<1){const o=Y.fa;Y.fa=min(1,o+d/110);if(!o)log('枯叶一片片落下来');each(w=>{for(const[p,t1]of w.map){p.fa=Y.fa;if(Math.random()<d*(p.b>0?.16:.08)){const L=t1.sc.led,l=L[Math.random()*L.length|0];if(l)Fr.leaf(t1.x+l.x,t1.y+l.p[0],p.wall?.8:1)}}})}
  else if(!Y.snows)snowOn();
  else if(!snowing()&&(Y.nx-=d)<=0)snowOn();else if(snowing())Y.nx=max(Y.nx-d,120);
  Y.spr=Y.spr.map(v=>v-d);if(Y.spr.length&&Y.spr[0]<0){Y.spr.shift();spring()}}
 else if(ph=='out'){if(!Y.c1){Y.c1=max(.01,Y.c);log('开春了，雪慢慢化');each(w=>{Snow.stop();Snow.few=0;Man.melt();Ice.thaw()});const w=hiveW();if(w){if(w.Hw.n.st=='work')w.Hw.stop();w.Hw.gnaw()}}Y.c=Y.c1*cl(t/300);
  const m=(300-t)/250;each(w=>{Fr.thaw(d*(m>.9?3:1)*.42,m);for(const b of[...Snow.w.balls.list]){if(b.held)continue;const a0=b.core||0,a=b.area-(b.area-a0)*d*.02*max(0,m*2)-(b.area>a0?d*3:0);if(!b.core&&a<24)Snow.w.balls.remove(b);else if(b.area>a0+1)SnowCore.setBallArea(b,max(a0,a))}});if(t<70&&!Y.wake&&m>.6){Y.wake=1;wakeSnail()}if(Y.wake&&t<40&&Y.wake<2&&sn.st=='gone'){Y.wake=2;wakeSnail()}}}
function spring(force){const L=scr.map((_,i)=>i).filter(i=>WS[i].Ice.list.length<2).sort(()=>Math.random()-.5);if(force&&!me.out&&L.includes(me.sc))L.unshift(me.sc);for(const i of L){use(i);const q=freeX(120,WS[i]);if(!q.ok&&!force)continue;const p=Ice.add('spring',q.x);if(p){log('有一处雪化开，要冒温泉了');cnt('温泉');return true}}return false}
// ---------- 每一步 ----------
function step(d){const is=Se.k==='winter';if(is&&!on)begin();if(!is&&on){finish();return}if(!on)return;
 if(WS.length!==scr.length){build();each((w,i)=>{Fr.cold=Y.c})}
 if(!resting&&!Rite.on)season(d);
 if(Y.c>0&&Se.ph=='in'&&Nt.Pd.st&&!Nt.Pd.ghost&&!Nt.Pd.busy&&Nt.Pd.g>.35){const P=Nt.Pd;use(P.sc);const p=Ice.add('pond',P.x,{wide:P.w,st:'freeze'});if(p){Object.assign(p,{rx:Nt.RX(),h:Nt.HT(),a:[...P.a]});p.dust=new Float32Array(Math.floor(p.rx)+2);p.shine=new Float32Array(p.dust.length);Y.pond=-1;log('水坑冻住了')}P.st=0;P.g=0}
 else if(Y.pond>0&&Se.ph=='in'&&!resting&&(Y.pond-=d)<=0){Y.pond=-1;const i=Math.random()*scr.length|0;use(i);const q=freeX(120,WS[i]);if(q.ok)Ice.add('pond',q.x)}
 if(!resting&&Se.ph!='out'){const f0=F;use(sn.sc||0);snailWinter();use(f0)}if(sn.st!='gone'&&sn.wr&&!sn.br){sn.wr*=Math.exp(-d*2.4);sn.rot=sn.wr*sn.fl;if(abs(sn.wr)<.5){sn.wr=0;sn.rot=0}}
 const idle5=idleT>300,cold=ss(0,1,Y.c),few=Se.ph=='on'&&Y.snows>0&&!snowing()&&!resting;
 {const f0=F;use(me.sc||0);WinAct.Pp.step(d);use(f0)}
 each((w,i)=>{const s=scr[i];if(s.w!==Snow.W||s.h!==Snow.H)Snow.init(s.w,s.h);
  Fr.cold=cold;Fr.warm=Se.ph=='out'?1:0;Snow.few=few?1:0;Snow.idleOn=idle5&&Snow.S&&Snow.S.t<Snow.S.life+600?1:0;if(resting&&Snow.S)Snow.stop();
  for(const[p]of w.map){if(Se.ph=='in')p.w=max(p.w0||0,.87*ss(.12,.95,Y.c-(PM.pos(p)[0]/ww-.4)*.12));else if(Se.ph=='on'){p.w=.87;if(Y.fa>=1)p.fa=1}}
  plantsSync(w,i,d);
  const ml=mouse[0]-OX,my=mouse[1]-OY,near=ml>-60&&ml<ww+60&&my>GY-420&&my<GY+60;Man.ptr=near?[ml,my]:null;
  if(drag&&drag.i===i){if(drag.who=='man')Man.move(ml,my);else if(drag.who=='snow'){if(drag.tap&&hyp(ml-drag.x,my-drag.y)>5)drag.tap=null;if(!drag.tap)Snow.move(ml,my)}}
  if(Hw.n){Hw.step(d,1);if(Hw.n&&Hw.n.st=='open'&&Hw.n.t>250)hiveOut(w);else if(Hw.n&&Hw.n.st=='shut'&&Ice.list.some(p=>p.st=='mist'&&!p.vis&&p.t>12)){const p=Ice.list.find(p=>p.st=='mist'&&!p.vis&&p.t>12);p.vis=1;if(abs(p.x-Hw.n.x)<900&&Hw.trip(()=>[p.x,GY-44]))log('旁边冒了温泉，蜜蜂出来转一圈')}}
  Fr.step(d,1);Ice.step(d,1);Snow.step(d);Win.step(d,1);Man.step(d);
  // 雪人：雪够厚了，过一阵自己来；每块屏幕最多一个
  if(Se.ph=='on'&&Y.snows&&!resting&&!Man.m&&!Man.busy&&!w.manOn&&!Snow.men.size){if(!w.manT)w.manT=rnd(150,480);if((w.manT-=d)<=0){if(Man.midAvg()>4){w.manOn=1;manCome(w)}else w.manT=40}}
  const D=Win.poops.filter(p=>p.sow);if(D.length>3)D[0].sow=0});}
function manCome(w,k){const q=freeX(70,w);if(k==null&&Y.big){Y.big=0;k='heap'}Man.spawn(k=='heap'?'heap':'make',{x:Math.max(90,Math.min(ww-90,q.x))});cnt('雪人来');log(k=='heap'?'雪堆越堆越高，里头爬出来一个雪人':'地上拱出来一个小雪球，自己堆成了雪人')}
// ================== 乌鸦的冬天 ==================
let pool=null,nap=0,ft=[1,1],bl=null,lj=null,blT=0,todo=null,gap=0,did={},wT=0;
const warm=()=>Ice.list.find(p=>p.kind=='spring'&&p.op>.98&&p.g>.95&&(p.st=='mist'||p.st=='lift'));
// 洗澡、喝水认的是平时那个水坑：把温泉假扮成它，画还是温泉自己画
function poolOnn(p){pool=p;Object.assign(Nt.Pd,{ghost:1,sc:me.sc,x:p.x,w:p.rx/25,w0:0,h:p.h,g:1,st:2,t:0,dur:1e9,seen:1,busy:0,a:p.a,rp:[],fast:1})}
function poolOff(){if(!Nt.Pd.ghost)return;Object.assign(Nt.Pd,{ghost:0,st:0,g:0,busy:0,rp:[]});if(pool)pool.busy=0;pool=null}
const idle=t=>J(t,(u,t1,s)=>{msg='站着看看';body(s,UP);const k=sin(u*PI*2);s.ps=(k>0?-40:55)*abs(k);s.ey=.3});
const wallOK=()=>PM.solid(me.x>ww/2?-1:1,GY-60)&&PM.solid(me.x>ww/2?-1:1,GY-300)&&GY>330;
const goOut=()=>[()=>{const d=me.x>ww/2?1:-1;return d!==face?flip(d):null},()=>{bye('飞走了');return wrapF(fly(face>0?ww+110:-110,GY-240,'out'),'飞走了')}];
const land1=()=>[()=>{const hi=WinAct.on;if(!hi)return null;const x=inW(hi=='wall'?(me.x>ww/2?ww-100:100):me.x+face*70);WinAct.stop();if(hi=='wall')face=me.x>ww/2?-1:1;return wrapF(fly(x,GY,'stand'),'飞下来')},()=>{me.y=GY;return null}];
const PL={bath1:()=>PL.snow(),dig:()=>Win.live().length?WinAct.planDig():[],snow:()=>{C.bathAt=clk;cnt('雪浴');return WinAct.planBath()},sleep:()=>{nap=rnd(150,320);WinAct.Q.wall=wallOK()?60:0;return[()=>{WinAct.sleepy=1;return null},...WinAct.planSleep()]},wall:()=>{if(!wallOK())return[];nap=rnd(150,320);return WinAct.planWall()},man:()=>Man.m&&Man.m.free&&Man.m.hd.st=='on'?WinAct.planMan():[],shell:()=>Win.shells().length?WinAct.planShell():[],poop:()=>{C.poopAt=clk+rnd(140,280);cnt('拉屎');return WinAct.planPoop()},slip:()=>IceAct.planSlip(),glide:()=>IceAct.planGlide(),peck:()=>IceAct.planPeck(),
 drink:()=>{const p=warm();if(!p)return[];poolOnn(p);return[...Bath.drink(),()=>{poolOff();return null}]},bath:()=>{const p=warm();if(!p)return[];C.bathAt=clk;poolOnn(p);return[...Bath.plan(),()=>{poolOff();return null}]},go:goOut};
const LOGS={dig:'乌鸦刨开雪找种子',snow:'乌鸦在雪里洗澡',sleep:'乌鸦睡着了，雪慢慢积在背上',wall:'乌鸦飞到墙上去睡',man:'乌鸦飞到雪人头上',shell:'乌鸦去啄蜗牛壳',slip:'乌鸦踩到冰上',glide:'乌鸦在冰上慢慢滑',peck:'乌鸦凿冰',drink:'乌鸦喝温泉水',bath:'乌鸦泡温泉'};
function think(){poolOff();WinAct.stop();me.y=GY;C.act='';
 if(C.off){C.off=0;return goOut()}
 if(todo){const k=todo;todo=null;const L=PL[k]();if(L&&L.length){LOGS[k]&&log(LOGS[k]);return L}}
 if(resting)return[()=>idle(rnd(4,8))];
 if(clk>C.poopAt)return PL.poop();
 if(C.stay<=0)return goOut();
 if(clk>gap){const L=[],add=(k,w,n=1)=>{if((did[k]||0)<n)for(let i=0;i<w;i++)L.push(k)},ice=IceAct.onIce(),dp=Win.avg(me.x,60);
  if(Win.live().length>1&&dp>3)add('dig',3,2);else if(Win.live().length==1)add('dig',1);if(clk>C.bathAt+1500){if(warm())add('bath',5);else if(dp>5)add('snow',3)}if(warm())add('drink',3);if(clk>wT+90)add('sleep',Snow.S?4:2);
  if(Man.m&&Man.m.free&&Man.m.nose&&!Man.m.pass)add('man',2);if(Win.shells().some(b=>Win.bare(b)))add('shell',2);if(ice){add('glide',1);add('peck',1);add('slip',C.stay<60?2:0)}
  const k=L[Math.random()*L.length|0];gap=clk+rnd(14,40);if(k){did[k]=(did[k]||0)+1;const P=PL[k]();if(P&&P.length){LOGS[k]&&log(LOGS[k]);return P}}}
 const r=Math.random();if(r<.45)return[()=>idle(rnd(2,4.5))];if(r<.75)return[()=>WinAct.look(['左右看看','歪头看看雪','听听动静'][Math.random()*3|0],Math.random()<.5?-1:1,rnd(1,1.7))];
 const x=inW(me.x+(Math.random()<.5?-1:1)*rnd(60,190));return[...goSide(x,x>=me.x?1:-1,'在雪上走走停停'),()=>idle(rnd(1,2.4))]}
function come(sc){const j=sc??Math.random()*scr.length|0;use(j);did={};C.off=0;cnt('来');log('乌鸦飞来了');seq=[()=>{use(j);const B=[...Win.shells().map(b=>b.x),...(Win.sprout?[Win.sprout.x]:[]),...(Man.m?[Man.m.x]:[]),...Ice.list.map(p=>p.x)];let x=ww/2,b=-1;for(let k=0;k<14;k++){const q=rnd(ww*.12,ww*.88),g=min(...B.map(v=>abs(v-q)),999);if(g>b){b=g;x=q}if(g>70)break}const e=enter(inW(x),0,j);C.stay=rnd(240,480);wT=clk;gap=clk+rnd(4,14);C.poopAt=clk+rnd(60,200);WinAct.stop();return e}]}
// 接手：等它把手上的事做完；一分半还没完就直接打断
function takeOver(d){if(me.out&&!job&&!seq.length&&!C.tasks.length){cap=1;C.back=0;return true}Y.hold+=d;if(OC.pressed||OC.held)return false;
 if(C.m=='b')return false;if(!job&&!seq.length&&!me.wl||Y.hold>90&&!inAir()){if(Y.hold>90||me.wl)dropCrow(1);clean();if(EP)EP=null;cap=1}
 if(cap){C.tasks=[];C.eat=null;C.fq=0;C.goB=0;me.wl=0;did={};C.stay=min(C.stay,rnd(80,240));gap=clk+4;C.poopAt=max(C.poopAt,clk+20)}return cap}
function crow(d){if(!on||Rite.on||RC)return false;if(!cap&&!takeOver(d))return false;use(me.sc??=0);
 if(me.out&&!job&&!seq.length){snap=null;snapG=null;lift=0;poolOff();if(!resting&&E.crow&&Se.ph!='out'&&(Y.cw-=d)<=0){Y.cw=rnd(300,900);come()}if(!seq.length)return true}
 if(C.m=='b'){brainCrow(d);if(snapG&&snapG.p&&C.m=='b'){const g=groundAt(me.x);lift+=(g-lift)*min(1,d*12);snapG.p=[snapG.p[0],snapG.p[1]-lift*cl(1-(OY+GY-snapG.p[1]-4)/46)]}return true}
 if(!me.out&&!WinAct.on&&OC.pressedFor()>=2000){WinAct.stop();poolOff();dropCrow(1);C.m='b';OC.setSnap(snapG);brainCrow(d);return true}
 if(!me.out&&!resting)C.stay-=d;
 // 睡够了自己醒；雪堆到两毫米是 wincr 里醒
 if(nap>0&&(WinAct.sleepy&&Zz.st==5||WinAct.on=='wall'&&Zz.st==7)&&!resting&&(nap-=d)<=0){nap=0;WinAct.poke()}
 let s,i=0;while(!job&&i++<14){if(!seq.length){if(me.out)break;seq=think()}job=seq.shift()();if(job){job.t=job.rt||0;job.rt=0}}
 if(!job){if(me.out){snap=null;snapG=null;return true}s=stand();s.p=[me.x,me.y]}else{const j=job;j.t+=d;if(j.t>=j.dur){s=j.step(max(0,j.dur),d);if(j.pl&&j.pl.mode=='out')s.p=[-900,-900];V.still=0;job=null;j.end&&j.end()}else s=j.step(j.t,d);if(job===j&&j.dur===0)job=null}
 if(job!==lj){lj=job;bl=snap&&snap.sx*s.sx>0&&abs(snap.p[0]-s.p[0])<30?{...snap,hc:[...snap.hc]}:null;blT=0}blT+=d;if(bl){const u=ease(blT/.11);if(u>=1)bl=null;else{for(const k of['th','tail','ts','R','an','hp','gl'])s[k]=mix(bl[k],s[k],u);s.hc=[mix(bl.hc[0],s.hc[0],u),mix(bl.hc[1],s.hc[1],u)]}}
 const cb=T-cawT;if(cb>=0&&cb<570&&!(s.k>.3)&&!WinAct.sleepy){const k=cb<80?ease(cb/80):cb<430?1-.12*abs(sin((cb-80)/70)):1-ease((cb-430)/140);s.k=k;s.mm=2;s.hc=[s.hc[0]+4.5*k,s.hc[1]-2.5*k]}
 if(pool){pool.busy=Nt.Pd.busy;Nt.Pd.g=pool.g;if(!Ice.list.includes(pool)||pool.op<.9)poolOff()}
 const x=s.p[0],inn=x>0&&x<ww,g=inn?groundAt(x,s.sink):0;lift+=(g-lift)*min(1,d*(s.sink?5:12));s.p=[s.p[0],s.p[1]-lift*cl(1-(GY-s.p[1]-4)/46)];snap=s;WinAct.pile(d,1);
 if(!s.off&&inn&&GY-s.p[1]<30&&!WinAct.on&&s.feet)[0,1].forEach(i=>{const f=s.feet[i],o=s.gl-f[1]<1.2;if(o&&!ft[i])Win.foot(L2W(s,[f[0]+5,0])[0],Math.sign(s.sx)||1,i);ft[i]=o?1:0});else ft=[1,1];
 snapG=s.p[0]<-250&&s.p[1]<-250?null:dress(wsnap(s));return true}
const groundAt=(x,sink)=>Ice.wet(x)?0:max(Ice.up(x),Win.avg(x,9)*(sink?.2:.74));
// ---------- 点乌鸦 ----------
function poke(){use(me.sc);C.ck=C.ck.filter(t=>T-t<1500);C.ck.push(T);if(C.m=='b')return;if(WinAct.poke()){nap=0;return}cawT=T;if(C.ck.length>=3&&!WinAct.on&&!inAir()&&!me.out){C.ck=[];poolOff();const L=!Rite.on;halt();clean();WinAct.stop();me.y=GY;const d=me.x>ww/2?-1:1;log('乌鸦被点烦了，飞走一小段');seq=[()=>d!==face?flip(d):null,()=>wrapF(fly(inW(me.x+d*rnd(150,260)),GY),'烦了，飞走一小段')]}}
// ================== 鼠标 ==================
function hit(){if(!on)return null;const f0=F,i=scrAt(mouse[0],mouse[1]);if(!WS[i])return null;use(i);const x=mouse[0]-OX,y=mouse[1]-OY;let r=null;const low=y>GY-300;
 const b=Snow.w.balls.under(x,y,3);if(b)r={k:'ball',b};else if(low&&Man.can(x,y))r={k:'man'};
 else{const ic=Fr.pickIce(x,y,9);if(ic)r={k:'ice',ic};else{const t=Fr.pick(x,y);if(t&&(t.hive||t.fr>.05||t.ic.length))r={k:t.hive?'hive':'veg',t};else if(low&&Tc.hit(x,y))r={k:'tc'};else if(low&&Snow.can(x,y))r={k:'snow'}}}
 use(f0);if(r)Object.assign(r,{i,x,y});return r}
function down(h,btn){if(btn!='L')return;use(h.i);const{x,y}=h;
 if(h.k=='ice'){h.ic.t.wob=.35;Fr.fall1(h.ic.t,h.ic.i,1);return}
 if(h.k=='veg'){Fr.shake(h.t);cnt('抖冰霜');return}
 if(h.k=='hive'){if(Hw.n.st=='work'||Hw.n.st=='live'){Bz.poke();Hw.n.t1.wob=.6;if(!Bz.N||!['live','new'].includes(Bz.N.st))hiveOut(WS[h.i]);return}if(Hw.n.st=='open')return;Hw.poke();const t=h.t,L=t.ic.filter(i=>i.g>.1).sort((a,b)=>hyp(t.x+a.x-x,a.y-y)-hyp(t.x+b.x-x,b.y-y));for(const i of L.slice(0,2+(Math.random()<.5?1:0)))Fr.fall1(t,i);return}
 if(h.k=='tc'){Tc.shake();return}
 Man.ptr=[x,y];const who=Man.down(x,y)?'man':Snow.down(x,y)?'snow':'';if(who)drag={i:h.i,who,x,y,t:performance.now(),tap:h.k=='ball'&&h.b.core?h.b:null}}
function up(){if(!drag)return;const q=drag;drag=null;if(!WS[q.i])return;const f0=F;use(q.i);const x=mouse[0]-OX,y=mouse[1]-OY;if(q.who=='man')Man.up();else Snow.up(x,y);if(q.tap&&performance.now()-q.t<450&&Snow.w.balls.list.includes(q.tap)){const v=Win.tap(q.tap);if(v)log(v==2?'蜗牛壳被敲碎了':'蜗牛壳裂了一道')}use(f0)}
// ================== 画面数据 ==================
let shellUri='';const uri=()=>shellUri||(shellUri='data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="280" height="280" viewBox="-34.72 -65.72 69.44 69.44">${Snail.svg({e:0,b:0,g:1,ph:0,mv:0,rot:0,sw:0,sniff:0})}</svg>`));
function data(i,v){if(!on||!WS[i]){for(let k=0;k<10;k++)v['w'+k]='';return}const s=scr[i],w=WS[i];v.w0=JSON.stringify([s.x0,s.y0,s.w,s.h,uri()]);v.w1=Snow.packH();v.w2=Snow.packF();v.w3=Snow.packB();v.w4=Man.pack();v.w5=Ice.pack();v.w6=Win.pack();v.w7=Fr.packG();v.w8=Fr.packD();
 const c=cap&&me.sc===i&&!me.out&&snap;v.w9=JSON.stringify([Hw.packB(),c&&!WinAct.on&&!c.off&&lift>3&&!Ice.at(c.p[0])&&GY-c.p[1]<26?1:0,c&&Ice.wet(c.p[0])?Math.round(c.p[0]):null]);
 let u='';if(Win.poops.length||c)u=WinAct.svg(c||null);if(u){if(u[0])v.un+=g2(OX,OY,u[0]);if(c&&u[1])v.fx+=g2(OX,OY,u[1])}const h=Hw.svg();if(h)v.be+=g2(OX,OY,h)}
// ================== 存档 ==================
// 雪厚存成 [个数,值,个数,值…]，值是十分之一单位；正在下的雪不存
const rle=a=>{const L=[];for(const v of a){const k=Math.round(v*5);if(L.length&&L[L.length-1]===k)L[L.length-2]++;else L.push(1,k)}return L},un=L=>{const a=[];if(Array.isArray(L)&&L.length<4e4)for(let k=0;k+1<L.length;k+=2){const n=L[k],v=L[k+1];if(!(n>0&&isFinite(v))||a.length+n>4e4)break;for(let j=0;j<n;j++)a.push(max(0,min(120,v/5)))}return a};
function save(){if(!on)return null;const o={v:1,y:{c:Y.c,c1:Y.c1||0,fa:Y.fa,snows:Y.snows,nx:Math.round(Y.nx),pond:Y.pond,spr:Y.spr.map(Math.round),big:Y.big,cw:Math.round(Y.cw),hv:Y.hv||0,on1:Y.on1||0,wake:Y.wake},scr:{}};each((w,i)=>{const f=Snow.f,m=Man.m,B=Snow.w.balls.list,r=v=>Math.round(v*100)/100;
  o.scr[w.id]={w:ww,d:rle(Array.from(f.depth,(v,k)=>v)),p:rle(f.packed),ice:Ice.list.map(p=>({k:p.kind,x:r(p.x/ww),rx:r(p.rx),h:r(p.h),a:p.a.map(r),st:p.st,t:r(p.t),sd:p.sd})),man:m&&!m.melt&&m.eye?{n:m.rs.length,x:r(m.x/ww),nose:m.nose?1:0}:m?{n:m.rs.length,x:r(m.x/ww),nose:1}:0,mt:Math.round(w.manT),mo:w.manOn?1:0,
   sh:B.filter(b=>b.core).map(b=>({x:r(b.x/ww),a:r(b.angle),cr:b.cr||0,c:r(max(0,b.area-b.core)),fl:b.fl||1})),b:B.filter(b=>!b.core).slice(0,12).map(b=>({x:r(b.x/ww),y:r(b.y),r:r(b.radius)})),se:Win.seeds.filter(s=>!s.st).map(s=>r(s.x/ww)),so:Win.poops.filter(p=>p.sow).slice(-3).map(p=>[r(p.x/ww),r(p.wait)]),pl:Win.sprout?(({x,g,dead,s,bury,hi,wd})=>({x:r(x/ww),g:r(g),dead:r(dead),s,bury:r(bury),hi:r(hi),wd:r(wd)}))(Win.sprout):0};
  if(Hw.n&&hiveW()===w)o.hive={st:Hw.n.st,k:r(Hw.rate()),t:r(Hw.n.t),ex:r(Hw.n.ex)};
  o.ic=o.ic||{};for(const[p,t]of w.map)if(t.ic.length)o.ic[plants.filter(q=>!q.cut&&!['hand','air','sink'].includes(q.mode)).indexOf(p)]=[r(t.fr),t.ic.map(q=>r(q.g)),t.caps.map(q=>r(q.a))]});return o}
function load(o,P0){if(Se.k!=='winter')return;if(Bz.N)Bz.N.hold=0;on=1;cap=me.out?1:0;Y=fresh();build();if(!o||o.v!==1||typeof o.scr!='object'||!o.y){for(const p of plants)if(p.w0==null)p.w0=p.w;if(Se.ph!='in')deep();return}
 const y=o.y;Object.assign(Y,{c:cl(+y.c||0),c1:cl(+y.c1||0),fa:cl(+y.fa||0),snows:Math.max(0,y.snows|0),nx:cl((+y.nx||300)/900)*900,pond:+y.pond||-1,spr:Array.isArray(y.spr)?y.spr.filter(isFinite).slice(0,3):[],big:y.big?1:0,cw:min(900,+y.cw||60),hv:y.hv?1:0,on1:y.on1?1:0,wake:y.wake|0,hold:0});
 each((w,i)=>{const q=o.scr[w.id];Fr.cold=ss(0,1,Y.c);plantsSync(w,i,9);for(const[p,t]of w.map){const v=o.ic&&o.ic[(P0||plants).indexOf(p)];if(Array.isArray(v)){t.fr=cl(+v[0]||0);t.ic.forEach((c,k)=>c.g=cl(+(v[1]||[])[k]||0));t.caps.forEach((c,k)=>c.a=cl(+(v[2]||[])[k]||0));t.had=1}else t.fr=Y.c}
  if(!q){if(Y.snows&&Se.ph=='on'){Snow.lay(1);bury(w,i)}w.manT=rnd(60,300);return}
  const f=Snow.f,D=un(q.d),K1=un(q.p),n=f.columns;for(let k=0;k<n;k++){const j=min(D.length-1,Math.floor((k+.5)/n*D.length));if(j<0)break;f.depth[k]=D[j];f.packed[k]=min(D[j],K1[j]||0);f.firm[k]=f.bonded[k]=f.packed[k]}f.version++;f.awake=true;
  for(const p of(q.ice||[]).slice(0,2)){if(!['melt','fill','mist','lift','freeze','ice','thaw','pool','dry'].includes(p.st))continue;const z=Ice.add(p.k=='pond'?'pond':'spring',cl(p.x)*ww,{wide:max(2,min(9,p.rx/25)),st:p.st=='melt'?0:p.st});if(z){z.h=max(4,min(15,+p.h||9));if(Array.isArray(p.a)&&p.a.length==3&&p.a.every(isFinite))z.a=p.a;z.t=max(0,+p.t||0);z.sd=p.sd|0;if(p.st=='thaw'||p.st=='pool'||p.st=='dry'){z.op=p.st=='thaw'?0:1;z.fog=0}}}
  if(q.man&&Se.ph=='on'){Man.now(cl(q.man.x)*ww,q.man.n==3?3:2);Man.m.nose=q.man.nose?1:0}w.manT=+q.mt||0;w.manOn=q.mo?1:0;
  for(const b of(q.sh||[]).slice(0,3))shellIn(i,cl(b.x)*ww,null,{a:+b.a||0,cr:min(4,b.cr|0),c:max(0,min(900,+b.c||0)),fl:b.fl});use(i);
  for(const b of(q.b||[]).slice(0,12))if(b.r>2&&b.r<60)Snow.w.balls.add(cl(b.x)*ww,min(GY-b.r,max(0,+b.y||GY)),SnowCore.areaForRadius(b.r),0,0);
  Win.seeds=(q.se||[]).filter(isFinite).slice(0,9).map(x=>({x:cl(x)*ww,st:0,s:Math.random()}));Win.poops=(q.so||[]).slice(0,3).map(v=>({x:cl(v[0])*ww,sow:1,wait:+v[1]||60,al:0,t:99,m:1,v:0,d0:0,h:0,st:'thin',art:{w:12,t:9,j:[0,0,0,0,0,0,0,0],n:[],f:1}}));
  if(q.pl&&isFinite(q.pl.g+q.pl.hi+q.pl.wd))Win.sprout={...q.pl,x:cl(q.pl.x)*ww,b:0}});
 if(o.hive&&Bz.N&&['live','new'].includes(Bz.N.st)&&!['gone','open'].includes(o.hive.st)){holdHive();const n=Hw.n,k=cl(+o.hive.k||0);if(o.hive.st=='shut'||o.hive.st=='gnaw'){Hw.set(k);if(Se.ph=='out')Hw.gnaw();Hw.step(.001,1);const t=Hw.n.t1;t.fr=1;t.k=1;for(const q of t.ic)q.g=.7}else{Hw.start();if(n.st=='work'){n.ex=max(.5,min(2,+o.hive.ex||1));n.t=max(0,+o.hive.t||0);n.L.forEach((p,j)=>p.k=j<k*n.L.length?1:0);n.dirty=1}}}use(0)}
return{step,crow,poke,hit,down,up,data,save,load,think,warm,spring,snowOn,finish,get on(){return on},get cap(){return on&&cap},get Y(){return Y},get pool(){return pool},
 set thick(k){if(!THICK[k])return;thick=k;each(()=>Snow.conf({thick:THICK[k]}))},get thick(){return thick},
 reset(){if(on){poolOff();for(const p of plants)p.fz=0}on=0;cap=0;WS=[];Y=null;drag=null;lift=0;nap=0;todo=null;WinAct.stop()},
 drop(){drag=null;nap=0;todo=null;poolOff();WinAct.stop();lift=0},
 can:k=>{if(!on||resting)return false;const i=me.out?0:me.sc,f0=F;use(i);const h=!me.out&&cap&&C.m=='w';let r=false;switch(k){case'deep':r=Se.ph=='in'||Se.ph=='on'&&!Y.snows;break;case'snow':r=Se.ph=='on'&&!snowing();break;case'stop':r=snowing();break;case'spring':r=Se.ph=='on'&&WS.some(w=>w.Ice.list.length<2);break;case'man':r=Se.ph=='on'&&Y.snows>0&&WS.some(w=>!w.Man.m&&!w.Man.co);break;case'sweep':r=WS.some(w=>w.Man.m&&w.Man.m.free);break;case'go':r=h&&!WinAct.on;break;case'come':r=E.crow&&me.out&&!seq.length&&Se.ph!='out';break;case'dig':r=h&&Win.live().length>0;break;case'wman':r=h&&!!Man.m&&!!Man.m.free;break;case'shell':r=h&&Win.shells().length>0;break;case'warm':r=h&&!!warm();break;case'ice':r=h&&!!IceAct.onIce();break;case'wall':r=h&&wallOK();break;default:r=h}use(f0);return r},
 do(k){const go=k=>{todo=k;if(WinAct.on){if(job&&job.pl)seq=[];else{job=null;seq=land1()}}else if(WinAct.sleepy&&Zz.st>=3)WinAct.poke();else if(job&&!job.pl&&snap&&!snap.off&&GY-snap.p[1]<lift+14){me.x=inW(snap.p[0]);me.y=GY;job=null;seq=[];clean()}else seq=seq.slice(0,0)};switch(k){case'deep':Se.skip();if(!Y.on1){Y.on1=1;Y.spr=[rnd(.2,.6)*Se.left]}deep();Y.nx=8;break;case'snow':snowOn();break;case'stop':each(()=>Snow.stop());break;case'spring':spring(1);break;case'man':{const i=WS.findIndex((w,i)=>!w.Man.m&&(me.out||i===me.sc))>=0?WS.findIndex((w,i)=>!w.Man.m&&(me.out||i===me.sc)):WS.findIndex(w=>!w.Man.m);use(i);WS[i].manOn=1;manCome(WS[i]);break}case'sweep':each(()=>{if(Man.m)Man.do('sweep')});break;case'come':come();break;case'wman':go('man');break;case'warm':go(clk>C.bathAt+300?'bath':'drink');break;case'ice':go(['glide','peck','slip'][Math.random()*3|0]);break;default:go(k)}}}})();
