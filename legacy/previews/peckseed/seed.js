const DEF={bend:18,down:.9,up:.7,gap:22,look:1.6,yaw:55,toss:.34,way:50,speed:1,zoom:2.4,kind:'cabbage'},Q={...DEF};
const SD=[['bend','身子弯多少',8,34,1,v=>v+'°'],['down','弯下去用多久',.4,2,.05,v=>v.toFixed(2)+' 秒'],['up','抬头用多久',.3,1.6,.05,v=>v.toFixed(2)+' 秒'],['gap','嘴张多大',8,60,2,v=>v+'%'],['look','左右看多久',.6,3.5,.1,v=>v.toFixed(1)+' 秒'],['yaw','左右转多少',20,80,5,v=>v+'°'],['toss','吞那一下多快',.18,.8,.02,v=>v.toFixed(2)+' 秒'],['way','抬头再吞的几率',0,100,5,v=>v+'%'],['speed','播放速度',.2,3,.1,v=>'× '+v.toFixed(1)],['zoom','画面放大',1.2,3.6,.1,v=>v.toFixed(1)+' 倍']];
try{const o=JSON.parse(localStorage.getItem('seed1')||'{}');for(const k in DEF)if(typeof o[k]===typeof DEF[k]&&k!=='speed')Q[k]=o[k]}catch{}
const save=()=>{try{localStorage.setItem('seed1',JSON.stringify(Q))}catch{}};
q('sl').innerHTML=SD.map(d=>`<label for="${d[0]}"><span>${d[1]}</span><output id="${d[0]}o"></output><input id="${d[0]}" type="range" min="${d[2]}" max="${d[3]}" step="${d[4]}"></label>`).join('');
const sync=()=>{for(const d of SD){q(d[0]).value=Q[d[0]];q(d[0]+'o').textContent=d[5](Q[d[0]])}};for(const d of SD)q(d[0]).oninput=e=>{Q[d[0]]=+e.target.value;if(d[0]=='zoom')fit();sync();save()};sync();
let snap=null,ww=400,hh=180,run=!matchMedia('(prefers-reduced-motion: reduce)').matches,seeds=[],held=null,msg='',seq=[],force=null,eaten=0;
function fit(){const r=q('sv').getBoundingClientRect(),z=Math.min(Q.zoom,r.width/250);ww=r.width/z;hh=r.height/z;GY=hh-16;q('sv').setAttribute('viewBox',`0 0 ${ww} ${hh}`);q('fl').setAttribute('d',`M0 ${GY}H${ww}V${hh}H0Z`);if(snap)snap.p[1]+=GY-me.y;me.y=GY;me.x=Math.max(30,Math.min(ww-30,me.x));for(const s of seeds){s.x=Math.max(8,Math.min(ww-8,s.x));if(s.on)s.y=GY}}
const sow=(x,y)=>seeds.push({x,y,vy:0,on:0,ph:Math.random()*6.3,l:Q.kind=='lettuce'});
const shape=(l,k=1)=>l?`<g stroke="#7d8782" stroke-width="1.5" opacity=".6"><path d="M0 0V-7M0 -7L-7 -11M0 -7L-4 -13M0 -7V-14M0 -7L4 -13M0 -7L7 -11"/></g><path d="M0 0V-7M0 -7L-7 -11M0 -7L-4 -13M0 -7V-14M0 -7L4 -13M0 -7L7 -11" stroke="#fff" stroke-width=".8"/><ellipse cy="2" rx="1.6" ry="4" fill="#a98f63" stroke="#6b5632" stroke-width=".4"/>`:`<circle r="2.6" fill="#8a4f2a" stroke="#4f2c14" stroke-width=".5"/><circle cx="-.8" cy="-.9" r=".7" fill="#c98a5a"/>`;
const drawS=(s,k=1)=>`<g transform="translate(${s.x.toFixed(2)} ${(s.y-(s.on?(s.l?1.6:2.4)*k:0)).toFixed(2)}) rotate(${s.on?(s.l?70*(s.ph>3?1:-1):0):s.r||0}) scale(${k.toFixed(3)})">${shape(s.l)}</g>`;
// ---------- 姿势 ----------
const BK=[64,14],rot2=(v,a)=>[v[0]*cos(a)-v[1]*sin(a),v[0]*sin(a)+v[1]*cos(a)],L2W=(s,l)=>[s.p[0]+S*s.sx*(l[0]-6.5),s.p[1]+S*(l[1]-s.gl)],W2L=(s,w)=>[(w[0]-s.p[0])/(S*s.sx)+6.5,(w[1]-s.p[1])/S+s.gl];
const VERT=78,HT=()=>held.l?.95:.86;                                                  // 头转到这个角度，嘴正好竖直朝下
// 嘴里某一点的位置：t=1 是嘴尖，t=0.35 是嘴根
const inBeak=(s,t)=>{const y=(s.ps||0)/DEG,v=rot2([mix(14,63,t)*cos(y),mix(7,14.5,t)],(s.R||0)/DEG);return L2W(s,[s.hc[0]+v[0],s.hc[1]+v[1]])};
// 身子绕胯转 P 度；脖子把头送到 hc；够不着时脖子最多伸到 46
function body(s,P0,hc,R0){const v=rot2([13,-48],P0/DEG),nb=[5+v[0],-36+v[1]],d=[hc[0]-nb[0],hc[1]-nb[1]],l=Math.hypot(...d)||1,m=Math.min(l,46);s.hip=1;s.th=P0;s.bx=0;s.by=0;s.hc=[nb[0]+d[0]/l*m,nb[1]+d[1]/l*m];s.R=R0;s.tail=-3+2*cl(P0/20);return s}
const UPH=[36,-110],J=(dur,f,end)=>({dur,step(t,dt){const s=stand();s.sx=face;s.p=[me.x,GY];return f(Math.min(1,t/dur),t,s,dt)||s},end});
let aim=null;                                                   // 正要吃的那颗
const downH=()=>{const lx=W2L({p:[me.x,GY],sx:face,gl:H},[aim.x,GY])[0],v=rot2(BK,VERT/DEG);return[lx-v[0],H-2.5-v[1]]};
const smoothB=(u,k)=>ease(cl(u*(1+k)-k));                        // 身子先动，脖子稍晚跟上
const goDown=()=>J(Q.down,(u,t,s)=>{msg='弯下去：身子弯一点，剩下的脖子补上';const h=downH(),b=ease(cl(u*1.15)),n0=smoothB(u,.22),r=ease(cl(u*1.35-.1));body(s,mix(-2.5,Q.bend,b),[mix(UPH[0],h[0],n0)+5*sin(PI*n0),mix(UPH[1],h[1],n0)],mix(0,VERT,r));s.k=Q.gap/100*ease((u-.55)/.3);s.ex=.6;s.ey=.5*u});
const nip=()=>J(.32,(u,t,s)=>{msg='微微张嘴，夹住种子';const h=downH();body(s,Q.bend+1.2*sin(PI*u),[h[0],h[1]],VERT);const z=ease(u/.7);s.k=Q.gap/100*mix(1,.42,z);s.ex=.7;s.ey=.6;aim.k=mix(1,.55,ease(u*1.3));if(u>.55&&!held){held=aim;aim.gone=1;held.t=1}if(held)held.t=mix(1,HT(),ease((u-.55)/.45))});
// 吃法一：嘴一直竖直，头往上带，种子顺着嘴缩进去
const liftEat=()=>J(Q.up,(u,t,s)=>{msg='头带着嘴往上提，嘴还是竖直的，种子顺势进嘴';const h=downH(),z=ease(u);body(s,mix(Q.bend,Q.bend*.45,z),[h[0]-6*z,h[1]-21*z],VERT-5*sin(PI*u)-3*z);s.k=Q.gap/100*(.42+.35*Math.abs(sin(u*PI*2))*(1-u));s.ex=.6;s.ey=.4;if(held){held.t=mix(HT(),.12,ease(cl(u*1.25)));held.k=.55*(1-ease(cl(u*1.35-.25)))}},()=>{held=null;eaten++});
const settle=()=>J(.42,(u,t,s)=>{msg='抬起头';const h=downH(),z=ease(u);body(s,mix(Q.bend*.45,-2.5,z),[mix(h[0]-6,UPH[0],z),mix(h[1]-21,UPH[1],z)],mix(VERT-3,0,z));s.k=.05*(1-z)});
// 吃法二：夹着抬头，左右看看，头一撤一送，种子落进嘴里
const liftHold=()=>J(Q.up*1.05,(u,t,s)=>{msg='夹着种子抬起头';const h=downH(),b=ease(cl(u*1.1)),z=smoothB(u,.12);body(s,mix(Q.bend,-2.5,b),[mix(h[0],UPH[0],z)+4*sin(PI*z),mix(h[1],UPH[1],z)],mix(VERT,-3,ease(cl(u*1.15-.05))));s.k=Q.gap/100*.42;if(held){held.t=HT();held.k=.55}});
const lookLR=()=>J(Q.look,(u,t,s)=>{msg='嘴夹着，左右看看';const y=u<.42?ease(u/.12)*(1-ease((u-.34)/.08)):-ease((u-.42)/.12)*(1-ease((u-.88)/.12));body(s,-2.5,[UPH[0]-3*Math.abs(y),UPH[1]-1*Math.abs(y)],-3);s.ps=Q.yaw*y;s.k=Q.gap/100*.42;s.ex=.3;if(held){held.t=HT();held.k=.55}});
let fx=null;const gulp=()=>{fx=null;return J(Q.toss,(u,t,s)=>{msg='头往后一撤，松口，种子落进嘴里';
 const back=u<.36?ease(u/.36):1-ease((u-.36)/.3),fw=sin(PI*cl((u-.5)/.5));body(s,-2.5,[UPH[0]-11*back+4*fw,UPH[1]-2*back],-3-9*back+3*fw);s.k=u<.62?mix(Q.gap/100*.42,.55,ease(u/.28)):.55*(1-ease((u-.62)/.2));
 // 松口后种子留在半空，头迎上去把它含住
 if(held){const tipP=inBeak(s,HT());if(u<.2){held.t=HT();held.free=null}else{if(!held.free)held.free=[...tipP];const v=(u-.2)/.42;held.free[1]+=.05;const m=inBeak(s,.12),z=ease(cl(v));held.w=[mix(held.free[0],m[0],z),mix(held.free[1],m[1],z)-2.2*sin(PI*cl(v))];held.k=.55*(1-ease(cl(v*1.5-.5)));if(v>=1)held=null}}
 s.ex=.5},()=>{held=null;eaten++})};
