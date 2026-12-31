const DEF={hour:9,beam:100,dust:100,bh:4.6,sw:5.2,inT:20,tmin:120,tmax:240,outT:20,hold:9,flat:20,open:100,ff:6,neck:64,joy:100,speed:1,zoom:2.2},Q={...DEF};
const hm=v=>`${Math.floor(v)}:${v%1?'30':'00'}`;
const SD=[['hour','现在几点（决定光从哪边来）',6,18,.5,hm],['beam','光柱浓淡',0,250,5,v=>v?v+'%':'不要光柱'],['bh','光柱多高',2,10,.5,v=>v.toFixed(1)+' 厘米'],['dust','灰尘多少',0,250,10,v=>v+'%'],['sw','光斑多宽',3,9,.2,v=>v.toFixed(1)+' 厘米'],['hold','一个姿势晒多久（预览用）',3,60,1,v=>v+' 秒'],['open','嘴张多大',30,160,5,v=>v+'%'],['flat','趴平的几率',0,100,5,v=>v+'%'],['ff','乌鸦不在时光斑快进（预览用）',1,12,1,v=>v>1?v+' 倍':'不快进'],['speed','播放速度',.2,2,.1,v=>'× '+v.toFixed(1)],['zoom','画面放大',1,4,.1,v=>v.toFixed(1)+' 倍']];
try{const o=JSON.parse(localStorage.getItem('sun1')||'{}');for(const k in DEF)if(typeof o[k]===typeof DEF[k]&&k!=='speed')Q[k]=o[k]}catch{}
const save=()=>{try{localStorage.setItem('sun1',JSON.stringify(Q))}catch{}};
q('sl').innerHTML=SD.map(d=>`<label for="${d[0]}"><span>${d[1]}</span><output id="${d[0]}o"></output><input id="${d[0]}" type="range" min="${d[2]}" max="${d[3]}" step="${d[4]}"></label>`).join('');
const sync=()=>{for(const d of SD){q(d[0]).value=Q[d[0]];q(d[0]+'o').textContent=d[5](Q[d[0]])}};for(const d of SD)q(d[0]).oninput=e=>{Q[d[0]]=+e.target.value;if(d[0]=='zoom')fit();sync();save()};
let snap=null,ww=400,hh=180,run=!matchMedia('(prefers-reduced-motion: reduce)').matches,msg='',seq=[],only='',bg='page',pt=null;var wm='走进光里';const cT=1e9;
PIN.w.p=PIN.t.p=1;
/*POSE*/
/*WALK*/
/*MOVE*/
// ───── 阳光：底边一块光斑 + 矮光柱 + 灰尘。自己计时
const Lt={x:0,w:5,g:0,st:0,t:0,dur:150,ph:0,tl:0};let DU=[];
const TILT=()=>(12-Q.hour)/6*52/DEG,SIDE=()=>Q.hour<=12?-1:1;// 光从哪边来：上午左、下午右
const RXL=()=>Lt.w*25,LIT=x=>Lt.g*cl(1.25-Math.abs(x-Lt.x)/RXL()*1.1);
function newSun(){Lt.w=Q.sw*rnd(.88,1.12);Lt.g=0;Lt.t=0;Lt.st=1;Lt.dur=rnd(Q.tmin,Q.tmax)}
function sunStep(d,k){Lt.ph+=d;const e=d*k;if(Lt.st==1&&(Lt.g+=e/Q.inT)>=1){Lt.g=1;Lt.st=2;Lt.t=0}else if(Lt.st==2&&(Lt.t+=e)>=Lt.dur)Lt.st=3;else if(Lt.st==3&&(Lt.g-=e/Q.outT)<=0){Lt.g=0;Lt.st=0}
 Lt.tl+=(TILT()-Lt.tl)*Math.min(1,d*3);const N=Math.round(14*Q.dust/100);while(DU.length<N)DU.push({u:rnd(-.85,.85),h:rnd(.02,.95),r:rnd(.4,.95),p:rnd(0,9),v:rnd(.6,1.4),s:rnd(-1,1)});DU.length=Math.min(DU.length,N);
 for(const m of DU){m.h+=(.012*sin(Lt.ph*.23*m.v+m.p)+.006*m.s)*d;m.u+=(.03*sin(Lt.ph*.31*m.v+m.p*2)+.008*m.s)*d;if(m.h<0||m.h>1)m.s=-m.s,m.h=cl(m.h);if(Math.abs(m.u)>.9)m.u*=.995}}
