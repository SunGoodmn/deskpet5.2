# 水坑、阳光、黏液：从预览页取出画法，写成 nature.js（只在改画法时需要重跑）
import re
R='/home/claude/'
def cut(s,a,b): i=s.index(a);return s[i:s.index(b,i)]
def rp(s,a,b,n=1):
    assert s.count(a)==n,(s.count(a),a[:110]);return s.replace(a,b)
M=open(R+'mix/index.html').read();M=M[M.index("const Lt={x:0"):]
A=cut(M,"const Lt={x:0","// ───── 菜")
defs=re.search(r"const sunDefs=`(.*?)`;",A,re.S).group(1);A=re.sub(r"const sunDefs=`.*?`;","",A,flags=re.S)
A=rp(A,"const Lt={x:0,y:0,wall:0,w:5,g:0,ph:0,a:0,x0:0,x1:0,u:0,on:0}","const Lt={x:0,h:0,wall:0,sc:0,w:5,g:0,st:0,t:0,dur:150,ph:0,mv:70,fast:1,used:0,hr:9}")
A=rp(A,"hour<=12?-1:1","Lt.hr<=12?-1:1");A=rp(A,"abs(hour-12)","abs(Lt.hr-12)");A=rp(A,"(12-hour)/6","(12-Lt.hr)/6")
A=rp(A,"LIT=x=>Lt.wall?0:prof(x-Lt.x)","LIT=x=>Lt.wall||Lt.sc!==F?0:prof(x-Lt.x)")
A=rp(A,"translate(${n(Lt.wall>0?WX:ww-WX)} ${n(Lt.y)})","translate(${n(Lt.wall>0?0:ww)} ${n(GY-Lt.h)})")
A=rp(A,"Lt.ph+=d;Lt.g+=((Lt.on?1:0)-Lt.g)*Math.min(1,d/1.1);","Lt.ph+=d;")
i=A.index("const Pd={x:0");j=A.index("\n",i);A=A[:i]+"const Pd={x:0,sc:0,g:0,st:0,t:0,w:5,h:9,dur:90,a:[0,0,0],rp:[],ph:0,busy:0,fast:1,seen:0};"+A[j:]
A=rp(A,"const inP=x=>Pd.g>.05&&","const inP=x=>Pd.sc===F&&Pd.g>.05&&")
i=A.index("function newPool(");j=A.index("function poolFront(");A=A[:i]+A[j:]
A=rp(A,"p=P.find(p=>!p.wall&&inP(p.x));let s='';if(p){const c=p.x,m=RX(),","c=front0();let s='';if(c!=null){const m=RX(),")
A=A.replace("x1=\"${n(c-46)}\" x2=\"${n(c+46)}\"","x1=\"${n(c-60)}\" x2=\"${n(c+60)}\"").replace("[.3,.72],[.7,.72]","[.24,.76],[.76,.76]")
A=rp(A,"if(Pd.g<.05||Lt.wall||Lt.g<.02)return'';","if(Pd.g<.05||Lt.wall||Lt.g<.02||Lt.sc!==Pd.sc)return'';")
A=A.replace("Q.beam/100","1").replace("!Q.beam","0").replace("Q.bh*50","230").replace("*Q.dust/100","").replace("Q.glint/100","1").replace("Q.gsp/100","1")
D=cut(M,"function wetLeaves(p)","// ───── 一场一场")
D=re.sub(r"\bp\.open\b","p.op1",D);D=re.sub(r"\bp\.dr\b","p.wd",D);D=re.sub(r"\bp\.dt\b","p.wq",D);D=re.sub(r"\bp\.wet\b","p.wz",D);D=re.sub(r"\bp\.px\b","p.wx",D);D=re.sub(r"\bp\.g0\b","p.wg",D);D=re.sub(r"\bp\.dw\b","p.dws",D);D=re.sub(r"\bp\.sq\b","p.wsq",D);D=re.sub(r"\bp\.x\b","p.X",D);D=D.replace("f.p.x","f.p.X").replace("plantOpt(p)","PM.opt(p)").replace("Q.drops/100","1").replace("PX*","100*")
D=rp(D,"if(p.wq>1.6&&Pd.st>=2)","if(Pd.busy)p.wq=0;if(p.wq>1.6&&Pd.st>=2)")
D=rp(D,"if(p.wq>6)p.op1+=(1-p.op1)*Math.min(1,d*.25)","if(p.wq>6)p.op1+=(1-p.op1)*Math.min(1,d*.25);if(p.wq>40&&!Pd.st){p.wd=0;p.wz=0;p.op1=1;p.wsq=0}")
D=rp(D,"p.wd=2;p.wq=0;","p.wd=2;p.wq=0;log('菜在喝水');")
N=open(R+'night/sc.js').read()
T=cut(N,"const star=(x,y,r,z,o","const NS={")
T=T.replace("Q.life","13").replace("Q.sl/100",".13").replace("Q.gl/100","1").replace("GY","0").replace("LIT(p.x)","TL0(p.x)").replace("hs(","hsh(")
T=rp(T,"function trailDraw(){if(!TR.length)return''","function trailDraw(TR,id0){if(!TR.length)return''");T=rp(T,"id='tg'+run.indexOf(r)","id='tg'+id0+'_'+run.indexOf(r)")
o="""// ================== 天气：水坑、阳光、蜗牛的黏液 ==================
const Nt=(()=>{const abs=Math.abs;let hrs=null;const c0=document.createElement('canvas');
const hour=()=>{if(hrs!=null)return hrs;const d=new Date();return d.getHours()+d.getMinutes()/60},isNight=()=>{const h=hour();return h>=20||h<6},isDay=()=>{const h=hour();return h>=6&&h<18};
const front0=()=>{const f=F;let c=null;if(!me.out&&!me.wl&&me.sc===F){const x=snap&&snap.p?snap.p[0]:me.x;if(inP(x)||inP(x-30)||inP(x+30))c=x}if(c==null&&sn.st!='gone'&&sn.sc===F&&!sn.surf&&(inP(sn.x)||inP(sn.x+20)||inP(sn.x-20)))c=sn.x;if(c==null){const p=plants.find(p=>p.sc===F&&!p.wall&&p.X!=null&&inP(p.X));if(p)c=p.X}use(f);return c};
"""+A+D+"""
// ── 来一滩水 / 一片光
const midOK=(x,r,i)=>!(Rite.on&&RS===i&&abs(x-scr[i].w/2)<r+130);
function addPool(force){if(Pd.st||!E.pool)return false;const L=scr.map((_,i)=>i).sort(()=>Math.random()-.5);if(force&&!me.out)L.unshift(me.sc);const w=3.2+3.3*(Math.random()+Math.random())/2;for(const i of L){const s=scr[i],r=w*25+66;if(s.w<r*2+20)continue;for(let k=0;k<8;k++){const x=rnd(r,s.w-r);if(!midOK(x,w*25,i))continue;
 Object.assign(Pd,{x,sc:i,w,h:9*mix(.88,1.12,(w-3.2)/3.3),g:0,t:0,st:1,rp:[],busy:0,fast:force?.3:1,quick:force?4:1,seen:0,dur:rnd(60,120),a:[rnd(0,6),rnd(0,6),rnd(-.16,.16)]});log('底边积起一滩水');cnt('水坑');return true}}return false}
function sun(force){if(Lt.st||!E.sun||!force&&!isDay())return false;let h=hour();if(!isDay()){h=Math.random()<.5?rnd(8,11):rnd(13.5,16.5)}const L=scr.map((_,i)=>i).sort(()=>Math.random()-.5);if(force&&!me.out)L.unshift(me.sc);const f0=F;for(const i of L){use(i);const wl=h<11?-1:h>13?1:0,okW=wl&&PM.solid(wl,GY-60)&&PM.solid(wl,GY-330)&&GY>430;
 if(okW&&Math.random()<.4){Object.assign(Lt,{wall:wl,w:4*rnd(.9,1.1),h:rnd(170,250)});Lt.mv=(wl<0?-1:1)*rnd(50,100)}else{const w=5.2*rnd(.88,1.12),r=w*25+20;if(ww<r*2+20)continue;let x=0,ok=0;for(let k=0;k<8&&!ok;k++){x=rnd(r+30,ww-r-30);ok=midOK(x,r,i)}if(!ok)continue;Object.assign(Lt,{wall:0,w,x});Lt.mv=-rnd(50,100)}
 Object.assign(Lt,{sc:i,g:0,st:1,t:0,hr:Math.max(6,Math.min(18,h)),dur:rnd(120,240),quick:force?4:1,used:0});log(Lt.wall?'阳光照到侧边上了':'底边照进来一片阳光');cnt('阳光');use(f0);return true}use(f0);return false}
// 某处晒到多少：surf 0 底边（位置是横坐标），1 左墙、-1 右墙（位置是离底边多高）
const lit=(sc,surf,p)=>Lt.g<.02||Lt.sc!==sc||(surf||0)!==Lt.wall?0:prof(p-(surf?Lt.h:Lt.x)),litMe=()=>me.wl?lit(me.sc,me.wl,me.wl<0?me.x:scr[me.sc].h-me.x):lit(me.sc,0,me.x);
const nearP=p=>Pd.g>.2&&Pd.sc===p.sc&&!p.wall&&abs(PM.pos(p)[0]-Pd.x)<RX()+40;
const boost=p=>1+((p.sl||0)>.3?.3:0)+(p.nw?.2:0);
let tm=0,rP=180,rS=300;
function step(d,f){const f0=F;sunStep(d);Pd.ph+=d*.35;
 if(Lt.st){const e=f*(Lt.st==1?Lt.quick:1),v=Lt.mv/(Lt.dur+40)*f;if(Lt.wall)Lt.h+=v;else Lt.x+=v;if(Lt.st==1&&(Lt.g+=e/20)>=1){Lt.g=1;Lt.st=2;Lt.t=0}else if(Lt.st==2&&((Lt.t+=e)>=Lt.dur||!E.sun))Lt.st=3;else if(Lt.st==3&&(Lt.g-=e/20)<=0){Lt.g=0;Lt.st=0}if(Lt.st==1&&!E.sun)Lt.st=3}
 if(Pd.st){const e=f*(Pd.st==1?Pd.quick:1);if(Pd.st==1&&(Pd.g+=e/30)>=1){Pd.g=1;Pd.st=2;Pd.t=0}else if(Pd.st==2&&!Pd.busy&&((Pd.t+=e)>=Pd.dur||!E.pool))Pd.st=3;else if(Pd.st==3&&!Pd.busy&&(Pd.g-=e/60*(Pd.fast==2?2:1))<=0){Pd.g=0;Pd.st=0;Pd.busy=0}if(Pd.st==1&&!E.pool)Pd.st=3}
 for(const r of Pd.rp)r.t+=d;Pd.rp=Pd.rp.filter(r=>r.t<1);for(const f of FLW)f.t+=d;FLW=FLW.filter(f=>f.t<.8);
 for(const p of plants){use(p.sc);const[x,y]=PM.pos(p);p.X=x;const t=p.mode!='grow'?0:p.wall&&!PM.isCorner(p)?lit(p.sc,p.wall,GY-y+46):lit(p.sc,0,x);p.sl=(p.sl||0)+(t-(p.sl||0))*Math.min(1,d*3);if(p.sl<.004)p.sl=0;p.nw=nearP(p);p.op1=p.op1??1;p.wd=p.wd||0;p.dws=p.dws||[];
  if(p.mode=='grow'&&!p.wall&&p.t>.12&&!(p.w>0)&&!p.L){if(p.wd||Pd.sc===p.sc)drink(p,d)}else if(p.wd){p.wd=0;p.op1=1;p.wsq=0;p.dws=[]}}
 tm+=d;if(tm>.25){tm=0;for(const s of seeds)if(s.stuck&&!s.end){use(s.sc);if(!s.wall&&inP(s.x))s.wt=1;if(lit(s.sc,s.wall,s.wall?GY-s.y:s.x)>.3)s.su=1}const H=Hide.H,l=Hide.Hl;if(H.on){use(l.sc);if(inP(l.x))H.w=1;if(LIT(l.x)>.3)H.s=1}}
 if(f>0){if((rP-=d)<=0){rP=180;if(lk(RULE.pool))addPool()}if((rS-=d)<=0){rS=300;if(lk(RULE.sun))sun()}}
 trailStep(d);for(const z of SW){z.t+=d;z.vy+=(z.w?500:90)*d;z.x+=z.vx*d;z.y+=z.vy*d}SW=SW.filter(z=>z.t<(z.w?.7:.9)&&z.y<z.gy);use(f0)}
// ── 黏液：分“哪块屏、哪条边”记，画的时候再转过去
let TR=[],lastD=null,TL0=()=>0,SW=[];const hsh=i=>{const v=sin(i*12.9898)*43758.5453;return v-Math.floor(v)};
function trailStep(d){for(const p of TR)p.t+=d;if(TR.length)TR=TR.filter(p=>p.t<13*(1+.35*p.h));const s=sn;if(s.st=='gone'||s.e<.5||!['crawl','come','turnW','wetOut','down'].includes(s.st)){lastD=null;return}const sf=s.surf||0,x=(sf==1||sf==-1?s.h:s.x)-s.fl*s.k*46,L=lit(s.sc,sf,x),dot=L>.3?1:0;if(lastD&&(lastD.sf!==sf||lastD.sc!==s.sc))lastD=null;
 if(dot){if(!lastD||abs(x-lastD.x)>9){TR.push({x,t:0,h:hsh(x),dot:1,r:rnd(2.6,3.5),sf,sc:s.sc});lastD={x,sf,sc:s.sc}}}else if(!lastD||abs(x-lastD.x)>1.4){const j=!!lastD&&abs(x-lastD.x)<4;TR.push({x,t:0,h:hsh(x*.7),dot:0,j,sf,sc:s.sc});lastD={x,sf,sc:s.sc}}if(TR.length>700)TR.splice(0,TR.length-700)}
"""+T+"""
const trails=i=>{if(!TR.length)return'';let o='';const s=scr[i];for(const sf of[0,1,-1,2]){const L=TR.filter(p=>p.sc===i&&p.sf===sf);if(!L.length)continue;TL0=x=>lit(i,sf,x);const tf=sf==0?`translate(${s.x0} ${s.y0+s.h})`:sf==1?`matrix(0 -1 -1 0 ${s.x0} ${s.y0+s.h})`:sf==-1?`matrix(0 -1 1 0 ${s.x0+s.w} ${s.y0+s.h})`:`matrix(1 0 0 -1 ${s.x0} ${s.y0})`;o+=`<g transform="${tf}">${trailDraw(L,i+'_'+(sf+1))}</g>`}return o};
const sweat=()=>SW.map(z=>`<path transform="translate(${n(z.x)} ${n(z.y)}) scale(${z.w?.55:.8})" d="M0 -4C2 -1 3 .6 3 2.2A3 3 0 0 1 -3 2.2C-3 .6 -2 -1 0 -4Z" fill="#9AD0EA" stroke="#F2FBFF" stroke-width=".8" opacity="${cl((.9-z.t)*3).toFixed(2)}"/>`).join('');
// ── 影子：晒到的菜、乌鸦、蜗牛
function shades(){if(Lt.g<.02)return'';let o='';const t=Math.tan(tl());if(!Lt.wall){for(const p of plants)if(p.sc===F&&p.sl>.02&&!p.wall)o+=`<ellipse cx="${n(p.X+t*16)}" cy="${n(GY-.6)}" rx="${n(34*p.t+abs(tl())*14)}" ry="3" fill="url(#sh0)" opacity="${Math.min(1,p.sl*1.2).toFixed(2)}"/>`;
 if(sn.st!='gone'&&sn.sc===F&&!sn.surf&&GY-sn.y<3){const a=LIT(sn.x);if(a>.03)o+=`<ellipse cx="${n(sn.x+t*7)}" cy="${n(GY-.6)}" rx="${n(sn.k*(34+18*sn.e))}" ry="2.2" fill="url(#sh0)" opacity="${(a*.8).toFixed(2)}"/>`}}
 const s=snap;if(s&&s.p&&!me.out&&me.sc===F&&C.m=='w'){const a=litMe(),fl=s.fl||0;if(a>.02&&GY-s.p[1]<3&&!me.wl&&!Lt.wall)o+=`<ellipse cx="${n(s.p[0]+t*13)}" cy="${n(GY-.6)}" rx="${n(26+fl*12+abs(t)*7)}" ry="2.6" fill="url(#sh0)" opacity="${(a*.8).toFixed(2)}"/>`}return o}
const back=i=>{let o='';const f=F;use(i);if(Lt.g>.01&&Lt.sc===i)o+=spot()+beams(.8)+shades();if(Pd.g>.01&&Pd.sc===i)o+=poolBack();const r=o?g2(OX,OY,o):'';use(f);return r};
const front=i=>{let o='';const f=F;use(i);if(Pd.g>.01&&Pd.sc===i)o+=poolFront()+glints()+flow();for(const p of plants)if(p.sc===i&&p.dws&&p.dws.length)o+=dew(p);if(Lt.g>.01&&Lt.sc===i)o+=beams(.42)+dust();const r=o?g2(OX,OY,o):'';use(f);return r};
// 照在身上的光：给画面用
const glow=(a)=>a<.05?0:[+a.toFixed(2),+(Lt.wall?Lt.wall*cos(EL()):-sin(tl())).toFixed(2),+(Lt.wall?-sin(EL()):-cos(tl())).toFixed(2)];
const sunOf=p=>{const a=Math.round((p.sl||0)*20)/20;if(a<.03)return null;const r=v=>Math.round(v*25)/25,t=tl();return[a*6,r(Lt.wall?Lt.wall*cos(EL()):-sin(t)),r(Lt.wall?sin(EL()):cos(t))]};
const fold=()=>{const h=hour();return h>=18&&h<20?ease((h-18)/2):h>=20||h<6?1:h<7.5?1-ease((h-6)/1.5):0};
return{Pd,Lt,HT,RX,RY,WY,inP,ripple,pool:addPool,sun,lit,litMe,LIT,step,back,front,trails,sweat,glow,sunOf,boost,isNight,isDay,hour,side:SIDE,foldO:()=>mix(1,.45,fold()),drop(x,y,vx,vy,w){SW.push({x,y,vx,vy,t:0,w,gy:OY+GY})},
midClear:i=>!(Pd.st&&Pd.sc===i&&abs(Pd.x-scr[i].w/2)<Pd.w*25+130)&&!(Lt.st&&!Lt.wall&&Lt.sc===i&&abs(Lt.x-scr[i].w/2)<Lt.w*25+90),
rolls:()=>[rP,rS],set hr(v){hrs=v},reset(){Object.assign(Pd,{g:0,st:0,rp:[],busy:0});Object.assign(Lt,{g:0,st:0});TR=[];SW=[];FLW=[];lastD=null},screens(map){for(const o of[Pd,Lt])if(o.st){const j=map[o.sc]??-1;if(j<0||(o===Lt&&o.wall)||(o.x>scr[j].w-60)){o.st=0;o.g=0;o.busy=0}else o.sc=j}TR=[];SW=[]}}})();
"""
open(R+'desk/src/parts/nature.js','w').write(o);open(R+'desk/src/parts/sundefs.svg','w').write(defs);print(len(o),len(defs))
