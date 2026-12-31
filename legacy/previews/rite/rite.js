const FL={len:72,wd:27,flat:4,inn:62,stk:85,hd:17,pr:21,brt:60,wob:35},DEF={say:2,hold:.2,tg:16,tf:9,tp:7,td:4.5,drp:7,pop:100,bou:42,far:100,speed:1,zoom:2.3},Q={...FL,...DEF},K={ball:7,big:40,th:95,sw:60,up:1,cup:.4,lift:26,wid:100,pur:100,dark:55,vein:70},pc=v=>v+'%';
const SD=[['hold','举着停多久',.2,5,.1,v=>v.toFixed(1)+' 秒'],['say','字停多久',.5,10,.5,v=>v+' 秒'],['tg','从冒芽长到大球',6,60,1,v=>v+' 秒'],['tf','开花用多久',4,40,1,v=>v+' 秒'],['tp','花瓣张开到散完',3,20,.5,v=>v+' 秒'],['td','种子掉完用多久',1.5,14,.5,v=>v+' 秒'],['drp','花瓣张多开',0,30,1,v=>v+'°'],['pop','砸在梗上弹多远',30,200,5,pc],['bou','落地弹多高',0,75,1,pc],['far','落地后滚多远',0,250,5,pc],['speed','播放速度',.2,3,.1,v=>'× '+v.toFixed(1)],['zoom','画面放大',1.2,3.4,.1,v=>v.toFixed(1)+' 倍']];
try{const o=JSON.parse(localStorage.getItem('rite3')||'{}');for(const k in DEF)if(typeof o[k]===typeof DEF[k]&&k!=='speed')Q[k]=o[k]}catch{}
const save=()=>{try{const o={};for(const k in DEF)o[k]=Q[k];localStorage.setItem('rite3',JSON.stringify(o))}catch{}};
/*FE*/
/*STUMP*/
/*PETAL*/
let DR=[0,0,0,0],seeds=[],n1=70;
/*CORE*/
/*BUD*/
const rnd=(a,b)=>a+Math.random()*(b-a);
let tt=0,ph=0,GG=0,FF=0,PU=0,SP=0;let t0=0,run=!matchMedia('(prefers-reduced-motion: reduce)').matches,Hc=20,ha=1,sink=0,wi=0,hits=0,tl=0,FA=[1,1,1,1],OP=[],msg='';
const S0=1,RW=34*.7*1.02;                                       // 开满后停一下；菜梗顶上多宽
const IN=3.2;                                                    // 菜梗变紫黑，芽冒出来
const OV=2.6;let W1=400;const preD=()=>Pre.dur()-OV,jump=p=>{Pre.Q.hold=Q.hold;Pre.Q.say=Q.say;Pre.start(W1);tt=p<4?-preD()+Pre.ph(p):[0,IN+Q.tg,IN+Q.tg+Q.tf][p-4];reset()};
function reset(){t0=0;n1=45+(Math.random()*86|0);DR=[0,0,0,0];FA=[1,1,1,1];ha=1;sink=wi=hits=tl=0;OP=petals(1);
 // 从花球底下往上掉，稍微打乱一点
 seeds=Array.from({length:n1},(_,i)=>({i,u:Math.max(0,Math.min(1,(n1-1-i)/(n1-1)+rnd(-.1,.1))),st:0,dk:0}))}
