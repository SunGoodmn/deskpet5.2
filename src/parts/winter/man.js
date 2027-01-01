// ================== 雪人（5.0 冬） ==================
// 一个会动的木偶：身子球、（中间球）、头球、两根树枝手、一截枯茎鼻子。动作写成一段段“剧本”（生成器），一帧喂一次时间。
// 单位 50 = 1 厘米。雪从地上拿、碎了还回地上，用的是 Snow 里的那一排雪。
const Man=(()=>{const{sin,cos,PI,abs,min,max,hypot,atan2,sqrt,exp,floor}=Math,cl=(v,a=0,b=1)=>min(b,max(a,v)),ez=u=>{u=cl(u);return u*u*(3-2*u)},mix=(a,b,u)=>a+(b-a)*u,rnd=(a=0,b=1)=>a+Math.random()*(b-a),DG=PI/180,C=SnowCore;
const back=u=>{u=cl(u);return 1+2.2*(u-1)**3+1.2*(u-1)**2};
const D={tall:1.3,head:.72,roll:.45,step:1.7,far:.9,arm:.98,thin:1,nose:1,near:3,low:6,push:1.25,make:1,three:30,swing:45,wake:30,again:9};
const K={...D};let M=null,co=null,ptr=null,held=0,cmd=null,click=0,deb=[],wait=0,T=0,plant=null,big=null,env=null;
// ---------- 地 ----------
const F=()=>Snow.f,G=3,col=x=>max(0,min(F().columns-1,floor(x/G)));
const own=i=>F().depth[i]-F().packed[i]*F().give;
const gh=(x,hw=12)=>{let s=0,w=0;for(let i=col(x-hw);i<=col(x+hw);i++){const q=1-abs((i+.5)*G-x)/(hw+G);if(q>0){s+=q*own(i);w+=q}}return w?s/w:0},gy=(x,hw)=>Snow.H-gh(x,hw)-(env?env.up(x):0);
const dirty=()=>{F().version++;F().awake=true};
const take=(x,hw,k)=>{const f=F();let a=0;for(let i=col(x-hw);i<=col(x+hw);i++){const w=max(0,1-((i+.5)*G-x)**2/(hw+1)**2),v=f.depth[i]*min(1,k*w);f.depth[i]-=v;f.packed[i]=min(f.packed[i],f.depth[i]);f.firm[i]=min(f.firm[i],f.depth[i]);f.bonded[i]=min(f.bonded[i],f.depth[i]);a+=v*G}dirty();return a};
// 要多少雪就从近到远收多少，每格最多拿走四成；真不够才少给
const gather=(x,want)=>{const f=F(),c=col(x);let a=0;for(let k=0;k<f.columns&&a<want;k++)for(const i of k?[c-k,c+k]:[c]){if(i<0||i>=f.columns||a>=want)continue;const v=min(f.depth[i]*.4,(want-a)/G);f.depth[i]-=v;f.packed[i]=min(f.packed[i],f.depth[i]);f.firm[i]=min(f.firm[i],f.depth[i]);f.bonded[i]=min(f.bonded[i],f.depth[i]);a+=v*G}dirty();return a};
const press=(x,hw,d)=>{const f=F();for(let i=col(x-hw);i<=col(x+hw);i++){const w=max(0,1-((i+.5)*G-x)**2/hw**2),p=min(f.depth[i]-f.packed[i],d*w/f.give);if(p>0){f.packed[i]+=p;f.firm[i]=max(f.firm[i],f.packed[i])}}dirty()};
const bits=(x,y,n,v=70,a=4)=>{for(let i=0;i<n;i++)C.emitGrain(Snow.w.grains,x+rnd(-5,5),y-rnd(0,4),rnd(-v,v),-rnd(20,v*1.6),n&&(take(x+rnd(-9,9),21,a/(28*max(4,own(col(x)))))+.01),C.GRAIN.fine)};
const A=r=>C.areaForRadius(r);
// 踩到、滚到、撑到的地方：告诉雪面和塔菜
const tread=(x,r,k,d,dir)=>{if(typeof Win=='undefined')return;k=='roll'?Win.mark(x,'roll',dir):k=='poke'?Win.mark(x,'twig',dir):Win.mark(x,'sit',dir,0,r*1.7);typeof Tc!='undefined'&&Tc.tread(x,r,k,d,dir)};
// ---------- 造一个 ----------
const sizes=n=>{const h=K.tall*50*(n==3?1.6/1.3:1);if(n==3){const R=h*.225;return[R,R*.78,R*.78*K.head*1.02]}const R=h/(1.86+1.72*K.head);return[R,R*K.head]};
function mk(x,rs,o={}){const s=()=>Math.random();return{x,d:rnd()<.5?1:-1,rs,sd:rs.map(s),an:rs.map(()=>rnd(0,6)),n:rs.length,bn:0, // bn 已经摞好几个
 lift:0,tilt:0,sq:0,sx:0,yaw:.5,pit:0,ht:0,hx:0,hy:0,eye:0,mouth:0,btn:0,nose:0,noseL:1,wink:0,twig:[0,0],h:[[0,0],[0,0]],grip:[0,0],free:1,hd:{st:'on',x:0,y:0,a:0,vx:0,vy:0},core:[],vis:1,shake:0,...o}}
// 目标姿势：每帧往它靠；手给的是世界坐标
const P={tilt:0,yaw:.5,pit:0,ht:0,hx:0,hy:0,h:[null,null],k:9,hk:[12,12]};
// 身子各处在哪：从脚底往上摞，整个绕脚底歪
function at(){const m=M,B=[m.x+m.sx,gy(m.x,m.rs[0]*.7)-m.lift+1.6],c=cos(m.tilt),s=sin(m.tilt),up=(h,x=0)=>[B[0]+s*h+c*x,B[1]-c*h+s*x],sq=1-m.sq;const o={B,c:[],up};let h=0;for(let i=0;i<m.n;i++){const r=m.rs[i],last=i==m.n-1;if(i==0)h=r*.93*sq;else h+=m.rs[i-1]*(.88+.12*(1-r/m.rs[i-1]))*sq+r*(.74);o.c.push(last?up(h+m.hy,m.hx):up(h));o.h=h}
 const i=m.n-2,q=o.c[max(0,i)],R=m.rs[max(0,i)];o.sh=[-1,1].map(e=>{const x=e*cos(m.yaw)*.84*R,y=.26*R;return[q[0]+cos(m.tilt)*x+sin(m.tilt)*y,q[1]+sin(m.tilt)*x-cos(m.tilt)*y]});o.R=R;o.near=m.yaw>0?0:1;return o}
const LA=()=>M.rs[0]*K.arm;  // 手平时的长短；够东西、撑地时随便伸长，不封顶
const rest=(i,o=at())=>{const e=i?1:-1,c=cos(M.yaw),L=LA();return[o.sh[i][0]+e*L*(.42+.5*abs(c))*(c>=0?1:-1)*(abs(c)<.25?.6:1),o.sh[i][1]-L*.4]};
const neutral=()=>{P.tilt=P.ht=P.hx=P.hy=P.pit=0;P.k=9;const o=at();P.h=[rest(0,o),rest(1,o)];P.hk=[12,12]};
function relax(d){const m=M,k=1-exp(-d*P.k);m.tilt+=(P.tilt-m.tilt)*k;m.yaw+=(P.yaw-m.yaw)*k;m.pit+=(P.pit-m.pit)*k;m.ht+=(P.ht-m.ht)*k;m.hx+=(P.hx-m.hx)*k;m.hy+=(P.hy-m.hy)*k;for(let i=0;i<2;i++)if(P.h[i]){const q=1-exp(-d*P.hk[i]);m.h[i]=[mix(m.h[i][0],P.h[i][0],q),mix(m.h[i][1],P.h[i][1],q)]}}
const tw=function*(t,f){let u=0;while(u<t){u=min(t,u+(yield));f&&f(u/t,u)}},zz=t=>tw(t);
// ---------- 一堆小工具 ----------
const mouseNear=()=>M&&ptr&&!M.perch&&M.free&&!held&&(()=>{const o=at();return hypot(ptr[0]-M.x,ptr[1]-(o.B[1]-o.h*.55))<K.near*50})();
const wall=(x,d)=>{const r=M.rs[0]+6;if(x<r+8&&d<0||x>Snow.W-r-8&&d>0)return 1;if(env&&env.wet(x+d*(M.rs[0]+7))&&!env.wet(x))return 1;if(M.pass)return 0;if(plant)for(const px of plant.all||[plant.x])if((px-x)*d>0&&abs(px-x)<r+(plant.wide||16))return 1;for(const b of Snow.w.balls.list)if((b.x-x)*d>0&&abs(b.x-x)<r+b.radius+4&&b.y>Snow.H-70)return 1;return 0};
const face=function*(d,y=.95){if(M.d===d&&abs(M.yaw-d*y)<.12)return;M.d=d;P.yaw=d*y;P.k=7;yield*tw(.45,()=>{const o=at();P.h=[rest(0,o),rest(1,o)]})};
// ---------- 走法一：慢滚。底下的球滚，上面稳着 ----------
function*roll(to,stopAt=0,fast=1){const m=M,R=m.rs[0];yield*face(to>m.x?1:-1);let v=0,ph=0;const V=K.roll*50*fast;while(1){const d=yield,D=(to-m.x)*m.d,stop=D<1||m.perch&&!m.riding||tooHot()||mouseNear()||wall(m.x,m.d)||stopAt&&cmd;v+=((stop?0:V*cl(D/14,.25,1))-v)*min(1,d*4);ph+=d*(2.2+v*.05);m.x+=m.d*v*d;m.an[0]+=m.d*v*d/R;if(v>1){press(m.x,R*.62,2.4*min(1,v*d/6+.25));tread(m.x,R*.95,'roll',d,m.d)}if(env){env.wipe(m.x,R*.5);if(m.r0&&m.rs[0]<m.r0[0]&&gh(m.x)>3)regrow(d*v*.0009)}
  P.tilt=m.d*(1.2+2.4*sin(ph))*DG;P.ht=-m.d*(3+3.4*sin(ph+.5))*DG;P.hx=1.1*sin(ph+.9);P.yaw=m.d*.95;P.k=7;const o=at(),L=LA();for(const i of[0,1]){const l=L*(i==o.near?1.3:.95),a=.3+.13*sin(ph);P.h[i]=[o.sh[i][0]+m.d*l*cos(a),o.sh[i][1]-l*sin(a)]}P.hk=[14,14];if(stop&&v<1.2)break}
 neutral()}
// ---------- 走法二：撑着荡。手伸前撑住 → 身子荡过去 → 落地回正 → 手再往前 ----------
function*swing(to){const m=M,R=m.rs[0];yield*face(to>m.x?1:-1,1.05);while((to-m.x)*m.d>6&&!mouseNear()&&!cmd&&!m.perch){const st=K.far*50,go=min(st,max(16,(to-m.x)*m.d));if(wall(m.x+m.d*(go-6),m.d))break;const x0=m.x,ic=env&&env.ice(m.x+m.d*go),px=x0+m.d*go*.52,h0=m.h.map(h=>[...h]),TT=K.step,o0=at();
  const land=[0,1].map(i=>{const x=px+(i==o0.near?2.5:-2.5);return[x,gy(x,5)+2]});P.k=16;P.yaw=m.d*1.05;
  yield*tw(TT*.34,u=>{const q=ez(u);P.tilt=m.d*9*q*DG;P.ht=m.d*5*q*DG;P.pit=-.25*q;for(const i of[0,1]){P.h[i]=[mix(h0[i][0],land[i][0],q),mix(h0[i][1],land[i][1],q)-11*sin(PI*q)*(1-q*.4)];P.hk[i]=40}});
  for(const l of land)press(l[0],4,2);tread(px,4,'poke',0,m.d);bits(px,land[0][1],2,40);
  yield*tw(TT*.1,u=>{m.lift=2.2*ez(u);P.tilt=m.d*(9+4*u)*DG;for(const i of[0,1])P.h[i]=land[i]});
  yield*tw(TT*.33,u=>{const q=ic?(u<.4?u*u/.64:(u-.2)/.8):u<.5?2*u*u*.96+.04*u:1-(1-u)**2*2*.96-.04*(1-u); // 要落在冰上：荡到一半就匀速，落地不刹车
  m.x=x0+m.d*go*q;m.lift=2.2*(1-u)+.17*R*2*sin(PI*u)**1.1;P.k=30;P.tilt=m.d*mix(13,-19,ez(u))*DG;P.ht=m.d*mix(-2,13,ez(u*1.1))*DG;P.pit=.12;for(const i of[0,1])P.h[i]=land[i]});
  m.lift=0;if(ic){yield*slide(go/(TT*.33*.8));P.k=9;neutral();yield*zz(.25);continue}press(m.x,R*.7,4);tread(m.x,R*.5,'land',0,m.d);bits(m.x-m.d*R*.7,Snow.H-gh(m.x),4,70);bits(m.x+m.d*R*.7,Snow.H-gh(m.x),4,70);const h1=m.h.map(h=>[...h]);
  yield*tw(TT*.23,u=>{m.sq=.13*exp(-u*4)*cos(u*9);P.k=14;P.tilt=m.d*(-15*(1-ez(u*1.6))+5*sin(PI*cl(u*1.4)))*DG;P.ht=m.d*(8*(1-ez(u))-4*sin(PI*u))*DG;const o=at();for(const i of[0,1]){const t=[o.sh[i][0]+m.d*LA()*.9,o.sh[i][1]+LA()*.15],q=ez((u-.15)/.85);P.h[i]=[mix(h1[i][0],t[0],q),mix(h1[i][1],t[1],q)-9*sin(PI*q)];P.hk[i]=26}});m.sq=0}
 P.k=9;neutral();yield*zz(.25)}
// 荡到冰上：荡多快就滑多快，中间不停。落地那一下的缩压、手从身后收回来，都在滑的时候做完
function*slide(v){const m=M,R=m.rs[0],h1=m.h.map(h=>[...h]),k=env.K.man;let t=0;while(v>3&&env.ice(m.x)&&!wall(m.x,m.d)){const d=yield;t+=d;v=v*exp(-.2*d/k)-5*d/k;m.x+=m.d*v*d;env.wipe(m.x,R*.7);m.sq=.09*exp(-t*5)*sin(t*13);
  const q=ez(t/.75),z=min(1,v/45);P.k=mix(16,9,q);P.yaw=m.d*mix(1.05,.6,q);P.tilt=m.d*mix(-17,(-6+5*sin(t*2.6))*z,q)*DG;P.ht=m.d*mix(11,4*sin(t*2.6+1)*z,q)*DG;P.pit=.1*q;const o=at(),L=LA();P.h=[0,1].map(i=>{const e=i?1:-1,a=ez((t-.04)/.6),w=[o.sh[i][0]+e*L*1.15,o.sh[i][1]-L*(.25+.45*sin(t*5+i*PI)*z)];return[mix(h1[i][0],w[0],a),mix(h1[i][1],w[1],a)-7*sin(PI*a)]});P.hk=[24,24]}
 m.sq=0;// 滑出冰面，雪把它拖住，不是一下钉住
 while(v>3&&!wall(m.x,m.d)&&!env.ice(m.x)){const d=yield;v=max(0,v-150*d);m.x+=m.d*v*d;m.an[0]+=m.d*v*d/R;press(m.x,R*.6,3*d*10);P.tilt=m.d*min(8,v*.14)*DG;const o=at();P.h=[rest(0,o),rest(1,o)];P.hk=[7,7]}
 const g=min(5,2+v*.1);yield*tw(.8,u=>{P.tilt=m.d*g*sin(PI*u)*(1-u)*DG;P.ht=-m.d*g*.5*sin(PI*u)*DG;P.pit=0})}
// ---------- 温泉边：化一点，赶紧退开 ----------
const tooHot=()=>env&&env.hot(M.x)<M.rs[0]+20&&env.side(M.x)==M.d;
const regrow=k=>{const m=M;for(let i=0;i<m.rs.length;i++)m.rs[i]=min(m.r0[i],m.rs[i]+m.r0[i]*k)};
function*scald(){const m=M,s=env.side(m.x);m.r0=m.r0||[...m.rs];P.k=9;m.free=0;yield*face(s,.9);const r=[...m.rs];yield*tw(.9,(u,t)=>{for(let i=0;i<r.length;i++)m.rs[i]=max(m.r0[i]*.86,r[i]*(1-.045*u));P.tilt=-s*13*ez(u*4)*DG;P.ht=-s*8*DG;m.wide=1.2;const o=at();for(const i of[0,1]){P.h[i]=[o.sh[i][0]+(i?1:-1)*LA()*.9,o.sh[i][1]-LA()*(.75+.3*sin(t*17+i*2))];P.hk[i]=26}if(rnd()<.3){const c=o.c[floor(rnd(0,m.n))];env.drip(c[0]+s*rnd(4,14),c[1]+rnd(0,8))}});m.wide=1;m.free=1;const far=cl(m.x-s*rnd(110,170),m.rs[0]+12,Snow.W-m.rs[0]-12);yield*roll(far,0,2.6)}
// 走到冰边上，荡上去滑一趟
function*skate(){const m=M,p=env.list.find(p=>p.st=='ice');if(!p)return;const d=m.x<p.x?1:-1,to=p.x-d*(p.rx+m.rs[0]+4);if(abs(to-m.x)>4)yield*roll(to,0,2.6);if(mouseNear()||m.hd.st!='on')return;m.d=d;yield*swing(m.x+d*K.far*50)}
// ---------- 装不动；点一下就露馅 ----------
function*freeze(){const m=M;m.free=1;P.k=22;neutral();P.yaw=(m.yaw>=0?1:-1)*.5;P.k=22;let far=0;click=0;while(far<1.1){const d=yield;const o=at();P.h=[rest(0,o),rest(1,o)];P.hk=[20,20];far=mouseNear()?0:far+d;if(click){click=0;yield*look()}if(cmd)far=9}
 // 走了？先偷偷左右瞄一眼
 P.k=6;const y=P.yaw;for(const a of[y+.7,y-1.1,y])yield*(P.yaw=a,tw(.42));}
const aim=()=>{const o=at(),h=o.c[M.n-1],dx=ptr[0]-h[0],dy=ptr[1]-h[1];P.yaw=cl(atan2(dx,55),-1.15,1.15);P.pit=cl(atan2(-dy,60),-.75,.75)};
function*look(){const m=M;P.k=10;yield*tw(1.7,u=>{if(ptr)aim();P.ht=(m.yaw>0?1:-1)*7*DG*sin(PI*cl(u*3))*DG*50;m.wide=1+.28*back(cl(u*6))*(1-ez((u-.8)/.2));P.hy=1.6*sin(PI*cl(u*5))});m.wide=1;P.ht=0;P.hy=0;yield*tw(.35,()=>{if(ptr)aim()});P.yaw=(m.yaw>=0?1:-1)*.5;P.pit=0}
// ---------- 闲着 ----------
function*idle(t){const m=M;neutral();const w=rnd();P.k=5;P.yaw=m.d*rnd(.2,.7);let u=0,nx=rnd(.8,2);while(u<t&&!mouseNear()&&!cmd&&!m.perch){const d=yield;u+=d;nx-=d;if(nx<0){nx=rnd(1,2.6);P.yaw=rnd(-.95,.95);P.pit=rnd(-.15,.3)}const o=at();P.h=[rest(0,o),rest(1,o)];if(w<.4&&u>.5&&u<2.3){const i=o.near;P.h[i]=[o.sh[i][0]+LA()*(.35*(i?1:-1)+.22*sin(u*11)),o.sh[i][1]-LA()*.86];P.hk[i]=18}}m.wide=1}
function*live(){const m=M;m.free=1;while(1){if(mouseNear()){yield*freeze();continue}if(click){click=0;yield*look();continue}const c=cmd;cmd=null;if(m.hd.st!='on'){yield*headless();continue}if(m.perch){yield*perched();continue}if(env&&env.hot(m.x)<m.rs[0]+22){yield*scald();continue}
  if((c=='nose2'||!m.nose&&!c)&&plant&&!m.nose){yield*fetch();continue}const to=()=>{const w=Snow.W,r=m.rs[0]+30;let x=0,k=0;do x=rnd(r,w-r);while((abs(x-m.x)<90||wall(m.x,x>m.x?1:-1)&&0)&&k++<20);return wall(m.x,x>m.x?1:-1)?2*m.x-x:x};
  const far=()=>{const d=wall(m.x,m.d)?-m.d:m.d;return cl(m.x+d*rnd(160,320),m.rs[0]+12,Snow.W-m.rs[0]-12)};
  if(Man.to){const t=Man.to;Man.to=null;m.pass=1;yield*(t.k=='swing'?swing(t.x):roll(t.x));m.pass=0;continue}m.nsw=m.nsw??T+rnd(20,40);if(c=='sweep'||!c&&T>m.nsw&&peak().h>=K.low*5){yield*sweep();K.low=rnd(4,6);if(M)m.nsw=T+rnd(6,16);continue}if(c=='skate'&&env)yield*skate();else if(c=='warm'&&env){const p=env.list.find(p=>p.fog>.15);if(p)yield*roll(p.x,0,1.6)}else if(c=='roll')yield*roll(far());else if(c=='swing')yield*swing(far());else{yield*idle(rnd(1.5,4.5));if(mouseNear()||cmd||m.perch)continue;const x=to();yield*(rnd(0,100)<K.swing?swing(x):roll(x,1))}yield}}
// ---------- 头上落了只乌鸦：僵住，或者驮着它慢滚 ----------
function*perched(){const m=M;m.free=1;P.k=16;neutral();P.yaw=m.perch*.95;P.k=14;let t=0,dip=0;while(m.perch&&m.hd.st=='on'){const d=yield;t+=d;const o=at();P.h=[rest(0,o),rest(1,o)];P.hk=[16,16];P.yaw=m.perch*.95;dip=m.land||0;m.land=max(0,dip-d*2.2);P.hy=-3*sin(PI*min(1,dip));P.ht=m.tug?m.perch*(5+3*sin(t*21))*m.tug*DG:0;if(m.carry){m.carry=0;const to=cl(m.x+m.perch*rnd(110,190),m.rs[0]+12,Snow.W-m.rs[0]-12);m.riding=1;yield*roll(to,0,.75);m.riding=0;P.k=14}}P.ht=0;P.hy=0;P.k=9}
// 头顶、鼻尖在哪（乌鸦用）
const crown=()=>{const o=at(),i=M.n-1,c=o.c[i],r=M.rs[i],L=r*1.02*K.nose*(M.noseL||1);return{x:c[0],y:c[1]-r*.93,r,L,d:M.d,nx:c[0]+sin(M.yaw)*(r*.93+L*.55),ny:c[1]+r*.04,on:M.hd.st=='on'&&M.n==M.rs.length}};
// ---------- 扫雪：中间雪多了，滚个雪球把雪推到角落，撞碎，拍实 ----------
const midAvg=(a=.16,b=.84)=>{let s=0,n=0;for(let i=col(Snow.W*a);i<=col(Snow.W*b);i++){s+=own(i);n++}return s/n};
// 中间最高的那一堆：多高、在哪
const peak=(a=.16,b=.84)=>{const f=F();let h=0,x=Snow.W/2;for(let i=col(Snow.W*a);i<=col(Snow.W*b);i++){let s=0;for(let q=-2;q<=2;q++)s+=f.depth[cl(i+q,0,f.columns-1)]/5;if(s>h){h=s;x=(i+.5)*G}}return{h,x}};
const shave=(x,hw,lo,k)=>{const f=F();let a=0;for(let i=col(x-hw);i<=col(x+hw);i++){const v=max(0,f.depth[i]-lo)*k;if(v<=0)continue;f.depth[i]-=v;f.packed[i]=min(f.packed[i],f.depth[i]);f.firm[i]=min(f.firm[i],f.depth[i]);f.bonded[i]=min(f.bonded[i],f.depth[i]);a+=v*G}dirty();return a};
// 手里的球松开：变回地上真的雪球
const letgo=(vx=0,vy=0)=>{const m=M,q=m&&m.ball;if(!q||q.head)return null;m.ball=null;m.imm=max(m.imm||0,T+1);const b=Snow.w.balls.add(cl(q.x,q.r,Snow.W-q.r),q.y,A(q.r),vx,vy);b.seed=q.s;b.angle=q.a;if(q.core)b.core=q.core;return b};
function*sweep(){const m=M,W=Snow.W,R=m.rs[0],bad=()=>mouseNear()||cmd||m.perch||m.hd.st!='on'||tooHot();const pk=peak();let d=abs(pk.x-W/2)>W*.06?(pk.x<W/2?-1:1):midAvg(.16,.5)>midAvg(.5,.84)?-1:1;m.pass=1;
 const path=d>0?W-m.x:m.x,x0=path>W*.5&&path<W*.84&&(pk.x-m.x)*d>30?m.x:cl(W/2-d*W*rnd(.06,.16),R+30,W-R-30);if(abs(x0-m.x)>8)yield*roll(x0,1,3);if(abs(x0-m.x)>14||bad()){m.pass=0;return}yield*face(d);m.d=d;yield*scoop(9);const q=m.ball;if(!q){m.pass=0;return}
 let a=A(q.r),v=0,ph=0,run=0,rest1=rnd(170,260);const lim=A(R*1.42),gap=()=>1.86*sqrt(R*q.r)+2;let off=(q.x-m.x)*d;
 while(1){const t=yield;if(bad()){letgo();m.pass=0;return}const end=d>0?W-q.r:q.r,D=(end-q.x)*d,wet=env&&env.wet(q.x+d*(q.r+5));if(wet)break;const full=a/lim,V=K.push*50*(1-.42*full);v+=(V-v)*min(1,t*2.2);if(D<=v*t+.5){q.x=end;break}ph+=t*(3+v*.07);off+=(gap()-off)*min(1,t*6);const dx=d*v*t;m.x+=dx;run+=abs(dx);m.an[0]+=dx/R;q.x=m.x+d*off;q.a+=dx/q.r;
  if(a<lim)a=min(lim,a+shave(q.x+d*q.r*.2,q.r*.62+4,4.5,min(1,t*11)));for(const b of[...Snow.w.balls.list]){if(b.held||abs(b.x-q.x)>q.r+b.radius*.6||b.y<Snow.H-80)continue;if(b.core)q.core=b.core;a+=b.area*(b.core?1:.9);Snow.w.balls.remove(b)}
  q.r+=(C.radiusForArea(a)-q.r)*min(1,t*5);q.y=gy(q.x,q.r*.5)-q.r*.93;press(m.x,R*.62,2.4);tread(q.x,q.r*.7,'roll',t,d);tread(m.x,R*.7,'roll',t,d);if(rnd()<t*5*full)bits(q.x-d*q.r*.7,gy(q.x),1,40);
  const e=min(1,full*1.2);P.k=9;P.yaw=d*1.02;P.pit=-.12;P.tilt=d*(8+11*e+2.6*sin(ph*2))*DG;P.ht=d*(2-7*e+2*sin(ph*2+1))*DG;P.hy=1.2*e*sin(ph*2);hold(q,d,ph);
  if(run>rest1&&full>.45){run=0;rest1=rnd(200,300);const v0=v;yield*tw(.25,u=>{const s=v0*(1-u)*.016;m.x+=d*s;q.x+=d*s;q.a+=d*s/q.r;hold(q,d,ph)});v=0;yield*tw(1.15,(u,t)=>{P.tilt=-d*5*sin(PI*u)*DG;P.ht=(-d*9+5*sin(t*9))*sin(PI*u)*DG;P.hy=1.6*abs(sin(t*6.5));hold(q,d,ph);const o=at(),i=o.near,c=o.c[m.n-1];P.h[i]=[c[0]+d*m.rs[m.n-1]*.7+3*sin(t*11),c[1]-m.rs[m.n-1]*.55]});P.hy=0;if(bad()){letgo();m.pass=0;return}}}
 // 撞上墙：第一下撞出裂渣，退半步，再一头顶上去，碎了
 const xm=m.x;bits(q.x+d*q.r*.8,q.y,6,90);yield*tw(.26,u=>{m.sq=.1*sin(PI*u);q.sq=.12*sin(PI*u);hold(q,d,ph);P.tilt=d*mix(14,-10,ez(u))*DG});m.sq=0;yield*tw(.5,u=>{m.x=xm-d*17*ez(u);m.an[0]-=d*.012;P.tilt=-d*13*ez(u)*DG;P.ht=-d*4*DG;const o=at();for(const i of[0,1]){P.h[i]=[o.sh[i][0]-d*LA()*.5,o.sh[i][1]-LA()*(.5+.2*i)];P.hk[i]=18}});if(bad()){letgo();m.pass=0;return}
 yield*tw(.17,u=>{m.x=xm-d*17+d*21*u*u;P.k=26;P.tilt=d*20*u*DG;for(const i of[0,1]){P.h[i]=[q.x-d*q.r*.4,q.y-q.r*(.1+.5*i)];P.hk[i]=40}});m.imm=T+4;const b=letgo(d*70,-rnd(30,70));if(b){const r=b.radius;Snow.w.balls.breakApart(b,'size',Snow.w.events);for(let i=0;i<7;i++)typeof Win!='undefined'&&Win.puff(b.x+rnd(-r,r),b.y+rnd(-r,r),-d*rnd(10,60),-rnd(6,30),rnd(5,10),.8)}m.d=d;
 yield*tw(.45,u=>{m.x-=d*20*.016*(1-u);P.k=10;P.tilt=-d*5*sin(PI*u)*DG;const o=at();for(const i of[0,1])P.h[i]=[o.sh[i][0]+(i?1:-1)*LA()*.8,o.sh[i][1]-LA()*.6]});
 // 拍一拍，拍实
 const ex=d>0?W-20:20;yield*tw(1.5,(u,t)=>{const o=at();P.tilt=d*9*DG;P.yaw=d*.95;P.ht=d*4*sin(t*9)*DG;for(const i of[0,1]){const x=mix(o.sh[i][0],ex,.62)+(i?4:-4);P.h[i]=[x,gy(x,6)-1-9*abs(sin(t*9+i*PI/2))];P.hk[i]=30}for(let k=0;k<4;k++)press(ex+rnd(-30,30),10,.12)});
 m.pass=0;neutral();P.yaw=-d*.3;yield*tw(.7,(u,t)=>{const o=at();for(const i of[0,1]){P.h[i]=[o.c[0][0]+(i?5:-5)+4*sin(t*20+i*PI),o.c[0][1]-o.R*.5];P.hk[i]=26}});neutral();if(!bad()){m.pass=1;yield*roll(W/2+d*W*rnd(-.05,.2),1,1.7);m.pass=0}}
const hold=(q,d,ph)=>{for(const i of[0,1]){const a=(i==at().near?.25:.95)+.1*sin(ph*2+i*PI);P.h[i]=[q.x-d*cos(a)*q.r*.94,q.y-sin(a)*q.r*.94];P.hk[i]=38}};
// 角落里堆得太高就自己慢慢压实
const settle=d=>{const f=F();for(let i=34;i<f.columns-34;i++)if(f.depth[i]>75&&!big){f.depth[i]-=(f.depth[i]-75)*.05*d;f.packed[i]=min(f.packed[i],f.depth[i])}for(const s of[0,1])for(let k=0;k<34;k++){const i=s?f.columns-1-k:k,h=f.depth[i];if(h>62){f.depth[i]-=(h-62)*.07*d;f.packed[i]=min(f.packed[i],f.depth[i])}}};
// ---------- 来法一：自己堆 ----------
function*grow(x,n){const rs=sizes(n),m=M=mk(x,[4,...rs.slice(1)],{n:1,free:0,twig:[0,0]});m.n=1;P.tilt=0;P.yaw=m.d*.5;m.lift=-9;bits(x,gy(x),5);yield*tw(.9/K.make,u=>{m.lift=-9*(1-back(u))+2.5*sin(PI*cl(u*2-1));m.sx=1.2*sin(u*26)*(1-u)});m.sx=0;yield*zz(.35);
 // 滚着把自己裹大：雪从地上拿，拿多少长多少
 let a=A(4),v=0,d=m.d,t=0,turn=rnd(300,430);d=m.d=x>Snow.W/2?-1:1;const goal=A(rs[0]);let run=0;while(a<goal&&t<30){const dt=(yield)*K.make;t+=dt;const R=m.rs[0];v+=((112-R*1.7)-v)*min(1,dt*2.4);m.x+=d*v*dt;m.an[0]+=d*v*dt/R;run+=v*dt;const got=take(m.x-d*R*.1,R*.75+4,min(1,dt*7))+(t>5?gather(m.x,goal*.16*dt):0);a=min(goal,a+got);m.rs[0]=C.radiusForArea(a);if(rnd()<dt*8)bits(m.x-d*R,gy(m.x),1,40);
   if(run>turn||wall(m.x,d)){d=-d;m.d=d;run=0;v*=.15;turn=rnd(200,330)}m.lift=.5*abs(sin(m.x*.09))}
 m.lift=0;yield*tw(.7,u=>{m.x+=d*v*.016*(1-u);m.an[0]+=d*v*.016*(1-u)/m.rs[0];m.tilt=d*3*DG*sin(u*9)*(1-u)});m.d=m.x>Snow.W/2?-1:1;yield*build(rs,a)}
// 有了身子以后：伸手、团球、举上去、扶正、插鼻子
function*build(rs,_a){const m=M;m.n=1;P.yaw=m.d*.35;m.yaw=P.yaw;P.k=9;yield*zz(.3);const o=at();m.h=[0,1].map(i=>[...o.sh[i]]);
 for(const i of[1,0]){yield*tw(.55/K.make,u=>{m.twig[i]=back(u);const q=at();P.h[i]=rest(i,q);P.hk[i]=30;m.shake=1.5*(1-u)});bits(m.h[i][0],m.h[i][1],1,30)}m.shake=0;yield*zz(.25);
 for(let j=1;j<rs.length;j++){yield*scoop(rs[j]);yield*hoist(j,rs[j],0)}
 yield*trim()}
function*scoop(r){const m=M,side=m.d,bx=m.x+side*(m.rs[0]+r*.9+4),q=m.ball={x:bx,r:3,a:0,s:rnd(),y:0};let a=A(3);const goal=A(r);P.yaw=side*.95;P.k=8;P.tilt=side*9*DG;let t=0;while(a<goal&&t<3.6){const d=(yield)*K.make;t+=d;const w=20+t*22,x=bx+rnd(-w,w);a=min(goal,a+gather(x,min(goal-a,goal*d/2.3)));q.r=C.radiusForArea(a);q.y=gy(bx,8)-q.r*.8;q.a+=d*1.4*sin(t*7);for(const i of[0,1]){const e=i==at().near?-.25:1,f=t*8+i*PI;P.h[i]=[bx+e*side*(q.r+7*abs(sin(f/2))),q.y-q.r*.2+4*cos(f)];P.hk[i]=24}P.tilt=side*(9+2*sin(t*8))*DG;if(rnd()<d*10)bits(x,gy(x),1,40)}yield*zz(.15)}
const top=()=>{const m=M,o=at(),r=m.rs[m.n-1],i=m.n-1;return(rr)=>{const h=o.h+r*(.88+.12*(1-rr/r))*(1-m.sq)+rr*.74;return o.up(h)}};
function*hoist(j,r,isHead){const m=M,q=m.ball,s=[q.x,q.y],sd=m.d;P.k=10;yield*tw(1.05/K.make,u=>{const e=ez(u),t=top()(r),L=1-e;q.x=mix(s[0],t[0],ez(u*1.08-.08))+sd*13*sin(PI*e);q.y=mix(s[1],t[1]-3*sin(PI*cl(u*1.2)),ez(u*1.25));q.a+=.004*sd;P.tilt=sd*(9*L-5*sin(PI*e))*DG;P.yaw=sd*mix(.95,.5,e);for(const i of[0,1]){const k=i==at().near?-.2:.95;P.h[i]=[q.x+k*sd*r,q.y+r*.35];P.hk[i]=45}});
 m.rs[j]=r;m.sd[j]=q.s;m.an[j]=q.a;m.n=j+1;m.ball=null;m.hd.st='on';m.ht=isHead?m.hd.a:0;m.hd.a=0;yield*tw(.4,u=>{m.sq=.07*sin(PI*u*2)*(1-u);P.ht=0})}
function*trim(){const m=M,r=m.rs[m.n-1];P.k=16;P.tilt=0;P.yaw=m.d*.3;yield*tw(1/K.make,(u,t)=>{const o=at(),h=o.c[m.n-1];P.ht=9*DG*sin(t*13)*(1-u);for(const i of[0,1]){P.h[i]=[h[0]+(i?1:-1)*(r*.98)+r*.1*sin(t*13),h[1]-r*.1];P.hk[i]=40}});P.ht=0;if(!m.eye){yield*tw(.35,u=>{m.eye=back(u);const o=at();P.h=[rest(0,o),rest(1,o)]});yield*tw(.25,u=>m.btn=back(u))}
 if(!m.nose)yield*stick();if(!m.mouth)yield*tw(.35,u=>m.mouth=back(u));
 yield*tw(1.5,(u,t)=>{const o=at(),i=o.near;P.h=[rest(0,o),rest(1,o)];P.h[i]=[o.sh[i][0]+LA()*(.35*(i?1:-1)+.22*sin(t*11)),o.sh[i][1]-LA()*.88];P.hk[i]=18})}
// 把手里那截枯茎插到脸上
function*stick(){const m=M,i=1-at().near;m.stalk=i;yield*tw(.5,()=>{const o=at();P.h[i]=[o.sh[i][0]+m.d*LA()*.6,o.sh[i][1]-LA()*.4];P.hk[i]=14;P.yaw=m.d*.8});yield*tw(.45,u=>{const o=at(),h=o.c[m.n-1],r=m.rs[m.n-1],q=ez(u);P.h[i]=[h[0]+sin(m.yaw)*r*(2.3-1.05*q),h[1]+r*.05];P.hk[i]=30});m.stalk=null;m.nose=1;yield*tw(.3,u=>{P.hx=-m.d*2.4*sin(PI*u);m.noseL=mix(1.12,1,u)});P.hx=0}
// 去枯菜上掰一截
function*fetch(){const m=M,d=plant.x>m.x?1:-1,to=plant.x-d*(m.rs[0]+20);if(abs(to-m.x)>4)yield*roll(to,0,1.8);if(mouseNear()||cmd||abs(plant.x-m.x)>m.rs[0]+34)return;yield*face(d);const i=1-at().near,p=[plant.x,Snow.H-34],o1=at();P.k=9;P.h[1-i]=[o1.sh[1-i][0]-d*LA()*.7,o1.sh[1-i][1]+LA()*.6];m.free=0;yield*tw(.6,()=>{P.h[i]=p;P.hk[i]=12;P.tilt=d*5*DG});yield*tw(1.1,(u,t)=>{plant.b=-d*6*max(0,sin(t*11))*u;P.h[i]=[p[0]-d*5*max(0,sin(t*11))*u,p[1]];P.hk[i]=40;P.tilt=d*(5-9*max(0,sin(t*11))*u)*DG});plant.b=0;plant.cut=(plant.cut||0)+1;m.stalk=i;yield*tw(.3,u=>P.tilt=-d*7*sin(PI*u)*DG);P.tilt=0;yield*stick();m.free=1}
// ---------- 没了头：乱摸；头还回来就装上；掉在地上就自己去捡 ----------
function*headless(){const m=M,hd=m.hd;m.pass=0;letgo();m.free=0;cmd=null;let nt=0;while(hd.st=='hand'){const d=yield;nt-=d;P.k=6;const o=at(),L=LA();if(nt<0){nt=rnd(.16,.42);const i=rnd()<.5?0:1,z=rnd(),t=top()(8);P.tilt=rnd(-6,6)*DG;P.hk[i]=rnd(9,18);P.h[i]=z<.45?[t[0]+rnd(-14,14),t[1]+rnd(-14,8)]:z<.8?[o.sh[i][0]+rnd(-2,2)*L,o.sh[i][1]-rnd(-.4,2)*L]:[m.x+(i?1:-1)*rnd(16,30),gy(m.x)-1]}}
 if(hd.st=='on'){yield*tw(.3,u=>m.sq=.07*sin(PI*u*2)*(1-u));yield*trim();m.free=1;return}
 // 头在地上
 while(hd.st=='air')yield;let guard=0;while(hd.st=='gnd'&&guard++<4){const r=m.rs[m.rs.length-1],d=hd.x>m.x?1:-1,to=hd.x-d*(m.rs[0]+r*.9+4);yield*tw(.5,()=>{const o=at();for(const i of[0,1])P.h[i]=[o.sh[i][0]+(i?1:-1)*LA()*.7,o.sh[i][1]+LA()*.35]});if((to-m.x)*d>3)yield*crawl(to,()=>hd.st=='gnd');if(hd.st!='gnd')return;m.d=d;m.ball={x:hd.x,y:hd.y,r,a:hd.a,s:m.sd[m.rs.length-1],head:1};hd.st='carry';yield*tw(.35,()=>{const q=m.ball;P.yaw=d*.95;for(const i of[0,1]){P.h[i]=[q.x+(i==at().near?-.2:.95)*d*r,q.y+r*.35];P.hk[i]=20}});yield*hoist(m.rs.length-1,r,1);yield*trim();m.free=1;return}}
function*crawl(to,ok){const m=M,d=to>m.x?1:-1;m.d=d;P.yaw=d*.95;let v=0;while((to-m.x)*d>1&&ok()){const t=yield;v+=(K.roll*70-v)*min(1,t*4);m.x+=d*v*t;m.an[0]+=d*v*t/m.rs[0];press(m.x,m.rs[0]*.6,.5);const o=at();for(const i of[0,1]){P.h[i]=[o.sh[i][0]+d*LA()*(1+.2*sin(T*9+i*PI)),o.sh[i][1]+LA()*(.2+.25*cos(T*9+i*PI))];P.hk[i]=12}}}
// ---------- 来法二：从大雪堆里爬出来 ----------
function*emerge(x,n){const W=80,H0=64,f=F(),d0=[...f.depth],bell=i=>H0*exp(-((((i+.5)*G-x)/W)**2));big={x};yield*tw(3/K.make,u=>{const q=ez(u);for(let i=0;i<f.columns;i++){const v=max(d0[i],bell(i)*q);if(v>f.depth[i])f.depth[i]=v;f.packed[i]=min(f.packed[i],2)}f.awake=true;f.version++});
 const rs=sizes(n),m=M=mk(x,rs,{free:0,twig:[1,1],eye:1,mouth:1,btn:1,nose:1,behind:1,sx:0,yaw:.3});m.d=1;P.yaw=.3;P.tilt=0;const top0=()=>own(col(x)),tall=rs.reduce((a,r)=>a+r*1.75,0);let sink=tall+16;m.lift=-sink;const o=at();m.h=o.sh.map(s=>[s[0],s[1]]);
 yield*zz(.5);m.lone={};
 // 两只手先后伸出来搭住雪面，一撑，慢慢爬出来
 const on=(i,q=0)=>{const X=x+(i?1:-1)*(24+3*q);return[X,gy(X,5)-1]};
 for(const i of[1,0]){const X=x+(i?1:-1)*15,y=gy(X,5);m.h[i]=[X,y+14];m.lone[i]=1;const p=on(i);yield*tw(.75/K.make,u=>{const q=ez(u);P.h[i]=[mix(X,p[0],ez(u*1.6-.6)),mix(y+14,p[1],q)-24*sin(PI*q)];P.hk[i]=30})}
 yield*zz(.15);const s0=sink;yield*tw(1.7/K.make,u=>{const q=ez(u);m.lift=-s0*(1-q);for(const i of[0,1]){P.h[i]=on(i,q);P.hk[i]=30}});m.lone=null;m.lift=0;m.behind=0;
 // 雪堆塌下去：压实、往两边摊
 const need=rs.reduce((a,r)=>a+A(r),0),h1=[...f.depth],sum=max(0,h1.reduce((a,v,i)=>a+max(0,v-d0[i]),0)-need/G),tg=h1.map((v,i)=>d0[i]+exp(-((((i+.5)*G-x)/230)**4))),tw0=tg.reduce((a,v,i)=>a+v-d0[i],0);for(let i=0;i<tg.length;i++)tg[i]=d0[i]+(tg[i]-d0[i])*sum/tw0;
 yield*tw(1.6,(u,t)=>{const q=ez(u);for(let i=0;i<f.columns;i++){f.depth[i]=mix(h1[i],tg[i],q);f.packed[i]=f.depth[i]*mix(0,.92,q);f.firm[i]=min(f.firm[i],f.depth[i])}dirty();const o=at();P.h=[rest(0,o),rest(1,o)];P.hk=[8,8]});big=null;m.free=1}
// ---------- 散架 ----------
function smash(v){const m=M;if(!m)return;const o=at(),B=Snow.w.balls;const put=(c,r,q)=>{const b=B.add(c[0],c[1],A(r),v*(.5+.25*q)+rnd(-50,50),-rnd(30,130));b.seed=m.sd[q];if(m.core[q]){b.core=m.core[q]}B.breakApart(b,'size',Snow.w.events)};for(let i=0;i<m.n;i++)put(o.c[i],m.rs[i],i);if(m.ball)put([m.ball.x,m.ball.y],m.ball.r,m.rs.length-1);if(m.hd.st!='on'&&m.hd.st!='carry')put([m.hd.x,m.hd.y],m.rs[m.rs.length-1],m.rs.length-1);
 for(const i of[0,1])if(m.twig[i]>.5){const s=o.sh[i],h=m.h[i];deb.push({k:'twig',x:(s[0]+h[0])/2,y:(s[1]+h[1])/2,a:atan2(h[1]-s[1],h[0]-s[0]),L:LA(),vx:v*.4+rnd(-90,90),vy:-rnd(120,260),w:rnd(-9,9),t:0})}if(m.nose){const c=o.c[m.n-1];deb.push({k:'nose',x:c[0],y:c[1],a:.2,L:m.rs[m.rs.length-1]*.95*K.nose,vx:v*.5+rnd(-60,60),vy:-rnd(140,240),w:rnd(-12,12),t:0})}M=null;co=null;held=0;wait=K.again}
function debris(d){for(const p of deb){p.t+=d;if(p.still)continue;p.vy+=900*d;p.x+=p.vx*d;p.y+=p.vy*d;p.a+=p.w*d;const g=gy(p.x,6)-1;if(p.y>g&&p.vy>0){p.y=g;p.still=1;p.a=Math.round(p.a/PI)*PI+rnd(-.12,.12);p.x=cl(p.x,6,Snow.W-6)}}deb=deb.filter(p=>p.t<(p.life||14))}
// ---------- 开春：慢慢变矮，剩树枝和鼻子 ----------
function*thaw(){const m=M;m.pass=0;letgo();m.free=0;P.k=3;const r0=[...m.rs],T0=9;neutral();P.yaw=.25;yield*tw(T0,u=>{for(let i=0;i<r0.length;i++)m.rs[i]=r0[i]*mix(1,i?.3:.42,ez(u)**.9);m.melt=u;m.sq=.22*ez(u);P.ht=11*DG*ez(u);m.wide=mix(1,.8,u);const o=at();for(const i of[0,1]){P.h[i]=[o.sh[i][0]+(i?1:-1)*r0[0]*K.arm*.8,min(gy(m.x)-1,o.sh[i][1]+mix(-14,30,ez(u*1.3)))];P.hk[i]=4}m.armL=r0[0]*K.arm});
 const o=at();for(const i of[0,1]){const s=o.sh[i],h=m.h[i];deb.push({k:'twig',x:(s[0]+h[0])/2,y:gy(m.x)-2,a:i?.1:PI-.08,L:r0[0]*K.arm,still:1,t:0,life:9})}deb.push({k:'nose',x:m.x+5,y:gy(m.x)-2,a:.1,L:r0[r0.length-1]*.95*K.nose,still:1,t:0,life:9});m.twig=[0,0];m.nose=0;m.eye=m.mouth=m.btn=0;yield*tw(1.2,u=>{m.vis=1-u;for(let i=0;i<r0.length;i++)m.rs[i]*=.985});M=null}
// ---------- 用户堆的，醒过来 ----------
function adopt(s){const B=Snow.w.balls,L=[s.head,s.body];let b=s.body;for(let k=0;k<2;k++){const j=B.bonds.find(j=>(j.a===b||j.b===b)&&min(j.a.y,j.b.y)>=b.y-1&&(j.a===b?j.b:j.a).y>b.y+1);if(!j)break;b=j.a===b?j.b:j.a;L.push(b)}L.reverse();const m=mk(L[0].x,L.map(q=>q.radius),{twig:[1,1],eye:1,mouth:1,btn:1,nose:1,yaw:.4,d:1});m.sd=L.map(q=>q.seed);m.an=L.map(q=>q.angle);m.core=L.map(q=>q.core||0);for(const q of L)B.remove(q);Snow.men.delete(s.head.id);M=m;const o=at();m.h=[rest(0,o),rest(1,o)];neutral();P.yaw=.4;m.free=1;co=function*(){m.wide=1;yield*tw(.5,u=>{m.wide=1-.95*sin(PI*u)});yield*tw(.5,u=>{m.wide=1-.95*sin(PI*u)});P.k=6;for(const a of[1,-.8,.4]){P.yaw=a;yield*tw(.5,()=>{const o=at();P.h=[rest(0,o),rest(1,o)]})}yield*live()}()}
// ---------- 每步 ----------
function step(d){T+=d;debris(d);settle(d);if(!M){if(wait>0&&(wait-=d)<=0&&!co){spawn('make')}}
 // 用户堆的：鼠标走开够久就活
 if(!M)for(const s of Snow.men.values()){const near=ptr&&hypot(ptr[0]-s.body.x,ptr[1]-s.body.y)<K.near*50;s.wk=near||s.head.held||s.body.held?0:(s.wk||0)+d;if(s.wk>K.wake){adopt(s);wait=0;break}}
 if(co){const r=co.next(d);if(r.done)co=M?live():null}
 const m=M;if(!m)return;if(m.hd.st=='air'){const h=m.hd,r=m.rs[m.rs.length-1];h.vy+=1500*d;h.x=cl(h.x+h.vx*d,r,Snow.W-r);h.y+=h.vy*d;h.a+=h.vx*d/r;const g=gy(h.x,8)-r*.86;if(h.y>=g){h.y=g;if(h.vy>200)bits(h.x,g+r,4);h.vy=0;h.vx*=exp(-d*5);if(abs(h.vx)<8)h.st='gnd'}}
 relax(d);
 // 快的东西撞上来
 for(const b of Snow.w.balls.list){const R=m.rs[0],fast=hypot(b.vx,b.vy);if(fast>150&&!b.held&&!(m.imm>T)&&abs(b.x-m.x)<R+b.radius&&b.y+b.radius>Snow.H-m.rs.reduce((a,r)=>a+r*1.8,0)-gh(m.x)){const v=b.vx;b.vx*=.35;smash(v);break}}}
function spawn(k,o={}){M=null;held=0;cmd=null;big=null;wait=0;const n=o.n||(rnd(0,100)<K.three?3:2),x=o.x??rnd(.3,.7)*Snow.W;co=(k=='heap'?emerge:grow)(x,n)}
// ---------- 鼠标 ----------
const hitHead=(x,y)=>{if(!M||!M.eye||M.n<M.rs.length)return 0;const r=M.rs[M.rs.length-1],h=M.hd.st=='on'?at().c[M.n-1]:[M.hd.x,M.hd.y];return hypot(x-h[0],y-h[1])<r+3},hitBody=(x,y)=>M&&at().c.some((c,i)=>hypot(x-c[0],y-c[1])<M.rs[i]+3);
let pr=null;const can=(x,y)=>hitHead(x,y)?'head':hitBody(x,y)?'body':null;
function down(x,y){const k=can(x,y);if(!k)return 0;pr={k,x,y,t:T};return 1}
function move(x,y){if(!pr)return;const m=M;if(!m){pr=null;return}if(held){m.hd.vx=mix(m.hd.vx,(x-m.hd.x)*22,.3);m.hd.x=x;m.hd.y=y;return}if(pr.k=='head'&&m.free!==0|| pr.k=='head'&&m.hd.st=='gnd'){if(hypot(x-pr.x,y-pr.y)>7){held=1;const h=m.hd;h.a=m.hd.st=='on'?m.ht+m.tilt:h.a;if(h.st=='on')m.n=m.rs.length-1;h.st='hand';h.x=x;h.y=y;m.lift=0;m.sq=0;co=function*(){yield*headless();yield*live()}()}}}
function up(){const m=M;if(!pr)return;if(held&&m){held=0;const h=m.hd,r=m.rs[m.rs.length-1],t=top()(r);if(hypot(h.x-t[0],h.y-t[1])<r*1.9){h.st='on';m.n=m.rs.length;m.ht=h.a;m.hx=h.x-t[0];m.hy=t[1]-h.y;P.hx=P.hy=0}else{h.st='air';h.vy=0;h.vx=cl(h.vx,-260,260)}}else click=1;pr=null}
// ================== 画 ==================
const ROT=(g,x,y,a)=>{g.translate(x,y);g.rotate(a)};
function twig(g,s,h,near,k,grip=0){const v=[h[0]-s[0],h[1]-s[1]],l=hypot(...v)||1,H=l<3?[s[0]+v[0]/l*3,s[1]+v[1]/l*3]:h;stick2(g,s,[(s[0]+H[0])/2,(s[1]+H[1])/2],H,atan2(H[1]-s[1],H[0]-s[0]),k,near,grip)}
function stick2(g,s,E,H,f,k,near,grip){const w=K.thin*(near?1:.88),end=k>.5?H:null,pts=k>.5?[s,E,[mix(E[0],H[0],(k-.5)*2),mix(E[1],H[1],(k-.5)*2)]]:[s,[mix(s[0],E[0],k*2),mix(s[1],E[1],k*2)]];g.lineCap=g.lineJoin='round';for(const[c,wd]of[['#35261B',2.5*w],[near?'#83613F':'#6E5135',1.35*w]]){g.strokeStyle=c;g.lineWidth=wd;g.beginPath();pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));if(k>.85){const z=(k-.85)/.15,l=6.4*z;for(const[t,q]of[[-.62,1],[.02,1.08],[.6,.92]]){const a=f+t*(1-.55*grip);g.moveTo(...H);g.lineTo(H[0]+cos(a)*l*q,H[1]+sin(a)*l*q)}const m=[mix(s[0],H[0],.55),mix(s[1],H[1],.55)],u=atan2(E[1]-s[1],E[0]-s[0])-.75;g.moveTo(...m);g.lineTo(m[0]+cos(u)*4*z,m[1]+sin(u)*4*z)}g.stroke()}}
function stalk(g,L,r){g.beginPath();g.moveTo(0,-.1*r);g.quadraticCurveTo(L*.5,-.1*r,L,-.045*r);g.lineTo(L*.95,.01*r);g.lineTo(L*1.03,.05*r);g.quadraticCurveTo(L*.5,.06*r,0,.1*r);g.closePath();g.fillStyle='#C2A268';g.fill();g.strokeStyle='#6E5229';g.lineWidth=.75;g.stroke();g.beginPath();g.moveTo(L*.12,-.03*r);g.lineTo(L*.85,-.012*r);g.moveTo(L*.2,.045*r);g.lineTo(L*.66,.03*r);g.lineWidth=.4;g.stroke()}
// 脸贴在球面上：a 左右、b 上下，头转 yaw、pit
function features(g,r,yaw,pit,o){const pj=(a,b)=>{const x=sin(a+yaw)*cos(b),z=cos(a+yaw)*cos(b),y=sin(b),c=cos(pit),s=sin(pit);return[x*r,-(y*c+z*s)*r,z*c-y*s]};const ink='#26272D',dot=(a,b,q,e=1)=>{const p=pj(a,b);if(p[2]<.05)return;const w=sqrt(max(.12,1-(p[0]/r)**2));g.beginPath();g.ellipse(p[0],p[1],q*r*w,q*r*e,0,0,7);g.fillStyle=ink;g.fill();return p};
 const nz=()=>{if(o.nose>0){const p=pj(0,.02),L=r*1.02*K.nose*(o.noseL||1),q=pj(0,.02).map(v=>v),vx=sin(yaw)*cos(pit*.7),vy=-sin(pit)*.9+.1,l=hypot(vx,vy);g.save();g.translate(q[0]*.93,q[1]*.93);if(l*L<r*.3){g.beginPath();g.arc(vx*L*.5,vy*L*.5,r*.12,0,7);g.fillStyle='#D3B67C';g.fill();g.strokeStyle='#6E5229';g.lineWidth=.75;g.stroke()}else{g.rotate(atan2(vy,vx));stalk(g,L*l,r)}g.restore()}};
 if(cos(yaw)<0)nz();if(o.eye>0)for(const a of[-.4,.4]){const w=o.wide??1,p=dot(a,.25,.098*o.eye*mix(1,w,.6),1.2*w);if(p&&w>.5){g.fillStyle='rgba(255,255,255,.85)';g.fillRect(p[0]-.055*r,p[1]-.075*r*w,.05*r,.05*r)}}
 if(o.mouth>0)for(let i=0;i<5;i++){const u=i/2-1;dot(u*.44,-.42+.13*u*u,.043*o.mouth)}if(cos(yaw)>=0)nz()}
