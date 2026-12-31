const {sin,cos,PI,abs}=Math,DEG=180/PI,q=i=>document.getElementById(i),n=v=>(+v).toFixed(1),mix=(a,b,u)=>a+(b-a)*u,cl=u=>Math.max(0,Math.min(1,u)),ease=u=>{u=cl(u);return u*u*(3-2*u)},rnd=(a,b)=>a+Math.random()*(b-a);
const DEF={beam:100,bh:4.6,dust:100,shade:600,glint:100,gsp:100,drops:100,gulp:100,thk:9,mv:26,ff:6,speed:1,zoom:2},Q={...DEF};
const pc=v=>v+'%',SD=[['shade','菜的明暗差',0,1000,10,pc],['glint','水面金光多少',0,250,10,pc],['gsp','金光闪多快',30,220,10,pc],['gulp','喝水鼓动多大',30,220,10,pc],['drops','叶子上水珠多少',0,220,10,pc],['beam','光柱浓淡',0,250,5,v=>v?v+'%':'不要光柱'],['thk','水坑画多厚',5,20,.5,v=>(v/50).toFixed(2)+' 厘米'],['mv','光斑走过去要多久（预览用）',10,80,2,v=>v+' 秒'],['ff','水坑快进（预览用）',1,12,1,v=>v>1?v+' 倍':'不快进'],['speed','播放速度',.2,2,.1,v=>'× '+v.toFixed(1)],['zoom','画面放大',1,4,.1,v=>v.toFixed(1)+' 倍']];
try{const o=JSON.parse(localStorage.getItem('mix3')||'{}');for(const k in DEF)if(typeof o[k]===typeof DEF[k]&&k!=='speed')Q[k]=o[k]}catch{}
const save=()=>{try{localStorage.setItem('mix3',JSON.stringify(Q))}catch{}};
q('sl').innerHTML=SD.map(d=>`<label for="${d[0]}"><span>${d[1]}</span><output id="${d[0]}o"></output><input id="${d[0]}" type="range" min="${d[2]}" max="${d[3]}" step="${d[4]}"></label>`).join('');
const sync=()=>{for(const d of SD){q(d[0]).value=Q[d[0]];q(d[0]+'o').textContent=d[5](Q[d[0]])}};for(const d of SD)q(d[0]).oninput=e=>{Q[d[0]]=+e.target.value;if(d[0]=='zoom')fit();sync();save()};
let ww=500,hh=200,GY=190,WX=9,run=!matchMedia('(prefers-reduced-motion: reduce)').matches,msg='',bg='page',scene='leaf',T=0,P=[],hour=9,end=0;
// ───── 阳光。wall 0 照底边；1 左墙，-1 右墙
const Lt={x:0,y:0,wall:0,w:5,g:0,ph:0,a:0,x0:0,x1:0,u:0,on:0};let DU=[];
const RXL=()=>Lt.w*25,H0=()=>Q.bh*50,SIDE=()=>hour<=12?-1:1,EL=()=>(14+cl((6-abs(hour-12))/-4+1)*34)/DEG;
const prof=d=>Lt.g*cl(1.25-abs(d)/RXL()*1.15),LIT=x=>Lt.wall?0:prof(x-Lt.x),frame=()=>Lt.wall?`translate(${n(Lt.wall>0?WX:ww-WX)} ${n(Lt.y)}) rotate(${Lt.wall*90})`:`translate(${n(Lt.x)} ${n(GY)})`,tl=()=>Lt.wall?Lt.wall*EL():(12-hour)/6*52/DEG;
/*SUN*/
function sunStep(d){Lt.ph+=d;Lt.g+=((Lt.on?1:0)-Lt.g)*Math.min(1,d/1.1);const N=Math.round(14*Q.dust/100);while(DU.length<N)DU.push({u:rnd(-.85,.85),h:rnd(.02,.95),r:rnd(.4,.95),p:rnd(0,9),v:rnd(.6,1.4),s:rnd(-1,1)});DU.length=Math.min(DU.length,N);
 for(const m of DU){m.h+=(.012*sin(Lt.ph*.23*m.v+m.p)+.006*m.s)*d;m.u+=(.03*sin(Lt.ph*.31*m.v+m.p*2)+.008*m.s)*d;if(m.h<0||m.h>1)m.s=-m.s,m.h=cl(m.h);if(abs(m.u)>.9)m.u*=.995}}