const off=()=>-sink*(Hc+22),topZ=r=>mix(1,4.5,Math.min(1,r/RW)**2)+off();
function tick(d){tt+=d;K.pur=0;PU=1;SP=ease((tt-1.6)/1.6);GG=cl((tt-IN)/Q.tg);FF=cl((tt-IN-Q.tg)/Q.tf);
 if(FF<1){ph=GG<1?0:1;K.pur=100*Math.max(0,PU);const R=Q.hd,u=sm(.45,.95,FF);for(const s of seeds)s.p=hs(s.i,n1,R*mix(.45,1,u),mix(24,Q.stk,u));msg=tt<0?Pre.msg():SP<1?'字散了，断口里冒出芽来':GG<.5?'两片小叶抱着球长大':GG<1?'菜梗拧着往上托，球跟着转':FF<.4?'菜梗往回松，外圈花瓣旋开':FF<.8?'一圈圈打开':'花球伸出来，挂满种子';return}
 K.pur=100;ph=2;t0+=d;const a=(t0-S0)/Q.tp,u=t0-S0-Q.tp-.3;for(let r=0;r<4;r++){DR[r]=ease((a-r*.12)/.34);FA[r]=1-cl((a-.36-r*.16)/.16)}
 if(a<1.05)OP=petals(1);ha=1-ease(u/(Q.td*.8));const h=Q.stk,R=Q.hd,pr=Q.pr/10;let n0=0;
 for(const s of seeds){if(s.dk>0)s.dk=Math.min(1,s.dk+d*7);
  if(!s.st){s.p=hs(s.i,n1,R,h);if(u>=.12+s.u*Q.td*.92){s.st=1;s.w=[s.p[0]*rnd(0,.5),s.p[1]*rnd(0,.5),0]}else{n0++;continue}}
  if(s.st==1){n0++;s.w[2]-=420*d;for(let k=0;k<3;k++)s.p[k]+=s.w[k]*d;const r=Math.hypot(s.p[0],s.p[1]);
   if(s.w[2]<0&&r<RW&&s.p[2]<topZ(r)+pr){s.p[2]=topZ(r)+pr;if(!s.dk){s.dk=.001;hits++}const g=r>2?Math.atan2(s.p[1],s.p[0])+rnd(-.7,.7):rnd(0,TAU),v=rnd(26,74)*Q.pop/100;s.w=[cos(g)*v,sin(g)*v*.6,Math.min(150,-s.w[2]*rnd(.34,.56))+rnd(8,26)]}
   if(r>RW+pr*.6&&s.p[2]<topZ(RW)+6){s.st=3;s.back=s.p[1]<0;const q=Bud.pro(s.p);s.x=q[0];s.y=q[1];s.vx=s.w[0]+(s.p[0]<0?-1:1)*rnd(4,16);s.vy=-s.w[2];s.rl=rnd(.8,1.6)}}
  else if(s.st==3){s.vy+=420*d;s.x+=s.vx*d;s.y+=s.vy*d;const G=Hc-pr;if(s.y>=G){s.y=G;if(s.vy>34){s.vy*=-Q.bou/100;s.vx*=.82}else{s.vy=0;s.vx*=Math.exp(-d*s.rl*90/Math.max(8,Q.far));if(Math.abs(s.vx)<1.2)s.st=4}}}}
 wi+=(hits/n1-wi)*Math.min(1,d*6);if(hits>=n1&&!n0){tl+=d;wi=Math.min(1,wi+d*.4)}sink=.1*wi*(1-ease((tl-.8)/2.8))+ease((tl-.8)/2.8);
 msg=t0<S0?`开满了，这朵有 ${n1} 颗种子`:a<1?'花瓣张开，一圈圈散掉，种子还挂着':hits<n1?`花杆淡了，种子砸在菜梗上，已经 ${hits} 颗`:sink<1?(tl<.8?'紫色全褪了，菜梗枯黄':'菜梗沉回地下'):seeds.some(s=>s.st<4)?'种子还在滚':'种子落定。等 90 秒，只有一颗会发芽'}
