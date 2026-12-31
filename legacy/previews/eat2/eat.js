{
const $=i=>document.getElementById(i),{sin,cos,PI,min,max,abs,random:rnd,exp,hypot}=Math,cl=u=>max(0,min(1,u)),ease=u=>{u=cl(u);return u*u*(3-2*u)},mix=(a,b,u)=>a+(b-a)*u;
const DEF={eat:80,bite:22,chew:1.6,rest:35,sp:20,smell:2,big:.6,speed:1,zoom:1.7,kind:'lettuce',where:0},S={...DEF};
const D=[['speed','预览倍速',1,12,1,v=>'× '+v],['zoom','画面放大',1,3,.1,v=>v.toFixed(1)+' 倍'],['eat','啃光一棵用时',20,160,5,v=>v+' 秒'],['bite','缺口深浅',0,60,2,v=>v+'%'],['chew','嚼得多快',.5,4,.1,v=>'每秒 '+v.toFixed(1)+' 下'],['rest','嚼几口歇一下',0,80,5,v=>v+'%'],['smell','闻多久',.5,5,.1,v=>v.toFixed(1)+' 秒'],['sp','爬行速度',8,60,1,v=>v],['big','蜗牛大小',.4,1,.05,v=>v.toFixed(2)]];
try{const o=JSON.parse(localStorage.getItem('eat2')||'{}');for(const k in DEF)if(typeof o[k]===typeof DEF[k]&&k!=='speed')S[k]=o[k]}catch{}
const save=()=>{try{localStorage.setItem('eat2',JSON.stringify(S))}catch{}};
$('sl').innerHTML=D.map(d=>`<label for="${d[0]}"><span>${d[1]}</span><output id="${d[0]}o"></output><input id="${d[0]}" type="range" min="${d[2]}" max="${d[3]}" step="${d[4]}"></label>`).join('');
const sync=()=>{for(const d of D){$(d[0]).value=S[d[0]];$(d[0]+'o').textContent=d[5](S[d[0]])}};for(const d of D)$(d[0]).oninput=e=>{S[d[0]]=+e.target.value;if(d[0]=='zoom')fit();sync();save()};sync();
const cv=$('pl'),x=cv.getContext('2d'),PX=100;let W=600,H=300,G=0,run=!matchMedia('(prefers-reduced-motion:reduce)').matches;
// 世界坐标：沿着边的距离 s，离边的高度 h。地上 s 就是横坐标；墙上 s 往上走
const fit=()=>{const r=$('st').getBoundingClientRect(),q=devicePixelRatio||1;W=r.width/S.zoom;H=r.height/S.zoom;cv.width=r.width*q;cv.height=r.height*q;$('sn').setAttribute('viewBox',`0 0 ${W} ${H}`);place()};
let P0=0;const place=()=>{G=H-14;P0=S.where==1?H*.50:S.where==2?16:W*.60};
const wallX=16;
const xy=(s,h)=>S.where==1?[wallX+h,G-s]:[s,G-h];
const plantXY=()=>S.where==1?[wallX,G-P0]:S.where==2?[wallX,G]:[P0,G];
// 蜗牛从哪边来：地上从左边；墙角从右边；墙上从下面
const dirIn=()=>S.where==2?-1:1;
let T=0,p,k,note='';
const plant=()=>({t:1,e:0,fix:0,re:0,mode:'full'});
const away=()=>S.where==1?-8:S.where==2?min(W*.86,250):max(60,P0-240);
function reset(st,o={}){p=plant();k={st,t:0,s:o.s??away(),d:dirIn(),fl:dirIn(),ph:0,mv:0,e:1,sn:0,sw:0,m:null,mm:null,half:0,goal:0,pop:0,...o};note=''}
const say=t=>{if($('t1').textContent!==t)$('t1').textContent=t};
const go=(st)=>{k.st=st;k.t=0};
const kg=()=>S.big;
const near=()=>P0*(S.where==2?0:1)+(S.where==2?wallX:0)-dirIn()*(S.where==1?42:56)*1;     // 停下来开始啃的位置
let want=null,nL=18,ph='',body=null;
function step(dt){T+=dt;k.t+=dt;const f=dt*S.speed,d=dirIn();let mv=0;
 const crawl=(to,v)=>{const q=to-k.s,dir=Math.sign(q);k.d=dir||k.d;const m=dt*v*max(0,1+.8*sin(k.ph))*min(S.speed,4);mv=1;k.ph+=dt*3.4*min(S.speed,2.5);if(abs(q)<=m){k.s=to;return 1}k.s+=dir*m;return 0};
 switch(k.st){
 case'hide':k.e=0;k.pop=ease(k.t/1.5);say('壳从边上冒出来');if(k.t>2.1)go('out');break;
 case'out':k.pop=1;k.e=cl(k.t/1.8*1.02-.06*sin(PI*min(1,k.t/1.8*2)));say('蜗牛探头出来');if(k.t>=1.8){k.e=1;go('sniff')}break;
 case'roam':say('没闻到，照常瞎转');if(crawl(k.to,S.sp))k.t>1&&go('sniff');break;
 case'sniff':{const u=k.t/S.smell;k.sn=ease(u*5)*(1-ease((u-.85)/.15)*.5);k.sw=sin(k.t*5.2)*9*ease(u*4)*(1-ease((u-.75)/.25));k.ph+=dt*1.2;say('闻到了，竖起触角左右晃');if(u>=1){k.d=d;go('come')}break}
 case'come':k.sn=mix(k.sn,.35,dt*2);k.sw*=1-dt*4;say('闻着味爬过来，菜暂停倒计时');if(crawl(near(),S.sp*1.25))go('eat');break;
 case'eat':{k.sn*=1-dt*2;k.sw*=1-dt*4;k.ph+=dt*.8;const stop=k.half?Math.ceil(nL*.5)/nL:1;
   // 嚼几口歇一下
   const cyc=5/S.chew,z=(T%(cyc*(1+S.rest/100)))/cyc,work=z<1;if(k.t>1.2&&work){p.e=min(stop,p.e+f/S.eat*(1+S.rest/100))}k.ch=work?abs(sin(T*S.chew*PI)):mix(k.ch||0,0,dt*6);
   say((k.half?'只想啃一半，':'')+(!work?'歇一口气':ph=='cut'?'咬断叶子根部':ph=='fall'?'叶子断了，叼住':'从断口往叶尖吃')+`，已经啃掉 ${Math.round(p.e*100)}%`);
   if(p.e>=stop){k.ch=0;if(p.e>=1)Object.assign(p,{e:0,re:1,t:.34,mode:'stump'});go('done')}break}
 case'done':say(p.mode=='stump'?'啃光了，只剩残根':'啃了一半，不想吃了');k.ph+=dt;if(k.t>1.3){k.d=-d;go('leave')}break;
 case'leave':say(p.mode=='stump'?'爬走了，残根重新长':'爬走了，菜开始补叶子');if(crawl(d>0?-90:W+90,S.sp*1.2))go('gone');break;
 case'gone':break;case'idle':k.ph+=dt*.6;break}
 if(['leave','gone','idle'].includes(k.st)&&k.st!=='idle'){if(p.mode=='stump'){p.t=min(1,p.t+f*.66/240);if(k.st=='gone')say(`残根重长 ${Math.round((p.t-.34)/.66*100)}%，一共 240 秒`);if(p.t>=1)p.mode='ok'}else if(p.e>0){p.fix=min(1,p.fix+f/(240*p.e));if(k.st=='gone')say(`补叶子 ${Math.round(p.fix*100)}%，一共 ${Math.round(240*p.e)} 秒`);if(p.fix>=1){p.e=p.fix=0;p.mode='ok'}}if(p.mode=='ok'&&k.st=='gone'){say('长好了，重新等 60 秒开花')}}
 k.mv+=(mv-k.mv)*min(1,dt*6);k.fl+=(k.d-k.fl)*min(1,dt*7);
 // 嘴往哪儿去：跟着正在啃的那片叶子
 const eating=k.st=='eat';if(eating&&want){if(!k.m)k.m=[want[0]-d*18,want[1]-10];const r=1-exp(-dt*3.6);k.m[0]+=(want[0]-k.m[0])*r;k.m[1]+=(want[1]-k.m[1])*r;
  const q=(body??k.s)-k.s,v=max(-1,min(1,q/8));if(abs(q)>3){k.s+=v*S.sp*.55*dt*min(S.speed,3);k.mv=mix(k.mv,.6,dt*5);k.ph+=dt*2*abs(v)}}
 k.lift=mix(k.lift||0,eating?1:0,min(1,dt*(eating?1.6:2.6)));if(!eating&&k.lift<.02)k.m=null;}
function render(){const q=devicePixelRatio||1,z=S.zoom*q;x.setTransform(z,0,0,z,0,0);x.clearRect(0,0,W,H);const[ax,ay]=plantXY(),d=dirIn(),wl=S.where?1:0;
 // 蜗牛的嘴在世界里的位置（以菜根为原点，y 朝上）
 let mo=null,ml=null;const K=kg();if(k.m){const c=k.st=='eat'?k.ch||0:0;ml=Snail.reach((k.m[0]-k.s)*k.d/K+c*2.2,-(k.m[1])/K+c*1.5);const ms=k.s+ml[0]*K*k.d,mh=-ml[1]*K;mo=S.where==1?{x:mh,y:ms-P0}:S.where==2?{x:ms-wallX,y:mh}:{x:ms-P0,y:mh};}
 x.save();x.beginPath();x.rect(0,0,W,G);x.clip();x.translate(ax,ay);
 const t=Cabbage.drawPlant(x,{t:p.t,e:p.e,fix:p.fix,re:p.re,kind:S.kind,seed:4,px:PX,frill:1.2,wall:wl,floor:S.where==2?1:0,side:-d,mouth:k.st=='eat'?mo:null,bite:S.bite/100});x.restore();
 const E=t.eat;nL=t.n||nL;if(k.st=='eat'){ph=E?E.ph:'cut';const c=ph=='cut',bx=E&&E.bx!=null?E.bx:0,bz=E&&E.bz!=null?E.bz:0,R=36*K/.6;
  if(S.where==1){const y=P0+bz*84;want=c?[y-4,max(11,bx*84+9)]:[y-9,24];body=y-4-R}
  else{const b0=(S.where==2?wallX:P0)+bx*PX*.84,hz=S.where==2?bz*84:0;want=c?[b0-d*PX*.10,PX*.09+hz]:[b0-d*PX*.30,PX*.12+hz*.4];body=b0-d*(PX*.21+R)}}
 const m2=ml&&k.lift>.02?[mix(Snail.MO[0],ml[0],ease(k.lift)),mix(Snail.MO[1],ml[1],ease(k.lift))]:null;
 const f=abs(k.fl)<.08?.08*k.d:k.fl,[sx,sy]=xy(k.s,0),hid=k.st=='hide'?(1-k.pop)*66*K:0,rock=k.st=='hide'?sin(k.t*9)*7*(1-k.pop)+(k.t>1.6?sin(k.t*26)*3:0):0;
 const tf=S.where==1?`translate(${(sx-hid).toFixed(2)} ${sy.toFixed(2)}) rotate(90) scale(${(-f*K).toFixed(3)} ${K})`:`translate(${sx.toFixed(2)} ${(sy+hid).toFixed(2)}) scale(${(f*K).toFixed(3)} ${K})`;
 $('g').setAttribute('transform',tf);$('g').innerHTML=k.st=='gone'||k.st=='idle'&&k.none?'':Snail.svg({e:k.e,ph:k.ph,mv:k.mv,sniff:k.sn,sw:k.sw,rot:rock,mouth:m2,lift:ease(k.lift*1.4),chew:k.ch||0,lx:.6});
 $('cp').setAttribute('d',S.where==1?`M${wallX} -50H${W+50}V${H+50}H${wallX}Z`:`M-200 -50H${W+200}V${G}H-200Z`);
 $('fl').setAttribute('d',(S.where!=1?`M${S.where==2?wallX:0} ${G}H${W}V${H}H0V${G}Z`:'')+(S.where?`M0 0H${wallX}V${H}H0Z`:''));
 $('pe').value=p.mode=='stump'?100:p.e*100;$('peo').textContent=p.mode=='stump'?'啃光了':Math.round(p.e*100)+'%';$('pf').value=p.fix*100;$('pfo').textContent=Math.round(p.fix*100)+'%'}
const on=()=>{run=true;$('play').textContent='暂停'};
const A={hide:()=>reset('hide',{s:near()-dirIn()*70}),smell:()=>reset('sniff',{s:S.where==1?P0-150:near()-dirIn()*95,d:-dirIn(),fl:-dirIn()}),all:()=>reset('eat',{s:near()}),half:()=>reset('eat',{s:near(),half:1}),
 fix:()=>{reset('gone');p.e=.5;p.mode='half'},stump:()=>{reset('gone');Object.assign(p,{re:1,t:.34,mode:'stump'})}};
document.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{on();A[b.dataset.a]()});
const pick=(a,v)=>document.querySelectorAll(`[data-${a}]`).forEach(b=>b.setAttribute('aria-pressed',b.dataset[a]==v));
document.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{S.kind=b.dataset.k;pick('k',S.kind);save()});
document.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{S.where=+b.dataset.w;pick('w',S.where);save();place();on();A.smell()});pick('k',S.kind);pick('w',S.where);
$('play').onclick=()=>{run=!run;$('play').textContent=run?'暂停':'继续'};
$('pe').oninput=e=>{const v=e.target.value/100;run=false;$('play').textContent='继续';if(k.st!='eat'||p.mode=='stump')reset('eat',{s:near(),t:2});p.e=min(.999,v);for(let i=0;i<40;i++){const a=p.e;step(.05);p.e=a;render()}say('拖着看：啃了 '+Math.round(v*100)+'%')};
$('pf').oninput=e=>{run=false;$('play').textContent='继续';if(!(p.e>0)||k.st=='eat'){const v=k.st=='eat'?p.e:.5;reset('gone');p.e=v||.5;p.mode='half'}p.fix=e.target.value/100;say('拖着看：补叶子 '+e.target.value+'%');render()};
$('cb').onclick=async()=>{try{await navigator.clipboard.writeText('啃菜参数 '+JSON.stringify(S));$('cb').textContent='已复制'}catch{$('cb').textContent='复制失败'}setTimeout(()=>$('cb').textContent='复制参数',1500)};
fit();new ResizeObserver(fit).observe($('st'));reset('hide',{s:near()-dirIn()*70});let last=performance.now();
function frame(t){requestAnimationFrame(frame);if(t-last<28)return;const dt=min(.08,(t-last)/1000);last=t;if(run){step(dt);render()}}render();requestAnimationFrame(frame);
window.__e={step,render,A,S,get:()=>({p,k}),run:v=>run=v,setw:v=>{S.where=v;place()}};
}
