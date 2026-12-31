// 风干的巢：一碰就碎，不落地，倒飞转身飞走。乌鸦是 t 的函数；碎块先整段算好存下来，拖到哪里都对
const Dry=(()=>{const {PI,sin,cos,min,max,abs,floor,hypot}=Math,cl=v=>max(0,min(1,v)),ez=u=>{u=cl(u);return u*u*(3-2*u)},mix=(a,b,u)=>a+(b-a)*u,F=v=>(+v).toFixed(2),n1=v=>(+v).toFixed(1);
const TC=Eat.TC,KT=Turn.T.kick,END=TC+3.6-KT+1.1,CR=Bee.R,DN=CR*Math.sqrt(3)*1.1;Eat.dry=1;
// 接缝：碰到那一刻的姿势差多少，慢慢补回来
// 往前飞：不刹了，身子放平，从塌下来的碎块前面冲过去
const FW=(()=>{const{tr}=Turn,k=KT,ph=x=>{const a=4,b=2.7,s=.55,e=1.2;return x<s?a*x:x<e?a*s+a*(x-s)+(b-a)*(x-s)**2/2/(e-s):a*s+(a+b)/2*(e-s)+b*(x-e)};return{path:tr([[k,7,1],[k+.13,-3,8],[k+.36,-25,21],[k+.7,-84,25],[k+1.1,-180,10],[k+1.6,-335,-10],[k+2.3,-590,-34]]),BODY:tr([[k,-61],[k+.13,-55],[k+.42,-31],[k+.85,-13],[k+1.3,-6],[k+3,-6]]),AN:tr([[k,40],[k+.15,46],[k+.5,35],[k+1.0,19],[k+3,14]]),TAIL:tr([[k,-16,60],[k+.16,8,68],[k+.5,8,38],[k+1.0,1,19],[k+3,0,16]]),HEAD:tr([[k,35,-104,4],[k+.16,33,-108,-9],[k+.6,45,-104,-3],[k+1.1,50,-98,0],[k+3,50,-98,0]]),phase:t=>ph(t-k),yaw:()=>0,hyaw:()=>0}})();
let mode={dir:'back',co:0};
const d0=(a,b)=>a(TC).map((v,i)=>v-b(KT)[i]),JB={c:d0(Eat.path,Turn.path),th:d0(Eat.BODY,Turn.BODY)[0],an:d0(Eat.AN,Turn.AN)[0],ta:d0(Eat.TAIL,Turn.TAIL),h:d0(Eat.HEAD,Turn.HEAD),ph:Eat.phase(TC)-1},J1={...JB,c:d0(Eat.path,FW.path),th:d0(Eat.BODY,FW.BODY)[0],an:d0(Eat.AN,FW.AN)[0],ta:d0(Eat.TAIL,FW.TAIL),h:d0(Eat.HEAD,FW.HEAD)};
const say=t=>t<1?'从旁边飞过来':t<TC-.02?'身子立起来，两只爪往前伸':t<TC+.32?'爪尖一碰，碎了':mode.dir=='fwd'?(t<TC+.75?'没落稳，顺着往前冲':'放平身子，往前飞走'):t<TC+.72?'没落稳，倒着扑翅膀退开':t<TC+1.3?'转身':'加速飞走，碎块落了一地';
function draw(g,t){if(t<TC){Eat.draw(g,t);return say(t)}const fw=mode.dir=='fwd',J0=fw?J1:JB,x=t-TC,q=1-ez(x/.26),dip=sin(PI*cl(x/.62))**1.2;
 const J={c:[J0.c[0]*q-(fw?0:8*sin(PI*cl(x/.3))),J0.c[1]*q+(fw?0:9*dip)],th:J0.th*q-5*sin(PI*cl(x/.4)),an:J0.an*q,ta:[J0.ta[0]*q,J0.ta[1]*q+14*dip],h:[J0.h[0]*q-3*dip,J0.h[1]*q-3*dip,J0.h[2]*q-9*dip],ph:J0.ph*(1-ez(x/.7)),k:.42*ez(x/.07)*ez((.55-x)/.25),bw:-3*dip,g:r=>.75*sin(PI*cl((r+.01)/.16)),...(fw?{M:FW,tk:KT+.5}:{})};
 Turn.draw(g,KT+x,null,J);return say(t)}
// ---------- 碎块 ----------
let key='',els=null,sd=5;const rnd=(a=0,b=1)=>{sd=(sd*16807)%2147483647;return a+(b-a)*sd/2147483647};
let CELL=Bee.cells(.95,1);const HZ=60;let P=[],C=[],E=[],CH=[],Q0=[0,0];
const low=(L,a)=>{const c=cos(a),s=sin(a);let m=-1e9;for(const q of L)m=max(m,q.x*s+q.y*c);return m+CR};
const flat=L=>{let b=1e9,r=0;for(let k=0;k<24;k++){const a=k*PI/12;let hi=1e9;for(const q of L)hi=min(hi,q.x*sin(a)+q.y*cos(a));const h=low(L,a)-hi;if(h<b-.2){b=h;r=a}}return r};
const mkp=(cs,t0)=>{const x=cs.reduce((a,c)=>a+c.x,0)/cs.length,y=cs.reduce((a,c)=>a+c.y,0)/cs.length;return{cs,L:cs.map(c=>({...c,x:c.x-x,y:c.y-y})),x,y,t0}};
function build(H,q1,q2){sd=5;CELL=Bee.cells(.95,1,mode.co);els=null;const fwd=mode.dir=='fwd';P=[];C=[];E=[];CH=[];const near=(x,y)=>min(hypot(x-q1[0],y-q1[1]),hypot(x-q2[0],y-q2[1]));
 // 分块：离爪子越近越碎
 const body=CELL.filter(c=>c.j>0&&!c.wl),S=[];for(let i=0;i<900&&S.length<21;i++){const c=body[floor(rnd(0,body.length))],d=near(c.x,c.y),m=mix(8,21,cl(d/70));if(S.every(s=>hypot(s.x-c.x,s.y-c.y)>m))S.push(c)}
 const G=S.map(()=>[]);for(const c of body){let b=0,m=1e9;S.forEach((s,i)=>{const d=hypot(c.x-s.x,(c.y-s.y)*1.1)+3.2*sin(c.x*.55+i*2)*cos(c.y*.6+i);if(d<m){m=d;b=i}});c.pi=b;G[b].push(c)}
 // 每块再按连着的拆开
 for(const g of G){const left=new Set(g);while(left.size){const q=[left.values().next().value],o=[];left.delete(q[0]);while(q.length){const a=q.pop();o.push(a);for(const b of left)if(hypot(a.x-b.x,a.y-b.y)<DN){left.delete(b);q.push(b)}}const p=mkp(o);p.d=near(p.x,p.y);p.t0=.05+p.d/330+rnd(0,.05);o.forEach(c=>c.pp=p);P.push(p)}}
 // 裂缝：两块之间的边，从爪子那边往外窜
 for(let i=0;i<CELL.length;i++)for(let k=i+1;k<CELL.length;k++){const a=CELL[i],b=CELL[k];if(abs(a.y-b.y)>CR*1.7||hypot(a.x-b.x,a.y-b.y)>DN||a.pp===b.pp)continue;const dx=b.x-a.x,dy=b.y-a.y,l=hypot(dx,dy),h=CR*.56,x=(a.x+b.x)/2,y=(a.y+b.y)/2;E.push({a,b,t:near(x,y)/620,d:`M${n1(x-dy/l*h)} ${n1(y+dx/l*h)}L${n1(x+dy/l*h)} ${n1(y-dx/l*h)}`})}
 // 掉：整块转着下来，到地上摔成小块
 const run=(o,vx,vy,w,t0,brk)=>{o.t0=t0;o.K=[];let x=o.x,y=o.y,a=0,t=t0;const fa=brk?0:flat(o.L);let rest=0;for(let i=0;i<HZ*6;i++){o.K.push([x,y,a]);if(rest)break;for(let k=0;k<4;k++){const d=1/HZ/4;vy+=1250*d;x+=vx*d;y+=vy*d;a+=w*d;t+=d;if(mode.co&&x<Bee.WX+6){x=Bee.WX+6;vx=abs(vx)*.4}const lo=y+low(o.L,a);if(lo>=H){y-=lo-H;if(brk){o.K.push([x,y,a]);o.end=t;return{x,y,a,vx,vy}}if(vy>80){vy*=-.26;vx*=.6;w*=.45}else{vy=0;vx*=.965;w=0;let q=(fa-a)%PI;if(q>PI/2)q-=PI;if(q<-PI/2)q+=PI;a+=max(-9*d,min(9*d,q));if(abs(q)<.02&&abs(vx)<3)rest=1}}}}o.end=1e9;return null};
 for(const p of P){const side=(p.x-q1[0])/60,k=1-cl(p.d/80),r=run(p,side*22+rnd(-14,14)-26*k-(fwd?rnd(20,95)*(1-cl(abs(p.y-52)/60)):0),-rnd(0,30)*k,rnd(-2.4,2.4)*(1.2+k),p.t0,1);if(!r)continue;const pool=p.L.slice(),c=cos(r.a),s=sin(r.a);
  while(pool.length){const q=pool.splice(floor(rnd(0,pool.length)),1),want=rnd()<.4?1:2+floor(rnd(0,4));for(let i=0;i<pool.length&&q.length<want;i++)if(q.some(z=>hypot(z.x-pool[i].x,z.y-pool[i].y)<DN)){q.push(pool.splice(i,1)[0]);i=-1}const f=mkp(q),wx=f.x*c-f.y*s,wy=f.x*s+f.y*c;f.x=r.x+wx;f.y=min(r.y+wy,H-low(f.L,0));f.a0=r.a;run(f,wx*rnd(1,3.2)+r.vx*.3+rnd(-34,34),-rnd(20,110),rnd(-5,5),p.end,0);C.push(f)}}
 // 飞溅的碎末
 for(const[q,N]of[[q1,16],[q2,16]])for(let i=0;i<N;i++)CH.push({x:q[0]+rnd(-4,4),y:q[1]+rnd(-5,5),vx:rnd(-95,75),vy:-rnd(-10,120),r:rnd(.6,1.7),t:rnd(0,.07),c:['#9A8262','#7E694E','#DB9A2B'][floor(rnd(0,2.4))]});
 for(const p of P)for(let i=0;i<4;i++)CH.push({x:p.x+rnd(-8,8),y:p.y+rnd(-6,6),vx:rnd(-30,30),vy:-rnd(0,30),r:rnd(.5,1.3),t:p.t0,c:rnd()<.8?'#9A8262':'#DB9A2B'})}
const set=m=>{mode={...mode,...m}};
function nest(g,t,H){const x=t-TC;if(!els||els.g!==g||els.H!==H){g.innerHTML='<g class="r"></g><g class="p"></g><g class="q"></g>';els={g,H,r:g.children[0],p:g.children[1],q:g.children[2]};key='';const add=(o,s)=>{const e=document.createElementNS('http://www.w3.org/2000/svg','g');e.innerHTML=Bee.bit(o.L,1,1);s.append(e);o.el=e;o.on=0;e.style.display='none'};for(const p of P)add(p,els.p);for(const c of C)add(c,els.p)}
 const on=P.filter(p=>x<p.t0).length,cr=x<0?0:E.filter(e=>e.t<x).length,fd=ez((x-2.0)/1.1),k=on+'.'+cr+'.'+Math.round(fd*12);if(k!==key){key=k;const L=CELL.filter(c=>!c.pp||x<c.pp.t0),live=c=>!c.pp||x<c.pp.t0;els.r.innerHTML=fd>=1?'':Bee.comb(L,1,1,x<0?'':E.filter(e=>e.t<x&&live(e.a)&&live(e.b)).map(e=>e.d).join(''));els.r.setAttribute('opacity',1-fd)}
 for(const o of[...P,...C]){const v=x>=o.t0&&x<o.end;if(v!==!!o.on){o.on=v;o.el.style.display=v?'':'none'}if(v){const f=min(o.K.length-1,(x-o.t0)*HZ),i=min(o.K.length-2,floor(f)),u=o.K.length<2?0:f-i,A=o.K[max(0,i)],B=o.K[min(o.K.length-1,i+1)];o.el.setAttribute('transform',`translate(${F(mix(A[0],B[0],u))} ${F(mix(A[1],B[1],u))}) rotate(${n1((mix(A[2],B[2],u)+(o.a0||0))*180/PI)})`)}}
 let d='';if(x>0)for(const c of CH){const y=x-c.t;if(y<0||y>1.3)continue;const py=c.y+c.vy*y+520*y*y;if(py<H)d+=`<circle cx="${n1(c.x+c.vx*y*(1-.25*y))}" cy="${n1(py)}" r="${n1(c.r)}" fill="${c.c}"/>`}els.q.innerHTML=d}
return{draw,nest,build,set,get END(){return mode.dir=='fwd'?TC+2.7:END},TC,get mode(){return mode}}})();
