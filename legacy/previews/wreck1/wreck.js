// 枯菜和碎巢的互动。50 单位 = 1 厘米，y 往下是正，地面 y=0
// 枯菜：左键按满 2 秒整棵掰倒；右键按满 2 秒花茎折断，挂一下再掉到地上。碎巢：右键点一下，从点的地方往外化成粉
const Wk=(()=>{const {sin,cos,PI,min,max,abs,hypot,exp,atan,sign}=Math,cl=v=>max(0,min(1,v)),ez=u=>{u=cl(u);return u*u*(3-2*u)},mix=(a,b,u)=>a+(b-a)*u,rnd=(a=0,b=1)=>a+Math.random()*(b-a);
const HOLD=2,SC=3,OX=300,OY=290,OW=600,OH=320,mkc=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
let p=null,cv=mkc(OW*SC,OH*SC),key='',bit=[],gr=[],puff=[],FR=[],NX=0,T=0,msg='';
const opt=()=>({t:1,b:1,px:100,boltH:2.2,open:.9,frill:1.2,cL:9,cR:9,kind:p.kind,seed:p.seed,w:p.w,tilt:Math.round(p.tilt*400)/400,bx:p.brk?0:Math.round(p.bx*200)/200,...(p.brk?{brk:{a:p.hang?p.a:0,dry:1,up:p.hang?1:0,low:1,bx:0}}:{})});
const draw1=(c,o)=>{const g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,c.height);g.setTransform(SC,0,0,SC,OX*SC,OY*SC);Cabbage.drawPlant(g,o);return g};
function plant(kind,x,seed=11){p={kind,x,seed,w:.74,tilt:0,tv:0,bx:0,wob:0,wv:0,st:'up',hold:0,dir:1,brk:0,hang:0,a:0,av:0,top:null,down:0,t:0};bit=[];key='';msg='枯菜：左键长按掰倒，右键长按折花茎'}
const seeds=(x,y,n,v)=>{for(let i=0;i<n;i++)bit.push({k:p.kind=='lettuce'?'f':'s',x:x+rnd(-26,26),y:y+rnd(-22,22),vx:v+rnd(-50,50),vy:p.kind=='lettuce'?rnd(-30,10):-rnd(20,90),r:rnd(0,6),t:0,T:9})},soil=(x,n)=>{for(let i=0;i<n;i++)bit.push({k:'d',x:x+rnd(-14,14),y:-2,vx:rnd(-80,80),vy:-rnd(40,130),r:rnd(.8,2),t:0,T:2.2})},straw=(x,y,n)=>{for(let i=0;i<n;i++)bit.push({k:'w',x:x+rnd(-5,5),y:y+rnd(-4,4),vx:rnd(-50,50),vy:-rnd(10,80),r:rnd(0,6),w:rnd(-6,6),l:rnd(2,5),t:0,T:5})};
// 折断的上半截：单独切出来，当一根硬的东西掉
function cutTop(){let P0=[0,0];const o=opt(),c=mkc(OW*SC,OH*SC);draw1(c,{...o,noLeaf:1,brk:{a:0,dry:1,up:1,low:0,bx:0,pt:(x,y)=>P0=[x/SC-OX,y/SC-OY]}});const g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,(P0[1]+OY+9)*SC,c.width,c.height);const D=g.getImageData(0,0,c.width,c.height).data,pt=[];let mx=0,my=0;for(let y=0;y<c.height;y+=SC*4)for(let x=0;x<c.width;x+=SC*4)if(D[(y*c.width+x)*4+3]>70){const q=[x/SC-OX,y/SC-OY];pt.push(q);mx+=q[0];my+=q[1]}const m=pt.length||1,G0=[mx/m,my/m];
 return{c,P0,G0,L:pt.map(q=>[q[0]-G0[0],q[1]-G0[1]]),x:0,y:0,a:0,vx:0,vy:0,w:0,rest:0}}
