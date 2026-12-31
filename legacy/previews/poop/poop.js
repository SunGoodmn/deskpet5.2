const DEF={sink:15,push:.55,size:30,every:6,walk:75,life:60,speed:1,zoom:2.2,kind:'cabbage',sc:'walk',flow:46},Q={...DEF};
const SD=[['sink','身子沉多低',6,24,1,v=>v+''],['push','憋多久',.15,2,.05,v=>v.toFixed(2)+' 秒'],['size','一摊有多宽',16,50,2,v=>(v/50).toFixed(1)+' 厘米'],['every','预览里隔多久拉一次',3,20,1,v=>v+' 秒'],['walk','走多快',40,130,5,v=>v+''],['flow','顺叶子淌多快',15,120,3,v=>v+''],['life','多久干掉消失',10,180,5,v=>v+' 秒'],['speed','播放速度',.2,3,.1,v=>'× '+v.toFixed(1)],['zoom','画面放大',1.2,3.4,.1,v=>v.toFixed(1)+' 倍']];
try{const o=JSON.parse(localStorage.getItem('poop2')||'{}');for(const k in DEF)if(typeof o[k]===typeof DEF[k]&&k!=='speed')Q[k]=o[k]}catch{}
const save=()=>{try{localStorage.setItem('poop2',JSON.stringify(Q))}catch{}};
q('sl').innerHTML=SD.map(d=>`<label for="${d[0]}"><span>${d[1]}</span><output id="${d[0]}o"></output><input id="${d[0]}" type="range" min="${d[2]}" max="${d[3]}" step="${d[4]}"></label>`).join('');
const sync=()=>{for(const d of SD){q(d[0]).value=Q[d[0]];q(d[0]+'o').textContent=d[5](Q[d[0]])}};for(const d of SD)q(d[0]).oninput=e=>{Q[d[0]]=+e.target.value;if(d[0]=='zoom')fit();sync();save()};sync();
var snap=null,ww=400,hh=180,zz=2,run=!matchMedia('(prefers-reduced-motion: reduce)').matches,msg='';
const cv=q('pl'),cx=cv.getContext('2d');
function fit(){const r=q('st').getBoundingClientRect(),d=devicePixelRatio||1,g0=GY;zz=Q.sc=='perch'?Math.min(Q.zoom,r.height/318,r.width/190):Math.min(Q.zoom,r.width/170);ww=r.width/zz;hh=r.height/zz;GY=hh-16;cv.width=r.width*d;cv.height=r.height*d;q('sv').setAttribute('viewBox',`0 0 ${ww} ${hh}`);q('fl').setAttribute('d',`M0 ${GY}H${ww}V${hh}H0Z`);if(Q.sc=='walk'){me.y=GY;me.x=Math.max(20,Math.min(ww-20,me.x))}if(snap)snap.p[1]+=GY-g0}
// ---------- 一摊 ----------
let poops=[],drops=[],spl=[],plantP=null;
function mk(x){const w=Q.size*rnd(.85,1.15),N=11,top=[],n0=1+(Math.random()*3|0),ds=[];for(let i=0;i<=N;i++){const u=i/N,e=Math.pow(sin(PI*u),.55);top.push([(u-.5)*w,-e*(3.1+rnd(-.7,1.1)+1.5*Math.exp(-(((u-.45)/.16)**2)))])}
 for(let i=0;i<n0;i++)ds.push([(((i+.5)/n0)-.5)*w*.52+rnd(-1.5,1.5),-1.7-rnd(0,1.1),rnd(1.15,1.5)]);return{x,w,top,ds,t:0,c:rnd(-.08,.06)*w,sm:[rnd(-.62,-.56)*w,rnd(.58,.68)*w]}}