function ball(g,c,r,s,a,o={}){const m=o.m;g.save();g.translate(c[0],c[1]);if(o.sq)g.scale(1+o.sq*.6,1-o.sq);Snow.ballBody(g,{seed:s,angle:a,hurt:0},r);g.restore()}
const shadow=(g,c,r,h,hr)=>{g.save();g.beginPath();g.arc(c[0],c[1],r,0,7);g.clip();const a=g.createRadialGradient(h[0]+1,h[1]+2.5,hr*.85,h[0]+1,h[1]+2.5,hr*1.24);a.addColorStop(0,'rgba(108,134,172,.6)');a.addColorStop(1,'rgba(108,134,172,0)');g.fillStyle=a;g.beginPath();g.arc(h[0]+1,h[1]+2.5,hr*1.24,0,7);g.fill();g.restore()};
function body(g){const m=M;if(!m)return;const o=at();g.save();g.globalAlpha=m.vis;const far=1-o.near,arm=i=>m.twig[i]>0&&twig(g,o.sh[i],m.h[i],i==o.near,m.twig[i]);const st=()=>{if(m.stalk!=null){const h=m.h[m.stalk];g.save();ROT(g,h[0],h[1],m.d>0?PI*.02:PI*.98);g.translate(-3,0);stalk(g,m.rs[m.rs.length-1]*1.02*K.nose,m.rs[m.rs.length-1]);g.restore()}};
 // 手只露在雪外面的那截（爬出来时）
 if(m.lone&&m.behind){for(const i of[0,1])if(m.lone[i]){const X=m.x+(i?1:-1)*13;twig(g,[X,max(m.h[i][1],gy(X,5))+12],m.h[i],1,1)}}else arm(far);
 const nb=m.hd.st=='on'?m.n:min(m.n,m.rs.length-1);for(let i=0;i<nb;i++){const c=o.c[i],head=i==m.rs.length-1;if(i){shadow(g,o.c[i-1],m.rs[i-1],c,m.rs[i])}ball(g,c,m.rs[i],m.sd[i],m.an[i]+(head?m.ht+m.tilt:0),{sq:i?0:m.sq});
  if(!i&&!m.behind)Snow.foot(g,{x:c[0],y:c[1],radius:m.rs[0],flat:.1,level:1,held:m.lift>1});
  if(head){g.save();ROT(g,c[0],c[1],m.ht+m.tilt);features(g,m.rs[i],m.yaw,m.pit,m);g.restore()}
  else if(i==max(0,m.rs.length-2)&&m.btn>0){g.fillStyle='#26272D';for(const y of m.rs.length==3?[.2,-.25]:[.36,-.02]){const x=sin(m.yaw)*cos(y);if(cos(m.yaw)<.1)continue;g.beginPath();g.ellipse(c[0]+(x*cos(m.tilt)+y*sin(m.tilt))*m.rs[i],c[1]-(y*cos(m.tilt)-x*sin(m.tilt))*m.rs[i],.062*m.rs[i]*m.btn*sqrt(max(.15,1-x*x)),.062*m.rs[i]*m.btn,0,0,7);g.fill()}}}
 const loose=(q,r,s,hd)=>{ball(g,[q.x,q.y],r,s,q.a);if(hd){g.save();ROT(g,q.x,q.y,q.a);const y=hd.st=='hand'?cl(atan2(m.x-q.x,60),-1,1):.4;features(g,r,y,hd.st=='hand'?-.3:0,{...m,mouth:hd.st=='hand'?m.mouth:m.mouth});g.restore()}};
 if(m.ball)loose(m.ball,m.ball.r,m.ball.s,m.ball.head?m.hd:null);if(!(m.lone&&m.behind))arm(o.near);st();if(['hand','air','gnd'].includes(m.hd.st))loose(m.hd,m.rs[m.rs.length-1],m.sd[m.rs.length-1],m.hd);g.restore()}
