// ================== 雪（5.0 冬） ==================
// 怎么下、怎么积、挖和滚、壳裹雪，加上全部画法。雪和雪球的力学借 made/snowcore.js（powder-snow，MIT）。
// 单位 50 = 1 厘米，y 往下是正，地面在 y = H。算（step）和画（draw*）分开，装程序时一边一半。
const Snow=(()=>{const{sin,cos,PI,abs,min,max,floor,exp,sqrt,hypot,round}=Math,cl=v=>max(0,min(1,v)),ez=u=>{u=cl(u);return u*u*(3-2*u)},mix=(a,b,u)=>a+(b-a)*u,rnd=(a=0,b=1)=>a+Math.random()*(b-a),C=SnowCore,G=3,SR=17.05;
// 厚 thick、最高 top 都是毫米；其余 1 = 默认
const D={thick:2.5,top:9,rate:1,num:2.1,size:1.5,fall:1,sway:1,idle:2.4,pick:.25,more:.5,ball:1.3,tough:1,dragS:.4,dragB:2,crack:10,soft:.7,grip:.8,min:1.4,spray:.7}; // 用户 12-30 18:27 定稿
const K={...D};let W=1500,H=900,w=null,f=null,sd=7,T=0,fl=[],S=null,acc=0,idle=0,idleOn=0,ff=1,men=new Map(),tm=0,ev=[];
const TB=Float32Array.from({length:4096},(_,i)=>{const v=sin(i*127.1+3.7)*43758.5453;return v-floor(v)}),n1=x=>{const i=floor(x),u=x-i,a=u*u*(3-2*u);return TB[i&4095]*(1-a)+TB[(i+1)&4095]*a};
const set=()=>Object.assign(C.resolveSettings('claude-style',{amount:0,growth:0,startDepth:0,gustiness:0,drift:0,mouseWind:0,pickup:K.pick,maxRadius:max(10,K.ball*25),maxBalls:14,toughness:K.tough,rollingDrag:K.dragS,compaction:K.soft,gripStrength:K.grip,spray:K.spray,stickiness:1.5,maxStack:3}),{dragS:K.dragS,dragB:K.dragB,pickBy:K.more});
function init(W1,H1){W=W1;H=H1;if(!w){w=new C.World(set(),11)}w.resize(W,H,true);f=w.scene.surfaces[0].field;hr=null;mound()}
const conf=o=>{Object.assign(K,o);if(w){w.setSettings(set());mound()}},g0=()=>w.scene.surfaces[0];
// 这一处雪最多自然积到多厚：高低起伏的小雪丘，平均 = thick，最高 = top
let c0=0,c1=0,cp=2;const raw=x=>cl(((n1(x*.0052+sd)*.62+n1(x*.0139+sd*3)*.28+n1(x*.041+sd*7)*.1)-.12)/.76),cap=x=>c0+(c1-c0)*raw(x)**cp;
// 低处至少有平均的六成厚；调弯曲程度 cp，让整条底边的平均正好是 thick
const mound=()=>{const m=K.thick*4.8,L=Array.from({length:240},(_,i)=>raw((i+.5)/240*W));c1=max(m*1.15,K.top*5);c0=m*.6;let a=.5,b=14;for(let q=0;q<20;q++){cp=(a+b)/2;let u=0;for(const v of L)u+=v**cp/240;c0+(c1-c0)*u>m?a=cp:b=cp}};
const col=x=>max(0,min(f.columns-1,floor((x-f.start)/G))),hAt=x=>C.heightOf(f,col(x));
// ---------- 下雪 ----------
// 抽一场：大小、宽度、雪片大小各抽各的，互不相干（几率照下雨：小 50% 中 35% 大 15%）。上面那组数是“中雪”
const roll=()=>{const z=Math.random();return{size:z<.5?rnd(.03,.33):z<.85?rnd(.36,.68):rnd(.72,1),wide:rnd(4,min(20,W/50*.95)),puff:rnd(.8,1.25)}};
const two=(z,a,b)=>z<.52?mix(a,1,z/.52):mix(1,b,(z-.52)/.48),name=z=>z<.34?'小雪':z<.7?'中雪':'大雪';
// kind：all 整条底边一起；drift 从一侧飘来停住；pop 原地突然下
function start(o={}){const k=o.kind||(rnd()<.3?'all':rnd()<.6?'drift':'pop'),q=roll(),z=o.size??q.size,ww=(o.wide??q.wide)*50,pf=o.puff??q.puff,dir=rnd()<.5?1:-1;S={k,dir,w:ww,t:0,x:k=='drift'?(dir>0?-ww*.5:W+ww*.5):o.x??rnd(.25,.75)*W,tx:o.x??rnd(.3,.7)*W,v:0,size:z,puff:pf,n:two(z,.2,2.1),a:two(z,.2,2.6),fz:two(z,.78,1.15)*pf,fv:two(z,.85,1.2)*mix(1.08,.94,cl((pf-.8)/.45)),life:o.life||rnd(180,360)*mix(1.12,.8,z),end:0,sd:rnd(0,99),sp:0}}
const stop=()=>{if(S&&!S.end)S.end=S.t};
// 这一处现在下得多密，0–1（鼠标停久了会超过 1）
function inten(x){const s=S;if(!s)return 0;let a=s.end?1-ez((s.t-s.end)/22):1;const g=.86+.14*sin(s.t*.21+s.sd)+.08*sin(s.t*.57+s.sd*2);let loc=1;
 if(s.k=='all')a*=.06+.94*ez(s.t/35);else{const L=s.w*.5*(s.k=='pop'?mix(.35,1,ez(s.t/16)):1),q=abs(x-s.x)/L;loc=q>=1?0:(1-q*q)*(.45+.55*exp(-q*1.4))*(.75+.5*n1(x*.014+s.sd+T*.05))*1.25;if(s.k=='pop')a*=.1+.9*ez(s.t/14);loc=mix(loc,1,s.sp)}
 return a*g*loc*mix(1,K.idle,ez(idle))}
// 不下雪的时候偶尔飘几片：一阵一阵的，十分钟大约涨半毫米。每片当五片算，不然要飘得很密才涨得动
let few=0,fgo=0,fw=3;const few1=d=>{if(!few||S)return;if((fw-=d)<0){fgo=!fgo;fw=fgo?rnd(10,26):rnd(12,40)}if(!fgo||rnd()>=d*W*.0021)return;const z=rnd()**1.3;fl.push({x:rnd(-6,W+6),y:H-FH*rnd(.85,1),y0:0,z,r:mix(1,2.3,z)*1.05,w:5,v:mix(13,24,z)*rnd(.85,1.15),p:rnd(0,7),q:rnd(.7,1.6),a:rnd(5,12),t:0,m:1});fl[fl.length-1].y0=fl[fl.length-1].y};
const LAND=.045,FH=150; // 每单位宽每秒落几片；雪花最高 3 厘米
function flakes(d){if(S){S.t+=d;if(S.k=='drift'&&!S.end){const D0=(S.tx-S.x)*S.dir;S.v+=(24*cl(D0/70)-S.v)*min(1,d*.8);S.x+=S.v*S.dir*d}
  // 鼠标停了五分钟：慢慢变大，局部的往两边铺开；一动就缓下来
  if(S.k!='all')S.sp+=((idleOn?1:0)-S.sp)*min(1,d*(idleOn?.09:.2));if(S.t>S.life&&!S.end&&!idleOn)stop();if(S.end&&S.t-S.end>22)S=null}
 few1(d);
 idle+=((idleOn&&S?1:0)-idle)*min(1,d*(idleOn?.12:.35));
 if(S){const nf=min(max(S.n,2.6),S.n*mix(1,K.idle,idle));acc+=W*LAND*K.num*nf*1.5*d;while(acc>=1){acc--;const x=rnd(-10,W+10);if(rnd(0,1.5*mix(1,K.idle,ez(idle)))>inten(x))continue;const z=rnd()**1.6;fl.push({x,y:H-FH*rnd(.8,1),y0:0,z,r:mix(.85,2.15,z)*(rnd()<.05?1.35:1)*mix(1,1.18,idle)*S.fz,w:S.a*mix(1,K.idle,idle)/nf,v:mix(17,34,z)*rnd(.85,1.15)*S.fv,p:rnd(0,7),q:rnd(.7,1.6),a:rnd(3,9),t:0,m:1});fl[fl.length-1].y0=fl[fl.length-1].y}}
 const s=g0(),wt=.08*K.rate*ff/(LAND*K.num);
 for(const p of fl){p.t+=d;p.y+=p.v*K.fall*d*(1+.18*sin(p.t*2.3*p.q+p.p));p.x+=(cos(p.t*p.q*1.7+p.p)*p.a+3*sin(p.t*.6+p.p*2))*K.sway*d;
  if(p.x<1||p.x>W-1){if(p.y>H-2)p.m=0;continue}if(layer.land&&p.y>H-24&&layer.land(p)){p.m=0;continue}const c=col(p.x),h=C.heightOf(f,c);if(p.y>=H-h-.4){p.m=0;const o=cap(p.x),r=1-f.depth[c]/o;if(r>0)C.addSnow(s,p.x,wt*(p.w||1)*r*1.1,7)}
  // 落在雪球、雪人身上就粘住不见
  else for(const b of w.balls.list)if(hypot(p.x-b.x,p.y-b.y)<b.radius){p.m=0;break}}
 fl=fl.filter(p=>p.m)}
// ---------- 一步 ----------
function step(d){T+=d;flakes(d);layer.pre&&layer.pre(d);w.advance(d);layer.post&&layer.post(d);tm+=d;strain(d);
 for(const e of w.events.splice(0)){if(e.type!='break')continue;ev.push(e);const b=e.ball;if(b.core){shell(b.x,b.y,b.vx*.4+(rnd()<.5?-1:1)*rnd(40,90),-rnd(150,230),b.angle)}}
 stacks(d)}
// ---------- 推快了会散 ----------
// 雪球转起来，表皮要被甩开，拉力跟速度平方走；球越大，自己越沉、裂口越容易扯开，能受的越小。
// crack 是 1 厘米的球每秒能推多少厘米；小的更经推。超了先掉渣、裂缝，再快就整个散掉
const limit=b=>K.crack*50*K.tough*(50/(2*b.radius))**.8;
function strain(d){const g=w.balls.grip&&w.balls.grip.ball;for(const b of[...w.balls.list]){b.sp=(b.sp||0)+(abs(b.vx)-(b.sp||0))*min(1,d*9);const lone=!w.balls.bonds.some(j=>j.a===b||j.b===b),on=b===g?b.y+b.radius>H-hAt(b.x)-5:b.glides;
  const u=b.sp/limit(b),bare=b.core&&b.area<b.core*1.35;b.hurt=max(0,(b.hurt||0)+(on&&lone&&!bare&&u>1?(u*u-1)*4.5:-1.1)*d);
  if(b.hurt>.25&&rnd()<d*26*b.hurt){const a=min(b.area*.012,14);C.setBallArea(b,b.area-a);const s=Math.sign(b.vx)||1;C.emitGrain(w.grains,b.x-s*b.radius*.8,b.y-rnd(-.4,.9)*b.radius,b.vx*.35,-rnd(20,110),a,C.GRAIN.fine)}
  if(b.hurt>=1)w.balls.breakApart(b,'size',w.events)}}
// ---------- 壳 ----------
function shell(x,y,vx=0,vy=0,a=0,coat=0){const A=C.areaForRadius(SR),b=w.balls.add(x,y??H-hAt(x)-SR-1,A+coat,vx,vy);b.core=A;b.angle=a;return b}
// ---------- 鼠标：只有按住才算，路过不动雪 ----------
const pt=(x,y)=>({x,y,time:tm,kind:'touch'});
const can=(x,y)=>{if(!w)return null;const b=w.balls.under(x,y,4);if(b)return b.core?'shell':'ball';if(x<0||x>W||y>H+6)return null;const h=hAt(x);return h>=K.min*5&&y>=H-h-6?'snow':null};
const down=(x,y)=>!!can(x,y)&&w.hand.down(pt(x,y)),move=(x,y)=>{if(w.balls.grip)w.hand.move(pt(x,y))},up=(x,y)=>{if(w.balls.grip)w.hand.up(pt(x,y))};
// ---------- 粘成雪人：长脸、长手 ----------
function stacks(d){const bs=w.balls.bonds,see=new Set();for(const j of bs){const top=j.a.y<j.b.y?j.a:j.b,bot=top===j.a?j.b:j.a;if(bs.some(q=>q!==j&&(q.a===top||q.b===top)&&min(q.a.y,q.b.y)<top.y-1))continue;see.add(top.id);let m=men.get(top.id);if(!m||m.body!==bot)men.set(top.id,m={head:top,body:bot,a0:top.angle,b0:bot.angle,t:0,s:TB[top.id*7&4095]});if(!top.held&&!bot.held)m.t+=d}for(const k of men.keys())if(!see.has(k))men.delete(k)}
const total=()=>{let s=0;for(const v of f.depth)s+=v*G;for(const b of w.balls.list)s+=b.area-(b.core||0);for(let i=0;i<w.grains.count;i++)s+=w.grains.area[i];return s};
const stat=()=>{let m=0,M=0;for(const v of f.depth){m+=v;M=max(M,v)}const g=w.balls.grip&&w.balls.grip.ball;return{avg:m/f.columns/5,top:M/5,held:g?g.radius/25:0,shell:!!(g&&g.core),n:w.balls.list.length,men:men.size}};
const lay=k=>{const s=f;for(let i=0;i<s.columns;i++){const x=s.start+(i+.5)*G,v=cap(x)*k-s.depth[i];if(v>0)C.addSnow(g0(),min(W-1,max(1,x)),v*G,0)}w.balls.wakeAll()};
function clear(){w.clear();fl=[];men.clear();S=null}
// ================== 画 ==================
// 白雪 + 蓝灰的影子和边：白窗口上靠边和影子认出来，深色桌面上靠白
const RIM='rgba(104,130,164,',SH='rgba(126,152,188,';let hr=null,hs=null,DPR=1,sprF=[],shImg=null;
if(typeof document!='undefined'){for(let k=0;k<6;k++){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),L=[[32,32,k<2?17:13]];for(let i=0;i<4+k%3;i++){const a=TB[k*17+i*5]*2*PI,q=6+6*TB[k*29+i*3];L.push([32+cos(a)*q,32+sin(a)*q,5+7*TB[k*7+i*11]])}
 const soft=(x,y,r,col,e)=>{const a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,col+'1)');a.addColorStop(e,col+'.92)');a.addColorStop(1,col+'0)');g.fillStyle=a;g.fillRect(x-r,y-r,2*r,2*r)};
 for(const[x,y,r]of L)soft(x+3,y+4,r*1.3,'rgba(122,146,180,',.3);for(const[x,y,r]of L)soft(x-1,y-1.5,r*1.02,'rgba(236,243,250,',.62);for(const[x,y,r]of L.slice(0,3))soft(x-3,y-4,r*.62,'rgba(255,255,255,',.6);sprF.push(c)}}
