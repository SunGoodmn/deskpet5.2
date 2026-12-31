// ================== 过冬的零碎（5.0 冬） ==================
// 雪底下的种子、屎、冬苗、蜗牛壳的裂和碎、脚印、扬起来的雪粉。单位 50 = 1 厘米，地面在 y = H
const Win=(()=>{const{sin,cos,PI,abs,min,max,exp,floor,sqrt,hypot,atan2,round}=Math,cl=(v,a=0,b=1)=>min(b,max(a,v)),ez=u=>{u=cl(u);return u*u*(3-2*u)},mix=(a,b,u)=>a+(b-a)*u,rnd=(a=0,b=1)=>a+Math.random()*(b-a),C=SnowCore,G=3,TB=Float32Array.from({length:4096},(_,i)=>{const v=sin(i*57.3+1.9)*43758.5453;return v-floor(v)});
// crack 裂、smash 碎：点一下的几率；peck：乌鸦啄一下碎的几率；grow 每泡屎发芽；wide 厘米、high 毫米：冬苗；deep 毫米：多厚算厚雪
const D={crack:22,smash:8,peck:5,grow:20,wide:1,high:5,deep:3,bury:600,wait:240},K={...D};
let seeds=[],poops=[],holes=[],spr=null,shards=[],mist=[],T=0,said='';
const F=()=>Snow.f,H=()=>Snow.H,col=x=>max(0,min(F().columns-1,floor(x/G))),dirty=()=>{F().version++;F().awake=true},own=x=>Snow.hAt(cl(x,1,Snow.W-1));
const avg=(x,hw)=>{const f=F();let s=0,n=0;for(let i=col(x-hw);i<=col(x+hw);i++){s+=f.depth[i]-f.packed[i]*f.give;n++}return s/n};
const cut=(i,v)=>{const f=F();f.depth[i]=max(0,v);f.packed[i]=min(f.packed[i],f.depth[i]);f.firm[i]=min(f.firm[i],f.depth[i]);f.bonded[i]=min(f.bonded[i],f.depth[i])};
const take=(x,hw,k)=>{const f=F();let a=0;for(let i=col(x-hw);i<=col(x+hw);i++){const w=max(0,1-((i+.5)*G-x)**2/(hw+1)**2),v=f.depth[i]*min(1,k*w);cut(i,f.depth[i]-v);a+=v*G}dirty();return a};
const press=(x,hw,d)=>{const f=F();for(let i=col(x-hw);i<=col(x+hw);i++){const w=max(0,1-((i+.5)*G-x)**2/hw**2),p=min(f.depth[i]-f.packed[i],d*w/f.give);if(p>0){f.packed[i]+=p;f.firm[i]=max(f.firm[i],f.packed[i])}}dirty()};
const grain=(x,y,vx,vy,a,k=C.GRAIN.fine)=>C.emitGrain(Snow.w.grains,cl(x,2,Snow.W-2),y,vx,vy,a,k);
const puff=(x,y,vx=0,vy=-14,r=7,k=1)=>{if(mist.length<170)mist.push({x,y,vx,vy,r,k,t:0,T:rnd(.7,1.5),p:rnd(0,7)})};
// 嘴横着一扒：雪从这儿飞出去
function fling(x,dir,k=1){const a=take(x,9,.2*k);if(a<.05)return;const n=2;for(let i=0;i<n;i++)grain(x+rnd(-5,5),H()-own(x)-1,dir*rnd(50,190)+rnd(-20,20),-rnd(50,190),a/n);if(rnd()<.35)puff(x,H()-8,dir*rnd(20,60),-rnd(8,26),rnd(4,8),.7)}
// 雪浴：把身边的雪粉扬起来。a0 朝上偏多少度，v 多快
function powder(x,y,n,a0,da,v,wide=34){n=round(n*2.4);const a=min(n*.9,take(x+rnd(-wide,wide),12,.022*n));for(let i=0;i<n;i++){const q=(a0+rnd(-da,da))*PI/180,s=v*rnd(.3,1.1);grain(x+rnd(-5,5),y,sin(q)*s,-cos(q)*s,max(.05,a/n))}for(let i=0;i<2;i++)puff(x+rnd(-13,13),y-rnd(0,8),sin((a0+rnd(-da,da))*PI/180)*v*rnd(.1,.34),-v*rnd(.06,.26),rnd(4,8.5),.62)}
// 抖落：背上掉下来的雪
const shake=(x,y,a,vx,vy)=>grain(x,y,vx,vy,a);
let marks=[];const step1=(x,dir=1,i=0)=>{press(x,5.5,min(5.5,own(x)*.55));mark(x,'foot',dir,i);typeof Tc!='undefined'&&Tc.tread(x,5,'step')}; // 一个脚印
// 雪面上的印子：foot 乌鸦三趾印，roll 滚过的长条，twig 树枝手撑的叉印，sit 坐下的圆坑
function mark(x,k,dir=1,i=0,r=6){const h=own(x);if(h<1.6||Ice.at(x))return;if(k=='roll'){const m=marks.find(m=>m.k=='roll'&&abs(m.x-x)<2.6);if(m){m.t=0;m.h=h;m.al=1;return}marks=marks.filter(m=>m.k=='roll'||abs(m.x-x)>4)}else if(k=='foot'&&marks.some(m=>m.k=='foot'&&m.i==i&&abs(m.x-x)<3.5))return;marks.push({x,k,d:dir,i,r,h,t:0,al:1});if(marks.length>420)marks.shift()}
function stepMarks(d){for(const m of marks){m.t+=d;const h=own(m.x);if(h>m.h+2.2||h<m.h*.4||h<1||m.t>240)m.al-=d*(m.t>240?.15:.6)}marks=marks.filter(m=>m.al>0)}
const bl='rgba(82,108,144,';function drawMarks(g){g.lineCap='round';for(const m of marks){const h=own(m.x),y=H()-h,z=min(1,h/7);g.globalAlpha=cl(m.al);
  if(m.k=='foot'){const Y=y+1.6+2.2*z*(m.i?.45:1),q=.42+.2*z;for(const[c,w,o]of[['rgba(255,255,255,.95)',1.5,.75],[bl+'.95)',1.25,0]]){g.beginPath();for(const a of[-.62,0,.62]){g.moveTo(m.x,Y+o);g.lineTo(m.x+m.d*7.2*cos(a),Y+o+7.2*sin(a)*q*.62)}g.moveTo(m.x,Y+o);g.lineTo(m.x-m.d*4,Y+o+.2);g.strokeStyle=c;g.lineWidth=w;g.stroke()}}
  else if(m.k=='roll'){for(const[o,a]of[[1.5,.42],[3.6,.3],[5.6,.2]]){if(o>h-.4)break;const y2=H()-own(m.x+3);g.beginPath();g.moveTo(m.x-.2,y+o);g.lineTo(m.x+3.2,(y2>H()-.6?y:y2)+o);g.strokeStyle=bl+a+')';g.lineWidth=.9;g.stroke()}}
  else if(m.k=='twig'){for(const[c,w,o]of[['rgba(255,255,255,.9)',1.3,.7],[bl+'.95)',1.05,0]]){g.beginPath();for(const a of[-.6,.05,.65]){g.moveTo(m.x-m.d*2,y+2.4+o);g.lineTo(m.x-m.d*2+m.d*5*cos(a),y+2.4+o+3.2*sin(a)*z)}g.strokeStyle=c;g.lineWidth=w;g.stroke()}}
  else{g.beginPath();g.ellipse(m.x,y+2+z,m.r*.62,1.5+1.4*z,0,0,7);g.fillStyle=bl+'.36)';g.fill();g.beginPath();g.ellipse(m.x,y+2+z,m.r*.62,1.5+1.4*z,0,.15,PI-.15);g.strokeStyle='rgba(255,255,255,.95)';g.lineWidth=.9;g.stroke()}}g.globalAlpha=1}
// ---------- 种子 ----------
const hide=n=>{const L=[];for(let k=0;k<200&&L.length<n;k++){const x=rnd(Snow.W*.24,Snow.W*.72);if(!L.some(v=>abs(v-x)<46)&&!(spr&&abs(spr.x-x)<40)&&!Ice.at(x))L.push(x)}seeds=L.map(x=>({x,st:0,s:rnd()}))},live=()=>seeds.filter(s=>s.st==0);
// ---------- 壳 ----------
const shells=()=>Snow.w.balls.list.filter(b=>b.core),bare=b=>b.area<b.core*1.25;
function smash(b){const L=Snow.w.balls;if(!L.list.includes(b))return;const P0=[];{let a=rnd(0,1);const E=a+2*PI;while(a<E-.35){const w=min(E-a,rnd(.55,1.25)),r=rnd(6,10.5);P0.push([a,a+w,r,Snow.SR]);a+=w}for(let i=0;i<3;i++)P0.push([a+i*2.1,a+i*2.1+rnd(1.7,2.1),0,rnd(6,9)])}for(const[a0,a1,r0,r1]of P0){const m=(a0+a1)/2,c0=(r0+r1)*.5;shards.push({x:b.x+cos(m)*c0,y:b.y+sin(m)*c0,m,a0,a1,r0,r1,c0,z:[...Array(6)].map(()=>rnd(-1.4,1.4)),vx:cos(m)*rnd(40,130)+b.vx*.4,vy:sin(m)*rnd(30,90)-rnd(70,170),a:0,w:rnd(-9,9),t:0,b:b.angle})}for(let i=0;i<10;i++)shards.push({x:b.x+rnd(-9,9),y:b.y+rnd(-9,9),dot:rnd(.8,2),vx:rnd(-130,130),vy:-rnd(40,210),a:0,w:0,t:0});if(!bare(b))for(let i=0;i<8;i++)grain(b.x+rnd(-12,12),b.y,rnd(-90,90),-rnd(20,120),(b.area-b.core)/8);L.remove(b);said='壳碎了'}
// 点一下：七成没事，两成二裂，不到一成碎；每下单独抽
function tap(b){if(!bare(b)){b.vx+=rnd(-20,20);said='外面裹着雪，敲不到壳';return 0}b.wob=1;const z=rnd(0,100);if(z<K.smash){smash(b);return 2}if(z<K.smash+K.crack){b.cr=min(4,(b.cr||0)+1);said='裂了一道';return 1}said='没事';return 0}
function peck(b){b.wob=.8;if(rnd(0,100)<K.peck){smash(b);return 1}for(let i=0;i<2;i++)shards.push({x:b.x+rnd(-3,3),y:b.y-Snow.SR*.8,dot:rnd(.5,.9),vx:rnd(-60,60),vy:-rnd(30,90),a:0,w:0,t:4});return 0}
// ---------- 屎 ----------
// 厚雪里陷进去看不见，留个小洞慢慢填平；薄雪上看得见，热气把周围化开一圈；冰上冻着不动
function drop(x,art){const d=avg(x,8),ic=Ice.ice(x),p={x,art,t:0,al:1,m:0,h:ic?0:d,d0:d,v:0,st:ic?'ice':d>=K.deep*5?'deep':'thin',sow:0};said=ic?'落在冰上，冻住了':p.st=='deep'?'掉在厚雪上，慢慢往下陷':'落在薄雪上，周围慢慢化开一圈';poops.push(p);if(poops.length>8)poops.shift();
 if(p.st!='ice'&&!spr&&rnd(0,100)<K.grow){p.sow=1;p.wait=rnd(.75,1.25)*K.wait}return p}
// 每棵抽一次大小：高 4–6 毫米，宽跟着高走，大约是高的两倍
const card=()=>{const hi=rnd(4,6);return{hi,wd:hi*.2*rnd(.93,1.07)}},sow=x=>{spr={...card(),x,g:0,b:0,dead:0,s:floor(rnd(0,900)),bury:0}};
// ---------- 一步 ----------
function step(d,pace=1){T+=d;const f=F();stepMarks(d);if(typeof Tc!='undefined')Tc.step(d,pace);
 for(const p of poops){p.t+=d;if(p.st!='ice'){const dp=p.st=='deep',open=p.t<(dp?15:80);
   // 热的往下陷：先整个搁在雪面上，再一点点沉；厚雪里沉到雪面以下，薄雪里一直沉到地上
   p.m=min(1,p.m+(p.t>.8?d/(dp?6:9):0));const e=ez(p.m),h1=dp?max(1,p.d0-13):0;p.h=mix(p.d0,h1,e);
   if(open){const w=p.art.w/2+(dp?.5:1+4.5*e);let ch=0;for(let i=col(p.x-w-16);i<=col(p.x+w+16);i++){const q=abs((i+.5)*G-p.x),lim=p.h+26*cl((q-w)/(dp?8:13));if(f.depth[i]>lim){const z=max(lim,f.depth[i]-20*d);p.v+=f.depth[i]-z;cut(i,z);ch=1}}if(ch)dirty()}
   else if(dp&&p.v>0){if(!p.fill){p.fill=1;p.v0=p.v;said='小洞慢慢填平'}const v=min(p.v,p.v0*d/24);p.v-=v;C.addSnow(Snow.w.scene.surfaces[0],p.x+rnd(-6,6),v*G,4)}
   if(!open&&avg(p.x,p.art.w*.4)>p.h+8.5)p.al=0}
  else if(!Ice.ice(p.x))p.al=max(0,p.al-d*.4);
  if(p.sow&&!spr){p.wait-=d*pace;if(p.wait<=0&&avg(p.x,10)<20){p.sow=0;p.al=0;sow(p.x)}}}
 poops=poops.filter(p=>p.al>0||p.sow);
 for(const h of holes){h.t+=d;if(h.t>3&&h.a>0){const v=min(h.a,h.a0*d/26);h.a-=v;C.addSnow(Snow.w.scene.surfaces[0],h.x+rnd(-5,5),v,4)}}holes=holes.filter(h=>h.a>0);
 if(spr){const s=spr;s.g=min(1,s.g+d*pace/90);const tall=s.hi*5*ez(s.g),dp=avg(s.x,s.wd*18);if(dp>tall*.92&&s.g>.15){s.bury+=d*pace;if(s.bury>K.bury)s.dead=min(1,s.dead+d*.5)}else if(!s.dead)s.bury=max(0,s.bury-d*pace*2);if(s.dead)s.dead=min(1,s.dead+d*.3)}
 for(const b of Snow.w.balls.list)if(b.wob>0){b.wob=max(0,b.wob-d*2.6);if(!b.held&&b.core)b.angle+=.5*sin(T*46)*b.wob*d*6}
 for(const s of shards){s.t+=d;if(s.still)continue;s.vy+=880*d;s.x+=s.vx*d;s.y+=s.vy*d;s.a+=s.w*d;const g=H()-own(s.x)-(s.dot?.5:3);if(s.y>g&&s.vy>0){s.y=g;if(s.vy>90){s.vy*=-.28;s.vx*=.5;s.w*=.4}else s.still=1}}shards=shards.filter(s=>s.t<(s.dot?6:13));
 for(const m of mist){m.t+=d;m.vx*=exp(-2*d);m.vy=m.vy*exp(-1.6*d)-3*d;m.x+=m.vx*d;m.y+=m.vy*d}mist=mist.filter(m=>m.t<m.T)}
// ================== 画 ==================
const seedAt=(g,x,y,k=1)=>{g.beginPath();g.arc(x,y,2.7*k,0,7);g.fillStyle='#8a4f2a';g.fill();g.strokeStyle='#4f2c14';g.lineWidth=.7;g.stroke();g.beginPath();g.arc(x-.8*k,y-.9*k,.65*k,0,7);g.fillStyle='#C98E5E';g.fill()};
// 乌塌菜：叶子贴地摊开一大圈，墨绿、勺子形、皱皱的，白绿的短梗
function sprout(g,s){const R=s.wd*25*ez(s.g),hh=s.hi*5*ez(s.g),B=(i)=>TB[(s.s+i)&4095],dk=s.dead,mx=(a,b)=>{const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),A=p(a),Z=p(b);return`rgb(${A.map((v,i)=>round(mix(v,Z[i],dk)))})`},y0=H()-.5;g.save();g.translate(s.x,y0);g.lineJoin=g.lineCap='round';
 const L=[];[[11,1,.02],[9,.78,.3],[7,.52,.62],[4,.27,.9]].forEach(([n,k,up],r)=>{for(let i=0;i<n;i++){const a=(i+.5*(r%2)+.25*(B(r*20+i)-.5))/n*2*PI;L.push({a,k:k*(.9+.2*B(r*20+i+7)),up,r,i,z:sin(a)})}});L.sort((a,b)=>a.r-b.r||b.z-a.z);
 for(const l of L){const c=cos(l.a),q=sin(l.a),w0=R*(.2-.018*l.r),rad=R*l.k,droop=dk*hh*.35,ty=-(q*rad*.3+hh*(.2+.62*l.up)*(1-dk*.5))+droop*.3,tx=c*rad*(1-dk*.12),bx=c*rad*.18,by=-hh*.08-hh*.3*l.up,ang=atan2(ty-by,tx-bx),len=max(w0*1.5,hypot(tx-bx,ty-by)),w=max(1.6,R*(.2-.018*l.r))*(q<-.2?1.08:1)*(1-dk*.35);g.save();g.translate(bx,by);g.rotate(ang);const fl=mix(1,.56,abs(q));
  g.beginPath();g.moveTo(0,-w*.16);g.quadraticCurveTo(len*.3,-w*.14,len*.5,-w*.1);g.lineTo(len*.5,w*.1);g.quadraticCurveTo(len*.3,w*.14,0,w*.16);g.closePath();g.fillStyle=mx('#BFD3A4','#A48A5C');g.fill();
  g.beginPath();const b0=len*mix(.3,.02,cl(1.35-len/(R*l.k)));g.moveTo(b0,0);g.bezierCurveTo(len*.34,-w*.95*fl,len*.78,-w*1.18*fl,len*1.02,-w*.34*fl);g.quadraticCurveTo(len*1.1,0,len*1.02,w*.34*fl);g.bezierCurveTo(len*.78,w*1.18*fl,len*.34,w*.95*fl,b0,0);g.closePath();const t=B(l.r*20+l.i+3);g.fillStyle=mx(['#24502F','#2C5C36','#356A3E','#47804B'][l.r],['#6E5732','#7A6138','#866B40','#927648'][l.r]);g.fill();g.strokeStyle=mx('#16351F','#4A3A20');g.lineWidth=.6;g.stroke();
  // 主脉、侧脉、鼓起来的皱
  g.strokeStyle=mx('#9FBF8E','#B39B6A');g.lineWidth=.55;g.beginPath();g.moveTo(len*.32,0);g.lineTo(len*.93,0);g.stroke();g.lineWidth=.35;g.globalAlpha=.7;g.beginPath();for(const u of[.5,.66,.8])for(const e of[-1,1]){g.moveTo(len*u,0);g.lineTo(len*(u+.12),e*w*.62*fl)}g.stroke();g.globalAlpha=.32;g.fillStyle=mx('#7FAE79','#B39B6A');for(let j=0;j<5;j++){g.beginPath();g.ellipse(len*(.5+.1*j),(j%2?1:-1)*w*.36*fl,len*.05,w*.15*fl,0,0,7);g.fill()}
  // 叶边一点霜
  g.globalAlpha=.55*(1-dk*.5);g.strokeStyle='#EAF3F8';g.lineWidth=.6;g.beginPath();g.moveTo(len*.6,-w*1.02*fl);g.quadraticCurveTo(len*.86,-w*1.02*fl,len*1.0,-w*.36*fl);g.stroke();g.restore()}g.restore()}
const back=g=>{for(const s of seeds)if(s.st==0)seedAt(g,s.x,H()-2.7);if(spr)typeof Tc!='undefined'?Tc.draw(g,spr):sprout(g,spr)};
let img=null;const front=g=>{drawMarks(g);for(const s of shards){g.save();g.globalAlpha=min(1,((s.dot?6:13)-s.t)*1.2);g.translate(s.x,s.y);g.rotate(s.a);if(s.dot){g.beginPath();g.arc(0,0,s.dot,0,7);g.fillStyle='#8E5630';g.fill()}else{g.translate(-cos(s.m)*s.c0,-sin(s.m)*s.c0);g.beginPath();const q=(a,r,o=0)=>[cos(a)*r-sin(a)*o,sin(a)*r+cos(a)*o],mr=(s.r0+s.r1)/2;for(let i=0;i<=6;i++)g[i?'lineTo':'moveTo'](...q(mix(s.a0,s.a1,i/6),s.r1<Snow.SR?s.r1+s.z[i%6]*.7:s.r1));g.lineTo(...q(s.a1,mr,s.z[0]));if(s.r0>1)for(let i=0;i<=3;i++)g.lineTo(...q(mix(s.a1,s.a0,i/3),s.r0+s.z[i+1]*.8));else g.lineTo(0,0);g.lineTo(...q(s.a0,mr,s.z[5]));g.closePath();g.save();g.clip();if(img){g.rotate(s.b);g.drawImage(img,-Snow.SR*1.12,-Snow.SR*1.12,Snow.SR*2.24,Snow.SR*2.24)}else{g.fillStyle='#B8743C';g.fill()}g.restore();g.strokeStyle='#6E3E21';g.lineWidth=.8;g.stroke()}g.restore()}};
let spr2=null;const fog=g=>{if(!mist.length)return;if(!spr2){spr2=document.createElement('canvas');spr2.width=spr2.height=64;const q=spr2.getContext('2d'),a=q.createRadialGradient(32,32,0,32,32,32);a.addColorStop(0,'rgba(244,249,253,.95)');a.addColorStop(.5,'rgba(222,233,244,.45)');a.addColorStop(1,'rgba(206,221,238,0)');q.fillStyle=a;q.fillRect(0,0,64,64)}for(const m of mist){const u=m.t/m.T,r=m.r*(1+1.5*u);g.globalAlpha=.42*m.k*(1-u)**1.3*ez(u*9);g.drawImage(spr2,m.x-r,m.y-r,2*r,2*r)}g.globalAlpha=1};
const r2=(k,v)=>typeof v=='number'?Math.round(v*100)/100:v;
const pack=()=>marks.length||shards.length||mist.length||spr||seeds.some(s=>!s.st)?JSON.stringify({k:marks.map(m=>[m.x,m.k,m.d,m.i,m.r,m.al]),s:shards.map(s=>({...s,t:s.t>5?s.t:s.dot&&s.t>4?s.t:0})),m:mist,e:seeds.filter(s=>!s.st).map(s=>s.x),p:spr&&{x:spr.x,g:Math.round(spr.g*200)/200,dead:spr.dead,s:spr.s,hi:spr.hi,wd:spr.wd,l:(spr.lv||[]).map(l=>[l.s,l.f,l.b,l.roll,l.land,l.poke,l.px,l.dir,l.lx||0])}},r2):'';
const put=t=>{const o=t?JSON.parse(t):{k:[],s:[],m:[],e:[],p:null};marks=o.k.map(v=>({x:v[0],k:v[1],d:v[2],i:v[3],r:v[4],al:v[5]}));shards=o.s;mist=o.m;seeds=o.e.map(x=>({x,st:0}));const p=o.p;if(!p){spr=null;return}if(!spr||spr.s!==p.s)spr={s:p.s};Object.assign(spr,{x:p.x,g:p.g,dead:p.dead,hi:p.hi,wd:p.wd});const L=Tc.own(spr);p.l.forEach((v,i)=>{const l=L[i];if(l)[l.s,l.f,l.b,l.roll,l.land,l.poke,l.px,l.dir,l.lx]=v})};
return{pack,put,set seeds(v){seeds=v},set poops(v){poops=v},mark,get marks(){return marks},D,K,own,avg,take,press,fling,powder,puff,grain,shake,foot:step1,hide,live,seedAt,shells,bare,smash,tap,peck,drop,sow,step,back,front,fog,get seeds(){return seeds},get poops(){return poops},get sprout(){return spr},set sprout(v){spr=v},get said(){return said},set said(v){said=v},set img(v){img=v},clear(){seeds=[];poops=[];holes=[];spr=null;shards=[];mist=[];marks=[]},
bury(){if(!spr)return;const w=spr.wd*25+14;for(let x=spr.x-w;x<=spr.x+w;x+=3)C.addSnow(Snow.w.scene.surfaces[0],x,max(0,spr.hi*5*1.35*(1-((x-spr.x)/(w+3))**4)-own(x))*3,1)},dig(){if(spr)take(spr.x,spr.wd*25+16,1)}}})();
