// ================== 蜂巢过冬（5.0 冬） ==================
// 蜂胶壳是一小片一小片糊上去的：从巢顶往下，后糊的压着先糊的。单位 50 = 1 厘米；坐标以巢顶中点为原点
const Hw=(()=>{const{sin,cos,PI,abs,min,max,floor,hypot,round,exp}=Math,cl=(v,a=0,b=1)=>min(b,max(a,v)),ez=u=>{u=cl(u);return u*u*(3-2*u)},mix=(a,b,u)=>a+(b-a)*u,rnd=(a=0,b=1)=>a+Math.random()*(b-a),hs=(i,j=0)=>{const v=sin(i*41.31+j*17.77+1.7)*43758.5453;return v-floor(v)},f2=v=>v.toFixed(2);
const D={puff:1,tone:1,rough:1,bees:5},K={...D};let N=null,B=[],bits=[],T=0,said='',day=0;
// Bee 的图都是简单的 <path>，直接描到画布上
const paint=(g,s)=>{for(const m of s.matchAll(/<path ([^>]*)\/>/g)){const a={};for(const q of m[1].matchAll(/([\w-]+)="([^"]*)"/g))a[q[1]]=q[2];const p=new Path2D(a.d);g.globalAlpha=+(a.opacity??1);if(a.fill&&a.fill!='none'){g.fillStyle=a.fill;g.fill(p)}else if(!a.fill)0;if(a.stroke){g.strokeStyle=a.stroke;g.lineWidth=+(a['stroke-width']||1);g.lineCap=a['stroke-linecap']||'butt';g.lineJoin=a['stroke-linejoin']||'miter';g.stroke(p)}}g.globalAlpha=1};
const mixc=(a,b,t)=>{const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),A=p(a),Z=p(b);return`rgb(${A.map((v,i)=>round(mix(v,Z[i],cl(t))))})`};
// 一片片的位置：跟着巢的宽窄排，从上往下
function plan(){const C=N.cells,ym=max(...C.map(c=>c.y)),L=[];let r=0;for(let y=1.5;y<=ym+4;y+=4.7,r++){const Q=C.filter(c=>abs(c.y-y)<5);if(!Q.length)continue;let a=min(...Q.map(c=>c.x))-2.6,b=max(...Q.map(c=>c.x))+2.6;if(r==0){a-=4;b+=4}const n=max(1,round((b-a)/5.6));for(let i=0;i<=n;i++){const h=hs(r*31+i,N.sd);L.push({x:mix(a,b,i/n)*(1+.11*K.puff*sin(PI*cl(y/(ym+6))))+(h-.5)*2.2,y:y+(hs(i,r+N.sd)-.5)*2.4,h,r:6.1+1.6*hs(i+50,r),s:hs(i*7,r*3),k:0,o:0})}}
 for(const p of L)p.o=p.y+rnd(-4.5,4.5)+3.2*sin(p.x*.13+N.sd);L.sort((a,b)=>a.o-b.o);N.ym=ym;return L}
const poly=(g,p,k,grow=0)=>{const n=13,R=(p.r*(.82+.18*K.puff)+grow)*k;g.beginPath();const P=[];for(let i=0;i<n;i++){const a=i/n*2*PI,r=R*(1+K.rough*.3*(hs(i*3+p.s*91,p.h*47)-.5));P.push([p.x+cos(a)*r*1.12,p.y+sin(a)*r*.92])}g.moveTo((P[0][0]+P[n-1][0])/2,(P[0][1]+P[n-1][1])/2);for(let i=0;i<n;i++){const q=P[(i+1)%n];g.quadraticCurveTo(P[i][0],P[i][1],(P[i][0]+q[0])/2,(P[i][1]+q[1])/2)}g.closePath()};
const on=p=>p.k>.01,cover=c=>N.L.some(p=>p.k>.5&&hypot(p.x-c.x,p.y-c.y)<6.6);
let sh=null;
function render(g){if(!N)return;const C=N.cells,ds=N.frz;const O=[],I=[];for(const c of C)(ds>0&&(c.dz??!cover(c))?O:I).push(c);
 if(N.co){const q=Bee.cells(N.size,N.dh,1);g.save();g.scale(N.co,1);paint(g,Bee.comb(q,N.dh,0));g.restore()}else paint(g,Bee.nest(N.size,N.emp?.45:N.dh||0));if(N.emp||N.emp1)paint(g,Bee.draw(C,.5,.35*(N.emp||0)));if(O.length&&ds>0){paint(g,Bee.draw(O,.35,ds*.85));g.fillStyle=`rgba(158,176,200,${.3*ds})`;for(const c of O){g.beginPath();for(let i=0;i<6;i++){const a=PI/6+i*PI/3;g.lineTo(c.x+cos(a)*2.9,c.y+sin(a)*2.9)}g.fill()}}
 const P=N.L.filter(on);if(!P.length)return;
 // 壳单独画一张，再整张打上圆鼓鼓的明暗
 const b=N.box,q=3;sh=sh||document.createElement('canvas');sh.width=Math.ceil(b.w*q);sh.height=Math.ceil(b.h*q);const s=sh.getContext('2d');s.setTransform(q,0,0,q,-b.x*q,-b.y*q);
 for(const p of P){poly(s,p,ez(p.k),.9);s.fillStyle='#35180C';s.fill()}
 for(const p of P){const k=ez(p.k);poly(s,p,k,-.1);s.fillStyle=mixc(mixc('#6A2F17','#A3552D',p.h),'#C07A45',(K.tone-1)*.8);s.fill();s.strokeStyle='rgba(48,20,9,.6)';s.lineWidth=.55;s.stroke();
  s.beginPath();s.arc(p.x-p.r*.06,p.y+p.r*.1,p.r*.72*k,PI*1.1,PI*1.62);s.strokeStyle=`rgba(236,170,118,${.12+.6*hs(p.s*40,p.h*30)**1.5})`;s.lineWidth=.8;s.lineCap='round';s.stroke();
  for(let i=0;i<3;i++){const a=hs(i,p.s*99)*6.3,r=p.r*.62*hs(i+4,p.h*99)*k;s.beginPath();s.arc(p.x+cos(a)*r,p.y+sin(a)*r,.4+.45*hs(i+8,p.s*50),0,7);s.fillStyle=i%2?'rgba(214,150,96,.75)':'rgba(56,24,12,.6)';s.fill()}}
 s.globalCompositeOperation='source-atop';const X0=min(...P.map(p=>p.x)),X1=max(...P.map(p=>p.x)),Y1=max(...P.map(p=>p.y))+7,g1=s.createLinearGradient(X0-6,0,X1+6,0);g1.addColorStop(0,'rgba(40,14,4,.34)');g1.addColorStop(.3,'rgba(255,206,158,.26)');g1.addColorStop(.55,'rgba(120,60,30,0)');g1.addColorStop(1,'rgba(30,8,0,.55)');s.fillStyle=g1;s.fillRect(b.x,b.y,b.w,b.h);const g2=s.createLinearGradient(0,0,0,Y1);g2.addColorStop(0,'rgba(0,0,0,.22)');g2.addColorStop(.16,'rgba(0,0,0,0)');g2.addColorStop(.7,'rgba(0,0,0,0)');g2.addColorStop(1,'rgba(24,6,0,.42)');s.fillStyle=g2;s.fillRect(b.x,b.y,b.w,b.h);s.globalCompositeOperation='source-over';
 if(N.hole>.02&&N.hx!=null){const k=ez(N.hole);s.save();s.translate(N.hx,N.hy);s.rotate(.12);s.beginPath();s.ellipse(0,0,5.4*k,4.1*k,0,0,7);s.fillStyle='#572411';s.fill();s.strokeStyle='rgba(40,14,6,.8)';s.lineWidth=.6;s.stroke();s.beginPath();s.ellipse(0,.3,4*k,2.8*k,0,0,7);s.fillStyle='#150703';s.fill();s.beginPath();s.ellipse(0,.6,4.5*k,3.3*k,0,.5,2.5);s.strokeStyle='rgba(232,160,108,.75)';s.lineWidth=.8;s.stroke();s.restore()}
 g.drawImage(sh,b.x,b.y,b.w,b.h)}
const hole=()=>{const P=N.L.filter(p=>p.k>.5);if(!P.length)return;const done=P.length>=N.L.length-2,y=max(...P.map(p=>p.y)),Q=P.filter(p=>p.y>y-13);let b=null,q=1e9;for(const p of Q){const m=abs(p.x-3)+abs(p.y-(y-7))*1.2;if(m<q){q=m;b=p}}N.hx=b.x;N.hy=done?y-5:min(b.y,y-6)};
// ---------- 摆一个巢 ----------
function init(x,o={}){B=[];bits=[];N={x,co:o.co||0,dh:o.dh||0,size:o.size??.8,sd:floor(rnd(0,900)),st:'live',frz:0,hole:0,emp:0,L:[],t:0,ex:rnd(.7,1.35),dirty:1,q:0,fly:0};N.cells=Bee.cells(N.size,0,N.co?1:0);if(N.co<0)for(const c of N.cells)c.x=-c.x;const w=max(...N.cells.map(c=>abs(c.x)))+20,h=max(...N.cells.map(c=>c.y))+20;N.box={x:-w,y:-3,w:2*w,h:h+3};N.L=plan();N.t1=Fr.add({x,y:0,hive:1,box:N.box,q:4,k:.35,mx:15,o:'',render});for(let i=0;i<4;i++)crawl();return N}
const redo=()=>{Fr.bake(N.t1);N.dirty=0;N.rt=T;N.t1.o=data()},data=()=>JSON.stringify({x:N.x,co:N.co,dh:N.dh,size:N.size,sd:N.sd,frz:N.frz,hole:N.hole,hx:N.hx,hy:N.hy,emp:N.emp,emp1:N.emp1,box:N.box,L:N.L.map(p=>[p.x,p.y,p.r,p.h,p.s,Math.round(p.k*10)/10]),dz:N.cells.map(c=>c.dz?1:0),dd:N.cells.some(c=>c.dz!=null)?1:0},(k,v)=>typeof v=='number'?Math.round(v*1e4)/1e4:v);
// 画的那边：拿这份数据还原一个巢，只用来画
const put=o=>{N={...o,L:o.L.map(v=>({x:v[0],y:v[1],r:v[2],h:v[3],s:v[4],k:v[5]}))};N.cells=Bee.cells(N.size,0,N.co?1:0);if(N.co<0)for(const c of N.cells)c.x=-c.x;if(o.dd)N.cells.forEach((c,i)=>c.dz=o.dz[i]);return render},packB=()=>bits.length?JSON.stringify(bits.map(p=>({x:p.x,y:p.y,r:p.r,a:p.a,h:p.h,s:p.s,t:p.T-p.t>2?0:p.t,T:p.T-p.t>2?9:p.T})),(k,v)=>typeof v=='number'?Math.round(v*100)/100:v):'',putB=s=>{bits=s?JSON.parse(s):[]};
// ---------- 蜜蜂：一只一个生成器 ----------
const spot=()=>{const c=N.cells[Math.random()*N.cells.length|0];return[c.x*.8,c.y*.85+2]};
function*walk(b,to,v=20){b.pose='back';for(;;){const d=yield,q=to();if(!q)return false;const x=q[0]-b.x,y=q[1]-b.y,l=hypot(x,y);if(l<1.2)return true;const a=Math.atan2(y,x)+.35*sin(b.T*3+b.s);let e=(a-b.a+PI*9)%(2*PI)-PI;const m=Math.sqrt(max(1,pace1));b.a+=e*min(1,d*9*m);const s=min(l,v*m*d*max(.12,cos(e))*min(1,.35+l/14));b.x+=cos(b.a)*s;b.y+=sin(b.a)*s;b.wig=1}}
function*wait(b,t){while(t>0){t-=yield;b.wig=0}}
let pace1=1;const bee=(f,o={})=>{const s=spot(),b={x:s[0],y:s[1],a:rnd(0,6),T:rnd(0,9),s:rnd(0,9),al:0,ta:1,pose:'back',vx:0,vy:0,f:1,load:0,...o};b.g=f(b);b.g.next();B.push(b);return b},gone=function*(b){b.ta=0;while(b.al>0)yield;b.end=1};
const crawl=()=>bee(function*(b){while(N.st=='live'){yield*walk(b,()=>N.st=='live'?b.to||(b.to=spot()):null);b.to=null;yield*wait(b,rnd(.5,3))}yield*(N.st=='work'?work(b):gone(b))});
// 糊壳：叼一团蜂胶爬过去，抹几下，那一片就上去了
function*work(b){while(N.st=='work'){const n=N.L.filter(p=>p.k>0||p.by).length,want=N.L.length*N.prog;const p=n<want&&N.L.find(p=>!p.k&&!p.by);if(!p){if(b.x*b.x+(b.y-N.ym*.6)**2>900&&rnd()<.3)yield*walk(b,()=>N.st=='work'?b.to||(b.to=low()):null,14);b.to=null;yield*wait(b,rnd(.15,.5));continue}p.by=b;b.load=1;const ok=yield*walk(b,()=>N.st=='work'?[p.x,p.y+2]:null,34);if(!ok){p.by=null;break}let t=max(.35,1.5/Math.sqrt(pace1)),t0=t;while(t>0){const d=yield;t-=d;b.wig=1.6;p.k=min(.9,.9*(1-t/t0))+.02;N.dirty=1}p.k=1;p.by=null;b.load=0;N.dirty=1}
 b.load=0;yield*walk(b,()=>N&&N.hx!=null?[N.hx,N.hy]:[0,8],40);yield*gone(b)}
const low=()=>{const p=N.L.find(p=>!p.k)||N.L[N.L.length-1];return[p.x*.8+rnd(-6,6),min(N.ym,p.y+rnd(2,12))]};
// 出门：从小口钻出来，兜一圈，回去
function*go(b,to,v,stop){b.pose='fly';for(;;){const d=yield,q=to(),x=q[0]-b.x,y=q[1]-b.y,l=hypot(x,y);if(l<stop)return;const s=min(v,l*3.4+16),w=min(1,l/40)*30,k=1-exp(-d*5);b.vx+=(x/l*s+w*sin(b.T*3.1+b.s)-b.vx)*k;b.vy+=(y/l*s+w*sin(b.T*3.9+b.s*1.7)-b.vy)*k;b.x+=b.vx*d;b.y+=b.vy*d;if(abs(b.vx)>8)b.f=b.vx>0?1:-1}}
function*loop(b,cx,cy,rx,ry,t,v=2.6){b.pose='fly';let a=Math.atan2((b.y-cy)/ry,(b.x-cx)/rx);const dr=b.s>4.5?1:-1;while(t>0){const d=yield;t-=d;a+=d*v*dr;const w=1+.16*sin(b.T*2.3+b.s),x=cx+cos(a)*rx*w,y=cy+sin(a)*ry*w,k=1-exp(-d*6);b.vx+=((x-b.x)*6-b.vx)*k;b.vy+=((y-b.y)*6-b.vy)*k;b.x+=b.vx*d;b.y+=b.vy*d;if(abs(b.vx)>10)b.f=b.vx>0?1:-1}}
const mouth=()=>N.hx!=null?[N.hx,N.hy]:[0,N.ym*.7];
const trip=(i=0,stay=1,sp=null)=>bee(function*(b){const m=mouth();b.x=m[0];b.y=m[1];b.a=PI/2;b.ta=0;yield*wait(b,i*.9);b.ta=1;yield*walk(b,()=>[m[0]+(i%2?5:-5),m[1]+5],9);yield*wait(b,.7);yield*loop(b,0,N.ym+20,46+i*9,24,2.4);if(sp){yield*go(b,()=>[sp()[0]-N.x+(i?22:-22),sp()[1]],130,14);yield*loop(b,sp()[0]-N.x,sp()[1],44,15,rnd(3,4.5),3)}yield*go(b,()=>mouth(),110,4);b.vx=b.vy=0;yield*walk(b,mouth,12);yield*gone(b);N.fly--},{al:0});
const away=i=>bee(function*(b){yield*wait(b,i*.35);yield*loop(b,0,N.ym+16,40+i*8,24+i*3,4-i*.25,3.2);yield*go(b,()=>[(N.x>Snow.W/2?-1:1)*(Snow.W)+i*12,60+(i%3)*20],170,20);b.end=1});
// ---------- 换阶段 ----------
function say(t){said=t}
// 结霜那十分钟：过一半大就糊壳，不到一半就搬走
function start(){if(!N||N.st!='live')return;if(N.size<.5){leave();return}N.st='work';N.t=0;N.prog=0;say('蜜蜂从巢顶往下糊蜂胶壳');while(B.filter(b=>!b.end).length<K.bees)bee(work)}
function leave(){N.st='gone';say('巢不到一半大，蜜蜂搬走了');for(let i=0;i<7;i++)away(i);N.t=0}
// 第一场雪：停工
function stop(){if(!N||N.st!='work')return;N.st='shut';for(const p of N.L){p.by=null;if(p.k<1)p.k=p.k>.4?1:0}hole();const k=N.L.filter(on).length/N.L.length;say(k>.97?'封好了，底下留一个小口':`雪来了就停工，糊了 ${round(k*100)}%，没糊到的冻死`);N.dirty=1;N.hang=1}
const rate=()=>N?N.L.filter(p=>p.k>.5).length/N.L.length:0;
function set(k){if(k>.97)k=1;B=[];N.st='shut';const n=N.L.length*k;N.L.forEach((p,i)=>p.k=i<n?1:0);hole();N.hole=1;N.frz=k<1?1:0;N.dirty=1;N.hang=1;say(k<1?'只糊了一半：蜂退到壳里，外面那半冻死了':'封好了，底下留一个小口')}
// 开春：从小口开始，里面啃出来，碎片往下掉
function gnaw(){if(!N||N.st!='shut'||!N.L.some(on))return;N.st='gnaw';N.t=0;for(const c of N.cells)c.dz=N.frz>.5&&!cover(c);const m=mouth();for(const p of N.L)p.d=hypot(p.x-m[0],(p.y-m[1])*1.1)+rnd(0,16);N.gl=N.L.filter(on).sort((a,b)=>a.d-b.d);N.gn=N.gl.length;N.fl=0;say('蜜蜂从里面啃开壳')}
function drop(p){const n=rnd()<.62?1:0;for(let i=0;i<n;i++)bits.push({x:N.x+p.x+rnd(-3,3),y:p.y+rnd(-2,2),r:p.r*mix(.2,.62,rnd()**1.6),a:rnd(0,6),w:rnd(-8,8),vx:rnd(-22,22),vy:rnd(-10,20),h:p.h,s:rnd(0,99),t:0,st:0,T:rnd(9,16)})}
function poke(){if(!N)return 0;N.t1.wob=1;for(let i=0;i<14;i++){const e=N.t1.sc.E[Math.random()*N.t1.sc.E.length|0];e&&N.t1.fr>.2&&Fr.spark(N.x+e[0],e[1],rnd(-12,12),rnd(0,16))}say('壳颤一下，里面没有动静');return 1}
// ---------- 一步 ----------
function step(d,pace=1){T+=d;pace1=pace;if(!N)return;N.t+=d*pace;
 if(N.st=='work'){N.prog=cl(N.t/(600*N.ex));if(N.prog>=1&&!N.L.some(p=>p.k<1)){stop()}}
 if(N.st=='shut'||N.st=='gnaw'){if(N.hole<1){N.hole=min(1,N.hole+d*.8);N.dirty=1}const z=N.L.some(p=>!on(p))?1:0;if(N.frz<z&&N.st=='shut'){N.frz=min(1,N.frz+d*pace/50);if(round(N.frz*14)!=N.fq){N.fq=round(N.frz*14);N.dirty=1}}}
 if(N.st=='gone'&&N.t>40&&N.emp<1){N.emp=min(1,N.emp+d*pace/60);if(round(N.emp*10)!=N.fq){N.fq=round(N.emp*10);N.dirty=1}if(N.emp>=1)N.hang=1}
 if(N.st=='gnaw'){const u=cl(N.t/240),want=N.gn-floor(N.gn*u);while(N.gl.length>want){const p=N.gl.shift();p.k=0;drop(p);N.dirty=1;for(const i of N.t1.ic)if(i.g>.04&&hypot(i.x-p.x,i.y-p.y)<10&&!N.L.some(q=>on(q)&&hypot(i.x-q.x,i.y-q.y)<9)&&!N.cells.some(c=>c.dz&&hypot(i.x-c.x,i.y-c.y)<5))Fr.fall1(N.t1,i),i.rest=1e9}if(u>.35&&N.fl<4&&rnd()<d*.9){N.fl++;N.fly++;trip(0)}if(u>=1){N.st='open';say('壳啃开了，蜜蜂出来了');N.hx=null;for(let i=0;i<3;i++)live2()}}
 const w=N.st=='shut'||N.st=='gone'&&N.emp>=1?1:.35;N.t1.k+=(w-N.t1.k)*min(1,d*pace*.02);
 if(N.dirty&&T-(N.rt??-9)>.16)redo();if(N.hang){N.hang=0;Fr.hang(N.t1)}
 for(const b of B){b.T+=d;b.al+=cl(b.ta-b.al,-d*2.4,d*2.4);if(b.g.next(d).done)b.end=1}B=B.filter(b=>!b.end);
 for(const p of bits){p.t+=d;if(p.st)continue;p.vy+=620*d;p.x+=p.vx*d;p.y+=p.vy*d;p.a+=p.w*d;const g=Snow.H-Snow.hAt(cl(p.x,1,Snow.W-1))-p.r*.4;if(p.y>=g){p.y=g;if(p.vy>90){p.vy*=-.22;p.vx*=.6;p.w*=.4}else p.st=1}}bits=bits.filter(p=>p.t<p.T)}
const live2=()=>bee(function*(b){while(N.st=='open'){yield*walk(b,()=>b.to||(b.to=spot()));b.to=null;yield*wait(b,rnd(.5,3))}yield*gone(b)});
const front=g=>{for(const p of bits){g.save();g.globalAlpha=min(1,(p.T-p.t)*.6);g.translate(p.x,p.y);g.rotate(p.a);poly(g,{x:0,y:0,r:p.r,h:p.h,s:p.s},1);g.fillStyle=mixc('#4E2110','#82401F',p.h);g.fill();g.strokeStyle='#35180C';g.lineWidth=.7;g.stroke();g.restore()}};
const svg=()=>!N?'':B.filter(b=>b.al>.02).map(b=>{const fl=b.pose=='fly',x=N.x+b.x,y=b.y+(fl?0:0);return`<g transform="translate(${f2(x)} ${f2(y)}) ${fl?`scale(${b.f<0?-.56:.56} .56)`:`rotate(${(b.a*180/PI+(b.wig>1?7*sin(b.T*40):b.wig?3*sin(b.T*22):0)).toFixed(1)}) scale(.56)`}" opacity="${b.al.toFixed(2)}"><use href="#bee_${fl?'f'+(floor(b.T*24)%2):'back'}"/>${b.load?'<circle cx="-3" cy="6.4" r="2.5" fill="#8A4524" stroke="#3E1C0E" stroke-width=".6"/><circle cx="-3" cy="-6.4" r="2.5" fill="#8A4524" stroke="#3E1C0E" stroke-width=".6"/>':''}</g>`}).join('');
return{put,packB,putB,leave,D,K,init,start,stop,set,gnaw,poke,trip(sp){if(N&&N.st=='shut'&&N.L.some(on)&&N.fly<=0){const n=1+(rnd()<.6?1:0);N.fly=n;for(let i=0;i<n;i++)trip(i,1,sp);say('附近冒温泉，飞出来看一圈就回去');return 1}return 0},step,front,svg,rate,get n(){return N},get said(){return said},get bees(){return B},redo(){if(N)N.dirty=1},clear(){N=null;B=[];bits=[]}}})();