function drawFlakes(g){for(const p of fl){const u=cl((p.y-p.y0)/45),k=p.r*K.size*2.9;g.globalAlpha=ez(u)*mix(.78,1,p.z);g.drawImage(sprF[floor(p.p*5)%6],p.x-k/2,p.y-k/2,k,k)}g.globalAlpha=1}
// 雪面的高低：每格一个数，磨平两遍；很薄的时候按颗粒感忽有忽无
function skin(){const n=f.columns;if(!hr||hr.length!==n){hr=new Float32Array(n);hs=new Float32Array(n)}
 for(let i=0;i<n;i++){const v=f.depth[i]-f.packed[i]*f.give;hr[i]=min(v,f.ceiling[i])}
 for(let q=0;q<2;q++){for(let i=0;i<n;i++)hs[i]=(hr[max(0,i-1)]+2*hr[i]+hr[min(n-1,i+1)])/4;[hr,hs]=[hs,hr]}
 for(let i=0;i<n;i++){const v=hr[i],t=.35+1.5*TB[i*13&4095];hr[i]=v<2.4?max(0,v-t*(1-v/2.4)):v}return hr}
const X=i=>f.start+(i+.5)*G;
function runs(cb){const n=f.columns;let i=0;while(i<n){if(hr[i]<=.12){i++;continue}let k=i;while(k<n&&hr[k]>.12)k++;cb(i,k);i=k}}
function line(g,i,k,first){let px=X(i),py=H-hr[i];if(first)g.moveTo(px,py);else g.lineTo(px,py);for(let q=i+1;q<k;q++){const x=X(q),y=H-hr[q];g.quadraticCurveTo(px,py,(px+x)/2,(py+y)/2);px=x;py=y}g.lineTo(px,py)}
let shC=null,shG=null,shM=6;const NY=20,grad=g=>{const a=g.createLinearGradient(0,H-shM,0,H);a.addColorStop(0,'#FFFFFF');a.addColorStop(.4,'#F6FAFD');a.addColorStop(1,'#CBD9E9');return a};
// 坡的明暗先算在一张小图上（一格一列），再拉大盖上去，就不会有竖条
function shade(){const n=f.columns;if(!shC||shC.width!==n){shC=document.createElement('canvas');shC.width=n;shC.height=NY;shG=shC.getContext('2d')}const I=shG.createImageData(n,NY),D=I.data;for(let i=0;i<n;i++){const s=(hr[max(0,i-4)]-hr[min(n-1,i+4)])/(8*G),v=cl(.05+s*1.35),h=hr[i];for(let j=0;j<NY;j++){const y=(NY-j-.5)/NY*(shM+2),u=(h-y)/(5+h*.55),k=(j*n+i)*4;D[k]=126;D[k+1]=152;D[k+2]=188;D[k+3]=u>1?0:170*v*(1-max(0,u))**1.3}}shG.putImageData(I,0,0)}
function drawSnow(g){skin();shM=6;for(const v of hr)shM=max(shM,v);const gr=grad(g);shade();
 runs((i,k)=>{const L0=i===0,R0=k===f.columns,x0=L0?-4:X(i)-1.8,x1=R0?W+4:X(k-1)+1.8,body=()=>{g.beginPath();g.moveTo(x0,H+1);if(L0)g.lineTo(x0,H-hr[i]);line(g,i,k);if(R0)g.lineTo(x1,H-hr[k-1]);g.lineTo(x1,H+1);g.closePath()};
  g.lineJoin=g.lineCap='round';g.beginPath();line(g,i,k,1);g.strokeStyle=RIM+'.6)';g.lineWidth=1.7;g.stroke();body();g.fillStyle=gr;g.fill();if(k-i<4)return;
  g.save();g.clip();g.imageSmoothingEnabled=true;g.drawImage(shC,i,0,k-i,NY,X(i)-G/2,H-shM-2,(k-i)*G,shM+2);
  for(let q=i;q<k;q++){const h=hr[q];if(h<3)continue;for(let e=0;e<2;e++){const r=TB[(q*2+e)*17&4095],u=TB[(q*2+e)*29+5&4095];if(u>.5)continue;const y=H-h+1.8+r*(h-2.5);g.fillStyle=u<.14?'rgba(255,255,255,.95)':SH+(.14+.26*u).toFixed(2)+')';g.fillRect(X(q)+(u*8-2),y,.75,.75)}}
  g.restore()})}