const blob=(p,k)=>'M'+p.map((a,i)=>{if(!i)return`${(a[0]*k).toFixed(2)} 0`;const b=p[i-1];return`Q${(b[0]*k).toFixed(2)} ${(b[1]*k).toFixed(2)} ${((a[0]+b[0])/2*k).toFixed(2)} ${((a[1]+b[1])/2*k).toFixed(2)}`}).join('')+`L${(p[p.length-1][0]*k).toFixed(2)} 0Z`;
function drawP(p){const a=Math.min(1,p.t/.22),sx=p.slow?mix(.25,1,1-Math.exp(-p.t*1.6)):p.t<.5?ease(a)*(1+.12*sin(PI*cl((p.t-.12)/.3))):1,sy=p.slow?mix(.6,1,ease(p.t/1.2)):p.t<.5?1+.9*(1-a)-.22*sin(PI*cl((p.t-.12)/.3)):1,old=ease((p.t/Q.life-.5)/.35),al=p===plantP?1:1-ease((p.t/Q.life-.85)/.15),wh=[mix(243,214,old),mix(241,208,old),mix(229,186,old)].map(Math.round),mid=[mix(126,140,old),mix(128,122,old),mix(84,88,old)].map(Math.round);
 return`<g transform="translate(${p.x.toFixed(2)} ${GY}) scale(${sx.toFixed(3)} ${sy.toFixed(3)})" opacity="${al.toFixed(2)}"><path d="M${p.sm[0]} 0q1.6 -2.2 3.2 0ZM${p.sm[1]} 0q-1.8 -1.8 -3.4 0Z" fill="rgb(${wh})" stroke="#a9a48c" stroke-width=".6"/><path d="${blob(p.top,1)}" fill="rgb(${wh})" stroke="#a9a48c" stroke-width=".8" stroke-linejoin="round"/><path transform="translate(${p.c} -.3) scale(1 .78)" d="${blob(p.top,.6)}" fill="rgb(${mid})" opacity=".9"/><path d="M${-p.w*.3} -2.6q${p.w*.1} -1.5 ${p.w*.2} -1.2" fill="none" stroke="#fff" stroke-width=".8" stroke-linecap="round" opacity="${(.8*(1-old)).toFixed(2)}"/>${p.ds.map(d=>`<circle cx="${d[0].toFixed(1)}" cy="${d[1].toFixed(1)}" r="${d[2].toFixed(2)}" fill="#2a1d14"/><circle cx="${(d[0]-.35).toFixed(1)}" cy="${(d[1]-.4).toFixed(1)}" r=".35" fill="#8a6d58"/>`).join('')}</g>`}
