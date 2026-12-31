const DEF={odds:40,live:60,len:1,thk:.09,wig:100,sets:3,shake:100,neck:64,joy:100,speed:1,zoom:2.6},Q={...DEF};
const pc=v=>v+'%',SD=[['odds','拽出蚯蚓的几率',0,100,5,pc],['live','拽出来还活着的几率',0,100,5,v=>v+'%（其余直接耷拉）'],['len','蚯蚓多长',.6,2,.05,v=>v.toFixed(2)+' 厘米'],['thk','蚯蚓多粗',.05,.16,.005,v=>(v*10).toFixed(2)+' 毫米'],['wig','扭得多厉害',30,200,10,pc],['sets','甩几下',1,6,1,v=>v+' 下'],['shake','甩多大劲',40,170,5,pc],['speed','播放速度',.2,2,.1,v=>'× '+v.toFixed(1)],['zoom','画面放大',1,4,.1,v=>v.toFixed(1)+' 倍']];
try{const o=JSON.parse(localStorage.getItem('worm1')||'{}');for(const k in DEF)if(typeof o[k]===typeof DEF[k]&&k!=='speed')Q[k]=o[k]}catch{}
const save=()=>{try{localStorage.setItem('worm1',JSON.stringify(Q))}catch{}};
q('sl').innerHTML=SD.map(d=>`<label for="${d[0]}"><span>${d[1]}</span><output id="${d[0]}o"></output><input id="${d[0]}" type="range" min="${d[2]}" max="${d[3]}" step="${d[4]}"></label>`).join('');
const sync=()=>{for(const d of SD){q(d[0]).value=Q[d[0]];q(d[0]+'o').textContent=d[5](Q[d[0]])}};for(const d of SD)q(d[0]).oninput=e=>{Q[d[0]]=+e.target.value;if(d[0]=='zoom')fit();sync();save()};
let snap=null,ww=400,hh=180,run=!matchMedia('(prefers-reduced-motion: reduce)').matches,msg='',seq=[],only='';var wm='走两步';PIN.w.p=PIN.t.p=1;const cT=1e9;
/*POSE*/
/*WALK*/
/*MOVE*/
// ───── 蚯蚓：一串小节。有劲时自己扭（a=1），没劲了就软软垂着（a=0）
const N=20,WM={on:0,mode:'',n:[],L:55,a:0,q:0,em:0,D:0,hx:0,bk:null,free:0,t:0,cb:0};let bits=[];
const segL=()=>WM.L/(N-1),BKL=49*S;
const beakAt=(s,d)=>inBeak(s,1-d/BKL);// 从嘴尖往里 d
function wormIn(s){WM.bk=d=>beakAt(s,d);WM.tip=WM.bk(0)}
function pop(){const a=WM.tip,h=[WM.hx,GY+2],l=segL(),D=Math.hypot(a[0]-h[0],a[1]-h[1]);WM.n=[];for(let i=0;i<N;i++){const d=Math.max(0,i*l-WM.q)*WM.D/Math.max(1,WM.em),u=d/Math.max(1,D);const x=u<1?mix(a[0],h[0],u):h[0]+rnd(-1,1),y=u<1?mix(a[1],h[1],u):h[1]+(d-D)*.5;WM.n.push({x,y,px:x+rnd(-.3,.3)+face*.25,py:y+.9})}WM.mode='beak';WM.free=.16;
 for(let i=0;i<9;i++)bits.push({x:WM.hx+rnd(-4,4),y:GY-1,vx:rnd(-45,45),vy:-rnd(50,130),r:rnd(.7,1.6),t:0})}