function drawDeb(g){for(const p of deb){const a=cl(((p.life||14)-p.t)/2);g.save();g.globalAlpha=a;ROT(g,p.x,p.y,p.a);if(p.k=='twig'){const L=p.L;stick2(g,[-L/2,0],[0,0],[L/2,0],0,1,1,0)}else{g.translate(-p.L/2,0);stalk(g,p.L,p.L)}g.restore()}}
// 枯菜的替身：一根枯花茎
function drawPlant(g){if(!plant||plant.own)return;const x=plant.x,y=Snow.H,c=plant.cut||0,b=plant.b||0;g.lineCap=g.lineJoin='round';for(const[k,w]of[['#5E4826',4],['#B59657',2.5]]){g.strokeStyle=k;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+2,y-24,x+b*.4-1,y-52);g.lineTo(x+b*.8+3,y-84);g.stroke();g.lineWidth=w*.62;g.beginPath();const S=[[-34,1,17,-16],[-50,-1,19,-15],[-66,1,13,-14],[-78,-1,9,-10]];S.forEach(([h,e,dx,dy],i)=>{const q=i<c?.28:1;g.moveTo(x+b*(-h/84)*.8,y+h);g.lineTo(x+b*(-h/84)+e*dx*q,y+h+dy*q)});g.stroke()}for(const[dx,h,e]of[[-13,-3,-1],[14,-2,1]]){g.fillStyle='#A5854B';g.strokeStyle='#5E4826';g.lineWidth=.8;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+dx*.7,y-22,x+dx*2,y-14);g.quadraticCurveTo(x+dx*1.2,y-6,x,y);g.fill();g.stroke()}}
Snow.layer.back=g=>{drawPlant(g);if(M&&M.behind)body(g)};
Snow.layer.front=g=>{drawDeb(g);if(M&&!M.behind)body(g)};
// 用户刚堆好的（还没醒）也用同一张脸
Snow.layer.face=(g,s,front)=>{const h=s.head,b=s.body,r=h.radius,t=s.t,L=b.radius*K.arm,ta=b.angle-s.b0,k=ez((t-.25)/.55);if(!front){if(k>0){const O=M;M={rs:[b.radius],armL:L,n:1};for(const e of[-1,1]){const S=[b.x+cos(ta)*e*.77*b.radius+sin(ta)*.26*b.radius,b.y+sin(ta)*e*.77*b.radius-cos(ta)*.26*b.radius];twig(g,S,[S[0]+e*L*.92,S[1]-L*.4],e<0,k)}M=O}return}
 const p=(a,d)=>back(cl((t-a)/d));g.save();ROT(g,h.x,h.y,h.angle-s.a0);features(g,r,.4,0,{eye:t>.7?p(.7,.3):0,nose:t>1.05?1:0,noseL:t>1.05?ez((t-1.05)/.3)+.01:0,mouth:t>1.3?p(1.3,.3):0,wide:1});g.restore();const z=t>1.5?p(1.5,.3):0;if(z>0){g.fillStyle='#26272D';for(const y of[.36,-.02]){g.beginPath();g.arc(b.x+.36*b.radius*cos(ta)+y*sin(ta)*b.radius,b.y-y*b.radius*cos(ta)+.36*sin(ta)*b.radius,.062*b.radius*z,0,7);g.fill()}}};