// ---------- 走路 + 气沉丹田 ----------
function wfoot(p){const A=22;p-=Math.floor(p);if(p<.6)return[A-2*A*p/.6,0,0];const u=(p-.6)/.4;return[-A+2*A*ease(u),-15*sin(PI*u),u<.6?42*sin(PI*u/.6):-12*sin(PI*(u-.6)/.4)]}
let v=0,ph=.2,pt=-1,nextP=1.6,done=0,turn=0,wiped=0,k0=0;
const T1=.42,T3=.5;                                             // 沉下去、起来
const vent=s=>{const A=s.th/DEG,pv=s.hip?[5,-36]:PV,x=-42-pv[0],y=-31-pv[1],b=[pv[0]+(s.bx||0)+x*cos(A)-y*sin(A),pv[1]+(s.by||0)+x*sin(A)+y*cos(A)];return[s.p[0]+S*s.sx*(b[0]-6.5),s.p[1]+S*(b[1]-s.gl)]};
function bodyP(s,P,hc,R=0){const w=rot2([13,-48],P/DEG),nb=[5+(s.bx||0)+w[0],-36+(s.by||0)+w[1]],d=[hc[0]-nb[0],hc[1]-nb[1]],l=Math.hypot(...d)||1,m=Math.min(l,60);s.hip=1;s.th=P;s.hc=[nb[0]+d[0]/l*m,nb[1]+d[1]/l*m];s.R=R}
const rot2=(a,t)=>[a[0]*cos(t)-a[1]*sin(t),a[0]*sin(t)+a[1]*cos(t)];
let hold=null;
function tick(dt){const d=dt/1000*Q.speed;T+=dt*Q.speed;stuff(d);if(Q.sc=='perch')return tickP(d);const s=stand();s.sx=face;
 const room=face>0?ww-42-me.x:me.x-42;
 if(turn){turn+=d/.24;const u=Math.min(1,turn),a=4*u*(1-u);s.sx=(u<.5?-face:face)*Math.max(.1,Math.abs(cos(PI*u)));me.y=GY;s.p=[me.x,GY-6*a];bodyP(s,-2.5,[36,-110]);s.feet=BX.map(b=>[b,H+5*a,12*a]);v=0;msg='转身';if(u>=1)turn=0}
 else{
  nextP-=d;if(pt<0&&nextP<=0&&room>30){pt=0;done=0;hold=null}
  let k=0,sh=0,T9=0;const T2=Q.push;
  if(pt>=0){pt+=d;k=pt<T1?ease(pt/T1):pt<T1+T2+.12?1:1-ease((pt-T1-T2-.12)/T3);sh=pt>T1&&pt<T1+T2?ease((pt-T1)/.15):0;
   msg=pt<T1?'气沉丹田……':pt<T1+T2?'……':'啪嗒';if(pt>T1+T2+.12+T3*.6)msg='若无其事，接着走';
   if(pt>=T1+T2+.12+T3+.3){pt=-1;nextP=Q.every;hold=null}}
  else msg=plantP?(plantP.g<.03?'小黑点醒了':'从屎里发芽了'):'溜达';
  const stop=pt>=0&&pt<T1+T2+.12+T3*.75,want=room<4?0:stop?0:Q.walk;v+=(want-v)*(1-Math.exp(-d*(stop?16:6)));if(v<1&&want==0)v=0;
  if(room<4&&pt<0){turn=.001;face=-face}
  me.x+=face*S*v*d;ph+=v*d/(44/.6);const m=cl(v/45);
  s.p=[me.x,GY];s.gl=H+2.2*m*cos(ph*4*PI+.6)*(1-k)-Q.sink*k;s.by=3*k;s.bx=-2*k;
  // 头钉在空中：脚站住了就钉死位置，边走边拉就只钉高度
  if(k>0&&!hold&&v<8)hold=me.x;
  const hx=hold!=null?36+(hold-me.x)/(S*face)*k:36,hy=-110+(s.gl-H)*(k>0?1:0);
  const pop=pt>T1+T2&&pt<T1+T2+.3?sin(PI*(pt-T1-T2)/.3):0;
  bodyP(s,-2.5+11*k+1.6*m*sin(ph*2*PI)*(1-k),[hx,hy]);s.tail=-3+2.5*m*sin(ph*4*PI)*(1-k)+15*k+9*pop;s.ts=14+14*k+8*pop;s.R=0;
  s.bl=Math.max(s.bl,.38*sh+.25*pop);s.ex=k?.25:.4;s.ey=k?-.1:0;s.bw=-1.6*sh;
  s.feet=[0,1].map(i=>{const f=wfoot(ph+i*.5);return[mix(BX[i],f[0]+(i?8:-1),m),s.gl+f[1]*m,f[2]*m]});
  if(pt>T1+T2&&!done){done=1;const a=vent(s);drops.push({x:a[0],y:a[1],vy:18,vx:-face*8,t:0})}}
 snap=s}