const swallow=()=>J(.3,(u,t,s)=>{msg='咽下去';const z=sin(PI*u);body(s,-2.5,[UPH[0]+1*z,UPH[1]+2.5*z],2*z);s.bl=Math.max(s.bl,.5*z)});
// ---------- 走到种子跟前 ----------
function wfoot(p){const A=22;p-=Math.floor(p);if(p<.6)return[A-2*A*p/.6,0,0];const u=(p-.6)/.4;return[-A+2*A*ease(u),-15*sin(PI*u),u<.6?42*sin(PI*u/.6):-12*sin(PI*(u-.6)/.4)]}
const flip=d=>{const f0=face;return J(.24,(u,t,s)=>{msg='转身';const c=cos(PI*u),a=4*u*(1-u);s.sx=(u<.5?f0:d)*Math.max(.1,Math.abs(c));s.p=[me.x,GY-6*a];s.feet=BX.map(b=>[b,H+5*a,12*a])},()=>{face=d})};
const walk=x1=>{const x0=me.x,D0=Math.abs(x1-x0)/S,dir=x1>=x0?1:-1,v=90,r=Math.min(.28,D0/v),dur=D0/v+r;return J(dur,(u,t,s)=>{msg='走到种子跟前';const d=t<r?v*t*t/2/r:t<dur-r?v*(t-r/2):D0-v*(dur-t)*(dur-t)/2/r,ph=d/(44/.6),m=Math.min(ease(t/r),ease((dur-t)/r),1);s.p=[x0+dir*S*d,GY];s.gl=H+2.2*m*cos(ph*4*PI+.6);s.th+=1.6*m*sin(ph*2*PI);s.tail+=2.5*m*sin(ph*4*PI);s.ey=.6;s.feet=[0,1].map(i=>{const f=wfoot((dir===face?1:-1)*ph+i*.5);return[mix(BX[i],f[0]+(i?8:-1),m),s.gl+f[1]*m,f[2]*m]})},()=>{me.x=x1})};
const REACH=57;                                                 // 站好后，种子在身前这么远最顺
function plan(){const live=seeds.filter(s=>s.on&&!s.gone);if(!live.length){return[]}
 const lx=s=>((s.x-me.x)/(S*face)+6.5);let near=live.filter(s=>lx(s)>48&&lx(s)<68);aim=near.sort((a,b)=>Math.abs(lx(a)-REACH)-Math.abs(lx(b)-REACH))[0]||live.sort((a,b)=>Math.abs(a.x-me.x)-Math.abs(b.x-me.x))[0];const o=[];
 if(!near.includes(aim)){let d=aim.x>=me.x?1:-1,x=aim.x-d*S*(REACH-6.5);if(x<16||x>ww-16){d=-d;x=aim.x-d*S*(REACH-6.5)}if(d!==face)o.push(()=>flip(d));if(Math.abs(x-me.x)>2)o.push(()=>walk(x))}
 const w=force??(Math.random()*100<Q.way?2:1);o.push(goDown,nip,...(w==2?[liftHold,lookLR,gulp,swallow]:[liftEat,settle]),()=>J(rnd(.12,.45),(u,t,s)=>{msg='找下一颗';body(s,-2.5,UPH,0);s.ey=.7}));return o}