const wob=(s,a)=>1+.024*sin(2*a+s*12.99)+.016*sin(3*a+s*29.9)+.009*sin(5*a+s*48);
function blob(g,r,s,a0,k=1){g.beginPath();for(let i=0;i<=44;i++){const a=i/44*2*PI,q=r*(1+(wob(s,a-a0)-1)*k);g[i?'lineTo':'moveTo'](cos(a)*q,sin(a)*q)}g.closePath()}
function ballBody(g,b,r){const s=b.seed*97|0,a0=b.angle;blob(g,r,b.seed,a0);const a=g.createRadialGradient(-r*.36,-r*.42,r*.08,-r*.08,-r*.1,r*1.12);a.addColorStop(0,'#FFFFFF');a.addColorStop(.5,'#F6FAFD');a.addColorStop(.8,'#D8E3EF');a.addColorStop(1,'#A9BDD6');g.fillStyle=a;g.fill();
 // 跟着转的小坑和压痕：看得出在滚
 g.save();g.clip();const N=round(5+r*.75);for(let i=0;i<N;i++){const u=TB[s+i*11&4095],v=TB[s+i*23+3&4095],q=TB[s+i*37+9&4095],R=sqrt(u)*r*.92,t=v*2*PI+a0,x=cos(t)*R,y=sin(t)*R,k=(.05+.1*q)*r,sq=sqrt(max(.12,1-(R/r)**2));g.save();g.translate(x,y);g.rotate(t);g.beginPath();g.ellipse(0,0,k*sq,k*1.25,0,0,7);g.fillStyle=SH+(.12+.16*q).toFixed(2)+')';g.fill();g.beginPath();g.ellipse(-.35*k*sq,.1,k*.8*sq,k*1.05,0,0,7);g.fillStyle='rgba(255,255,255,.6)';g.fill();g.restore()}g.restore();
 if(b.hurt>.15)cracks(g,b,r);
 blob(g,r,b.seed,a0);g.strokeStyle=RIM+'.68)';g.lineWidth=.75;g.stroke()}