// ---------- 站在花序根部拉：落到叶子上，顺着叶面淌到地上 ----------
let flows=[],bx=0,bv=0,kk=62,cc=2,stk=null,seq=[],hw=null,hs=null,rest1=0;
const base=()=>[ww*.52,GY],pOpt=()=>({t:1,b:1,kind:Q.kind,seed:3,px:100,frill:1.2,bx}),at=f=>{const g=cl(f)*20,i=Math.min(19,g|0);return[mix(stk[i][0],stk[i+1][0],g-i),mix(stk[i][1],stk[i+1][1],g-i)]};
let msk=null,mk0='';
function mask(){const key=Q.kind;if(mk0==key)return msk;const c=document.createElement('canvas');c.width=300;c.height=330;const g=c.getContext('2d',{willReadFrequently:true});g.translate(150,320);Cabbage.drawPlant(g,{...pOpt(),bx:0});const a=g.getImageData(0,0,300,330).data;msk=(x,y)=>{const[bx0]=base(),i=Math.round(x-bx0+150),j=Math.round(y-GY+320);return i>=0&&i<300&&j>=0&&j<330&&a[(j*300+i)*4+3]>120};mk0=key;return msk}
// 从落点往下找一条路：贴着叶子就慢慢淌，叶子断开的地方就滴下去
function route(x,y){const m=mask();x+=x<base()[0]?5:-5;let a=y;while(a<GY-2&&!m(x,a))a++;if(a>=GY-3)return null;const pts=[],b=base()[0],dir=x<b?-1:1;let X=x,ph=rnd(0,6);for(let Y=a+1.5;Y<GY-1;Y+=1.5){const on=m(X,Y);if(on){X+=dir*.22+.35*sin(Y/9+ph);if(!m(X,Y+2)&&m(X-dir*2.5,Y+2))X-=dir*1.4}pts.push([X,Y,on?1:0])}
 const dy=q=>{let k=a-14;while(k<a+16&&!m(q,k))k++;return k},sl=Math.atan2(dy(x+5)-dy(x-5),10);return{x,y:a,pts,rot:Math.max(-.7,Math.min(.7,sl))}}
function stuff(d){
 for(const o of drops){o.t+=d;if(o.t>.05)o.vy+=420*d;o.y+=o.vy*d;o.x+=o.vx*d;if(o.leaf&&o.y>=o.leaf.y){o.hit=1;o.leaf.go=1;for(let i=0;i<4;i++)spl.push({x:o.x+rnd(-3,3),y:o.leaf.y-1,vx:rnd(-45,45),vy:rnd(-55,-20),t:0})}else if(o.y>=GY-1){o.hit=1;const p=mk(o.x);poops.push(p);k0++;for(let i=0;i<5;i++)spl.push({x:o.x+rnd(-3,3),y:GY-2,vx:rnd(-55,55),vy:rnd(-60,-25),t:0})}}
 drops=drops.filter(o=>!o.hit);for(const c of spl){c.t+=d;c.vy+=380*d;c.x+=c.vx*d;c.y=Math.min(GY,c.y+c.vy*d)}spl=spl.filter(c=>c.t<.45);
 for(const p of poops)p.t+=d;poops=poops.filter(p=>p===plantP||p.t<Q.life);
 if(plantP){plantP.gt+=d;plantP.g=plantP.gt<.8?0:Math.min(.26,(plantP.gt-.8)/38)}

 for(const f of flows){if(!f.go)continue;f.t+=d;if(f.t>.25&&f.i<f.pts.length){const p=f.pts[f.i|0],sp=p[2]?Q.flow*mix(1.5,.75,f.i/f.pts.length):Math.min(230,60+(f.gap=(f.gap||0)+d*700));if(p[2])f.gap=0;f.i=Math.min(f.pts.length,f.i+sp*d/1.5)}
  if(!f.pud&&f.i>=f.pts.length){const e=f.pts[f.pts.length-1],p=mk(e[0]);p.w*=1;p.slow=1;f.pud=p;poops.push(p)}}
 flows=flows.filter(f=>f.t<Q.life+4)}