const low=(b,a)=>{const c=cos(a),s=sin(a);let m=-1e9;for(const q of b.L){const y=q[0]*s+q[1]*c;if(y>m)m=y}return m};
function snap(){p.brk=1;p.hang=1;p.st='hang';p.t=0;p.a=(p.a0=atan(1.3*abs(p.bx)))*p.dir;p.av=3.2*p.dir;p.bx=0;p.top=cutTop();p.wv+=-p.dir*1.4;const q=p.top.P0;straw(p.x+q[0],q[1],7);seeds(p.x+q[0]+p.dir*42,q[1]-24,8,p.dir*45);msg='“咔”，花茎从中间断了，还连着一丝'}
function let1(){const b=p.top,c=cos(p.a),s=sin(p.a),dx=b.G0[0]-b.P0[0],dy=b.G0[1]-b.P0[1];p.hang=0;p.st=p.down?'down':'up';b.x=p.x+b.P0[0]+dx*c-dy*s;b.y=b.P0[1]+dx*s+dy*c;b.a=p.a;b.w=p.av*.6;b.vx=p.dir*62;b.vy=10;b.on=1;b.sq=0;b.dr=p.dir;straw(p.x+b.P0[0],b.P0[1],4);msg='最后一丝也断了，枯花掉到地上'}
function topple(){p.st='fall';p.t=0;p.tv=.9;soil(p.x-p.dir*12,14);msg='根扯断了，整棵倒下去'}
// 按住：L 掰倒、R 折断；side 往哪边
function press(b,side){if(!p||p.st!='up'&&!(p.st=='down'&&b=='R'&&!p.brk))return false;if(b=='R'&&p.brk)return false;if(p.st=='down')return false;p.btn=b;p.hold=1e-4;p.dir=side||(rnd()<.5?-1:1);return true}
const lift=()=>{if(!p||!p.btn)return;const q=p.hold;p.btn=0;p.hold=0;if(q<.25){p.wv+=2.2*p.dir;if(!p.brk)seeds(p.x,-150,4,0);msg='晃一下，抖下几颗种子'}else msg='松手，弹回去了'};
function step(d){T+=d;const f=p;if(f){f.t+=d;
 if(f.btn){f.hold+=d;const u=cl((f.hold-.2)/(HOLD-.2)),e=u**1.35,cr=u>.55?.012*sin(T*47)*(u-.55):0;if(f.btn=='R'){f.bx=f.dir*(.62*e+cr*2);msg='弯下去了，再按一会儿就断'}else{f.tilt=f.dir*(.36*e+cr);msg='根在松，再按一会儿就倒';if(u>.5&&rnd()<d*7)soil(f.x-f.dir*13,1)}if(f.hold>=HOLD){const b=f.btn;f.btn=0;f.hold=0;b=='R'?snap():topple()}}
 else if(f.st=='up'){f.bx*=exp(-d*9);if(!f.brk||1)f.tilt+=(0-f.tilt)*min(1,d*9)}
 f.wv+=(-f.wob*170-f.wv*5)*d;f.wob+=f.wv*d;
 // 挂着荡两下，再掉
 if(f.st=='hang'){const g=f.dir*2.45;f.av+=((g-f.a)*52-f.av*5.5)*d;f.a+=f.av*d;if(f.t>.95)let1()}
 if(f.st=='fall'){f.tv+=(9.5*sin(abs(f.tilt))+.8)*d;let a=abs(f.tilt)+f.tv*d;if(a>1.35){a=1.35;if(f.tv>1){soil(f.x+f.dir*rnd(40,150),5);if(!f.brk)seeds(f.x+f.dir*170,-24,7,f.dir*40);straw(f.x+f.dir*120,-8,6);puffs(f.x+f.dir*95,-4,10,70,'#A58A5C');f.tv*=-.2}else{f.tv=0;f.st='down';f.down=1;msg='倒了，躺在地上慢慢干掉'}}f.tilt=f.dir*a}
 const b=f.top;if(b&&b.on&&!b.rest){for(let k=0;k<3;k++){const e=d/3;b.vy+=900*e;b.x+=b.vx*e;b.y+=b.vy*e;b.a+=b.w*e;const l=low(b,b.a)*(1-.5*ez(b.sq));if(b.y+l>=-.5){b.sq=min(1,b.sq+e/.75);b.y=-l;if(b.vy>70&&!b.h){b.h=1;seeds(b.x,b.y,5,0);straw(b.x,-4,6);puffs(b.x,-3,6,40,'#A58A5C')}b.vy*=b.vy>60?-.18:0;b.vx*=exp(-e*4);const g=b.dr*1.62-b.a;b.w+=g*46*e;b.w*=exp(-e*8.5);if(abs(b.w)<.05&&abs(g)<.04&&b.sq>=1)b.still=(b.still||0)+e;else b.still=0;if(b.still>.5)b.rest=1}}}}
 for(const q of bit){q.t+=d;if(q.y<-1||q.vy<0){if(q.k=='f'){q.vx+=(18*sin(q.t*1.3+q.r)-q.vx)*d*1.6;q.vy+=(26-q.vy)*d*1.6}else q.vy+=600*d;q.x+=q.vx*d;q.y+=q.vy*d;if(q.w)q.r+=q.w*d;if(q.y>-1){q.y=-1;if(q.vy>90&&q.k!='f')q.vy*=-.3,q.vx*=.5;else{q.vy=0;q.vx=0;q.w=0}}}}bit=bit.filter(q=>q.t<q.T);
 for(const q of puff){q.t+=d;q.vx*=1-3*d;q.vy*=1-3*d;q.x+=q.vx*d;q.y+=q.vy*d}puff=puff.filter(q=>q.t<q.T);nest(d)}