function wormStep(d){WM.t+=d;for(const b of bits){b.t+=d;b.vy+=700*d;b.x+=b.vx*d;b.y+=b.vy*d;if(b.y>GY-1){b.y=GY-1;b.vy*=-.25;b.vx*=.6}}bits=bits.filter(b=>b.t<1.4);if(!WM.on||WM.mode!='beak')return;WM.free-=d;const l=segL(),h=.003;WM.ac=(WM.ac||0)+d;
 while(WM.ac>=h){WM.ac-=h;WM.pt=(WM.pt||0)+h;const k0=Math.ceil(WM.q/l),A=WM.a*Q.wig/100,damp=mix(.9925,.9945,WM.a),tm=WM.pt;
  WM.n.forEach((p,i)=>{if(i*l<=WM.q){const b=WM.bk(Math.min(BKL*1.02,WM.q-i*l));p.px=p.x;p.py=p.y;p.x+=(b[0]-p.x)*.35;p.y+=(b[1]-p.y)*.35;p.pin=1;return}p.pin=0;const vx=(p.x-p.px)*damp,vy=(p.y-p.py)*damp;p.px=p.x;p.py=p.y;p.x+=vx;p.y+=vy+1500*h*h});
  // 肌肉：每一节往想弯的角度使劲，弯的地方沿身子往下传
  if(A>.01){const cu=.34*sin(tm*2.3)+.22*sin(tm*3.7+1);for(let i=Math.max(1,k0-1);i<N-1;i++){const o=WM.n[i-1],p=WM.n[i],r=WM.n[i+1],ex=p.x-o.x,ey=p.y-o.y,m=Math.hypot(ex,ey)||1,th=Math.min(1,A)*(cu+.52*sin(i*.62-tm*11)),c=cos(th),e=sin(th),tx=p.x+(ex*c-ey*e)/m*l,ty=p.y+(ex*e+ey*c)/m*l,g=.055*Math.min(1.6,A);const dx=(tx-r.x)*g,dy=(ty-r.y)*g;r.x+=dx;r.y+=dy;if(!p.pin){p.x-=dx*.5;p.y-=dy*.5}}}
  else for(let i=Math.max(1,k0);i<N-1;i++){const o=WM.n[i-1],p=WM.n[i],r=WM.n[i+1],mx=(o.x+r.x)/2-p.x,my=(o.y+r.y)/2-p.y;p.x+=mx*.02;p.y+=my*.02}
  for(let it=0;it<7;it++)for(let i=0;i<N-1;i++){const p=WM.n[i],r=WM.n[i+1],dx=r.x-p.x,dy=r.y-p.y,m=Math.hypot(dx,dy)||1,f=(m-l)/m;if(p.pin&&r.pin)continue;if(p.pin){r.x-=dx*f;r.y-=dy*f}else{p.x+=dx*f*.5;p.y+=dy*f*.5;r.x-=dx*f*.5;r.y-=dy*f*.5}}
  if(WM.free<=0)for(const p of WM.n)if(!p.pin&&p.y>GY-2){p.y=GY-2;p.px=mix(p.px,p.x,.3)}}}
// 还插在土里：嘴到洞口绷成一根，越拽越细，松一点就弯
function inHole(){const a=WM.bk(2),h=[WM.hx,GY+3],dx=h[0]-a[0],dy=h[1]-a[1],D=Math.hypot(dx,dy)||1;WM.D=D;const sl=D<WM.em?Math.sqrt(WM.em*WM.em-D*D)*.5:0,o=[];for(let i=0;i<=10;i++){const u=i/10,b=sin(PI*u),k=-face*sl*b+b*(.5+.5*WM.a)*sin(u*9-WM.t*13)*Math.min(1.1,.4+sl*.12);o.push([a[0]+dx*u-dy/D*k,a[1]+dy*u+dx/D*k])}return{p:o,w:Math.sqrt(Math.min(1,WM.em/D)),u0:0,u1:.45}}
function wormDraw(){if(!WM.on||!WM.bk||WM.mode=='hole'&&WM.em<1.5)return'';let P,wd=1,u0=0,u1=1;if(WM.mode=='hole'){const r=inHole();P=r.p;wd=r.w;u1=r.u1}else{const l=segL();P=WM.n.filter((p,i)=>WM.q-i*l<BKL*.98).map(p=>[p.x,p.y]);u0=1-P.length/N;if(P.length<2)return''}
 const R=[];for(let i=0;i<P.length-1;i++){const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],e=P[Math.min(P.length-1,i+2)];for(let j=0;j<3;j++){const t=j/3,t2=t*t,t3=t2*t,f=k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-e[k])*t2+(3*b[k]-a[k]-3*c[k]+e[k])*t3);R.push([f(0),f(1)])}}R.push(P[P.length-1]);
 const M=R.length-1,T0=Q.thk*25*wd,puls=u=>1+.13*WM.a*sin(u*26-WM.t*8),hw=u=>T0*Math.min(1,Math.pow(Math.max(0,(1-u)*7),.55)+.12)*Math.min(1,.55+u*4)*(u>.24&&u<.36?1.17:1)*puls(u),l=[],r=[],hi=[];let rg='',cl1=[],cl2=[];
 for(let i=0;i<=M;i++){const u=mix(u0,u1,i/M),a=R[Math.max(0,i-1)],b=R[Math.min(M,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],m=Math.hypot(dx,dy)||1,nx=-dy/m,ny=dx/m,h=hw(u),x=R[i][0],y=R[i][1],L=[x+nx*h,y+ny*h],G=[x-nx*h,y-ny*h];l.push(L);r.push(G);if(i>1&&i<M-1)hi.push([x-.35*h*(ny>0?-nx:nx)*0-.0,y-h*.42]);if(i&&i<M)rg+=`M${n(L[0])} ${n(L[1])}L${n(G[0])} ${n(G[1])}`;if(u>.235&&u<.365){cl1.push(L);cl2.push(G)}}
 const F=a=>a.map(p=>n(p[0])+' '+n(p[1])).join('L');return`<path d="M${F(l)}L${F(r.reverse())}Z" fill="#CF8174" stroke="#7A3D3A" stroke-width=".9" stroke-linejoin="round"/>`+(cl1.length>1?`<path d="M${F(cl1)}L${F(cl2.reverse())}Z" fill="#E6AD97"/>`:'')+`<path d="${rg}" stroke="#8E4A45" stroke-width=".45" opacity=".55"/>`+(hi.length>1?`<path d="M${F(hi)}" fill="none" stroke="#F6D2C4" stroke-width=".7" stroke-linecap="round" stroke-linejoin="round" opacity=".7"/>`:'')}