function beams(f){if(Lt.g<.01||!Q.beam)return'';const h=H0(),W=RXL();return`<g transform="${frame()} skewX(${n(tl()*DEG)})">`+BM.map(([c,w,a,fr],i)=>{const al=.24*a*(.78+.22*sin(Lt.ph*fr*2+i*2))*Lt.g*Q.beam/100*f;return`<g mask="url(#bm0)" opacity="${Math.min(.8,al).toFixed(3)}"><rect x="${n((c-w)*W)}" y="${n(-h*(1-.12*i))}" width="${n(2*w*W)}" height="${n(h*(1-.12*i))}" fill="url(#bh0)"/></g>`}).join('')+'</g>'}
const spot=()=>Lt.g<.01?'':`<g transform="${frame()}"><ellipse rx="${n(RXL()*1.08)}" ry="7.5" fill="url(#sp0)" opacity="${(Lt.g*(.92+.08*sin(Lt.ph*.5))).toFixed(2)}"/></g>`;
function dust(){if(Lt.g<.02)return'';const h0=H0()*.92,W=RXL(),t=Math.tan(tl());return`<g transform="${frame()}">`+DU.map(m=>{const y=m.h*h0,tw=.5+.5*sin(Lt.ph*1.1*m.v+m.p*3);return`<circle cx="${n(m.u*W-y*t)}" cy="${n(-1-y)}" r="${m.r.toFixed(2)}" fill="#FFE9B8" stroke="#C99A3C" stroke-width=".15" stroke-opacity=".5" opacity="${(Lt.g*(.25+.65*tw)*(1-m.h*.55)*(1-abs(m.u)*.4)).toFixed(2)}"/>`}).join('')+'</g>'}
// ───── 水坑
const Pd={x:0,g:0,st:0,t:0,w:5,h:9,a:[0,0,0],rp:[],ph:0,hold:0,fast:1};
/*POOL*/
function newPool(x,w,hold){Object.assign(Pd,{x,w,h:Q.thk,g:0,t:0,st:1,rp:[],hold,fast:1,a:[rnd(0,6),rnd(0,6),rnd(-.16,.16)]})}
function poolStep(d){Pd.ph+=d*.35;Pd.h=Q.thk;const e=d*Q.ff;if(Pd.st==1&&(Pd.g+=e/30)>=1){Pd.g=1;Pd.st=2;Pd.t=0}else if(Pd.st==2&&(Pd.t+=d)>=Pd.hold)Pd.st=3;else if(Pd.st==3&&(Pd.g-=e/60*Pd.fast)<=0){Pd.g=0;Pd.st=0}for(const r of Pd.rp)r.t+=d;Pd.rp=Pd.rp.filter(r=>r.t<1)}
function poolFront(){if(Pd.g<.02)return'';const o=n(Math.min(1,Pd.g*6)),p=P.find(p=>!p.wall&&inP(p.x));let s='';if(p){const c=p.x,m=RX(),st=[[0,0],[.3,.72],[.7,.72],[1,0]].map(([o,a])=>`<stop offset="${o}" stop-color="#74AAC6" stop-opacity="${a}"/>`).join('');s=`<linearGradient id="pg" gradientUnits="userSpaceOnUse" x1="${n(c-46)}" x2="${n(c+46)}" y1="0" y2="0">${st}</linearGradient><path d="${pool(1,1)}" fill="url(#pg)"/><path d="M${n(c-15)} ${n(WY())}Q${n(c)} ${n(WY()+3.4)} ${n(c+15)} ${n(WY())}" fill="none" stroke="#EFF9FD" stroke-width=".8" opacity=".8" stroke-linecap="round"/>`}return`<g opacity="${o}">${s}${rips(1)}</g>`}
// 水面金光：每个闪点有自己的节奏，只有被照到的地方亮
const GL=Array.from({length:150},(_,i)=>({u:-1+2*((i*.618034)%1),v:(i*.7548777)%1,p:(i*2.399)%6.28,f:.7+((i*.5698)%1)*1.3,big:i%6==0}));
function glints(){if(Pd.g<.05||Lt.wall||Lt.g<.02)return'';const N=Math.round(56*Q.glint/100),rx=RX();let s='';const L=[];for(let i=0;i<24;i++)L.push(LIT(Pd.x-rx+2*rx*i/23));const mx=Math.max(...L);if(mx<.02)return'';
 s+=`<linearGradient id="gw" gradientUnits="userSpaceOnUse" x1="${n(Pd.x-rx)}" x2="${n(Pd.x+rx)}" y1="0" y2="0">${L.map((a,i)=>`<stop offset="${(i/23).toFixed(3)}" stop-color="#FFD98A" stop-opacity="${(a*.5*Math.min(1.4,Q.glint/100)).toFixed(2)}"/>`).join('')}</linearGradient><path d="${pool(1)}" fill="url(#gw)"/><path d="${pool(1,0,1)}" fill="none" stroke="url(#gw)" stroke-width="1.6"/>`;
 for(const g of GL.slice(0,N)){const x=Pd.x+g.u*rx*.94+2*sin(Pd.ph*1.7+g.p),a=LIT(x);if(a<.03)continue;const h=HT()*rim(g.u*.94),y=GY-h*mix(.18,.97,Math.sqrt(g.v)),w=Math.pow(Math.max(0,sin(Lt.ph*g.f*2.1*Q.gsp/100+g.p)),2.6),k=w*Math.min(1,a*1.2);if(k<.04)continue;const r=(g.big?5.6:3.3)*(.55+.45*k),z=g.big?r*.8:1.2;
  s+=`<path d="M${n(x-r)} ${n(y)}Q${n(x)} ${n(y)} ${n(x)} ${n(y-z)}Q${n(x)} ${n(y)} ${n(x+r)} ${n(y)}Q${n(x)} ${n(y)} ${n(x)} ${n(y+z)}Q${n(x)} ${n(y)} ${n(x-r)} ${n(y)}Z" fill="#FFF3C4" stroke="#F2B93B" stroke-width="${g.big?.5:.4}" stroke-linejoin="round" opacity="${Math.min(1,k*1.3).toFixed(2)}"/>`;if(g.big)s+=`<circle cx="${n(x)}" cy="${n(y)}" r="${(1.1*k).toFixed(2)}" fill="#fff" opacity="${k.toFixed(2)}"/>`}
 return s}
