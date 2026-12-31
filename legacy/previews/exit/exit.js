const DEF={near:58,look:1.5,yaw:74,hgt:34,go:100,joy:100,neck:64,speed:1,zoom:2},Q={...DEF};
const SD=[['near','离屏幕边多远停下',30,140,2,v=>(v/50).toFixed(1)+' 厘米'],['look','左右看多久',.6,3.5,.1,v=>v.toFixed(1)+' 秒'],['yaw','左右转多少',30,80,2,v=>v+'°'],['hgt','小跳多高',10,80,2,v=>(v/50).toFixed(1)+' 厘米'],['go','飞出去多快',50,180,5,v=>v+'%'],['speed','播放速度',.2,3,.1,v=>'× '+v.toFixed(1)],['zoom','画面放大',1.2,3,.1,v=>v.toFixed(1)+' 倍']];
try{const o=JSON.parse(localStorage.getItem('exit1')||'{}');for(const k in DEF)if(typeof o[k]===typeof DEF[k]&&k!=='speed')Q[k]=o[k]}catch{}
const save=()=>{try{localStorage.setItem('exit1',JSON.stringify(Q))}catch{}};
q('sl').innerHTML=SD.map(d=>`<label for="${d[0]}"><span>${d[1]}</span><output id="${d[0]}o"></output><input id="${d[0]}" type="range" min="${d[2]}" max="${d[3]}" step="${d[4]}"></label>`).join('');
const sync=()=>{for(const d of SD){q(d[0]).value=Q[d[0]];q(d[0]+'o').textContent=d[5](Q[d[0]])}};for(const d of SD)q(d[0]).oninput=e=>{Q[d[0]]=+e.target.value;if(d[0]=='zoom')fit();sync();save()};sync();
let snap=null,ww=400,hh=180,run=!matchMedia('(prefers-reduced-motion: reduce)').matches,msg='',seq=[],side=1,rest1=0,cnt=0;var wm='照常溜达';
function fit(){const r=q('sv').getBoundingClientRect(),g0=GY,z=Math.min(Q.zoom,r.width/260);ww=r.width/z;hh=r.height/z;GY=hh-14;q('sv').setAttribute('viewBox',`0 0 ${ww} ${hh}`);q('fl').setAttribute('d',`M0 ${GY}H${ww}V${hh}H0Z`);me.y+=GY-g0;if(snap)snap.p[1]+=GY-g0}
/*POSE*/
/*WALK*/
/*MOVE*/
// 临走前左右看看：站住，头转过去停一下，再转另一边
const look2=()=>{const g=-1,K=[[0,0],[.13,1],[.42,1],[.54,-1],[.84,-1],[1,0]];return J(Q.look,(u,t,s)=>{msg='临走前左右看看';let y=0;for(let i=1;i<K.length;i++)if(u<=K[i][0]){y=mix(K[i-1][1],K[i][1],ease((u-K[i-1][0])/(K[i][0]-K[i-1][0])));break}const m=Math.abs(y);body(s,{...UP,x:36-3*m,y:-110-1.5*m});s.ps=Q.yaw*y*g;s.ex=.4})};
// 一个小跳：蹲、蹬地，扇着翅膀低低地飞过屏幕边
const hopOut=()=>{const dir=face,x0=me.x,x1=dir>0?ww+75:-75,D=Math.abs(x1-x0),TA=(.34+D/260)*100/Q.go,n0=Math.max(2,Math.round(TA*4.4)),t0=.2;return J(t0+TA,(u,t,s)=>{
 if(t<t0){msg='往下一蹲';const v=ease(t/t0);body(s,{P:mix(-2.5,13,v),x:36+2*v,y:-110+11*v,R:4*v});s.gl=H-17*v;s.feet=BX.map(b=>[b,s.gl,0]);s.F=1-.6*v;s.w=.93;s.an=40;setWing(1);s.ey=-.2;return}
 t-=t0;msg='小跳一下，飞出屏幕';const v=t/TA,e=ease(v/.16),up=Q.hgt*(1-Math.pow(1-cl(v/.55),2.2))+8*ease((v-.55)/.45),w=.93+v*n0,b=sin(2*PI*(w-.3));body(s,{P:mix(13,-13+17*ease((v-.12)/.4),e),x:mix(38,45,e),y:mix(-99,-104,e),R:mix(4,-9+7*v,e)});s.p=[mix(x0,x1,mix(v,v*v,.45)),me.y-up-2.2*b*cl(v*4)];s.gl=H;s.F=.4*(1-ease(v/.12));s.w=w;s.an=mix(40,31,e);setWing(mix(1.08,.92,v));s.ts=mix(26,20,v);s.off=1;const k=ease(v/.3);s.hp=mix(.8,.95,k);s.feet=BX.map((f,i)=>[mix(f-9*e,-22+i*10,k),mix(H+6*e,-14,k),mix(20*e,56,k)]);s.ex=.9;s.ey=-.1},()=>{me.out=1})};
function play(){face=side;me.out=0;me.y=GY;me.x=side>0?Math.max(-45,ww-Q.near-230):Math.min(ww+45,Q.near+230);cur={...UP};snap=null;bl0=null;lastJ=null;rest1=0;const xe=side>0?ww-Q.near:Q.near;seq=[()=>walk(xe),look2,hopOut];job=null}
let lastJ=null,bl0=null,blT=0;
function tick(dt){const d=dt/1000*Q.speed;T+=dt*Q.speed;let s,i=0;while(!job&&seq.length&&i++<5){job=seq.shift()();if(job)job.t=0}
 if(job){const j=job;j.t+=d;if(j.t>=j.dur){s=j.step(j.dur,d);job=null;j.end&&j.end()}else s=j.step(j.t,d)}else{s=stand();s.p=[-300,-300];msg='走了';rest1+=d;if(rest1>1.3){cnt++;if(auto)side=-side;play()}}
/*BLEND*/
 snap=s}
auto=true;const c1=make(q('a1'));
function render(){draw(c1,snap);if(q('t1').textContent!==msg)q('t1').textContent=msg}
const mark=()=>document.querySelectorAll('[data-d]').forEach(b=>b.setAttribute('aria-pressed',auto?b.dataset.d=='0':+b.dataset.d==side)),go=()=>{run=true;q('play').textContent='暂停'};
document.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{auto=b.dataset.d=='0';if(!auto)side=+b.dataset.d;mark();go();play()});
q('again').onclick=()=>{go();play()};q('slow').onclick=()=>{Q.speed=Q.speed<=.35?1:.3;sync()};q('play').onclick=()=>{run=!run;q('play').textContent=run?'暂停':'继续'};
q('cb').onclick=async()=>{try{await navigator.clipboard.writeText('乌鸦走出屏幕参数 '+JSON.stringify(Q));q('cb').textContent='已复制'}catch{q('cb').textContent='复制失败'}setTimeout(()=>q('cb').textContent='复制参数',1500)};
fit();new ResizeObserver(()=>{fit();if(snap)render()}).observe(q('sv'));mark();play();if(!run){q('play').textContent='继续';for(let i=0;i<120;i++)tick(12)}else tick(1);render();
let last=performance.now();function frame(t){requestAnimationFrame(frame);let dt=Math.min(50,Math.max(0,t-last));if(dt<14)return;last=t;if(run){while(dt>0){const d=Math.min(12,dt);tick(d);dt-=d}render()}}requestAnimationFrame(frame);
window.__e={tick,render,Q,run:x=>run=x,set:x=>{auto=false;side=x;play()},get:()=>({snap,msg,cnt,ww,GY,me})};
