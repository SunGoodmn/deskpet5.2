// ---------- 场景 ----------
const DEF={dip:45,look:2.6,flap:100,amp:100,rounds:3,shk:4.5,stop:30,speed:1,zoom:1.5,kind:'cabbage',where:0},Q={...DEF},PXP=100;
const SD=[['speed','预览倍速',1,15,1,v=>'× '+v],['zoom','画面放大',1,2.2,.1,v=>v.toFixed(1)+' 倍'],['dip','踩上去压弯多少',10,75,1,v=>v+'%'],['look','站多久才断',.6,6,.2,v=>v.toFixed(1)+' 秒'],['flap','扑翅膀找平衡',0,160,5,v=>v+'%'],['amp','摇得多厉害',30,170,5,v=>v+'%'],['shk','摇得多快',2,8,.1,v=>'每秒 '+v.toFixed(1)+' 下'],['rounds','摇几轮',1,5,1,v=>v+' 轮'],['stop','折断后停多久',5,60,5,v=>v+' 秒']];
try{const o=JSON.parse(localStorage.getItem('perch1')||'{}');for(const k in DEF)if(typeof o[k]===typeof DEF[k]&&k!=='speed')Q[k]=o[k]}catch{}
const save=()=>{try{localStorage.setItem('perch1',JSON.stringify(Q))}catch{}};
q('sl').innerHTML=SD.map(d=>`<label for="${d[0]}"><span>${d[1]}</span><output id="${d[0]}o"></output><input id="${d[0]}" type="range" min="${d[2]}" max="${d[3]}" step="${d[4]}"></label>`).join('');
const sync=()=>{for(const d of SD){q(d[0]).value=Q[d[0]];q(d[0]+'o').textContent=d[5](Q[d[0]])}};for(const d of SD)q(d[0]).oninput=e=>{Q[d[0]]=+e.target.value;if(d[0]=='zoom')fit();sync();save()};sync();
const cv=q('pl'),cx=cv.getContext('2d'),sd=q('sd'),sx2=sd.getContext('2d');let ww=700,hh=330,zz=1.5,run=!matchMedia('(prefers-reduced-motion: reduce)').matches;
const base=()=>Q.where==1?[14,GY-62]:Q.where==2?[14,GY]:[ww*.5,GY];
function fit(){const r=q('st').getBoundingClientRect(),d=devicePixelRatio||1;zz=Math.min(Q.zoom,r.height/(Q.where==1?405:315));ww=r.width/zz;hh=r.height/zz;GY=hh-14;for(const c of[cv,sd]){c.width=r.width*d;c.height=r.height*d}q('sv').setAttribute('viewBox',`0 0 ${ww} ${hh}`);if(!job){me.y=GY;me.x=Math.min(me.x,ww-30)}}
// ---------- 菜 ----------
const pl={};let bx=0,bv=0,load=0,lo=0,push=0,tip=[0,0],heads=[],seeds=[],bits=[],on=0,seq=[],msg='';
function plant(st){Object.assign(pl,{st,t:0,rel:0,a:0,av:0,dry:0,fade:1,sb:1,w:st=='ripe'?.45:0});bx=bv=load=lo=push=0;on=0;seeds=[];bits=[]}
function plantStep(dt){const f=dt*Q.speed;pl.t+=f;
 // 花茎像弹簧：踩上去往下沉，松开弹回来
 lo+=(load-lo)*Math.min(1,dt*(load>lo?5:14));const goal=lo*Q.dip/100*.95+push,k=pl.st=='ripe'?210:150;for(let i=0;i<4;i++){bv+=((goal-bx)*k-bv*(on?9:6.5))*dt/4;bx+=bv*dt/4}bx=Math.max(-.7,Math.min(.85,bx));
 if(pl.st=='broken'){const lim=2.45;pl.av+=(9.5*Math.max(.12,sin(Math.min(pl.a,PI-.5)))-pl.av*1.2)*dt;pl.a+=pl.av*dt;if(pl.a>lim){pl.a=lim;pl.av*=-.32;if(Math.abs(pl.av)<.3)pl.av=0}
  const u=pl.t/Q.stop;pl.dry=ease((u-.12)/.6);pl.fade=1-ease((u-.8)/.2);if(u>=1){pl.st='re';pl.t=0;pl.sb=0}}
 else if(pl.st=='re'){pl.sb=Math.min(1,pl.t/90);if(pl.sb>=1){pl.st='bloom';pl.t=0}}
 else if(pl.st=='shed'){pl.w=Math.min(1,.47+pl.t/120);}}