// 流向根部的细水纹
let FLW=[];
// ───── 菜
const mk=(kind,x,o={})=>({kind,x,wall:0,y:0,t:1,seed:3,open:1,sq:0,dr:0,dt:0,wob:0,L:0,dw:[],...o});
const c0=document.createElement('canvas'),PX=100;
function plantOpt(p){const o={t:p.t,kind:p.kind,px:PX,seed:p.seed,open:p.open,wall:p.wall,wind:.3*sin(T*.9+p.seed)};if(p.L>.01&&Q.shade)o.sun=[p.L*Q.shade/100,Lt.wall?Lt.wall*cos(EL()):-sin(tl()),Lt.wall?sin(EL()):cos(tl())];return o}
function plants(){const c=q('cv'),k=c.width/ww,x=c.getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.width,c.height);x.setTransform(k,0,0,k,0,0);x.save();x.beginPath();x.rect(WX,0,ww-2*WX,GY);x.clip();
 for(const p of P){x.save();x.translate(p.x,p.wall?p.y:GY);const s=p.sq*Q.gulp/100;x.scale(1-.045*s,1+.06*s);Cabbage.drawPlant(x,plantOpt(p));x.restore()}x.restore()}
function shadow(){let o='';for(const p of P)if(p.L>.02&&!p.wall)o+=`<ellipse cx="${n(p.x+Math.tan(tl())*16)}" cy="${n(GY-.6)}" rx="${n(34*p.t+abs(tl())*14)}" ry="3" fill="url(#sh0)" opacity="${(p.L*.8*Math.min(1.5,.6+Q.shade/400)).toFixed(2)}"/>`;return o}
// 水珠：挑叶子上真有颜色的地方
function wetLeaves(p){const w=PX*3,h=PX*1.7;c0.width=w;c0.height=h;const x=c0.getContext('2d',{willReadFrequently:true}),op=p.open,DD=[.8,.9,1].map(v=>{p.open=v;x.clearRect(0,0,w,h);x.save();x.translate(w/2,h-10);Cabbage.drawPlant(x,plantOpt(p));x.restore();return x.getImageData(0,0,w,h).data});p.open=op;p.dw=[];const N=Math.round(9*Q.drops/100);for(let i=0;i<600&&p.dw.length<N;i++){const a=rnd(10,w-10)|0,b=rnd(20,h-34)|0,ok=[[0,0],[4,4],[-4,4],[0,6]].every(([u,v])=>DD.every(D=>D[((b+v)*w+a+u)*4+3]>240));if(ok&&p.dw.every(z=>Math.hypot(z.x-(a-w/2),z.y-(b-h+10))>13))p.dw.push({x:a-w/2,y:b-h+10,r:rnd(1.3,2.5),t:-p.dw.length*.22-rnd(0,.3),sl:rnd(4,11),v:0,b0:b-h+10})}}
function dewStep(p,d){for(const z of p.dw){z.t+=d;if(z.t>z.sl){z.v=Math.min(260,z.v+(z.v<9?7:520)*d);z.y+=z.v*d;if(z.y>-3&&!z.end){z.end=1;ripple(p.x+z.x,8,.7)}}}p.dw=p.dw.filter(z=>!z.end)}
const dew=p=>p.dw.map(z=>{if(z.t<0)return'';const k=ease(z.t/.6),r=z.r*k,x=p.x+z.x,y=GY+z.y,l=z.v>12?1.5:1.12;return`<g><ellipse cx="${n(x)}" cy="${n(y)}" rx="${r.toFixed(2)}" ry="${(r*l).toFixed(2)}" fill="#BFE3F2" fill-opacity=".72" stroke="#F4FBFE" stroke-width=".5"/><path d="M${n(x-r*.7)} ${n(y+r*.45)}Q${n(x)} ${n(y+r*1.15)} ${n(x+r*.7)} ${n(y+r*.45)}" fill="none" stroke="#4E8AA6" stroke-width=".55" opacity=".65"/><circle cx="${n(x-r*.34)}" cy="${n(y-r*.4)}" r="${(r*.33).toFixed(2)}" fill="#fff"/></g>`}).join('');
// 喝水：水碰到根 → 一口一口，叶子跟着一鼓一鼓 → 挺起来，挂水珠
function drink(p,d){if(p.dr==0){if(Pd.g>.05&&Pd.st&&abs(p.x-Pd.x)<RX()*.8){p.dr=1;p.dt=0}}
 if(p.dr==1){p.dt+=d;if(p.dt>1.6&&Pd.st>=2){p.dr=2;p.dt=0;Pd.st=3;Pd.fast=2;p.px=Pd.x;p.g0=Pd.g}}
 else if(p.dr==2){p.dt+=d;const T0=.95,u=(p.dt%T0)/T0;p.sq=u<.3?-.8*sin(PI*u/.3):1.25*sin(PI*(u-.3)/.7)*(1-.35*u);p.open=mix(1,.8,ease(p.dt/5));Pd.x=mix(p.x,p.px,cl(Pd.g/p.g0));if(Math.floor(p.dt/T0)!=Math.floor((p.dt-d)/T0)){ripple(p.x+rnd(-4,4),22,.9);for(const s of[-1,1])for(let i=0;i<3;i++)FLW.push({s,x:rnd(.35,.95),y:rnd(.2,.8),t:-i*.12,p})}
  if(!p.wet&&p.dt>2){p.wet=1;wetLeaves(p)}if(Pd.g<.04){Pd.g=0;Pd.st=0;p.dr=3;p.dt=0}}
 else if(p.dr==3){p.dt+=d;p.sq*=Math.exp(-d*5);p.sq+=p.dt<.7?.9*d*4*(p.dt<.35?1:-1):0;if(p.dt>6)p.open+=(1-p.open)*Math.min(1,d*.25)}
 dewStep(p,d)}