function cracks(g,b,r){const s=b.seed*53|0,n=2+floor(cl(b.hurt)*4);g.strokeStyle=`rgba(84,108,144,${(.35+.5*cl(b.hurt)).toFixed(2)})`;g.lineWidth=.8;g.lineCap='round';for(let i=0;i<n;i++){let a=b.angle+i*2.4+TB[s+i&4095],q=r*.98,x=cos(a)*q,y=sin(a)*q;g.beginPath();g.moveTo(x,y);const L=cl(b.hurt*1.3)*r*(.7+.6*TB[s+i*7&4095]);for(let k=1;k<=5;k++){const t=a+PI+(TB[s+i*11+k&4095]-.5)*1.5;x+=cos(t)*L/5;y+=sin(t)*L/5;g.lineTo(x,y)}g.stroke()}}
const CRK=[],CR=['M-24 -18L-15 -13L-17 -5L-8 -2','M-15 -13L-9 -19L-2 -15','M-17 -5L-24 1L-20 9','M-8 -2L-4 7L5 6L9 13','M-2 -15L6 -9L14 -13L20 -7']; // 裂纹和蜗牛身上的同一套
 function shellBody(g,b){const r=b.radius,t=cl((r/SR-1)/.5);if(t>.02)ballBody(g,b,r);if(t>=1||!shImg)return;g.save();if(t>.02){ // 雪从边上往里盖，盖得不齐
  g.beginPath();for(let i=0;i<=60;i++){const a=i/60*2*PI,z=a-b.angle,p=b.seed*20,q=SR*(1.05-t*(.72+.2*sin(2*z+p)+.16*sin(3*z+p*2)+.08*sin(5*z+p*3))),R=max(0,q);g[i?'lineTo':'moveTo'](cos(a)*R,sin(a)*R)}g.closePath();g.clip()}g.rotate(b.angle);if(b.fl<0)g.scale(-1,1);g.drawImage(shImg,-SR*1.12,-SR*1.12,SR*2.24,SR*2.24);if(b.cr){const k=SR/31;g.scale(k,k);g.lineJoin=g.lineCap='round';for(let i=0;i<min(5,b.cr);i++){const p=CRK[i]||(CRK[i]=new Path2D(CR[i]));g.strokeStyle='#2f170b';g.lineWidth=2.4;g.stroke(p);g.translate(1.1,1);g.strokeStyle='rgba(240,196,143,.7)';g.lineWidth=.8;g.stroke(p);g.translate(-1.1,-1)}}g.restore();
 if(t>.02&&t<1){const s=b.seed*61|0;for(let i=0;i<14;i++){const a=TB[s+i*3&4095]*2*PI+b.angle,q=SR*(.35+.6*TB[s+i*5+1&4095]);if(TB[s+i*9&4095]>t*1.4)continue;g.fillStyle='rgba(247,251,254,.95)';g.beginPath();const e=.6+1.5*TB[s+i&4095];g.ellipse(cos(a)*q,sin(a)*q,e*1.5,e*.8,a+1.3,0,7);g.fill()}}}
