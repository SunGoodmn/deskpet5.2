// ================== 蚯蚓：从四条边钻出来 ==================
// sf：0 底边、1 左墙、-1 右墙、2 顶边。每条蚯蚓在自己那条边的坐标里算：p 沿着边（底、顶是横坐标，墙是离底边多高），h 是离边多远；画的时候再转过去
// 一条路线：洞里竖着 → 拱出来 → 贴着边走 → 拱起来 → 钻下去。身上每一点只记自己在路线上走到哪儿（q，0 是洞口）
const Cr=(()=>{const abs=Math.abs;let YG=2.3,L=56,SP=11,TK=.92,LB=56,SB=11,TB=.92,ZG=1,ZH=1,WS=[],holes=[],bits=[],lf=null,soil=[],muds=[],live=null,plan=[],rT=180,cd=0,slime=new Map(),slT=0,tgt=null;
const AR=(()=>{const o=[[0,0]];let x=0,y=0,a=0;for(let i=0;i<200;i++){a=Math.min(2.05,a+.105);x+=sin(a)*.5;y+=cos(a)*.5;if(a>PI/2&&y<YG+3.2)a=Math.max(PI/2,PI/2+.5*Math.max(0,(y-YG)/3.2)-.105);if(a>PI/2-.2&&y<=YG+.06){o.push([x,YG]);break}o.push([x,y])}return o})(),A1=(AR.length-1)*.5,AX1=AR[AR.length-1][0];let A=A1,AX=AX1,ED=AX1+4.4;
// 大小两号：小的长三分之一、粗一半，别的一律照旧。算哪条就先 siz(哪条)
const siz=w=>{const k=w&&w.small;ZG=k?.5:1;ZH=k?.42:1;L=k?LB/3:LB;SP=k?SB*.62:SB;TK=k?TB*.5:TB;YG=2.3*ZG;A=A1*ZG;AX=AX1*ZG;ED=AX+4.4*ZG};
const arc=q=>{if(q<=0)return[0,q];q/=ZG;const i=Math.min(AR.length-2,Math.floor(q*2)),t=Math.min(1,q*2-i);return[mix(AR[i][0],AR[i+1][0],t)*ZG,mix(AR[i][1],AR[i+1][1],t)*ZG]};
const at=(q,D)=>{if(q<=A)return arc(q);if(q<=A+D)return[AX+q-A,YG];const e=q-A-D,RR=4.4*ZG,a=Math.min(PI/2,e/RR);return[AX+D+RR*sin(a),YG-RR*(1-cos(a))-Math.max(0,e-RR*PI/2)]};
// 边上的坐标 → 这块屏幕里的坐标（先 use 好屏幕）
const xy=(sf,p,h)=>sf==0?[p,GY-h]:sf==2?[p,h]:sf==1?[h,GY-p]:[ww-h,GY-p];
const len=sf=>sf==1||sf==-1?GY:ww;
const crumb=(w,p,k,v=1)=>{for(let i=0;i<k;i++){const q=xy(w.sf,p+rnd(-4,4),1.5),up=w.sf==0;bits.push({sc:w.sc,x:q[0],y:q[1],vx:rnd(-24,24)*v+(w.sf==1?14:w.sf==-1?-14:0),vy:up?-rnd(25,80)*v:rnd(-12,20),r:rnd(.6,1.3),t:0})}};
const hole=(w,p,g=0)=>{const h={sc:w.sc,sf:w.sf,x:p,m:g,t:0,on:1,z:w.small?.58:1};holes.push(h);w.hs.push(h);return h};
const wet=(i,x,m=0)=>{const P=Nt.Pd;return P.st>0&&P.g>.03&&P.sc===i&&abs(x-P.x)<Nt.RX()+m};
const slimy=(i,sf,p)=>{const k=Math.round(p/12);for(let j=-1;j<=1;j++)if(clk-(slime.get(i+'|'+sf+'|'+(k+j))??-1e9)<180)return true;return false};
const onG=()=>!me.out&&!me.wl&&!(C.m=='b'&&OC.ground().wall)&&(!snap||!snap.p||GY-snap.p[1]<30);
// 这个位置能不能出：返回份数，0 就是一定不出
function odds(i,sf,p,me0){use(i);const n0=len(sf);if(p<60||p>n0-60)return 0;if(sf==1||sf==-1){if(!PM.solid(sf,GY-p)||!PM.solid(sf,GY-p-40)||!PM.solid(sf,GY-p+40))return 0}else if(sf==2&&nbr(p,-60)>=0)return 0;
 if(slimy(i,sf,p)||Bz.near(i,sf,p))return 0;if(WS.some(w=>w!==me0&&w.sc===i&&w.sf===sf&&abs(w.x-p)<70))return 0;if(sn.st!='gone'&&sn.sc===i&&(sn.surf||0)===sf&&abs((sf==1||sf==-1?sn.h:sn.x)-p)<110)return 0;
 if(sf==0){const P=Nt.Pd;if(P.st&&P.sc===i&&abs(p-P.x)<P.w*25+14)return 0;if(!me.out&&me.sc===i&&abs(me.x-p)<130)return 0;if(Hide.H.on&&Hide.Hl.sc===i&&abs(Hide.Hl.x-p)<40)return 0;if(Rite.on&&RS===i&&abs(p-ww/2)<170)return 0}
 let k=1;for(const q of plants){if(q.sc!==i||q.cut||PM.isCorner(q))continue;const wl=q.wall||0;if(wl!==sf)continue;const a=PM.pos(q),d=abs((wl?GY-a[1]:a[0])-p);if(d<24)return 0;if(d<110)k=Math.max(k,q.w>.3||PM.doomed(q)?3:2)}
 if(Nt.lit(i,sf,p)>.05)k*=.2;return k}
const vegBy=(i,x,r)=>plants.find(p=>p.sc===i&&!p.wall&&p.mode=='grow'&&!PM.doomed(p)&&p.t>.75&&abs(PM.pos(p)[0]-x)<r);
const mk=(i,sf,x,o)=>{const w={sc:i,sf,x,d:Math.random()<.5?-1:1,st:'rise',t:0,T:rnd(0,20),o:0,Q:-6,D:0,ph:0,lift:0,sq:0,c:1,out:0,kind:'peek',seed:rnd(0,9),small:Math.random()*100<RULE.small,look:rnd(1.8,4),h1:sf==2?rnd(8,10):rnd(6,8),lean:.2,wait:0,next:rnd(3,6),mv:0,wt:0,hs:[],...o};if(w.small){w.h1*=.42;w.ph0=1}siz(w);WS.push(w);hole(w,x);return w};
// 平时来一条。o：{kind,sf,sc,x} 指定的就照着来
function come(o={}){if(!o.kind&&(WS.length||Worm.on))return null;const f=F,L0=[];for(let k=0;k<70;k++){const i=o.sc??(Math.random()*scr.length|0);use(i);let sf=o.sf??(o.kind=='leaf'||o.kind=='hunt'?0:o.kind=='fall'?2:[0,1,-1,2][Math.random()*4|0]);let x=o.x??rnd(60,len(sf)-60);if(o.kind=='leaf'){const v=plants.filter(p=>p.sc===i&&!p.wall&&p.mode=='grow'&&p.t>.75);if(!v.length)continue;x=PM.pos(v[Math.random()*v.length|0])[0]+(Math.random()<.5?-1:1)*rnd(52,95)}if(sf==2&&(o.kind=='fall'||!o.kind)&&(x<150||x>ww-150)&&o.x==null)continue;const k0=odds(i,sf,x);if(k0>0)L0.push([k0,i,sf,x])}
 if(!L0.length){use(f);return null}let r=Math.random()*L0.reduce((a,q)=>a+q[0],0),b=L0[L0.length-1];for(const q of L0)if((r-=q[0])<=0){b=q;break}
 const[,i,sf,x]=b;use(i);let kind=o.kind;const v=sf==0&&vegBy(i,x,110),sun=Nt.lit(i,sf,x)>.05;if(sun)kind='sun';else if(!kind){const z=Math.random();kind=sf==2?(z<.2?'fall':'peek'):v&&z<.4?'leaf':z<.4?'peek':'crawl'}
 const w=mk(i,sf,x,o.small!=null?{kind,small:o.small}:{kind});if(kind=='hunt')Object.assign(w,{kind:'peek',force:1,look:16});if(v&&kind=='leaf'){w.d=Math.sign(PM.pos(v)[0]-x);w.look=rnd(4,6)}else if(sf==2)w.d=x>ww/2?-1:1;if(kind=='crawl')w.look=rnd(2.5,5);
 cnt('蚯蚓出来');log({0:'底边的土拱了拱，钻出一条蚯蚓',1:'左边墙上钻出一条蚯蚓','-1':'右边墙上钻出一条蚯蚓',2:'顶上垂下来一条蚯蚓'}[sf]);use(f);return w}
function dropLeaf(w){const p=vegBy(w.sc,w.x,115);if(!p||lf)return false;const px=PM.pos(p)[0],x=w.x+w.d*(AX+rnd(15,24)),dry=p.w>.3;lf={sc:w.sc,w,x0:mix(px,x,.55),x,y:rnd(38,50),t:0,st:'fall',r:0,l:12.5,c:dry?0:p.kind=='lettuce'?1:2,al:0,cx:x,cy:45,ph:rnd(0,6),d:w.d};w.lf=1;return true}
const go=(w,st,o)=>{Object.assign(w,{st,t:0},o)};
function room(w,d,a=80,b=200){let D=rnd(a,b);while(D>40&&!odds(w.sc,w.sf,w.x+d*(ED+D),w))D-=12;return D>40?D:0}
const headX=w=>w.P&&w.P.length?w.P[0][0]:w.x,tailX=w=>w.out&&w.P&&w.P.length?w.P[w.P.length-1][0]:w.x;
function scare(w,txt){const z0=SZ;siz(SZ=w);scare1(w,txt);siz(SZ=z0)}
let SZ=null;function scare1(w,txt){if(['flee','jerk','dig','end','air','splat','shiver','swim','back'].includes(w.st))return;if(txt)log(txt);if(w.st=='rise'){go(w,'end');return}if(lf&&lf.w===w&&lf.st=='bite'){lf.st='lie';lf.t=0}
 if(w.out){if(w.Q>A+w.D-1)go(w,'dig',{fast:1});else{w.D=Math.max(0,w.Q-A)+7;go(w,'jerk')}}else go(w,'flee',{pk:w.bl==null?1:0})}
const nameOf=w=>w.sf==0?'':w.sf==2?'顶上的':'墙上的';
function danger(w){if(w.st=='swim'||w.st=='back'||w.st=='dig'||w.st=='shiver')return;const x=headX(w),y=tailX(w),i=w.sc;if(resting||!E.worm||w.gone1)return scare(w);
 if(w.sf==0&&!['splat','air'].includes(w.st)&&(wet(i,x)||wet(i,y))){if(!w.out)return scare(w,'水漫过来，蚯蚓缩回去了');return swim(w)}
 if(w.kind!='sun'&&Math.max(Nt.lit(i,w.sf,x),Nt.lit(i,w.sf,y))>.14)return scare(w,'阳光照过来，蚯蚓赶紧往下钻');
 if(sn.st!='gone'&&sn.sc===i&&(sn.surf||0)===w.sf&&sn.e>.5){const s=w.sf==1||w.sf==-1?sn.h:sn.x;if(Math.min(abs(s-x),abs(s-y))<sn.k*52+8)return scare(w,'蜗牛爬到跟前，蚯蚓缩回去了')}
 if(w.sf)return;if(Rite.on&&RS===i&&abs(x-ww/2)<120)return scare(w);
 if(!me.out&&me.sc===i&&onG()){const r=Math.min(abs(me.x-x),abs(me.x-y));if(r<92&&!w.near){w.near=1;for(const q of WS)if(q!==w&&q.sc===i&&!q.sf)scare(q);return scare(w,C.act=='worm'?'':'乌鸦走近，蚯蚓感觉到震动，缩回去了')}
  if((r<360||w.force||w.fell)&&!w.see&&!['rise','air','splat'].includes(w.st)&&(w.fell||w.t>(w.force?2.6:.8))&&free1()){w.see=1;if(w.force||(w.fell?Math.random()<.8:ck(RULE.hunt))){tgt=w;C.fq='hunt';C.big=Math.min(C.big,clk)}}}}
// 被水漫到：往最近的水边去。头朝着岸就往前爬，尾巴朝着岸就倒着退
function swim(w){const P=Nt.Pd,R=P.w*25+12,m=(headX(w)+tailX(w))/2,o=m>=P.x?1:-1;w.lift=0;w.wait=0;log('水漫过来了，蚯蚓扭着往岸上爬');if(o===w.d){const e=P.x+o*(R+L+10);w.D=Math.max(w.Q-A+8,abs(e-w.x)-ED);go(w,'swim')}else{const nx=P.x+o*(R+12),dq=(w.x-nx)*w.d;w.x=nx;w.Q+=dq;w.D=Math.max(w.D+dq,w.Q);go(w,'back')}}
// ---- 身体 ----
function peekShape(w){const o=Math.max(0,w.o),K=12,B=[[0,-7],[0,-2]],T=w.T;let x=0,y=0;for(let i=1;i<=K;i++){const s=o*i/K,u=i/K,g=cl(o/12/ZH);let a;
  if(w.sf==2)a=(.34*sin(T*1.25+w.seed)*u**.8+.3*sin(T*2.1+w.seed-u*2.2)*u*u)*g*(1-.45*cl((o-30)/20));
  else if(w.sf)a=-w.d*1.15*u**1.1*cl(o/6/ZH)+(.3*w.lean+.22*sin(T*1.1+w.seed-u*1.5))*u*cl(o/6/ZH);
  else a=(.95+.35*sin(T*.83+w.seed))*w.lean*u**1.1*cl(o/5/ZH)+.24*sin(T*1.1+w.seed-u*1.5)*u*cl(o/6/ZH);
  if(w.shv)a+=.3*w.shv*sin(T*60+u*5)*u;x+=sin(a)*o/K;y+=cos(a)*o/K;B.push([x,y])}
 const n0=w.L||L;return[B.map(p=>[w.x+w.d*p[0],-p[1]]).reverse(),B.map((_,i)=>(i<2?o+(i?2:7):o*(1-(i-1)/K))*L/n0).reverse()]}
function shape(w){if(w.st=='air'||w.st=='splat')return[w.P,w.M];if(w.bl==null)return peekShape(w);const N=15,P=[],M=[],Lc=L*w.c,sw=w.sm||0;
 for(let i=0;i<=N;i++){const u=i/N,wv=1.45*ZH*w.mv*sin(2*PI*(1.6*u-w.ph))*Math.min(1,u*5),q=w.Q-u*Lc+wv;if(q<-9){if(P.length>1)break}if(q>A+w.D+19)continue;const p=at(q,w.D),s=u*Lc;let x=p[0],y=p[1];if(w.lift>.01&&s<17*ZH&&q>A*.7&&q<A+w.D+2){const k=(1-s/17/ZH)**1.7;y+=ZH*w.lift*k*(8+2.4*sin(w.T*2.1));x-=ZH*w.lift*k*(3+3*sin(w.T*1.3+1))}if(w.sq)y+=ZH*w.sq*1.6*(1+sin(i*1.25+w.T*24))*sin(PI*u);if(sw)y+=ZH*sw*(1.6+2.1*sin(i*.85-w.T*8.5));if(w.lean2&&s<12*ZH)y+=ZH*Math.max(-.5,w.lean2)*(1-s/12/ZH)**1.4;P.push([w.x+w.d*x,-y]);M.push(u*L)}
 if(w.bl<1&&P.length>2){const[a,b]=peekShape(w),e=ease(w.bl),Q2=[],M2=[],f=(X,i)=>{const z=i/12*(X.length-1),k=Math.min(X.length-2,Math.floor(z)),t=z-k;return Array.isArray(X[0])?[mix(X[k][0],X[k+1][0],t),mix(X[k][1],X[k+1][1],t)]:mix(X[k],X[k+1],t)};for(let i=0;i<=12;i++){const p=f(a,i),r=f(P,i);Q2.push([mix(p[0],r[0],e),mix(p[1],r[1],e)]);M2.push(mix(f(b,i),f(M,i),e))}return[Q2,M2]}
 return[P,M]}
// ---- 从顶上掉下来 ----
function letGo(w){const[P,M]=peekShape(w),n0=14,Z=P.slice(0,13);let cx=0,cy=0;for(const p of Z){cx+=p[0]/13;cy+=-p[1]/13}const hx=Z[0][0]-Z[12][0];for(const h of w.hs)if(h.sf==2)h.on=0;crumb(w,w.x,7);w.sf=0;go(w,'air',{cx,cy:cy,vy:30,vx:clamp(hx*.8,-14,14),rot:0,sp:(Math.random()<.5?-1:1)*rnd(1.1,2),N:n0,M0:Array.from({length:n0+1},(_,i)=>i/n0*L)});log('没扒住，掉下来了');cnt('蚯蚓掉下来');airShape(w)}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function airShape(w){const N=w.N,k=ease(w.t/.35),P=[[0,0]];let x=0,y=0;for(let i=1;i<=N;i++){const a=w.rot+k*(1.25*sin(i*.42+w.T*8.5)+.5*sin(i*.2-w.T*5));x+=sin(a)*L/N;y-=cos(a)*L/N;P.push([x,y])}let mx=0,my=0;for(const p of P){mx+=p[0]/(N+1);my+=p[1]/(N+1)}w.P=P.map(p=>[w.cx+p[0]-mx,w.cy-GY+p[1]-my]);w.M=w.M0}
// ---- 每一帧 ----
function leafStep(d){const l=lf;l.t+=d;if(l.st=='fall'){const u=cl(l.t/1.9);l.cx=mix(l.x0,l.x,u)+7*sin(u*9+l.ph)*(1-u);l.cy=mix(l.y,1.2,u);l.r=.9*sin(u*9+l.ph+1)*(1-u);l.al=cl(l.t*4);if(u>=1){l.st='lie';l.t=0;l.r=0}}else if(l.st=='lie'){l.cx=l.x;l.cy=1.2;if(!WS.includes(l.w)||l.t>25){l.al-=d/4;if(l.al<=0)lf=null}}else if(l.st=='plug'&&l.t>28){l.al-=d/8;if(l.al<=0)lf=null}}
const loose=(w,x)=>{if(w.sf==2)return;soil=soil.filter(s=>!(s.sc===w.sc&&s.sf===w.sf&&abs(s.x-x)<30));soil.push({sc:w.sc,sf:w.sf,x,t:300})};
function step(d){const f0=F;for(const b of bits){b.t+=d;const g=scr[b.sc];if(!g)continue;const gy=g.h;b.vy+=520*d;b.x+=b.vx*d;b.y+=b.vy*d;if(b.y>gy-1){b.y=gy-1;b.vy*=-.2;b.vx*=.5;b.ld=(b.ld||0)+d}}bits=bits.filter(b=>scr[b.sc]&&(b.ld?b.ld<.12||b.t<1.4:b.t<3)&&b.t<3.4);
 for(const h of holes){if(h.on){const g=h.g??1;h.m=h.m<g?Math.min(g,h.m+d*.55):h.m}else{h.t+=d;if(h.t>40)h.m-=d/9}}holes=holes.filter(h=>h.m>0||h.on);for(const s of soil)s.t-=d;soil=soil.filter(s=>s.t>0);if(lf)leafStep(d);
 slT+=d;if(slT>.2){slT=0;if(sn.st!='gone'&&sn.e>.5&&['crawl','come','turnW','wetOut','down'].includes(sn.st)){const sf=sn.surf||0;slime.set(sn.sc+'|'+sf+'|'+Math.round((sf==1||sf==-1?sn.h:sn.x)/12),clk)}if(slime.size>900)for(const[k,v]of slime)if(clk-v>180)slime.delete(k)}
 // 水坑干了：水底的薄土露出来，陆续出两三条
 const P=Nt.Pd;for(const z of muds)z.t+=d;muds=muds.filter(z=>z.t<MT);
 if(P.st){if(!live||live.id!==P.a){live={id:P.a,sc:P.sc,x:P.x,rx:0,H:0,a:P.a,t:-1};muds=muds.filter(z=>!(z.sc===P.sc&&abs(z.x-P.x)<z.rx*.6+P.w*20))}if(P.st<3){live.x=P.x;live.rx=Nt.RX()*.97;live.H=Nt.HT()}}
 else if(live){const z=live;live=null;plan=[];if(z.rx>25&&scr[z.sc]){z.t=0;muds.push(z);if(E.worm&&!resting&&Math.random()<.85){const n1=2+(Math.random()<.5?1:0);let t=rnd(3,8);for(let i=0;i<n1;i++){plan.push(t);t+=rnd(6,20)}}}}
 {const z=muds[muds.length-1];if(!z)plan=[];else if(plan.length&&z.t>plan[0]&&!resting&&E.worm){plan.shift();rain(z)}}
 cd=Math.max(0,cd-d);if(!WS.length&&!resting&&E.worm&&!RC&&!Rite.on&&!Rn.on&&(rT-=d)<=0){rT=180;if(!cd&&!Gn.still()&&lk(Gn.rl('dig')*(Nt.isNight()?2:1)))come()}
 for(const w of[...WS])one(w,d);WS=WS.filter(w=>!w.dead);if(tgt&&tgt.dead&&C.act!='worm')tgt=null;use(f0)}
// 泥里出来一条，往近的那边爬，爬出那片土再钻
function rain(z=muds[muds.length-1]){if(!z)return null;use(z.sc);for(let k=0;k<30;k++){const x=z.x+rnd(-.72,.72)*z.rx;if(!odds(z.sc,0,x))continue;const o=x>=z.x?1:-1;let d=o,X2=z.x+o*(z.rx+rnd(18,40));if(!odds(z.sc,0,X2)){d=-o;X2=z.x-o*(z.rx+rnd(18,40));if(!odds(z.sc,0,X2))continue}const w=mk(z.sc,0,x,{kind:'crawl',look:rnd(1.6,3),wt:1,d,D0:Math.max(30,abs(X2-x)-ED)});cnt('蚯蚓出来');log('水干了，泥里钻出一条蚯蚓');return w}return null}
function one(w,d){use(w.sc);siz(SZ=w);w.t+=d;w.T+=d;const t=w.t;let mv=0;const move=v=>{w.Q+=v*d;w.ph+=v*d/10;mv=1},outNow=()=>{if(!w.out&&w.Q-L*w.c>1){w.out=1;for(const h of w.hs)if(h!==w.h2)h.on=0;loose(w,w.x)}};if(w.wt)w.wt=Math.max(0,w.wt-d/40);
 switch(w.st){
 case'rise':w.o=0;if(Math.random()<d*5)crumb(w,w.x,1,.7);if(t>1.6){crumb(w,w.x,4);go(w,'peek')}break;
 case'peek':{const k=w.kind;if(k=='sun'){w.o+=(6*ZH-w.o)*Math.min(1,d*2);if(t>1.5)go(w,'shiver');break}
  if(k=='fall'&&t>w.look){const u=t-w.look;w.o+=d*(5+u*5);w.L=Math.max(L,w.o);w.lean=1;if(Math.random()<d*3)crumb(w,w.x,1);if(w.o>L*1.02){letGo(w);w.fell=1}break}
  const want=t<w.look?w.h1*(.86+.14*sin(t*.9))*(t>2.2&&sin(t*.8+w.seed)>.86?.55:1):k=='peek'?-8:Math.min(9*ZH,w.h1);w.o+=(want-w.o)*Math.min(1,d*(want<w.o?2.4:1.6));w.lean=mix(w.lean,sin(t*.55+w.seed)>-.2||t>w.look?1:-.9,Math.min(1,d*1.3));
  if(k=='leaf'&&!w.lf&&t>1.6&&!dropLeaf(w))w.kind='peek';
  if(t>w.look){if(k=='peek'){if(w.o<-4)go(w,'end')}else if(k=='leaf'){if(!lf||lf.w!==w)w.kind='peek';else if(lf.st=='lie'&&w.lean>.3&&w.o<11){w.Q=w.o;w.D=60;w.bl=0;go(w,'reach')}}else{if(!w.D0){let D=room(w,w.d);if(!D){w.d=-w.d;w.lean=-w.lean;D=room(w,w.d)}if(!D){w.kind='peek';break}w.D0=D}if((w.lean>.3||w.sf)&&w.o<11){w.Q=w.o;w.D=w.D0;w.bl=0;go(w,'crawl')}}}break}
 case'shiver':w.shv=ease(t/.08)*ease((.6-t)/.15);w.o-=d*3;if(t>.55){w.shv=0;log('外面有太阳，蚯蚓一哆嗦缩回去了');go(w,'flee',{pk:1})}break;
 case'air':{w.vy+=1050*d;w.cy+=w.vy*d;w.cx=clamp(w.cx+w.vx*d,50,ww-50);w.rot+=w.sp*d*Math.min(1,t*3);airShape(w);const lo=Math.max(...w.P.map(p=>p[1]));if(lo>=-YG){for(const p of w.P)p[1]-=lo+YG;const x0=w.P[0][0],x1=w.P[w.N][0];w.d=w.cx<110?1:w.cx>ww-110?-1:x0>=x1?1:-1;w.P0=w.P.map(p=>[...p]);go(w,'splat');for(let i=0;i<6;i++)bits.push({sc:w.sc,x:w.cx+rnd(-22,22),y:GY-2,vx:rnd(-50,50),vy:-rnd(20,60),r:rnd(.5,1),t:0})}break}
 case'splat':{const N=w.N,k=1-(1-cl(t/.11))**2,b1=t>.11&&t<.41?sin(PI*(t-.11)/.3)*5.5:0,rl=ease((t-.5)/.9),hd=ease((t-1)/.5)*ease((3-t)/.4),wg=ease((t-2.5)/.2)*ease((3.3-t)/.25);w.fat=1+.38*Math.exp(-t*5)*k;w.dz=ease((t-.45)/.25)*ease((2.7-t)/.4);
  w.P=w.P0.map((p,i)=>{const u=i/N,x=w.cx+w.d*(.5-u)*L*mix(.86,1,rl),h=YG+(1-rl)*1.5*(1+sin(i*1.5))+b1*(.4+.6*abs(2*u-1))+wg*1.5*(1+sin(i*1.25+w.T*24))*sin(PI*u)+(u<.3?hd*(1-u/.3)**1.6*(7+1.5*sin(w.T*5)):0);return[mix(p[0],x-(u<.3?w.d*hd*(1-u/.3)*(2.5+2.5*sin(w.T*3.4)):0),k),mix(p[1],-h,k)]});
  if(t>3.35){w.Q=A+2+L;w.x=w.cx+w.d*L/2-w.d*(AX+w.Q-A);w.bl=1;w.out=1;w.fat=1;w.dz=0;let D=w.Q-A+rnd(35,90);while(D>w.Q-A+10&&!odds(w.sc,0,w.x+w.d*(ED+D),w))D-=8;w.D=D;go(w,'crawl',{next:9})}break}
 case'crawl':w.bl=Math.min(1,(w.bl??1)+d*.9);if(w.wait>0){w.wait-=d;w.lift+=(ease(Math.min(1,w.wait*1.6))-w.lift)*Math.min(1,d*4)}else{w.lift*=1-Math.min(1,d*4);move(SP);if((w.next-=d)<0&&w.Q>A+20&&w.Q<A+w.D-16){w.next=rnd(4,8);w.wait=rnd(1.4,2.8)}}outNow();if(w.Q>A+w.D-1){w.lift=0;go(w,'dig')}break;
 case'swim':{const x=headX(w),y=tailX(w),in1=wet(w.sc,x)||wet(w.sc,y);w.sm=mix(w.sm||0,in1?1:0,Math.min(1,d*3));w.wt=1;move(in1?15:SP);if(in1&&Math.random()<d*3.5)Nt.ripple(mix(x,y,Math.random()),13,.8);outNow();if(w.Q>A+w.D-1){w.sm=0;go(w,'dig')}break}
 case'back':{const x=headX(w),y=tailX(w),in1=wet(w.sc,x)||wet(w.sc,y);w.sm=mix(w.sm||0,in1?1:0,Math.min(1,d*3));w.wt=1;move(in1?-15:-SP);if(in1&&Math.random()<d*3.5)Nt.ripple(mix(x,y,Math.random()),13,.8);if(!w.h3&&w.Q-L<3.5){w.h3=hole(w,w.x);w.h3.g=.2}if(w.h3)w.h3.g=Math.min(1,Math.max(.2,.2+(3.5-w.Q+L)/26));if(w.h3&&Math.random()<d*4)crumb(w,w.x,1,.8);if(w.Q<-5){loose(w,w.x);go(w,'end')}break}
 case'jerk':w.bl=1;w.lift*=.8;w.wait=0;w.c+=(.7-w.c)*Math.min(1,d*16);w.sq=ease(t/.08)*ease((.75-t)/.3);if(t>.75){w.sq=0;go(w,'dig',{fast:1})}break;
 case'dig':{ // 头收细往土里挤 → 鼓粗把洞撑开、卡住 → 把身子拖进去，一下一下来。洞是它自己顶出来的
  const Z=A+w.D,fa=w.fast,TP=fa?.45:2.7,hx=w.x+w.d*(ED+w.D);w.bl=1;w.lift*=.8;w.c+=(1-w.c)*Math.min(1,d*1.2);if(!w.h2){w.h2=hole(w,hx);w.h2.g=.06}
  if(t<TP){const n1=fa?1:3,u=t/TP*n1,k=Math.floor(u),z=u-k,dn=z<.4?ease(z/.4):1-ease((z-.62)/.38)*.75,q=Z+(k+1)/n1*4.6*dn+(k?k/n1*2.2*(1-dn):0);w.Q+=(q-w.Q)*Math.min(1,d*12);w.pu=mix(w.pu||0,z<.4?-.26:.12,Math.min(1,d*9));w.lean2=(1-dn)*2.2*sin(w.T*5);if(z>.38&&z<.6){if(Math.random()<d*16)crumb(w,hx,1,.75);w.h2.g=Math.max(w.h2.g,.12+.26*(k+1)/n1)}}
  else{const dep=w.Q-Z,P0=fa?.34:1.3,z=((t-TP)%P0)/P0,sp=(fa?46:SP*1.05)*mix(.6,1.7,cl(dep/26)),push=z<.46,hold=z>=.46&&z<.7;w.lean2=0;w.pu=mix(w.pu||0,push?-.26:.3,Math.min(1,d*(fa?22:9)));move(push?sp*1.75*sin(PI*z/.46)**.6:hold?0:sp*.7);if(hold)w.mv*=.97;if(hold&&dep<L*.95&&Math.random()<d*(fa?20:8))crumb(w,hx,1,.8);w.h2.g=Math.min(1,Math.max(w.h2.g,.38+dep/30));outNow();if(w.Q-L*w.c>Z+11){w.pu=0;w.h2.g=1;loose(w,hx);go(w,'end')}}break}
 case'reach':w.bl=Math.min(1,w.bl+d*.9);if(!lf||lf.w!==w){go(w,'flee',{pk:0});break}{const q=A+abs(lf.x-w.x)-AX-lf.l*.5;if(w.Q<q)move(Math.min(SP,3+(q-w.Q)*2));else go(w,'bite')}break;
 case'bite':w.bl=1;w.lift=.75*ease(sin(PI*cl(t/1.1)));if(t>1.25){w.lift=0;if(lf&&lf.w===w&&lf.st=='lie'){lf.st='bite';log('蚯蚓咬住一片菜叶，往洞里拖');cnt('蚯蚓拖叶子');go(w,'pull')}else go(w,'flee',{pk:0})}break;
 case'pull':{const z=(t%1.5)/1.5,v=z<.55?sin(PI*z/.55)*17:z>.8?-2.5:0;w.Q-=v*d;w.ph-=v*d/10;mv=.8;if(w.Q<4&&Math.random()<d*3)crumb(w,w.x,1,.7);if(!lf||lf.w!==w){go(w,'flee',{pk:0});break}if(w.Q<-lf.l*.62){lf.st='plug';lf.t=0;log('叶子塞在洞口，当门用了');loose(w,w.x);go(w,'end')}break}
 case'flee':if(w.pk){w.o-=d*150;if(w.o<-5){crumb(w,w.x,3);go(w,'end')}}else{w.bl=1;w.lift*=.7;w.Q-=d*170;if(w.Q<-5){crumb(w,w.x,3);go(w,'end')}}break;
 case'end':w.P=null;if(t>.3){for(const h of w.hs)h.on=0;if(lf&&lf.w===w&&lf.st=='bite'){lf.st='lie';lf.t=0}w.dead=1;cd=40;rT=Math.max(rT,60)}return}
 w.mv+=(mv-w.mv)*Math.min(1,d*5);if(w.st!='end'){const[P,M]=shape(w);w.P=P;w.M=M;if(lf&&lf.w===w&&lf.st=='bite'&&P.length){const h=P[0],q=w.Q;lf.sx=q<1?w.x:h[0];lf.sy=q<1?Math.min(0,q)*-1:h[1];lf.up=ease(cl((A*.95-q)/(A*.95+lf.l*.3)))}danger(w)}else w.P=null}
// ---- 画 ----
const LC=[['#B79A5B','#7C6232','#8E7340'],['#A9C95A','#5F7F2C','#DCEBA6'],['#B9CF86','#6C8A45','#EEF4D2']];
const leafSvg=(l,x,y,a,sx,sy)=>{const[c0,c1,c2]=LC[l.c],w=l.l;return`<g transform="translate(${n(x)} ${n(y)}) rotate(${n(a)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)})" opacity="${cl(l.al).toFixed(2)}"><path d="M0 0C${n(w*.2)} -4.2 ${n(w*.55)} -5.4 ${n(w*.86)} -3.2Q${n(w*1.04)} -.6 ${n(w*.9)} 1.8C${n(w*.6)} 3.2 ${n(w*.24)} 2.4 0 0Z" fill="${c0}" stroke="${c1}" stroke-width=".8" stroke-linejoin="round"/><path d="M1 -.1Q${n(w*.5)} -1.5 ${n(w*.9)} -.8M${n(w*.35)} -.9L${n(w*.5)} -3.4M${n(w*.6)} -1.1L${n(w*.74)} -3.2M${n(w*.45)} -1L${n(w*.62)} 1.2" fill="none" stroke="${c2}" stroke-width=".7" stroke-linecap="round"/></g>`};
function drawLeaf(){const l=lf,d=l.d;if(l.st=='fall')return leafSvg(l,l.cx-d*l.l/2,GY-l.cy,l.r*57,d,1);if(l.st=='lie')return leafSvg(l,l.cx-d*l.l/2,GY-1.6,0,d,.8);if(l.st=='bite')return leafSvg(l,l.sx,GY+l.sy,-d*mix(4,84,l.up),d,mix(.8,.5,l.up));return leafSvg(l,l.w.x,GY+l.l*.62,-d*84,d,.5)}
// 土堆：消失的时候往两边塌平
const holeSvg=h=>{const m=cl(h.m),fl=h.on?0:1-m,w=(7+3*(h.on?m:1))*(1+.45*fl)*(h.z||1),k=2.7*m*(h.z||1),op=h.on?cl(m*3):cl(m*4);return`<path d="M${n(h.x-w)} 1Q${n(h.x-w*.6)} ${n(-k*.5)} ${n(h.x-w*.38)} ${n(-k)}Q${n(h.x-1.5)} ${n(-k*.9)} ${n(h.x)} ${n(-k*mix(.62,.95,fl))}Q${n(h.x+2)} ${n(-k*1.1)} ${n(h.x+w*.42)} ${n(-k*.86)}Q${n(h.x+w*.7)} ${n(-k*.4)} ${n(h.x+w)} 1Z" fill="#7a5236" stroke="#5b3a25" stroke-width=".6" stroke-linejoin="round" opacity="${op.toFixed(2)}"/><circle cx="${n(h.x-w*.45)}" cy="${n(-k*.45)}" r="${n(.8*m)}" fill="#9a6d49"/><circle cx="${n(h.x+w*.3)}" cy="${n(-k*.5)}" r="${n(.7*m)}" fill="#9a6d49"/>`};
function bodySvg(w){siz(w);const ct=TK*(w.fat||1)*(w.c<.98?1/Math.sqrt(w.c):1)*(w.st=='peek'&&w.o>L*.5?mix(1,.86,cl((w.o-L*.5)/(L*.5))):1);let o=Worm.bodyOf(w.P,w.M,L,ct,z=>{let k=1+.3*w.mv*sin(2*PI*(1.6*z/L-w.ph)+PI/2);if(w.pu){const e=(z*w.c-(w.Q-A-w.D)+1.5)/7;k*=1+w.pu*Math.exp(-e*e)}return k});
 if(w.wt>.03){let g='';const T=w.T;for(let i=1;i<w.P.length-1;i++){const p=w.P[i],a=w.P[i-1],b=w.P[i+1],dx=b[0]-a[0],dy=b[1]-a[1],m=Math.hypot(dx,dy)||1;if(p[1]>-1)continue;const k=.45+.55*sin(T*2.3+i*2.1);if(k<.1)continue;const s=(w.sf?1:1)*(dx>0?1:-1),x=p[0]+dy/m*1.1*s,y=p[1]-dx/m*1.1*s;g+=`<ellipse cx="${n(x)}" cy="${n(y)}" rx="1.1" ry=".35" transform="rotate(${n(Math.atan2(dy,dx)*DEG)} ${n(x)} ${n(y)})" fill="#F3DDD4" opacity="${(k*.3*Math.min(1,w.wt*2)).toFixed(2)}"/>`}o+=g}
 if(w.dz>.03&&w.P){const h=w.P[0];for(let i=0;i<3;i++){const a=w.T*4.2+i*2.094,x=h[0]+cos(a)*7,y=h[1]-6.5+sin(a)*2.1,r=1.7*(1+.3*sin(a));let s='';for(let j=0;j<10;j++){const b=j*PI/5-PI/2,q=j%2?r*.45:r;s+=(j?'L':'M')+n(x+cos(b)*q)+' '+n(y+sin(b)*q)}o+=`<path d="${s}Z" fill="#FFD84A" stroke="#A97B12" stroke-width=".35" opacity="${w.dz.toFixed(2)}"/>`}}
 return o}
// 水底的薄土：水在的时候就铺在下面，水退到哪儿露到哪儿；干了以后从外往里慢慢没掉
const MT=150,MG=95;
function mudSvg(z){const N=64,rx=z.rx,k=z.t<0?1.2:mix(1.2,-.12,ease(cl((z.t-(MT-MG))/MG)));if(k<=0)return'';const h=u=>{const e=Math.pow(Math.max(0,1-abs(u)**5),.8),b=.5+.2*sin(u*8.3+z.a[0])+.17*sin(u*17.7+z.a[1]*2.1)+.13*sin(u*37+z.a[0]*3);let v=e*mix(1.5,4.1,cl(b));if(z.t<0)v=Math.min(v,z.H*.72*Math.pow(Math.max(0,1-abs(u)**2.4),.62));return v*ease(cl((k-abs(u)-.05*sin(u*23+z.a[1]))/.26))};
 let d='',on=0,o='';for(let i=0;i<=N;i++){const u=-1+2*i/N,y=h(u);if(y>.12){if(!on){on=1;d+=`M${n(z.x+u*rx)} 1`}d+='L'+n(z.x+u*rx)+' '+(-y).toFixed(2);if(i==N)d+='V1Z'}else if(on){on=0;d+=`L${n(z.x+u*rx)} 1Z`}}for(let i=0;i<22;i++){const u=-.95+i*.0905+.03*sin(i*7.1+z.a[0]),y=h(u);if(y>1.3)o+=`<circle cx="${n(z.x+u*rx)}" cy="${(-y*(.3+.35*((i*.618)%1))).toFixed(2)}" r="${(.4+.45*((i*.377)%1)).toFixed(2)}" fill="${i%3?'#96693F':'#5F4029'}"/>`}return`<path d="${d}" fill="#7a5236" stroke="#5b3a25" stroke-width=".5" stroke-linejoin="round"/>${o}`}
function mud(i){let o='';for(const z of[...muds,live])if(z&&z.sc===i)o+=mudSvg(z);return o?`<g transform="${`translate(0 ${n(GY)})`}">${o}</g>`:''}
const TF=sf=>sf==0?`translate(0 ${n(GY)})`:sf==1?`matrix(0 -1 -1 0 0 ${n(GY)})`:sf==-1?`matrix(0 -1 1 0 ${n(ww)} ${n(GY)})`:'matrix(1 0 0 -1 0 0)';
function draw(i){if(!(WS.some(w=>w.sc===i)||holes.some(h=>h.sc===i)||bits.some(b=>b.sc===i)||lf&&lf.sc===i))return'';const f=F;use(i);let o='';if(lf&&lf.sc===i&&lf.st!='fall')o+=drawLeaf();
 for(const sf of[0,1,-1,2]){let s='';for(const w of WS)if(w.sc===i&&w.sf===sf&&w.P&&w.P.length>1)s+=bodySvg(w);for(const h of holes)if(h.sc===i&&h.sf===sf)s+=holeSvg(h);if(s)o+=`<g transform="${TF(sf)}">${s}</g>`}
 if(lf&&lf.sc===i&&lf.st=='fall')o+=drawLeaf();for(const b of bits)if(b.sc===i)o+=`<circle cx="${n(b.x)}" cy="${n(b.y)}" r="${n(b.r)}" fill="#7d5638" opacity="${cl(((b.ld?1.4:3)-b.t)*3).toFixed(2)}"/>`;const r=g2(OX,OY,o);use(f);return r}
// ---- 乌鸦来抓：走到洞口前，对着洞拽。蚯蚓多半已经缩回去了
const TX=()=>abs(L2W({p:[0,GY],sx:1,gl:H},[66,0])[0]);
let hx0=0,hsc=0;const holeX=()=>tgt&&!tgt.dead?tgt.h2?tgt.h2.x:tgt.out?headX(tgt):tgt.x:hx0;
function huntPlan(){const w0=tgt;if(!w0||w0.dead||w0.sc!==me.sc||w0.sf)return[];hx0=holeX();hsc=w0.sc;log('乌鸦盯上了蚯蚓');cnt('抓蚯蚓');const k=()=>{hx0=holeX();return hx0},sd=me.x<hx0?1:-1,fits=s=>k()-s*TX()>30&&k()-s*TX()<ww-30,s=fits(sd)?sd:-sd;let i=0,got=Math.random()*100<RULE.grab;
 const near=()=>{const x=inW(k()-s*TX());wm='盯着洞口，走过去';return abs(x-me.x)<2?null:walk(x)},wt=()=>{if(!w0.dead&&w0.st!='end'&&i++<9){seq.unshift(wt);return wait(.45,'蚯蚓往土里钻，它盯着看')}return null};
 return[()=>{const x=k()-s*TX(),e=x>me.x?1:-1;return abs(x-me.x)>4&&e!==face?flip(e):null},()=>{const x=k()-s*TX(),e=x>me.x?1:-1;const far=inW(x-e*26);wm='看见蚯蚓，压低身子走过去';return abs(x-me.x)>280?wrapF(fly(inW(x-e*110),GY),'看见蚯蚓，飞过去'):abs(x-me.x)>30?walk(far):null},()=>{const x=k()-s*TX(),e=x>me.x?1:-1;wm='看见蚯蚓，压低身子走过去';return abs(x-me.x)>60?walk(inW(x-e*26)):null},near,()=>face!==s?flip(s):null,wt,near,()=>face!==s?flip(s):null,
  ()=>{tgt=null;if(got){cd=240;rT=Math.max(rT,240);seq=[...(w0.small?Worm.nip(s):Worm.plan('',s))]}else{log('慢了一步，蚯蚓早钻深了');seq=Worm.miss()}return null}]}
const hit1=(x,y)=>{for(const w of WS){const s=scr[w.sc];if(!s||!w.P||w.st=='end')continue;const f=F;use(w.sc);const a=x-s.x0,b=y-s.y0,ok=w.P.some(p=>{if(p[1]>2)return false;const q=xy(w.sf,p[0],-p[1]);return Math.hypot(q[0]-a,q[1]-b)<8});use(f);if(ok)return w}return null};
return{set(o){if(o.L)LB=o.L;if(o.SP)SB=o.SP;if(o.TK)TB=o.TK;siz(SZ)},step,draw,come,rain,huntPlan,A,AX,get list(){return WS},get leaf(){return lf},mud,get muds(){return muds},get plan(){return plan},set plan(v){plan=v},odds,
 near:p=>soil.length>0&&soil.some(s=>s.sc===p.sc&&s.sf===(PM.isCorner(p)?0:p.wall||0)&&abs(s.x-(s.sf?scr[p.sc].h-PM.pos(p)[1]:p.X??-1e4))<135),
 inWater:i=>{const w=WS.find(w=>w.sc===i&&w.sf==0&&w.sm>.05&&w.P);return w?(headX(w)+tailX(w))/2:null},
 hit:(x,y)=>!!hit1(x,y),poke(x,y){const w=hit1(x,y);if(w)scare(w,'你碰了'+nameOf(w)+'蚯蚓一下，它缩回去了')},reset(){WS=[];lf=null;holes=[];bits=[];soil=[];muds=[];live=null;plan=[];slime.clear();tgt=null;rT=rnd(60,180);cd=0}}})();