// 光柱用斜着的长条画：左右两边化开，越往上越淡
const BM=[[-.42,.52,.8,.31],[.12,.34,1,.23],[.52,.42,.62,.41]];
const sunDefs=`<defs><linearGradient id="bh0" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#FFCF70" stop-opacity="0"/><stop offset=".28" stop-color="#FFD68A" stop-opacity=".75"/><stop offset=".55" stop-color="#FFE2A8" stop-opacity="1"/><stop offset=".78" stop-color="#FFD68A" stop-opacity=".6"/><stop offset="1" stop-color="#FFCF70" stop-opacity="0"/></linearGradient><linearGradient id="bv0" x1="0" x2="0" y1="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="1"/><stop offset=".35" stop-color="#fff" stop-opacity=".62"/><stop offset=".7" stop-color="#fff" stop-opacity=".2"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="bm0" maskContentUnits="objectBoundingBox"><rect width="1" height="1" fill="url(#bv0)"/></mask><radialGradient id="sp0" cx=".5" cy="1" r="1" gradientTransform="translate(0 0)"><stop offset="0" stop-color="#FFE7B0" stop-opacity=".85"/><stop offset=".45" stop-color="#FFD88C" stop-opacity=".5"/><stop offset=".78" stop-color="#FFCF78" stop-opacity=".16"/><stop offset="1" stop-color="#FFCF78" stop-opacity="0"/></radialGradient><radialGradient id="sh0"><stop offset="0" stop-color="#1B2233" stop-opacity=".5"/><stop offset=".6" stop-color="#1B2233" stop-opacity=".26"/><stop offset="1" stop-color="#1B2233" stop-opacity="0"/></radialGradient></defs>`;
q('sd').innerHTML=sunDefs;
function beams(f){if(Lt.g<.01||!Q.beam)return'';const H0=Q.bh*50,W=RXL(),tl=Lt.tl;return`<g transform="translate(${n(Lt.x)} ${n(GY)}) skewX(${n(tl*DEG)})">`+BM.map(([c,w,a,fr],i)=>{const al=.24*a*(.78+.22*sin(Lt.ph*fr*2+i*2))*Lt.g*Q.beam/100*f;return`<g mask="url(#bm0)" opacity="${Math.min(.8,al).toFixed(3)}"><rect x="${n((c-w)*W)}" y="${n(-H0*(1-.12*i))}" width="${n(2*w*W)}" height="${n(H0*(1-.12*i))}" fill="url(#bh0)"/></g>`}).join('')+'</g>'}
function spot(){if(Lt.g<.01)return'';const W=RXL()*1.08;return`<ellipse cx="${n(Lt.x)}" cy="${n(GY)}" rx="${n(W)}" ry="${n(7.5)}" fill="url(#sp0)" opacity="${(Lt.g*(.92+.08*sin(Lt.ph*.5))).toFixed(2)}"/>`}
function dust(){if(Lt.g<.02)return'';const H0=Q.bh*46,W=RXL(),t=Math.tan(Lt.tl);return DU.map(m=>{const y=m.h*H0,x=Lt.x+m.u*W-y*t,tw=.5+.5*sin(Lt.ph*1.1*m.v+m.p*3);return`<circle cx="${n(x)}" cy="${n(GY-1-y)}" r="${m.r.toFixed(2)}" fill="#FFE9B8" stroke="#C99A3C" stroke-width=".15" stroke-opacity=".5" opacity="${(Lt.g*(.25+.65*tw)*(1-m.h*.55)*(1-Math.abs(m.u)*.4)).toFixed(2)}"/>`}).join('')}
function shadow(){if(!snap||snap.p[0]<-100)return'';const a=LIT(snap.p[0]);if(a<.02)return'';const f=snap.fl||0,t=Math.tan(Lt.tl);return`<ellipse cx="${n(snap.p[0]+t*13)}" cy="${n(GY-.6)}" rx="${n(26+f*12+Math.abs(t)*7)}" ry="2.6" fill="url(#sh0)" opacity="${(a*.8).toFixed(2)}"/>`}
// ───── 姿势
function sunPose(s,{e=0,m=0,fl=0,t=0,pant=1,look=0,hs=1,ow=null,ofw=null}){// e 蹲好 0–1；m 张嘴；fl 趴平
 const br=.5-.5*cos(t*2*PI/2.9),pn=sin(t*2*PI*1.55);// 永远背朝太阳：背、翅膀、尾巴都晒得到
 const A={P:6,x:mix(33,30,(1-hs)/2),y:-103,R:mix(-26,-36,(1+hs)/2)},B={P:7,x:62,y:-41,R:-9},c=lerp(lerp(UP,A,e),B,fl);body(s,c);
 s.gl=H-mix(17*e,31,fl);const g=s.gl;s.feet=BX.map((b,i)=>[mix(b+(i?5:-5)*e,[-2,8][i],ease(fl*2)),mix(g,-36,ease((fl-.25)/.5)),0]);s.fl=fl;
 s.fy=fl;s.nk=1-.75*fl;s.pf=mix(1.05*e,.25,fl)+.14*br*Math.max(e,fl);s.ro=-29*hs*Math.max(e,fl)*mix(1,.9,fl)*(1-look);s.ps=18*Math.max(e,fl)*(1-look);
 s.k=m*Q.open/100*(.36+.035*pn*pant);if(m>.5)s.mm=2;s.hc[1]+=.7*pn*m*pant;s.ll=Math.max(.5*e,.72*fl)*(1-look*.9);s.ex=-.2*e;s.ey=-.5*e*(1-fl);
 const o=Math.max(e,fl);s.tq=o;s.ta=mix(165,171,fl)+.8*br;s.ts=mix(14,mix(92,108,fl),o);
 s.ow=ow??ease(o);s.of=fl;s.ofw=0;s.wbr=br*o;
 return s}
