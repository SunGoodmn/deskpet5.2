// ================== 下雨、水花（世界这一边） ==================
Rain.K.lite=1;
const SpA=mkSp('A'),SpB=mkSp('B');     // A 大水坑，B 雨留下的薄积水
let SQ=[];                       // 这一刻哪里溅了大水花：{sc,x,k}
const Rn=(()=>{let sc=0,nx=1500,q=null,E0=0,dry=1e9,txt=null,tt=0,big=0,sunT=0,hold=0;const abs=Math.abs;
let idn=1;const roll=()=>{let i=Math.random()*scr.length|0;const r=Rain.roll(scr[i].w/50*.95),z=Gn.rain();if(z!=null)r.size=z;if(QD.rainw)r.wide=Math.min(dz('rainw',4,20),scr[i].w/50*.95);return{sc:i,...r,mode:Math.random()<.6?'drift':'pop'}};
const on=()=>!!Rain.R,at=(i,x)=>Rain.R&&i===sc?Rain.inten(x):0;
// 会不会跟别的天气撞上
const clash=()=>Rite.on||C.fq=='purple'||Nt.Lt.st>0||Nt.Pd.st===1||resting;
function begin(o){idn++;q=null;sc=o.sc;use(sc);Rain.init(ww);Rain.setSize(o.size);Rain.K.wide=Math.min(20,Math.max(4,o.wide));Rain.start({mode:o.mode,stop:o.mode=='drift'&&Math.random()<.3,life:rnd(60,240),x:o.x??rnd(ww*.2,ww*.8)});E0=1;big=o.size;hold=0;dry=0;cnt('下雨');if(o.sun||o.sun==null&&Gn.isSunny())Gn.sunRain({sc,size:o.size,x:Rain.R.x,bow:o.bow});log((o.mode=='drift'?'飘来一阵':'突然下起了')+(o.size<.34?'小雨':o.size<.7?'中雨':'大雨'))}
Rain.K.nop=x=>{const P=Nt.Pd;return P.st>0&&P.sc===sc&&abs(P.x-x)<P.w*25+Rain.K.wide*22};
const stop=()=>{if(Rain.R&&!Rain.R.end){Rain.stopRain();if(Rain.R.mode=='drift')Rain.R.vv=0}};
// 被雨冲走、打湿的
function wash(d){for(const p of Nt.TR())if(p.sc===sc&&!p.sf){const I=Rain.inten(p.x);if(I>.05)p.t+=d*9*I}
 for(const h of Bz.HD())if(h.sc===sc&&h.st&&Rain.inten(h.x)>.08){h.r-=d*.05;h.t+=d*12;if(h.t>1195)h.r=0}
 for(const p of Poop.list)if(p.sc===sc&&!p.hold&&Rain.inten(p.x)>.08)p.t+=d*2.5;
 for(const s of seeds)if(s.sc===sc&&s.stuck&&!s.wall&&!s.end&&!s.wt&&Rain.inten(s.x)>.12)s.wt=1;
 const H=Hide.H,l=Hide.Hl;if(H.on&&l.sc===sc&&Rain.inten(l.x)>.1){H.w=1;l.rn=Math.min(1,(l.rn||0)+d/25)}
 for(const f of Fe.FE)if(f.sc===sc&&f.st==5&&Rain.inten(f.x)>.06)f.wt=Math.min(1,(f.wt||0)+d/3);
 for(const p of plants)if(p.sc===sc&&!p.wall)petals(p,d)}
// 大雨打掉花瓣：哪朵花掉了哪几瓣，记在菜身上
const NP=p=>p.kind=='lettuce'?21:4,bare=p=>!!(p.lost&&p.lost.all);
function ids(p){if(p.fid&&p.fids===p.seed)return p.fid;const cap=[];use(p.sc);Cabbage.drawPlant(PM.tmp,{...PM.opt(p),lost:undefined,cap});p.fids=p.seed;return p.fid=cap.filter(e=>e.t=='f').map(e=>e.id)}
function petals(p,d){if(big<.7||p.b<1||p.w>.02||p.mode!='grow'||p.L)return;const I=Rain.inten(PM.pos(p)[0]);if(I<.03)return;if(bare(p))return;let m=d*4.6*I;while(m>0){if(Math.random()<m){const L=ids(p),N=NP(p),full=2**N-1,F=L.filter(i=>((p.lost||{})[i]||0)!==full);if(!F.length){p.lost={...p.lost,all:1};log('大雨把花瓣打光了，花梗照样结果');cnt('打光花瓣');return}
   const id=F[Math.random()*F.length|0],k=N>4?2+(Math.random()*2|0):1,o={...p.lost};for(let j=0;j<k;j++){let b=0;do b=Math.random()*N|0;while(o[id]>>b&1&&(o[id]||0)!==full);o[id]=(o[id]||0)|1<<b}p.lost=o}m--}}
function step(d,f){const f0=F;if(resting&&Rain.R)stop();if(!E.rain&&Rain.R)stop();
 if(Rain.R||Rain.P){use(sc);const had=!!Rain.R;Rain.step(d,1);const P=Nt.Pd;
  if(Rain.R){if(!Rain.R.end&&(Rite.on||C.fq=='purple'))stop();wash(d);dry=0;
   // 原来就有水坑：灌进去，变深变宽，也更经得住晒
   if(P.st>0&&P.sc===sc){const I=Rain.inten(P.x);if(I>.05)Nt.pour(d,I*mix(.5,1.6,big))}}
  else if(had){E0=0;log('雨停了');sunT=Math.random()<.3?rnd(8,25):0;nx=Gn.rainGap()}}
 else dry+=d;
 if(sunT>0&&(sunT-=d)<=0&&!Rite.on)Nt.sun();
 if(!Rain.R&&f>0&&E.rain){nx-=f*Math.max(.5,Math.min(1.4,LV));if(nx<75&&Gn.noRain())nx=75;if(!q&&nx<62)q=roll();if(nx<=0){if(clash())nx=8;else if(q)begin(q)}}
 tt-=d;if(tt<=0){tt=.2;txt=Rain.R||Rain.P?Rain.dump():null}use(f0)}
return{step,at,bare,get id(){return idn},get on(){return on()},get sc(){return sc},get size(){return big},get dry(){return dry},
 // 快下雨了：还有几秒，在哪块屏幕
 soon:i=>q&&q.sc===i&&!Rain.R&&nx<62?nx:1e9,get next(){return q},
 deep:(i,x)=>Math.max(i===sc?Rain.pondAt(x):0,SpA.P.sc===i?SpA.D(x):0),
 data:i=>i===sc?txt:null,now(o={}){if(Rain.R)return;const r=roll();if(!me.out)r.sc=me.sc;for(const k in o)if(o[k]!==undefined)r[k]=o[k];nx=0;begin(r)},stop,reset(){nx=dz('rgap',1200,1800);q=null;Rain.clear();dry=1e9;sunT=0;txt=null},
 screens(map){const j=map[sc]??-1;Rain.clear();txt=null;q=null;sc=Math.max(0,j)},get nx(){return nx},set nx(v){nx=v}}})();