function plantOpt(){const o={t:1,b:1,w:pl.w,rel:pl.rel,kind:Q.kind,seed:3,px:PXP,frill:1.2,wall:Q.where?1:0,floor:Q.where==2?1:0,bx};if(pl.st=='broken')o.brk={a:pl.a,dry:pl.dry,up:pl.fade,low:1};if(pl.st=='re'){o.sb=pl.sb;o.stub=1-ease(pl.sb/.35);o.b=Math.max(.7,1)}return o}
// 种子
const spawn=h=>{const[a,b]=base(),l=Q.kind=='lettuce',d=Math.random()*2-1;seeds.push({x:a+h.x,y:b+h.y,l,vx:d*(l?40:120)+bv*14,vy:l?-20-Math.random()*25:-60-Math.random()*80,ph:Math.random()*6.3,g:d*22+(Math.random()<.5?-14:14),fall:22+Math.random()*16,r:0})};
function seedStep(dt){for(const s of seeds){if(s.on)continue;if(s.l){const tx=s.g+sin(T/900+s.ph)*24,ty=s.fall+sin(T/520+s.ph)*10;s.vx+=(tx-s.vx)*dt*1.5;s.vy+=(ty-s.vy)*dt*1.6;s.r=s.vx*.006}else{s.vy+=330*dt;s.vx*=1-.3*dt}s.x+=s.vx*dt;s.y+=s.vy*dt;const wl=Q.where?14:-60;if(s.x<wl){s.x=wl+1;s.vx=Math.abs(s.vx)*.3;s.g=Math.abs(s.g)}if(s.y>GY){s.y=GY;s.on=1}}
 for(const b of bits){b.t+=dt;b.vy+=260*dt;b.vx*=1-1.5*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.r+=b.w*dt}bits=bits.filter(b=>b.t<1.8&&b.y<GY)}
const petals=(n0,x,y)=>{for(let i=0;i<n0;i++)bits.push({x:x+rnd(-24,24),y:y+rnd(-20,14),vx:rnd(-70,70),vy:rnd(-60,20),t:0,r:rnd(0,6),w:rnd(-6,6)})};
// ---------- 乌鸦在花上的动作 ----------
const grip=(s,k=1)=>{s.p=[...tip];s.feet=[[1,s.gl,12],[12,s.gl,-8]].map(f=>[f[0],f[1]+0*k,f[2]]);return s};
const lean=()=>bx*.9*DEG*.35*face;                              // 茎歪，人也跟着歪
const wobble=(s,k)=>{if(k<=.02)return s;s.F=mix(1,0,ease(k*3));s.m=1;s.an=30;setWing(.8*Q.flap/100+.2);s.w=(T/1000*5.2)%1;s.ts=mix(14,60,k);s.tail=8*k*sin(T/70);return s};
function perchJob(dur,f,o={}){return{dur,...o,step(t,dt){on=1;load=o.load??1;const s=stand();s.gl=H;s.th+=lean();f(t/dur,t,s,dt);return grip(s)},end(){me.x=tip[0];me.y=tip[1];o.end&&o.end()}}}
const settle=()=>perchJob(1.25,(u,t,s)=>{msg='落在花上，花茎一沉，扑着找平衡';const k=1-ease((u-.45)/.5);wobble(s,k*Math.min(1,Q.flap/40));s.th+=9*k*sin(t*9);s.hc=[36+3*k*sin(t*9+1),-110+4*k];s.ey=.6*k;s.ex=.4});
const lookAt=(d,say)=>perchJob(d,(u,t,s)=>{msg=say;const y=ease(u*5)*(1-ease((u-.42)/.14)),z=ease((u-.6)/.1);turnHead(s,y);s.ex=mix(s.ex,.8,z);s.ey=.9*z;s.R=(s.R||0)+16*z;s.hc=[s.hc[0]+3*z,s.hc[1]+5*z]});
const turnHead=(s,y)=>{s.ps=165*y;s.pt=10*y;const m=sin(PI*cl(y));s.hc=[mix(36,24,y)+2*m,mix(-110,-111,y)-1.5*m];s.th-=2.5*y};
const creak=()=>perchJob(.75,(u,t,s)=>{msg='花茎吃不住了';push=.22*ease(u);s.p=tip;s.th+=5*u*sin(t*60)*.4+6*u;s.ex=.7;s.ey=1;s.bw=-3*u;s.hc=[39,-107+2*sin(t*60)*u];s.R=18*ease(u*2);wobble(s,ease((u-.55)/.4)*.8)},{end(){pl.st='broken';pl.t=0;pl.a=Math.max(.15,Math.atan(1.2*bx));pl.av=2.2;petals(16,tip[0],tip[1]);on=0;load=push=0;bx=.25;bv=0}});
// 咬住花穗左右摇
const bitePose=(s,k,z)=>{s.th+=17*k;s.hc=[mix(36,57,k)+z*7*k,mix(-110,-66,k)+Math.abs(z)*3*k];s.R=mix(0,52,k)+z*9*k;s.ex=.5;s.ey=.8*k;s.tail=-9*k;s.hp=1;s.ts=14+16*k};
const shake=()=>{const list=[];list.push(perchJob(.45,(u,t,s)=>{msg='低头咬住花穗';bitePose(s,ease(u),0)}));
 for(let i=0;i<Q.rounds;i++){const d=.95,r0=i/Q.rounds,r1=(i+1)/Q.rounds;list.push(perchJob(d,(u,t,s)=>{msg='咬着使劲摇，种子抖了一地';const env=ease(u*6)*(1-ease((u-.85)/.15)),z=sin(t*Q.shk*2*PI)*env;push=-.34*Q.amp/100*z;bitePose(s,1,z);s.bl=.35*env;s.bw=2*env;wobble(s,.0);pl.rel=Math.max(pl.rel,mix(r0,r1,u));},{load:.8}));
  if(i<Q.rounds-1)list.push(perchJob(.38,(u,t,s)=>{msg='歇一下，再来';push=0;bitePose(s,mix(1,.82,sin(PI*u)),0)},{load:.8}))}
 list.push(perchJob(.5,(u,t,s)=>{msg='松口';push=0;pl.rel=1.01;bitePose(s,1-ease(u),0);s.k=.7*sin(PI*cl(u*1.4))}));return list};