const stay=(d,m)=>J(d,(u,t,s)=>{msg=m;body(s,UP)});
const squint=()=>J(1.9,(u,t,s)=>{msg='抬头，被太阳照得眯起眼';const e=ease(u*4)*ease((1-u)*5);body(s,lerp(UP,{P:-7,x:31,y:-113,R:-30},e));s.ll=.62*e;s.ro=8*e*sin(t*3);s.pf=.25*e});
const nudge=()=>walk(me.x+face*rnd(9,15));
const OPEN=2.1,WB=u=>cl(u)+.045*sin(PI*cl((u-.8)/.35));// 开到头再往外送一点点，放松落回
const down=()=>J(3.1,(u,t,s)=>{const e=ease(t/1.1);msg=t<.75?'背对太阳蹲下，蓬起羽毛':'翅膀往外撑开：肘和腕一起打开，飞羽一根根滑出来';sunPose(s,{e,m:ease((t-2.2)/.8),ow:WB((t-.75)/OPEN),t:0});s.th+=1.2*sin(t*11)*sin(PI*cl(t/1.1))});
const bask=(d,hs)=>{let bk=rnd(2,4);return J(d,(u,t,s)=>{msg='背朝太阳，翼尖对着太阳，张着嘴一动不动';sunPose(s,{e:1,m:1,t,hs});if(t>bk){const v=(t-bk)/.35;s.ll=Math.max(s.ll,sin(PI*cl(v)));if(v>1)bk=t+rnd(2.5,5)}})};
const shift=()=>J(1.6,(u,t,s)=>{msg='头换一边歪，翅膀往里收一点再撑开';const k=ease((u-.15)/.7),b=sin(PI*cl(u));sunPose(s,{e:1,m:1-.8*b,hs:mix(1,-1,k),ow:1-.3*b*b,t:0});s.th+=1.1*sin(t*9)*b});
const up=()=>J(2.3,(u,t,s)=>{msg=t<1.5?'合上嘴，翅膀一节节收回去':'站起来';sunPose(s,{e:1-ease((t-1.15)/1.1),m:1-ease(t/.4),hs:-1,ow:1-cl((t-.15)/1.6),t:0})});
const lie=()=>J(3.2,(u,t,s)=>{msg=t<1.1?'肚子贴地，趴下来':'翅膀贴着地慢慢摊开';sunPose(s,{e:ease(t/.8),fl:ease((t-.35)/1.1),m:ease((t-2.4)/.7),ow:WB((t-.8)/OPEN),ofw:cl((t-1)/OPEN),t:0});s.th+=1.6*sin(t*13)*sin(PI*cl(t/1.5))});
let start=0;
const dead=d=>{let bk=rnd(2.5,5);start=0;let r=0;return J(d,(u,t,s,dt)=>{r+=((start>0?1:0)-r)*Math.min(1,dt*(start>0?16:3));start=Math.max(0,start-dt);const near=start>0;msg=near?'突然惊醒，抬头看你一眼':r>.3?'没事，接着晒':'趴着不动，像死了一样';sunPose(s,{e:1,fl:1,m:1-ease(r*1.5),t,look:r});if(r>.01){const v0=s.hc;s.hc=[mix(v0[0],56,r),mix(v0[1],-88,r)];s.R=mix(s.R,-6,r);s.k*=1-r;s.ex=.4*r;s.pf*=1-.5*r}else if(t>bk){const v=(t-bk)/.4;s.ll=Math.max(s.ll,sin(PI*cl(v)));if(v>1)bk=t+rnd(3,6)}})};
const getUp=()=>J(2.7,(u,t,s)=>{msg=t<1.4?'抬起头，翅膀收回来':'爬起来';sunPose(s,{e:1-ease((t-1.8)/.85),fl:1-ease((t-.7)/1.1),m:1-ease(t*3),ow:1-cl((t-.1)/1.8),ofw:1-cl(t/1.5),t:0})});
const rouse=()=>J(1.1,(u,t,s)=>{msg='晒够了，猛抖一下';const e=ease(u*6)*ease((1-u)*4),g=c=>ease((u-c)*7)*ease((c+.55-u)*7);body(s,{P:mix(-2.5,5,e),x:mix(36,40,e),y:mix(-110,-104,e),R:8*e});s.gl=H-6*e;s.feet=BX.map((b,i)=>[b+(i?4:-4)*e,s.gl,0]);s.pf=1.3*e;s.ro=32*g(0)*sin(t*74);s.th+=3.2*g(.12)*sin(t*70);s.tail+=12*g(.3)*sin(t*66);s.ts=mix(14,56,e);s.ll=e;s.lift=8*g(.12)*Math.abs(sin(t*35))});
const gone=()=>({dur:1e9,step(t,d){const s=stand();s.p=[-900,GY];msg=Lt.st==1?'底边慢慢亮起一块阳光':Lt.st==2?'乌鸦走了，光斑自己留着':Lt.st==3?'光慢慢暗下去':'';if(Lt.st==1&&Lt.g>.8&&!this.wait)this.dur=0;if(this.wait&&Lt.st==0)this.dur=0;return s}});
const SQT=()=>[down,()=>bask(Q.hold,1),shift,()=>bask(Q.hold,-1),up],FLT=()=>[lie,()=>dead(Q.hold*1.6),getUp];
function play(){DU=[];job=null;snap=null;bl0=null;lastJ=null;cur={...UP};Lt.x=ww*.5;Lt.tl=TILT();newSun();me.y=GY;const flat=only=='flat'||only!='sq'&&Math.random()*100<Q.flat;
 if(only){Lt.g=1;Lt.st=2;Lt.dur=1e6;me.x=Lt.x-face*0;face=-SIDE();seq=[()=>stay(.4,'站在光里'),...(flat?FLT():SQT()),rouse,()=>stay(.6,'抖好了')];return}
 face=1;me.x=-60;seq=[gone,()=>{me.x=-50;wm='看到光斑，走进去';return walk(Lt.x-14)},squint,()=>{wm='挪两步，找个舒服的位置';return nudge()},()=>face===SIDE()?flip(-SIDE()):null,...(flat?FLT():SQT()),rouse,()=>stay(.7,'抖好了，之后接着理毛'),()=>face!==1?flip(1):null,()=>{wm='走了';return walk(ww+60)},()=>{const j=gone();j.wait=1;return j}]}