const bitsDraw=()=>bits.map(b=>`<circle cx="${n(b.x)}" cy="${n(b.y)}" r="${n(b.r)}" fill="#7d5638" opacity="${cl((1.4-b.t)*3).toFixed(2)}"/>`).join('');
// ───── 拽地面：前半段和程序里的一样
const TXG=66,tors=(P,ox,oy,p)=>{const v=rot2([p[0]-5,p[1]+36],P/DEG);return[5+ox+v[0],-36+oy+v[1]]},REST={P:0,ox:0,oy:0,hc:[36,-110],R:0},lerpP=(a,b,u)=>({P:mix(a.P,b.P,u),ox:mix(a.ox,b.ox,u),oy:mix(a.oy,b.oy,u),hc:[mix(a.hc[0],b.hc[0],u),mix(a.hc[1],b.hc[1],u)],R:mix(a.R,b.R,u)});
function tugP(e,tr,l=0){const P=34-5*e-13*l,ox=1-17*e+tr-4*l,oy=H-6+4*e-tr*.4-3*l,nb=tors(P,ox,oy,[18,-84]),want=mix(31,37,Math.min(1,e)),tx=TXG-24*l,ty=H+3-46*l;let R=60,bd=1e9;for(let a=66-34*l;a<=100;a+=.5){const b=rot2(BK,a/DEG),d=Math.abs(Math.hypot(tx-b[0]-nb[0],ty-b[1]-nb[1])-want)+.004*Math.abs(a-(88-30*l));if(d<bd){bd=d;R=a}}const b=rot2(BK,R/DEG);return{P,ox,oy,hc:[tx-b[0],ty-b[1]],R}}
const setP=(s,p)=>{s.hip=1;s.th=p.P;s.bx=p.ox;s.by=p.oy;s.hc=p.hc.slice();s.R=p.R;cur={P:p.P,x:p.hc[0],y:p.hc[1],R:p.R}};
function tug(kind){const M=kind?4:2+(Math.random()*3|0),pl=[];let e=.9,l0=0;for(let i=0;i<M;i++){const L=i==M-1,d=.9*(L?1.45:rnd(.9,1.1)),l1=kind?[0,.36,.72,1.1][i]:0;pl.push([e,d,L?1.1:rnd(.6,.9),l0,l1,kind?[0,.2,.55,1.1][i]:0]);l0=pl[i][5];e+=d+(L?0:.19*rnd(.7,1.3))}const ge=e,g0=.52,up=lerpP(REST,tugP(0,0),.55);let done=0;
 return J(ge+(kind?.95:1.9),(u,b,s)=>{let p,hit=1e9;s.tail=0;s.ex=.4;s.ey=.7;const lk=(a,z,t)=>ease((t-a)/(z-a));
 if(b<g0){msg='低头瞄准';p=lerpP(REST,up,lk(0,.47,b))}else if(b<g0+.13)p=lerpP(up,tugP(0,0),((b-g0)/.13)**2);
 else if(b<ge){let e=0,l=0,k=-1;pl.forEach(([t1,d,m,a,z,c],i)=>{if(b>=t1){k=i;const v=Math.min(1,(b-t1)/d),up=v<.45?ease(v/.45):1;e=v>=1?0:m*(m>1?ease(v/.45):v<.45?ease(v/.45):v<.72?1:1-ease((v-.72)/.28));l=v<.6?mix(a,z,up):mix(z,c,ease((v-.6)/.4))}});msg=kind&&k>0?['','咦，下面有东西','使劲往后坐，越拽越长','绷到最细，憋着劲'][k]:'咬住地面往后拽';
  if(kind)e=Math.max(e,l*.55);p=tugP(e,e>.45?sin(b/.017)*1.1*e:0,l);s.tail=-14*e;s.bw=2*e;s.bl=Math.max(s.bl,.35*e);if(kind&&k>0&&!WM.on){Object.assign(WM,{on:1,mode:'hole',L:Q.len*50,a:1,q:4,em:0,hx:L2W({p:[me.x,GY],sx:face,gl:H},[TXG,0])[0]})}if(WM.on)WM.em=Math.max(WM.em,WM.D*.74)}
 else{const z=b-ge,bk={P:-14,ox:-10,oy:2,hc:[14,-116],R:-22};if(kind&&!done){done=1;pop();WM.a=kind=='live'?1:0}msg=kind?(kind=='live'?'啵！拽出来一条，还在扭':'啵！拽出来一条，已经耷拉了'):'什么都没有，自己往后一仰';p=z<.13?lerpP(tugP(1.1,0,kind?1.1:0),bk,ease(z/.13)):lerpP(REST,bk,Math.exp(-(z-.13)/.26)*cos((z-.13)/.095));if(!kind&&z>.9){p=lerpP(REST,{P:8,ox:0,oy:0,hc:[46,-100],R:22},lk(.9,1.15,z)*(1-lk(1.5,1.75,z)));msg='低头看看，没有就算了'}}
 if(b>=g0+.13)hit=b-g0-.13;if(b>=ge)hit=b-ge;if(hit<.24)s.hit=[hit/.24,TXG];if(hit<.2)s.tail+=5*(1-hit/.2);setP(s,p);if(WM.on)s.k=.07})}