const cm3=(a,b,u)=>`rgb(${mx3(a,b,u).map(v=>v|0)})`;
function pearl(cx,x,y,s,k=0,n0=1){cx.fillStyle=cm3(mx3([168,146,108],[243,231,201],n0),[24,13,30],k);cx.strokeStyle=cm3(mx3([92,74,50],[154,128,86],n0),[6,3,9],k);cx.lineWidth=.45;cx.beginPath();cx.arc(x,y,s,0,TAU);cx.fill();cx.stroke();cx.fillStyle=k>.5?`rgba(176,150,192,${.8*n0})`:`rgba(255,255,250,${.35+.6*n0})`;cx.beginPath();cx.arc(x-s*.34,y-s*.38,s*.28,0,TAU);cx.fill()}
function render(){const el=q('st').getBoundingClientRect(),d=devicePixelRatio||1,z=Math.min(Q.zoom,el.width/200,el.height/168),w=el.width/z,h=el.height/z,g=h-15,k=.7,H0=K.lift*k+9*k-2,BB=GG<1?budPetals(GG):null,cw=BB?BB.cw:1,H=H0+K.up*cw,pr=Q.pr/10;Hc=H;q('sv').setAttribute('viewBox',`${F(-w/2)} 0 ${F(w)} ${F(h)}`);SK=1-ease(cw*1.25);W1=w;const pt=tt+preD(),cg=q('cw'),pr0=pt<Pre.dur()?Pre.svg(pt,{g,el:cg,top:K.lift*k,rim:9*k-3.4,w}):{h:'',lift:1,sh:0},LF=pr0?pr0.lift:0;if(pr0)cg.innerHTML=pr0.h;const PP=pt<Pre.dur()&&pt<Pre.TL().in?(pr0?pr0.pur:0):1,pu0=K.pur,by=mix(-24,K.lift+14,PP),st=v=>{K.pur=v;const o=stump(K.lift,cw>=.1);K.pur=pu0;return o},ST=PP<=0?st(0):PP>=1?st(pu0):st(0)+`<linearGradient id="pg" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${F(by-7)}" y2="${F(by+5)}"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="pm" maskUnits="userSpaceOnUse" x="-200" y="-60" width="400" height="200"><rect x="-200" y="-60" width="400" height="200" fill="url(#pg)"/></mask><g mask="url(#pm)">${st(100)}</g>`;const tc=q('tw'),tW=Math.round(el.width*d),tH=Math.round(el.height*d);if(tc.width!=tW||tc.height!=tH){tc.width=tW;tc.height=tH}const tx1=tc.getContext('2d');tx1.setTransform(1,0,0,1,0,0);tx1.clearRect(0,0,tW,tH);if(pr0&&pr0.text){tx1.setTransform(z*d,0,0,z*d,w/2*z*d,0);pr0.text(tx1)}q('cr').innerHTML=`<path d="M${-w} ${F(g)}H${w}V${h}H${-w}Z" fill="var(--gd)"/><clipPath id="cg"><rect x="-300" y="-300" width="600" height="${F(g+300)}"/></clipPath><g clip-path="url(#cg)"><g opacity="${F((LF>.01?1:0)*(1-ease((tl-.8)/2.8)))}" transform="translate(${F(pr0?pr0.sh:0)} ${F(g-K.lift*k*LF+(1-LF)*9)}) scale(${k})"><clipPath id="ck"><rect x="-200" y="-60" width="400" height="${K.lift+60}"/></clipPath><g clip-path="url(#ck)">${ST}</g></g></g>`;
 const cv=q('pl'),W0=Math.round(el.width*d),H1=Math.round(el.height*d),M=[z*d,0,0,z*d,w/2*z*d,(g-H)*z*d],main=cv.getContext('2d');if(cv.width!=W0||cv.height!=H1){cv.width=W0;cv.height=H1}main.setTransform(1,0,0,1,0,0);main.clearRect(0,0,W0,H1);
 const cz=(n,fn)=>{const c=render[n]||(render[n]=document.createElement('canvas'));if(c.width!=W0||c.height!=H1){c.width=W0;c.height=H1}const y=c.getContext('2d');y.setTransform(1,0,0,1,0,0);y.clearRect(0,0,W0,H1);fn(y);return c},put=(cx,c,a)=>{cx.save();cx.setTransform(1,0,0,1,0,0);cx.globalAlpha=a;cx.drawImage(c,0,0);cx.restore()};
 const SO={H,w:34*K.wid/100*k,rb:K.big,c:1,th:K.th/DEG*(1-sm(0,.8,FF)),vc:[164,128,184],cup:K.cup,H0,g0:K.lift,mk:MK,wi},core=Bud.pro([0,0,Q.stk])[2],hang=(cx,fr)=>{const gr=FF<1?sm(.66,1,FF):1;if(gr<.08)return;const L=seeds.filter(s=>!s.st).map(s=>{const p=Bud.pro(s.p);return{p,n0:cl(.5+(p[2]-core)/Q.hd*.5),s}}).filter(o=>(o.p[2]>core)==fr).sort((a,b)=>a.p[2]-b.p[2]);for(const o of L)pearl(cx,o.p[0],o.p[1],pr*gr*(1+.1*sin(o.s.i*3.1)),0,o.n0)};
 const flower=cx=>{hang(cx,false);if(ha>.004){if(ha<1)put(cx,cz('h',y=>{y.setTransform(...M);head(y,1)}),ha);else head(cx,FF)}hang(cx,true);for(const s of seeds)if(s.st==1){const p=Bud.pro(s.p);pearl(cx,p[0],p[1],pr,s.dk)}};
 const scene=(cx,min)=>{cx.setTransform(...M);for(const s of seeds)if(s.st==3&&s.back)pearl(cx,s.x,s.y,pr,s.dk);if(sink<1){cx.save();cx.beginPath();cx.rect(-900,-900,1800,900+H);cx.clip();cx.save();cx.translate(0,-off());Bud.stem(cx,SO,0);Bud.stem(cx,SO,1);cx.restore();const P=OP.filter(p=>FA[p.ring]>0&&FA[p.ring]>=min);if(P.length)Bud.draw(cx,P,()=>flower(cx));else flower(cx);cx.restore()}for(const s of seeds)if(s.st==3&&!s.back||s.st==4)pearl(cx,s.x,s.y,pr,s.dk)};
 if(BB){ // 芽和菜球
  main.setTransform(...M);main.save();main.beginPath();main.rect(-900,-900,1800,900+H);main.clip();const so={...SO,H,rb:BB.rb,c:cw,th:BB.TH},al=Math.min(1,cw/.1),lay=n=>al>=1?Bud.stem(main,so,n):put(main,cz('b',y=>{y.setTransform(...M);Bud.stem(y,so,n)}),al);if(cw>0)lay(0);
  if(SP>0){main.save();if(SP<1){const b=ease(SP);main.beginPath();main.rect(-60,-90,120,92);main.clip();main.translate(0,(1-b)*4);main.scale(mix(.25,1,b),mix(.12,1,b))}
   if(BB.st>.6){const C=cols0(),m=C.dk.map((v,i)=>mix(v,C.lt[i],.55)|0);for(const[c,wd]of[[`rgb(${C.edge.map(v=>v|0)})`,5.2],[`rgb(${m})`,3.9]]){main.strokeStyle=c;main.lineWidth=wd;main.lineCap='round';main.beginPath();main.moveTo(.6,.5);main.quadraticCurveTo(-1.6,-BB.st*.5,0,-BB.st*.97);main.stroke()}}
   Bud.draw(main,BB.P);main.restore()}
  if(cw>0){Bud.stem(main,so,2);lay(1)}main.restore();if(q('t1').textContent!==msg)q('t1').textContent=msg;return}
 if(FF<1){OP=petals(FF);const under=sm(...RT[0],FF)>.1;main.setTransform(...M);main.save();main.beginPath();main.rect(-900,-900,1800,900+H);main.clip();Bud.stem(main,SO,0);if(under)Bud.stem(main,SO,1);Bud.draw(main,FF>0?OP:OP.filter(p=>p.rank>=0),()=>flower(main));if(!under){Bud.stem(main,SO,2);Bud.stem(main,SO,1)}main.restore();if(q('t1').textContent!==msg)q('t1').textContent=msg;return}
 // 有一圈正在变淡：先画没有它的，再把有它的按浓淡盖上去
 const a=FA.find(v=>v>0&&v<1);scene(main,a?1:0);if(a)put(main,cz('c',y=>scene(y,0)),a);
 if(q('t1').textContent!==msg)q('t1').textContent=msg}