// ---------- 水面上的事：壳压过去、东西掉进来 ----------
const Wt=(()=>{const abs=Math.abs;let sh=null,vy=0,fall=0,lx=0,ls=-1;
const both=[SpA,SpB];SpA.set({on:v=>Nt.lose(v)});SpB.set({on:v=>Rain.drain(v)});
function sync(){const P=Nt.Pd;SpA.P.sc=P.st&&!P.ghost?P.sc:-1;if(P.st&&!P.ghost)SpA.set({x:P.x,rx:Math.max(8,Nt.RX()),h:Nt.HT(),a:P.a,f:P.g<.02?()=>0:null});else SpA.set({f:()=>0});
 const q=Rain.P;SpB.P.sc=Rn.sc;if(q)SpB.set({x:q.x,rx:q.w/2,h:Math.max(.5,q.L),f:x=>Rain.pondAt(x)*.9});else SpB.set({f:()=>0})}
const of=(i,x)=>SpA.P.sc===i&&SpA.D(x)>.8?SpA:SpB.P.sc===i&&SpB.D(x)>.8?SpB:null;
// 溅一下：k 多大。溅到旁边的东西在 splashOn 里
function hit(i,x,k){const s=of(i,x);if(!s)return false;if(s.hit(x,k)){if(k>.7)SQ.push({sc:i,x,k});return true}return false}
function shell(d){const k=SB.k,P=SB.pose;sh=null;if(sn.st=='gone'||!sn.br||!P){vy=0;return}const i=k.scr,s=scr[i];if(!s)return;const x=P.x-s.x0,fl=P.y>s.y0+s.h-3&&abs(P.a)<4,R1=31*sn.k;
 if(k.st=='fall'){vy=k.vy;fall=1;return}
 if(fall){fall=0;if(fl&&vy>180)hit(i,x,Math.min(2.2,.7+vy/1100)*(k.b>.5?.6:1))}
 if(!['roll','floor','wall'].includes(k.st)||!fl)return;const v=k.v||0,w=of(i,x);if(w)k.v*=Math.exp(-d*w.drag(x,v));sh={i,x,v,R:R1};
 if(w&&abs(v)>420&&abs(x-lx)>40){lx=x;SQ.push({sc:i,x:x-Math.sign(v)*20,k:Math.min(1.8,abs(v)/900)*Math.min(1.2,w.D(x)/6)})}}
function step(d){sync();const f0=F;shell(d);for(const s of both){const i=s.P.sc,on=sh&&sh.i===i;if(i<0||!scr[i]){continue}use(i);s.step(d,on?{x:sh.x,v:sh.v,R:sh.R,down:1,jump:ls!==i}:null)}ls=sh?sh.i:-1;use(f0)}
const draw=i=>{let a='',b='';for(const s of both)if(s.P.sc===i&&!s.calm){a+=s.ground(GY)+s.sheet(GY,1);b+=s.sheet(GY,0)+s.air(GY)}return[a?g2(OX,OY,a):'',b?g2(OX,OY,b):'']};
return{step,hit,of,draw,get sh(){return sh},eta:x=>SpA.calm?0:SpA.etaAt(x),busy:i=>!SpA.calm&&SpA.P.sc===i,
 float:(i,x)=>{const s=of(i,x);return s?s.surf(x)*.9+.5*sin(T/500+x*.05):0},coat(){const k=SB.k;if(!sn.br||!sh)return'';const s=of(sh.i,sh.x)||(SpA.film>.03?SpA:SpB);return s.coat(sh.R,sh.v)},reset(){SpA.clear();SpB.clear();SQ=[];sh=null}}})();