function flow(){let o='';for(const f of FLW){if(f.t<0)continue;const m=RX()*.9,u=ease(f.t/.8),x=f.p.x+f.s*m*mix(f.x,.12,u),L=9*sin(PI*cl(f.t/.8));if(abs(x+f.s*L-Pd.x)<RX()*.82&&abs(x-Pd.x)<RX()*.82)o+=`<path d="M${n(x)} ${n(GY-HT()*.5*f.y)}h${n(f.s*L)}" stroke="#F2FBFE" stroke-width=".9" stroke-linecap="round" opacity="${sin(PI*cl(f.t/.8)).toFixed(2)}"/>`}return o}
// ───── 一场一场
function play(){P=[];FLW=[];T=0;end=0;Object.assign(Lt,{g:0,on:0,wall:0,w:4.6,u:0});Object.assign(Pd,{g:0,st:0,rp:[],fast:1});const c=ww/2,s=Math.min(ww,460);
 if(scene=='leaf'){hour=9;P=[mk('cabbage',c-s*.21,{t:.985}),mk('lettuce',c+s*.21,{t:.97,seed:5})];Lt.x0=c+s*.42;Lt.x1=c-s*.42;Lt.on=1}
 if(scene=='water'){hour=9.5;newPool(c,Math.min(6.5,s/62),1e9);Pd.g=.99;Lt.w=3.6;Lt.x0=c+s*.42;Lt.x1=c-s*.42;Lt.on=1}
 if(scene=='drink'){P=[mk('cabbage',c-22,{t:.985})];newPool(c+26,5.4,1e9)}
 if(scene=='wall'){hour=8.5;P=[mk('lettuce',ww-WX,{wall:-1,y:GY-34,t:.97,seed:5}),mk('cabbage',WX,{wall:1,y:GY-34,t:.985})];Lt.wall=-1;Lt.w=3;Lt.x0=GY-150;Lt.x1=GY+4;Lt.on=1}
 if(scene=='all'){hour=14.5;P=[mk('lettuce',c-52,{t:.97,seed:5})];newPool(c+10,Math.min(6.4,s/66),1e9);Pd.g=.7;Lt.w=5;Lt.x0=c+34;Lt.x1=c-14;Lt.on=1;P[0].late=9}}
