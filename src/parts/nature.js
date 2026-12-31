// ================== 天气：水坑、阳光、蜗牛的黏液 ==================
const Nt=(()=>{const abs=Math.abs;let hrs=null;const c0=document.createElement('canvas');
let allDay=0;const hour=()=>{if(hrs!=null)return hrs;const d=new Date(),h=d.getHours()+d.getMinutes()/60;return allDay&&(h<8||h>16)?(h<8||h>=20?10:14):h},isNight=()=>{const h=hour();return h>=20||h<6},isDay=()=>{const h=hour();return h>=6&&h<18};
const front0=()=>{const f=F;let c=null;if(!me.out&&!me.wl&&me.sc===F){const x=snap&&snap.p?snap.p[0]:me.x;if(inP(x)||inP(x-30)||inP(x+30))c=x}if(c==null&&sn.st!='gone'&&sn.sc===F&&!sn.surf&&(inP(sn.x)||inP(sn.x+20)||inP(sn.x-20)))c=sn.x;if(c==null){const p=plants.find(p=>p.sc===F&&!p.wall&&p.X!=null&&inP(p.X));if(p)c=p.X}if(c==null)c=Cr.inWater(F);use(f);return c};
const Lt={x:0,h:0,wall:0,sc:0,w:5,g:0,st:0,t:0,dur:150,ph:0,mv:70,fast:1,used:0,hr:9};let DU=[];
const RXL=()=>Lt.w*25,H0=()=>230,SIDE=()=>Lt.hr<=12?-1:1,EL=()=>(14+cl((6-abs(Lt.hr-12))/-4+1)*34)/DEG;
const prof=d=>Lt.g*cl(1.25-abs(d)/RXL()*1.15),LIT=x=>Lt.wall||Lt.sc!==F?0:prof(x-Lt.x),frame=()=>Lt.wall?`translate(${n(Lt.wall>0?0:ww)} ${n(GY-Lt.h)}) rotate(${Lt.wall*90})`:`translate(${n(Lt.x)} ${n(GY)})`,tl=()=>Lt.wall?Lt.wall*EL():(12-Lt.hr)/6*52/DEG;
const BM=[[-.42,.52,.8,.31],[.12,.34,1,.23],[.52,.42,.62,.41]];


function sunStep(d){Lt.ph+=d;const N=Math.round(14);while(DU.length<N)DU.push({u:rnd(-.85,.85),h:rnd(.02,.95),r:rnd(.4,.95),p:rnd(0,9),v:rnd(.6,1.4),s:rnd(-1,1)});DU.length=Math.min(DU.length,N);
 for(const m of DU){m.h+=(.012*sin(Lt.ph*.23*m.v+m.p)+.006*m.s)*d;m.u+=(.03*sin(Lt.ph*.31*m.v+m.p*2)+.008*m.s)*d;if(m.h<0||m.h>1)m.s=-m.s,m.h=cl(m.h);if(abs(m.u)>.9)m.u*=.995}}
function beams(f){if(Lt.g<.01||0)return'';const h=H0(),W=RXL();return`<g transform="${frame()} skewX(${n(tl()*DEG)})">`+BM.map(([c,w,a,fr],i)=>{const al=.24*a*(.78+.22*sin(Lt.ph*fr*2+i*2))*Lt.g*1*f*(1-dim);return`<g mask="url(#bm0)" opacity="${Math.min(.8,al).toFixed(3)}"><rect x="${n((c-w)*W)}" y="${n(-h*(1-.12*i))}" width="${n(2*w*W)}" height="${n(h*(1-.12*i))}" fill="url(#bh0)"/></g>`}).join('')+'</g>'}
const spot=()=>Lt.g<.01?'':`<g transform="${frame()}"><ellipse rx="${n(RXL()*1.08)}" ry="7.5" fill="url(#sp0)" opacity="${(Lt.g*(.92+.08*sin(Lt.ph*.5))).toFixed(2)}"/></g>`;
function dust(){if(Lt.g<.02)return'';const h0=H0()*.92,W=RXL(),t=Math.tan(tl());return`<g transform="${frame()}">`+DU.map(m=>{const y=m.h*h0,tw=.5+.5*sin(Lt.ph*1.1*m.v+m.p*3);return`<circle cx="${n(m.u*W-y*t)}" cy="${n(-1-y)}" r="${m.r.toFixed(2)}" fill="#FFE9B8" stroke="#C99A3C" stroke-width=".15" stroke-opacity=".5" opacity="${(Lt.g*(.25+.65*tw)*(1-m.h*.55)*(1-abs(m.u)*.4)).toFixed(2)}"/>`}).join('')+'</g>'}
// ───── 水坑
const Pd={x:0,sc:0,g:0,st:0,t:0,w:5,h:9,dur:90,a:[0,0,0],rp:[],ph:0,busy:0,fast:1,seen:0};
const HT=()=>Pd.h*Math.min(1,Math.pow(Pd.g,.55)),RX=()=>Pd.w*25*(Pd.g<1?1-Math.pow(1-Pd.g,1.6):1),RY=()=>HT()*.55,WY=()=>GY-HT()*.52;
const inP=x=>Pd.sc===F&&Pd.g>.05&&Math.abs(x-Pd.x)<RX()*.97;
const rim=u=>{const v=cl((1-Math.abs(u)**2.4));return Math.pow(v,.62)*(1+(.07*sin(u*4.2+Pd.a[0])+.05*sin(u*8.5+Pd.a[1]))*v)*(1+Pd.a[2]*u)};
function pool(k=1,front=0,open=0){const rx=RX()*k,h=HT()*(k<1?mix(.45,1,k)*k**.35:1),N=48,W0=WY();let d='';for(let i=0;i<=N;i++){const a=-cos(PI*i/N),y=GY-h*rim(a)-(k==1&&!open||k==1?Wt.eta(Pd.x+a*rx):0);d+=(i?'L':'M')+n(Pd.x+a*rx)+' '+(front?Math.max(y,W0):y).toFixed(2)}return open?d:d+`V${GY+2}H${n(Pd.x-rx)}Z`}
// 水少了 v 这么厚：越来越薄、越来越窄，最后没了
function lose(v){if(!Pd.st)return;const h=HT()-v;if(h<.55){Pd.g=0;Pd.st=0;Pd.busy=0;log('水坑里的水没了');return}Pd.g=Math.min(1,Math.pow(h/Pd.h,1/.55))}
// 下雨往里灌：变深、变宽，也干得更慢
function pour(d,k){const s=scr[Pd.sc],w0=Pd.w0||(Pd.w0=Pd.w),m=Math.min(w0*1.42,(Math.min(Pd.x,s.w-Pd.x)-24)/25);if(Pd.st==3){Pd.st=1;Pd.quick=1}if(Pd.st==2&&Pd.g<1)Pd.g=Math.min(1,Pd.g+d*.02*k);Pd.h=Math.min(14,Pd.h+d*.085*k*(1-Pd.h/14.5));if(m>Pd.w)Pd.w=Math.min(m,Pd.w+d*.035*k);Pd.t=Math.max(-90,Pd.t-d*(1+1.1*k))}
const ripple=(x,r=14,a=.8)=>{if(Pd.ghost){Ice.ripple(x,r,a);return}if(inP(x)&&Math.abs(x-Pd.x)<RX()*.86&&Pd.rp.length<40)Pd.rp.push({x,r,a,t:0})};
function poolBack(){if(Pd.g<.01)return'';const h=HT(),rx=RX(),o=n(Math.min(1,Pd.g*6));let s=`<g opacity="${o}"><path d="${pool()}" fill="#7FB2CC" fill-opacity=".66"/><path d="${pool(.8)}" fill="#5E97B6" fill-opacity=".28"/><path d="${pool(.52)}" fill="#4A84A6" fill-opacity=".24"/>`;
 for(const[a,b,y]of[[-.6,-.34,.5],[-.2,-.09,.74],[.34,.62,.56],[.06,.19,.8]])s+=`<path d="M${n(Pd.x+rx*a+1.5*sin(Pd.ph*2+a*9))} ${n(GY-h*y)}H${n(Pd.x+rx*b+1.5*sin(Pd.ph*2+b*7))}" stroke="#EAF7FC" stroke-width=".8" stroke-linecap="round" opacity=".7"/>`;
 return s+rips(0)+`<path d="${pool(1,0,1)}" fill="none" stroke="#E3F3F9" stroke-width=".7" opacity=".8"/></g>`}
function rips(front){let s='';const cy=WY(),ry=RY(),rx=RX();for(const r of Pd.rp)for(const q0 of[0,.22]){const u=(r.t-q0)/(1-q0);if(u<=0)continue;const R0=2+r.r*Math.pow(u,.7),c=cl(1-Math.abs(r.x-Pd.x)/rx),m=Math.min(R0,Math.max(2,rx-Math.abs(r.x-Pd.x)));const h=Math.min(ry*.75,m*.24);s+=`<path d="M${n(r.x-m)} ${n(cy)}A${n(m)} ${n(h)} 0 0 ${front?0:1} ${n(r.x+m)} ${n(cy)}" fill="none" stroke="#EFF9FD" stroke-width="${(.9*(1-u)+.2).toFixed(2)}" opacity="${((1-u)*r.a).toFixed(2)}"/>`}return s}

function poolFront(){if(Pd.g<.02)return'';const o=n(Math.min(1,Pd.g*6)),c=front0();let s='';if(c!=null){const m=RX(),st=[[0,0],[.24,.76],[.76,.76],[1,0]].map(([o,a])=>`<stop offset="${o}" stop-color="#74AAC6" stop-opacity="${a}"/>`).join('');s=`<linearGradient id="pg" gradientUnits="userSpaceOnUse" x1="${n(c-60)}" x2="${n(c+60)}" y1="0" y2="0">${st}</linearGradient><path d="${pool(1,1)}" fill="url(#pg)"/><path d="M${n(c-15)} ${n(WY())}Q${n(c)} ${n(WY()+3.4)} ${n(c+15)} ${n(WY())}" fill="none" stroke="#EFF9FD" stroke-width=".8" opacity=".8" stroke-linecap="round"/>`}return`<g opacity="${o}">${s}${rips(1)}</g>`}
// 水面金光：每个闪点有自己的节奏，只有被照到的地方亮
const GL=Array.from({length:150},(_,i)=>({u:-1+2*((i*.618034)%1),v:(i*.7548777)%1,p:(i*2.399)%6.28,f:.7+((i*.5698)%1)*1.3,big:i%6==0}));
function glints(){if(Pd.g<.05||Lt.wall||Lt.g<.02||Lt.sc!==Pd.sc)return'';const N=Math.round(56*1),rx=RX();let s='';const L=[];for(let i=0;i<24;i++)L.push(LIT(Pd.x-rx+2*rx*i/23));const mx=Math.max(...L);if(mx<.02)return'';
 s+=`<linearGradient id="gw" gradientUnits="userSpaceOnUse" x1="${n(Pd.x-rx)}" x2="${n(Pd.x+rx)}" y1="0" y2="0">${L.map((a,i)=>`<stop offset="${(i/23).toFixed(3)}" stop-color="#FFD98A" stop-opacity="${(a*.5*Math.min(1.4,1)).toFixed(2)}"/>`).join('')}</linearGradient><path d="${pool(1)}" fill="url(#gw)"/><path d="${pool(1,0,1)}" fill="none" stroke="url(#gw)" stroke-width="1.6"/>`;
 for(const g of GL.slice(0,N)){const x=Pd.x+g.u*rx*.94+2*sin(Pd.ph*1.7+g.p),a=LIT(x);if(a<.03)continue;const h=HT()*rim(g.u*.94),y=GY-h*mix(.18,.97,Math.sqrt(g.v)),w=Math.pow(Math.max(0,sin(Lt.ph*g.f*2.1*1+g.p)),2.6),k=w*Math.min(1,a*1.2);if(k<.04)continue;const r=(g.big?5.6:3.3)*(.55+.45*k),z=g.big?r*.8:1.2;
  s+=`<path d="M${n(x-r)} ${n(y)}Q${n(x)} ${n(y)} ${n(x)} ${n(y-z)}Q${n(x)} ${n(y)} ${n(x+r)} ${n(y)}Q${n(x)} ${n(y)} ${n(x)} ${n(y+z)}Q${n(x)} ${n(y)} ${n(x-r)} ${n(y)}Z" fill="#FFF3C4" stroke="#F2B93B" stroke-width="${g.big?.5:.4}" stroke-linejoin="round" opacity="${Math.min(1,k*1.3).toFixed(2)}"/>`;if(g.big)s+=`<circle cx="${n(x)}" cy="${n(y)}" r="${(1.1*k).toFixed(2)}" fill="#fff" opacity="${k.toFixed(2)}"/>`}
 return s}
// 流向根部的细水纹
let FLW=[];
function wetLeaves(p){const w=100*3,h=100*1.7;c0.width=w;c0.height=h;const x=c0.getContext('2d',{willReadFrequently:true}),op=p.op1,DD=[.8,.9,1].map(v=>{p.op1=v;x.clearRect(0,0,w,h);x.save();x.translate(w/2,h-10);Cabbage.drawPlant(x,PM.opt(p));x.restore();return x.getImageData(0,0,w,h).data});p.op1=op;p.dws=[];const N=Math.round(9*1);for(let i=0;i<600&&p.dws.length<N;i++){const a=rnd(10,w-10)|0,b=rnd(20,h-34)|0,ok=[[0,0],[4,4],[-4,4],[0,6]].every(([u,v])=>DD.every(D=>D[((b+v)*w+a+u)*4+3]>240));if(ok&&p.dws.every(z=>Math.hypot(z.x-(a-w/2),z.y-(b-h+10))>13))p.dws.push({x:a-w/2,y:b-h+10,r:rnd(1.3,2.5),t:-p.dws.length*.22-rnd(0,.3),sl:rnd(4,11),v:0,b0:b-h+10})}}
function dewStep(p,d){for(const z of p.dws){z.t+=d;if(z.t>z.sl){z.v=Math.min(260,z.v+(z.v<9?7:520)*d);z.y+=z.v*d;if(z.y>-3&&!z.end){z.end=1;ripple(p.X+z.x,8,.7)}}}p.dws=p.dws.filter(z=>!z.end)}
const dew=p=>p.dws.map(z=>{if(z.t<0)return'';const k=ease(z.t/.6),r=z.r*k,x=p.X+z.x,y=GY+z.y,l=z.v>12?1.5:1.12;return`<g><ellipse cx="${n(x)}" cy="${n(y)}" rx="${r.toFixed(2)}" ry="${(r*l).toFixed(2)}" fill="#BFE3F2" fill-opacity=".72" stroke="#F4FBFE" stroke-width=".5"/><path d="M${n(x-r*.7)} ${n(y+r*.45)}Q${n(x)} ${n(y+r*1.15)} ${n(x+r*.7)} ${n(y+r*.45)}" fill="none" stroke="#4E8AA6" stroke-width=".55" opacity=".65"/><circle cx="${n(x-r*.34)}" cy="${n(y-r*.4)}" r="${(r*.33).toFixed(2)}" fill="#fff"/></g>`}).join('');
// 喝水：水碰到根 → 一口一口，叶子跟着一鼓一鼓 → 挺起来，挂水珠
function drink(p,d){if(p.wd==0){if(Pd.g>.05&&Pd.st&&abs(p.X-Pd.x)<RX()*.8){p.wd=1;p.wq=0}}
 if(p.wd==1){p.wq+=d;if(Pd.busy)p.wq=0;if(p.wq>1.6&&Pd.st>=2){p.wd=2;p.wq=0;log('菜在喝水');Pd.st=3;Pd.fast=2;p.wx=Pd.x;p.wg=Pd.g}}
 else if(p.wd==2){p.wq+=d;const T0=.95,u=(p.wq%T0)/T0;p.wsq=u<.3?-.8*sin(PI*u/.3):1.25*sin(PI*(u-.3)/.7)*(1-.35*u);p.op1=mix(1,.8,ease(p.wq/5));Pd.x=mix(p.X,p.wx,cl(Pd.g/p.wg));if(Math.floor(p.wq/T0)!=Math.floor((p.wq-d)/T0)){ripple(p.X+rnd(-4,4),22,.9);for(const s of[-1,1])for(let i=0;i<3;i++)FLW.push({s,x:rnd(.35,.95),y:rnd(.2,.8),t:-i*.12,p})}
  if(!p.wz&&p.wq>2){p.wz=1;wetLeaves(p)}if(Pd.g<.04){Pd.g=0;Pd.st=0;p.wd=3;p.wq=0}}
 else if(p.wd==3){p.wq+=d;p.wsq*=Math.exp(-d*5);p.wsq+=p.wq<.7?.9*d*4*(p.wq<.35?1:-1):0;if(p.wq>6)p.op1+=(1-p.op1)*Math.min(1,d*.25);if(p.wq>40&&!Pd.st){p.wd=0;p.wz=0;p.op1=1;p.wsq=0}}
 dewStep(p,d)}
function flow(){let o='';for(const f of FLW){if(f.t<0)continue;const m=RX()*.9,u=ease(f.t/.8),x=f.p.X+f.s*m*mix(f.x,.12,u),L=9*sin(PI*cl(f.t/.8));if(abs(x+f.s*L-Pd.x)<RX()*.82&&abs(x-Pd.x)<RX()*.82)o+=`<path d="M${n(x)} ${n(GY-HT()*.5*f.y)}h${n(f.s*L)}" stroke="#F2FBFE" stroke-width=".9" stroke-linecap="round" opacity="${sin(PI*cl(f.t/.8)).toFixed(2)}"/>`}return o}

// ── 来一滩水 / 一片光
const midOK=(x,r,i)=>!(Rite.on&&RS===i&&abs(x-scr[i].w/2)<r+130);
function addPool(force){if(Pd.st||!E.pool)return false;const L=scr.map((_,i)=>i).sort(()=>Math.random()-.5);if(force&&!me.out)L.unshift(me.sc);const w=QD.poolw?dz('poolw',3.2,6.5):3.2+3.3*(Math.random()+Math.random())/2;for(const i of L){const s=scr[i],r=w*25+66;if(s.w<r*2+20)continue;for(let k=0;k<8;k++){const x=rnd(r,s.w-r);if(!midOK(x,w*25,i))continue;
 Object.assign(Pd,{x,sc:i,w,w0:0,h:9*mix(.88,1.12,(w-3.2)/3.3),g:0,t:0,st:1,rp:[],busy:0,fast:force?.3:1,quick:force?4:1,seen:0,dur:rnd(60,120),a:[rnd(0,6),rnd(0,6),rnd(-.16,.16)]});log('底边积起一滩水');cnt('水坑');return true}}return false}
function sun(force){if(Lt.st||!E.sun||!force&&!isDay())return false;let h=hour();if(!isDay()){h=Math.random()<.5?rnd(8,11):rnd(13.5,16.5)}const L=scr.map((_,i)=>i).sort(()=>Math.random()-.5);if(force&&!me.out)L.unshift(me.sc);const f0=F;for(const i of L){use(i);const wl=h<11?-1:h>13?1:0,okW=wl&&PM.solid(wl,GY-60)&&PM.solid(wl,GY-330)&&GY>430;
 if(okW&&Math.random()<.4){Object.assign(Lt,{wall:wl,w:4*rnd(.9,1.1),h:rnd(170,250)});Lt.mv=(wl<0?-1:1)*rnd(50,100)}else{const w=(Se.k=='summer'?6.6:5.2)*rnd(.88,1.12),r=w*25+20;if(ww<r*2+20)continue;let x=0,ok=0;for(let k=0;k<8&&!ok;k++){x=rnd(r+30,ww-r-30);ok=midOK(x,r,i)}if(!ok)continue;Object.assign(Lt,{wall:0,w,x});Lt.mv=-rnd(50,100)}
 Object.assign(Lt,{sc:i,g:0,st:1,t:0,hr:Math.max(6,Math.min(18,h)),dur:dz('sund',120,240),quick:force?4:1,used:0});log(Lt.wall?'阳光照到侧边上了':'底边照进来一片阳光');cnt('阳光');use(f0);return true}use(f0);return false}
// 太阳雨：雨落在哪儿，光就照在哪儿
function sunAt(i,x,dur){if(!E.sun||Lt.st)return false;let h=hour();if(!isDay())h=rnd(9,10.5);if(h>10.8&&h<13.2)h=h<12?10.6:13.4;const w=5.8*rnd(.95,1.1);Object.assign(Lt,{wall:0,w,x,mv:-20,sc:i,g:0,st:1,t:0,hr:Math.max(8,Math.min(16,h)),dur,quick:3,used:0});cnt('阳光');return true}
let dim=0;
// 某处晒到多少：surf 0 底边（位置是横坐标），1 左墙、-1 右墙（位置是离底边多高）
const lit=(sc,surf,p)=>Lt.g<.02||Lt.sc!==sc||(surf||0)!==Lt.wall?0:prof(p-(surf?Lt.h:Lt.x)),litMe=()=>me.wl?lit(me.sc,me.wl,me.wl<0?me.x:scr[me.sc].h-me.x):lit(me.sc,0,me.x);
const nearP=p=>Pd.g>.2&&Pd.sc===p.sc&&!p.wall&&abs(PM.pos(p)[0]-Pd.x)<RX()+40;
const boost=p=>1+((p.sl||0)>.3?.3:0)+(p.nw?.2:0)+(Cr.near(p)?.1:0);
let tm=0,rP=180,rS=300;
function step(d,f){const f0=F;sunStep(d);Pd.ph+=d*.35;
 if(Lt.st){const e=f*(Lt.st==1?Lt.quick:1),v=Lt.mv/(Lt.dur+40)*f;if(Lt.wall)Lt.h+=v;else Lt.x+=v;if(Lt.st==1&&(Lt.g+=e/20)>=1){Lt.g=1;Lt.st=2;Lt.t=0}else if(Lt.st==2&&((Lt.t+=e)>=Lt.dur||!E.sun))Lt.st=3;else if(Lt.st==3&&(Lt.g-=e/20)<=0){Lt.g=0;Lt.st=0}if(Lt.st==1&&!E.sun)Lt.st=3}
 if(Pd.st&&!Pd.ghost){const e=f*(Pd.st==1?Pd.quick:1);if(Pd.st==1&&(Pd.g+=e/30)>=1){Pd.g=1;Pd.st=2;Pd.t=0}else if(Pd.st==2&&!Pd.busy&&((Pd.t+=e)>=Pd.dur||!E.pool))Pd.st=3;else if(Pd.st==3&&!Pd.busy&&(Pd.g-=e/60*9/Math.max(6,Pd.h)*(Pd.fast==2?2:1))<=0){Pd.g=0;Pd.st=0;Pd.busy=0}if(Pd.st==1&&!E.pool)Pd.st=3}
 for(const r of Pd.rp)r.t+=d;Pd.rp=Pd.rp.filter(r=>r.t<1);for(const f of FLW)f.t+=d;FLW=FLW.filter(f=>f.t<.8);
 for(const p of plants){use(p.sc);const[x,y]=PM.pos(p);p.X=x;const t=p.mode!='grow'?0:p.wall&&!PM.isCorner(p)?lit(p.sc,p.wall,GY-y+46):lit(p.sc,0,x);p.sl=(p.sl||0)+(t-(p.sl||0))*Math.min(1,d*3);if(p.sl<.004)p.sl=0;p.nw=nearP(p);p.op1=p.op1??1;p.wd=p.wd||0;p.dws=p.dws||[];
  if(p.mode=='grow'&&!p.fz&&!p.wall&&p.t>.12&&!(p.w>0)&&!p.L){if(p.wd||Pd.sc===p.sc)drink(p,d)}else if(p.wd){p.wd=0;p.op1=1;p.wsq=0;p.dws=[]}}
 tm+=d;if(tm>.25){tm=0;for(const s of seeds)if(s.stuck&&!s.end){use(s.sc);if(!s.wall&&inP(s.x))s.wt=1;if(lit(s.sc,s.wall,s.wall?GY-s.y:s.x)>.3)s.su=1}const H=Hide.H,l=Hide.Hl;if(H.on){use(l.sc);if(inP(l.x))H.w=1;if(LIT(l.x)>.3)H.s=1}}
 if(f>0&&!Rite.on){if((rP-=d)<=0){rP=180;if(!Rn.on&&!Wn.on&&lk(Gn.rl('pool')))addPool()}if((rS-=d)<=0){rS=300;if(!Rn.on&&lk(Gn.rl('sun')))sun()}}
 if(Rite.on||C.fq=='purple'){if(Pd.st&&Pd.st<3)Pd.st=3;if(Lt.st&&Lt.st<3)Lt.st=3;if(Pd.st)Pd.g=Math.max(0,Pd.g-d/14);if(Lt.st)Lt.g=Math.max(0,Lt.g-d/14)}
 trailStep(d);for(const z of SW){z.t+=d;z.vy+=(z.w?500:90)*d;z.x+=z.vx*d;z.y+=z.vy*d}SW=SW.filter(z=>z.t<(z.w?.7:.9)&&z.y<z.gy);use(f0)}
// ── 黏液：分“哪块屏、哪条边”记，画的时候再转过去
let TR=[],lastD=null,TL0=()=>0,SW=[];const hsh=i=>{const v=sin(i*12.9898)*43758.5453;return v-Math.floor(v)};
function trailStep(d){for(const p of TR)p.t+=d;if(TR.length)TR=TR.filter(p=>p.t<13*(1+.35*p.h));const s=sn;if(s.st=='gone'||s.e<.5||!s.surf&&Gn.grass(s.sc)||!['crawl','come','turnW','wetOut','down'].includes(s.st)){lastD=null;return}const sf=s.surf||0,x=(sf==1||sf==-1?s.h:s.x)-s.fl*s.k*46,L=lit(s.sc,sf,x),dot=L>.3?1:0;if(lastD&&(lastD.sf!==sf||lastD.sc!==s.sc))lastD=null;
 if(dot){if(!lastD||abs(x-lastD.x)>9){TR.push({x,t:0,h:hsh(x),dot:1,r:rnd(2.6,3.5),sf,sc:s.sc});lastD={x,sf,sc:s.sc}}}else if(!lastD||abs(x-lastD.x)>1.4){const j=!!lastD&&abs(x-lastD.x)<4;TR.push({x,t:0,h:hsh(x*.7),dot:0,j,sf,sc:s.sc});lastD={x,sf,sc:s.sc}}if(TR.length>700)TR.splice(0,TR.length-700)}
const star=(x,y,r,z,o,w=.4)=>`<path d="M${n(x-r)} ${n(y)}Q${n(x)} ${n(y)} ${n(x)} ${n(y-z)}Q${n(x)} ${n(y)} ${n(x+r)} ${n(y)}Q${n(x)} ${n(y)} ${n(x)} ${n(y+z)}Q${n(x)} ${n(y)} ${n(x-r)} ${n(y)}Z" fill="#FFF6D2" stroke="#EDB23A" stroke-width="${w}" stroke-linejoin="round" opacity="${o.toFixed(2)}"/>`;
function trailDraw(TR,id0){if(!TR.length)return'';let o='',g='';const A=.13,al=p=>cl((13*(1+.35*p.h)-p.t)/(13*.3)),dry=p=>ease(p.t/(13*.5));
 const run=[];let cur=null;for(const p of TR){if(p.dot){const a=al(p),k=dry(p),L=TL0(p.x),h=1.9*mix(1,.7,k);o+=`<path d="M${n(p.x-p.r)} ${n(0)}A${n(p.r)} ${n(h)} 0 0 1 ${n(p.x+p.r)} ${n(0)}Z" fill="${k>.6?'#D6DAD7':'#C0D3CE'}" fill-opacity="${(a*.85*A).toFixed(2)}" stroke="#8F9F9B" stroke-width=".45" stroke-opacity="${(a*.8*A).toFixed(2)}"/><path d="M${n(p.x-p.r*.55)} ${n(0-h*.72)}q${n(p.r*.5)} -.55 ${n(p.r)} 0" stroke="#fff" stroke-width=".7" fill="none" stroke-linecap="round" opacity="${(a*A).toFixed(2)}"/>`}else{if(!p.j||!cur)run.push(cur=[]);cur.push(p)}}
 for(const r of run){if(r.length<3)continue;const top=[],hi=[[]];for(const p of r){const a=al(p),k=dry(p),h=(1.7+.16*sin(p.x*.16)+.08*sin(p.x*.41))*mix(1,.62,k)*ease(a*1.4);top.push([p.x,0-h]);if(hsh(Math.floor(p.x/13))>.5&&a>.3)hi[hi.length-1].push([p.x,0-h*.66]);else if(hi[hi.length-1].length)hi.push([])}
  const k=dry(r[r.length>>1]),x0=r[0].x,x1=r[r.length-1].x,id='tg'+id0+'_'+run.indexOf(r),lo=Math.min(x0,x1),up=Math.max(x0,x1),st=[];const q0=x0<x1?r:r.slice().reverse();for(let i=0;i<=12;i++){const p=q0[Math.min(q0.length-1,Math.round(i/12*(q0.length-1)))];st.push(`<stop offset="${(i/12).toFixed(2)}" stop-color="${dry(p)>.6?'#C9CECB':'#B9CDC8'}" stop-opacity="${(al(p)*.8*A).toFixed(2)}"/>`)}
  o+=`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${n(lo)}" x2="${n(up)}" y1="0" y2="0">${st.join('')}</linearGradient><path d="M${top.map(p=>n(p[0])+' '+p[1].toFixed(2)).join('L')}V${0+.5}H${n(x0)}Z" fill="url(#${id})" stroke="url(#${id})" stroke-width=".7"/>`+hi.filter(h=>h.length>1).map(h=>`<path d="M${h.map(p=>n(p[0])+' '+p[1].toFixed(2)).join('L')}" fill="none" stroke="#fff" stroke-width=".75" stroke-linecap="round" opacity="${(.85*A).toFixed(2)}"/>`).join('')}
 for(const p of TR){const L=TL0(p.x);if(L<.05)continue;const c=Math.floor(p.x/2.2);if(p._c!==c&&hsh(c+.5)<(p.dot?1:.75)*Math.min(1.3,1)){const w=Math.pow(Math.max(0,sin(Lt.ph*(1.5+2*hsh(c))+c*1.7)),3),k=w*Math.min(1,L*1.2)*al(p);if(k>.05&&(p.dot||abs(p.x-c*2.2)<.75)){const b=hsh(c+9)>.8||p.dot;g+=star(p.x,0-1.5,(b?5:2.6)*(.5+.5*k),(b?4.2:1.4)*(.5+.5*k),k)}}}
 return o+g}

const trails=i=>{if(!TR.length)return'';let o='';const s=scr[i];for(const sf of[0,1,-1,2]){const L=TR.filter(p=>p.sc===i&&p.sf===sf);if(!L.length)continue;TL0=x=>lit(i,sf,x);const tf=sf==0?`translate(${s.x0} ${s.y0+s.h})`:sf==1?`matrix(0 -1 -1 0 ${s.x0} ${s.y0+s.h})`:sf==-1?`matrix(0 -1 1 0 ${s.x0+s.w} ${s.y0+s.h})`:`matrix(1 0 0 -1 ${s.x0} ${s.y0})`;o+=`<g transform="${tf}">${trailDraw(L,i+'_'+(sf+1))}</g>`}return o};
const sweat=()=>SW.map(z=>`<path transform="translate(${n(z.x)} ${n(z.y)}) scale(${z.w?.55:.8})" d="M0 -4C2 -1 3 .6 3 2.2A3 3 0 0 1 -3 2.2C-3 .6 -2 -1 0 -4Z" fill="#9AD0EA" stroke="#F2FBFF" stroke-width=".8" opacity="${cl((.9-z.t)*3).toFixed(2)}"/>`).join('');
// ── 影子：晒到的菜、乌鸦、蜗牛
function shades(){if(Lt.g<.02)return'';let o='';const t=Math.tan(tl());if(!Lt.wall){for(const p of plants)if(p.sc===F&&p.sl>.02&&!p.wall)o+=`<ellipse cx="${n(p.X+t*16)}" cy="${n(GY-.6)}" rx="${n(34*p.t+abs(tl())*14)}" ry="3" fill="url(#sh0)" opacity="${Math.min(1,p.sl*1.2).toFixed(2)}"/>`;
 if(sn.st!='gone'&&sn.sc===F&&!sn.surf&&GY-sn.y<3){const a=LIT(sn.x);if(a>.03)o+=`<ellipse cx="${n(sn.x+t*7)}" cy="${n(GY-.6)}" rx="${n(sn.k*(34+18*sn.e))}" ry="2.2" fill="url(#sh0)" opacity="${(a*.8).toFixed(2)}"/>`}}
 const s=snap;if(s&&s.p&&!me.out&&me.sc===F&&C.m=='w'){const a=litMe(),fl=s.fl||0;if(a>.02&&GY-s.p[1]<3&&!me.wl&&!Lt.wall)o+=`<ellipse cx="${n(s.p[0]+t*13)}" cy="${n(GY-.6)}" rx="${n(26+fl*12+abs(t)*7)}" ry="2.6" fill="url(#sh0)" opacity="${(a*.8).toFixed(2)}"/>`}return o}
const back=i=>{let o='';const f=F;use(i);if(Lt.g>.01&&Lt.sc===i)o+=spot()+beams(.8)+shades();o+=Cr.mud(i);if(Pd.g>.01&&Pd.sc===i&&!Pd.ghost)o+=poolBack();const r=o?g2(OX,OY,o):'';use(f);return r};
const front=i=>{let o='';const f=F;use(i);if(Pd.g>.01&&Pd.sc===i&&!Pd.ghost)o+=poolFront()+glints()+flow();for(const p of plants)if(p.sc===i&&p.dws&&p.dws.length)o+=dew(p);if(Lt.g>.01&&Lt.sc===i)o+=beams(.42)+dust();const r=o?g2(OX,OY,o):'';use(f);return r};
// 照在身上的光：给画面用
const glow=(a)=>a<.05?0:[+a.toFixed(2),+(Lt.wall?Lt.wall*cos(EL()):-sin(tl())).toFixed(2),+(Lt.wall?-sin(EL()):-cos(tl())).toFixed(2)];
const sunOf=p=>{const a=Math.round((p.sl||0)*20)/20;if(a<.03)return null;const r=v=>Math.round(v*25)/25,t=tl();return[a*6,r(Lt.wall?Lt.wall*cos(EL()):-sin(t)),r(Lt.wall?sin(EL()):cos(t))]};
const fold=()=>{const h=hour();return h>=18&&h<20?ease((h-18)/2):h>=20||h<6?1:h<7.5?1-ease((h-6)/1.5):0};
return{sunAt,tan:()=>Math.tan(tl()),set dim(v){dim=v},lose,pour,TR:()=>TR,Pd,Lt,HT,RX,RY,WY,inP,ripple,pool:addPool,sun,lit,litMe,LIT,step,back,front,trails,sweat,glow,sunOf,boost,isNight,isDay,hour,side:SIDE,foldO:()=>mix(1,.45,fold()),drop(x,y,vx,vy,w){SW.push({x,y,vx,vy,t:0,w,gy:OY+GY})},
midClear:i=>!(Pd.st&&Pd.sc===i&&abs(Pd.x-scr[i].w/2)<Pd.w*25+130)&&!(Lt.st&&!Lt.wall&&Lt.sc===i&&abs(Lt.x-scr[i].w/2)<Lt.w*25+90),
rolls:()=>[rP,rS],set hr(v){hrs=v},set allDay(v){allDay=v?1:0},reset(){Object.assign(Pd,{g:0,st:0,rp:[],busy:0});Object.assign(Lt,{g:0,st:0});TR=[];SW=[];FLW=[];lastD=null},screens(map){for(const o of[Pd,Lt])if(o.st){const j=map[o.sc]??-1;if(j<0||(o===Lt&&o.wall)||(o.x>scr[j].w-60)){o.st=0;o.g=0;o.busy=0}else o.sc=j}TR=[];SW=[]}}})();