function drawF(f){if(!f.go)return'';const old=ease((f.t/Q.life-.5)/.35),al=f.pud?1-ease((f.pud.t-2)/5):1,wh=`rgb(${[mix(243,214,old),mix(241,208,old),mix(229,186,old)].map(Math.round)})`,md=`rgb(${[mix(126,140,old),mix(128,122,old),mix(84,88,old)].map(Math.round)})`,n0=f.i|0;let segs=[],c=null;for(let i=0;i<n0;i++){const p=f.pts[i];if(p[2]){p.k=i;if(!c)segs.push(c=[]);c.push(p)}else c=null}
 segs=segs.filter(a=>a.length>5);let h='';
 // 细细一道：粗处一两个像素，细处接近看不见，断断续续；刚淌过的地方还湿着，过一会儿更淡
 const N=f.pts.length,wd=(k,p)=>{const u=k/N,z=.5+.5*sin(p[1]*.17+f.x*1.7)*.62+.5*sin(p[1]*.071+f.x)*.38,wet=Math.max(0,1-(n0-k)/9);return Math.max(mix(1.25,.75,u)*ease((z-.2)/.6),.95*wet)*mix(1,.8,ease((n0-k)/70))};
 for(const a of segs)for(let k=0;k<a.length-1;k++){const w=wd(a[k].k,a[k]);if(w<.1)continue;const m=`M${a[k][0].toFixed(2)} ${a[k][1].toFixed(2)}L${a[k+1][0].toFixed(2)} ${a[k+1][1].toFixed(2)}`,o1=Math.min(1,.25+w).toFixed(2);if(w>.55)h+=`<path d="${m}" stroke="#8f8c70" stroke-width="${(w+.5).toFixed(2)}" opacity=".3"/>`;h+=`<path d="${m}" stroke="${wh}" stroke-width="${w.toFixed(2)}" stroke-linecap="round" opacity="${o1}"/>`}
 const p=f.pts[Math.min(n0,f.pts.length-1)];if(n0<f.pts.length&&f.t>.25)h+=`<ellipse cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" rx="${p[2]?1.15:.95}" ry="${p[2]?1.7:1.9}" fill="${wh}" stroke="#a9a48c" stroke-width=".35"/>`;
 // 叶子上那一小摊：小、只有白色，边淌边瘪下去，淌完就没了
 const a=ease(f.t/.2),left=1-ease((f.i/f.pts.length-.1)/.75);if(left>.02)h=`<g transform="translate(${f.x.toFixed(1)} ${(f.y+1.8).toFixed(1)}) rotate(${(f.rot*DEG).toFixed(1)}) scale(${(a*mix(.45,1,left)).toFixed(2)} ${((1+.8*(1-a))*mix(.3,1,left)).toFixed(2)})" opacity="${Math.min(1,left*1.6).toFixed(2)}"><ellipse rx="4.3" ry="1.9" fill="${wh}" stroke="#a9a48c" stroke-width=".5"/></g>`+h;
 for(const k of f.sp){let x,y;if(f.i<2||f.pud)continue;{const g=f.pts[Math.min(f.pts.length-1,Math.max(0,Math.min(k.i*f.pts.length,f.i-k.lag)))|0];if(!g[2])continue;x=g[0]+k.dx*.1;y=g[1]}h+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${k.i==null?k.r:(k.r*.72).toFixed(2)}" fill="#2a1d14"/>`}
 return`<g opacity="${al.toFixed(2)}">${h}</g>`}
// 鸟头定住（沿用弄花页的 9）
const W2L=(s,w)=>[(w[0]-s.p[0])/(S*s.sx)+6.5,(w[1]-s.p[1])/S+s.gl],L2W=(s,l)=>[s.p[0]+S*s.sx*(l[0]-6.5),s.p[1]+S*(l[1]-s.gl)];
function steady(s){const d=L2W(s,s.hc);if(!hw)hw=[...d];if(hs){const u=ease((T-hs.t)/110);hw=[mix(hs.a[0],d[0],u),mix(hs.a[1],d[1],u)];if(u>=1)hs=null}else if(Math.hypot(d[0]-hw[0],d[1]-hw[1])>9)hs={t:T,a:[...hw]};s.hc=W2L(s,hw);return s}
const clingP=()=>{const l=at(.5);return[l[0]-S*face*30,l[1]+2]};
const cling=(s,k=0,pop=0)=>{const u=at(.6),l=at(.5);s.p=clingP();s.p[1]+=S*Q.sink*.8*k;s.th=-17+9*k;s.hc=[33,-114-Q.sink*.8*k];s.tail=-14+17*k+9*pop;s.ts=14+14*k+8*pop;s.feet=[W2L(s,l),W2L(s,u)].map(f=>[f[0]+2,f[1]+2,-58]);s.hp=.55;return s};
const SW=4;
function startP(){face=1;hw=hs=null;bx=bv=0;kk=62;cc=1.84;plantP=null;me.x=-80;me.y=Math.max(60,hh*.2);seq=[
 ()=>{const g=clingP(),j=fly(g[0],g[1],'in'),st=j.step;j.dur-=.12;let hit=0;j.step=(t,dt)=>{const s=st(t,dt);msg='飞过来';if(label==='落地，收翅膀'){if(!hit){hit=1;bv=2.5}s.p=clingP()}return s};j.end=()=>{};return j},
 ()=>({dur:SW+.7,step(t){msg=t<SW?'落在花序根部，等茎晃停':'稳了';const s=cling(stand());s.ex=t>SW?.8*sin(t*3):.2;return steady(s)}}),
 ()=>{let did=0;const T2=Q.push,D=T1+T2+.12+T3;return{dur:D+.3,step(t){const k=t<T1?ease(t/T1):t<T1+T2+.12?1:1-ease((t-T1-T2-.12)/T3),pop=t>T1+T2&&t<T1+T2+.3?sin(PI*(t-T1-T2)/.3):0;msg=t<T1?'气沉丹田……':t<T1+T2?'……':'啪嗒，落在叶子上';const s=cling(stand(),k,pop);s.ex=.25;s.bl=Math.max(s.bl,.38*k*(t<T1+T2?1:0));if(t>T1+T2&&!did){did=1;const a=vent(s),f=route(a[0],a[1]+4);if(f){const n0=1+(Math.random()*2|0);Object.assign(f,{t:0,i:0,go:0,sp:[{i:1,lag:1,dx:0,dy:0,r:1.2},...(n0>1?[{i:1,lag:8,dx:2,dy:0,r:1.1}]:[])]});flows.push(f)}drops.push({x:a[0],y:a[1],vy:18,vx:0,t:0,leaf:f})}return steady(s)}}},
 ()=>({dur:3.6,step(t){msg=flows.some(f=>!f.pud)?'顺着叶子往下淌':'淌到地上，叶子上的也没了';const s=cling(stand());s.ex=.5*sin(t*1.7);return steady(s)}}),
 ()=>{const p=snap.p;me.x=p[0];me.y=p[1];face=1;bv=-1.6;cc=2.2;const j=fly(ww+90,60,'out'),st=j.step;j.step=(t,dt)=>{msg='飞走了';return st(t,dt)};return j},
 ()=>({dur:2.2,step(){msg='';const s=stand();s.p=[-200,-200];return s}})]}
const J0=()=>{job=null;while(!job){if(!seq.length)startP();job=seq.shift()()}job.t=0};
function tickP(d){for(let i=0;i<4;i++){bv+=(-bx*kk-bv*cc)*d/4;bx+=bv*d/4}if(!job)J0();job.t+=d;let s;if(job.t>=job.dur){s=job.step(job.dur,.001);V.still=0;job.end&&job.end();me.out=0;J0()}else s=job.step(job.t,d);snap=soft(s)}
const c1=make(q('a1'));
function render(){const d=(devicePixelRatio||1)*zz;cx.setTransform(d,0,0,d,0,0);cx.clearRect(0,0,ww,hh);
 if(Q.sc=='perch'){const b=base();cx.save();cx.beginPath();cx.rect(0,-99,ww,GY+99);cx.clip();cx.translate(...b);const t=Cabbage.drawPlant(cx,pOpt());cx.restore();stk=t.at.map(v=>[b[0]+v[0],b[1]+v[1]])}if(!snap)return;draw(c1,snap);
 if(plantP&&plantP.g>0){const p=plantP;cx.save();cx.beginPath();cx.rect(0,-99,ww,GY+99);cx.clip();cx.translate(p.x+p.ds[0][0],GY-1);Cabbage.drawPlant(cx,{t:p.g,b:0,kind:Q.kind,seed:3,px:100,open:1,frill:1.2});cx.restore()}
 q('pp').innerHTML=poops.map(drawP).join('')+flows.map(drawF).join('')+drops.map(o=>{const l=1+Math.min(1.1,o.vy/110);return`<g transform="translate(${o.x.toFixed(2)} ${o.y.toFixed(2)}) scale(${(1/Math.sqrt(l)).toFixed(2)} ${l.toFixed(2)})"><circle r="3" fill="#f3f1e5" stroke="#a9a48c" stroke-width=".7"/><circle cy=".5" r="1.5" fill="#7e8054"/></g>`}).join('')+spl.map(c=>`<circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r=".9" fill="#f3f1e5" stroke="#a9a48c" stroke-width=".3" opacity="${(1-c.t*2).toFixed(2)}"/>`).join('');
 if(q('t1').textContent!==msg)q('t1').textContent=msg}
const mark=()=>{document.querySelectorAll('[data-m]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m==Q.sc));document.querySelectorAll('[data-k]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k==Q.kind))},go=()=>{run=true;q('play').textContent='暂停'};
document.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>setS(b.dataset.m));
document.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{Q.kind=b.dataset.k;mark();save();if(Q.sc=='perch')setS('perch');else grow()});
const setS=m=>{Q.sc=m;save();mark();go();poops=[];flows=[];drops=[];spl=[];plantP=null;job=null;seq=[];snap=null;pt=-1;hold=null;turn=0;v=0;nextP=1.2;T=0;prv=from=null;bT=-1e9;bN=1800;face=1;me.out=0;fit();if(m=='perch')render();else{me.x=60;me.y=GY}tick(1);render()};
const grow=()=>{if(Q.sc!='walk')setS('walk');go();if(!poops.length)poops.push(mk(ww*.5));plantP=poops[poops.length-1];plantP.gt=0;plantP.g=0};q('gr').onclick=grow;
q('now').onclick=()=>{if(Q.sc=='perch')return setS('perch');go();if(pt<0)nextP=0};q('clr').onclick=()=>{poops=[];flows=[];plantP=null;go()};q('slow').onclick=()=>{Q.speed=Q.speed<=.35?1:.3;sync()};q('play').onclick=()=>{run=!run;q('play').textContent=run?'暂停':'继续'};
q('cb').onclick=async()=>{try{await navigator.clipboard.writeText('乌鸦拉屎参数 '+JSON.stringify(Q));q('cb').textContent='已复制'}catch{q('cb').textContent='复制失败'}setTimeout(()=>q('cb').textContent='复制参数',1500)};
fit();if(Q.sc=='perch')render();else me.x=60;new ResizeObserver(()=>{fit();if(snap)render()}).observe(q('st'));mark();if(!run){q('play').textContent='继续';if(Q.sc=='walk')poops.push(Object.assign(mk(ww*.6),{t:1}))}tick(1);render();
let last=performance.now();function frame(t){requestAnimationFrame(frame);let dt=Math.min(50,Math.max(0,t-last));if(dt<14)return;last=t;if(run){while(dt>0){const d=Math.min(12,dt);tick(d);dt-=d}render()}}requestAnimationFrame(frame);
window.__o={tick,render,Q,mk,grow,run:x=>run=x,setS,now:()=>nextP=0,add:p=>poops.push(p),get:()=>({flows,job,seq,poops,snap,pt,me,plantP,msg,k0,ww})};