function tick(d){d*=Q.speed;T+=d;sunStep(d);poolStep(d);for(const f of FLW)f.t+=d;FLW=FLW.filter(f=>f.t<.8);
 const mv=scene=='all'?30:Q.mv;if(Lt.on){Lt.u+=d/mv;const v=mix(Lt.x0,Lt.x1,Lt.u);if(Lt.wall)Lt.y=v;else Lt.x=v;if(Lt.u>=1){if(scene=='wall'&&Lt.wall<0){Lt.on=0;Lt.nx=1}else{Lt.on=0;end=end||T+(scene=='all'?0:2.5)}}}
 if(Lt.nx&&Lt.g<.02){Lt.nx=0;Lt.wall=1;hour=15.5;Lt.u=0;Lt.x0=GY+4;Lt.x1=GY-150;Lt.on=1;Lt.y=Lt.x0}
 for(const p of P){const t=p.wall?(p.wall==Lt.wall?prof(Lt.y-(p.y-46)):0):LIT(p.x);p.L+=(t-p.L)*Math.min(1,d*3);if(!p.wall&&!(p.late>T))drink(p,d)}
 const p=P[0];if((scene=='drink'||scene=='all')&&p.dr==3&&!end&&p.dt>11)end=T+1;
 if(scene=='leaf'){const h=P.find(p=>p.L>.4);msg=h?'晒到了：朝光那边亮、偏暖，背光那边暗，长得快 30%':'光斑慢慢挪过来'}
 if(scene=='water')msg=Lt.g<.1?'水坑安静地停着':'阳光照到哪，金光就闪到哪';
 if(scene=='wall')msg=Lt.wall<0?'上午：太阳在左边，光照到右墙，慢慢往下挪':'下午：太阳在右边，光照到左墙，慢慢往上挪';
 if(scene=='drink'||scene=='all')msg=p.dr==0||p.dr==1&&Pd.st<2?(scene=='all'?'水坑和阳光都来了，菜长得快 50%':'水坑铺开，漫到菜根'):p.dr==1?'水泡到根了':p.dr==2?'咕咚咕咚喝水，水往根那边收，干得快一倍':'喝饱了，叶子挺起来，挂着水珠';
 if(end&&T>end)play()}