const HOLD={P:-3,x:37,y:-108,R:4};
const watch=(d,txt,ex=.7)=>{const a={...cur};return J(d,(u,t,s)=>{msg=txt;body(s,lerp(a,HOLD,ease(t/.3)));s.k=.07;const f=WM.a;s.hc[0]-=3*f*Math.abs(sin(t*5));s.R-=5*f*Math.abs(sin(t*5));s.th+=1*f*sin(t*9);s.ex=ex;s.ey=.55;s.pf=.25*f})};
// 甩：头左右猛摆，越甩蚯蚓越没劲
const shakeJ=(i,M)=>{const a0=WM.a,a1=i==M-1?0:mix(1,0,Math.pow((i+1)/M,.8))*.9;return J(.98,(u,t,s)=>{msg=['叼紧了猛甩','再甩','还动？接着甩'][Math.min(2,i)];const k=ease(t/.08)*ease((.62-t)/.12),z=sin(t*2*PI*4.6),A=Q.shake/100;body(s,{P:-3+4*k*z*A,x:37+7*k*z*A,y:-107+3*k*Math.abs(z),R:4+27*k*z*A});s.ps=34*k*sin(t*2*PI*4.6+.5)*A;s.k=.06;s.ll=.4*k;s.bw=2.5*k;s.tail+=7*k*z;s.pf=.35*k;s.ex=.5;s.ey=.4;WM.a=mix(a0,a1,cl(t/.6))},()=>{WM.a=a1})};
const peek=txt=>J(1.25,(u,t,s)=>{msg=txt;const k=ease(u*5)*ease((1-u)*5);body(s,{...HOLD,R:HOLD.R+7*k,y:-108+3*k});s.ro=36*k;s.ps=20*k;s.k=.07;s.ex=.6;s.ey=.7;s.bl=Math.max(s.bl,.8*sin(PI*cl((u-.55)/.15)))});
// 吃：仰头，一口一口往里吸
const eat=()=>{const q0=WM.q,G=Math.max(2,Math.ceil((WM.L+4)/20)),T0=.36,g=.42;return J(T0+G*g+.75,(u,t,s)=>{const b={P:-9,x:33,y:-112,R:-34},end=T0+G*g,back=ease((t-end-.25)/.45);body(s,lerp(lerp(HOLD,b,ease(t/T0)),UP,back));let k=.07;if(t>T0-.08&&t<end){const v=Math.max(0,(t-T0)/g),i=Math.min(G-1,Math.floor(v)),z=v-i,j=ease(z/.45);WM.q=mix(q0,WM.L+BKL+2,(i+j)/G);const nod=sin(PI*cl(z/.5));k=.18+.3*nod;s.hc[0]+=6*nod*cos(.6);s.hc[1]+=-4*nod;s.R+=5*nod;msg='仰头，一口一口吸进去'}else if(t>=end){WM.q=WM.L+BKL+9;WM.on=0;k=.25*(1-ease((t-end)/.12));const y=sin(PI*cl((t-end-.08)/.3));s.hc[1]+=2.5*y;s.gl=H-2.5*y;s.pf=.4*y;s.bl=Math.max(s.bl,.85*y);msg='咽下去了'}s.k=k},()=>{WM.on=0})};
const glad=()=>J(.9,(u,t,s)=>{msg='美滋滋';body(s,UP);const y=Math.abs(sin(PI*u*2));s.p=[me.x,GY-3.2*y];s.feet=BX.map(b=>[b,H+5*y,8*y]);wag(s);s.ll=.45*sin(PI*u)});
const calm=(d,m)=>J(d,(u,t,s)=>{msg=m;body(s,UP)});
function play(){Object.assign(WM,{on:0,mode:'',em:0,D:0,q:4,a:0,n:[],bk:null});bits=[];job=null;snap=null;bl0=null;lastJ=null;cur={...UP};face=1;me.y=GY;me.x=ww/2-16;const kind=only||(Math.random()*100<Q.odds?(Math.random()*100<Q.live?'live':'dead'):'none');
 seq=[()=>calm(.5,'站着'),()=>tug(kind=='none'?0:kind)];if(kind=='live')seq.push(()=>watch(1.3,'蚯蚓扭来扭去，差点抽到脸'),...Array.from({length:Q.sets},(_,i)=>()=>shakeJ(i,Q.sets)),()=>watch(.55,'不动了'),()=>peek('歪头确认一下'),eat,glad);else if(kind=='dead')seq.push(()=>watch(.5,'软塌塌挂着'),()=>peek('歪头看看，不动了'),eat,glad);seq.push(()=>calm(1.2,'接着溜达'))}