q('sl').innerHTML=SD.map(d=>`<label for="${d[0]}"><span>${d[1]}</span><output id="${d[0]}o"></output><input id="${d[0]}" type="range" min="${d[2]}" max="${d[3]}" step="${d[4]}"></label>`).join('');
const sync=()=>{for(const d of SD){q(d[0]).value=Q[d[0]];q(d[0]+'o').textContent=d[5](Q[d[0]])}};for(const d of SD)q(d[0]).oninput=e=>{Q[d[0]]=+e.target.value;sync();save();if(['say','hold','tg','tf','tp','td'].includes(d[0]))start();else if(!run)render()};sync();
const start=()=>{run=true;q('play').textContent='暂停';jump(0)};
const from=p=>{start();jump(p)};document.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>from(+b.dataset.p));
q('again').onclick=start;q('slow').onclick=()=>{Q.speed=Q.speed<=.35?1:.3;sync()};q('play').onclick=()=>{run=!run;q('play').textContent=run?'暂停':'继续'};
q('rs').onclick=()=>{Object.assign(Q,DEF);sync();save();start()};
q('cb').onclick=async()=>{const o={};for(const k in DEF)o[k]=Q[k];o.话=q('tx').value;try{await navigator.clipboard.writeText('紫芽退场全程参数 '+JSON.stringify(o));q('cb').textContent='已复制'}catch{q('cb').textContent='复制失败'}setTimeout(()=>q('cb').textContent='复制参数',1500)};
Bud.res(16,11);const tx=q('tx');try{tx.value=localStorage.getItem('rite-say')??tx.value}catch{}Pre.Q.txt=tx.value;tx.oninput=()=>{Pre.Q.txt=tx.value;try{localStorage.setItem('rite-say',tx.value)}catch{}};tx.onchange=()=>from(3);Pre.start(400);const fl=()=>document.fonts.load('20px KuaiLe',tx.value||'字').then(()=>{if(!run)render()}).catch(()=>{});fl();tx.addEventListener('input',fl);if(!run)q('play').textContent='继续';jump(0);tick(.001);render();jump(0);tick(.001);render();new ResizeObserver(render).observe(q('st'));
let last=performance.now();function frame(t){requestAnimationFrame(frame);let dt=Math.min(120,Math.max(0,t-last));if(dt<14)return;last=t;if(run&&(sink<1||seeds.some(s=>s.st<4))){dt*=Q.speed/1000;while(dt>0){const d=Math.min(.017,dt);tick(d);dt-=d}render()}}requestAnimationFrame(frame);
window.__s={from,tick,render,Q,Pre,start,run:v=>run=v,get:()=>({t0,seeds,FA,DR,msg,sink,wi,hits,n1})};