function foot(g,b){if(b.level!==1||b.held||!(b.flat>0))return;const r=b.radius,hw=.8*r,sole=b.y+r*(1-b.flat),hl=hr[col(b.x-hw-2)],hR=hr[col(b.x+hw+2)];if(hl<3||hR<3)return;const yl=max(H-hl,b.y+.6*r),yr=max(H-hR,b.y+.6*r),k=min(1,b.flat/.08),c=max(sole-.2*r*k,H-max(hl,hR)-.12*r);g.save();g.beginPath();g.arc(b.x,b.y,r*1.01,0,7);g.clip();g.beginPath();g.moveTo(b.x-hw,yl+.4);g.bezierCurveTo(b.x-.45*r,c,b.x+.45*r,c,b.x+hw,yr+.4);g.lineTo(b.x+hw,H+1);g.lineTo(b.x-hw,H+1);g.closePath();g.fillStyle=grad(g);g.fill();g.restore()}
function twig(g,x,y,a,L,s,k){const J=[[0,0],[.42,s*.05],[.7,-s*.02],[1,s*.07]].map(([u,v])=>[u*L*k,v*L]);g.save();g.translate(x,y);g.rotate(a);for(const[c,wd]of[['#3E2C20',2.1],['#7C5B3F',1.05]]){g.strokeStyle=c;g.lineCap='round';g.lineWidth=wd;g.beginPath();J.forEach((p,i)=>g[i?'lineTo':'moveTo'](...p));if(k>.6){const q=(k-.6)/.4*L;g.moveTo(...J[2]);g.lineTo(J[2][0]+.2*q,J[2][1]-.17*q);g.moveTo(...J[2]);g.lineTo(J[2][0]+.17*q,J[2][1]+.2*q)}g.stroke()}g.restore()}
const pop=u=>{u=cl(u);return u<=0?0:1+2.2*(u-1)**3+1.2*(u-1)**2};
function manBack(g,m){const b=m.body,r=b.radius,t=b.angle-m.b0,k=ez((m.t-.25)/.55);if(k<=0)return;for(const s of[-1,1]){const a=t+(s>0?-.5:PI+.42);twig(g,b.x+cos(a)*r*.8,b.y+sin(a)*r*.8,a+(s>0?-.12:.1),r*1.02,s,k)}}
function face(g,m){const b=m.head,r=b.radius;g.save();g.translate(b.x,b.y);g.rotate(b.angle-m.a0);const e=pop((m.t-.7)/.3);g.fillStyle='#2A2B31';for(const x of[-.3,.24]){g.beginPath();g.ellipse(x*r,-.2*r,.095*r*e,.115*r*e,0,0,7);g.fill();if(e>.9){g.fillStyle='rgba(255,255,255,.85)';g.fillRect(x*r-.05*r,-.26*r,.045*r,.045*r);g.fillStyle='#2A2B31'}}
 const q=ez((m.t-1.05)/.3);if(q>0){ // 鼻子：一小截枯菜茎
  const L=.85*r*q;g.save();g.translate(-.03*r,.06*r);g.rotate(.13);g.beginPath();g.moveTo(0,-.1*r);g.quadraticCurveTo(L*.5,-.1*r,L,-.045*r);g.lineTo(L*.95,.01*r);g.lineTo(L*1.02,.05*r);g.quadraticCurveTo(L*.5,.05*r,0,.1*r);g.closePath();g.fillStyle='#C2A268';g.fill();g.strokeStyle='#7A5C30';g.lineWidth=.7;g.stroke();g.beginPath();g.moveTo(L*.12,-.03*r);g.lineTo(L*.85,-.015*r);g.moveTo(L*.2,.05*r);g.lineTo(L*.7,.04*r);g.lineWidth=.45;g.stroke();g.restore()}
 const o=pop((m.t-1.3)/.3);if(o>0){g.fillStyle='#2A2B31';for(let i=0;i<5;i++){const a=mix(2.35,.75,i/4);g.beginPath();g.arc(-.03*r+cos(a)*.42*r,.13*r+sin(a)*.36*r,.042*r*o,0,7);g.fill()}}g.restore();
 const B=m.body,R=B.radius,z=pop((m.t-1.5)/.3);if(z>0){g.save();g.translate(B.x,B.y);g.rotate(B.angle-m.b0);g.fillStyle='#2A2B31';for(const y of[-.32,.04]){g.beginPath();g.arc(0,y*R,.06*R*z,0,7);g.fill()}g.restore()}}