const puffs=(x,y,n,w,c)=>{for(let i=0;i<n;i++)puff.push({x:x+rnd(-w,w)/2,y:y+rnd(-5,2),vx:rnd(-36,36),vy:-rnd(6,34),r:rnd(6,14),t:0,T:rnd(.5,1.1),c})};
// ---- 碎巢 ----
const CR=Bee.R,DN=CR*Math.sqrt(3)*1.1,COL=['#B59A6E','#9A8262','#C9AE80','#7D6748','#DB9A2B'];
const lowN=(L,a)=>{const c=cos(a),s=sin(a);let m=-1e9;for(const q of L)m=max(m,q.x*s+q.y*c);return m+CR};
function heap(x){NX=x;gr=[];FR=[];const pool=Bee.cells(.95,1).filter(c=>c.j>0&&!c.wl);while(pool.length){const g=pool.splice(rnd(0,pool.length)|0,1),want=rnd()<.35?1:2+(rnd(0,5)|0);for(let k=0;k<pool.length&&g.length<want;k++)if(g.some(q=>hypot(q.x-pool[k].x,q.y-pool[k].y)<DN)){g.push(pool.splice(k,1)[0]);k=-1}if(g.length==1&&rnd()<.45)continue;const mx=g.reduce((a,c)=>a+c.x,0)/g.length,my=g.reduce((a,c)=>a+c.y,0)/g.length,L=g.map(c=>({...c,x:c.x-mx,y:c.y-my}));let b=1e9,fa=0;for(let k=0;k<24;k++){const a=k*PI/12,h=lowN(L,a)+lowN(L,a+PI);if(h<b-.2){b=h;fa=a}}fa+=rnd()<.5?PI:0;FR.push({L,x:x+mx*.9+rnd(-34,34),a:fa,y:-lowN(L,fa),svg:Bee.bit(L,1,1),c:0,on:1})}
 FR.sort((a,b)=>a.L.length-b.L.length)}
const hitN=(x,y)=>FR.find(e=>e.on&&!e.c&&hypot(x-e.x,y-e.y)<max(14,CR*(1.4+Math.sqrt(e.L.length))));
// 点一下：挨着的一堆一起碎，离点的地方越近越早
function crush(x,y){const e0=hitN(x,y);if(!e0)return false;const S=[e0],see=new Set(S);while(S.length){const e=S.pop();for(const q of FR)if(q.on&&!see.has(q)&&abs(q.x-e.x)<44){see.add(q);S.push(q)}}for(const e of see)e.c=.001+abs(e.x-e0.x)/300;msg='干巢一点就碎，全成了粉末';return true}
function nest(d){for(const e of FR)if(e.on&&e.c){e.c-=d;if(e.c<=0){e.on=0;const c=cos(e.a),s=sin(e.a);for(const q of e.L){const x=e.x+q.x*c-q.y*s,y=e.y+q.x*s+q.y*c;for(let i=0;i<15;i++){const u=rnd(0,2*PI),r=CR*Math.sqrt(rnd());gr.push({x:x+cos(u)*r,y:min(-.4,y+sin(u)*r),vx:rnd(-20,20)+cos(u)*10,vy:6-95*rnd()**2,g:.4+3.4*rnd()**2,r:rnd(.35,1.05),c:COL[rnd()<.05?4:rnd(0,4)|0],t:-rnd(0,.09),T:rnd(1.5,3)})}}if(rnd()<.6){puffs(e.x,e.y,1,CR*3,'#C4AC82');puff[puff.length-1].o=.17}}else e.sh=rnd(-.5,.5)}
 for(const q of gr){q.t+=d;if(q.t<0)continue;if(!q.s){q.vy+=420*d;q.x+=q.vx*d;q.y+=q.vy*d;if(q.y>=-q.g&&q.vy>0){q.y=-q.g;q.s=1}}}gr=gr.filter(q=>q.t<q.T)}
