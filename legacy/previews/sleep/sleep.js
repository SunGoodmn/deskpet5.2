const DEF={drow:1.6,wait:2.5,tuck:2,puff:70,low:6,br:3.8,nap:6,sout:1.1,shold:2,wdir:4,ldir:66,neck:64,joy:100,speed:1,zoom:2.4,below:0},Q={...DEF};
const SD=[['drow','下眼睑升到一半用多久',.6,4,.1,v=>v.toFixed(1)+' 秒'],['wait','收脚后过多久藏头',.5,8,.5,v=>v.toFixed(1)+' 秒'],['tuck','头插进去用多久',1,5,.1,v=>v.toFixed(1)+' 秒'],['puff','羽毛蓬起来',0,140,5,v=>v+'%'],['low','身子蹲下去',0,20,1,v=>(v/50).toFixed(2)+' 厘米'],['br','一次呼吸',2,6,.2,v=>v.toFixed(1)+' 秒'],['sout','伸开用多久',.5,2.5,.1,v=>v.toFixed(1)+' 秒'],['shold','伸懒腰停多久',.5,5,.1,v=>v.toFixed(1)+' 秒'],['wdir','翅膀往后偏',-5,40,1,v=>v?v+'°':'垂直向下'],['ldir','腿往后伸的角度',20,85,1,v=>v+'°'],['nap','睡多久再醒（预览用）',2,20,1,v=>v+' 秒'],['speed','播放速度',.2,2,.1,v=>'× '+v.toFixed(1)],['zoom','画面放大',1,4,.1,v=>v.toFixed(1)+' 倍']];
try{const o=JSON.parse(localStorage.getItem('sleep2')||'{}');for(const k in DEF)if(typeof o[k]===typeof DEF[k]&&k!=='speed')Q[k]=o[k]}catch{}
const save=()=>{try{localStorage.setItem('sleep2',JSON.stringify(Q))}catch{}};
q('sl').innerHTML=SD.map(d=>`<label for="${d[0]}"><span>${d[1]}</span><output id="${d[0]}o"></output><input id="${d[0]}" type="range" min="${d[2]}" max="${d[3]}" step="${d[4]}"></label>`).join('');
const sync=()=>{for(const d of SD){q(d[0]).value=Q[d[0]];q(d[0]+'o').textContent=d[5](Q[d[0]])}q('bl').setAttribute('aria-pressed',!!Q.below)};for(const d of SD)q(d[0]).oninput=e=>{Q[d[0]]=+e.target.value;if(d[0]=='zoom')fit();sync();save()};
let snap=null,ww=400,hh=180,run=!matchMedia('(prefers-reduced-motion: reduce)').matches,msg='',seq=[],hold=0;
function fit(){const r=q('sv').getBoundingClientRect(),z=Math.min(Q.zoom,r.width/120);ww=r.width/z;hh=r.height/z;GY=Q.below?Math.max(hh*.6,hh-62):hh-12;q('sv').setAttribute('viewBox',`0 0 ${ww} ${hh}`);q('fl').setAttribute('d',`M0 ${GY}H${ww}V${hh}H0Z`);q('fl').setAttribute('opacity',Q.below?.35:1);me.x=ww/2+4;me.y=GY}
sync();
/*POSE*/
// 头的路线：回头 → 嘴尖先进背上的羽毛 → 整个头顺着滑进去。[时刻, x, y, 转角, 左右转]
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
 if(wg>0){s.st=1;s.sw=Q.wdir+1.5*tr;s.F=1-smooth(wg);s.w=0;s.m=1}
 return s}