function fit(){const r=q('st').getBoundingClientRect(),z=Math.min(Q.zoom,r.width/210);ww=r.width/z;hh=r.height/z;GY=hh-9;for(const i of['s1','s2'])q(i).setAttribute('viewBox',`0 0 ${ww} ${hh}`);const c=q('cv'),d=Math.min(2,devicePixelRatio||1);c.width=r.width*d;c.height=r.height*d;q('fl').setAttribute('d',`M0 0H${WX}V${GY}H${ww-WX}V0H${ww}V${hh}H0Z`);paper()}
/*PAPER*/
function render(){q('back').innerHTML=spot()+beams(.8)+shadow()+(Pd.g?poolBack():'');plants();q('front').innerHTML=poolFront()+glints()+flow()+P.map(p=>p.wall?'':dew(p)).join('')+beams(.42)+dust();if(q('t1').textContent!==msg)q('t1').textContent=msg}
const mark=()=>{document.querySelectorAll('[data-m]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m==scene));document.querySelectorAll('[data-b]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.b==bg))};
const go=()=>{run=true;q('play').textContent='暂停'};document.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{scene=b.dataset.m;mark();go();play()});document.querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>{bg=b.dataset.b;mark();paper()});
q('slow').onclick=()=>{Q.speed=Q.speed<=.35?1:.3;sync()};q('play').onclick=()=>{run=!run;q('play').textContent=run?'暂停':'继续'};
q('cb').onclick=async()=>{try{await navigator.clipboard.writeText('菜水坑阳光参数 '+JSON.stringify(Q));q('cb').textContent='已复制'}catch{q('cb').textContent='复制失败'}setTimeout(()=>q('cb').textContent='复制参数',1500)};
q('sd').innerHTML=sunDefs;sync();fit();mark();play();if(!run)q('play').textContent='继续';let w0=innerWidth;new ResizeObserver(()=>{fit();if(innerWidth!==w0){w0=innerWidth;play()}render()}).observe(q('st'));tick(.01);render();
let last=performance.now();function loop(t){requestAnimationFrame(loop);let dt=Math.min(60,Math.max(0,t-last));if(dt<28)return;last=t;if(run){tick(dt/1000);render()}}requestAnimationFrame(loop);
window.__e={tick,render,Q,fit,run:x=>run=x,play:(s,b)=>{scene=s;if(b)bg=b;mark();paper();play()},get:()=>({msg,P,Pd,Lt})};
