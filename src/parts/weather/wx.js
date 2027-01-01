// ================== 天气和碰撞对大家的影响 ==================
const Wx=(()=>{const abs=Math.abs;let peekT=20,wormN=-1,lastX=0,lastW=300,lastS=0,scout=1,sg=0,hitT={},pw=null,pwId=0;
const locX=()=>me.x,snX=()=>sn.surf===1?6:sn.surf===-1?scr[sn.sc].w-6:sn.x,snWet=()=>sn.st!='gone'&&Rn.on&&sn.surf!==2&&(!sn.surf||(sn.br?scr[sn.sc].h-sn.y:sn.h)<Rain.K.high*46)?Rn.at(sn.sc,snX()):0;
// 小肉球躲雨：没壳可缩，就团着等雨停
function nakedRain(){const k=SB.k;if(!sn.br||!k.naked)return;if(snWet()>.06){if(k.st=='crawl'&&!SB.pressed){k.st='curl';k.t=0}else if(k.st=='ball'&&k.t>3000)k.t=3000}}
// 快下雨了：闻一闻，爬墙低处 50 / 高处 25 / 原地缩 25
function snailSoon(){if(sn.st=='gone'||!sn.br||sn.naked||sn.goal||sn.off||resting||SB.pressed||SB.k.st!='crawl'||!straight()||sn.surf||SB.k.goal)return;const t=Rn.soon(sn.sc);if(t>58||t<12||sn.pw===Rn.next)return;sn.pw=Rn.next;take();to('rsn');log('蜗牛闻到要下雨了')}
function snailPlan(){use(sn.sc);const i=sn.sc,L=[1,-1].filter(d=>outer(-d,i)&&PM.solid(d,GY-60)&&!Bz.near(i,d,90)).map(d=>[d,d>0?sn.x:ww-sn.x]).sort((a,b)=>a[1]-b[1]),r=Math.random(),w=L[0];
 if(!w||r<.25||w[1]>1300){to('sunIn',{pre:95});return}
 const d=w[0],h=r<.5?Math.min(GY*.5,300):rnd(66,96);give();sn.rr=1;const j=d>0?3:1;SB.goTo(i,j,OX+(j==3?0:ww),OY+GY-h,()=>{sn.rr=0;if(!sn.br)return;take();to('sunIn',{pre:95})})}
// 粉末：点碎巢、壳压碎巢
function powder(L){pw={n:++pwId,c:L.map(p=>p.map(v=>Math.round(v)))}}
function crush(e0,by){const L=Bz.FR,S=[e0],see=new Set(S);while(S.length){const e=S.pop();for(const q of L)if(q.st&&!q.go&&q.sc===e0.sc&&!see.has(q)&&abs(q.x-e.x)<(by?14:44)){see.add(q);if(!by)S.push(q)}}const s=scr[e0.sc],c=[];for(const e of see){e.go=1;e.hold=-1e9;const a=Math.cos(e.a),b=Math.sin(e.a);for(const q of e.L)c.push([s.x0+e.x+q.x*a-q.y*b,s.y0+e.y+q.x*b+q.y*a,abs(e.x-e0.x)/300*100])}powder(c);cnt('碎巢成粉');if(!by)log('干巢一点就碎，全成了粉末')}
const comb=(x,y)=>{const i=scrAt(x,y),s=scr[i],a=x-s.x0,b=y-s.y0;return Bz.FR.find(e=>e.st&&!e.go&&e.sc===i&&Math.hypot(a-e.x,b-e.y)<Math.max(11,Bee.R*(1.3+Math.sqrt(e.L.length))))};
const cd=(k,t)=>{if((hitT[k]||0)>clk)return true;hitT[k]=clk+t;return false};
const crowFree=()=>!me.out&&!me.wl&&!Zz.st&&!C.mt&&!EP&&!inAir()&&!Hide.holding()&&!Worm.FG.st&&(C.m=='b'?OC.calm():!C.act||C.act=='rain')&&!OC.pressed&&!OC.held;
// 滚着的壳撞上东西
function bump(){const s=Wt.sh;if(!s||abs(s.v)<60)return;const i=s.i,d=Math.sign(s.v);use(i);
 if(!me.out&&me.sc===i&&!me.wl&&(me.x-s.x)*d>-8&&abs(me.x-s.x)<s.R+30+abs(s.v)*.06&&abs(s.v)>110&&crowFree()&&!cd('crow',4)){Bz.startle({sc:i,x:s.x},'壳滚过来，乌鸦跳开了')}
 for(const e of Bz.FR)if(e.st&&!e.go&&e.sc===i&&abs(e.x-s.x)<s.R+5){crush(e,1);break}
 for(const p of plants.slice()){if(p.sc!==i||p.wall||!['grow','dead'].includes(p.mode)||p.t<.12)continue;const x=PM.pos(p)[0],g=(x-s.x)*d;if(g<-3||g>s.R+9)continue;
  if(PM.dryP(p)){if(abs(s.v)>480){if(!cd('v'+p.id,1)){PM.topple(p,d);SB.k.v*=.7;log('壳滚过来，把枯菜撞倒了')}}else if(!cd('v'+p.id,.4)){SB.k.v*=-.5;p.wob=.7}}
  else if(!cd('v'+p.id,.8)){p.wob=Math.min(1,.4+abs(s.v)/900);Frog1.shake(p)}}
 Frog1.rolled(s)}
// 水花溅到旁边
function splashOn(q){const i=q.sc,r=34+64*q.k;use(i);
 if(!me.out&&me.sc===i&&!me.wl&&abs(me.x-q.x)<r+16&&C.act!='bath'&&crowFree()&&!cd('wetc',6)){Bath.soak(Math.min(1,Bath.wet+.35));C.fq='rain';C.rk='shake';log('水花溅了乌鸦一身')}
 if(sn.st!='gone'&&sn.br&&sn.sc===i&&!sn.surf&&SB.k.st=='crawl'&&!SB.pressed&&!sn.naked&&straight()&&abs(sn.x-q.x)<r+10&&!cd('wets',5)){const g=sn.goal;take();sn.back=g||sn.back;to('sunIn');log('蜗牛被溅到，缩了一下')}
 for(const b of Bz.list)if(b.pose!='back'&&!b.hid&&abs(b.x-OX-q.x)<r+20&&b.y>OY+GY-90){b.spook=1;b.vy-=150}
 for(const s of seeds)if(s.sc===i&&s.stuck&&!s.wall&&!s.end&&abs(s.x-q.x)<r)s.wt=1;
 Frog1.splashed(q)}
function step(d){const f0=F;for(const q of SQ.splice(0))splashOn(q);bump();nakedRain();
 if(!me.out)Rk.feel(me.wl||C.m!='b'&&inAir()?0:Rn.at(me.sc,me.x),Rn.size,me.wl?0:Rn.deep(me.sc,me.x));
 // 洗到一半，水没了
 if(C.act=='bath'&&Nt.Pd.busy&&(!Nt.Pd.st||Nt.HT()<3)&&!inAir()){Nt.Pd.busy=0;const b=Bath.wet>.2;job=null;C.sv=null;log('水没了，乌鸦不洗了');seq=[...(b?[()=>wrapF(Bath.shakeOff(),'水没了，抖抖走开')]:[()=>rise('咦，水没了',.4)]),()=>{C.big=clk;return null}]}
 if(Hide.Hl.rn>0&&!Rn.at(Hide.Hl.sc,Hide.Hl.x))Hide.Hl.rn=Math.max(0,Hide.Hl.rn-d/240);
 if(!resting){snailSoon();
  // 大雨：每棵枯菜一场雨抽一次，15% 被打断花茎
  if(Rn.on&&Rn.size>.7)for(const p of plants.slice())if(p.sc===Rn.sc&&p.rs!==Rn.id&&!p.wall&&PM.canSnap(p)&&Rn.at(p.sc,PM.X0(p))>.5){p.rs=Rn.id;if(Math.random()<.15)p.rsAt=clk+rnd(6,25)}
  for(const p of plants)if(p.rsAt&&clk>p.rsAt){p.rsAt=0;if(Rn.at(p.sc,PM.X0(p))>.1&&PM.canSnap(p)){PM.snapTop(p,Math.random()<.5?-1:1);log('雨太大，枯花茎被打断了')}break}
  if(Rn.on){lastS=Rn.sc;lastX=Rain.R.x;lastW=Rain.R.w;wormN=-1;scout=0;if((peekT-=d)<0){peekT=rnd(22,50);if(E.worm&&!Cr.list.length&&Math.random()<.4){const x=lastX+rnd(-.35,.35)*lastW;if(Cr.come({kind:'peek',sf:0,sc:lastS,x}))log('下着雨，蚯蚓探了个头')}}}
  else{if(!scout&&Rn.dry>20){scout=1;if(Bz.N&&Bz.N.st=='live'&&!Nt.isNight()){Bz.scout1();log('雨停了，一只蜜蜂先出来探路')}}
   if(wormN<0&&Rn.dry>30&&Rn.dry<200){wormN=E.worm?1+(Math.random()*3|0):0;peekT=0}
   if(wormN>0&&(peekT-=d)<0){peekT=rnd(3,9);wormN--;Cr.come({kind:Math.random()<.5?'crawl':'peek',sf:0,sc:lastS,x:lastX+rnd(-.4,.4)*lastW,small:Math.random()<.6})}}}
 use(f0)}
return{step,snWet,snailPlan,comb,crush,crowFree,get pw(){return pw},reset(){pw=null;wormN=-1;scout=1;hitT={}}}})();