function drawBalls(g){for(const m of men.values())layer.face?layer.face(g,m,0):manBack(g,m);const L=[...w.balls.list].sort((a,b)=>b.y-a.y);for(const b of L){const bare=b.core&&b.radius<SR*1.3,fl0=b.flat||0;g.save();if(!bare){g.beginPath();g.rect(b.x-60,b.y-60,120,60+b.radius*(1-fl0)+.6);g.clip()}g.translate(b.x,b.y-(bare?fl0*b.radius:0));b.core?shellBody(g,b):ballBody(g,b,b.radius);g.restore();if(!bare)foot(g,b)}for(const m of men.values()){const b=m.body,h=m.head;g.save();g.translate(b.x,b.y);blob(g,b.radius,b.seed,b.angle);g.clip();g.translate(-b.x,-b.y);const a=g.createRadialGradient(h.x+1.5,h.y+2.5,h.radius*.85,h.x+1.5,h.y+2.5,h.radius*1.22);a.addColorStop(0,SH+'.6)');a.addColorStop(1,SH+'0)');g.fillStyle=a;g.beginPath();g.arc(h.x+1.5,h.y+2.5,h.radius*1.22,0,7);g.fill();g.restore();g.save();g.translate(h.x,h.y);ballBody(g,h,h.radius);g.restore();layer.face?layer.face(g,m,1):face(g,m)}}
let puff=null;function drawGrains(g,big){const q=w.grains;for(let i=0;i<q.count;i++){const a=q.area[i],k=q.kind[i],r=max(.7,sqrt(a*(k==0?.25:.5)/PI));if(r>2.2!==!!big)continue;if(big){ // 碎块：钝边的一坨
  g.save();g.translate(q.x[i],q.y[i]);const s=(i*.37+a*.013)%1,t0=q.turn[i];g.beginPath();for(let e=0;e<=28;e++){const t=e/28*2*PI,R=r*(1+.13*sin(2*(t-t0)+s*20)+.09*sin(3*(t-t0)+s*50)+.04*sin(7*(t-t0)+s*9));g[e?'lineTo':'moveTo'](cos(t)*R,sin(t)*R*.92)}g.closePath();const c=g.createRadialGradient(-r*.35,-r*.45,0,0,0,r*1.15);c.addColorStop(0,'#fff');c.addColorStop(.55,'#F1F6FB');c.addColorStop(1,'#B4C6DC');g.fillStyle=c;g.fill();g.strokeStyle=RIM+'.6)';g.lineWidth=.6;g.stroke();g.restore()}
  else{g.beginPath();g.arc(q.x[i],q.y[i],r,0,7);g.fillStyle='#F6FAFD';g.fill();g.strokeStyle=RIM+'.55)';g.lineWidth=.45;g.stroke()}}
 if(!big&&w.dust.length){if(!puff){puff=document.createElement('canvas');puff.width=puff.height=64;const h=puff.getContext('2d'),a=h.createRadialGradient(32,32,0,32,32,32);a.addColorStop(0,'rgba(222,233,245,.9)');a.addColorStop(.45,'rgba(214,227,241,.42)');a.addColorStop(1,'rgba(205,220,238,0)');h.fillStyle=a;h.fillRect(0,0,64,64)}for(const m of w.dust){const r=m.size*(.55+.75*m.age);g.globalAlpha=.17*(1-m.age)**1.3;g.drawImage(puff,m.x-r,m.y-r,2*r,2*r)}g.globalAlpha=1}}