let lastJ=null,bl0=null,blT=0;
function tick(dt){const d=dt/1000*Q.speed;T+=dt*Q.speed;let s,i=0;while(!job&&seq.length&&i++<8){const j=seq.shift()();if(j){job=j;job.t=0}}if(!job){if(!seq.length)play();return tick(dt)}
 const j=job;j.t+=d;if(j.t>=j.dur){s=j.step(j.dur,d);job=null;j.end&&j.end()}else s=j.step(j.t,d);if(job&&job.dur===0)job=null;
/*BLEND*/
 if(snap&&snap.sx===s.sx){const k=1-Math.exp(-d/.05);s.hc=[mix(snap.hc[0],s.hc[0],k),mix(snap.hc[1],s.hc[1],k)]}
 snap=s;sunStep(d,s.p[0]<-300?Q.ff:1);if(pt&&only!=''|0)0;if(pt&&s.fl>.9&&Math.hypot(pt[0]-s.p[0],pt[1]-(GY-20))<48&&!pt[2]){start=2.2;pt[2]=1}}
function fit(){const r=q('sv').getBoundingClientRect(),z=Math.min(Q.zoom,r.width/250);ww=r.width/z;hh=r.height/z;GY=hh-9;q('sv').setAttribute('viewBox',`0 0 ${ww} ${hh}`);q('fl').setAttribute('d',`M0 ${GY}H${ww}V${hh}H0Z`);me.y=GY;Lt.x=ww*.5;paper()}
// 背景：看光在不同桌面上什么样
function paper(){let o='';if(bg=='page'){const w=Math.min(ww*.8,430),x=(ww-w)/2;o=`<rect width="${ww}" height="${hh}" fill="#E9ECEF"/><rect x="${n(x)}" y="8" width="${n(w)}" height="${n(hh)}" fill="#fff"/>`;let y=22;const R0=[.93,.88,.96,.9,.55];o+=`<rect x="${n(x+18)}" y="${y}" width="${n(w*.46)}" height="6.5" rx="1.5" fill="#2B2F36"/>`;y+=17;for(let i=0;y<GY-6;i++){o+=`<rect x="${n(x+18)}" y="${n(y)}" width="${n((w-36)*R0[i%5])}" height="2.6" rx="1.2" fill="#8B929C"/>`;y+=i%5==4?13:7.4}}else if(bg=='dark')o=`<rect width="${ww}" height="${hh}" fill="#1E2430"/>`;else if(bg=='white')o=`<rect width="${ww}" height="${hh}" fill="#fff"/>`;else o=`<rect width="${ww}" height="${hh}" fill="#8FB0A6"/>`;q('bgd').innerHTML=o}
sync();const c1=make(q('a1'));
const mark=()=>{document.querySelectorAll('[data-m]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m==only));document.querySelectorAll('[data-b]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.b==bg))};
function render(){draw(c1,snap);const a=LIT(snap.p[0]),sd=-Math.sign(Lt.tl||1)*Math.min(1,Math.abs(Lt.tl)*1.6),fx=(-sin(Lt.tl)*.62).toFixed(2),fy=(-cos(Lt.tl)*.5).toFixed(2);q('a0').style.filter=a>.04?`brightness(${(1+.16*a).toFixed(2)}) drop-shadow(${fx}px ${fy}px 0 rgba(255,205,110,${(.75*a).toFixed(2)}))`:'';
 q('s1').innerHTML=spot()+beams(.8)+shadow();q('s2').innerHTML=beams(.42)+dust();const m2=msg+(Lt.st&&!only?`　｜　光斑 ${Lt.st==1?'亮起 '+Math.round(Lt.g*Q.inT)+' / '+Q.inT:Lt.st==2?'停着 '+Math.round(Lt.t)+' / '+Math.round(Lt.dur):'变暗 '+Math.round((1-Lt.g)*Q.outT)+' / '+Q.outT} 秒`:'');if(q('t1').textContent!==m2)q('t1').textContent=m2}