// ---- 画 ----
function draw(g){if(!p)return;const o=opt(),k=JSON.stringify(o);if(k!==key){key=k;draw1(cv,o)}g.save();g.translate(p.x,0);g.rotate(p.wob*.06);g.drawImage(cv,-OX,-OY,OW,OH);g.restore();
 const b=p.top;if(b&&b.on){
  // 转好以后贴地的一截竖着压扁：细枝被自己的重量压到地上
  const W=300,HU=190,HD=90,k=SC,t=b.t||(b.t=mkc(W*k,(HU+HD)*k)),h=t.getContext('2d');h.setTransform(1,0,0,1,0,0);h.clearRect(0,0,t.width,t.height);h.setTransform(k,0,0,k,W/2*k,(HU+b.y)*k);h.rotate(b.a);h.drawImage(b.c,-OX-b.G0[0],-OY-b.G0[1],OW,OH);
  const lo=max(0,b.y+low(b,b.a)),m=lo*.55+3;if(lo<1)g.drawImage(t,b.x-W/2,-HU,W,HU+HD);else{g.drawImage(t,0,0,W*k,(HU-m)*k,b.x-W/2,-HU,W,HU-m);g.drawImage(t,0,(HU-m)*k,W*k,(m+lo)*k,b.x-W/2,-m,W,m)}}
 for(const q of bit){g.save();g.globalAlpha=cl((q.T-q.t)/1);g.translate(q.x,q.y);if(q.k=='d'){g.fillStyle='#7d5638';g.beginPath();g.arc(0,-q.r*.4,q.r,0,7);g.fill()}else if(q.k=='w'){g.rotate(q.r);g.strokeStyle='#C4A86A';g.lineWidth=.9;g.lineCap='round';g.beginPath();g.moveTo(-q.l/2,0);g.lineTo(q.l/2,0);g.stroke()}else if(q.k=='s'){g.fillStyle='#8a4f2a';g.strokeStyle='#4f2c14';g.lineWidth=.6;g.beginPath();g.arc(0,-1.6,2.2,0,7);g.fill();g.stroke()}else{g.rotate(.2*sin(q.t*2+q.r));g.strokeStyle='rgba(245,248,246,.95)';g.lineWidth=.8;g.beginPath();g.moveTo(0,-2);g.lineTo(0,-7);for(let i=-3;i<=3;i++){g.moveTo(0,-7);g.lineTo(sin(i*.35)*7,-7-cos(i*.35)*6)}g.stroke();g.fillStyle='#a98f63';g.beginPath();g.ellipse(0,-1.5,1.3,3,0,0,7);g.fill()}g.restore()}
 for(const q of gr){g.globalAlpha=.95*cl((q.T-q.t)/.9);g.fillStyle=q.c;g.fillRect(q.x-q.r,q.y-q.r*(q.s?.8:1),q.r*2,q.r*(q.s?1.1:2))}
 for(const q of puff){const u=q.t/q.T,r=q.r*(.7+u);const G=g.createRadialGradient(q.x,q.y,0,q.x,q.y,r);G.addColorStop(0,q.c);G.addColorStop(1,q.c+'00');g.globalAlpha=(q.o||.34)*(1-u);g.fillStyle=G;g.beginPath();g.arc(q.x,q.y,r,0,7);g.fill()}g.globalAlpha=1}
let nk='';const nestSvg=()=>FR.filter(e=>e.on).map(e=>`<g transform="translate(${(e.x+(e.c?e.sh||0:0)).toFixed(1)} ${e.y.toFixed(1)}) rotate(${(e.a*180/PI).toFixed(1)})">${e.svg}</g>`).join('');
const hitP=(x,y)=>{if(!p)return false;const X=(x-p.x+OX)*SC|0,Y=(y+OY)*SC|0;if(X<12||Y<12||X>cv.width-24||Y>cv.height-24)return false;const D=cv.getContext('2d').getImageData(X-16,Y-16,32,32).data;for(let i=3;i<D.length;i+=16)if(D[i]>60)return true;return false};
return{plant,heap,press,lift,step,draw,nestSvg,hitP,hitN,crush,get p(){return p},get msg(){return msg},get n(){return[FR.filter(e=>e.on).length,gr.length,bit.length,puff.length]}}})();