const say=()=>{const m=M;if(big)return'雪堆越堆越高';if(!m)return wait>0?`散了，${Math.ceil(wait)} 秒后重新堆`:Snow.men.size?'你堆的雪人，鼠标走开一会儿就会醒':'还没有雪人';if(m.melt)return'开春了，慢慢化矮';if(m.hd.st=='hand')return'头在你手里，身子到处乱摸';if(m.hd.st=='gnd'||m.hd.st=='air')return'头掉了，身子过去捡';if(m.n<m.rs.length)return m.twig[0]?'自己团一个头':'从小球滚起来当身子';if(mouseNear())return'鼠标近了，站住装不动';if(env&&env.hot(m.x)<m.rs[0]+24)return'离温泉太近，化了一点，赶紧退开';if(m.pass)return m.ball&&m.ball.r>10?'推着雪球往角落去':'去把中间的雪推走';if(env&&env.ice(m.x))return'在冰上滑';if(!m.nose)return'没鼻子了，去枯菜上掰一截';return''};
// 冰溜子砸到：掉一小块雪，晃一下
function bonk(x,y,k=1){const m=M;if(!m||m.melt)return 0;const o=at();for(let i=m.n-1;i>=0;i--){const c=o.c[i],r=m.rs[i];if(!c||hypot(x-c[0],(y-c[1]))>r+1)continue;m.rs[i]=max(r*.9,r-(k>1?.55:.2));const n=k>1?9:4;for(let j=0;j<n;j++)Snow.w&&SnowCore.emitGrain(Snow.w.grains,x+rnd(-4,4),y-1,rnd(-70,70),-rnd(20,130),k>1?2.6:1,SnowCore.GRAIN.fine);m.wbl=1;return 1}return 0}
const r3=(k,v)=>typeof v=='number'?Math.round(v*1000)/1000:v,pack=()=>M||deb.length?JSON.stringify({m:M,d:deb},r3):'',put=s=>{const o=s?JSON.parse(s):{m:null,d:[]};M=o.m;deb=o.d;if(M)M.armL=M.armL||0};
return{pack,put,set low(v){K.low=v},peak,midAvg,bonk,D,K,now(x,n=2){const m=M=mk(x,sizes(n),{twig:[1,1],eye:1,mouth:1,btn:1,nose:1});neutral();const o=at();m.h=[rest(0,o),rest(1,o)];co=live();wait=0;big=null;return m},step,spawn,smash,can,down,move,up,say,adopt,clear(){M=null;co=null;deb=[];wait=0;big=null;held=0;pr=null;cmd=null},melt(){if(M&&M.free){held=0;co=thaw()}},do(k){if(k=='nose'){if(M&&M.nose){M.nose=0;const o=at(),c=o.c[M.n-1];deb.push({k:'nose',x:c[0]+M.d*14,y:c[1],a:0,L:M.rs[M.rs.length-1]*K.nose,vx:M.d*90,vy:-160,w:9,t:0,life:5})}}else cmd=k},set ptr(p){ptr=p},get m(){return M},get held(){return held},crown,set env(e){env=e},set plant(p){plant=p},get plant(){return plant},at,get T(){return T},get co(){return co},get busy(){return wait>0||deb.length>0},mouseNear}})();