const go=()=>{run=true;q('play').textContent='暂停'};
document.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{only=b.dataset.m;mark();go();play()});document.querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>{bg=b.dataset.b;mark();paper()});
q('sv').addEventListener('pointermove',e=>{const r=q('sv').getBoundingClientRect(),x=(e.clientX-r.left)*ww/r.width,y=(e.clientY-r.top)*hh/r.height,near=snap&&Math.hypot(x-snap.p[0],y-(GY-20))<48;pt=[x,y,near&&pt?pt[2]:0]});
q('slow').onclick=()=>{Q.speed=Q.speed<=.35?1:.3;sync()};q('play').onclick=()=>{run=!run;q('play').textContent=run?'暂停':'继续'};
q('cb').onclick=async()=>{try{await navigator.clipboard.writeText('乌鸦晒太阳参数 '+JSON.stringify(Q));q('cb').textContent='已复制'}catch{q('cb').textContent='复制失败'}setTimeout(()=>q('cb').textContent='复制参数',1500)};
fit();mark();play();let w0=innerWidth;new ResizeObserver(()=>{fit();if(innerWidth!==w0){w0=innerWidth;play()}if(snap){tick(1);render()}}).observe(q('sv'));tick(1);if(!run)q('play').textContent='继续';render();
let last=performance.now();function frame(t){requestAnimationFrame(frame);let dt=Math.min(50,Math.max(0,t-last));if(dt<14)return;last=t;if(run){while(dt>0){const d=Math.min(12,dt);tick(d);dt-=d}render()}}requestAnimationFrame(frame);
window.__e={tick,render,Q,fit,run:x=>run=x,play:(m,b)=>{only=m||'';if(b)bg=b;mark();paper();play()},poke:()=>{start=2.2},get:()=>({snap,msg,Lt,ww,GY,me,face})};
