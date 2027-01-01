const Zz=(()=>{const Q={drow:1.6,wait:2.5,tuck:2,puff:70,low:6,br:3.8,sout:1.1,shold:2,wdir:4,ldir:66};let left=0,st=0;
const K=[[0,36,-110,0,0],[.16,33,-113,-2,55],[.34,20,-118,-3,176],[.5,9,-114,-10,180],[.74,6,-90,-20,180],[1,12,-58,-12,180]];
function kf(u){let i=1;while(i<K.length-1&&K[i][0]<u)i++;const a=K[i-1],b=K[i],h=b[0]-a[0],k=cl((u-a[0])/h),p=K[i-2]||a,n2=K[i+1]||b,s=(l,r,j)=>r[0]===l[0]?0:(r[j]-l[j])/(r[0]-l[0]);
 return a.map((_,j)=>{const m0=i>1?s(p,b,j)*h:0,m1=i<K.length-1?s(a,n2,j)*h:0,k2=k*k,k3=k2*k;return(2*k3-3*k2+1)*a[j]+(k3-2*k2+k)*m0+(3*k2-2*k3)*b[j]+(k3-k2)*m1})}
const smooth=u=>{u=cl(u);return u*u*u*(u*(6*u-15)+10)};
// lid 下眼睑 0–1，leg 收脚 0–1，z 藏头 0–1，pf 蓬，st 伸懒腰（wg 翅膀，lg 腿），br 呼吸
function pose2(s,{lid=0,leg=0,z=0,pf=0,wg=0,lg=0,tr=0,br=0}){
 const c=kf(z),lean=Math.max(wg,lg),b=br*pf,P=-2.5-2*pf+13*lean;
 body(s,{P,x:mix(36,49,lean),y:mix(-110,-95,lean),R:mix(0,-7,lean)});
 if(z>0){s.hc=[c[1],c[2]];s.R=c[3];s.ps=c[4]}
 s.ll=Math.max(lid,ease((z-.3)/.35));s.pf=pf*Q.puff/100+.3*b;s.gl=H-Q.low*pf;s.tail+=1*b+3*lean;s.ts+=34*lean;
 s.un=z>.5;s.cv=ease((z-.5)/.12);s.nk=1-ease((z-.2)/.28);s.sf=ease((z-.25)/.25);s.sl=1-ease((z-.8)/.2);
 // 站着的是远侧那只脚；近侧这只先收进肚子的羽毛里，醒了直接往后伸
 const f=[mix(17,-4,0),s.gl,0];let g=[f[0],f[1],0],cu=0;
 if(leg>0){const u=leg;g=[mix(mix(17,20,ease(u*2)),2,ease((u-.35)/.65)),mix(s.gl,-34,smooth(u)),35*sin(PI*cl(u))];cu=ease(u*2.2)}
 let op=0;if(lg>0){const A=Q.ldir/DEG,L=74*(1+.012*tr),hx=-16,hy=-33,k=smooth(lg);g=[mix(g[0],hx-sin(A)*L,k),Math.min(H-7,mix(g[1],hy+cos(A)*L,k)+16*sin(PI*k)*(leg>.5?1:.2)),mix(g[2],mix(100,150,Q.ldir/90),k)];cu*=1-k;op=ease((lg-.45)/.5)}
 s.fem=smooth(lg)*24;s.feet=[[BX[0]+2*Math.max(leg,lg),s.gl,0],g];s.toe=[[0,0],[cu,op]];
 if(wg>0){s.ow=smooth(wg);s.ost=1;s.osw=tr}
 return s}
const bre=t=>.5-.5*cos(t/Q.br*2*PI);
const wakeStart=t=>({pf:1,leg:1,z:1,lid:1,br:bre(t)});let NT=0;
const awake=(d,m='醒着，站一会儿')=>J(d,(u,t,s)=>{msg=m;pose2(s,{});s.bl=u>.4&&u<.6?sin((u-.4)/.2*PI):0}),
drowsy=()=>J(Q.drow,(u,t,s)=>{st=1;msg='犯困：下眼睑往上收到一半';pose2(s,{lid:.5*smooth(u)+.12*sin(PI*cl((u-.5)*2)),pf:.4*ease(u)})}),
legUp=()=>J(1.3,(u,t,s)=>{st=2;msg='收起一只脚，藏进肚子的羽毛';pose2(s,{lid:.5,leg:cl(u),pf:.4+.6*ease(u)})}),
doze=()=>J(Q.wait,(u,t,s)=>{st=3;msg='半睁着眼站一会儿';pose2(s,{lid:.5+.22*sin(PI*u)**2,leg:1,pf:1,br:bre(t)*ease(t*2)*ease((Q.wait-t)*2)})}),
tuck=()=>J(Q.tuck,(u,t,s)=>{st=4;msg=u<.45?'头往后转':'顺着背上蓬松的羽毛滑进去';pose2(s,{lid:.5,leg:1,pf:1,z:smooth(u)})}),
nap=()=>{const o=J(1e9,(u,t,s,dt)=>{st=5;if(!resting)left-=dt;msg='睡着了';pose2(s,{lid:1,leg:1,pf:1,z:1,br:bre(t)*ease(left*2)});if(left<=0)o.dur=0});return o},
untuck=()=>J(Q.tuck*.75,(u,t,s)=>{st=6;msg='醒了，头滑出来';pose2(s,{lid:.5,leg:1,pf:1,z:1-smooth(u)})}),
openE=()=>J(.7,(u,t,s)=>{msg='睁开眼';pose2(s,{lid:.5*(1-smooth(u)),leg:1,pf:1-.6*ease(u)})}),
stretch=()=>{const a=Q.sout,h=Q.shold,b=.8;return J(a+h+b+.35,(u,t,s)=>{const tt=t-a-h,k=cl(t/a),tr=t>a&&tt<0?sin(t*34)*.5*sin(PI*cl((t-a)/h)):0;let wg,lg,leg=1;msg=t<a?'伸懒腰：同一侧的脚和翅膀一起伸':tt<0?'撑到头，爪子全张开':'先收脚，再收翅膀';
 if(tt<0){lg=ease(k*1.05);wg=k}else{lg=1-cl(tt/(b*.75));wg=1-cl((tt-.3)/b);leg=0}
 pose2(s,{leg:tt<0?1-0*k:0,lg,wg,pf:.4*(1-k)*(tt<0),tr})})},
shakeIt=()=>J(.7,(u,t,s)=>{msg='抖抖毛';pose2(s,{pf:.9*sin(PI*u)});const k=sin(PI*u);s.ro=15*k*sin(t*46);s.bl=u<.6?1:0;s.tail+=6*k*sin(t*46)});

const wakeUp=()=>[untuck,openE,stretch,shakeIt,()=>{st=0;return null}];
return{get st(){return st},set st(v){st=v},get left(){return left},stretch:()=>[()=>{const j=stretch();j.str=1;return j},shakeIt],
plan(T1){left=T1;st=1;log('乌鸦打瞌睡了');return[drowsy,legUp,doze,tuck,nap,...wakeUp()]},
rouse(){const a=st;st=0;left=0;job=null;seq=[...(a>=4?[()=>{const j=untuck();j.dur*=.55;const f=j.step;j.step=(t,d)=>f(t/.55,d);return j}]:[]),()=>{const j=openE();j.dur=.45;const f=j.step;j.step=(t,d)=>f(t/.45*.7,d);return j},()=>{st=0;return null}]},
wake(k=0){if(!st||st>5)return;if(st==5)left=Math.min(left,k||.25);else if(st==4){left=.1}else{const a=st;st=0;job=null;seq=a>1?[openE,shakeIt]:[shakeIt]}}}})();
const Bath=(()=>{const Q={len:3,sub:33,vol:100,high:100},{Pd,HT,RX,RY,WY,inP,ripple}=Nt;let wT=90,SC=0,sipping=0;
let SH=[];const sheet=(x,a,h,w)=>{if(SH.length<14)SH.push({x,a:a/DEG,h:h*Q.high/100*rnd(.75,1.15),w,t:0,T:rnd(.2,.3),z:[rnd(.7,1),rnd(.55,.9),rnd(.75,1.05),rnd(.5,.85)]})};
function sheets(){let o='';const y0=WY();for(const p of SH){const u=p.t/p.T,h=p.h*sin(Math.min(1,u*1.15+.12)*PI*.62),w=p.w*(.55+.7*u),d=[sin(p.a),-cos(p.a)],q0=[-d[1],d[0]],P=(l,k)=>n(p.x+d[0]*h*l+q0[0]*w*k)+' '+n(y0+d[1]*h*l+q0[1]*w*k),op=(1-u)*.8;
 let e=`M${n(p.x-p.w*.35)} ${n(y0+1)}Q${P(.45,-.42)} ${P(p.z[0]*.92,-1)}`;[-.5,0,.5,1].forEach((k,i)=>{const z=p.z[(i+1)%4];e+=`Q${P(z*.62,k-.27)} ${P(z*(k==1?.9:1.05),k)}`});e+=`Q${P(.45,.42)} ${n(p.x+p.w*.35)} ${n(y0+1)}Z`;o+=`<path d="${e}" fill="#A9D2E4" fill-opacity="${op.toFixed(2)}" stroke="#F0FAFD" stroke-width=".8" stroke-opacity="${op.toFixed(2)}" stroke-linejoin="round"/>`}return o}
// ───── 水珠、水雾、小湿点
let WD=[],MS=[],spots=[];const GR=880;
function drop(x,y,vx,vy,r){if(WD.length<600)WD.push({x,y,vx,vy,r,t:0})}
const mist=(x,y,k=1)=>{for(let i=0;i<3*k*Q.vol/100;i++)if(MS.length<120)MS.push({x:x+rnd(-7,7),y:y+rnd(-3,3),vx:rnd(-50,50),vy:rnd(-85,-15),r:rnd(1.6,4.6),t:0,T:rnd(.22,.5)})};
// 一簇：a0 朝上偏多少（度，正数朝右），sp 速度
function burst(x,y,N,a0,da,sp,r=1.5){const k=Math.sqrt(Q.high/100);let c=N*Q.vol/100;c=Math.floor(c)+(Math.random()<c%1);for(let i=0;i<c;i++){const a=(a0+rnd(-da,da))/DEG,v=sp*k*rnd(.45,1.05);drop(x+rnd(-3,3),y+rnd(-2,1),sin(a)*v,-cos(a)*v,r*rnd(.45,1.25))}}
function waterStep(d){for(const p of WD){p.t+=d;p.vy+=GR*d;p.vx*=1-.5*d;p.x+=p.vx*d;p.y+=p.vy*d;const py=inP(p.x)?WY()+RY()*.4*sin(p.r*99):GY-.6;if(p.vy>0&&p.y>=py){p.dead=1;if(inP(p.x)){if(p.r>1.1&&Math.random()<.35)ripple(p.x,rnd(5,10),.6);if(p.r>1.4&&p.vy>230&&Math.random()<.4)drop(p.x,py-1,rnd(-35,35),-rnd(60,120),.7)}else{if(spots.length<60)spots.push({x:p.x,r:p.r*rnd(1.1,1.7),t:0});if(p.r>1.3&&p.vy>260&&Math.random()<.35)drop(p.x,GY-1.5,rnd(-55,55),-rnd(40,90),.6)}}}
 WD=WD.filter(p=>!p.dead);for(const p of MS){p.t+=d;p.vx*=1-3*d;p.vy=p.vy*(1-3*d)+60*d;p.x+=p.vx*d;p.y+=p.vy*d}MS=MS.filter(p=>p.t<p.T);for(const s of spots)s.t+=d/5;for(const p of SH)p.t+=d;SH=SH.filter(p=>p.t<p.T);spots=spots.filter(s=>s.t<1)}
const circ=(x,y,r)=>`M${n(x-r)} ${n(y)}a${r.toFixed(2)} ${r.toFixed(2)} 0 1 0 ${(2*r).toFixed(2)} 0a${r.toFixed(2)} ${r.toFixed(2)} 0 1 0 ${(-2*r).toFixed(2)} 0`;
function waterDraw(){let a='',h='',sp='';for(const p of WD){const v=Math.hypot(p.vx,p.vy)||1,L=Math.min(7,v*.011)*Math.min(1,p.t*14)*Math.min(1.4,p.r),ux=p.vx/v,uy=p.vy/v,r=p.r;a+=`M${n(p.x-ux*(L+r))} ${n(p.y-uy*(L+r))}L${(p.x+uy*r).toFixed(1)} ${(p.y-ux*r).toFixed(1)}A${r.toFixed(2)} ${r.toFixed(2)} 0 1 1 ${(p.x-uy*r).toFixed(1)} ${(p.y+ux*r).toFixed(1)}Z`;if(r>1)h+=circ(p.x-r*.25,p.y-r*.25,r*.34)}
 let m=MS.map(p=>`<circle cx="${n(p.x)}" cy="${n(p.y)}" r="${n(p.r*(.6+p.t/p.T))}" fill="#E6F4FA" opacity="${(.15*(1-p.t/p.T)).toFixed(2)}"/>`).join('');for(const s of spots)sp+=`<ellipse cx="${n(s.x)}" cy="${n(GY)}" rx="${n(s.r*(1-.4*s.t))}" ry=".9" fill="#7FB2CC" opacity="${(.5*(1-s.t)).toFixed(2)}"/>`;
 return[sheets()+m+`<path d="${a}" fill="#86B9D2" fill-opacity=".9" stroke="#EAF6FB" stroke-width=".35"/><path d="${h}" fill="#fff" opacity=".85"/>`,sp]}
// 身上某点（乌鸦局部坐标，跟着身体转）→ 屏幕
const TBw=(s,p)=>{const A=s.th/DEG,x=p[0]-5,y=p[1]+36;return L2W(s,[5+x*cos(A)-y*sin(A),-36+x*sin(A)+y*cos(A)])},HDw=(s,f,u)=>{const y=(s.ps||0)/DEG,v=rot2([f*cos(y),u],(s.R||0)/DEG);return L2W(s,[s.hc[0]+v[0],s.hc[1]+v[1]])};
let wet=0,dry=0,nR=2,rd=0,ev=0;const per=(t,dt,hz)=>Math.floor(t*hz)!==Math.floor((t-dt)*hz);
const look2=(d,txt,ex)=>{const K=[[0,0],[.14,1],[.42,1],[.55,-1],[.84,-1],[1,0]];return J(d,(u,t,s,dt)=>{msg=txt;let y=0;for(let i=1;i<K.length;i++)if(u<=K[i][0]){y=mix(K[i-1][1],K[i][1],ease((u-K[i-1][0])/(K[i][0]-K[i-1][0])));break}const m=Math.abs(y);body(s,{...UP,x:36-3*m,y:-110-1.5*m});s.ps=(y>0?-52:72)*Math.abs(y);s.ex=.4;ex&&ex(s,u,t,dt)})};
// 喝一口：嘴尖蘸到水面，兜起来，仰头，喉咙动两下咽下去
const sip=(i,wd=0)=>J(2.05,(u,t,s,dt)=>{msg=wd?'站在水里再喝两口':'低头蘸水，仰头咽下去';const wy=H-(GY-WY())/S,A=reach(62,wy+1,0,58),up={P:-9,x:33,y:-112,R:-36};
 if(t<.42)body(s,lerp(UP,A,ease(t/.42)));else if(t<.72){body(s,A);s.k=.32*sin(PI*cl((t-.42)/.3));s.hc[0]+=1.6*sin(t*40)*.5}else if(t<1.12)body(s,lerp(A,up,ease((t-.72)/.4)));else if(t<1.7){const g=Math.abs(sin((t-1.12)/.58*2*PI));body(s,{...up,y:up.y+1.2*g});s.k=.1+.16*g;s.bl=.35}else body(s,lerp(up,UP,ease((t-1.7)/.35)));
 s.ey=t<.72?.8:0;if(t-dt<.42&&t>=.42){const p=inBeak(s,1);ripple(p[0],12);}if(t>.8&&t<1.1&&per(t,dt,14)){const p=inBeak(s,1);drop(p[0],p[1]+1,rnd(-8,8),10,.8)}});
// 蹚水：抬脚高、放得慢，脚落下起一圈波纹
const wade=(x1,txt)=>{const x0=me.x,D0=Math.abs(x1-x0)/S,dir=x1>=x0?1:-1,v=52,r=Math.min(.3,D0/v),dur=D0/v+r,ft=[1,1];return J(dur,(u,t,s)=>{msg=txt;const d=t<r?v*t*t/2/r:t<dur-r?v*(t-r/2):D0-v*(dur-t)*(dur-t)/2/r,ph=d/(40/.6),m=Math.min(ease(t/r),ease((dur-t)/r),1);body(s,UP);s.p=[x0+dir*S*d,GY];s.gl=H+1.6*m*cos(ph*4*PI+.6);s.th+=2.2*m*sin(ph*2*PI);s.hc[0]+=2.5*m*sin(ph*4*PI);s.ey=.7;
 s.feet=[0,1].map(i=>{const p=ph+i*.5,f=wfoot(p),lift=f[1]*1.75*m,w=[mix(BX[i],f[0]*.9+(i?8:-1),m),s.gl+lift,f[2]*m*1.3],on=f[1]>-1;if(on&&!ft[i]){const q0=L2W(s,[w[0]+6,0])[0];ripple(q0,18);if(inP(q0))burst(q0,WY(),3,20*dir,45,75,.8)}ft[i]=on;return w})},()=>{me.x=x1})};
// 洗一轮：抖翅溅水 → 前半身扎进水里左右甩 → 抬头往背上泼水 → 再拍一阵
const SQ=(v,c,s)=>{body(s,{...c});s.gl=H-Q.sub*v;s.feet=BX.map((b,i)=>[b+(i?5:-5)*v,H,0]);s.pf=.75*v};
function flick(s,t,dt,k){const f=8.2;s.F=mix(1,.16,ease(k*2.4));s.w=.19-.19*cos(t*f*2*PI);s.wd=.09;s.m=.9;s.an=50;V.ab=mix(60,96,k);V.af=120;if(k>.35&&per(t,dt,f*2)){const b=k*(.7+.3*rd),near=Math.random()<.5;for(const[lx,a]of[[-44,-38],[30,34]]){const p=TBw(s,[lx+rnd(-10,10),-34]);if(!inP(p[0]))continue;burst(p[0],WY()-1,9*b,a*face,30,rnd(300,520),1.6);if(k>.55&&Math.random()<.75*Q.vol/100)sheet(p[0],a*face*rnd(.6,1.3),rnd(26,46)*b,rnd(9,15));mist(p[0],WY()-5,1.2*b)}if(near)ripple(me.x+rnd(-26,26),rnd(18,34),.7)}}
const LO={P:7,x:45,y:-93,R:6},DIVE={P:27,x:63,y:-44,R:36},BACK={P:-15,x:22,y:-112,R:-54};
const wash=()=>{const i=rd++,Tn=Q.len,k0=[.8,1,1.12][Math.min(2,i)];let last=0;return J(Tn,(u,t,s,dt)=>{const a=.2,b=.5,c=.72;let k=1;
 const bob=1.6*sin(t*52);
 if(u<a){const v=ease(u/(a*.55));msg='肚子贴到水面，翅膀拍水';SQ(1,lerp(i?LO:LO,LO,v),s);flick(s,t,dt,k0*Math.min(1,u/a*2.2));s.ll=.35*v;s.ts=mix(40,74,v);s.tail+=5*sin(t*44)}
 else if(u<b){const v=(u-a)/(b-a),e=ease(v*4)*ease((1-v)*5+.001),z=v*(b-a)*Tn*2.6;msg='头和胸扎进水里，左右甩';SQ(1,lerp(LO,DIVE,ease(v*4)),s);const sw=sin(z*2*PI);s.ps=62*sw*e;s.ro=30*sw*e;s.hc[0]+=4*cos(z*4*PI)*e;s.hc[1]+=5*sin(z*4*PI)*e;s.th+=2.5*sw*e;s.ll=e;flick(s,t,dt,k0*.45*(1-.3*e));s.ts=66;s.tail+=7*sin(t*38);
  if(per(t,dt,15)){const p=HDw(s,34,8);if(inP(p[0])){burst(p[0],WY()-1,8*k0,sw*46*face+14*face,26,rnd(230,430),1.45);if(Math.random()<.6)sheet(p[0],(sw*50+12)*face,rnd(20,36)*k0,10);mist(p[0],WY()-3,.7)}if(per(t,dt,5))ripple(p[0],rnd(20,34),.8)}}
 else if(u<c){const v=(u-b)/(c-b),e=ease(v*2.4);msg='抬起前身，把水泼到背上';SQ(1,lerp(DIVE,BACK,e),s);s.F=.33;s.wd=.04;s.w=.96+.05*sin(t*30);s.m=1;s.an=48;V.ab=mix(60,118,e);V.af=70;s.ts=mix(66,82,e);s.tail+=mix(0,34,e)+3*sin(t*40);s.ll=cl(1-v*1.6);s.k=.12;
  if(v<.62&&per(t,dt,34)){const p=HDw(s,mix(50,10,v),-14);burst(p[0],p[1],10*k0*(1-v*.8),mix(-6,-62,v)*face,20,rnd(230,390),1.45)}if(v<.5&&per(t,dt,30)){const p=TBw(s,[-40,-52]);burst(p[0],p[1],2.4*k0,18*face,40,250,1.1)}}
 else{const v=(u-c)/(1-c),e=ease(v*3);msg='翅膀和尾巴一起拍水';SQ(1,lerp(BACK,LO,e),s);s.th+=bob*.5;flick(s,t,dt,k0*e*1.12*ease((1-v)*5));s.ts=78;s.tail+=mix(34,0,e)+10*sin(t*40)*e;s.ro=12*sin(t*30)*e;s.ll=.75*e;if(e>.5&&per(t,dt,12)){const p=TBw(s,[-86,-30]);if(inP(p[0]))burst(p[0],WY()-1,4*k0,-34*face,24,330,1.3)}}
 wet=Math.min(1,wet+dt*.42);s.pf=.75+.1*sin(t*33)},()=>{setWing(1)})};
const squat=()=>J(.75,(u,t,s,dt)=>{msg='蓬起羽毛，蹲下去';SQ(ease(u),lerp(UP,LO,ease(u)),s);s.ts=mix(14,40,ease(u));if(t-dt<.5&&t>=.5)for(const x of[-18,6,22])ripple(me.x+x,34,.8)});
const pause=()=>J(1.7,(u,t,s,dt)=>{msg='站起来滴着水，看看四周';const v=1-ease(u*3.2)+ease((u-.86)/.14);SQ(v,lerp(UP,LO,v),s);s.pf=mix(.35,.75,v);const y=sin(PI*cl((u-.25)/.6)*2)*(1-v);s.ps=-64*y;s.ts=mix(22,40,v);if(per(t,dt,16))drip(s,1)});
const rise=()=>J(.5,(u,t,s,dt)=>{msg='洗好了，站起来';const v=1-ease(u);SQ(v,lerp(UP,LO,v),s);s.pf=mix(.3,.75,v);s.ts=mix(16,60,v);if(per(t,dt,20))drip(s,1)});
function drip(s,N=1){for(let i=0;i<N;i++){const p=TBw(s,Math.random()<.45?[-92+rnd(-8,14),-14]:[rnd(-34,30),-22]);drop(p[0],p[1],rnd(-6,6),rnd(0,30),rnd(.7,1.25))}}
const hopOut=()=>{const d=Pd.x+RX()+46<ww-20&&(face>0||Pd.x-RX()-46<20)?1:-1;Pd.busy=0;if(d!==face){seq.unshift(hopOut);return flip(d)}burst(me.x,WY(),16,0,60,260,1.3);ripple(me.x,40);return flutterTo(Pd.x+d*(RX()+40),GY,'跳出水坑')};
// 猛抖：从头往尾巴传过去，水珠甩一圈
const shakeOff=()=>J(1.15,(u,t,s,dt)=>{dry=1;msg='猛抖一下，把水甩掉';const e=ease(u*6)*ease((1-u)*4),g=c=>ease((u-c)*7)*ease((c+.55-u)*7);body(s,{P:mix(-2.5,6,e),x:mix(36,40,e),y:mix(-110,-103,e),R:mix(0,8,e)});s.gl=H-7*e;s.feet=BX.map((b,i)=>[b+(i?4:-4)*e,s.gl,0]);s.pf=1.25*e;s.ro=34*g(0)*sin(t*74);s.ps=26*g(0)*sin(t*74+.6);s.th+=3.4*g(.12)*sin(t*70);s.tail+=13*g(.3)*sin(t*66);s.ts=mix(14,58,e);s.ll=e;s.lift=9*g(.12)*Math.abs(sin(t*35));
 if(e>.5&&per(t,dt,44)){const c=u<.35?HDw(s,rnd(-10,20),rnd(-20,10)):TBw(s,u<.62?[rnd(-40,34),rnd(-90,-34)]:[rnd(-95,-50),rnd(-40,-18)]);burst(c[0],c[1],5,rnd(-90,90),30,rnd(200,330),1.1)}if(e>.6&&per(t,dt,12)){const c=TBw(s,[rnd(-40,30),-60]);mist(c[0],c[1],.7)}wet=Math.max(.72,wet-dt*.3)});
const stay=(d,txt)=>J(d,(u,t,s)=>{msg=txt;body(s,UP)});

const edge=()=>{const d=me.x<Pd.x?1:-1,a=x=>x>26&&x<ww-26,x1=Pd.x-d*(Pd.w*25+10);return a(x1)?[x1,d]:[Pd.x+d*(Pd.w*25+10),-d]};
const come=()=>{const[x1,d]=edge();return[...goSide(inW(x1),d,'走到水坑边上'),()=>Pd.st==1&&Pd.g<.9?({dur:1e9,step(){msg='在水边等着';const s=stand();s.sx=face;s.p=[me.x,GY];body(s,UP);if(Pd.st!=1||Pd.g>.9)this.dur=0;return s}}):null,()=>{if(!Pd.st||Pd.sc!==me.sc)seq=[];return null}]};
const sp=(i,w)=>()=>{const j=sip(i,w);j.sip=1;return j};
return{pz:{SQ,LO,DIVE,BACK},get wet(){return wet},set wet(v){wet=v},shakeOff:()=>{SC=me.sc;return shakeOff()},soak(v){wet=v;dry=0},spray(s){SC=me.sc;const p=HDw(s,rnd(-10,24),rnd(-18,8));burst(p[0],p[1],3,rnd(-90,90),30,rnd(120,220),.9)},wash:()=>job&&job.wsh,
plan(){SC=me.sc;nR=Math.random()<.5?2:3;rd=0;C.bathAt=clk;wT=rnd(60,120);log('乌鸦去洗澡');cnt('洗澡');const w=()=>{const j=wash();j.wsh=1;return j};
 return[...come(),()=>look2(1.9,'左右看看，有没有危险'),sp(0),sp(1),()=>{Pd.busy=1;dry=0;return wade(Pd.x+4*face,'一步一步蹚进水里')},()=>look2(1.7,'站在水里，再左右看看'),sp(0,1),sp(1,1),squat,...Array.from({length:nR},(_,i)=>i?[pause,w]:[w]).flat(),rise,hopOut,shakeOff,()=>{Pd.busy=0;dry=1;C.big=clk;C.fromBath=clk;const d=me.x>ww/2?-1:1;return Math.random()<.5?(face===d?null:flip(d)):null},
  ()=>{const fl=Math.random()<.5,d=face,r=d>0?ww-me.x:me.x;if(fl&&r>200)return wrapF(fly(inW(me.x+d*rnd(180,Math.max(190,r-60))),GY),'飞走了，一路滴水');const e=r>150?d:-d;if(e!==face){seq.unshift(()=>flutterTo(inW(me.x+e*110),GY,'小飞一段'));return flip(e)}return flutterTo(inW(me.x+e*110),GY,'小飞一段')},()=>{wm='接着走路，边走边滴水';return walk(inW(me.x+face*60))}]},
drink(){SC=me.sc;log('乌鸦来喝水');return[...come(),()=>look2(1.9,'左右看看，有没有危险'),sp(0),sp(1),sp(0)]},
// 被点了：停一下看你，甩你一身水
splash:()=>J(1.7,(u,t,s,dt)=>{msg='停下来看你一眼，甩你一身水';SQ(1,lerp(LO,{P:2,x:40,y:-103,R:0},ease(t/.3)*ease((1.7-t)/.3)),s);const e=ease((t-.6)/.15)*ease((1.35-t)/.2);s.ps=46*ease(t/.25)*ease((1.7-t)/.25);s.ro=30*e*sin(t*74);s.pf=.75+.4*e;s.F=mix(1,.3,e);s.w=.19-.19*cos(t*16*PI);s.wd=.09;s.m=.9;s.an=50;V.ab=80;V.af=110;if(e>.4&&per(t,dt,40)){const p=TBw(s,[rnd(-30,40),rnd(-70,-30)]);burst(p[0],p[1],7,rnd(-60,60),30,rnd(260,430),1.5)}},()=>setWing(1)),
step(d,s){const f=F;use(SC);waterStep(d);use(f);if(dry)wet=Math.max(0,wet-d/wT);if(s&&wet>.35&&!Nt.Pd.busy&&!me.wl&&s.p&&GY-s.p[1]>-3&&Math.random()<d*14*wet){SC=me.sc;drip(s)}},
draw(){if(!WD.length&&!MS.length&&!SH.length&&!spots.length)return'';const f=F;use(SC);const[a,b]=waterDraw(),o=g2(OX,OY,b+a);use(f);return o},reset(){WD=[];MS=[];SH=[];spots=[];wet=0}}})();
const Preen=(()=>{const Q={puff:70,hz:13,str:3,sd:1,flake:100,puf:100,sc:9,neck:64},pick=a=>a[Math.random()*a.length|0];let SC=0;
let FK=[],TB2=[];const tube=(x,y,L)=>TB2.push({x,y,L,a:rnd(150,210),w:rnd(-260,260),vx:rnd(-16,16),vy:-14,l:0,t:0});
const flake=(x,y,N)=>{let c=N*Q.flake/100;c=Math.floor(c)+(Math.random()<c%1);for(let i=0;i<c;i++)if(FK.length<90)FK.push({x:x+rnd(-1.5,1.5),y:y+rnd(-1.5,1.5),vx:rnd(-26,26),vy:rnd(-34,6),r:rnd(.8,1.9),a:rnd(0,360),w:rnd(-300,300),p:rnd(0,6),t:0,l:0})};
function flakeStep(d){for(const f of FK){f.t+=d;if(f.l){f.l+=d/5;continue}f.vy+=(24-f.vy)*2.2*d;f.vx*=1-1.8*d;f.x+=(f.vx+11*sin(f.t*3.1+f.p))*d;f.y+=f.vy*d;f.a+=f.w*d*(.4+.6*Math.abs(cos(f.t*3.1+f.p)));if(f.y>=GY-.6){f.y=GY-.6;f.l=.001}}FK=FK.filter(f=>f.l<1);for(const f of TB2){if(f.l){f.l+=d/7;continue}f.vy+=(90-f.vy)*2*d;f.x+=f.vx*d;f.y+=f.vy*d;f.a+=f.w*d;if(f.y>=GY-1){f.y=GY-1;f.a=0;f.l=.001}}TB2=TB2.filter(f=>f.l<1)}
const flakes=()=>TB2.map(f=>`<g transform="translate(${n(f.x)} ${n(f.y)}) rotate(${n(f.a)})" opacity="${(f.l>.6?(1-f.l)/.4:1).toFixed(2)}"><rect x="${n(-f.L/2)}" y="-.95" width="${n(f.L)}" height="1.9" rx=".7" fill="#E9ECF2" fill-opacity=".8" stroke="#A3ABBD" stroke-width=".3"/></g>`).join('')+FK.map(f=>`<path d="M-1 0Q-.4 -.62 .5 -.42L1 .1Q.2 .6 -.6 .4Z" transform="translate(${n(f.x)} ${n(f.y)}) rotate(${n(f.l?0:f.a)}) scale(${n(f.r)} ${(f.r*(f.l?.5:.95)).toFixed(2)})" fill="#F4F3EE" stroke="#A9AFBC" stroke-width=".22" opacity="${(f.l>.6?(1-f.l)/.4:1).toFixed(2)}"/>`).join('');
// ───── 头转到背后，嘴尖够到 (x,y)：挑脖子最舒服的转角
const rb=(R,y=180)=>{const c=cos(y/DEG);return rot2([64*c,14],R/DEG)};
function back(x,y,o={}){let b=1e9,r=null;for(let R=o.lo??-78;R<=(o.hi??24);R+=2){const v=rb(R),h=[x-v[0],y-v[1]],px=o.px??26,py=o.py??-107,d=Math.hypot(h[0]-16,h[1]+84),c=(h[0]-px)**2+1.3*(h[1]-py)**2+(d>Q.neck?(d-Q.neck)**2*30:0)+(d<24?(24-d)**2*20:0)+(R+(o.R??38))**2*.35;if(c<b){b=c;r=[h[0],h[1],R]}}return r}
// 把“从现在的站姿到够背后”的过程拆开：先转头再低下去
const setH=(s,h,k,o={})=>{const t=cl(k);s.ps=180*ease(t*1.25);const m=ease(t),u=sin(PI*m);s.hc=[mix(36,h[0],m),mix(-110,h[1],m)-7*u];s.R=mix(0,h[2],ease((t-.25)/.75))};
const TO=.55,BK2=.5;// 过去、回来
// 折起的翅膀上第 i 根：根、方向（画在 fold 的坐标里）；转到身体坐标
const DW=Math.atan2(-1,.44),WF=i=>i<6?{b:[-16+i*.8,-37-i*2.6],th:DW-.07+i*.035,L:64-i*5,w:7.5}:{b:[2+(i-6)*.6,-37-(i-6)*5.4],th:DW-.17+(i-6)*.06,L:47+(i-6)*1.2-(i-6)**2*.35,w:9.5};
const wpt=(s,b,th,l,up=0,off=0)=>{const a=th-up/DEG,x=b[0]+sin(a)*l-cos(a)*off-20,y=b[1]+cos(a)*l+sin(a)*off+74,r=(s.lift||0)/DEG;return bodyP(s,[20+x*cos(r)-y*sin(r),-74+x*sin(r)+y*cos(r)])};
const bodyP=(s,p)=>{const A=s.th/DEG,x=p[0]-5,y=p[1]+36;return[5+x*cos(A)-y*sin(A),-36+x*sin(A)+y*cos(A)]};
const tpt=(s,i,l,up=0,off=0)=>{const tr=bodyP(s,[-34,-41]),u=(i-4)/4,a=(155+s.th-s.tt+s.tail+up)/DEG+u*s.ts/DEG/2;return[tr[0]-sin((155+s.th-s.tt+s.tail)/DEG)*u*7+cos(a)*l-sin(a)*off,tr[1]+cos((155+s.th-s.tt+s.tail)/DEG)*u*7+sin(a)*l+cos(a)*off]};
const nib=t=>.5-.5*cos(t*Q.hz*2*PI);
const fl=(s,k=1)=>{s.pf=Q.puff/100*k};
const spring=t=>t<0?1:Math.exp(-t*7)*cos(t*30);
// 起手：把毛蓬开
const fluff=()=>J(.7,(u,t,s)=>{msg='先把羽毛蓬松开';body(s,UP);fl(s,ease(u));s.th+=1.2*sin(t*40)*sin(PI*u);s.ts+=8*sin(PI*u)});
const glance=()=>J(rnd(1.1,1.7),(u,t,s)=>{msg='停一下，看看四周';body(s,UP);fl(s,1);const y=sin(PI*cl((u-.1)/.8)*2);s.ps=y>0?-50*y:-64*y;s.ex=.4});
// 1 胸口：羽毛不动，嘴尖埋进去原地小口啃，抬一下，换个地方
const chest=()=>{const N=Q.str+1,one=Q.sd,D=TO+N*one+BK2,pts=Array.from({length:N},(_,i)=>[47-rnd(0,3),-76+((i*7)%19)]);return J(D,(u,t,s)=>{msg='理胸口：嘴尖埋进毛里，原地小口啃';const at=(p,R)=>{const v=rot2(BK,R/DEG);return{P:-5,x:p[0]-v[0],y:p[1]-v[1],R}};let c;const tt=t-TO,i=Math.max(0,Math.min(N-1,Math.floor(tt/one))),w=cl((tt-i*one)/one),R0=99;
 if(tt<0)c=lerp(UP,at([pts[0][0]+5,pts[0][1]-5],R0),ease(t/TO));else if(tt<N*one){const a=pts[i],b=pts[Math.min(N-1,i+1)],in1=ease(w/.16)*(1-ease((w-.84)/.16)),k=ease((w-.84)/.16);c=at([mix(a[0],b[0],k)+5*(1-in1)+.7*in1*sin(t*Q.hz*3.1),mix(a[1],b[1],k)-5*(1-in1)],R0+3*in1*sin(t*7));s.k=(.03+.13*nib(t))*in1}else c=lerp(at([pts[N-1][0]+5,pts[N-1][1]-5],R0),UP,ease((tt-N*one)/BK2));body(s,c);fl(s,1.15);s.ll=.3;s.ey=.4})};
// 2 翅膀、尾巴，一根分六步：①回头够到根部 ②咬住根部啃几下 ③往外啃到脖子够不着 ④嘴留条缝把羽毛卡住 ⑤抬头，羽毛从缝里滑过去 ⑥滑到尖，弹回去
const HB=(R)=>rot2([-55,12],R/DEG);// 羽毛卡在嘴里的位置（离嘴尖一点）
function hold(x,y,o){let b=1e9,r=null;for(let R=o.lo??-70;R<=(o.hi??12);R+=2){const v=HB(R),h=[x-v[0],y-v[1]],d=Math.hypot(h[0]-16,h[1]+84),c=(h[0]-o.px)**2+(h[1]-o.py)**2+(d>Q.neck?(d-Q.neck)**2*30:0)+(d<24?(24-d)**2*20:0)+(R-o.R)**2*.3;if(c<b){b=c;r=[h[0],h[1],R]}}return r}
// 弯着的羽毛中线：根 A 朝 a0 出去，经过嘴 B（离根 l），剩下的一截顺势拖着
function fcurve(A,a0,L,B,l){const d=[cos(a0),sin(a0)],c=Math.hypot(B[0]-A[0],B[1]-A[1]),C=[A[0]+d[0]*c*.55,A[1]+d[1]*c*.55],o=[];for(let i=0;i<=9;i++){const u=i/9,v=1-u;o.push([v*v*A[0]+2*u*v*C[0]+u*u*B[0],v*v*A[1]+2*u*v*C[1]+u*u*B[1]])}
 const n0=Math.max(0,(1-l)*L);if(n0>1){let a=Math.atan2(B[1]-C[1],B[0]-C[0]),x=B[0],y=B[1],df=((a0-a+3*PI)%(2*PI))-PI;for(let i=1;i<=6;i++){a+=df*.09;x+=cos(a)*n0/6;y+=sin(a)*n0/6;o.push([x,y])}}return o}
const straight=(A,a,L,b=0)=>Array.from({length:12},(_,i)=>{const l=i/11;return[A[0]+cos(a)*L*l-sin(a)*b*l*l*L,A[1]+sin(a)*L*l+cos(a)*b*l*l*L]});
const TS=.86;// 尾巴往这边转过来，看着短一点
const tailPose=(s,e)=>{body(s,{...UP,P:mix(-2.5,3,e)});s.tail+=50*e;s.ts=mix(14,58,e);s.tl=mix(1,TS,e)};
const rootOf=(s,k,i)=>{if(k=='w'){const f=WF(i),A=wpt(s,f.b,f.th,0),Z=wpt(s,f.b,f.th,f.L);return{A,a:Math.atan2(Z[1]-A[1],Z[0]-A[0]),L:f.L,w:f.w}}const L=82*(s.tl||1),A=tpt(s,i,0),Z=tpt(s,i,L);return{A,a:Math.atan2(Z[1]-A[1],Z[0]-A[0]),L,w:12.5}};
const wingP=()=>draws([0,2,4,1,3].sort(()=>Math.random()-.5).slice(0,Math.max(1,Q.str-1)),'w'),tailP=()=>draws([5,3,6].slice(0,Math.max(1,Math.min(3,Q.str-1))),'t');
function draws(L,k){const z=Q.sd,S=[.3,.5*z,.6*z,.18,.85*z,.4],one=S.reduce((a,b)=>a+b,0),N=L.length,D=TO+N*one+BK2,nm=k=='w'?'翅膀':'尾巴',TX=['回头够到根部','咬住根部，小口啃','一点点往外啃','脖子够不着了，嘴留条缝卡住羽毛','抬头，羽毛从嘴缝里滑过去','滑到尖，松开弹回去'];
 const l0=k=='w'?.3:.2,l1=k=='w'?.48:.4,near=k=='w'?{px:24,py:-106,R:-34}:{px:12,py:-104,R:-26},far=k=='w'?{px:30,py:-124,R:-14}:{px:20,py:-128,R:-6};let last=null;
 return J(D,(u,t,s)=>{const e=Math.min(ease(t/TO),ease((D-t)/BK2)),tt=t-TO;if(k=='w'){body(s,{...UP,P:-1.5});s.lift=-6*e;s.ts+=8*e}else tailPose(s,e);fl(s,1);s.nk=1-(k=='t'?.9:.6)*e;
 const i=Math.max(0,Math.min(N-1,Math.floor(tt/one)));let r=Math.max(0,tt-i*one),st=0;while(st<5&&r>=S[st]){r-=S[st];st++}const v=cl(r/S[st]),f=rootOf(s,k,L[i]),on=(l,up=0)=>[f.A[0]+cos(f.a)*f.L*l-sin(f.a)*up,f.A[1]+sin(f.a)*f.L*l+cos(f.a)*up];
 // 滑过去时嘴的终点：在根的斜上方，刚好把羽毛拉直
 const E=k=='w'?[f.A[0]-f.L*.5,f.A[1]-f.L*.78]:[f.A[0]-f.L*.46,f.A[1]-f.L*.82];let B,l=null,o=near,h;s.ey=.5;s.ll=.2;
 const P0=on(l0),P1=on(l1);
 if(st==0){h=hold(P0[0],P0[1]-6*(1-ease(v)),near);s.k=.22*sin(PI*Math.min(1,v*1.1))}
 else if(st==1){h=hold(P0[0],P0[1],near);h[0]+=.8*sin(t*Q.hz*3);s.k=.03+.13*nib(t);l=l0}
 else if(st==2){const g=Math.floor(v*4),w=v*4-g,l2=mix(l0,l1,Math.min(1,(g+ease((w-.45)/.4))/4));B=on(l2);h=hold(B[0],B[1],near);s.k=.03+.13*nib(t);l=l2}
 else if(st==3){h=hold(P1[0],P1[1],near);s.k=mix(.12,.055,ease(v*2));l=l1}
 else if(st==4){const m=Math.pow(ease(v),.95);B=[mix(P1[0],E[0],m),mix(P1[1],E[1],m)-6*sin(PI*m)];l=Math.max(mix(l1,1,Math.pow(v,1.15)),Math.hypot(B[0]-f.A[0],B[1]-f.A[1])/f.L*1.015);const a=hold(P1[0],P1[1],near),b=hold(E[0],E[1],far),R=mix(a[2],b[2],m),hv=HB(R);h=[B[0]-hv[0],B[1]-hv[1],R];s.k=.055+.012*sin(t*60)}
 else{const b=hold(E[0],E[1],far),n1=rootOf(s,k,L[Math.min(N-1,i+1)]),c=i<N-1?hold(n1.A[0]+cos(n1.a)*n1.L*l0,n1.A[1]+sin(n1.a)*n1.L*l0-6,near):b,m=ease((v-.35)/.65);h=b.map((x,q0)=>mix(x,c[q0],m));h[1]-=3*sin(PI*cl(v*2.5));s.k=.1*(1-v)}
 msg=tt<0?'回头':t>D-BK2?'转回来':`理${nm} ${'①②③④⑤⑥'[st]} ${TX[st]}`;
 setH(s,h,e);
 if(tt>0&&t<D-BK2){if(st<5&&l!=null){const v0=HB(s.R),bk=[s.hc[0]+v0[0],s.hc[1]+v0[1]];s.fc={k,w:f.w,pts:st==4?fcurve(f.A,f.a,f.L,B,Math.min(1,l)):straight(f.A,f.a,f.L)};last=null}else if(st==5){const g=Math.exp(-r*6.5)*cos(r*27),a=f.a+(k=='w'?.42:.62)*g;s.fc={k,w:f.w,pts:straight(f.A,a,f.L,.1*g)};if(k=='t')s.tail+=5*g}}})}
// 5 挠头
const scratch=()=>{const D=.45+1.9+.45;return J(D,(u,t,s)=>{msg='单脚站着，用爪子挠头';const e=Math.min(ease(t/.45),ease((D-t)/.45)),a=ease((t-.4)/.1)*ease((D-.4-t)/.1),c=sin(t*Q.sc*2*PI);body(s,lerp(UP,{P:2,x:47,y:-86,R:22},e));fl(s,.9);s.ro=-14*e;s.ps=22*e;s.hc[0]+=.9*c*a;s.hc[1]-=1.1*c*a;s.ll=.85*e;s.tail+=4*e;s.gl=H-3*e;
 const hd=s.hc,ft=[hd[0]-19+3.5*c*a,hd[1]+13+6*c*a],p=t/.45;s.feet=[[BX[0]+2*e,s.gl,0],[mix(BX[1],ft[0],e)+10*sin(PI*e),mix(s.gl,ft[1]+2,e),mix(0,-62+12*c*a,e)]];s.toe=[[0,0],[.25*e,.35*e]];s.leg2=e>.03;s.legk=ease(e*3)})};
// 羽管。第一次：夹住中间往外一拉，远处半截壳像套子一样顺着滑出去，滑过的地方跟着蓬开；后两次：根部一点点咬松，掉一块蓬开一块
const pinRoot=(s,k)=>{const G=PIN.geo[k];if(k=='w'){const A=wpt(s,G.b,G.th,0),Z=wpt(s,G.b,G.th,G.L);return{A,a:Math.atan2(Z[1]-A[1],Z[0]-A[0]),L:G.L}}const L=G.L*(s.tl||1),A=tpt(s,G.i,0),Z=tpt(s,G.i,L);return{A,a:Math.atan2(Z[1]-A[1],Z[0]-A[0]),L}};
function pinStep(d){for(const k of['w','t']){const P=PIN[k],e=P.p>=1?0:PIN.e(P.hold??P.p),o=P.ed;P.ed=e>P.ed?e:P.ed+(e-P.ed)*(1-Math.exp(-d*16));P.pv+=(o-P.ed)*26*Q.puf/100;P.pv+=(-P.pop*520-P.pv*13)*d;P.pop=Math.max(-.25,Math.min(.55,P.pop+P.pv*d))}}
function pinA(k){const P=PIN[k];if(P.p>=1)Object.assign(P,{p:0,lo:0,wb:0,ed:1,pop:0,pv:0});const q0=P.p,first=q0<.45,ST=first?[.35,.55,1,.55]:[.35,2.9,.6],one=ST.reduce((a,b)=>a+b,0),D=TO+one+BK2,near=k=='w'?{px:24,py:-106,R:-34}:{px:12,py:-104,R:-26},far=k=='w'?{px:30,py:-124,R:-14}:{px:20,py:-128,R:-6},q1=first?.5:q0<.7?.78:1,NB=9,e0=.46;let c0=-1,drp=0;
 return J(D,(u,t,s)=>{const e=Math.min(ease(t/TO),ease((D-t)/BK2)),tt=t-TO;if(k=='w'){body(s,{...UP,P:-1});s.lift=-3*e}else tailPose(s,e);fl(s,1);s.nk=1-(k=='t'?.9:.6)*e;let r=Math.max(0,tt),st=0;while(st<ST.length-1&&r>=ST[st]){r-=ST[st];st++}const v=cl(r/ST[st]),f=pinRoot(s,k),on=l=>[f.A[0]+cos(f.a)*f.L*l,f.A[1]+sin(f.a)*f.L*l];let B;s.ey=.6;s.ll=.2;
 if(first){const P1=on(e0),E=k=='w'?[f.A[0]-f.L*.74,f.A[1]-f.L*.52]:[f.A[0]-f.L*.46,f.A[1]-f.L*.82];msg=tt<0?'发现一根羽管：整根细得像筷子':['① 够到羽管中间','② 夹住，轻轻晃两下','③ 往外一拉，远处那截壳滑出去，羽毛跟着蓬开','④ 甩掉空壳'][st];let h;
  if(st<2){B=P1;h=hold(B[0],B[1],near);if(st==1)h[0]+=1.4*sin(v*PI*5);P.wb=st==1?1.8*sin(v*PI*5):0;P.p=0;P.slv=null}
  else if(st==2){const m=Math.pow(ease(v),1.05),l=Math.max(mix(e0,1.02,Math.pow(v,1.2)),0);B=[mix(P1[0],E[0],m),mix(P1[1],E[1],m)-6*sin(PI*m)];const lc=Math.max(Math.min(1,l),Math.hypot(B[0]-f.A[0],B[1]-f.A[1])/f.L*1.015),a=hold(P1[0],P1[1],near),b=hold(E[0],E[1],far),R=mix(a[2],b[2],m),hv=HB(R);h=[B[0]-hv[0],B[1]-hv[1],R];P.hold=.5;P.ed=Math.min(P.ed,e0);P.slv=l;P.p=.5*v;P.wb=0;s.grab=l;
   // 羽毛按嘴的真实位置弯
   s.k0=[lc]}
  else{const b=hold(E[0],E[1],far);h=b;h[1]-=4*ease(v*3);P.slv=null;P.hold=null;P.p=.5;B=E}
  s.k=st==0?.2*sin(PI*v):st==3&&v>.5?.22*sin(PI*cl((v-.5)/.4)):.05;setH(s,h,e);const v0=HB(s.R),bk=[s.hc[0]+v0[0],s.hc[1]+v0[1]];
  if(st==2&&tt>0){const C=fcurve(f.A,f.a,f.L,bk,Math.min(1,s.k0[0]));s.pfc={k,pts:C};const m=C.length;P.ta=Math.atan2(C[m-1][1]-C[m-2][1],C[m-1][0]-C[m-2][0])}
  if(st==3&&t<D-BK2+.05){const g=Math.exp(-r*6.5)*cos(r*27);s.pfc={k,pts:straight(f.A,f.a+(k=='w'?.42:.62)*g,f.L,.1*g)};if(k=='t')s.tail+=4*g;const SLL=PIN.SL*f.L;if(!drp){const a=(P.ta??PI)+.35*ease(v*3)*(k=='t'?-1:-1)+.5*sin(v*38)*ease(v*4);s.tube={x:bk[0]+cos(a)*SLL*.44,y:bk[1]+sin(a)*SLL*.44,a,L:SLL}}if(!drp&&v>.55){drp=1;s.tube=null;const w=L2W(s,bk);tube(w[0],w[1],SLL*S);flake(w[0],w[1],4)}}
 }else{const lo0=k=='w'?.1:.2,ed=P.ed,x=Math.max(lo0,ed-.05-.07*(.5+.5*sin((st==1?v:0)*PI*5))),A=on(x),n1=st==1?Math.floor(v*NB):-1,w=v*NB-n1;P.hold=null;P.slv=null;
  msg=tt<0?'发现没掐完的羽管':['① 够到根部那截壳','② 一口一口咬松，掉一块，蓬开一块','③ '][st];if(st==2)msg=q1>=1?'③ 最后一圈脱落，整根都蓬开了':'③ 又掉了一块，剩下的下次再咬';
  let h=hold(A[0],A[1],near);if(st==1){h[0]+=1.2*sin(w*PI*2);h[1]-=sin(PI*w)}s.k=st==0?.2*sin(PI*v):st==1?.03+.15*Math.max(0,sin(w*PI*2)):.12*(1-v);setH(s,h,e);
  if(st==1){P.lo=Math.min(1,((n1%3)+ease(w*2))/3);P.wb=2.4*P.lo*sin(t*34)*(w<.5?1:.2);const gone=Math.floor(n1/3)+(n1%3==2&&w>.6?1:0);P.p=mix(q0,q1,gone*.27);if(n1!==c0&&w>.6){c0=n1;const z=L2W(s,A);flake(z[0],z[1],n1%3==2?6:1.5)}}
  else if(st==2){P.lo=1-ease(v*4);P.wb=0;P.p=v>.12?(q1>=1?.985:q1):P.p;if(!drp&&v>.12){drp=1;const z=L2W(s,A);flake(z[0],z[1],5);tube(z[0],z[1],3)}}}
 },()=>{P.p=q1;P.lo=0;P.wb=0;P.hold=null;P.slv=null})}
// 收尾猛抖
const rouse=()=>J(1.05,(u,t,s,dt)=>{msg='猛抖一下，把毛理顺';const e=ease(u*6)*ease((1-u)*4),g=c=>ease((u-c)*7)*ease((c+.55-u)*7);body(s,{P:mix(-2.5,5,e),x:mix(36,40,e),y:mix(-110,-104,e),R:mix(0,8,e)});s.gl=H-6*e;s.feet=BX.map((b,i)=>[b+(i?4:-4)*e,s.gl,0]);s.pf=mix(Q.puff/100,1.35,e)*ease((1-u)*5);s.ro=32*g(0)*sin(t*74);s.th+=3.2*g(.12)*sin(t*70);s.tail+=12*g(.3)*sin(t*66);s.ts=mix(14,56,e);s.ll=e;s.lift=8*g(.12)*Math.abs(sin(t*35))});

const ACT={chest,wing:wingP,tail:tailP,scratch,pw:()=>pinA('w'),pt:()=>pinA('t')},rdy=k=>PIN[k].p<1&&(PIN[k].gl??1)>=1;
return{rdy,fluff,plan(){SC=me.sc;FK=[];TB2=[];log(rdy('w')||rdy('t')?'乌鸦理毛，掐羽管':'乌鸦理毛');cnt('理毛');const L=['chest','wing','tail','scratch'].sort(()=>Math.random()-.5).slice(0,3);if(rdy('w'))L.splice(L.indexOf('wing')+1||1,0,'pw');if(rdy('t'))L.push('pt');const o=[fluff];L.forEach((a,i)=>{if(i)o.push(glance);o.push(()=>{const j=ACT[a]();if(a[0]=='p')j.beak=1;return j})});o.push(rouse,()=>{C.big=clk;C.preen=clk;return null});return o},
fix(){for(const k of['w','t']){const p=PIN[k];p.slv=p.hold=null;p.lo=p.wb=0;if(p.p<1){p.p=p.p>=.78?.78:p.p>=.5?.5:0;p.ed=PIN.e(p.p)}}},
step(d){const f=F;use(SC);flakeStep(d);pinStep(d);use(f)},draw(){if(!FK.length&&!TB2.length)return'';const s=scr[SC];return s?g2(s.x0,s.y0,flakes()):''}}})();
let HC=null;const GEO=s=>{HC=HC||make(document.createElementNS('http://www.w3.org/2000/svg','g'));draw(HC,s)};
const Fe=(()=>{const wrapF=(j,txt,on)=>{const st=j.step;j.step=(t,d)=>{const s=st.call(j,t,d);msg=txt;on&&on(t/j.dur,s,t);return s};return j};const Q={fA:46,fB:110,ang:16,sp:1.5,cone:20,up:85,arc:15,slip:8,lie:40,neck:64,joy:100,Tm:15,sT:30},GAP=2400,GROW=3000,FS={w:{st:0,t:0},t:{st:0,t:0}};
let FE=[],HF=null,uid=0;const DEGR=PI/180,CG=.36;
const LEN=k=>(k=='w'?84:78)*S,WID=k=>(k=='w'?12.5:15)*S,ARC=k=>Q.arc*(k=='w'?1:.45)*DEGR/8;
const angD=(a,b)=>{let d=(a-b)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;return d};
const curve=(x,y,a,L,b,k0=.5)=>Array.from({length:35},(_,i)=>{const t=i/34-k0,s=t*L,o=b*L*(4*(t+k0-.5)**2-4*(k0-.5)**2);return[x+cos(a)*s-sin(a)*o,y+sin(a)*s+cos(a)*o]});
// wash 往下的风，vx 带走的速度；a 根→尖的方向
function shed(k,root,a,vx,wash){const L=LEN(k),f={sc:F,id:++uid,k,x:root[0]+cos(a)*L*CG,y:root[1]+sin(a)*L*CG,a,a0:a,t:0,h:0,vx,wash,ph:rnd(-.5,.5),s:Math.random()<.5?1:-1,dir:cos(a)>=0?1:-1,om:2*PI/rnd(1.25,1.5),H:(k=='w'?Q.up:Q.up*.68)*rnd(.85,1.15),up:0,sp:0,psi:rnd(-.4,.4),st:0,l:0,b:0,r:1,xs:0};f.x0=f.x;FE.push(f);return f}
function featherStep(d){for(const f of FE){use(f.sc);f.t+=d;const L=LEN(f.k),fl=f.dir>0?0:PI,b0=ARC(f.k);
 if(f.st==9){const k=1-Math.exp(-d*22),x0=f.hx,y0=f.hy;f.hx+=(f.mx-f.hx)*k;f.hy+=(Math.min(f.my,GY-4)-f.hy)*k;const vx=(f.hx-x0)/d,vy=(f.hy-y0)/d;
  // 捏着羽根，羽片被风往后带，停下来慢慢垂下去
  const w=[-vx*.0022,1-Math.max(-.7,Math.min(1.6,vy*.0016))],ta=Math.atan2(w[1],w[0])+.09*sin(f.t*2.1);f.av+=(angD(ta,f.a)*52-f.av*6.2)*d;f.a+=f.av*d;f.b+=(Math.max(-.2,Math.min(.2,-f.av*.022))-f.dir*b0*.6-f.b)*Math.min(1,d*9);f.r+=((f.r>=0?1:-1)*(.8+.15*sin(f.t*1.7))-f.r)*Math.min(1,d*6);f.x=f.hx+cos(f.a)*L*CG;f.y=f.hy+sin(f.a)*L*CG;f.vh=vx;continue}
 if(f.st==5){f.l+=d/RM.fe;if(FE.length>16&&f===FE.find(q=>q.st==5))f.l=Math.max(f.l,.75);continue}
 if(f.st==0){f.wash*=Math.exp(-d/.22);f.vx*=Math.exp(-d/.14);f.x0+=f.vx*d;
  // 先荡：绕弧心来回摆，中间快两头慢；落够高度，羽根沉下去竖起来，边转边落
  const g=ease((f.h/f.H-.55)/.6),on=cl(f.t*2.2)*(1-g);f.ph+=f.om*d;const th=Q.ang*DEGR*sin(f.ph)*on,R0=62;f.up=g;
  const vA=Q.fA*(.55+.9*cos(f.ph)**2*on+.45*(1-on)),v=mix(vA,Q.fB,g)*cl(.35+f.t*1.8)+f.wash;f.h+=v*d;const yb=(f.yb??(f.yb=f.y))+v*d;f.yb=yb;
  f.x=f.x0+R0*sin(th)*f.s;f.y=yb-R0*(1-cos(th));
  f.sp+=(g*Q.sp*2*PI-f.sp)*Math.min(1,d*3);f.psi+=f.sp*f.s*d;
  const A=fl-th*f.s-.10*f.dir*(1-g)*on,V=-PI/2+Q.cone*DEGR*sin(f.psi)*ease(f.sp/(2*PI*Q.sp)*1.2)+.12*f.dir*(1-ease(g*1.3-.3));// A 近水平、羽根略低；V 尖朝上
  const T1=A+angD(V,A)*g;f.a+=angD(T1,f.a)*Math.min(1,d*(3.5+8*cl(f.t*1.5)));
  f.r=mix(.82+.12*cos(f.ph*.7),cos(f.psi),g);f.b=-f.dir*b0*mix(1,cos(f.psi),g);
  const rt=[f.x-cos(f.a)*L*CG,f.y-sin(f.a)*L*CG],tp=[f.x+cos(f.a)*L*(1-CG),f.y+sin(f.a)*L*(1-CG)],low=Math.max(rt[1],tp[1],f.y+Math.abs(cos(f.a))*L*b0*.7);
  if(low>=GY-.9){f.y-=low-(GY-.9);f.st=Math.abs(sin(f.a))>.62?2:1;f.q=0;f.xv=(f.st==1?R0*f.om*Q.ang*DEGR*cos(f.ph)*f.s*on:rnd(-1,1)*20);f.xg=0;f.sg=Math.sign(f.xv)||1;f.aL=f.a;f.P=rt;f.fall=f.st==2?(cos(f.a)>=0?1:-1):0;f.q=0}
 }else if(f.st==1){// 平着落：贴地滑一小段就停，只微微晃一下
  f.q+=d;const D=Q.slip,go=D*(1-Math.exp(-f.q*7));f.x+=(go-f.xg)*f.sg;f.xg=go;const e=ease(f.q/.28);f.a=fl+angD(f.aL,fl)*(1-e)+.028*sin(f.q*13)*Math.exp(-f.q*7)*f.sg;f.r=mix(f.r,.36*(f.r>=0?1:-1),Math.min(1,d*7));f.b=-f.dir*b0*mix(1,.55,e);{const ty=GY-1-Math.abs(sin(f.a))*L*.3;f.y+=(ty-f.y)*Math.min(1,d*13)}if(f.q>1){f.st=5;f.a=fl;f.y=GY-1}
 }else if(f.st==2){// 竖着落：羽根点地，软软倒下
  f.q+=d;const k=cl((f.q-.05)/.62),e=k*k*(1.75-.75*k),end=f.fall>0?0:-PI,a=f.aL+(end-(f.aL>0?f.aL-2*PI:f.aL))*e;f.a=a;f.dir=f.fall;const go=Q.slip*.6*ease((f.q-.45)/.35);const px=f.P[0]-go*f.fall*.5;f.x=px+cos(a)*L*CG;f.y=GY-1+sin(a)*L*CG;f.b=-f.fall*b0*.55*e-f.fall*.05*sin(PI*k);f.r=mix(f.r,.36*(f.r>=0?1:-1),Math.min(1,d*6));if(f.q>1){f.st=5;f.a=end;f.y=GY-1}
 }else if(f.st==3){// 从身上滑脱：尖已经在地上，羽根落下来躺平
  f.q+=d;const k=cl(f.q/.3),e=k*k,a=f.aL+angD(fl,f.aL)*e;f.a=a;const T0=[f.P[0]+f.vx*.12*(1-Math.exp(-f.q*8)),GY-1];f.x=T0[0]-cos(a)*L*(1-CG);f.y=T0[1]-sin(a)*L*(1-CG);f.b=-f.dir*b0*mix(1.5,.55,e);f.r=mix(f.r,.36,Math.min(1,d*8));if(f.q>.7){f.st=5;f.a=fl;f.y=GY-1}}
 if(f.st==4){f.st=5}}
 FE=FE.filter(f=>f.l<1)}
function feathers(){return FE.map(f=>`<g transform="translate(${scr[f.sc].x0} ${scr[f.sc].y0})" opacity="${(f.l>.75?(1-f.l)/.25:1).toFixed(2)}">${plume(curve(f.x,f.y-(f.st==5?.4+Wt.float(f.sc,f.x):0),f.a+(f.rk||0)*.05*sin(f.t*22)+(f.st==5?.03*sin(T/900+f.x)*Math.min(1,Wt.float(f.sc,f.x)):0),LEN(f.k),f.b*(1-.75*(f.wt||0)),CG),WID(f.k)*(1-.25*(f.wt||0)),Math.sign(f.r||1)*Math.max(.22*(1-.5*(f.wt||0)),Math.abs(f.r)*(1-.6*(f.wt||0))),f.k)}</g>`).join('')}
// ───── 松了还挂在身上的羽毛：大松拖地，小松只露出一截
let LS=null;const bodyP=(s,p)=>{const A=s.th/DEG,x=p[0]-5,y=p[1]+36;return[5+x*cos(A)-y*sin(A),-36+x*sin(A)+y*cos(A)]};
function looseStep(s,d){const l=LS;if(!l)return;l.sl=Math.min(l.big?1:.42,l.sl+d/(l.fast||Q.sT));if(!l.big||l.sl>=1)l.t+=d;const L=LEN(l.k)/S;let r0,a0;
 if(l.k=='w'){const u=[sin(PIN.geo.w.th),cos(PIN.geo.w.th)],b=[11,-58],p=bodyP(s,[b[0]+u[0]*30*l.sl,b[1]+u[1]*30*l.sl]),z=bodyP(s,[b[0]+u[0]*60,b[1]+u[1]*60]);r0=p;a0=Math.atan2(z[1]-p[1],z[0]-p[0])}
 else{const tr=bodyP(s,[-34,-41]),ta=(155+s.th-s.tt+s.tail)/DEG,u=(slot.t-4)/4,a=ta+u*s.ts/DEG/2;r0=[tr[0]-sin(ta)*u*7+cos(a)*26*l.sl,tr[1]+cos(ta)*u*7+sin(a)*26*l.sl];a0=a}
 let be=PI-(a0<0?a0+2*PI:a0);const mx=Math.asin(Math.max(-.2,Math.min(.97,(s.gl-1.2-r0[1])/L))),want=l.big?mix(be+.02,mx,ease((l.sl-.35)/.65)):be+.05*l.sl;l.be=l.be==null?be:l.be+(want-l.be)*Math.min(1,d*7);l.wv=(l.wv||0)+(-(l.jx||0)*160-(l.wv||0)*10)*d+(l.kick||0);l.kick=0;l.jx=(l.jx||0)+l.wv*d;let B=l.be+l.jx+(l.big?.02*sin(T/33)*cl((s.mv||0)):0);if(l.big)B=Math.min(B,mx);l.drag=l.big&&B>mx-.03;
 const a=PI-B;l.root=r0;l.a=a;s.lo={k:l.k,C:curve(r0[0],r0[1],a,L,ARC(l.k)*(l.drag?1.5:1),0),w:WID(l.k)/S,r:l.k=='w'?.72:.9}}
function release(s,how){const l=LS;if(!l||!l.root)return null;const r=L2W(s,l.root),c=[cos(l.a),sin(l.a)],t=L2W(s,[l.root[0]+c[0]*50,l.root[1]+c[1]*50]),a=Math.atan2(t[1]-r[1],t[0]-r[0]);LS=null;const f=shed(l.k,r,a,how=='slip'?face*36:how=='fly'?face*70:face*10,how=='fly'?55:how=='mid'?25:18);
 if(how=='slip'){f.st=3;f.q=0;f.aL=a;f.r=.8;f.P=[r[0]+cos(a)*LEN(l.k),GY-1]}if(how=='shake')f.ph=0;CUR=f;return f}
function loosen(k,big,fast){slot.k=k;if(k=='w'){slot.w=(slot.w+1)%10;DROP.w=[slot.w];DROP.gw=1}else{slot.t=[3,5,2,6][(slot.tn=(slot.tn??-1)+1)%4];DROP.t=[slot.t];DROP.gt=1}LS={k,big,t:0,T:rnd(3,Q.Tm),sl:0,be:null,fast}}
// 叼在嘴里：角度有惯性，头一甩羽毛就跟着扇
function holdStep(s,d){if(!HF)return;const h=HF,R=(s.R||0),y=(s.ps||0)*DEGR,c=cos(y),tgt=(R*.55+(h.o>0?-44:224))*DEGR,hx=s.hc[0]+rot2([54*c,11],R/DEG)[0],hy=s.hc[1]+rot2([54*c,11],R/DEG)[1];h.t+=d;
 const ax=h.px==null?0:(hx-h.px)/Math.max(.004,d),ay=h.py==null?0:(hy-h.py)/Math.max(.004,d);h.px=hx;h.py=hy;const dv=[(ax-(h.vx||0)),(ay-(h.vy||0))];h.vx=ax;h.vy=ay;
 const nx=-sin(h.a),ny=cos(h.a);h.av+=-(dv[0]*nx+dv[1]*ny)*.006;h.av+=(angD(tgt,h.a)*150-h.av*11)*d;h.av=Math.max(-14,Math.min(14,h.av));h.a+=h.av*d;h.b+=((-h.av*.018)-h.b)*Math.min(1,d*18);h.roll+=(.88-h.roll)*Math.min(1,d*8);
 h.x=hx;h.y=hy;const g=h.g;s.hfp={C:curve(hx,hy,h.a,LEN(h.k)/S,Math.max(-.16,Math.min(.16,h.b))*1,g),w:WID(h.k)/S,r:h.roll*(1-.45*Math.abs(sin(y)))-.2*Math.min(1,Math.abs(h.av)/9),k:h.k}}
const stay=(d,m,o={})=>J(d,(u,t,s)=>{msg=m;body(s,UP);if(o.y)s.ps=o.y*sin(PI*cl((u-.15)/.7));if(o.bl)s.bl=u>.5&&u<.62?1:0});
let CUR=null,slot={w:-1,t:3},cyc=0;const NAME=k=>k=='w'?'飞羽':'尾羽';
// 溜达：能随时慢慢停下，走到边上自己掉头
const strl=(txt,until)=>{let x=me.x,v=0,ph=0,stop=0,rel=0;const j={dur:1e9,step(t,d){const s=stand();s.sx=face;const edge=face>0?ww-64-x:x-64;if(edge<14||until&&until(t))stop=1;v+=((stop?0:90)-v)*Math.min(1,d*(stop?7:4));if(stop&&v<3)v=0;x+=face*S*v*d;ph+=v*d/(44/.6);const m=cl(v/90);me.x=x;body(s,UP);s.p=[x,GY];s.gl=H+2.2*m*cos(ph*4*PI+.6);s.th+=1.6*m*sin(ph*2*PI);s.tail+=2.5*m*sin(ph*4*PI);s.ey=.6;s.mv=m;s.feet=[0,1].map(i=>{const f=wfoot(ph+i*.5);return[mix(BX[i],f[0]+(i?8:-1),m),s.gl+f[1]*m,f[2]*m]});msg=typeof txt=='function'?txt():txt;if(stop&&v==0){j.dur=0;if(!until||!until(t+.01))if(edge<14)seq.unshift(()=>flip(-face),()=>strl(txt,until))}return s}};return j};
// 走着掉：松了 → 拖着走 → 掉 → 又走两步 → 停
const dragWalk=()=>{let rel=null,t1=0;return strl(()=>LS?(LS.sl<1?`一根${NAME(slot.k)}松了，边走边慢慢滑出来 ${Math.round(LS.sl*100)}%`:`拖着走，再过 ${Math.max(0,LS.T-LS.t).toFixed(0)} 秒掉`):'滑出来掉在地上，它又走了一两步',t=>{if(LS)return false;t1=t1||t;return t-t1>.75})};
const notice=()=>J(1.15,(u,t,s)=>{msg='咦？回头看';const e=ease(t/.38)*ease((1.15-t)/.3);body(s,{...UP,x:mix(36,24,e),y:-110-2*e});s.ps=170*ease(t/.42)*(1-ease((t-.85)/.3));s.R=8*e;s.ex=.6;s.ey=.5*e;s.ro=8*e});
const flipTo=d=>d!==face?flip(d):null;
// 站的位置：让嘴尖正好够到羽毛靠根的那一段
const gx=()=>{const f=CUR,cx=f.x+cos(f.a)*LEN(f.k)*(.5-CG),side=me.x<cx?1:-1,o=cos(f.a)*side>0?1:-1,g=o>0?.2:.8;return{f,side,o,g,x:cx+cos(f.a)*LEN(f.k)*((o>0?.2:.8)-.5)}};
const goF=()=>{if(!CUR||CUR.st!=5)return null;const a=gx(),x=a.x-a.side*(61-6.5)*S;const d=x>=me.x?1:-1;if(Math.abs(x-me.x)<3)return null;if(d!==face){seq.unshift(goF);return flip(d)}wm='走过去看看';return walk(x)};
const faceF=()=>CUR?flipTo(CUR.x>me.x?1:-1):null;
const tilt=()=>J(1.7,(u,t,s)=>{msg='歪着头打量';const e=ease(u*6)*ease((1-u)*6),y=u<.5?ease(u*7):1-2*ease((u-.5)*7);body(s,lerp(UP,{P:9,x:46,y:-94,R:20},e));s.ro=30*y*e;s.ps=(24+10*y)*e;s.ex=.6;s.ey=.7*e;if(u>.44&&u<.5)s.bl=1});
const poke=()=>{let h=0;return J(.75,(u,t,s)=>{msg='先啄一下试试';const A=reach(61,H-3,0,70),B={P:9,x:46,y:-94,R:20},v=t<.18?ease(t/.18):t<.26?1:1-ease((t-.26)/.4);body(s,lerp(lerp(UP,B,ease(t*5)*ease((.75-t)*4)),A,v));s.ey=.8;if(!h&&t>.18&&CUR){h=1;CUR.rk=2.2;CUR.x+=face*1.6;CUR.t=0}})};
const pickUp=()=>{let g=0;return J(1.05,(u,t,s)=>{msg='叼起来';const A=reach(61,H-3,0,66),up={P:-5,x:35,y:-111,R:-8};if(t<.34)body(s,lerp(UP,A,ease(t/.34)));else if(t<.5)body(s,A);else body(s,lerp(A,up,ease((t-.5)/.45)));s.k=t<.42?.2*sin(PI*cl(t/.42)):.05;s.ey=.7;if(!g&&t>.42&&CUR){g=1;const a=gx(),f=CUR;FE=FE.filter(q0=>q0!==f);HF={k:f.k,o:a.o,g:a.g>.5?.8:.2,a:a.o>0?0:PI,av:0,b:0,roll:.34,t:0};CUR=null;HF.a=face>0?f.a:PI-f.a;HF.a=Math.atan2(sin(HF.a),cos(HF.a))}})};
const letGo=()=>{let g=0;return J(.95,(u,t,s)=>{msg='张嘴，丢掉';const k=ease(t/.25)*ease((.95-t)/.3);body(s,lerp(UP,{P:3,x:42,y:-103,R:12},k));s.k=t>.2?.3*sin(PI*cl((t-.2)/.4)):.05;s.ey=.8;if(!g&&t>.27&&HF){g=1;const h=HF,p=[h.x,h.y],c=[p[0]+cos(h.a)*LEN(h.k)/S*(.5-h.g),p[1]+sin(h.a)*LEN(h.k)/S*(.5-h.g)],w=L2W(s,c),a=s.sx>0?h.a:PI-h.a,f=shed(h.k,[w[0]-cos(a)*LEN(h.k)*.5,w[1]-sin(a)*LEN(h.k)*.5],a,face*12,6);f.ph=0;HF=null}})};
const glance2=()=>J(1.2,(u,t,s)=>{msg='看了一眼，没兴趣了';const e=ease(u*4)*ease((1-u)*4);body(s,lerp(UP,{P:4,x:43,y:-101,R:18},e));s.ro=-14*e;s.ey=.7*e});
const waitDown=()=>({dur:1e9,step(t,d){const s=stand(),f=CUR;s.sx=face;s.p=[me.x,me.y];body(s,UP);msg='等它落稳';if(!f||f.st==5)this.dur=0;return s}});
const two=()=>{wm='叼着走两步';const room=face>0?ww-46-me.x:me.x-46;if(room<34){seq.unshift(two);return flip(-face)}return walk(me.x+face*Math.min(38,room))};
const PLAY=()=>[notice,faceF,waitDown,goF,faceF,tilt,poke,pickUp,two,letGo,glance2];
// 起飞甩脱 / 飞到一半掉：不回头，照常飞、照常落
const flyOff=k=>()=>{let dn=0;const right=me.x<ww/2,x1=right?ww-80:80;face=right?1:-1;return wrapF(fly(x1,GY,'stand'),'',(u,s,t)=>{msg=dn?'羽毛自己落，它照常飞，不回头':LS?'小松的那根露着一小截，起飞':'起飞';if(!dn&&s.off&&LS&&u>.23){dn=1;release(s,'fly')}})};
const midFly=k=>()=>{let dn=0;const right=me.x<ww/2,x1=right?ww-80:80;face=right?1:-1;loosen(k,0);LS=null;const g=k=='w'?slot.w:slot.t;if(k=='w'){DROP.w=[];DROP.gw=0;DROP.rw=g}else{DROP.t=[];DROP.gt=0;DROP.rt=g}return wrapF(fly(x1,GY,'stand'),'',(u,s,t)=>{msg=dn?`飞到一半掉了一根${NAME(k)}，它不回头`:'起飞';if(!dn&&s.off&&u>.42){dn=1;GEO(s);const G=k=='w'?DROP.geoW:DROP.geoT,a=L2W(s,G?.[0]||[-10,-60]),b=L2W(s,G?.[1]||[-70,-40]);if(k=='w'){DROP.w=[g];DROP.gw=1;DROP.rw=-1}else{DROP.t=[g];DROP.gt=1;DROP.rt=-1}CUR=shed(k,a,Math.atan2(b[1]-a[1],b[0]-a[0]),face*70,30)}})};
const rouse=()=>{let dn=0;return J(1.1,(u,t,s)=>{msg=dn?'抖掉了':'猛抖一下';const e=ease(u*6)*ease((1-u)*4),g=c=>ease((u-c)*7)*ease((c+.55-u)*7);body(s,{P:mix(-2.5,5,e),x:mix(36,40,e),y:mix(-110,-104,e),R:8*e});s.gl=H-6*e;s.feet=BX.map((b,i)=>[b+(i?4:-4)*e,s.gl,0]);s.pf=1.2*e;s.ro=32*g(0)*sin(t*74);s.th+=3.2*g(.12)*sin(t*70);s.tail+=12*g(.3)*sin(t*66);s.ts=mix(14,56,e);s.ll=e;s.lift=8*g(.12)*Math.abs(sin(t*35));if(LS){LS.kick=sin(t*70)*.5;if(!dn&&u>.42){dn=1;release(s,'shake')}}})};
const settle=()=>({dur:1e9,step(t,d){const s=stand();s.sx=face;s.p=[me.x,me.y];body(s,UP);msg='落地了，没理它';if(t>.8&&FE.every(f=>f.st==5))this.dur=0;return s}});

const mark=k=>()=>{FS[k]={st:1,t:0};C.big=clk;return null};
const show=(k,st)=>{const P=PIN[k];if(st==1){P.p=1;P.gl=1;if(k=='w'){DROP.w=[Math.max(0,slot.w)];DROP.gw=1}else{DROP.t=[slot.t];DROP.gt=1}}else{if(k=='w'){DROP.w=[];DROP.gw=0}else{DROP.t=[];DROP.gt=0;PIN.geo.t.i=slot.t}}};
const drop=cawIt=>{if(HF){const h=HF,w=L2W(snap,[h.x,h.y]),a=snap.sx>0?h.a:PI-h.a;HF=null;const f=shed(h.k,[w[0]-cos(a)*LEN(h.k)*.5,w[1]-sin(a)*LEN(h.k)*.5],a,face*12,6);f.ph=0}if(LS&&snap)release(snap,'shake');LS=null;CUR=null};
// 命中最低一档：乌鸦嘴里的、正在啄的拿不到；拿走乌鸦正走过去要玩的那根，它看一眼就算了
const hitF=(x,y)=>{let b=null,m=11;for(const f of FE){if(f.sc!==F||f.st==9)continue;const L=LEN(f.k),c=cos(f.a),z=sin(f.a),u=Math.max(-CG*L,Math.min((1-CG)*L,(x-f.x)*c+(y-f.y)*z)),e=Math.hypot(x-f.x-c*u,y-f.y-z*u);if(e<m){m=e;b=f}}return b},
grabF=(f,x,y)=>{if(!f||f.st==9)return false;const L=LEN(f.k);let lost=0;if(CUR===f){CUR=null;lost=1}Object.assign(f,{st:9,t:0,l:0,mx:x,my:y,hx:f.x-cos(f.a)*L*CG,hy:f.y-sin(f.a)*L*CG,av:0,rk:0,vh:0});if(lost){job=null;cur={...UP};seq=[glance2,()=>{C.act='';return null}]}return true},
freeF=f=>{if(!f||f.st!=9)return;Object.assign(f,{st:0,t:0,h:0,x0:f.x,yb:f.y,a0:f.a,vx:Math.max(-160,Math.min(160,(f.vh||0)*.25)),wash:0,ph:rnd(-.3,.3),up:0,sp:0,psi:0,dir:cos(f.a)>=0?1:-1,H:(f.k=='w'?Q.up:Q.up*.68)*rnd(.85,1.15),b:0,r:1,xs:0,q:0})};
return{shed,hitF,grabF,freeF,FS,slot,get FE(){return FE},get HF(){return HF},get LS(){return LS},drop,left:()=>['w','t'].filter(k=>!FS[k].st),
plan(){const L=['w','t'].filter(k=>!FS[k].st);if(!L.length)return[];const k=L[Math.random()*L.length|0],big=Math.random()<.5,m=big?'walk':['fly','mid','shake'][Math.random()*3|0],to=()=>flipTo(me.x<ww/2?1:-1);log('乌鸦掉了一根'+NAME(k));cnt('掉羽毛');
 if(m=='walk')return[to,()=>strl('溜达',t=>t>.9),()=>{loosen(k,1);FS[k]={st:1,t:0};return null},dragWalk,...PLAY(),mark(k)];
 if(m=='fly')return[to,()=>{loosen(k,0,3);FS[k]={st:1,t:0};return stay(2.2,'一根羽毛松了，只露出一小截')},()=>strl('一根羽毛松了，只露出一小截',t=>t>1.4),()=>flyOff(k)(),mark(k)];
 if(m=='mid')return[to,midFly(k),mark(k)];
 return[to,()=>{loosen(k,0,3);FS[k]={st:1,t:0};return stay(1.4,'一根羽毛松了')},rouse,()=>stay(.3,'抖掉了'),...PLAY(),mark(k)]},
shake:()=>[rouse,()=>{CUR=null;return null}],glance2,
// 空着 → 冒羽管 → 长长 → 等它自己掐开
age(d){for(const k of['w','t']){const s=FS[k];if(!s.st)continue;if(s.st==1){s.t+=d;if(s.t>GAP){s.st=2;s.t=0;show(k,2);Object.assign(PIN[k],{p:0,lo:0,wb:0,ed:1,pop:0,pv:0,slv:null,hold:null,gl:0})}}else if(s.st==2){s.t+=d;PIN[k].gl=Math.min(1,Math.round(ease(s.t/GROW)*200)/200);if(s.t>=GROW){s.st=3;PIN[k].gl=1}}else if(PIN[k].p>=1){s.st=0;log('羽管全掐开了，新羽毛长好了')}}},
save:()=>({w:[FS.w.st,Math.round(FS.w.t),PIN.w.p,slot.w],t:[FS.t.st,Math.round(FS.t.t),PIN.t.p,slot.t]}),
load(o){for(const k of['w','t']){const[a,b,c,e]=o&&o[k]||[0,0,1,k=='w'?-1:3];FS[k]={st:a,t:b};slot[k]=e;Object.assign(PIN[k],{p:1,gl:1,lo:0,wb:0,ed:1,pop:0,pv:0,slv:null,hold:null});if(k=='w'){DROP.w=[];DROP.gw=0}else{DROP.t=[];DROP.gt=0}if(a==1)show(k,1);if(a>1){show(k,2);PIN[k].p=a==3?c:0;PIN[k].ed=PIN.e(PIN[k].p);PIN[k].gl=a==3?1:Math.min(1,ease(b/GROW));if(a==3&&c>=1)FS[k].st=0}}},
body(s,d){if(LS){if(snap&&snap.sx*s.sx<0)LS.kick=(LS.kick||0)-1.6;looseStep(s,d);if(LS&&LS.big&&LS.t>LS.T&&Math.abs(s.sx)>.98)release(s,'slip')}holdStep(s,d)},
step(d){const f=F;featherStep(d);use(f)},draw(){return FE.length?feathers():''},reset(){FE=[];HF=LS=CUR=null}}})();
const Bask=(()=>{const Q={open:100,slip:35},UPF=()=>me.wl>0?-1:1;
function sunPose(s,{e=0,m=0,fl=0,t=0,pant=1,look=0,hs=1,ow=null,ofw=null}){// e 蹲好 0–1；m 张嘴；fl 趴平
 const br=.5-.5*cos(t*2*PI/2.9),pn=sin(t*2*PI*1.55);// 永远背朝太阳：背、翅膀、尾巴都晒得到
 const A={P:6,x:mix(33,30,(1-hs)/2),y:-103,R:mix(-26,-36,(1+hs)/2)},B={P:7,x:62,y:-41,R:-9},c=lerp(lerp(UP,A,e),B,fl);body(s,c);
 s.gl=H-mix(17*e,31,fl);const g=s.gl;s.feet=BX.map((b,i)=>[mix(b+(i?5:-5)*e,[-2,8][i],ease(fl*2)),mix(g,-36,ease((fl-.25)/.5)),0]);s.fl=fl;
 s.fy=fl;s.nk=1-.75*fl;s.pf=mix(1.05*e,.25,fl)+.14*br*Math.max(e,fl);s.ro=-29*hs*Math.max(e,fl)*mix(1,.9,fl)*(1-look);s.ps=18*Math.max(e,fl)*(1-look);
 s.k=m*Q.open/100*(.36+.035*pn*pant);if(m>.5)s.hc[1]+=.7*pn*m*pant;s.ll=Math.max(.5*e,.72*fl)*(1-look*.9);s.ex=-.2*e;s.ey=-.5*e*(1-fl);
 const o=Math.max(e,fl);s.tq=o;s.ta=mix(165,171,fl)+.8*br;s.ts=mix(14,mix(92,108,fl),o);
 s.ow=ow??ease(o);s.of=fl;s.ofw=0;s.wbr=br*o;
 return s}

const squint=()=>J(1.9,(u,t,s)=>{msg='抬头，被太阳照得眯起眼';const e=ease(u*4)*ease((1-u)*5);body(s,lerp(UP,{P:-7,x:31,y:-113,R:-30},e));s.ll=.62*e;s.ro=8*e*sin(t*3);s.pf=.25*e});
const nudge=()=>walk(me.x+face*rnd(9,15));
const OPEN=2.1,WB=u=>cl(u)+.045*sin(PI*cl((u-.8)/.35));// 开到头再往外送一点点，放松落回
const down=()=>J(3.1,(u,t,s)=>{const e=ease(t/1.1);msg=t<.75?'背对太阳蹲下，蓬起羽毛':'翅膀往外撑开：肘和腕一起打开，飞羽一根根滑出来';sunPose(s,{e,m:ease((t-2.2)/.8),ow:WB((t-.75)/OPEN),t:0});s.th+=1.2*sin(t*11)*sin(PI*cl(t/1.1))});
let start=0,hs=1,left=0,end=0,flat=0;
const bask=d=>{let bk=rnd(2,4),r=0;start=0;return J(d,(u,t,s,dt)=>{r+=((start>0?1:0)-r)*Math.min(1,dt*(start>0?14:3));start=Math.max(0,start-dt);msg=start>0?'合上嘴，看你一眼，叫一声':'背朝太阳，翼尖对着太阳，张着嘴一动不动';sunPose(s,{e:1,m:1-ease(r*1.3),t,hs,look:r});if(r<.1&&t>bk){const v=(t-bk)/.35;s.ll=Math.max(s.ll,sin(PI*cl(v)));if(v>1)bk=t+rnd(2.5,5)}})};
const shift=()=>{const a=hs;return J(1.6,(u,t,s)=>{msg='头换一边歪，翅膀往里收一点再撑开';const k=ease((u-.15)/.7),b=sin(PI*cl(u));sunPose(s,{e:1,m:1-.8*b,hs:mix(a,-a,k),ow:1-.3*b*b,t:0});s.th+=1.1*sin(t*9)*b},()=>{hs=-a})};
const up=()=>J(2.3,(u,t,s)=>{msg=t<1.5?'合上嘴，翅膀一节节收回去':'站起来';sunPose(s,{e:1-ease((t-1.15)/1.1),m:1-ease(t/.4),hs,ow:1-cl((t-.15)/1.6),t:0})});
const lie=()=>J(3.2,(u,t,s)=>{msg=t<1.1?'肚子贴地，趴下来':'翅膀贴着地慢慢摊开';sunPose(s,{e:ease(t/.8),fl:ease((t-.35)/1.1),m:ease((t-2.4)/.7),ow:WB((t-.8)/OPEN),ofw:cl((t-1)/OPEN),t:0});s.th+=1.6*sin(t*13)*sin(PI*cl(t/1.5))});
const dead=d=>{let bk=rnd(2.5,5);start=0;let r=0;return J(d,(u,t,s,dt)=>{r+=((start>0?1:0)-r)*Math.min(1,dt*(start>0?16:3));start=Math.max(0,start-dt);const near=start>0;msg=near?'突然惊醒，抬头看你一眼':r>.3?'没事，接着晒':'趴着不动，像死了一样';sunPose(s,{e:1,fl:1,m:1-ease(r*1.5),t,look:r});if(r>.01){const v0=s.hc;s.hc=[mix(v0[0],56,r),mix(v0[1],-88,r)];s.R=mix(s.R,-6,r);s.k*=1-r;s.ex=.4*r;s.pf*=1-.5*r}else if(t>bk){const v=(t-bk)/.4;s.ll=Math.max(s.ll,sin(PI*cl(v)));if(v>1)bk=t+rnd(3,6)}})};
const getUp=()=>J(2.7,(u,t,s)=>{msg=t<1.4?'抬起头，翅膀收回来':'爬起来';sunPose(s,{e:1-ease((t-1.8)/.85),fl:1-ease((t-.7)/1.1),m:1-ease(t*3),ow:1-cl((t-.1)/1.8),ofw:1-cl(t/1.5),t:0})});
const rouse=()=>J(1.1,(u,t,s)=>{msg='晒够了，猛抖一下';const e=ease(u*6)*ease((1-u)*4),g=c=>ease((u-c)*7)*ease((c+.55-u)*7);body(s,{P:mix(-2.5,5,e),x:mix(36,40,e),y:mix(-110,-104,e),R:8*e});s.gl=H-6*e;s.feet=BX.map((b,i)=>[b+(i?4:-4)*e,s.gl,0]);s.pf=1.3*e;s.ro=32*g(0)*sin(t*74);s.th+=3.2*g(.12)*sin(t*70);s.tail+=12*g(.3)*sin(t*66);s.ts=mix(14,56,e);s.ll=e;s.lift=8*g(.12)*Math.abs(sin(t*35))});
let tap=0,wing0=0;
const claws=(s,k,a=0,b=0)=>{s.feet=[0,1].map(i=>[mix(BX[i],[17,33][i]+(i?b:a),k),s.gl-Math.max(0,i?Math.abs(b):Math.abs(a))*.5*k,(i?b:a)*2])};
const clingP=(s,o)=>{sunPose(s,o);const f=o.fl||0;s.hc=[mix(s.hc[0],66,f),mix(s.hc[1],-50,f)];if(f>0)claws(s,ease(f*1.4),o.a||0,o.b||0);return s};
const cling=()=>J(3.3,(u,t,s)=>{msg=t<1.2?'肚子贴到墙上，爪子抠住':'翅膀贴着墙摊开，尾巴撑住';clingP(s,{e:ease(t/.8),fl:ease((t-.3)/1.1),m:ease((t-2.5)/.7),ow:WB((t-.9)/OPEN),t:0});s.th+=1.5*sin(t*13)*sin(PI*cl(t/1.4))});
const wbask=d=>{let bk=rnd(2,4),r=0,hold=0,sl=null,nx=rnd(2.5,5);return J(d,(u,t,s,dt)=>{if(tap){tap=0;hold=1.7}hold=Math.max(0,hold-dt);r+=((hold>0?1:0)-r)*Math.min(1,dt*(hold>0?9:3.2));
 if(!sl&&t>nx&&t<d-1.6&&hold<=0){nx=t+rnd(4,8);if(Math.random()*100<Q.slip)sl={t:0,x:me.x}}
 let a=0,b=0,look=0;if(sl){sl.t+=dt;const v=sl.t;me.x=sl.x-UPF()*11*ease(v/.32);if(v<1.05){a=7*Math.max(0,sin(v*19));b=7*Math.max(0,-sin(v*19))}look=sin(PI*cl(v/1.2));if(v>1.3)sl=null}
 msg=hold>0?'扭头看你一眼，叫一声':sl?'哎，滑下去一截，爪子扒拉两下':r>.3?'没事，接着晒':'贴在墙上，背朝太阳，一动不动';
 clingP(s,{e:1,fl:1,m:1,t,look:Math.max(r,look),a,b});const q0=Math.max(r,look*.55);if(q0>.01){s.hc=[mix(s.hc[0],58,q0),mix(s.hc[1],-88,q0)];s.R=mix(s.R,-4,q0);s.ex=.4*q0;s.ll*=1-q0;s.k*=1-q0;s.ps=mix(s.ps||0,128,ease(r*1.05));const c=1.7-hold;if(hold>0&&c>.45&&c<1.05){s.k=.95*Math.abs(sin((c-.45)/.6*2*PI));}}
 else if(t>bk){const v=(t-bk)/.4;s.ll=Math.max(s.ll,sin(PI*cl(v)));if(v>1)bk=t+rnd(3,6)}})};
const unCling=()=>J(2.7,(u,t,s)=>{msg=t<1.5?'合上嘴，翅膀收回来':'撑起身子';clingP(s,{e:1-ease((t-1.8)/.85),fl:1-ease((t-1)/1.1),m:1-ease(t*3),ow:1-cl((t-.1)/1.8),t:0})});

const lim=j=>{const st=j.step;j.step=(t,d)=>{const s=st.call(j,t,d);left-=d;if(t>2.5&&(Nt.litMe()<.22||left<=0||!E.sun)){end=1;j.dur=0}return s};return j};
const loop=()=>{if(end)return null;const j=lim(bask(rnd(24,42)));j.bask=1;seq.unshift(()=>end?null:shift(),loop);return j};
const fin=()=>{C.big=clk;C.fromBath=-1e9;C.preenSoon=clk+rnd(2,6);return null};
return{squint,clingP,cling,unCling,sunPose,poke(){if(job&&job.wall)tap=1;else{start=job&&job.flat?2.2:1.5;cawT=T+(job&&job.flat?450:300)}},
plan(){const L=Nt.Lt,sd=L.x>me.x?1:-1;left=rnd(70,170);end=0;hs=1;flat=Math.random()<.2;L.used=1;log(flat?'乌鸦趴下来晒太阳':'乌鸦去晒太阳');cnt('晒太阳');return[()=>Math.abs(L.x-me.x)>280?(sd!==face?flip(sd):null):null,()=>Math.abs(L.x-me.x)>280?wrapF(fly(inW(L.x-sd*70),GY),'看到光斑，飞过去'):null,...goSide(inW(L.x-sd*14),sd,'看到光斑，走进去'),()=>{if(Nt.litMe()<.2)seq=[];return null},squint,()=>{wm='挪两步，找个舒服的位置';return walk(inW(me.x+face*rnd(9,15)))},()=>face===Nt.side()?flip(-Nt.side()):null,...(flat?[lie,()=>{const j=lim(dead(1e3));j.flat=j.bask=1;return j},getUp]:[down,loop,up]),rouse,fin]},
wall(){left=rnd(70,170);end=0;tap=0;Nt.Lt.used=1;log('乌鸦贴着墙晒太阳');cnt('晒太阳');return[squint,cling,()=>{const j=lim(wbask(1e3));j.bask=j.wall=1;return j},unCling,rouse,fin]}}})();
const Worm=(()=>{const Q={snap:10,live:60,stomp:40,len:1,thk:.09,wig:100,sets:3,shake:100,neck:64};let SC=0;
const NN=22,BKL=49*S,CLA=.27,CLB=.345,GRV=1500;
const WM={hole:0,em:0,q:4,D:0,hx:0,dir:'head',a:0,L0:50,ct:0,bk:null,t:0,stub:0,sq:0};let RP=[],bits=[];
const beakAt=(s,d)=>inBeak(s,1-d/BKL),crumbs=(k,x=WM.hx)=>{for(let i=0;i<k;i++)bits.push({x:x+rnd(-4,4),y:GY-1,vx:rnd(-40,40),vy:-rnd(40,110),r:rnd(.7,1.5),t:0})};
const mkRope=(n,l,s0,o)=>({n,l,s0,a:1,q:0,held:0,foot:null,ac:0,pt:0,p0:0,cut0:0,cut1:0,...o});
// 刚拽出来：地上那段绷着，地下那段还在洞里，被一节节带出来
function pop(len=WM.L0,o={}){const a=WM.bk(0),h=[WM.hx,GY+1],l=WM.L0/(NN-1),D=Math.hypot(a[0]-h[0],a[1]-h[1])||1,N=Math.max(4,Math.round(len/l)+1),n=[];for(let i=0;i<N;i++){const d=Math.max(0,i*l-WM.q),u=d/D,x=u<1?mix(a[0],h[0],u):h[0],y=u<1?mix(a[1],h[1],u):h[1]+(d-D);n.push({x,y,px:x,py:y,in:u>=1})}RP=[mkRope(n,l,0,{held:1,q:WM.q,a:WM.a,...o})];WM.hole=0;crumbs(9)}
function wormStep(d){WM.t+=d;for(const b of bits){b.t+=d;b.vy+=700*d;b.x+=b.vx*d;b.y+=b.vy*d;if(b.y>GY-1){b.y=GY-1;b.vy*=-.2;b.vx*=.6}}bits=bits.filter(b=>b.t<1.4);if(WM.stub>0)WM.stub=Math.max(0,WM.stub-d*26);for(const R of RP)ropeStep(R,d)}
function ropeStep(R,d){const h=.003,l=R.l,N=R.n.length;R.ac+=d;while(R.ac>=h){R.ac-=h;R.pt+=h;const A=R.a*Math.min(1.6,Q.wig/100)*mix(.12,1,ease((R.pt-R.p0-.5)/1.1)),tm=R.pt,pin=R.n.map((p,i)=>R.held&&i*l<=R.q?1:R.foot&&i===R.foot.i?2:0);
 R.n.forEach((p,i)=>{if(pin[i]==1){const b=WM.bk(Math.min(BKL*1.02,R.q-i*l));p.px=p.x;p.py=p.y;p.x+=(b[0]-p.x)*.4;p.y+=(b[1]-p.y)*.4;return}if(pin[i]==2){p.px=p.x=R.foot.x;p.py=p.y=GY-1.6;return}let vx=(p.x-p.px)*.972,vy=(p.y-p.py)*.972;const V=Math.hypot(vx,vy),VM=.62;if(V>VM){vx*=VM/V;vy*=VM/V}p.px=p.x;p.py=p.y;p.x+=vx;p.y+=vy+GRV*h*h;if(p.in){p.x+=(WM.hx-p.x)*.5;if(p.y<GY-2)p.in=0}});
 // 肌肉：慢而有力地卷紧、再使劲蹬直
 R.cu=0;if(A>.01){const sq=Math.sin(tm*2.1+.6),cu=.36*Math.sign(sq)*Math.pow(abs(sq),.5)*(.65+.35*sin(tm*.83+1));R.cu=cu*A;for(let i=1;i<N-1;i++){if(pin[i-1]&&pin[i]&&pin[i+1])continue;const o=R.n[i-1],p=R.n[i],r=R.n[i+1];if(p.in||r.in)continue;const ex=p.x-o.x,ey=p.y-o.y,m=Math.hypot(ex,ey)||1,th=Math.min(1.25,A)*(cu*mix(.5,1.25,i/N)+.2*sin(i*.55-tm*4.6)),c=cos(th),e=sin(th),tx=p.x+(ex*c-ey*e)/m*l,ty=p.y+(ex*e+ey*c)/m*l,g=.17,dx=(tx-r.x)*g,dy=(ty-r.y)*g;if(!pin[i+1]){r.x+=dx;r.y+=dy;r.px+=dx*.55;r.py+=dy*.55}if(!pin[i]){p.x-=dx*.5;p.y-=dy*.5;p.px-=dx*.3;p.py-=dy*.3}}}
 else for(let i=1;i<N-1;i++){if(pin[i])continue;const o=R.n[i-1],p=R.n[i],r=R.n[i+1],mx=(o.x+r.x)/2-p.x,my=(o.y+r.y)/2-p.y;p.x+=mx*.05;p.y+=my*.05}
 for(let it=0;it<9;it++)for(let i=0;i<N-1;i++){const p=R.n[i],r=R.n[i+1],dx=r.x-p.x,dy=r.y-p.y,m=Math.hypot(dx,dy)||1,f=(m-l)/m;if(pin[i]&&pin[i+1])continue;if(pin[i]){r.x-=dx*f;r.y-=dy*f}else if(pin[i+1]){p.x+=dx*f;p.y+=dy*f}else{p.x+=dx*f*.5;p.y+=dy*f*.5;r.x-=dx*f*.5;r.y-=dy*f*.5}}
 R.n.forEach((p,i)=>{if(!pin[i]&&!p.in&&p.y>GY-1.8){p.y=GY-1.8;p.px=mix(p.px,p.x,.35);p.py=p.y}})}}
const hexc=[[173,112,100],[175,114,102],[178,119,107]],colAt=h=>{const c=h<.3?[0,1,2].map(i=>mix(hexc[0][i],hexc[1][i],ease(h/.3))):[0,1,2].map(i=>mix(hexc[1][i],hexc[2][i],ease((h-.3)/.7)));return`rgb(${c.map(Math.round)})`};
// 粗细：头尖，环带最粗，尾巴扁宽
const wdt=h=>{const t=Math.min(1,.34+Math.pow(h*7,.7)*.66)*Math.min(1,.45+Math.pow(Math.max(0,1-h)*14,.6)*.55),r=ease((h-CLA+.012)/.018)*ease((CLB+.012-h)/.018);return t*(1+.1*ease((h-.7)/.2))+.22*r};
// P 中线点，每点带身上的位置（从嘴咬的那头量，厘米画布单位）
function body2(P,M,a,ct,ph,c0,c1,wf){if(P.length<2)return'';const R=[],Z=[];for(let i=0;i<P.length-1;i++){const p0=P[Math.max(0,i-1)],b=P[i],c=P[i+1],e=P[Math.min(P.length-1,i+2)];for(let j=0;j<4;j++){const t=j/4,t2=t*t,t3=t2*t,f=k=>.5*(2*b[k]+(c[k]-p0[k])*t+(2*p0[k]-5*b[k]+4*c[k]-e[k])*t2+(3*b[k]-p0[k]-3*c[k]+e[k])*t3);R.push([f(0),f(1)]);Z.push(mix(M[i],M[i+1],t))}}R.push(P[P.length-1]);Z.push(M[M.length-1]);
 const zo=ct<.66?.6:1,N=R.length-1,T0=Q.thk*25*ct,hd=z=>{const u=cl(z/WM.L0);return WM.dir=='head'?u:1-u},A=[],B=[];for(let i=0;i<=N;i++){const p=R[Math.max(0,i-1)],r=R[Math.min(N,i+1)],dx=r[0]-p[0],dy=r[1]-p[1],m=Math.hypot(dx,dy)||1,h=hd(Z[i]),bl=(c0&&i<2?.7:1)*(c1&&i>N-2?.7:1),w=T0*wdt(h)*(wf?wf(Z[i]):1+.17*a*sin(Z[i]*.42-ph*6))*bl;A.push([R[i][0]-dy/m*w,R[i][1]+dx/m*w]);B.push([R[i][0]+dy/m*w,R[i][1]-dx/m*w])}
 const F=p=>p[0].toFixed(2)+' '+p[1].toFixed(2);let o=`<path d="M${A.map(F).join('L')}L${B.slice().reverse().map(F).join('L')}Z" fill="#7A4C44" stroke="#744840" stroke-width="${1.5*zo}" stroke-linejoin="round"/>`,rg='',cl2='',hi='';for(let i=0;i<N;i++){const h=hd((Z[i]+Z[i+1])/2),ring=h>CLA&&h<CLB,c=ring?'#C1907F':colAt(h),q0=`M${F(A[i])}L${F(A[i+1])}L${F(B[i+1])}L${F(B[i])}Z`;if(ring)cl2+=q0;else o+=`<path d="${q0}" fill="${c}" stroke="${c}" stroke-width=".35"/>`;if(!ring&&i&&zo==1)rg+=`M${F(A[i])}L${F(B[i])}`;if(i>1&&i<N-1)hi+=(hi?'L':'M')+n(R[i][0])+' '+n(R[i][1]-T0*.42)}
 return o+`<path d="${rg}" stroke="#875449" stroke-width=".4" opacity=".5"/><path d="${hi}" fill="none" stroke="#DDB3A5" stroke-width=".6" stroke-linecap="round" stroke-linejoin="round" opacity=".5"/>`+(cl2?`<path d="${cl2}" fill="#C1907F" stroke="#C1907F" stroke-width=".4"/>`:'')}
function wormDraw(){let o='';if(WM.hole&&WM.bk){const a=WM.bk(0),h=[WM.hx,GY+3],dx=h[0]-a[0],dy=h[1]-a[1],D=Math.hypot(dx,dy)||1,P=[],M=[];for(let i=0;i<4;i++){P.push(WM.bk(WM.q*(1-i/4)));M.push(WM.q*i/4)}for(let i=0;i<=10;i++){const u=i/10,k=sin(PI*u)*(.9*sin(WM.t*31)*WM.st+1.6*WM.back*sin(u*5+WM.t*9));P.push([a[0]+dx*u-dy/D*k,a[1]+dy*u+dx/D*k]);M.push(WM.q+WM.em*u)}if(D>3)o+=body2(P,M,.8+.4*WM.back,WM.ct,WM.t,0,0)}
 if(WM.stub>.4){const h=WM.stub,P=[0,1,2,3].map(i=>[WM.hx+sin(WM.t*26+i)*.5,GY+2-(h+2)*(1-i/3)]);o+=body2(P,P.map((_,i)=>WM.s1+(h+2)*i/3),.6,1.2,WM.t,1,0)}
 for(const R of RP){const P=[],M=[];R.n.forEach((p,i)=>{const z=i*R.l;if(!R.held||R.q-z<BKL*.98){P.push([p.x,p.y]);M.push(R.s0+z)}});o+=body2(P,M,R.a*.9,(1+.1*R.a)*(R.z||1),R.pt,R.cut0,R.cut1)}return o}
const bitsDraw=()=>bits.map(b=>`<circle cx="${n(b.x)}" cy="${n(b.y)}" r="${n(b.r)}" fill="#7d5638" opacity="${cl((1.4-b.t)*3).toFixed(2)}"/>`).join('');
// ───── 拽地面：前半段和程序里的一样
const TXG=66,tors=(P,ox,oy,p)=>{const v=rot2([p[0]-5,p[1]+36],P/DEG);return[5+ox+v[0],-36+oy+v[1]]},REST={P:0,ox:0,oy:0,hc:[36,-110],R:0},lerpP=(a,b,u)=>({P:mix(a.P,b.P,u),ox:mix(a.ox,b.ox,u),oy:mix(a.oy,b.oy,u),hc:[mix(a.hc[0],b.hc[0],u),mix(a.hc[1],b.hc[1],u)],R:mix(a.R,b.R,u)});
function tugP(e,tr,l=0){const P=34-5*e-15*l,ox=1-17*e+tr-4*l,oy=H-6+4*e-tr*.4-3*l,nb=tors(P,ox,oy,[18,-84]),want=mix(31,37,Math.min(1,e)),tx=TXG-28*l,ty=H+3-58*l;let R=60,bd=1e9;for(let a=66-34*l;a<=100;a+=.5){const b=rot2(BK,a/DEG),d=Math.abs(Math.hypot(tx-b[0]-nb[0],ty-b[1]-nb[1])-want)+.004*Math.abs(a-(88-30*l));if(d<bd){bd=d;R=a}}const b=rot2(BK,R/DEG);return{P,ox,oy,hc:[tx-b[0],ty-b[1]],R}}
const setP=(s,p)=>{s.hip=1;s.th=p.P;s.bx=p.ox;s.by=p.oy;s.hc=p.hc.slice();s.R=p.R;cur={P:p.P,x:p.hc[0],y:p.hc[1],R:p.R}};
function tug(kind){const M=kind?4:2+(Math.random()*3|0),pl=[];let e=.9,l0=0;for(let i=0;i<M;i++){const L=i==M-1,d=(kind?1.05:.9)*(L?1.6:rnd(.9,1.1)),l1=kind?[0,.42,.78,1.1][i]:0,c=kind?[0,.16,.42,1.1][i]:0;pl.push([e,d,L?1.1:rnd(.6,.9),l0,l1,c]);l0=c;e+=d+(L?0:.17*rnd(.7,1.3))}const ge=e,g0=.52,up=lerpP(REST,tugP(0,0),.55),tail=WM.dir=='tail',jam=(1-CLB)*Q.len*50+6.4;let done=0,jm=0;
 return J(ge+(kind?1:1.9),(u,b,s)=>{let p,hit=1e9;s.tail=0;s.ex=.4;s.ey=.7;const lk=(a,z,t)=>ease((t-a)/(z-a));
 if(b<g0){msg='低头瞄准';p=lerpP(REST,up,lk(0,.47,b))}else if(b<g0+.13)p=lerpP(up,tugP(0,0),((b-g0)/.13)**2);
 else if(b<ge){let e=0,l=0,k=-1,v=0;pl.forEach(([t1,d,m,a,z,c],i)=>{if(b>=t1){k=i;v=Math.min(1,(b-t1)/d);const y=ease((v-.72)/.16);e=v>=1?0:m*(i==M-1?ease(v/.4):v<.5?ease(v/.5):1-y);l=i==M-1?mix(a,z,ease(v/.5)):v<.72?mix(a,z,ease(v/.55)):mix(z,c,y)}});
  const L=k==M-1,back=kind&&k>0&&!L?ease((v-.7)/.08)*ease((1-v)/.12):0;if(kind&&k>0&&!WM.hole&&!done)Object.assign(WM,{hole:1,L0:Q.len*50,a:1,q:9,em:0,back:0,st:0,hx:L2W({p:[me.x,GY],sx:face,gl:H},[TXG,0])[0]});
  if(kind)e=Math.max(e,l*.6);const sh=e>.4?1:0;p=tugP(e,(sin(b/.021)*1.2+.7*sin(b/.037))*e*sh,l);s.tail=-14*e;s.bw=2*e;s.bl=Math.max(s.bl,.35*e);s.pf=.25*l;
  msg=!kind||k<1?'咬住地面往后拽':back>.3?'蚯蚓使劲往回缩，把头都拽低了':L?(tail?'环带卡在洞口了，憋着劲拔':'憋足劲，往后坐'):k==1?'咦，下面有东西':tail&&k==2?'咬低一点，再来':'扒着土不放，跟它较劲';
  if(WM.hole){const D=Math.hypot(WM.bk(0)[0]-WM.hx,WM.bk(0)[1]-GY-3);WM.D=D;WM.back=back;WM.st=e>.5?1:.2;const want=tail&&k>=2?Math.min(20,Math.max(9,jam-30)):9;WM.q=mix(WM.q,want,.03);let em=D/1.05;if(tail)em=Math.min(em,jam-WM.q);if(tail&&L&&v>.4)em=jam-WM.q;WM.em=em;WM.ct=1+.24*back-.07*(L?1:e);if(tail&&L&&v>.45&&!jm){jm=1;crumbs(6)}if(tail&&jm==1&&v>.72){jm=2;crumbs(4)}}}
 else{const z=b-ge,sn=kind=='snap',A=sn?1.5:1,bk={P:-14*A,ox:-10*A,oy:2,hc:[14-6*(A-1),-116],R:-22*A};if(kind&&!done){done=1;WM.a=kind=='dead'?0:1;if(sn){const cut=WM.q+WM.em*.72;WM.stub=WM.em*.28;WM.s1=cut;pop(cut,{a:.55,cut1:1})}else pop()}
  msg=!kind?'什么都没有，自己往后一仰':sn?'啪，拽断了！往后一个趔趄':WM.a?(tail?'啵！连头一起拔出来了':'啵！拔出来了，还在使劲扭'):'啵！拔出来了，已经耷拉了';p=z<.13?lerpP(tugP(1.1,0,kind?1.1:0),bk,ease(z/.13)):lerpP(REST,bk,Math.exp(-(z-.13)/.26)*cos((z-.13)/.095));if(!kind&&z>.9){p=lerpP(REST,{P:8,ox:0,oy:0,hc:[46,-100],R:22},lk(.9,1.15,z)*(1-lk(1.5,1.75,z)));msg='低头看看，没有就算了'}}
 if(b>=g0+.13)hit=b-g0-.13;if(b>=ge)hit=b-ge;if(hit<.24)s.hit=[hit/.24,TXG];if(hit<.2)s.tail+=5*(1-hit/.2);setP(s,p);if(WM.hole||RP.length)s.k=.07})}
const HOLD={P:-3,x:37,y:-108,R:4},R0=()=>RP[0],GRIP=s=>{if(!(s.k>.07))s.k=.07};
// 蚯蚓一使劲，头跟着被带一下
const drag=s=>{const R=R0();if(R&&R.a>.05){const f=R.cu||0;s.hc[0]+=7*f;s.hc[1]+=5*abs(f);s.R+=13*f;s.th+=2*f}};
const watch=(d,txt,ex=.7)=>{const a={...cur};return J(d,(u,t,s)=>{msg=txt;body(s,lerp(a,HOLD,ease(t/.3)));GRIP(s);drag(s);s.ex=ex;s.ey=.55;s.pf=.25*(R0()?R0().a:0)})};
const shakeJ=(i,M)=>{const a1=i==M-1?0:mix(1,0,Math.pow((i+1)/M,.8))*.9;let a0=1;return J(.98,(u,t,s,dt)=>{const R=R0();if(t<=dt)a0=R.a;msg=['叼紧了猛甩','再甩','还动？接着甩'][Math.min(2,i)];const k=ease(t/.08)*ease((.62-t)/.12),z=sin(t*2*PI*4.2),A=Q.shake/100;body(s,{P:-3+4*k*z*A,x:37+7*k*z*A,y:-107+3*k*abs(z),R:4+25*k*z*A});s.ps=34*k*sin(t*2*PI*4.2+.5)*A;GRIP(s);s.ll=.4*k;s.bw=2.5*k;s.tail+=7*k*z;s.pf=.35*k;s.ex=.5;s.ey=.4;R.a=mix(a0,a1,cl(t/.6));if(t>.65)drag(s)})};
const peek=txt=>J(1.25,(u,t,s)=>{msg=txt;const k=ease(u*5)*ease((1-u)*5);body(s,{...HOLD,R:HOLD.R+7*k,y:-108+3*k});s.ro=36*k;s.ps=20*k;GRIP(s);s.ex=.6;s.ey=.7;s.bl=Math.max(s.bl,.8*sin(PI*cl((u-.55)/.15)))});
// 看洞口：断在地里那截缩回去了
const lookHole=()=>J(1.7,(u,t,s)=>{msg=u<.55?'低头看看洞口，那截早缩回去了':'算了，有半截也行';const k=ease(t/.4)*ease((1.7-t)/.4);body(s,lerp(HOLD,{P:12,x:52,y:-92,R:30},k));s.ro=22*k*sin(t*2.6);GRIP(s);s.ex=.7;s.ey=.9});
// ───── 吃：头往后一甩，食物跟着往嘴里飞，松口；头往前一送，嘴套上去，再咬住
const throwJ=txt=>{let q0=0;const DN={P:0,x:41,y:-103,R:6},UPB={P:-12,x:21,y:-117,R:-34},FW={P:0,x:45,y:-112,R:-20},EN={P:-4,x:36,y:-110,R:-8},a0={...cur};return J(.66,(u,t,s,dt)=>{const R=R0();if(t<=dt&&R)q0=R.q;msg=txt||(t<.27?'头往后一甩':t<.42?'松口，头往前一送，嘴套上去':'咬住');const A=t<.14?lerp(a0,DN,ease(t/.14)):t<.27?lerp(DN,UPB,ease((t-.14)/.13)):t<.41?lerp(UPB,FW,ease((t-.27)/.14)):lerp(FW,EN,ease((t-.41)/.25));body(s,A);s.k=t<.24?.07:t<.3?mix(.07,.62,ease((t-.24)/.06)):t<.38?.62:mix(.62,.07,ease((t-.38)/.06));if(R&&t>.27)R.q=q0+17*ease((t-.27)/.14);s.tail+=6*sin(PI*cl((t-.14)/.27));s.ex=.3;s.ey=-.2})};
const gulp=()=>J(.75,(u,t,s)=>{msg='咽下去';const b={P:-7,x:34,y:-112,R:-22},k=ease(t/.16)*ease((.75-t)/.28);body(s,lerp({P:-4,x:36,y:-110,R:-8},b,k));if(u>.6){const f=ease((u-.6)/.4);body(s,lerp({...cur},UP,f))}const y=sin(PI*cl((t-.18)/.3));s.hc[1]+=3*y;s.gl=H-2.5*y;s.pf=.4*y;s.bl=Math.max(s.bl,.85*y);s.k=.12*(1-ease(t/.12))},()=>{RP.shift()});
// 小蚯蚓：一啄就整条出来，顺势仰头，落进嘴里，咽。不拽、不断、洞里不留
const nip=()=>{let got=0,c0=null,ln=0;const T1=.4,T2=.5,T3=.6,up=lerpP(REST,tugP(0,0),.6);return J(1.75,(u,b,s)=>{s.ex=.4;s.ey=.7;
 if(b<T1){msg='小的，瞄准';setP(s,lerpP(REST,up,ease(b/(T1-.04))));return}
 if(b<T2){const v=(b-T1)/(T2-T1);msg='一啄';setP(s,lerpP(up,tugP(0,0),v*v));s.k=.32*sin(PI*Math.min(1,v*1.15+.1));return}
 if(b<T3){const v=(b-T2)/(T3-T2);msg='一啄';setP(s,tugP(0,0));s.k=.05;s.hit=[v,TXG];if(!got){got=1;Object.assign(WM,{hole:0,L0:Q.len*50/3,q:5,em:9,a:1,hx:L2W({p:[me.x,GY],sx:face,gl:H},[TXG,0])[0]});ln=WM.L0}if(got==1&&v>.5){got=2;const b0=bits.length;pop(ln,{z:.5});bits.length=Math.min(bits.length,b0+4)}return}
 const z=b-T3,R=R0(),UPB={P:-14,x:19,y:-117,R:-46},OP={P:-9,x:26,y:-117,R:-40};c0=c0||{...cur};
 msg=z<.2?'整条叼出来，顺势一仰':z<.4?'一口闷':'咽了';
 const A=z<.2?lerp(c0,UPB,ease(z/.2)):z<.36?lerp(UPB,OP,ease((z-.2)/.16)):z<.72?OP:lerp(OP,UP,ease((z-.72)/.4));body(s,A);
 s.k=z<.15?.06:z<.21?mix(.06,.6,ease((z-.15)/.06)):z<.33?.6:z<.39?mix(.6,0,ease((z-.33)/.06)):0;if(R){R.q=5+ease((z-.17)/.17)*(ln+BKL);if(z>.37)RP.shift()}
 s.tail+=7*sin(PI*cl(z/.3));const y=sin(PI*cl((z-.42)/.3));s.hc[1]+=3*y;s.gl=H-2.5*y;s.pf=.4*y;s.bl=Math.max(s.bl,.9*y);s.ex=.3;s.ey=-.2})};
// ---- 青蛙 ---- FG：st 0 没事、1 夹在嘴尖、2 往里咽、3 没了；v 往里走了多少；a 嘴尖、b 嘴根（这块屏幕里的坐标）；open 张嘴；cr 挣扎多厉害
const FG={st:0,v:0,a:[0,0],b:[0,0],cr:0,sw:0};
const FUP={P:-15,x:18,y:-117,R:-50},FOP={P:-9,x:27,y:-117,R:-42};
const bite=kind=>{let c0=null,ck1=0;const fx0=C.fx();const T1=.42,T2=.5,T3=.58,A0=reach(70,H-34),up=lerp(UP,A0,.55);const jb=J(kind=='miss'?1.7:1.02,(u,b,s)=>{if(kind=='miss')jb.dur=1.7;s.ex=.5;s.ey=.6;
 if(b<T1){msg='盯住青蛙';body(s,lerp(UP,up,ease(b/(T1-.04))));s.bw=1.5;return}
 if(!ck1){ck1=1;if(kind!='miss'&&Frog1.dodge(fx0))kind='miss'}
 if(b<T2){const v=(b-T1)/(T2-T1);msg='一啄';body(s,lerp(up,kind=='miss'?reach(72,H-4):A0,v*v));s.k=.5*sin(PI*Math.min(1,v*.9+.1));return}
 if(kind=='miss'){const z=b-T2;c0=c0||{...cur};msg=z<.35?'啄了个空':'咦，跑了';if(z<.12)s.hit=[z/.12,70];s.k=z<.08?.2*(1-z/.08):0;body(s,z<.16?c0:lerp(c0,z<.8?{P:6,x:46,y:-100,R:14}:UP,ease((z<.8?z-.16:z-.8)/.3)));s.ro=z>.3&&z<.8?20*sin(PI*(z-.3)/.5):0;return}
 if(!FG.st){FG.st=1;FG.v=0;FG.cr=0}
 if(b<T3){body(s,A0);s.k=.2;return}const z=b-T3;c0=c0||{...cur};msg='叼住了';s.k=.2;FG.cr=ease(z/.3);body(s,lerp(c0,HOLD,ease(z/.3)));s.tail+=6*sin(PI*cl(z/.3))});return jb};
// 叼着：青蛙四条腿轮流蹬，乌鸦左右看看
const lookR=()=>{const D=3.4;return J(D,(u,t,s)=>{const K=[[0,0],[.08,0],[.17,-1],[.36,-1],[.47,1],[.68,1],[.8,0],[1,0]];let y=0;for(let i=1;i<K.length;i++)if(u<=K[i][0]){y=mix(K[i-1][1],K[i][1],ease((u-K[i-1][0])/(K[i][0]-K[i-1][0])));break}msg=u<.12?'叼着，它还在蹬腿':u<.8?'四处看看，有没有人抢':'没人，吃了';body(s,lerp(HOLD,{P:-1,x:38,y:-109,R:2},ease(u*7)*ease((1-u)*7)));s.ps=(y>0?46:74)*y;s.ex=.6;s.ey=.1;s.k=.2;FG.cr=1;s.hc[1]+=.9*sin(t*15);s.R+=1.6*sin(t*15+1);if(u>.24&&u<.27||u>.55&&u<.58)s.bl=1})};
// 往后一仰，松口，张大嘴，整只滑进去，脖子鼓两下
const down=()=>{let c0=null;return J(2.05,(u,z,s)=>{c0=c0||{...cur};const DN={P:2,x:42,y:-102,R:8};msg=z<.32?'往后一仰':z<.62?'一口闷':z<1.5?'有点大，脖子鼓了两下':'咽下去了';
 const A=z<.12?lerp(c0,DN,ease(z/.12)):z<.32?lerp(DN,FUP,ease((z-.12)/.2)):z<.5?lerp(FUP,FOP,ease((z-.32)/.18)):z<1.5?FOP:lerp(FOP,UP,ease((z-1.5)/.4));body(s,A);
 s.k=z<.24?.2:z<.3?mix(.2,.72,ease((z-.24)/.06)):z<.56?.72:z<.64?mix(.72,0,ease((z-.56)/.08)):0;FG.cr=z<.24?1-ease(z/.2):0;if(z>=.24&&FG.st==1)FG.st=2;if(FG.st==2){FG.v=ease((z-.24)/.32);if(z>.6)FG.st=3}
 const y=Math.max(sin(PI*cl((z-.68)/.34)),.8*sin(PI*cl((z-1.08)/.34)));s.hc[1]+=4*y;s.gl=H-3*y;s.pf=.65*y;s.bl=Math.max(s.bl,.9*y);s.tail+=8*sin(PI*cl((z-.1)/.35));s.ex=.3;s.ey=-.2})};
const eat=()=>{const j=throwJ();const R=R0();const left=R?(R.n.length-1)*R.l-R.q-17:-9;seq.unshift(left>-2?eat:gulp);return j};
// ───── 踩住，撕开
let ft=null;const FX=37,put2=(s,k,lift=0)=>{s.feet=[[BX[0],H,0],[mix(BX[1],FX,k),H-lift,lift*1.3]]};
const footX=()=>L2W({p:[me.x,GY],sx:face,gl:H},[FX+3,0])[0];
const layDown=()=>{const a={...cur};return J(.75,(u,t,s)=>{msg='低头把它按到地上';body(s,lerp(a,reach(70,H-5),ease(t/.55)));GRIP(s);drag(s);s.ex=.5;s.ey=.8})};
const stamp=()=>J(.62,(u,t,s,dt)=>{const v=t/.3;msg=t<.3?'抬脚':'一脚踩住！';body(s,reach(70,H-5));GRIP(s);const up=sin(PI*cl(v));put2(s,ease(v),18*up);s.th+=-2*up;if(t>=.3&&t-dt<.3){const R=R0(),x=footX(),N=R.n.length,i=Math.round((N-1)*.62);R.foot={i,x:R.n[i].x};R.fx=x;crumbs(3,x)}if(t>.3){const R=R0(),z=(t-.3)/.32;R.foot.x=mix(R.foot.x,R.fx,.2);s.gl=H+1.5*sin(PI*cl(z*2));s.hit=[cl(z),FX]}});
const rip=()=>{let kB=null;return J(2.05,(u,t,s,dt)=>{const T1=1.35,R=R0(),A=reach(70,H-5),B={P:4,x:46,y:-92,R:8};let k;if(t<T1){const p=t/T1*3,i=Math.floor(p),z=p-i;k=mix(i*.3,Math.min(1,i*.3+.42),ease(z/.5))-(i<2?.1*ease((z-.6)/.4):0);msg=i<2?'嘴咬紧往上拽，脚下踩死':'再使劲……';k=cl(k);const av=R.foot?(R.foot.i*R.l-R.q)*1.07:99;for(let g=0;g<60;g++){body(s,lerp(A,B,k));const z=inBeak(s,1);if(k<=0||Math.hypot(z[0]-R.foot.x,z[1]-GY+1.6)<=av)break;k-=.02}kB={...cur};s.th+=1.2*sin(t/.02);s.hc[0]+=.9*sin(t/.021);s.bw=2;s.tail-=8*k}else{const z=t-T1;if(t-dt<T1&&R&&R.foot){const i=R.foot.i,n2=R.n.splice(i+1);const j=R.n[i];RP.push(mkRope([{...j},...n2],R.l,R.s0+i*R.l,{p0:-9,a:R.a*.55,cut0:1,cut1:R.cut1,foot:{i:0,x:R.foot.x}}));R.foot=null;R.cut1=1;R.a*=.45;crumbs(2,j.x)}msg='扯断了！';const b={P:-9,x:27,y:-115,R:-16};body(s,z<.12?lerp(kB,b,ease(z/.12)):lerp(HOLD,b,Math.exp(-(z-.12)/.2)*cos((z-.12)/.1)))}put2(s,1);GRIP(s);s.ex=.5;s.ey=t<T1?.7:.2})};
const keep=f=>()=>{const j=f(),st=j.step;j.step=(t,d)=>{const s=st.call(j,t,d);put2(s,1);const B=RP[1];if(B)B.a*=1-.25*d;return s};return j};
const eatHalf=()=>{const j=keep(()=>throwJ('先吃这半截'))(),R=R0(),left=(R.n.length-1)*R.l-R.q-17;seq.unshift(left>-2?eatHalf:keep(gulp));return j};
const second=()=>J(1.25,(u,t,s,dt)=>{const R=R0(),A=reach(FX+6,H-4);msg=t<.6?'低头，咬住脚下那半截':'松脚，叼起来';const g=.55;if(t<g)body(s,lerp(UP,A,ease(t/.5)));else body(s,lerp(A,HOLD,ease((t-g-.12)/.45)));s.k=t<.4?.3*ease(t/.3):mix(.3,.07,ease((t-.4)/.12));if(t>=g&&t-dt<g&&R){R.held=1;R.q=8;R.foot=null}const b=ease((t-g-.15)/.3);put2(s,1-b,10*sin(PI*b))});
const calm=(d,m)=>J(d,(u,t,s)=>{msg=m;body(s,UP)}),abs=Math.abs;

return{bodyOf(P,M,L,ct,wf){const a=WM.L0,b=WM.dir;WM.L0=L;WM.dir='head';const o=body2(P,M,1,ct,0,0,0,wf);WM.L0=a;WM.dir=b;return o},
FG,save(){if(FG.st!=1)return null;const at=[...FG.a];FG.st=0;let c0={...cur};job=null;seq=[()=>J(1.15,(u,t,s)=>{msg=t<.6?'“嘎！”一张嘴，青蛙掉了':'低头找了找';const U2={P:-6,x:33,y:-114,R:-12},LK={P:8,x:47,y:-97,R:24};body(s,t<.14?lerp(c0,U2,ease(t/.14)):t<.6?U2:lerp(U2,LK,ease((t-.6)/.3)));s.k=t<.09?mix(.2,.62,ease(t/.09)):t<.42?.62:mix(.62,0,ease((t-.42)/.14));s.pf=.5*ease(t*6)*ease((.7-t)*4);s.ex=.5;s.ey=t>.6?.7:0;if(t>.85)s.ro=14*sin((t-.85)*14)}),()=>calm(.5,'算了，接着溜达'),()=>{C.act='';return null}];return at},frogPlan(kind,X){SC=me.sc;FG.st=0;FG.v=0;const sd=me.x<X()?1:-1,tx=abs(L2W({p:[0,GY],sx:1,gl:H},[70,0])[0]),at=()=>inW(X()-sd*tx);cnt('青蛙');return[()=>sd!==face?flip(sd):null,()=>abs(at()-me.x)>30?walk(inW(at()-sd*22)):null,()=>abs(at()-me.x)>2?walk(at()):null,()=>sd!==face?flip(sd):null,()=>{cur={...UP};return bite(kind)},...(kind=='miss'?[]:[...(kind=='hold'?[()=>FG.st?lookR():null]:[]),()=>FG.st?down():null]),()=>{if(FG.st!=3)log('乌鸦扑空了，青蛙跑了');return calm(.6,'接着溜达')}]},
nip(dd){SC=me.sc;Object.assign(WM,{hole:0,em:0,stub:0,q:5,dir:'head',ct:1});RP=[];bits=[];log('乌鸦一口闷了条小蚯蚓');cnt('小蚯蚓');const d=dd||(me.x+face*95<20||me.x+face*95>ww-20?-face:face);return[()=>d!==face?flip(d):null,()=>{cur={...UP};return nip()},()=>{RP=[];return calm(.5,'接着溜达')}]},
miss(){SC=me.sc;Object.assign(WM,{hole:0,em:0,stub:0});RP=[];bits=[];return[()=>{cur={...UP};return tug(0)},()=>calm(.6,'算了，接着溜达')]},
plan(only,dd){const r=p=>Math.random()*100<p,kind=only||(r(Q.snap)?'snap':!r(Q.live)?'dead':r(Q.stomp)?'stomp':'shake');SC=me.sc;Object.assign(WM,{hole:0,em:0,D:0,q:9,a:0,stub:0,ct:1,back:0,st:0,L0:Q.len*50,dir:Math.random()<.5?'head':'tail'});RP=[];bits=[];log('乌鸦拽出一条蚯蚓');cnt('蚯蚓');const d=dd||(me.x+face*95<20||me.x+face*95>ww-20?-face:face);
 const o=[()=>d!==face?flip(d):null,()=>{cur={...UP};return tug(kind)}];if(kind=='shake')o.push(()=>watch(1.5,'蚯蚓劲很大，把头拽得一歪一歪'),...Array.from({length:Q.sets},(_,i)=>()=>shakeJ(i,Q.sets)),()=>watch(.5,'不动了'),()=>peek('歪头确认一下'),eat);
 else if(kind=='dead')o.push(()=>watch(.5,'软塌塌挂着'),()=>peek('歪头看看，不动了'),eat);else if(kind=='snap')o.push(()=>watch(.6,'嘴里只剩半截'),lookHole,eat);
 else o.push(()=>watch(1.1,'还挺有劲，换个办法'),layDown,stamp,rip,eatHalf,second,eat);o.push(()=>{WM.hole=0;RP=[];return calm(.8,'接着溜达')});return o},
get on(){return WM.hole||RP.length||bits.length||WM.stub>0},step(d,s){if(s){WM.bk=d2=>beakAt(s,d2);if(FG.st){FG.a=beakAt(s,2);FG.b=beakAt(s,BKL*.86)}}if(!this.on)return;const f=F;use(SC);wormStep(d);use(f)},reset(){WM.hole=0;WM.stub=0;RP=[]},
draw(){if(!this.on||!WM.bk||!scr[SC])return'';const f=F;use(SC);const h=wormDraw()+bitsDraw(),o=g2(OX,OY,`<g clip-path="url(#flc)">${h}</g>`),c=`<clipPath id="flc"><rect x="-200" y="-400" width="${ww+400}" height="${GY+400}"/></clipPath>`;use(f);return c+o}}})();
const Hide=(()=>{const Q={digs:3,rakes:3,pats:2,neck:64},H1={on:0,r:0,w:0,s:0,keep:0,at:0};
const Sd={x:0,y:0,st:0,q:.9,vx:0,vy:0,k:1},Hl={x:0,d:0,m:0,cv:0,fl:0,op:0,al:1,n:0};let bits=[];// st 0 地上 1 嘴里 2 坑里 3 没了
const crumbs=(x,k,dir=0,v=1)=>{for(let i=0;i<k;i++)bits.push({x:x+rnd(-3,3),y:GY-1,vx:(dir*rnd(20,70)+rnd(-22,22))*v,vy:-rnd(30,95)*v,r:rnd(.6,1.4),t:0})};
function wstep(d){if(Hl.op){Hl.cv=Math.max(0,Hl.cv-d*5);if(Hl.cv<=0)Hl.op=0}if(Hl.fade){Hl.al=Math.max(0,Hl.al-d/2.5);if(!Hl.al)clear()}if(Hl.gr){Hl.gr+=d;if(Hl.gr>7&&(Hl.m=Math.max(0,Hl.m-d/12))<=0)clear()}if(Hl.back>0&&(Hl.back-=d)<=0){Hl.back=0;Hl.op=0;Hl.busy=0;Hl.cv=.01}if(Hl.cv>0&&Hl.cv<1&&!Hl.busy&&!Hl.op&&H1.on)Hl.cv=Math.min(1,Hl.cv+d*1.6);for(const b of bits){b.t+=d;b.vy+=700*d;b.x+=b.vx*d;b.y+=b.vy*d;if(b.y>GY-1){b.y=GY-1;b.vy*=-.2;b.vx*=.55}}bits=bits.filter(b=>b.t<1.6)}
const seedPos=s=>{if(Sd.st==1){const p=inBeak(s,Sd.q);Sd.x=p[0];Sd.y=p[1]}};
function draw2(){let a='',b='';const x=Hl.x,m=Hl.m,cv=Hl.cv,rw=1-.42*(Hl.rn||0);
 // 坑：挖出来的土堆在两边，中间凹一点；盖上以后是一个小鼓包
 if(m>.02){const h=(3.1*m*(1-cv)+4.1*cv)*(1-.86*Hl.fl)*rw,w=(8.5+3*m)*(1+.4*Hl.fl)*(2-rw)**.4;const mid=mix(-.6*m,1,cv);a+=`<g opacity="${Hl.al.toFixed(2)}"><path d="M${n(x-w)} ${GY+1}C${n(x-w*.7)} ${n(GY-h*.6)} ${n(x-w*.52)} ${n(GY-h)} ${n(x-w*.3)} ${n(GY-h*mix(.75,1,cv))}Q${n(x)} ${n(GY-h*mid*1.12)} ${n(x+w*.3)} ${n(GY-h*mix(.75,1,cv))}C${n(x+w*.52)} ${n(GY-h)} ${n(x+w*.7)} ${n(GY-h*.6)} ${n(x+w)} ${GY+1}Z" fill="#7a5236" stroke="#5b3a25" stroke-width=".7" stroke-linejoin="round"/>`;for(const[u,v,r]of[[-.55,.42,.75],[-.2,.62*mix(.3,1,cv),.6],[.25,.66*mix(.3,1,cv),.8],[.58,.4,.6]])a+=`<circle cx="${n(x+u*w)}" cy="${n(GY-h*v)}" r="${(r*(1-.5*Hl.fl)).toFixed(2)}" fill="#9a6d49"/>`;a+='</g>'}
 if(Sd.st<3&&!(Sd.st==2&&cv>.75)){const s=`<circle cx="${n(Sd.x)}" cy="${n(Sd.y)}" r="${n(2.7*Sd.k)}" fill="${Sd.l?'#a98f63':'#8a4f2a'}" stroke="${Sd.l?'#6b5632':'#4f2c14'}" stroke-width=".7"/><circle cx="${n(Sd.x-.8)}" cy="${n(Sd.y-.9)}" r=".65" fill="#C98E5E"/>`;if(Sd.st==2)a=s+a;else b+=s}
 return[b+a,bits.map(b=>`<circle cx="${n(b.x)}" cy="${n(b.y)}" r="${n(b.r)}" fill="#7d5638" opacity="${cl((1.6-b.t)*3).toFixed(2)}"/>`).join('')]}
const HOLD={P:-3,x:37,y:-109,R:2},grip=s=>{if(Sd.st==1&&!(s.k>.06))s.k=.06};
const to=(A,d,txt,f)=>{const a={...cur};return J(d,(u,t,s,dt)=>{msg=txt;body(s,lerp(a,A,ease(u)));grip(s);f&&f(s,u,t,dt)})};
const calm=(d,m)=>J(d,(u,t,s)=>{msg=m;body(s,Sd.st==1?HOLD:UP);grip(s)});
const pickUp=()=>{const lx=lxOf(Sd.x),A=reach(lx,H-4);return J(.95,(u,t,s,dt)=>{msg='捡起一颗种子';body(s,t<.42?lerp(UP,A,ease(t/.4)):lerp(A,HOLD,ease((t-.52)/.4)));s.k=t<.42?.34*ease(t/.3):mix(.34,.06,ease((t-.42)/.1));s.ey=.7*(t<.5);if(t>=.5&&t-dt<.5){Sd.st=1;Sd.q=.93}})};
// 看看左右，再抬眼看一下屏幕外的你
const wary=(txt,you)=>{const D=you?2.5:1.5,a={...cur};return J(D,(u,t,s)=>{msg=txt;const K=[[0,0],[.1,-1],[.3,-1],[.38,1],[.58,1],[.66,0],[1,0]];let y=0;for(let i=1;i<K.length;i++)if(u<=K[i][0]){y=mix(K[i-1][1],K[i][1],ease((u-K[i-1][0])/(K[i][0]-K[i-1][0])));break}body(s,lerp(lerp(a,HOLD,ease(u*6)),{P:4,x:39,y:-102,R:4},ease(u*7)*ease((1-u)*7)));s.ps=(y>0?74:58)*y;s.ex=.5;s.bw=1.5;grip(s);if(you&&u>.66){const v=ease((u-.68)/.08)*ease((1-u)/.06);s.ps=46*v;s.ro=-10*v;s.ex=0;s.ey=-.1;s.ll=.35*v;msg='瞟你一眼：没在看吧？'}})};
const carry=x1=>{const j=walk(x1),st=j.step;j.step=(t,d)=>{const s=st.call(j,t,d);msg='叼着找个地方';s.hc[1]+=1;grip(s);s.pf=.1;return s};return j};
// 坑在嘴前面 LX 处
const LX=62,holeAt=()=>L2W({p:[me.x,GY],sx:face,gl:H},[LX,0])[0];
// 先把种子放在旁边，啄坑
const setDown=()=>{const A=reach(LX+15,H-4);Hl.x=holeAt();return J(.85,(u,t,s,dt)=>{msg='先放在旁边';body(s,t<.42?lerp(HOLD,A,ease(t/.42)):lerp(A,reach(LX,H-22),ease((t-.5)/.35)));grip(s);if(t>.42)s.k=.3*(1-ease((t-.5)/.2));if(t>=.46&&t-dt<.46){Sd.st=0;Sd.y=GY-2.7;Sd.x=L2W({p:[me.x,GY],sx:face,gl:H},[LX+15,0])[0]}s.ey=.8})};
const dig=()=>{const N=Q.digs,a={...cur},D=.46;return J(N*D+.15,(u,t,s,dt)=>{const i=Math.min(N-1,Math.floor(t/D)),z=(t-i*D)/D,up=reach(LX,H-24),dn=reach(LX,H+1.5);msg='啄个小坑';const k=z<.3?1-Math.pow(1-z/.3,2)*1:1;const v=t>N*D?0:z<.34?0:z<.46?Math.pow((z-.34)/.12,2):z<.62?1:1-ease((z-.62)/.38);const B=lerp(up,dn,v);body(s,i==0&&z<.34?lerp(a,B,ease(z/.34)):B);s.ey=.9;s.k=.05;const h=D*(i+.46);if(t>=h&&t-dt<h){Hl.m=(i+1)/N;crumbs(Hl.x,5);s.hit=[0,LX]}if(z>=.46&&z<.8)s.hit=[(z-.46)/.34,LX];if(z>.46&&z<.62){const w=(z-.46)/.16;s.hc[0]+=2.2*sin(w*2*PI);s.R+=5*sin(w*2*PI)}})};
// 叼起种子，按进坑里，往下顶两下
const putIn=()=>{const a={...cur},P1=reach(LX+15,H-4),up=reach(LX,H-20),dn=reach(LX,H-1);return J(2.05,(u,t,s,dt)=>{let A;if(t<.35){A=lerp(a,P1,ease(t/.33));msg='叼起种子'}else if(t<.75)A=lerp(P1,up,ease((t-.4)/.33));else if(t<1)A=lerp(up,dn,ease((t-.75)/.22));else{const z=(t-1)/.85,v=Math.abs(sin(z*2*PI))*.32;A=lerp(dn,up,z<1?v:0);msg='塞进坑里，往下顶两下'}body(s,A);s.ey=.9;s.k=t<.3?.3*ease(t/.25):t<.4?mix(.3,.06,ease((t-.3)/.1)):t<1?.06:.05;if(t>=.38&&t-dt<.38){Sd.st=1;Sd.q=.95}if(t>=1&&t-dt<1){Sd.st=2;Sd.x=Hl.x;Sd.y=GY-1.2}if(t>1.05&&t<1.85){const z=(t-1)/.85;Sd.y=GY-mix(1.2,-1.4,z);if(Math.abs(sin(z*2*PI))<.12&&t-dt<1.9&&Math.random()<.2)crumbs(Hl.x,1)}})};
// 用嘴横着扒土
const rake=()=>{const N=Q.rakes,a={...cur},D=.56;return J(N*D,(u,t,s,dt)=>{msg='用嘴把土扒过来盖上';const i=Math.min(N-1,Math.floor(t/D)),z=(t-i*D)/D,far=i%2?LX-14:LX+15,sg=i%2?1:-1,A0=reach(far,H-15),A1=reach(far,H-1.5),A2=reach(LX-sg*-1,H-2),A=z<.25?lerp(i?reach(LX,H-14):a,A0,ease(z/.25)):z<.36?lerp(A0,A1,ease((z-.25)/.11)):z<.7?lerp(A1,A2,ease((z-.36)/.34)):lerp(A2,reach(LX,H-14),ease((z-.7)/.3));body(s,A);s.k=.04;s.ey=.9;s.ro=14*sg*sin(PI*cl((z-.3)/.45));if(z>.38&&z<.68&&Math.random()<dt*40)crumbs(mix(Hl.x+(far-LX)*S,Hl.x,(z-.36)/.34),1,sg*face,.7);if(z>.4)Hl.cv=Math.max(Hl.cv,(i+ease((z-.4)/.3))/N)},()=>{Hl.cv=1;Sd.st=2})};
const pat=()=>{const N=Q.pats;if(!N)return null;const D=.3,a={...cur},up=reach(LX,H-17,0,70),dn=reach(LX,H-8.5,0,70);return J(N*D+.1,(u,t,s,dt)=>{msg='拍实';const z=(t%D)/D,v=t>N*D?0:sin(PI*z);body(s,lerp(t<D*.5?lerp(a,up,ease(t/D*2)):up,dn,v));s.ey=.9;Hl.sq=v;const h=D*(Math.floor(t/D)+.5);if(t>=h&&t-dt<h)crumbs(Hl.x,2,0,.6)})};
const admire=()=>{const a={...cur};return J(1.5,(u,t,s)=>{msg='歪头看看，藏好了';const k=ease(u*5)*ease((1-u)*4);body(s,lerp(lerp(a,UP,ease(u*4)),{P:7,x:47,y:-97,R:22},k));s.ro=34*k*(u<.5?1:mix(1,-1,ease((u-.45)/.15)));s.ps=16*k;s.ey=.5*k})};
const digUp=()=>{const N=2,a={...cur},D=.5;return J(N*D+.1,(u,t,s,dt)=>{msg='就是这儿，扒开';const i=Math.min(N-1,Math.floor(t/D)),z=(t-i*D)/D,sg=i%2?-1:1,A0=reach(LX,H-14),A1=reach(LX,H-1),A2=reach(LX+13*sg,H-5),A=z<.3?lerp(i?A0:a,A1,ease(z/.3)):z<.65?lerp(A1,A2,ease((z-.3)/.35)):lerp(A2,A0,ease((z-.65)/.35));body(s,A);s.ey=.9;if(z>.3&&z<.65){if(Math.random()<dt*45)crumbs(Hl.x,1,sg*face,1);Hl.cv=Math.min(Hl.cv,1-(i+ease((z-.3)/.35))/N)}},()=>{Hl.cv=0;Sd.st=2;Sd.x=Hl.x;Sd.y=GY-1.5})};
const takeOut=()=>{const A=reach(LX,H-2),a={...cur};return J(.95,(u,t,s,dt)=>{msg='找到了！';body(s,t<.35?lerp(a,A,ease(t/.33)):lerp(A,HOLD,ease((t-.45)/.4)));s.k=t<.35?.3*ease(t/.25):mix(.3,.06,ease((t-.35)/.1));if(t>=.42&&t-dt<.42){Sd.st=1;Sd.q=.95;crumbs(Hl.x,4)}})};
const toss=()=>{const DN={P:0,x:41,y:-103,R:6},UPB={P:-12,x:21,y:-117,R:-34},FW={P:0,x:44,y:-112,R:-20};return J(1.25,(u,t,s)=>{msg=t<.45?'头一甩，松口，嘴往前一套':'咽下去';const A=t<.14?lerp(HOLD,DN,ease(t/.14)):t<.27?lerp(DN,UPB,ease((t-.14)/.13)):t<.41?lerp(UPB,FW,ease((t-.27)/.14)):lerp(FW,UP,ease((t-.6)/.5));body(s,A);s.k=t<.24?.06:t<.3?mix(.06,.6,ease((t-.24)/.06)):t<.38?.6:.6*(1-ease((t-.38)/.07));if(t>.27)Sd.q=mix(.93,.05,ease((t-.27)/.13));if(t>.42)Sd.st=3;const y=sin(PI*cl((t-.5)/.3));s.hc[1]+=3*y;s.pf=.4*y;s.bl=Math.max(s.bl,.85*y)})};
const alarm=()=>{const a={...cur};return J(.9,(u,t,s)=>{msg='谁动了我的种子？';const k=ease(u*6)*ease((1-u)*5);body(s,lerp(lerp(a,UP,ease(u*5)),{P:8,x:49,y:-95,R:26},k));s.ex=.9;s.ey=.6*k;s.pf=.4*k;s.ro=14*k*sin(t*7)})};
// 瞪你一眼，叫两声
const glare=N=>{const a={...cur};return J(1.1+.42*N,(u,t,s)=>{const D=1.1+.42*N,v=ease(t/.22)*ease((D-t)/.25);msg='瞪你一眼：别动我的东西';body(s,lerp(a,{P:2,x:38,y:-106,R:4},ease(t/.3)));s.ps=44*v;s.ll=.3*v;s.pf=.5*v;s.bw=2.5*v;const c=(t-.5)/.42,i=Math.floor(c);if(c>=0&&i<N){const z=c-i;s.k=.9*ease(z/.2)*(1-ease((z-.55)/.25));s.hc[0]+=4*s.k;s.tail-=5*s.k}})};
// 站上去，两脚交替踩平
const onTop=()=>{wm='站到土包上';return walk(Hl.x+S*.5)};
const stomp=()=>{const N=8,D=.27;return J(N*D+.25,(u,t,s,dt)=>{msg='两只脚换着踩，踩平它';body(s,{P:5,x:41,y:-101,R:18});s.ey=.9;s.pf=.3;const h=9*(1-.86*Hl.fl),i=Math.floor(t/D),z=(t-i*D)/D,on=i<N;const lift=on?(z<.62?sin(PI*z/.62*.5)*16:16*(1-Math.pow((z-.62)/.2,2))):0,L=Math.max(0,z<.82?lift:0);s.gl=H;s.p=[me.x,GY-h*S];s.feet=[0,1].map(j=>[[-2,13][j],H-(on&&j==i%2?L:0),on&&j==i%2?L*1.2:0]);const dn=on&&z>.8?sin(PI*(z-.8)/.2):0;s.by=0;s.th+=(i%2?1:-1)*2.2*(on?sin(PI*z):0);s.hc[1]+=3*dn;s.tail+=5*dn;const q0=D*(i+.82);if(on&&t>=q0&&t-dt<q0){Hl.fl=(i+1)/N;crumbs(Hl.x,4,i%2?1:-1,.8)}},()=>{Hl.fl=1;Sd.st=3;Hl.fade=1;H1.on=0;log('小土包被踩平了，种子也没了')})};

function clear(){Object.assign(Hl,{m:0,cv:0,fl:0,op:0,al:1,n:0,fade:0,busy:0,req:0,gr:0,back:0});if(Sd.st!=1)Sd.st=3;H1.on=0}
Sd.st=3;const DX=S*(LX-6.5),okH=h=>h>60&&h<ww-60&&Math.abs(h-ww/2)>75&&!Nt.inP(h)&&!plants.some(p=>p.sc===F&&Math.abs(PM.pos(p)[0]-h)<75);
const spotH=x0=>{for(let i=0;i<30;i++){const d=i%2?-face:face,x1=x0+d*rnd(60,90+i*8);if(x1>30&&x1<ww-30&&okH(x1+d*DX))return[x1,d]}return null};
const atHole=()=>{const d=Hl.x>ww/2?(Hl.x-DX>me.x?1:me.x>Hl.x+DX&&Hl.x+DX<ww-26?-1:1):(me.x>Hl.x+DX?-1:Hl.x-DX>26?1:-1);return[Hl.x-d*DX,d]};
return{H:H1,Hl,Sd,clear,get busy(){return Hl.m>0||Sd.st<3},live:()=>H1.on&&!Hl.op&&!Hl.busy&&!Hl.fade,
can:()=>E.veg&&!H1.on&&!(Hl.m>0)&&Sd.st==3&&PM.alive(me.sc)<2&&seeds.some(s=>s.stuck&&!s.wall&&!s.end&&!s.gone&&!s.toy&&!s.dark&&s.sc===me.sc),
plan(){const L=seeds.filter(s=>s.stuck&&!s.wall&&!s.end&&!s.gone&&!s.toy&&!s.dark&&s.sc===me.sc).sort((a,b)=>Math.abs(a.x-me.x)-Math.abs(b.x-me.x)),g=S*(66-6.5);let sd=null,x0=0,d=1,sp=null;for(const s of L.slice(0,8)){for(const e of[s.x>=me.x?1:-1,s.x>=me.x?-1:1]){const x=s.x-e*g;if(x>28&&x<ww-28){sd=s;x0=x;d=e;break}}if(sd)break}if(!sd)return[];
 const ab=()=>{seq=[];return null};
 return[...goSide(x0,d,'看中一颗种子'),()=>{if(!seeds.includes(sd)||sd.end||sd.gone)return ab();sp=spotH(me.x);if(!sp)return ab();sd.gone=sd.dead=1;Object.assign(Hl,{sc:me.sc,m:0,cv:0,fl:0,op:0,al:1,n:0,fade:0,busy:0,req:0,gr:0,back:0});Object.assign(Sd,{st:0,q:.9,k:1,x:sd.x,y:GY-2.7,l:sd.l});cur={...UP};log('乌鸦叼起一颗种子，想藏起来');return pickUp()},()=>wary('左右看看有没有人',0),()=>sp[1]!==face?(()=>{const j=flip(sp[1]),st=j.step;j.step=(t,q0)=>{const s=st.call(j,t,q0);grip(s);return s};return j})():null,()=>carry(sp[0]),()=>wary('再确认一遍',1),setDown,dig,putIn,rake,()=>{Object.assign(H1,{on:1,r:0,w:0,s:0,keep:Math.random()<.3,at:clk+rnd(50,200)});log('乌鸦把种子埋好了');cnt('藏种子');return pat()},admire,()=>wary('装作什么都没发生',0),()=>{C.big=clk;return null}]},
// 还记得：回来挖出来吃
back(){H1.keep=0;const[x,d]=atHole();return[...goSide(inW(x),d,'走回来找'),()=>{if(!H1.on){seq=[];return null}Hl.busy=1;const j=admire(),f=j.step;j.step=(t,q0)=>{const s=f.call(j,t,q0);msg='歪头想想，是这儿吧';return s};return j},digUp,takeOut,()=>{H1.on=0;log('乌鸦记得藏在哪，挖出来吃了');return toss()},()=>{Hl.fade=1;return null}]},
// 你点开土包
poke(){if(!H1.on||Hl.m<.9||Hl.cv<.98||Hl.op||Hl.busy||Hl.fade||Sd.st!=2)return false;const f=F;use(Hl.sc);Hl.op=1;Hl.busy=1;Sd.x=Hl.x;Sd.y=GY-1.6;crumbs(Hl.x,8,1,1.1);crumbs(Hl.x,8,-1,1.1);use(f);if(!E.crow||Rite.on||C.off||resting)Hl.back=10;else{Hl.n++;Hl.req=1;log('小土包被挖开了')}return true},
cover(){const last=Hl.n>=3,[x,d]=atHole();return[...goSide(inW(x),d,'乌鸦急忙赶过来'),()=>{cur={...UP};return alarm()},rake,pat,...(last?[()=>glare(1),onTop,stomp,()=>{const a={...cur};Hl.req=0;return J(1,(u,t,s)=>{msg='踩平了，这地方不要了';body(s,lerp(a,UP,ease(u*3)));s.p=[me.x,GY];s.ro=14*sin(PI*u)})}]:[()=>{Hl.req=0;Hl.busy=0;return glare(Hl.n)}])]},
abort(){if(!H1.on&&(Sd.st<3)){const x=Sd.st==2?Hl.x:Sd.x;if(Sd.st==1||Sd.st==0||Sd.st==2)seeds.push({sc:Hl.sc,x:Math.max(3,Math.min(scr[Hl.sc].w-3,x)),y:Sd.st==1?Math.min(Sd.y,scr[Hl.sc].h-1):scr[Hl.sc].h,vx:0,vy:0,l:Sd.l,g:0,fall:30,ph:rnd(0,6),age:0,r:0,from:null,stuck:Sd.st==1?0:1,wall:0});Sd.st=3;if(Hl.m>0)Hl.fade=1}else if(H1.on&&Sd.st==1)Sd.st=3,H1.on=0,Hl.fade=1},
grow(){H1.on=0;Sd.st=3;Hl.gr=1},lose(){H1.on=0;Sd.st=3;Hl.fade=1},put(sc,x,l,o){clear();Object.assign(Hl,{sc,x,m:1,cv:1,n:o.n||0});Object.assign(Sd,{st:2,x,y:scr[sc].h-1.2,k:1,l});Object.assign(H1,{on:1,r:o.r||0,w:o.w||0,s:o.s||0,keep:!!o.keep,at:clk+rnd(30,150)})},
hit(x,y){const s=scr[Hl.sc];return!!s&&H1.on&&Hl.m>.9&&Hl.cv>.98&&!Hl.busy&&Math.abs(x-s.x0-Hl.x)<15&&y>s.y0+s.h-13&&y<=s.y0+s.h+2},
seed(s){if(Sd.st==1)seedPos(s)},step(d){if(Hl.sc==null)return;const f=F;use(Hl.sc);wstep(d);use(f)},draw(){if(Hl.sc==null||!scr[Hl.sc]||!(Hl.m>0)&&Sd.st>2&&!bits.length)return['',''];const f=F;use(Hl.sc);const r=draw2(),o=[g2(OX,OY,`<g clip-path="url(#hlc)">${r[0]}</g>`)+`<clipPath id="hlc"><rect x="-200" y="-400" width="${ww+400}" height="${GY+400}"/></clipPath>`,g2(OX,OY,r[1])];use(f);return o},holding:()=>Sd.st==1}})();