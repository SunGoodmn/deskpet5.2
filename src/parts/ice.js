// ================== 冰和温泉（5.0 冬） ==================
// 一块地方从头到尾：雪化开 → 冒水 → 起雾 → 雾散 → 从四周往里冻 → 冰；开春再化回水坑。水坑直接冻的只走后半段。
// 单位 50 = 1 厘米，地面在 y = H。算（step）和画（draw / steam）分开。雪从 Snow.f 那排数里化掉或推到边上
const Ice=(()=>{const{sin,cos,PI,abs,min,max,exp,floor,sqrt,hypot}=Math,cl=(v,a=0,b=1)=>min(b,max(a,v)),ez=u=>{u=cl(u);return u*u*(3-2*u)},mix=(a,b,u)=>a+(b-a)*u,rnd=(a=0,b=1)=>a+Math.random()*(b-a),C=SnowCore,TB=Float32Array.from({length:4096},(_,i)=>{const v=sin(i*91.7+5.3)*43758.5453;return v-floor(v)});
// 秒：melt 化开 fill 冒水 mist 起雾 lift 雾散 frz 温泉冻合 pond 水坑冻住；其余 1 = 默认
const D={wide:4.6,melt:40,fill:30,mist:240,lift:60,frz:120,pond:45,fog:1,snow:1,slip:1,man:1},K={...D};let P=[],T=0,pf=[],sh=[],lost=0;
const STEP=2,LIMIT=2;
const NAME={melt:'雪化开',fill:'冒水成滩',mist:'起雾',lift:'雾散了',freeze:'从四周往里结冰',ice:'冻住了',thaw:'冰化开',pool:'化回一滩水',dry:'水慢慢干掉'};
const dur=p=>({melt:p.kind=='pond'?3:K.melt,fill:p.kind=='pond'?5:K.fill,mist:K.mist,lift:K.lift,freeze:p.kind=='pond'?K.pond:K.frz,ice:1e9,thaw:14,pool:40,dry:30})[p.st];
const next={melt:p=>'fill',fill:p=>p.kind=='pond'?'freeze':'mist',mist:()=>'lift',lift:()=>'freeze',freeze:()=>'ice',thaw:()=>'pool',pool:()=>'dry',dry:()=>null};
function add(kind,x,o={}){const w=o.wide||K.wide*rnd(.88,1.12),rx=w*25;if(P.length>=LIMIT||P.some(p=>abs(p.x-x)<p.rx+rx+30))return null;const m=floor(rx*2/STEP)+1,p={born:T,kind,x,rx,h:9*mix(.9,1.12,rnd()),a:[rnd(0,6),rnd(0,6),rnd(-.14,.14)],st:'melt',t:0,g:0,m:0,op:1,th:0,fog:0,rp:[],busy:0,dust:new Float32Array(m),shine:new Float32Array(m),chips:[],sd:floor(rnd(0,900)),bub:[]};P.push(p);if(o.st)jump(p,o.st);return p}
function jump(p,st){p.st=st;p.t=0;p.born=T;const w=st!='melt';p.m=w?1:0;p.g=st=='melt'||st=='fill'?0:1;p.op=st=='ice'?0:1;p.th=0;p.fog=st=='mist'?1:0;if(st=='ice')for(let i=0;i<p.dust.length;i++)p.dust[i]=.55+.45*TB[(p.sd+i>>2)&4095]}
// ---------- 形状：中间平、两头薄薄收到底边（和 4.2 的水坑同一条线） ----------
const rim=(p,u)=>{const v=cl(1-abs(u)**2.4);return v**.62*(1+(.07*sin(u*4.2+p.a[0])+.05*sin(u*8.5+p.a[1]))*v)*(1+p.a[2]*u)};
const RX=p=>p.rx*(p.g<1?1-(1-p.g)**1.6:1),HT=p=>p.h*min(1,p.g**.55),U=(p,x)=>(x-p.x)/max(1,RX(p)),topOf=(p,x)=>{const u=U(p,x);return abs(u)<1?HT(p)*rim(p,u):0};
const at=x=>P.find(p=>p.g>.02&&abs(U(p,x))<.985);
const solid=(p,x)=>(p.st=='ice'||p.st=='freeze')&&abs(U(p,x))>p.op;
const ice=x=>{const p=at(x);return!!p&&solid(p,x)},wet=x=>{const p=at(x);return!!p&&!solid(p,x)};
const up=x=>{const p=at(x);return p&&solid(p,x)?topOf(p,x)*.42:0};
const col=(p,x)=>cl(Math.round((x-p.x+p.rx)/STEP),0,p.dust.length-1);
// 离最近的热水边多远（雪人用）；没有热水就是无穷远
const hot=x=>{let b=1e9;for(const p of P)if(p.fog>.15&&p.g>.3&&p.st!='freeze')b=min(b,abs(x-p.x)-RX(p));return b},side=x=>{let b=1e9,s=1;for(const p of P)if(p.fog>.15&&p.g>.3){const d=abs(x-p.x)-RX(p);if(d<b){b=d;s=p.x>x?1:-1}}return s};
const ripple=(x,r=14,a=.8)=>{const p=at(x);if(p&&!solid(p,x)&&p.rp.length<30)p.rp.push({x,r,a,t:0})};
// 擦掉薄雪，露出一道亮的
function wipe(x,hw){const p=at(x);if(!p||!solid(p,x))return;for(let i=col(p,x-hw);i<=col(p,x+hw);i++){const k=1-(((i*STEP-p.rx+p.x)-x)/(hw+2))**2;if(k<=0)continue;p.dust[i]*=1-k;p.shine[i]=max(p.shine[i],k)}}
// 凿一下：白印越凿越大，中间一个小坑，凿不穿
function chip(x,f=1){const p=at(x);if(!p||!solid(p,x))return 0;let c=p.chips.find(c=>abs(c.x-x)<5);if(!c){if(p.chips.length>7)p.chips.shift();p.chips.push(c={x,n:0,s:floor(rnd(0,900)),y:rnd(.4,.62)})}c.n=min(1,c.n+(1-c.n)*.3*f);wipe(x,5);const y=Snow.H-topOf(p,x)*c.y;for(let i=0;i<3;i++)sh.push({x:x+rnd(-1,1),y,vx:rnd(-95,95),vy:-rnd(40,150),r:rnd(.8,2.1),a:rnd(0,6),w:rnd(-14,14),t:0,g:1});return 1}
const splash=(x,y,n=5,v=90)=>{for(let i=0;i<n;i++)sh.push({x:x+rnd(-4,4),y,vx:rnd(-v,v)*.5,vy:-rnd(.4,1)*v,r:rnd(.7,1.5),a:0,w:0,t:0,g:0})};
// 雪往哪儿去：有水就化，有冰就推到两边
function clearSnow(p){const f=Snow.f,E=p.rx-4,m=ez(p.m);if(m<=0)return;const c0=max(0,floor((p.x-E-60)/3)),c1=min(f.columns-1,floor((p.x+E+60)/3));let out=[0,0],ch=0;for(let i=c0;i<=c1;i++){const q=abs((i+.5)*3-p.x),lim=34*cl((q-m*E)/(E*.5*(1-m)+16))**1.25+34*(1-ez(m*3)),ov=f.depth[i]-lim;if(ov<=.01)continue;ch=1;f.depth[i]=lim;f.packed[i]=min(f.packed[i],lim);f.firm[i]=min(f.firm[i],lim);f.bonded[i]=min(f.bonded[i],lim);if((p.st=='ice'||p.st=='freeze')&&T-p.born>1.5)out[(i+.5)*3>p.x?1:0]+=ov*3;else lost+=ov*3}
 if(ch){f.version++;f.awake=true}for(const e of[0,1])if(out[e]>.05){const x=p.x+(e?1:-1)*(E+rnd(20,90));if(x>4&&x<Snow.W-4)C.addSnow(Snow.w.scene.surfaces[0],x,out[e],12);else lost+=out[e]}}
// 雪花落下来：水里化掉，冰上积一层薄的
function land(q){const p=at(q.x);if(!p||p.g<.05)return 0;if(q.y<Snow.H-topOf(p,q.x)-.5)return 0;if(solid(p,q.x)){const i=col(p,q.x);for(let k=-3;k<=3;k++){const j=i+k;if(j>=0&&j<p.dust.length)p.dust[j]=min(1,p.dust[j]+.055*(1-abs(k)/4)*(q.w||1))}}else if(rnd()<.3)ripple(q.x,rnd(4,8),.5);return 1}
// ---------- 球：冰上只滑不滚，不裹雪；掉进热水里化掉 ----------
const lone=b=>!Snow.w.balls.bonds.some(j=>j.a===b||j.b===b);
function pre(){for(const b of Snow.w.balls.list){b.ic=null;if(b.held||!lone(b)||b.y+b.radius<Snow.H-15||b.vy<-60)continue;if(ice(b.x))b.ic={x:b.x,v:b.vx,a:b.angle}}}
function post(d){const L=Snow.w.balls;for(const b of[...L.list]){const s=b.ic;if(s&&!b.held){const bump=abs(b.vx-s.v)>45&&L.list.some(o=>o!==b&&hypot(o.x-b.x,o.y-b.y)<o.radius+b.radius+3);let v=bump?b.vx:s.v;v*=exp(-.2*d/K.slip);v-=Math.sign(v)*min(abs(v),10*d/K.slip);b.x=cl(s.x+v*d,b.radius,Snow.W-b.radius);b.vx=v;b.vy=0;b.spin=0;b.angle=b.core?s.a+.06*sin(T*9)*min(1,abs(v)/200)*d*8:s.a+v*d/b.radius*.2;const y=Snow.H-up(b.x)-b.radius;b.y+=(y-b.y)*(1-exp(-d*16));b.hurt=0;b.sp=0;if(abs(v)>3){wipe(b.x,b.radius*.45);b.asleep=false}continue}
  if(wet(b.x)&&b.y+b.radius>Snow.H-HT(at(b.x))-1){const deep=max(.55,cl((b.y+b.radius-Snow.H+HT(at(b.x)))/7)),warm=at(b.x).fog>.12?1:.3;const v=abs(b.vx);if(v>20&&rnd()<d*12){ripple(b.x,rnd(16,28),.8);if(v>90)splash(b.x+Math.sign(b.vx)*b.radius*.7,Snow.H-6,3,v*.5)}if(!b.held){const q=U(at(b.x),b.x);b.vx=b.vx*exp(-1.7*d)-(abs(q)>.45?q*150*d:0);b.asleep=false}if(!b.core||b.area>b.core*1.02){const lo=b.core||0,a=lo+(b.area-lo)*exp(-.22*d*deep*warm)-(b.area-lo>0?105:0)*d*deep*warm;if(rnd()<d*7*warm)pf.push({x:b.x+rnd(-1,1)*b.radius,y:Snow.H-HT(at(b.x)),t:0,T:rnd(1.6,3),r:rnd(5,10),v:rnd(16,28),p:rnd(0,7),s:rnd(2,6),k:.9,z:rnd()});if(rnd()<d*5)ripple(b.x+rnd(-1,1)*b.radius,10,.5);if(a<=lo+14&&!b.core){ripple(b.x,26,.9);L.remove(b)}else C.setBallArea(b,max(a,lo||8))}}}}
// ---------- 一步 ----------
function step(d,pace=1){T+=d;for(const p of[...P]){p.t+=p.busy&&(p.st=='mist'||p.st=='lift')&&p.t+d*pace>dur(p)*.98?0:d*pace;const L=dur(p),u=cl(p.t/L),w=p.kind!='pond';
  if(p.st=='melt'){p.m=u;p.fog+=((w?.18*ez(u*2-1):0)-p.fog)*min(1,d*2)}
  else if(p.st=='fill'){p.m=1;p.g=u;p.fog+=((w?mix(.18,.9,u):0)-p.fog)*min(1,d*2);if(w&&rnd()<d*(9-5*u)){const x=p.x+rnd(-.35,.35)*RX(p);p.bub.push({x,t:0,r:rnd(1.6,3.8)});ripple(x,rnd(10,22),.8)}}
  else if(p.st=='mist'){p.fog+=(1-p.fog)*min(1,d*.8);if(rnd()<d*1.1){const x=p.x+rnd(-.5,.5)*p.rx;p.bub.push({x,t:0,r:rnd(1.2,2.8)});ripple(x,rnd(8,16),.6)}}
  else if(p.st=='lift')p.fog+=((1-ez(u))-p.fog)*min(1,d*2);
  else if(p.st=='freeze'){p.fog*=exp(-d);p.op=1-u**.85}
  else if(p.st=='ice'){p.op=0;p.fog=0}
  else if(p.st=='thaw'){p.th=ez(u);p.op=0;for(let i=0;i<p.dust.length;i++)p.dust[i]*=exp(-d*pace*.6)}
  else if(p.st=='dry')p.g=1-u;
  if(p.t>=L){const n=next[p.st](p);if(!n){P.splice(P.indexOf(p),1);continue}p.st=n;p.t=0;if(n=='ice')p.done=T;if(n=='pool'){p.op=1;p.chips=[]}}
  if(p.st!='dry'&&p.st!='pool'||p.g>.5)clearSnow(p);
  for(const r of p.rp)r.t+=d/.95;p.rp=p.rp.filter(r=>r.t<1);for(const b of p.bub)b.t+=d/.7;p.bub=p.bub.filter(b=>b.t<1);
  // 亮痕：薄雪重新盖上就看不见了
  for(let i=0;i<p.shine.length;i++)p.shine[i]=max(0,min(p.shine[i],1.2-p.dust[i]*1.4)-d*.006);
  // 雾
  const n=p.fog*K.fog*RX(p)*.2*d;if(rnd()<n%1||n>=1)pf.push({x:p.x+rnd(-.86,.86)*RX(p),y:Snow.H-HT(p)*.5,t:0,T:rnd(3.4,7.5),r:rnd(13,24),v:rnd(9,24),p:rnd(0,7),s:rnd(3,9),k:rnd(.6,1)*(p.st=='melt'?.6:1),z:rnd()})}
 for(const q of pf){q.t+=d;q.y-=q.v*d*mix(1,.45,q.t/q.T);q.x+=(sin(q.t*.7+q.p)*q.s+2)*d}pf=pf.filter(q=>q.t<q.T);
 for(const s of sh){s.t+=d;if(s.still)continue;s.vy+=700*d;s.x+=s.vx*d;s.y+=s.vy*d;s.a+=s.w*d;const p=at(s.x),g=Snow.H-(p?topOf(p,s.x)*.5:Snow.hAt(cl(s.x,1,Snow.W-1)));if(s.vy>0&&s.y>g){if(!s.g){s.t=9;if(p&&!solid(p,s.x))ripple(s.x,7,.5)}else if(p&&solid(p,s.x)){s.y=g;s.vy=0;s.vx*=exp(-d*1.2);s.w*=exp(-d*3);if(abs(s.vx)<3)s.still=1}else s.t=9}}sh=sh.filter(s=>s.t<(s.g?3.5:3))}
// ================== 画 ==================
const line=(g,p,k,f,first)=>{const N=44;for(let i=0;i<=N;i++){const u=-cos(PI*i/N),x=p.x+u*RX(p)*k;g[i||!first?'lineTo':'moveTo'](x,f(u,x))}};
const bodyPath=(g,p,k=1,q=1)=>{g.beginPath();line(g,p,k,u=>Snow.H-HT(p)*q*rim(p,u),1);g.lineTo(p.x+RX(p)*k,Snow.H+1);g.lineTo(p.x-RX(p)*k,Snow.H+1);g.closePath()};
function water(g,p){const H=Snow.H,rx=RX(p),h=HT(p);g.save();g.globalAlpha*=min(1,p.g*6);for(const[k,q,c]of[[1,1,'rgba(127,178,204,.72)'],[.8,.86,'rgba(94,151,182,.3)'],[.52,.62,'rgba(74,132,166,.26)']]){bodyPath(g,p,k,q);g.fillStyle=c;g.fill()}
 g.lineCap='round';g.strokeStyle='rgba(234,247,252,.7)';g.lineWidth=.8;for(const[a,b,y]of[[-.6,-.34,.5],[-.2,-.09,.74],[.34,.62,.56],[.06,.19,.8]]){const s=1.5*sin(T*.7+a*9);g.beginPath();g.moveTo(p.x+rx*a+s,H-h*y);g.lineTo(p.x+rx*b+s,H-h*y);g.stroke()}
 for(const b of p.bub){const u=b.t<.72?ez(b.t/.72):1,o=b.t<.72?.9:1-(b.t-.72)/.28,r=b.r*u*(b.t<.72?1:1.25);g.globalAlpha=o;g.beginPath();g.arc(b.x,H-h*.62,r,PI,0);g.fillStyle='rgba(214,236,246,.55)';g.fill();g.strokeStyle='#F2FAFD';g.lineWidth=.6;g.stroke()}g.globalAlpha=min(1,p.g*6);rings(g,p,0);
 g.beginPath();line(g,p,1,u=>H-h*rim(p,u),1);g.strokeStyle='rgba(227,243,249,.85)';g.lineWidth=.8;g.stroke();g.restore()}
function rings(g,p,front){const cy=Snow.H-HT(p)*.52,ry=HT(p)*.4,rx=RX(p)*max(.02,p.op);for(const r of p.rp)for(const q0 of[0,.22]){const u=(r.t-q0)/(1-q0);if(u<=0)continue;const m=min(2+r.r*u**.7,max(2,rx-abs(r.x-p.x)));g.beginPath();g.ellipse(r.x,cy,m,min(ry,m*.24),0,front?0:PI,front?PI:2*PI);g.strokeStyle=`rgba(239,249,253,${((1-u)*r.a).toFixed(2)})`;g.lineWidth=.9*(1-u)+.2;g.stroke()}}
// 冻住的那一圈：外边整齐，朝里的边长着冰针
function frozen(g,p){const H=Snow.H,rx=RX(p),h=HT(p);g.beginPath();if(p.op<=.004){line(g,p,1,u=>H-h*rim(p,u)-.3,1);g.lineTo(p.x+rx,H+1);g.lineTo(p.x-rx,H+1);g.closePath();return}
 for(const e of[-1,1]){const fx=p.op;g.moveTo(p.x+e*rx,H+1);for(let i=0;i<=22;i++){const u=mix(1,fx,1-cos(PI/2*i/22));g.lineTo(p.x+e*u*rx,H-h*rim(p,e*u)-.3)}const N=9;for(let j=0;j<=N;j++){const y=j/N,k=j%2?1:.12,l=(3+13*TB[(p.sd+j*7+(e>0?50:0))&4095])*k*(.7+.3*sin(T*.5+j))*min(1,p.op*5);const xx=p.x+e*max(0,fx*rx-l);g.lineTo(xx,H-h*rim(p,e*fx)*(1-y))}g.lineTo(p.x+e*fx*rx,H+1);g.closePath()}}
function iceBody(g,p){const H=Snow.H,rx=RX(p),h=HT(p),s=p.sd,R=i=>TB[(s+i)&4095];g.save();g.globalAlpha*=1-p.th;frozen(g,p);const a=g.createLinearGradient(0,H-h*1.1,0,H);a.addColorStop(0,'#F2FAFD');a.addColorStop(.28,'#CDE6F0');a.addColorStop(.7,'#9CC6DA');a.addColorStop(1,'#7FAFC8');g.fillStyle=a;g.fill();g.save();g.clip();
 // 里头深一点的蓝
 bodyPath(g,p,.74,.66);g.fillStyle='rgba(78,134,166,.2)';g.fill();bodyPath(g,p,.46,.46);g.fill();
 // 斜着的反光
 for(let i=0;i<6;i++){const x=p.x+(R(i*3)*1.8-.9)*rx,w=2+5*R(i*3+1),k=h*1.3;g.beginPath();g.moveTo(x,H);g.lineTo(x+k*1.5,H-k);g.lineTo(x+k*1.5+w,H-k);g.lineTo(x+w,H);g.closePath();g.fillStyle=`rgba(255,255,255,${(.12+.2*R(i*3+2)).toFixed(2)})`;g.fill()}
 // 冻在里头的气泡
 for(let i=0;i<rx*.16;i++){const x=p.x+(R(i*5+90)*2-1)*rx*.9,y=H-h*(.12+.55*R(i*5+91)),r=.5+1*R(i*5+92)**2;g.beginPath();g.arc(x,y,r,0,7);g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=.4;g.stroke()}
 // 裂纹
 g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=.55;g.lineCap=g.lineJoin='round';for(let i=0;i<Math.round(rx/38);i++){let x=p.x+(R(i*9+200)*1.7-.85)*rx,y=H-h*(.3+.4*R(i*9+201)),e=R(i*9+202)<.5?-1:1;g.beginPath();g.moveTo(x,y);for(let q=0;q<4;q++){const x1=x+e*(4+9*R(i*9+203+q)),y1=y+(R(i*9+207+q)-.5)*h*.42;g.lineTo(x1,y1);if(q==1){g.moveTo(x1,y1);g.lineTo(x1+e*4,y1-h*.2);g.moveTo(x1,y1)}x=x1;y=y1}g.stroke()}
 // 擦亮的一道
 const run=(A,min0,f)=>{let i=0;while(i<A.length){if(A[i]<=min0){i++;continue}let k=i;while(k<A.length&&A[k]>min0)k++;f(i,k);i=k}},XX=i=>p.x-p.rx+i*STEP;
 for(let i=0;i<p.shine.length;i++){const v=p.shine[i];if(v<.03)continue;const x=XX(i),t=topOf(p,x);g.fillStyle=`rgba(196,232,246,${(.5*v).toFixed(2)})`;g.fillRect(x-1,H-t*.8,2.05,t*.52);g.fillStyle=`rgba(255,255,255,${(.95*v).toFixed(2)})`;g.fillRect(x-1,H-t*.62,2.05,1.1)}
 for(const c of p.chips){const t=topOf(p,c.x),y=H-t*c.y;g.strokeStyle=`rgba(255,255,255,${(.5+.45*c.n).toFixed(2)})`;g.lineWidth=.6;g.beginPath();const N=5+floor(c.n*4);for(let i=0;i<N;i++){const a=i/N*2*PI+TB[c.s+i],l=(2+7*c.n)*(.5+.7*TB[c.s+i+20]);g.moveTo(c.x,y);g.lineTo(c.x+cos(a)*l,y+sin(a)*l*.42)}g.stroke();g.beginPath();g.ellipse(c.x,y,1.4+3.2*c.n,.8+1.3*c.n,0,0,7);g.fillStyle='rgba(248,252,254,.95)';g.fill();if(c.n>.35){g.beginPath();g.ellipse(c.x,y+.2,.8+1.9*(c.n-.3),.5+.8*(c.n-.3),0,0,7);g.fillStyle='rgba(98,146,172,.85)';g.fill()}}
 g.restore();
 // 冰上那层薄雪
 const du=p.dust,sm=i=>(du[max(0,i-2)]+du[max(0,i-1)]+2*du[i]+du[min(du.length-1,i+1)]+du[min(du.length-1,i+2)])/6,Z=K.snow;if(p.th<1)run(du,.05,(i,k)=>{if(k-i<2)return;g.beginPath();for(let q=i;q<k;q++){const x=XX(q);if(!solid(p,x)&&p.st!='thaw')continue;const y=H-topOf(p,x)-sm(q)*1.7*Z;q==i?g.moveTo(x,y):g.lineTo(x,y)}for(let q=k-1;q>=i;q--){const x=XX(q);if(!solid(p,x)&&p.st!='thaw')continue;g.lineTo(x,H-topOf(p,x)*(1-sm(q)*(.34+.24*TB[(s+q)&4095])*Z))}g.closePath();g.fillStyle='rgba(250,253,255,.88)';g.fill()});
 // 上沿一道亮边，外面一圈蓝灰，白窗口上也看得见
 const ed=(c,w,o)=>{g.strokeStyle=c;g.lineWidth=w;for(const e of p.op>.004?[-1,1]:[0]){g.beginPath();for(let i=0;i<=40;i++){const u=e?e*mix(.995,p.op,i/40):-cos(PI*i/40),x=p.x+u*rx,y=H-h*rim(p,u)-o;i?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()}};ed('rgba(92,134,160,.55)',.7,.5);ed('rgba(255,255,255,.95)',.9,-.4);
 // 合上的那一下：中间闪一道
 if(p.done!=null&&T-p.done<1.6){const u=(T-p.done)/1.6;g.globalAlpha=(1-u)**1.5;g.strokeStyle='#fff';g.lineWidth=1.3;g.beginPath();g.ellipse(p.x,H-h*.55,4+rx*.7*ez(u*1.4),h*.38,0,0,7);g.stroke()}g.restore()}
// 湿雪：化开时坑边一圈发亮的水
function draw(g){for(const p of P){if(p.g>.01&&(p.op>.004||p.th>0)&&(p.st!='ice'))water(g,p);if(p.st=='freeze'||p.st=='ice'||p.st=='thaw')iceBody(g,p);
  if(p.st=='melt'&&p.m>.25){const H=Snow.H,w=p.rx*ez(p.m)*.8;g.globalAlpha=ez((p.m-.25)*2)*.7;g.beginPath();g.ellipse(p.x,H,w,1.8,0,PI,0);g.fillStyle='#8FBBD0';g.fill();g.globalAlpha=1}}
 for(const s of sh){g.save();g.translate(s.x,s.y);g.rotate(s.a);g.globalAlpha=min(1,((s.g?3.5:3)-s.t)*1.5);if(s.g){g.beginPath();g.moveTo(-s.r,.3*s.r);g.lineTo(-.1*s.r,-.8*s.r);g.lineTo(s.r,-.1*s.r);g.lineTo(.3*s.r,.7*s.r);g.closePath();g.fillStyle='rgba(226,243,250,.95)';g.fill();g.strokeStyle='rgba(110,156,182,.8)';g.lineWidth=.35;g.stroke()}else{g.beginPath();g.arc(0,0,s.r,0,7);g.fillStyle='#A9D2E4';g.fill();g.strokeStyle='#EAF6FB';g.lineWidth=.35;g.stroke()}g.restore()}g.globalAlpha=1}
// 盖住脚的那层水：x 是站在水里的东西
function front(g,x,w=30){const p=at(x);if(!p||p.op<.05)return;const H=Snow.H,h=HT(p),y0=H-h*.52;g.save();g.beginPath();line(g,p,1,u=>max(H-h*rim(p,u),y0),1);g.lineTo(p.x+RX(p),H+1);g.lineTo(p.x-RX(p),H+1);g.closePath();const a=g.createLinearGradient(x-w,0,x+w,0);for(const[o,q]of[[0,0],[.24,.78],[.76,.78],[1,0]])a.addColorStop(o,`rgba(116,170,198,${q*min(1,p.g*6)})`);g.fillStyle=a;g.fill();rings(g,p,1);g.restore()}
// 雾大半在角色后面，小半在前面，不把谁糊住
let spr=null;function steam(g,fr){if(!spr){spr=document.createElement('canvas');spr.width=spr.height=96;const q=spr.getContext('2d'),s=(x,y,r,c,a)=>{const z=q.createRadialGradient(x,y,0,x,y,r);for(let i=0;i<=8;i++){const u=i/8;z.addColorStop(u,`rgba(${c},${(a*(1-u*u)**2).toFixed(3)})`)}q.fillStyle=z;q.fillRect(0,0,96,96)};s(48,50,47,'176,194,212',.55);s(47,46,42,'228,237,244',.72);{const I=q.getImageData(0,0,96,96),D=I.data;for(let i=3;i<D.length;i+=4)if(D[i])D[i]=max(0,D[i]+(Math.random()-.5)*26);q.putImageData(I,0,0)}}
 if(!fr)for(const p of P)if(p.fog>.02){const w=RX(p),h=30;g.save();g.translate(p.x,Snow.H-HT(p)*.4);g.scale(w*1.02/h,1);g.globalAlpha=min(1,.55*p.fog*K.fog);const a=g.createRadialGradient(0,0,0,0,0,h);a.addColorStop(0,'rgba(226,236,244,.75)');a.addColorStop(.45,'rgba(214,227,238,.34)');a.addColorStop(1,'rgba(205,220,233,0)');g.fillStyle=a;g.beginPath();g.arc(0,0,h,PI,0);g.fill();g.restore()}
 for(const q of pf){if((q.z>.72)!=!!fr)continue;const u=q.t/q.T,r=q.r*(1.15+1.5*u);g.globalAlpha=.125*q.k*ez(u*7)*(1-u)**1.1;g.save();g.translate(q.x,q.y-r*.4);g.rotate(q.p+q.t*.12*(q.p>3.5?1:-1));g.drawImage(spr,-r*1.1,-r,r*2.2,r*2);g.restore()}g.globalAlpha=1}
const mmss=s=>s>=60?`${floor(s/60)} 分 ${String(floor(s%60)).padStart(2,'0')} 秒`:`${Math.ceil(s)} 秒`,say=p=>(p.kind=='pond'?'水坑':'温泉')+'：'+NAME[p.st]+(p.st=='ice'?'':`，还有 ${mmss(max(0,dur(p)-p.t))}`);
const r2=(k,v)=>typeof v=='number'?Math.round(v*100)/100:v,live=()=>pf.length||sh.length||P.some(p=>p.st!='ice'||p.rp.length||p.done!=null&&T-p.done<1.8);
const pack=()=>P.length||sh.length||pf.length?JSON.stringify({T:live()?T:-1,P:P.map(p=>({...p,busy:0,t:0,born:0,done:p.done!=null&&T-p.done<1.8?p.done:null,dust:Array.from(p.dust),shine:Array.from(p.shine)})),pf,sh},r2):'',put=s=>{const o=s?JSON.parse(s):{P:[],pf:[],sh:[]};P=o.P;pf=o.pf;sh=o.sh;if(o.T>=0)T=o.T};
return{pack,put,set list(v){P=v},D,K,drip:(x,y)=>sh.push({x,y,vx:rnd(-12,12),vy:0,r:rnd(.8,1.5),a:0,w:0,t:0,g:0}),add,jump,step,pre,post,land,draw,front,steam,ice,wet,up,at,hot,side,ripple,wipe,chip,splash,topOf,RX,HT,say,thaw(){for(const p of P)if(p.st=='ice'||p.st=='freeze'){p.st='thaw';p.t=0;p.op=0}else if(p.st!='thaw'&&p.st!='pool'&&p.st!='dry'){p.fog=0;p.st='pool';p.t=0;p.op=1}},clear(){P=[];pf=[];sh=[]},fresh(){for(const p of P)p.born=T},get list(){return P},get lost(){return lost},get T(){return T},get puffs(){return pf.length}}})();