const bre=t=>.5-.5*cos(t/Q.br*2*PI);
const wakeStart=t=>({pf:1,leg:1,z:1,lid:1,br:bre(t)});let NT=0;
const awake=(d,m='醒着，站一会儿')=>J(d,(u,t,s)=>{msg=m;pose2(s,{});s.bl=u>.4&&u<.6?sin((u-.4)/.2*PI):0}),
drowsy=()=>J(Q.drow,(u,t,s)=>{msg='犯困：下眼睑往上收到一半';pose2(s,{lid:.5*smooth(u)+.12*sin(PI*cl((u-.5)*2)),pf:.4*ease(u)})}),
legUp=()=>J(1.3,(u,t,s)=>{msg='收起一只脚，藏进肚子的羽毛';pose2(s,{lid:.5,leg:cl(u),pf:.4+.6*ease(u)})}),
doze=()=>J(Q.wait,(u,t,s)=>{msg='半睁着眼站一会儿';pose2(s,{lid:.5+.22*sin(PI*u)**2,leg:1,pf:1,br:bre(t)*ease(t*2)*ease((Q.wait-t)*2)})}),
tuck=()=>J(Q.tuck,(u,t,s)=>{msg=u<.45?'头往后转':'顺着背上蓬松的羽毛滑进去';pose2(s,{lid:.5,leg:1,pf:1,z:smooth(u)})}),
nap=()=>J(Q.nap,(u,t,s)=>{msg='睡着了';pose2(s,{lid:1,leg:1,pf:1,z:1,br:bre(t)*ease((Q.nap-t)*2)})}),
untuck=()=>J(Q.tuck*.75,(u,t,s)=>{msg='醒了，头滑出来';pose2(s,{lid:.5,leg:1,pf:1,z:1-smooth(u)})}),
openE=()=>J(.7,(u,t,s)=>{msg='睁开眼';pose2(s,{lid:.5*(1-smooth(u)),leg:1,pf:1-.6*ease(u)})}),
stretch=()=>{const a=Q.sout,h=Q.shold,b=.8;return J(a+h+b+.35,(u,t,s)=>{const tt=t-a-h,k=cl(t/a),tr=t>a&&tt<0?sin(t*34)*.5*sin(PI*cl((t-a)/h)):0;let wg,lg,leg=1;msg=t<a?'伸懒腰：同一侧的脚和翅膀一起伸':tt<0?'撑到头，爪子全张开':'先收脚，再收翅膀';
 if(tt<0){lg=ease(k*1.05);wg=k}else{lg=1-cl(tt/(b*.75));wg=1-cl((tt-.3)/b);leg=0}
 pose2(s,{leg:tt<0?1-0*k:0,lg,wg,pf:.4*(1-k)*(tt<0),tr})})},
shakeIt=()=>J(.7,(u,t,s)=>{msg='抖抖毛';pose2(s,{pf:.9*sin(PI*u)});const k=sin(PI*u);s.ro=15*k*sin(t*46);s.bl=u<.6?1:0;s.tail+=6*k*sin(t*46)});
function play(from=0){me.x=ww/2+4;me.y=GY;face=1;hold=0;job=null;seq=[()=>awake(1.2),drowsy,legUp,doze,tuck,nap,untuck,openE,stretch,shakeIt,()=>awake(1)].slice(from)}
function tick(dt){const d=dt/1000*Q.speed;T+=dt*Q.speed;let s;if(!job&&!seq.length){if(hold==1)seq=[nap];else if(hold==2)play(6),hold=2;else play()}while(!job&&seq.length){job=seq.shift()();if(job)job.t=0}
 const j=job;j.t+=d;if(j.t>=j.dur){s=j.step(j.dur,d);job=null}else s=j.step(j.t,d);s.p=[me.x,me.y];snap=s}
const c1=make(q('a1'));
function render(){draw(c1,snap);if(q('t1').textContent!==msg)q('t1').textContent=msg}
const go=()=>{run=true;q('play').textContent='暂停'};
q('again').onclick=()=>{go();play()};q('zz').onclick=()=>{go();job=null;hold=1;seq=[nap]};q('wk').onclick=()=>{go();play(6);hold=2};q('slow').onclick=()=>{Q.speed=Q.speed<=.35?1:.3;sync()};q('bl').onclick=()=>{Q.below=Q.below?0:1;fit();sync();save()};q('play').onclick=()=>{run=!run;q('play').textContent=run?'暂停':'继续'};
q('cb').onclick=async()=>{try{await navigator.clipboard.writeText('乌鸦睡觉参数 '+JSON.stringify(Q));q('cb').textContent='已复制'}catch{q('cb').textContent='复制失败'}setTimeout(()=>q('cb').textContent='复制参数',1500)};
fit();new ResizeObserver(()=>{fit();if(snap){snap.p=[me.x,me.y];render()}}).observe(q('sv'));play();if(!run){q('play').textContent='继续';hold=1;seq=[nap]}tick(1);render();
let last=performance.now();function frame(t){requestAnimationFrame(frame);let dt=Math.min(50,Math.max(0,t-last));if(dt<14)return;last=t;if(run){while(dt>0){const d=Math.min(12,dt);tick(d);dt-=d}render()}}requestAnimationFrame(frame);
window.__e={tick,render,Q,fit,sync,run:x=>run=x,play,act:(i,t)=>{run=false;const j=[()=>awake(1.2),drowsy,legUp,doze,tuck,nap,untuck,openE,stretch,shakeIt][i]();const s=j.step(t<=1?t*j.dur:t,0.01);s.p=[me.x,me.y];snap=s;render()},get:()=>({snap,msg})};