const air=(x,y,m='stand')=>()=>{on=0;load=push=0;const d=x>=me.x?1:-1;return fly(x,y,m)};
const ground=(d,f)=>({dur:d,step(t,dt){const s=stand();f(t/d,t,s);return s}});
const glance=()=>ground(2.4,(u,t,s)=>{msg='回头看一眼，装作没事';turnHead(s,ease(u*5)*(1-ease((u-.75)/.15)))});
const side=()=>Q.where?1:-1;                                   // 从开阔的一边来
function arrive(){const s=side(),[a]=base();me.x=Q.where?ww+80:-80;me.y=Math.max(76,hh*.2);face=-s;Object.assign(me,{out:0});const tx=()=>tip;seq=[()=>{msg='';const j=fly(tip[0],tip[1],'in');j.dur-=.2;const st=j.step;j.step=(t,dt)=>{const s2=st(t,dt),l=label==='落地，收翅膀';if(l){on=1;load=1;s2.p=[...tip]}return s2};j.end=()=>{me.x=tip[0];me.y=tip[1]};return j}]}
const away=()=>{const[a]=base();return Q.where?Math.min(ww-60,a+215):a-Math.min(190,ww*.33)};
const flee=()=>{const x=away();if((x>=tip[0]?1:-1)!==face)face=-face;return fly(x,GY,'fall')};
const flyOff=()=>{const x=away(),d=x>=tip[0]?1:-1;on=0;load=0;bv=-3.2*Math.sign(bx||1);return turnThen2(d,()=>fly(x,GY))};
function turnThen2(dir,next){if(dir===face)return next();face=dir;return next()}
const A={snap:()=>{plant('bloom');arrive();seq.push(settle,()=>lookAt(Q.look,'站在花上东张西望'),creak,flee,glance)},
 ok:()=>{plant('bloom');arrive();seq.push(settle,()=>lookAt(2.8,'站在花上东张西望'),()=>perchJob(.2,()=>{}),flyOff,glance)},
 shake:()=>{plant('ripe');arrive();seq.push(settle,...shake().map(j=>()=>j),flyOff,()=>{pl.st='shed';pl.t=0;return ground(2,(u,t,s)=>{msg='种子落了一地';s.ey=.9;s.R=12*ease(u*4);s.hc=[38,-107]})})},
 re:()=>{plant('broken');pl.a=2.45;pl.av=0;pl.t=Q.stop*.7;seq=[];job=null;me.x=away();me.y=GY;face=Q.where?-1:1}};
function tick(dt){const d=dt/1000;T+=dt;plantStep(d);if(!job&&seq.length){job=seq.shift()();job.t=0}
 let s;if(job){const j=job;j.t+=d;if(j.t>=j.dur){job=null;V.still=0;j.end&&j.end();if(seq.length){job=seq.shift()();job.t=0;s=job.step(0,.001)}else{s=stand()}}else s=j.step(j.t,d)}
 else{s=stand();const b=sin(T/620);s.th+=.5*b;s.tail+=1.2*b;s.gl+=.9*b;s.feet=BX.map(f=>[f,s.gl,0])}
 s=soft(s);const o=s.p[1];snap=s;seedStep(d);if(pl.st=='ripe'&&pl.rel>0)for(const h of heads)if(h.h<pl.rel&&!h.done){}
 const line=job&&(on||msg&&label=='')?msg:job?(msg&&job.dur<=2.5&&!s.off?msg:label):pl.st=='broken'?`花折了，停 ${Math.max(0,Math.ceil(Q.stop-pl.t))} 秒`:pl.st=='re'?`重新抽薹开花 ${Math.round(pl.sb*100)}%，一共 90 秒`:pl.st=='shed'?'菜接着枯萎':'';if(q('t1').textContent!==line)q('t1').textContent=line}