let lastJ=null,bl0=null,blT=0;
function tick(dt){const d=dt/1000*Q.speed;T+=dt*Q.speed;let s,i=0;while(!job&&seq.length&&i++<8){const j=seq.shift()();if(j){job=j;job.t=0}}if(!job){if(!seq.length)play();return tick(dt)}
 const j=job;j.t+=d;if(j.t>=j.dur){s=j.step(j.dur,d);job=null;j.end&&j.end()}else s=j.step(j.t,d);
/*BLEND*/
 if(snap&&snap.sx===s.sx&&!/甩|啵/.test(msg)){const k=1-Math.exp(-d/.03);s.hc=[mix(snap.hc[0],s.hc[0],k),mix(snap.hc[1],s.hc[1],k)]}
 snap=s;wormIn(s);if(WM.mode=='hole')inHole();wormStep(d)}
function fit(){const r=q('sv').getBoundingClientRect(),z=Math.min(Q.zoom,r.width/170);ww=r.width/z;hh=r.height/z;GY=hh-9;q('sv').setAttribute('viewBox',`0 0 ${ww} ${hh}`);q('fl').setAttribute('d',`M0 ${GY}H${ww}V${hh}H0Z`);me.y=GY}
sync();const c1=make(q('a1'));const mark=()=>document.querySelectorAll('[data-m]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m==only));
function render(){draw(c1,snap);q('wo').innerHTML=wormDraw()+bitsDraw();if(q('t1').textContent!==msg)q('t1').textContent=msg}
const go=()=>{run=true;q('play').textContent='暂停'};document.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{only=b.dataset.m;mark();go();play();tick(1)});
q('slow').onclick=()=>{Q.speed=Q.speed<=.35?1:.3;sync()};q('play').onclick=()=>{run=!run;q('play').textContent=run?'暂停':'继续'};
q('cb').onclick=async()=>{try{await navigator.clipboard.writeText('乌鸦拽蚯蚓参数 '+JSON.stringify(Q));q('cb').textContent='已复制'}catch{q('cb').textContent='复制失败'}setTimeout(()=>q('cb').textContent='复制参数',1500)};
fit();mark();play();let w0=innerWidth;new ResizeObserver(()=>{fit();if(innerWidth!==w0){w0=innerWidth;play()}tick(1);render()}).observe(q('sv'));tick(1);if(!run)q('play').textContent='继续';render();
let last=performance.now();function frame(t){requestAnimationFrame(frame);let dt=Math.min(50,Math.max(0,t-last));if(dt<14)return;last=t;if(run){while(dt>0){const d=Math.min(12,dt);tick(d);dt-=d}render()}}requestAnimationFrame(frame);
window.__e={tick,render,Q,fit,run:x=>run=x,play:m=>{only=m||'';mark();play()},get:()=>({snap,msg,W:WM,ww,GY,me})};
