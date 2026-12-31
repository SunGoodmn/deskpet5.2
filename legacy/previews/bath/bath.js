const DEF={smin:3.2,smax:6.5,thk:9,inT:30,tmin:60,tmax:120,outT:60,ff:5,rounds:0,vol:100,high:100,len:3,sub:33,wetT:40,speed:1,zoom:2,neck:64,joy:100,end:0},Q={...DEF};
const SD=[['smin','水坑最窄',2.6,6,.1,v=>v.toFixed(1)+' 厘米'],['smax','水坑最宽',3,10,.1,v=>v.toFixed(1)+' 厘米'],['thk','水坑画多厚',5,20,.5,v=>(v/50).toFixed(2)+' 厘米'],['inT','多久铺开',10,60,1,v=>v+' 秒'],['tmin','最少停留',30,180,5,v=>v+' 秒'],['tmax','最多停留',30,240,5,v=>v+' 秒'],['outT','多久干掉',20,120,5,v=>v+' 秒'],['ff','乌鸦不在时水坑快进（预览用）',1,10,1,v=>v>1?v+' 倍':'不快进'],['rounds','洗几轮',0,5,1,v=>v?v+' 轮':'随机 2–3 轮'],['len','一轮多长',2,5,.1,v=>v.toFixed(1)+' 秒'],['sub','身子沉多深',18,36,1,v=>(v/50*.45).toFixed(2)+' 厘米'],['vol','水花多少',30,220,10,v=>v+'%'],['high','水花多高',50,170,5,v=>v+'%'],['wetT','湿多久才干（预览用）',8,120,4,v=>v+' 秒'],['speed','播放速度',.2,2,.1,v=>'× '+v.toFixed(1)],['zoom','画面放大',1,4,.1,v=>v.toFixed(1)+' 倍']];
try{const o=JSON.parse(localStorage.getItem('bath2')||'{}');for(const k in DEF)if(typeof o[k]===typeof DEF[k]&&k!=='speed')Q[k]=o[k]}catch{}
const save=()=>{try{localStorage.setItem('bath2',JSON.stringify(Q))}catch{}};
q('sl').innerHTML=SD.map(d=>`<label for="${d[0]}"><span>${d[1]}</span><output id="${d[0]}o"></output><input id="${d[0]}" type="range" min="${d[2]}" max="${d[3]}" step="${d[4]}"></label>`).join('');
const sync=()=>{for(const d of SD){q(d[0]).value=Q[d[0]];q(d[0]+'o').textContent=d[5](Q[d[0]])}document.querySelectorAll('[data-e]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.e==Q.end))};for(const d of SD)q(d[0]).oninput=e=>{Q[d[0]]=+e.target.value;if(d[0]=='zoom')fit();sync();save()};
let snap=null,ww=400,hh=180,run=!matchMedia('(prefers-reduced-motion: reduce)').matches,msg='',seq=[],only=0;var wm='走到水坑边上';
const cT=1e9;
/*POSE*/
/*WALK*/
/*MOVE*/
const wrapF=(j,txt)=>{const st=j.step;j.step=(t,d)=>{const s=st.call(j,t,d);msg=txt;return s};return j};
// ───── 水坑：平底贴死屏幕底边，只有上沿是弧的；自己计时，不管乌鸦在不在
const Pd={x:0,g:0,st:0,t:0,w:4,h:11,dur:90,a:[0,0,0],rp:[],ph:0};// st 0 没有 1 铺开 2 停着 3 变干
const HT=()=>Pd.h*Math.min(1,Math.pow(Pd.g,.55)),RX=()=>Pd.w*25*(Pd.g<1?1-Math.pow(1-Pd.g,1.6):1),RY=()=>HT()*.55,WY=()=>GY-HT()*.52;
const inP=x=>Pd.g>.05&&Math.abs(x-Pd.x)<RX()*.97;
function newPool(x){const lo=Math.min(Q.smin,Q.smax),hi=Math.max(Q.smin,Q.smax);Pd.w=lo+(hi-lo)*(Math.random()+Math.random())/2;Pd.h=Q.thk*mix(.88,1.12,(Pd.w-lo)/Math.max(.1,hi-lo));Pd.dur=mix(Math.min(Q.tmin,Q.tmax),Math.max(Q.tmin,Q.tmax),Math.random());Pd.a=[rnd(0,6),rnd(0,6),rnd(-.16,.16)];Pd.g=0;Pd.t=0;Pd.st=1;Pd.rp=[];Pd.x=x??0}
// 上沿：中间平、两头薄薄地收到底边。c 只取水线以下那一层
const rim=u=>{const v=cl((1-Math.abs(u)**2.4));return Math.pow(v,.62)*(1+(.07*sin(u*4.2+Pd.a[0])+.05*sin(u*8.5+Pd.a[1]))*v)*(1+Pd.a[2]*u)};
function pool(k=1,front=0,open=0){const rx=RX()*k,h=HT()*(k<1?mix(.45,1,k)*k**.35:1),N=48,W0=WY();let d='';for(let i=0;i<=N;i++){const a=-cos(PI*i/N),y=GY-h*rim(a);d+=(i?'L':'M')+n(Pd.x+a*rx)+' '+(front?Math.max(y,W0):y).toFixed(2)}return open?d:d+`V${GY+2}H${n(Pd.x-rx)}Z`}
const ripple=(x,r=14,a=.8)=>{if(inP(x)&&Math.abs(x-Pd.x)<RX()*.86&&Pd.rp.length<40)Pd.rp.push({x,r,a,t:0})};
function poolStep(d,k=1){Pd.ph+=d*.35;const e=d*k;if(Pd.st==1&&(Pd.g+=e/Q.inT)>=1){Pd.g=1;Pd.st=2;Pd.t=0}else if(Pd.st==2&&(Pd.t+=e)>=Pd.dur)Pd.st=3;else if(Pd.st==3&&(Pd.g-=e/Q.outT)<=0){Pd.g=0;Pd.st=0}for(const r of Pd.rp)r.t+=d;Pd.rp=Pd.rp.filter(r=>r.t<1)}
function poolBack(){if(Pd.g<.01)return'';const h=HT(),rx=RX(),o=n(Math.min(1,Pd.g*6));let s=`<g opacity="${o}"><path d="${pool()}" fill="#7FB2CC" fill-opacity=".66"/><path d="${pool(.8)}" fill="#5E97B6" fill-opacity=".28"/><path d="${pool(.52)}" fill="#4A84A6" fill-opacity=".24"/>`;
 for(const[a,b,y]of[[-.6,-.34,.5],[-.2,-.09,.74],[.34,.62,.56],[.06,.19,.8]])s+=`<path d="M${n(Pd.x+rx*a+1.5*sin(Pd.ph*2+a*9))} ${n(GY-h*y)}H${n(Pd.x+rx*b+1.5*sin(Pd.ph*2+b*7))}" stroke="#EAF7FC" stroke-width=".8" stroke-linecap="round" opacity=".7"/>`;
 return s+rips(0)+`<path d="${pool(1,0,1)}" fill="none" stroke="#E3F3F9" stroke-width=".7" opacity=".8"/></g>`}
function rips(front){let s='';const cy=WY(),ry=RY(),rx=RX();for(const r of Pd.rp)for(const q0 of[0,.22]){const u=(r.t-q0)/(1-q0);if(u<=0)continue;const R0=2+r.r*Math.pow(u,.7),c=cl(1-Math.abs(r.x-Pd.x)/rx),m=Math.min(R0,Math.max(2,rx-Math.abs(r.x-Pd.x)));const h=Math.min(ry*.75,m*.24);s+=`<path d="M${n(r.x-m)} ${n(cy)}A${n(m)} ${n(h)} 0 0 ${front?0:1} ${n(r.x+m)} ${n(cy)}" fill="none" stroke="#EFF9FD" stroke-width="${(.9*(1-u)+.2).toFixed(2)}" opacity="${((1-u)*r.a).toFixed(2)}"/>`}return s}
function poolFront(){if(Pd.g<.02)return'';const o=n(Math.min(1,Pd.g*6));const cx=snap?snap.p[0]:Pd.x,st=[[0,0],[.22,.78],[.78,.78],[1,0]].map(([o,a])=>`<stop offset="${o}" stop-color="#74AAC6" stop-opacity="${a}"/>`).join('');return`<g opacity="${o}"><linearGradient id="pg" gradientUnits="userSpaceOnUse" x1="${n(cx-68)}" x2="${n(cx+62)}" y1="0" y2="0">${st}</linearGradient><path d="${pool(1,1)}" fill="url(#pg)"/>${rips(1)}</g>`}
// 水片：翅膀拍下去掀起来的一片，边缘散成水珠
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
 q('wd').innerHTML=sheets()+m+`<path d="${a}" fill="#86B9D2" fill-opacity=".9" stroke="#EAF6FB" stroke-width=".35"/><path d="${h}" fill="#fff" opacity=".85"/>`;q('ws').innerHTML=sp}
// 身上某点（乌鸦局部坐标，跟着身体转）→ 屏幕
const TBw=(s,p)=>{const A=s.th/DEG,x=p[0]-5,y=p[1]+36;return L2W(s,[5+x*cos(A)-y*sin(A),-36+x*sin(A)+y*cos(A)])},HDw=(s,f,u)=>{const y=(s.ps||0)/DEG,v=rot2([f*cos(y),u],(s.R||0)/DEG);return L2W(s,[s.hc[0]+v[0],s.hc[1]+v[1]])};
// ───── 动作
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
const hopOut=()=>{const d=Pd.x+RX()+46<ww-20&&(face>0||Pd.x-RX()-46<20)?1:-1;if(d!==face){seq.unshift(hopOut);return flip(d)}burst(me.x,WY(),16,0,60,260,1.3);ripple(me.x,40);return flutterTo(Pd.x+d*(RX()+40),GY,'跳出水坑')};
// 猛抖：从头往尾巴传过去，水珠甩一圈
const shakeOff=()=>J(1.15,(u,t,s,dt)=>{msg='猛抖一下，把水甩掉';const e=ease(u*6)*ease((1-u)*4),g=c=>ease((u-c)*7)*ease((c+.55-u)*7);body(s,{P:mix(-2.5,6,e),x:mix(36,40,e),y:mix(-110,-103,e),R:mix(0,8,e)});s.gl=H-7*e;s.feet=BX.map((b,i)=>[b+(i?4:-4)*e,s.gl,0]);s.pf=1.25*e;s.ro=34*g(0)*sin(t*74);s.ps=26*g(0)*sin(t*74+.6);s.th+=3.4*g(.12)*sin(t*70);s.tail+=13*g(.3)*sin(t*66);s.ts=mix(14,58,e);s.ll=e;s.lift=9*g(.12)*Math.abs(sin(t*35));
 if(e>.5&&per(t,dt,44)){const c=u<.35?HDw(s,rnd(-10,20),rnd(-20,10)):TBw(s,u<.62?[rnd(-40,34),rnd(-90,-34)]:[rnd(-95,-50),rnd(-40,-18)]);burst(c[0],c[1],5,rnd(-90,90),30,rnd(200,330),1.1)}if(e>.6&&per(t,dt,12)){const c=TBw(s,[rnd(-40,30),-60]);mist(c[0],c[1],.7)}wet=Math.max(.72,wet-dt*.3)});
const stay=(d,txt)=>J(d,(u,t,s)=>{msg=txt;body(s,UP)});
let endK=1;
function ending(){endK=Q.end||(Math.random()<.5?1:2);dry=1;const R0=me.x>=Pd.x?1:-1;
 if(endK==1){const d=R0;seq=[()=>d!==face?flip(d):null,()=>wrapF(fly(d>0?ww+110:-110,40,'out'),'飞走了，一路滴水'),()=>gone(1.6)];return null}
 const d=R0,x1=me.x+d*Math.min(120,Math.max(50,Math.abs((d>0?ww:0)-me.x)-90));seq=[()=>d!==face?flip(d):null,()=>flutterTo(x1,GY,'小飞一段'),()=>{wm='接着走路，边走边滴水';const e=d>0?ww+60:-60;return walk(e)},()=>gone(1)];return null}
const gone=d=>J(d,(u,t,s)=>{msg='乌鸦走了，水坑自己留着';s.p=[-900,GY];me.out=1});
function play(k=0){WD=[];MS=[];SH=[];spots=[];Pd.rp=[];newPool();Pd.x=Math.max(Pd.w*25+62,Math.min(ww*.5,ww*.36));me.y=GY;me.out=0;wet=0;dry=0;rd=0;nR=Q.rounds||(Math.random()<.5?2:3);face=1;job=null;bl0=null;lastJ=null;cur={...UP};setWing(1);const xe=()=>Pd.x-RX()-9;
 const bath=[squat,...Array.from({length:nR},(_,i)=>i?[pause,wash]:[wash]).flat(),rise];
 if(k){Pd.g=1;Pd.st=2;Pd.dur=Math.max(70,Pd.dur);me.x=Pd.x;seq=[()=>stay(.4,'站在水里'),...bath,hopOut,shakeOff,ending];return}
 me.x=-60;seq=[()=>({dur:1e9,step(t,d){msg='屏幕底边慢慢积起一滩水';const s=stand();s.p=[-900,GY];if(Pd.g>.86)this.dur=0;return s}}),()=>{wm='走到水坑边上';me.x=-50;return walk(Pd.x-Pd.w*25-10)},()=>Pd.st==1?({dur:1e9,step(t,d){msg='在水边等着';const s=stand();s.sx=face;s.p=[me.x,GY];body(s,UP);if(Pd.st!=1)this.dur=0;return s}}):null,()=>look2(1.9,'左右看看，有没有危险'),()=>sip(0),()=>sip(1),()=>wade(Pd.x+4,'一步一步蹚进水里'),()=>look2(1.7,'站在水里，再左右看看'),()=>sip(0,1),()=>sip(1,1),...bath,hopOut,shakeOff,ending]}
let lastJ=null,bl0=null,blT=0;
function tick(dt){const d=dt/1000*Q.speed;T+=dt*Q.speed;let s,i=0;while(!job&&seq.length&&i++<8){const j=seq.shift()();if(j){job=j;job.t=0}}if(!job){if(Pd.st){s=stand();s.p=[-900,GY];me.out=1;msg=Pd.st==3?'水坑从两边往中间干掉':'乌鸦走了，水坑自己留着'}else{play(only);return tick(dt)}}
 else{const j=job;j.t+=d;if(j.t>=j.dur){s=j.step(j.dur,d);job=null;j.end&&j.end()}else s=j.step(j.t,d)}
/*BLEND*/
 if(dry)wet=Math.max(0,wet-d/Q.wetT);s.wet=wet;if(wet>.35&&dry&&s.p[0]>-300&&Math.random()<d*14*wet)drip(s);snap=s;poolStep(d,s.p[0]<-300||me.out?Q.ff:1);waterStep(d)}
function fit(){const r=q('sv').getBoundingClientRect(),z=Math.min(Q.zoom,r.width/330);ww=r.width/z;hh=r.height/z;GY=hh-9;q('sv').setAttribute('viewBox',`0 0 ${ww} ${hh}`);q('fl').setAttribute('d',`M0 ${GY}H${ww}V${hh}H0Z`);me.y=GY}
sync();const c1=make(q('a1'));
function render(){draw(c1,snap);q('pb').innerHTML=poolBack();q('pf').innerHTML=poolFront();waterDraw();const m2=msg+(Pd.st?`　｜　水坑 ${Pd.w.toFixed(1)} 厘米，${Pd.st==1?'铺开 '+Math.round(Pd.g*Q.inT)+' / '+Q.inT:Pd.st==2?'停着 '+Math.round(Pd.t)+' / '+Math.round(Pd.dur):'变干 '+Math.round((1-Pd.g)*Q.outT)+' / '+Q.outT} 秒`:'');if(q('t1').textContent!==m2)q('t1').textContent=m2}
const go=()=>{run=true;q('play').textContent='暂停'};
q('again').onclick=()=>{only=0;go();play()};q('ob').onclick=()=>{only=1;go();play(1)};document.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>{Q.end=+b.dataset.e;sync();save()});q('slow').onclick=()=>{Q.speed=Q.speed<=.35?1:.3;sync()};q('play').onclick=()=>{run=!run;q('play').textContent=run?'暂停':'继续'};
q('cb').onclick=async()=>{try{await navigator.clipboard.writeText('乌鸦洗澡参数 '+JSON.stringify(Q));q('cb').textContent='已复制'}catch{q('cb').textContent='复制失败'}setTimeout(()=>q('cb').textContent='复制参数',1500)};
fit();play();let w0=innerWidth;new ResizeObserver(()=>{fit();if(innerWidth!==w0){w0=innerWidth;play(only)}if(snap){tick(1);render()}}).observe(q('sv'));tick(1);if(!run){q('play').textContent='继续';play(1);for(let i=0;i<260;i++)tick(12)}render();
let last=performance.now();function frame(t){requestAnimationFrame(frame);let dt=Math.min(50,Math.max(0,t-last));if(dt<14)return;last=t;if(run){while(dt>0){const d=Math.min(12,dt);tick(d);dt-=d}render()}}requestAnimationFrame(frame);
window.__e={tick,render,Q,fit,sync,run:x=>run=x,play,get:()=>({snap,msg,W:WD,M:MS,Pd,wet,face,me,ww,GY})};