let given=new Set();
function render(){const d=(devicePixelRatio||1)*zz,[a,b]=base();cx.setTransform(d,0,0,d,0,0);cx.clearRect(0,0,ww,hh);cx.save();cx.beginPath();cx.rect(Q.where?14:0,-99,ww+99,GY+99);cx.clip();cx.translate(a,b);const t=Cabbage.drawPlant(cx,plantOpt());cx.restore();
 if(t.top)tip=[a+t.top.x,b+t.top.y];heads=t;
 if(pl.st=='ripe'&&pl.rel>0)t.forEach((h,i)=>{if(h.h<pl.rel&&!given.has(i)){given.add(i);if(i%2==0)spawn(h)}});else if(pl.st!='ripe')given.clear();
 sx2.setTransform(d,0,0,d,0,0);sx2.clearRect(0,0,ww,hh);for(const s of seeds){sx2.save();sx2.translate(s.x,s.y);if(s.on){sx2.rotate(1.1*(s.ph>3?1:-1));sx2.translate(0,-3)}else sx2.rotate(s.r);if(s.l){for(const[c,w]of[['rgba(120,130,125,.55)',2],['#fff',.9]]){sx2.strokeStyle=c;sx2.lineWidth=w;sx2.beginPath();sx2.moveTo(0,0);sx2.lineTo(0,-7);for(let i=-4;i<=4;i++){sx2.moveTo(0,-7);sx2.lineTo(sin(i*.3)*8,-7-cos(i*.3)*7)}sx2.stroke()}sx2.fillStyle='#8a6d4a';sx2.beginPath();sx2.ellipse(0,2,1.6,4,0,0,7);sx2.fill()}else{sx2.fillStyle='#8a4f2a';sx2.strokeStyle='#5a3218';sx2.lineWidth=.6;sx2.beginPath();sx2.arc(0,0,2.5,0,7);sx2.fill();sx2.stroke()}sx2.restore()}
 for(const p of bits){sx2.save();sx2.globalAlpha=Math.min(1,(1.8-p.t)*2);sx2.translate(p.x,p.y);sx2.rotate(p.r);sx2.fillStyle='#fad628';sx2.strokeStyle='#c4920e';sx2.lineWidth=.5;sx2.beginPath();sx2.ellipse(0,0,3.4,2,0,0,7);sx2.fill();sx2.stroke();sx2.restore()}
 draw(c1,snap);q('fl').setAttribute('d',(Q.where!=1?`M0 ${GY}H${ww}V${hh}H0Z`:`M0 ${GY}H${ww}V${hh}H0Z`)+(Q.where?`M0 0H14V${hh}H0Z`:''))}
const c1=make(q('a1'));let snap=null;
const pick=(a,v)=>document.querySelectorAll(`[data-${a}]`).forEach(b=>b.setAttribute('aria-pressed',b.dataset[a]==v));let lastA='snap';
const play=a=>{lastA=a;job=null;given.clear();run=true;q('play').textContent='暂停';A[a]();render()};
document.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>play(b.dataset.a));
document.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{Q.kind=b.dataset.k;pick('k',Q.kind);save();play(lastA)});
document.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{Q.where=+b.dataset.w;pick('w',Q.where);save();fit();play(lastA)});pick('k',Q.kind);pick('w',Q.where);
q('play').onclick=()=>{run=!run;q('play').textContent=run?'暂停':'继续'};
q('cb').onclick=async()=>{try{await navigator.clipboard.writeText('乌鸦踩花参数 '+JSON.stringify(Q));q('cb').textContent='已复制'}catch{q('cb').textContent='复制失败'}setTimeout(()=>q('cb').textContent='复制参数',1500)};
fit();plant('bloom');me.x=-80;me.y=40;snap=stand();render();new ResizeObserver(()=>{fit();render()}).observe(q('st'));const r0=run;play('snap');if(!r0){run=false;q('play').textContent='继续'}
let last=performance.now();function frame(t){requestAnimationFrame(frame);let dt=Math.min(50,Math.max(0,t-last));if(dt<14)return;last=t;if(run){while(dt>0){const d=Math.min(12,dt);tick(d);dt-=d}render()}}requestAnimationFrame(frame);
window.__p={tick,render,A,Q,play,fit,get:()=>({pl,job,seq,snap,bx,seeds,msg,label,tip}),run:v=>run=v};