let idleT=0;function tick(dt){const d=dt/1000*Q.speed;T+=dt*Q.speed;for(const s of seeds)if(!s.on){if(s.l){s.vy+=(26-s.vy)*d*3;s.x+=sin(T/500+s.ph)*8*d;s.r=sin(T/600+s.ph)*10}else s.vy+=420*d;s.y+=s.vy*d;if(s.y>=GY){s.y=GY;s.on=1}}
 seeds=seeds.filter(s=>!s.gone||s===aim);let s;if(!job){if(!seq.length)seq=plan();if(seq.length){job=seq.shift()();job.t=0}}
 if(job){const j=job;j.t+=d;if(j.t>=j.dur){s=j.step(j.dur,d);j.end&&j.end();job=null}else s=j.step(j.t,d)}
 else{s=stand();s.sx=face;s.p=[me.x,GY];const b=sin(T/620);body(s,-2.5+.5*b,UPH,0);s.tail+=1.2*b;s.gl+=.9*b;s.feet=BX.map(f=>[f,s.gl,0]);msg=eaten?'吃完了，再撒一点？':'点一下地面，撒一颗种子'}
 snap=s}
const c1=make(q('a1'));
function render(){draw(c1,snap);q('sd').innerHTML=seeds.filter(s=>!s.gone).map(s=>drawS(s,s.k??1)).join('');
 if(held&&held.gone){const p=held.w||inBeak(snap,held.t??1),a=Math.max(0,held.k??.55);q('hs').innerHTML=a>.02?`<g transform="translate(${p[0].toFixed(2)} ${p[1].toFixed(2)}) scale(${a.toFixed(3)})">${shape(held.l)}</g>`:''}else q('hs').innerHTML='';
 if(q('t1').textContent!==msg)q('t1').textContent=msg}
