// ================== 春、夏、秋的总管（5.2，后台这一边） ==================
// 地上的草、蚂蚱、枫叶、草垛、火由画面页（field.js）自己算；这里排日程、管规矩、把“谁在哪”告诉它，再把它报回来的事落实到菜、蜗牛、乌鸦、蜜蜂身上。
// 画面页要是没回音（藏起来了、出错了），日程靠超时照样往下走，不会卡住季节。
const Gn=(()=>{const abs=Math.abs,GK={spring:1,summer:1,autumn:1},KD=['round','square','sheaf'],any1=L=>L[Math.random()*L.length|0],shuf=L=>L.map(v=>[Math.random(),v]).sort((a,b)=>a[0]-b[0]).map(v=>v[1]);
// 这一季平时的几率换成多少（用户调过的，按比例跟着变）
const SR={spring:{hive:[25,45]},summer:{sun:[10,25]},autumn:{pool:[10,3],dig:[20,8],hive:[25,8],sun:[10,20],purple:[25,15]}};
const rl=n=>{const s=SR[Se.k];return s&&s[n]?Math.min(100,RULE[n]*s[n][1]/s[n][0]):RULE[n]};
let sid=0,k=null,sn0=-1,X=new Map(),bye=0,wdt=0,hold=null,hopT=60,frT=60,fb=null,gzT=60,dimv=0,coat=0,Y=null,let1=0,srain=0,bowNow=0,sunFed=0,ashAt=0,wormT=300,beeT=20,mt=0;
const mk=()=>({q:[],P:null,r:null,at:-1e9,blob:null,gb:null,sid:0,n:0,hop:0,a:null});
const S1=i=>{const id=scr[i].id;let o=X.get(id);if(!o)X.set(id,o=mk());return o},rep=i=>{const s=scr[i],o=s&&X.get(s.id);return o&&o.r&&o.r.s===sid&&T-o.at<4000?o.r:null},LIVE={gust:1,bee:1,worm:1,feed:1,leaf:1,bow:1,still:1},ev=(i,n,o)=>{const x=S1(i);if(LIVE[n]&&!rep(i))return;/* 画面藏着：这些过时不候 */if(x.q.length<80)x.q.push([n,o||{}])},all=f=>{for(let i=0;i<scr.length;i++)f(i,S1(i),rep(i))};
const green=()=>!!GK[k],grass=i=>{const r=rep(i);return !!r&&(k=='summer'?r.C>.4:k=='autumn'?r.gn>5:false)},hayN=i=>{const r=rep(i);return r?r.hay||0:0},fires=()=>k=='autumn'&&[...X.values()].some(o=>o.r&&o.r.s===sid&&T-o.at<4000&&(o.r.bl||o.r.ht));
const burnt=()=>k=='autumn'&&[...X.values()].some(o=>o.a&&o.a.burnt),hayUp=()=>k=='autumn'&&scr.some((_,i)=>{const o=S1(i);return hayN(i)>0||o.a&&o.a.go&&!o.a.burnt});
// 有草垛、在烧、刚烧完的三分钟里：乌鸦不来
const noCrow=()=>k=='autumn'&&!let1&&(fires()||hayUp()||Y&&Y.back>0);
// ---------- 抽签 ----------
function vegDeal(i){const w=scr[i].w,nar=w<620,su=k=='summer',nk=su?3+(Math.random()*3|0):Math.round(dz('vegk',2,4,1)),ks=shuf(Wk).slice(0,Math.max(1,Math.min(Wk.length,nk))),n=Math.max(ks.length,su?4+(Math.random()*4|0):Math.round(dz('vegn',3,6,1))-(nar?1:0)),L=[],P=[...plants,...PM.tosses.map(t=>t.p)].filter(p=>p.sc===i&&!p.wall).map(p=>p.f*w);let gap=nar?46:Math.min(150,w/9);
 for(let j=0;j<n;j++){let x=0,c=0;do{x=rnd(.05,.95)*w;if(++c%50==0)gap*=.85}while(c<900&&(P.some(p=>abs(p-x)<80)||L.some(o=>abs(o.u*w-x)<gap)));const m=Math.max(1,Math.min(5,Math.round(dz('fern',1,3,1))));L.push({k:j<ks.length?ks[j]:any1(ks),u:+(x/w).toFixed(4),i:1+(Math.random()*9|0),n:m,gap:+rnd(5.5,9).toFixed(1),hi:Array.from({length:m},()=>+rnd(.78,1.12).toFixed(2)),w:shuf(Array.from({length:m},(_,j)=>Math.round(j*rnd(50,110)+rnd(0,8)))),t:Math.round(rnd(0,60))})}return L}
const Wk=['bracken','shepherd','dandelion','ixeris','fleabane'];
// 一批草捆：一半纯的，一半混着来
function kinds(n){if(n<2||Math.random()<.45)return Array(n).fill(any1(KD));const S=shuf(KD).slice(0,Math.random()<.5?2:3),w=S.map(()=>rnd(.15,1)),t=w.reduce((a,b)=>a+b),L=[];for(let i=0;i<n;i++){let r=Math.random()*t,j=0;while(j<S.length-1&&(r-=w[j])>0)j++;L.push(S[j])}if(new Set(L).size<2)L[0]=S.find(q=>q!=L[0]);return L}
const modeOf=()=>['burst','half','roll'][QW.hay?Dist.pick(QW.hay):Math.random()*3|0];
const deal=(i,o)=>{o.sid=sid;o.r=null;o.q=[];o.n=0;o.blob=null;o.P={k,deal:k=='autumn'&&!Y.grass?[]:Y.grass&&o.P&&o.P.deal?o.P.deal:vegDeal(i),wither:1500};o.gb=null;o.hop=0;o.a=k=='autumn'?{go:Y.grass?0:1,left:Y.grass?0:Math.max(1,Math.round(dz('hayn',4,6,1))),L:null,nx:rnd(40,160),fire:0,tries:0,burnt:0,lit:0,un:0}:null};
function enter(){const pk=k;k=Se.k;sid++;fb=null;hold=null;if(!GK[k]){bye=GK[pk]?110:0;return}bye=0;Y={grass:k=='autumn'&&pk=='summer'?1:0,wind:rnd(60,200),hop:0,n:0,back:0,self:rnd(.45,.8),asked:0,warm:0,snB:0,left0:0};all((i,o)=>deal(i,o));hopT=rnd(60,140);frT=rnd(60,200);gzT=rnd(40,120);if(k!='autumn'){coat=0;Rn.nx=Math.min(Rn.nx,rnd(240,600))}else if(Frog1.here())Frog1.leave()}
// ---------- 落实画面页报回来的事 ----------
const pById=id=>plants.find(p=>p.id===id);
function kill(p){if(!plants.includes(p))return;if(EP===p||p.wt>0){p.wt=0;C.tasks=C.tasks.filter(t=>t.p!==p);if(EP===p)dropCrow()}if(sn.goal===p){sn.goal=null;SB.k.goal=null}if(PM.press&&PM.press.p===p)PM.press=null;plants=plants.filter(q=>q!==p)}
const snCrawl=i=>sn.st!='gone'&&sn.sc===i&&!sn.surf&&!C.mt&&!SB.pressed;
function shoo(t,near){if(me.out||Rite.on||OC.held||OC.pressed||near!=null&&(me.sc!==near||me.wl))return false;use(me.sc);C.back=0;const ok=C.m=='b'?OC.calm()&&!OC.ground().wall:!inAir()&&!C.mt&&!EP&&!C.goB&&!me.wl;if(!ok){C.off=1;return false}if(job&&/飞走/.test(msg))return true;if(C.m=='b')toWorld();else{halt();clean();me.y=GY}cur={...UP};C.tasks=[];const d=me.x>ww/2?1:-1;log(t);seq=[()=>d!==face?flip(d):null,()=>{bye1();return wrapF(fly(d>0?ww+110:-110,Math.max(60,GY-320),'out'),t)}];return true}
const bye1=()=>{cnt('走');C.tasks=[];C.eat=null;C.alone=rnd(180,540)};
const HV={honey(i){Bz.feed(1)},thud(i,o){use(i);for(const p of plants)if(p.sc===i&&!p.wall&&abs(PM.pos(p)[0]-o.x)<220)p.wob=Math.max(p.wob||0,.6)},
 dead(i,o){cnt('草捆压到');if(o.k=='snail'){if(snCrawl(i)){sn.st='gone';sn.goal=null;sn.br=0;C.mt=0;Y.snB=rnd(180,420);log('大草捆砸下来，把蜗牛压没了')}}else if(o.k=='hop'){log('大草捆压到一只蚂蚱')}else if(o.k=='veg'){const p=pById(o.id);if(p){kill(p);log('大草捆把菜压没了')}}else if(o.k=='worm')for(const w of Cr.list)if(w.sc===i&&!w.gone1&&abs(w.x-o.x)<40){w.gone1=1;break}},
 crow(i){if(!me.out&&me.sc===i&&!me.wl)Bz.startle({sc:i,x:me.x-face*20},'有东西飞过来，乌鸦跳开了')},
 hide(i){if(snCrawl(i)&&sn.br&&!sn.naked&&SB.k.st=='crawl'&&straight()){use(i);take();to('sunIn',{pre:7});log('蜗牛缩了一下')}},
 hot(i,o){if(o.k=='snail'&&sn.sc===i){if(coat<.5&&coat+o.v>=.5)log('蜗牛缩在壳里，壳熏黑了');coat=cl(coat+o.v)}},
 scorch(i,o){const p=pById(o.id);if(!p||p.scg)return;p.scg=o.dry||Math.random()>.7?1:.62;p.sco=p.sco||0;if(sn.goal===p){sn.goal=null;SB.k.goal=null}log(o.dry?'枯菜烧着了':p.scg<1?'白菜外叶烤焦了，芯还活着':'菜被火烤死了')},
 fire(i){const a=S1(i).a;if(a){a.lit=1;a.burnt=0;a.go=1}if(!Y.told){Y.told=1;log('着火了');cnt('起火')}Y.back=170;shoo('着火了，乌鸦飞走了');if(Bz.N&&['live','new'].includes(Bz.N.st))Bz.leave('底下着了火，蜜蜂弃巢走了')},
 fireout(i,o){const a=S1(i).a;log(o.rain?'雨把火浇灭了':'火烧完了');Y.told=0;if(a){a.lit=0;a.tries=0;if(!hayN(i)){a.burnt=1;a.go=0}else{a.go=1;a.fire=o.rain?rnd(420,900):rnd(50,200)}}Y.back=170;Y.warm=1;Y.ash=1},
 spreadL(i){sp(i,-1)},spreadR(i){sp(i,1)},
 leaf(i,o){use(i);const j=nbr(o.s<0?-6:ww+6,GY-Math.max(20,o.h));if(j>=0)ev(j,'leaf',{...o,s:-o.s})},
 bites(i,o){const p=pById(o.id);if(p&&p.t>.8)p.bites=o.b},nogl(){Y.nogl=1}};
const sp=(i,s)=>{use(i);const j=nbr(s<0?-6:ww+6,GY-30);if(j>=0&&S1(j).a&&!S1(j).a.lit)ev(j,'spread',{s:-s})};
function got(id,o){const x=X.get(id),i=scr.findIndex(s=>s.id===id);if(!x||i<0||!o||o.s!==sid)return;x.r=o;x.at=T;if(typeof o.sv=='string'&&o.sv.length<6e5){x.blob=o.sv;delete o.sv}if(Y)for(const[n,q]of o.e||[])if(HV[n]){const f=F;HV[n](i,q);use(f)}}
// ---------- 秋天：扔草、点火 ----------
function toss(i,o={}){const a=S1(i).a;if(!a)return;const kd=o.kind||any1(KD),heavy=kd!='sheaf';if(!me.out&&(heavy||me.sc===i)&&!me.wl)shoo('乌鸦先飞走了');hy.push({i,t:heavy&&!me.out?1.1:0,o:{kind:kd,mode:o.mode||modeOf(),side:o.side}});a.go=1;a.burnt=0;a.fire=Math.max(a.fire||0,rnd(260,620));a.un=0;cnt('草捆')}
let hy=[];
const night=()=>Nt.isNight();
// 朝谁扔：给一个横坐标
const butt=(i,o={})=>{ev(i,'butt',o);cnt('烟头')};
function ignite(i,late){const a=S1(i).a,r=rep(i);a.tries++;a.un=75;if(a.tries>3){ev(i,'fire',{});if(a.tries>5||!r){a.burnt=1;a.go=0;a.fire=0}return}if(night()||late||pick(RULE.butt)){log('远处飞来一个烟头');butt(i,{at:'hay'})}else{const L=r&&r.hx||[];log('草堆自己冒烟了');ev(i,'smoulder',{x:L.length?any1(L):scr[i].w*rnd(.3,.7)})}}
function autumn(d){for(const h of hy)h.t-=d;{const L=hy.filter(h=>h.t<=0);hy=hy.filter(h=>h.t>0);for(const h of L)if(scr[h.i])ev(h.i,'hay',h.o)}
 const late=Se.ph=='on'&&Se.left<260;if(Y.back>0&&!fires()&&!hayUp())Y.back-=d;
 all((i,o,r)=>{const a=o.a;if(!a)return;const f=r&&(r.bl||r.ht);
  if(a.go&&a.left>0&&(Se.ph=='on'||Se.left<60)){if(!a.L)a.L=kinds(a.left);if((a.nx-=d)<=0){a.nx=rnd(7,34);a.left--;toss(i,{kind:a.L.pop()})}return}
  if(!a.go&&!f&&r&&r.hay>0&&!r.mv){a.go=1;a.burnt=0;a.tries=0;a.fire=rnd(120,420)}
  if(!a.go||f||a.burnt){a.un=0;return}
  if(a.un>0){a.un-=d;return}
  // 草没了（被拎光、烧光）就不用等火
  if(r&&!r.hay&&!r.mv&&!hy.length){a.burnt=1;a.go=0;return}
  if(!Rn.on&&((a.fire-=d)<=0||late))ignite(i,late)});
 // 夏天接来的：枯透了，白天没风，四分之一的机会自己起火
 if(Y.grass&&!Y.asked&&Se.ph=='on'){const u=1-Se.left/Math.max(1,Se.len);if(u>Y.self&&!Rn.on&&Rn.dry>600){const L=scr.map((_,i)=>i).filter(i=>{const r=rep(i);return r&&r.dy>.85&&r.gn>20});if(L.length&&!(Y.gust>0)&&Nt.isDay()){Y.asked=1;if(pick(RULE.sfire)){const i=any1(L);if(pick(RULE.butt)){log('飞来一个烟头，掉在干草上');butt(i)}else{log('太阳晒着干草，冒烟了');ev(i,'smoulder',{x:scr[i].w*rnd(.2,.8)})}}}}}
 if(Y.ash&&!fires()&&Y.back<=0){Y.ash=0;if(E.crow&&me.out&&!seq.length&&!Rite.on&&!Rn.on&&!hayUp()){const L=[];all((i,o,r)=>{for(const x of r&&r.as||[])if(x>90&&x<scr[i].w-90)L.push([i,x])});if(L.length){const[i,x]=any1(L);ashAt=x;C.fq='ash';cnt('来');log('火灭了，乌鸦回来看看');let1=1;arrive(i,Math.max(80,Math.min(scr[i].w-80,x+(x>scr[i].w/2?-90:90))));let1=0}}}
 if(Y.snB>0&&(Y.snB-=d)<=0&&E.snail&&sn.st=='gone'&&!Rite.on){if(fires())Y.snB=60;else spawnS()}
 if((wormT-=d)<0){wormT=rnd(300,600);if(E.worm&&!Rn.on&&!fires()&&!hayUp()&&Math.random()<.4)ev(Math.random()*scr.length|0,'worm')}}
// ---------- 小动物 ----------
const hopsOn=i=>(rep(i)||{}).hp||[];
function proxy(i,q){const id=q[0];let mark=0;const g=()=>{const r=hopsOn(i).find(v=>v[0]==id);if(r)q=r;return q};return{id,i,get x(){return hold&&hold[1]===id?hold[2]:g()[1]},get y(){return scr[i].h-g()[2]},get out(){return !hopsOn(i).some(v=>v[0]==id)},get air(){return !mark&&!!g()[4]},set mark(v){v=v?1:0;if(v!==mark){mark=v;ev(i,'still',{id,v})}},get mark(){return mark},grab(){hold=[i,id,this.x,5,0,0];held1=this;cnt('抓到蚂蚱')},miss(x){hold=null;mark=0;held1=null;ev(i,'miss',{id,x});cnt('蚂蚱跑了')},eaten(){hold=null;mark=0;held1=null;ev(i,'eaten',{id});log('一口把蚂蚱吃了')}}}
let held1=null;const hopPick=(i,x,lo=0,hi=1e9)=>{const L=hopsOn(i).filter(q=>!q[4]&&abs(q[1]-x)>=lo&&abs(q[1]-x)<=hi&&q[1]>70&&q[1]<scr[i].w-70);L.sort((a,b)=>abs(a[1]-x)-abs(b[1]-x));return L.length?proxy(i,L[0]):null};
function critters(d){
 if(held1&&hold){if(CrHop.held&&C.act=='hop'&&snap){use(me.sc);const p=CrHop.pos(snap);if(p)hold=[me.sc,held1.id,p[0],GY-p[1],snap.sx>0?20:-20,1]}else if(!fb||held1!==fb.h)CrHop.stop()}
 if(E.hop&&E.crow&&!resting&&!me.out&&(hopT-=d)<=0){hopT=rnd(90,240)/LV;if(free1()&&!Rn.on&&!C.fq&&!night()){const h=hopPick(me.sc,me.x,30,900);if(h&&Math.random()<.6){CR=h;C.fq='hop'}}}
 // 青蛙抓蚂蚱
 if(fb){if((fb.T-=d)<=0||!Frog1.here()||Frog1.sc!==fb.h.i){if(hold&&hold[1]===fb.h.id)hold=null;if(fb.h.mark)fb.h.mark=0;fb.lost=1;fb=null}else if(!fb.eat){if(fb.h.out||fb.h.air)fb.lost=1;else{fb.x=fb.h.x;fb.y=-Math.max(4,fb.h.i>=0&&scr[fb.h.i]?scr[fb.h.i].h-fb.h.y:6)}}}
 if(E.hop&&E.frog&&!resting&&Frog1.here()&&!fb&&(frT-=d)<=0){frT=rnd(70,200)/LV;const i=Frog1.sc;if(Frog1.free()&&Fg.calm&&!Fg.busy&&Fg.sf=='floor'){const h=hopPick(i,Fg.X,0,700);if(h){h.mark=1;const b={h,T:24,x:h.x,y:-8,miss:Math.random()<.3?1:0,off(){h.miss(Fg.X)}};fb=new Proxy(b,{set(o,k,v){o[k]=v;if(o.miss)return true;if(k=='m'||k=='z'){o.eat=1;if(!hold||hold[1]!==h.id){hold=[h.i,h.id,o.x,-o.y,0,1];held1=h}}if(o.eat&&hold&&hold[1]===h.id){hold[2]=o.x;hold[3]=Math.max(0,-o.y);if(k=='z')hold[5]=v}if(k=='gone'&&v){h.eaten();fb=null}return true}});use(i);Fg.hunt(fb,()=>{if(fb){h.eaten();fb=null;cnt('青蛙吃蚂蚱')}});log('青蛙盯上了一只蚂蚱')}}}
 // 蜗牛啃草
 if(!resting&&(gzT-=d)<=0){gzT=rnd(70,200)/LV;if(sn.st!='gone'&&sn.br&&!sn.surf&&!sn.naked&&!sn.goal&&!sn.off&&sn.k>.4&&grass(sn.sc)&&!(k=='autumn'&&(rep(sn.sc).dy||0)>.6)&&SB.k.st=='crawl'&&!SB.pressed&&straight()&&Wx.snWet()<.02){use(sn.sc);const x=sn.x+sn.fl*50;if(x>60&&x<ww-60&&!wallAt(sn.sc,x)){take();to('graze',{gi:0,gu:0,gd0:any1(['bare','short','thin']),gT:.9,gN:2+(Math.random()*3|0)});log('蜗牛停下来啃草');cnt('啃草')}}}
 // 蜜蜂来采小花
 if(E.bee&&!resting&&!night()&&!Rn.on&&!Rite.on&&(beeT-=d)<=0){beeT=rnd(25,80)/LV;const L=scr.map((_,i)=>i).filter(i=>(rep(i)||{}).fl>0);if(L.length&&Se.ph!='out'){const i=any1(L),N=Bz.N;ev(i,'bee',N&&N.st=='live'&&N.sc===i?{x:Math.round(N.x)}:{})}}}
let CR=null;const crowPlan=()=>{const h=CR;CR=null;if(!h||h.out||h.i!==me.sc)return null;cnt('乌鸦抓蚂蚱');log('乌鸦盯上了一只蚂蚱');return CrHop.plan(h)};
// 啃草的一口口（在 snailTick 里跑）
function graze(s,d){const dir=s.fl,K=s.k,X=s.x+dir*(27+(s.gi%7)*3.3)*K/.55;s.gu=Math.min(1,s.gu+d/s.gT);const e=ease(s.gu),sw=sin(s.t*13),h0=14,y=mix(h0,2.6,e),tx=(X-s.x)*dir/K+sw*2.6,ty=-(y/K)+Math.cos(s.t*13)*1.2-2,m=s.ml&&s.m?s.ml:[59,-17],c=1-Math.exp(-d*11);s.m=s.ml=Snail.reach(m[0]+(tx-m[0])*c,m[1]+(ty-m[1])*c);s.chew=.5+.5*sin(s.t*17);s.e=1;gz=[s.sc,Math.round(X*10)/10,s.gd0,+s.gu.toFixed(2)];
 if(s.gu>=1){s.gu=0;s.gT=rnd(.75,1.05);s.gi++;if(s.gi%7==0){s.gmv=1.2;gz=null}}if(s.gi>=7*s.gN||Wx.snWet()>.05||resting||s.off||!grass(s.sc)){gz=null;s.m=null;to('crawl');SB.k.left=300;SB.k.rest=0}}
let gz=null;
const wallAt=(i,x)=>{const r=k=='autumn'&&rep(i),t=r&&r.tp;return !!t&&(t[Math.max(0,Math.min(t.length-1,Math.round((x-8)/16)))]||0)>13};
// ---------- 每一步 ----------
function burnVeg(d){for(const p of plants)if(p.scg){p.sco=Math.min(p.scg,(p.sco||0)+d/4.5);if(p.scg>=1&&p.sco>=1&&!fires()){p.sfd=(p.sfd||0)+d/70;if(p.sfd>=1){kill(p);break}}else if(p.scg<1&&p.sco>=p.scg&&!p.sok){p.sok=1}if(p.sok){p.scg=Math.max(0,p.scg-d/1500);p.sco=p.scg;if(p.scg<=.02){p.scg=p.sco=0;p.sok=0}}}}
function step(d){if(Se.n!==sn0||Se.k!==k){sn0=Se.n;enter()}if(coat>0&&k!='autumn'){coat=Math.max(0,coat-d/(k=='winter'?240:600))}if(bye>0)bye-=d;
 if(!green()){if(bowNow)bowNow=0;Nt.dim=0;burnVeg(d);return}
 {let v=0;all((i,o,r)=>{if(r&&r.bw)v=Math.max(v,r.bw)});Nt.dim=v*.62}
 all((i,o)=>{if(o.sid!==sid)deal(i,o)});burnVeg(d);
 if(resting){if(gz)gz=null;return}
 const f0=F;if(Y.gust>0)Y.gust-=d;
 if((Y.wind-=d)<=0){Y.wind=k=='autumn'?rnd(70,230):rnd(110,320);const dr=Math.random()<.5?1:-1;wind(dr)}
 // 蚂蚱：每块屏幕该有几只
 const hw=E.hop&&Se.ph!='out'&&(k=='summer'?Se.ph=='on'||Se.left<70:k=='autumn');
 if((mt-=d)<=0){mt=1.5;all((i,o,r)=>{if(!o.n)o.n=Math.max(0,Math.round(k=='summer'?dz('hops',1,6,1):dz('hopa',6,12,1)));const w=!hw||o.hopX?0:k=='autumn'&&!Y.grass&&!(r&&r.hay&&!(o.a&&o.a.left>0))&&!o.hop?0:o.n;if(w)o.hop=1;if(r&&r.hn!==w)ev(i,'hopn',{n:w})})}
 if(k=='autumn')autumn(d);critters(d);
 // 太阳雨：雨一停，看抽没抽到彩虹
 if(srain&&(!Rn.on||Rain.R&&Rain.R.end)){const o=srain;srain=0;if(Nt.Lt.st&&!Nt.Lt.wall){const z=o.size<.34?.12+.6*o.size:o.size<.7?.5:1,yes=o.bow||pick(RULE.bow);Nt.Lt.st=2;Nt.Lt.g=1;Nt.Lt.t=0;Nt.Lt.dur=mix(38,62,z);ev(o.sc,'bow',{z:+z.toFixed(2),wd:+(QD.bow?dz('bow',1,3):Sr.bowW()).toFixed(2),no:yes?0:1});if(yes){log('雾里出了一道彩虹');cnt('彩虹')}}}
 // 晒着的草长得快一点
 if(Nt.Lt.st==2&&!Nt.Lt.wall&&k=='summer'){if(!sunFed){sunFed=1;ev(Nt.Lt.sc,'feed',{x:Math.round(Nt.Lt.x),r:Math.round(Nt.Lt.w*26),to:.32,rate:.012})}}else if(!Nt.Lt.st)sunFed=0;
 use(f0)}
function wind(dr,big,n){const dirs=dr;Y.gust=6;const kk=k=='autumn'?rnd(.62,.95):rnd(.4,.66);all((i,o,r)=>{ev(i,'gust',{k:+kk.toFixed(2),d:dirs,n:n??(k=='autumn'?2+(Math.random()*5|0):0)})});if(k=='autumn')cnt('起风')}
// ---------- 画面页要的数据 ----------
const lps=i=>{const L=[];for(const w of Cr.list)if(w.sc===i&&!w.gone1&&(w.sf||0)===0&&isFinite(w.x))L.push([Math.round(w.x),1,0]);const h=Hide.Hl;if(h.sc===i&&h.m>.2&&!h.fade)L.push([Math.round(h.x),+Math.min(1,h.m).toFixed(1),1]);return L};
function data(i,v){const o=X.get(scr[i].id);if(!green()&&bye<=0||!o){v.gc=null;v.gb=null;v.ge=null;return}use(i);const s=scr[i],R1=q=>Math.round(q*10)/10,g=green();
 if(g&&o.gb==null)o.gb=JSON.stringify({...o.P,puff:QD.puff||null,blob:o.blob?JSON.parse(o.blob):null});v.gb=g?o.gb:null;
 const c={s:[s.x0,s.y0+s.h,s.w],k:Se.k,sid,ph:Se.ph,pc:pace,n:night()?1:0,wd:+(.13*sin(wdt/47)+.05*sin(wdt/19)).toFixed(2),rs:resting?1:0};if(Se.ph=='out')c.m=+(1-Se.m(k)).toFixed(3);
 if(g){const L=Nt.Lt,P=Nt.Pd,m=mouse;if(L.st&&!L.wall&&L.sc===i)c.lt=[R1(L.x),L.w*25,+L.g.toFixed(2),+Nt.tan().toFixed(3)];if(P.st&&P.sc===i&&!P.ghost)c.pd=[R1(P.x),R1(Nt.RX()),R1(Nt.HT())];
  if(sn.st!='gone'&&sn.sc===i&&!sn.surf&&sn.st!='held'&&s.h-sn.y<8){const V1=sn.br&&['roll','floor'].includes(SB.k.st)?SB.k.v||0:0;c.sn=[R1(sn.x),sn.fl,+cl(sn.e*(sn.pop??1)).toFixed(1),abs(V1)>8?Math.round(V1/5)*5:0,+(sn.k/.55).toFixed(2)]}
  if(!me.out&&me.sc===i&&!me.wl&&snap&&snap.p)c.cr=[Math.round(snap.p[0]),Math.round(s.h-snap.p[1])];else if(!me.out&&me.sc===i&&!me.wl&&C.m=='b')c.cr=[Math.round(me.x),0];
  if(Frog1.here()&&Frog1.sc===i&&Fg.sf=='floor')c.fg=[Math.round(Fg.X),Math.round(-Fg.y)];const lp=lps(i);if(lp.length)c.lp=lp;if(gz&&gz[0]===i)c.gz=gz.slice(1);if(hold&&hold[0]===i)c.hd=[hold[1],R1(hold[2]),R1(hold[3]),Math.round(hold[4]),+(hold[5]).toFixed(2)];
  c.nb=[nbr(-6,s.h-30)>=0?1:0,nbr(s.w+6,s.h-30)>=0?1:0];const mx=m[0]-s.x0,my=s.y0+s.h-m[1];if(mx>-20&&mx<s.w+20&&my>-20&&my<330)c.cu=[R1(mx),R1(my),blk?1:0]}
 v.gc=c;v.ge=o.q.length?{e:o.q.splice(0)}:null}
let blk=0;
// 鼠标：后台认得的东西优先，没有才轮到地上的
const under=t=>{blk=t?1:0;if(t||!green())return t;const i=scrAt(mouse[0],mouse[1]),r=rep(i);return r&&r.o?'gn':t};
const what=()=>{const r=rep(scrAt(mouse[0],mouse[1]));return r&&r.o||''};
// ---------- 存档 ----------
function save(){if(!GK[k]||!Y)return null;const o={v:1,Y:{...Y},coat:+coat.toFixed(2),s:{}};all((i,x)=>{o.s[scr[i].id]={P:x.P,blob:x.blob,n:x.n,hop:x.hop,a:x.a&&x.a.lit?{...x.a,lit:0,burnt:1,go:0}:x.a}});if(fires())o.Y.back=170;return o}
function load(o){X.clear();hy=[];hold=null;fb=null;gz=null;srain=0;k=Se.k;sn0=Se.n;sid++;bye=0;Y=null;coat=0;if(!GK[k])return;Y={grass:0,wind:rnd(60,200),back:0,self:.6,asked:0,warm:0,snB:0};if(o&&o.v===1&&o.Y&&typeof o.Y=='object'){for(const q of['grass','wind','back','self','asked','warm','snB','ash'])if(isFinite(o.Y[q]))Y[q]=+o.Y[q];coat=cl(+o.coat||0)}
 all((i,x)=>{const q=o&&o.s&&o.s[scr[i].id];if(q&&q.P&&q.P.k===k&&Array.isArray(q.P.deal)){x.sid=sid;x.P={k,wither:1500,deal:q.P.deal.filter(d=>d&&Wk.includes(d.k)&&isFinite(d.u)).slice(0,12)};x.blob=typeof q.blob=='string'?q.blob:null;if(x.blob)try{JSON.parse(x.blob)}catch{x.blob=null}x.n=q.n|0;x.hop=q.hop?1:0;x.a=k=='autumn'?{go:0,left:0,L:null,nx:30,fire:400,tries:0,burnt:1,lit:0,un:0,...(q.a||{})}:null;if(x.a){if(!Array.isArray(x.a.L))x.a.L=null;x.a.un=0}}else deal(i,x)})}
// ---------- 现在就做 ----------
const at=()=>scrAt(mouse[0],mouse[1]),near=()=>{const i=at();return i>=0?i:me.sc||0},au=()=>k=='autumn'&&Se.ph!='out'&&!resting,so=()=>(k=='summer'||k=='spring')&&Se.ph!='out'&&!resting;
const can={hay:au,all:au,many:au,sheaf:au,round:au,square:au,burst:au,half:au,roll:au,butt:au,bhay:()=>au()&&hayN(near())>0,bcrow:()=>au()&&!me.out&&!me.wl,bhop:()=>au()&&hopsOn(near()).length>0,bsnail:()=>au()&&sn.st!='gone'&&!sn.surf,fire:()=>au()&&!Rn.on&&(hayN(near())>0||(rep(near())||{}).gn>5),douse:()=>k=='autumn'&&fires(),gust:()=>green()&&!resting,leaf:au,left:()=>green()&&!resting,right:()=>green()&&!resting,hop:()=>!!E.hop&&!resting&&(k=='summer'||k=='autumn')&&Se.ph!='out',hopeat:()=>!resting&&hopsOn(near()).length>0,hopgo:()=>!resting&&scr.some((_,i)=>hopsOn(i).length>0),
 grow:so,deal:so,puff:()=>so()&&k=='summer',burn:()=>k=='summer'&&!resting&&!Rn.on,srain:()=>(k=='spring'||k=='summer')&&!resting&&!Rn.on&&!Rite.on&&!Nt.Lt.st,chop:()=>free1()&&hopsOn(me.sc).length>0,fhop:()=>!resting&&Frog1.free()&&hopsOn(Frog1.sc).length>0};
const ht=(o)=>()=>toss(near(),o),dos={hay:ht({}),all(){const i=near(),L=kinds(Math.max(1,Math.round(dz('hayn',4,6,1))));L.forEach((q,j)=>later1(j*1.1,()=>toss(i,{kind:q})))},many(){const i=near();for(let j=0;j<10;j++)later1(j*.6,()=>toss(i,{}))},sheaf:ht({kind:'sheaf'}),round:ht({kind:'round'}),square:ht({kind:'square'}),burst:ht({mode:'burst'}),half:ht({mode:'half'}),roll:ht({mode:'roll'}),
 butt(){butt(near())},bhay(){butt(near(),{at:'hay'})},bcrow(){butt(me.sc,{x:Math.round(me.x)})},bhop(){const i=near();butt(i,{x:hopsOn(i)[0][1]})},bsnail(){butt(sn.sc,{x:Math.round(sn.x)})},
 fire(){const i=near(),r=rep(i);ev(i,'fire',{x:r&&r.hx&&r.hx.length?any1(r.hx):Math.max(20,Math.min(scr[i].w-20,mouse[0]-scr[i].x0))})},douse(){all(i=>ev(i,'douse'))},gust(){wind(Math.random()<.5?1:-1)},leaf(){ev(near(),'gust',{k:.6,d:Math.random()<.5?1:-1,n:6})},left(){wind(-1)},right(){wind(1)},
 hop(){const i=near(),o=S1(i);o.hopX=0;o.hop=1;o.n=Math.min(14,(hopsOn(i).length?o.n||0:0)+2+(Math.random()*2|0));mt=0},hopeat(){ev(near(),'nib')},hopgo(){all((i,o)=>o.hopX=1);mt=0},grow(){ev(near(),'grow')},deal(){const i=near(),o=S1(i);o.P.deal=vegDeal(i);o.blob=null;o.gb=null;ev(i,'deal',{L:o.P.deal})},puff(){ev(near(),'puff')},
 burn(){const i=near();Se.call('autumn');Se.skip();step(0);const x=mouse[0]-scr[i].x0;ev(i,'fire',{x:Math.max(30,Math.min(scr[i].w-30,x))})},srain(){E.rain=E.sun=1;sunny(1)},chop(){const h=hopPick(me.sc,me.x);if(h){CR=h;C.fq='hop'}},fhop(){frT=0}};
let lt1=[];const later1=(t,f)=>lt1.push([t,f]);const lateStep=d=>{if(!lt1.length)return;for(const q of lt1)q[0]-=d;const L=lt1.filter(q=>q[0]<=0);lt1=lt1.filter(q=>q[0]>0);for(const q of L)if(k=='autumn')q[1]()};
// 太阳雨
function sunny(force){const i=force&&!me.out?me.sc:Math.random()*scr.length|0,w=scr[i].w;Rn.now({sc:i,size:force?rnd(.1,.6):undefined,x:rnd(w*.35,w*.65),mode:'pop',sun:1,bow:force?1:0})}
const sunRain=o=>{if(!Nt.sunAt(o.sc,Math.max(170,Math.min(scr[o.sc].w-170,o.x+rnd(-60,60))),400))return;srain={sc:o.sc,size:o.size,bow:o.bow};log('一边出太阳，一边下雨');cnt('太阳雨')};
// 雨的大小：春天多是小雨，夏天偶尔大雨
const rain=()=>{const w=QW.rain||(k=='spring'?[78,20,2]:k=='summer'?[50,34,16]:null);if(!w)return null;const j=Dist.pick(w);return j==0?rnd(.03,.33):j==1?rnd(.36,.68):rnd(.72,1)},rainGap=()=>k=='spring'||k=='summer'?rnd(600,900):dz('rgap',1200,1800);
return{step(d){wdt+=d;step(d);lateStep(d)},data,got,under,what,save,load,rl,noCrow,crowPlan,graze,wallAt,sunRain,rain,rainGap,can,do:dos,fires,hayUp,burnt,green,grass,
 // 草垛落地到烧完，不安排下雨
 noRain:()=>k=='autumn'&&(fires()||hayUp()),still:()=>k=='autumn'&&(fires()||hayUp()),holds:()=>k=='autumn'&&(fires()||scr.some((_,i)=>{const a=S1(i).a;return a&&a.go&&!a.burnt&&a.tries<6&&!(a.left>0&&!hayN(i))})),
 isSunny:()=>(k=='spring'||k=='summer')&&Nt.isDay()&&E.sun&&!Nt.Lt.st&&pick(RULE.srain),
 flowers:()=>green()&&scr.some((_,i)=>(rep(i)||{}).fl>0),beeT:()=>k=='autumn'?2:1,rot:()=>k=='autumn'?2:1,bolt:()=>k=='spring'?2:1,rest:()=>k=='spring'||k=='autumn'&&Y&&Y.warm?.5:1,fast:()=>k=='spring'?1.35:1,stay:()=>k=='autumn'?rnd(600,900):dz('crow',3300,3900),noFrog:()=>k=='autumn',
 poop(i,x){if(k=='summer'||k=='autumn'&&Y.grass)ev(i,'feed',{x:Math.round(x),r:34,to:.75,rate:.02})},ash:()=>ashAt,fling:(x,d)=>ev(me.sc,'ashes',{x:Math.round(x),d}),
 shell:s=>{if(coat<.04)return s;const q=Math.round(coat*10)/10*.88,f=h=>'#'+[1,3,5].map((i,j)=>Math.round(mix(parseInt(h.slice(i,i+2),16),[30,26,24][j],q)).toString(16).padStart(2,'0')).join('');for(const c of['#B8743C','#6E3E21','#E3AE6C'])s=s.split(c).join(f(c));return s},
 set coat(v){coat=v},get coat(){return coat},get k(){return k},get Y(){return Y},get sid(){return sid},X,rep,hopsOn,toss,set let1(v){let1=v},redraw(){for(const o of X.values())o.gb=null},
 reset(){X.clear();hy=[];lt1=[];k=null;sn0=Se.n;bye=0;Y=null;hold=null;fb=null;gz=null;srain=0;coat=0;CR=null;Nt.dim=0},
 count(){let h=0,g=0;all((i,o,r)=>{if(r){h+=(r.hp||[]).length;g+=r.hay||0}});return{hop:h,hay:g,fire:fires()?1:0}}}})();