const layer={back:null,front:null,face:null,land:null,pre:null,post:null}; // land 雪花落在冰和水上；pre、post 球在冰上怎么走
 const draw=g=>{const z=fl;fl=z.filter(p=>p.z<.45);drawFlakes(g);fl=z;skin();if(layer.back)layer.back(g);drawSnow(g);drawGrains(g,1);drawBalls(g);if(layer.front)layer.front(g);drawGrains(g);fl=z.filter(p=>p.z>=.45);drawFlakes(g);fl=z};
// ---------- 装进程序：算的那边 pack 出来，画的那边 put 进去 ----------
const q1=v=>round(v*10)/10,q3=v=>round(v*1000)/1000;
const packH=()=>{const n=f.columns,a=new Array(n);for(let i=0;i<n;i++)a[i]=round(min(f.depth[i]-f.packed[i]*f.give,f.ceiling[i])*10);return a.join()},packF=()=>fl.length?fl.map(p=>[q1(p.x),q1(p.y),round(p.y0),q3(p.z),q1(p.r*10)/10,q1(p.p)].join()).join(';'):'';
const packB=()=>{const L=w.balls.list,q=w.grains;if(!L.length&&!q.count&&!w.dust.length)return'';const G1=[];for(let i=0;i<q.count;i++)G1.push([q1(q.x[i]),q1(q.y[i]),q3(q.area[i]),q.kind[i],q1(q.turn[i])]);return JSON.stringify({b:L.map(b=>[q1(b.x*10)/10,q1(b.y*10)/10,q3(b.radius),q3(b.angle),q3(b.seed),b.core?q1(b.core):0,q3(b.flat||0),b.level||0,b.held?1:0,q3(b.hurt||0),b.cr||0,b.fl||1]),m:[...men.values()].map(m=>[L.indexOf(m.head),L.indexOf(m.body),q3(m.a0),q3(m.b0),q3(m.t)]).filter(m=>m[0]>=0&&m[1]>=0),g:G1,d:w.dust.map(m=>[q1(m.x),q1(m.y),q1(m.size),q3(m.age)])})};
const putH=s=>{const a=s.split(','),n=f.columns;for(let i=0;i<n;i++){f.depth[i]=(+a[i]||0)/10;f.packed[i]=0;f.ceiling[i]=1e9}},putF=s=>{fl=s?s.split(';').map(t=>{const[x,y,y0,z,r,p]=t.split(',').map(Number);return{x,y,y0,z,r,p}}):[]};
const putB=s=>{const o=s?JSON.parse(s):{b:[],m:[],g:[],d:[]},L=w.balls.list,q=w.grains;L.length=0;for(const v of o.b)L.push({x:v[0],y:v[1],radius:v[2],angle:v[3],seed:v[4],core:v[5],flat:v[6],level:v[7],held:!!v[8],hurt:v[9],cr:v[10],fl:v[11],area:PI*v[2]*v[2]});men.clear();o.m.forEach((v,i)=>men.set(i,{head:L[v[0]],body:L[v[1]],a0:v[2],b0:v[3],t:v[4]}));q.count=min(o.g.length,q.x.length);for(let i=0;i<q.count;i++){const v=o.g[i];q.x[i]=v[0];q.y[i]=v[1];q.area[i]=v[2];q.kind[i]=v[3];q.turn[i]=v[4]}w.dust.length=0;for(const v of o.d)w.dust.push({x:v[0],y:v[1],size:v[2],age:v[3]})};
return{packH,packF,packB,putH,putF,putB,set few(v){few=v},get T(){return T},D,K,layer,ballBody,foot,blob,cracks,limit,roll,name,init,conf,start,stop,step,draw,lay,clear,shell,can,down,move,up,cap,hAt,total,stat,inten,men,get S(){return S},get w(){return w},get f(){return f},get W(){return W},get H(){return H},SR,get idle(){return idle},set idleOn(v){idleOn=v?1:0},get idleOn(){return idleOn},set ff(v){ff=v},set seed(v){sd=v;mound()},set img(v){shImg=v},get flakes(){return fl}}})();