const mark=()=>{document.querySelectorAll('[data-f]').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.f||null)==force));document.querySelectorAll('[data-k]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k==Q.kind))};
const go=()=>{run=true;q('play').textContent='暂停'};
const scatter=n0=>{for(let i=0;i<n0;i++)sow(rnd(30,ww-30),rnd(-40,20))};
document.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{force=b.dataset.f?+b.dataset.f:null;mark();go();if(!job||job.dur<.5)seq=[];if(seeds.filter(s=>!s.gone).length<2)scatter(4)});
document.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{Q.kind=b.dataset.k;for(const s of seeds)s.l=Q.kind=='lettuce';mark();save()});
q('sow').onclick=()=>{scatter(6);go()};q('slow').onclick=()=>{Q.speed=Q.speed<=.35?1:.3;sync()};q('play').onclick=()=>{run=!run;q('play').textContent=run?'暂停':'继续'};
q('sv').onclick=e=>{const r=q('sv').getBoundingClientRect();sow((e.clientX-r.left)/r.width*ww,Math.min(GY-20,(e.clientY-r.top)/r.height*hh));go()};
q('cb').onclick=async()=>{try{await navigator.clipboard.writeText('乌鸦吃种子参数 '+JSON.stringify(Q));q('cb').textContent='已复制'}catch{q('cb').textContent='复制失败'}setTimeout(()=>q('cb').textContent='复制参数',1500)};
me.x=70;fit();new ResizeObserver(fit).observe(q('sv'));mark();for(const f of[.38,.47,.62,.7,.85])sow(ww*f,GY-2);if(!run)q('play').textContent='继续';tick(1);render();
let last=performance.now();function frame(t){requestAnimationFrame(frame);let dt=Math.min(50,Math.max(0,t-last));if(dt<14)return;last=t;if(run){while(dt>0){const d=Math.min(12,dt);tick(d);dt-=d}render()}}requestAnimationFrame(frame);
window.__s={tick,render,Q,run:v=>run=v,set:(f,l)=>{force=f;Q.kind=l?'lettuce':'cabbage';seeds=[];held=null;job=null;seq=[];me.x=70;face=1;seeds.push({x:70+S*(57-6.5),y:GY,on:1,ph:4,l:!!l})},add:n=>scatter(n),get:()=>({seeds,held,job,snap,msg,eaten})};
