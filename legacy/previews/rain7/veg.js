// 菜淋雨：水珠沿叶面往低处滚、被打到的地方局部轻颤、花茎晃、大雨掉瓣、枯茎打断。原点在菜根，P 单位 = 1 棵菜高
const Veg=(()=>{const {sin,cos,PI,min,max,abs,sqrt,floor,hypot,exp}=Math,cl=v=>max(0,min(1,v)),ez=u=>{u=cl(u);return u*u*(3-2*u)},mix=(a,b,u)=>a+(b-a)*u,rnd=(a=0,b=1)=>a+Math.random()*(b-a),P=100,WD=440,UP=300,DN=12;
const D={jig:1.3,rad:11,hit:1,num:1.7,spd:1,fj:1,lj:1,fh:2.1,pet:3.4},B={op:.54,lens:.8,hi:.4,size:.85,trail:.6,num:1.7,grow:.8,spd:1,stick:1.2,spl:.7,sa:.55};
let X=0,o=null,ref=null,k=2,sp=null,cur=null,wq=-1,G=[],out=[],bd=[],fall=[],jl=[],pt=[],sd=[],wet=0,T=0,kind='cabbage',st='full',br=null,heavyT=0,tips=[],els=[],ev=new Map(),lost={},tot=0,off=0,age=-1,bare=0,rT=0;
const cvs=(w,h)=>{const c=document.createElement('canvas');c.width=max(1,Math.ceil(w));c.height=max(1,Math.ceil(h));return c};
function render(full=1){if(!sp||sp.width!==Math.ceil(WD*k)||full)sp=cvs(WD*k,(UP+DN)*k);const g=sp.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,sp.width,sp.height);g.setTransform(k,0,0,k,WD/2*k,UP*k);const q={...o,grids:[],lost};if(br)Object.assign(q,{brk:{a:br.a,dry:1,up:1,low:1},rel:br.rel,bx:0});tips=Cabbage.drawPlant(g,q);G=q.grids;
 out=G.map(L=>{const e=[],g=L.g,p=q=>e.push([q[3],q[4]]);for(let i=0;i<=L.NS;i++)p(g[i][0]);for(let i=1;i<=L.NU;i++)p(g[L.NS][i]);for(let i=L.NS-1;i>=0;i--)p(g[i][L.NU]);let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const v of e){a=min(a,v[0]);c=max(c,v[0]);b=min(b,v[1]);d=max(d,v[1])}return{e,b:[a,b,c,d]}});wq=-1;if(st=='bloom'&&age<0)layers()}
// 开花的菜拆成几层：后面的叶子、花茎、前面的叶子，中间每朵花每片茎叶各一张小图
let LY=null,AT=null,LW=null,AW=null;
function layers(){const lay=x=>{const c=cvs(WD*k,(UP+DN)*k),g=c.getContext('2d');g.setTransform(k,0,0,k,WD/2*k,UP*k);Cabbage.drawPlant(g,{...o,...x});return c},cap=[];LY=[lay({part:1}),lay({noLeaf:1,cap}),lay({part:2,noStem:1})];
 let x=0,y=0,rh=0;const mw=2000;els=cap.map(e=>{const R=e.t=='l'?e.r*1.25+3:e.r*1.9+3,S=Math.ceil(R*2*k);if(x+S>mw){x=0;y+=rh;rh=0}let no=0;for(let q=lost[e.id]||0;q;q&=q-1)no++;const p={no,t:e.t,r:e.r,d:e.d,z:e.z,a:e.a,sq:e.sq,id:e.id,x:(e.m.a*e.x+e.m.c*e.y+e.m.e)/k-WD/2,y:(e.m.b*e.x+e.m.d*e.y+e.m.f)/k-UP,R,S,ax:x,ay:y,e};x+=S;rh=max(rh,S);return p});AT=cvs(mw,y+rh);const g=AT.getContext('2d');for(const p of els)cell(g,p);LW=null}
// 一朵花自己的小图；掉了瓣就只重画这一格
function cell(g,p,a=0){g.save();g.setTransform(1,0,0,1,0,0);g.beginPath();g.rect(p.ax,p.ay,p.S,p.S);g.clip();g.clearRect(p.ax,p.ay,p.S,p.S);g.setTransform(k,0,0,k,p.ax+p.S/2-p.e.x*k,p.ay+p.S/2-p.e.y*k);p.e.f(g,lost[p.id]||0);if(a){g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-atop';g.fillStyle=`rgba(10,44,40,${a})`;g.fillRect(p.ax,p.ay,p.S,p.S)}g.restore()}
// 从一朵花上真的扯下一瓣（生菜花瓣细，一次掉两三根）
function pluck(){const F=els.filter(e=>e.t=='f'&&(e.no||0)<NP());if(!F.length)return;const e=F[Math.random()*F.length|0],N=NP(),num=N>4?2+(Math.random()*2|0):1;for(let q=0;q<num&&(e.no||0)<N;q++){let i;do i=Math.random()*N|0;while((lost[e.id]||0)>>i&1);lost[e.id]=(lost[e.id]||0)|1<<i;e.no=(e.no||0)+1;off++;const an=e.a+(N>4?(i<13?i/13*2*PI+1:(i-13)/8*2*PI+.62):(i+1)*PI/2),L=e.r*(N>4&&i>12?.62:1);pt.push({x:e.x+sin(an)*L*.6,y:e.y-cos(an)*L*.6*e.sq,vx:rnd(-14,14),r:an+PI/2,w:rnd(-5,5),p:rnd(0,6),t:0,g:0,l:L,th:N>4})}cell(AT.getContext('2d'),e);if(AW)cell(AW.getContext('2d'),e,LW?LW.a:0)}
const tint=(c,a)=>{const n=cvs(c.width,c.height),g=n.getContext('2d');g.drawImage(c,0,0);if(a){g.globalCompositeOperation='source-atop';g.fillStyle=`rgba(10,44,40,${a})`;g.fillRect(0,0,n.width,n.height)}return n};
// 一朵花、一片叶被砸一下：先往下一沉，再抖几下停住
const wob=e=>e.a*exp(-e.t*(e.l?4.6:5.4))*sin(e.t*(e.l?17:23)+.0)*(e.l?.2*D.lj:.42*D.fj);
const set=(kd,s,r)=>{kind=kd;st=s;ref=r;o={...r[kd+'_'+s]};br=null;heavyT=0;bd=[];fall=[];jl=[];pt=[];sd=[];ev.clear();els=[];wet=0;lost={};off=0;age=-1;bare=0;render();tot=els.filter(e=>e.t=='f').length*NP()}
const NP=()=>kind=='lettuce'?21:4,left=()=>tot?1-off/tot:1;;
const scale=v=>{v=min(6,Math.ceil(v*2)/2);if(v!==k){k=v;if(o)render()}};
const inside=(L,x,y)=>{const b=L.b;if(x<b[0]||x>b[2]||y<b[1]||y>b[3])return false;let c=false;const e=L.e;for(let i=0,j=e.length-1;i<e.length;j=i++)if((e[i][1]>y)!==(e[j][1]>y)&&x<(e[j][0]-e[i][0])*(y-e[i][1])/(e[j][1]-e[i][1])+e[i][0])c=!c;return c};
const hid=(n,x,y)=>{for(let i=n+1;i<out.length;i++)if(inside(out[i],x,y))return true;return false};
// 叶面上一点：前三个是立体坐标，后两个是画面坐标
const at=(n,s,u)=>{const L=G[n],f=cl(s)*L.NS,h=(max(-1,min(1,u))+1)/2*L.NU,i=min(L.NS-1,floor(f)),j=min(L.NU-1,floor(h)),a=f-i,b=h-j,g=L.g,A=g[i][j],B=g[i][j+1],C=g[i+1][j],E=g[i+1][j+1];return[0,1,2,3,4].map(q=>(A[q]*(1-b)+B[q]*b)*(1-a)+(C[q]*(1-b)+E[q]*b)*a)};
function step(d){T+=d;const I=Rain.inten(X),K=Rain.K,on=I>.03?I:0;wet=cl(wet+(on?on*.4:-.03)*d);K.sa=B.sa;
 // 雨点落在看得见的叶面上
 let n=G.length?on*(.35+K.dens*.65)*d*120:0;while(n>0){if(Math.random()<n){const L=Math.random()*G.length|0,s=rnd(.18,.97),u=rnd(-.92,.92),p=at(L,s,u);if(!hid(L,p[3],p[4])){if(Math.random()<B.spl)Rain.spit(X+p[3],-p[4],Math.random()<.35?2:1,.55,0,1,-p[4]-4);if(st!='dry'&&age<0&&jl.length<16&&Math.random()<.34*D.hit)jl.push({x:p[3],y:p[4],t:0,a:rnd(.55,1.15)*mix(.8,1.35,K.size),f:rnd(30,42)});
   if(bd.length<(7+13*K.size)*B.num*D.num&&Math.random()<.2*B.num*D.num)bd.push({n:L,s,u,r:rnd(.75,1.2),m:Math.random()<.35?rnd(.9,1.25):rnd(1.5,2.2),v:0,w:rnd(.1,1.2),al:0,q:[]})}}n--}
 for(const b of bd){b.r=min(max(b.m,b.r),b.r+on*.42*d*B.grow);const p=at(b.n,b.s,b.u);b.p=p;const h=b.s<.05||hid(b.n,p[3],p[4]);b.al+=((h?0:1)-b.al)*min(1,d*9);if(h&&b.al<.06){b.x=1;continue}
  if((b.w-=d*(on?(b.r>1.35?1.8:1):b.r>1.7?.4:b.r>1.3?.12:0))<0){// 沿着叶面最陡的方向往下
   const e=.02,a1=at(b.n,b.s+e,b.u),a0=at(b.n,b.s-e,b.u),c1=at(b.n,b.s,b.u+.06),c0=at(b.n,b.s,b.u-.06),Ts=[0,1,2].map(i=>(a1[i]-a0[i])/(2*e)),Tu=[0,1,2].map(i=>(c1[i]-c0[i])/.12),ls=Ts[0]**2+Ts[1]**2+Ts[2]**2+1e-6,lu=Tu[0]**2+Tu[1]**2+Tu[2]**2+1e-6;let ds=-Ts[2]/ls,du=-Tu[2]/lu;const m=[0,1,2].map(i=>ds*Ts[i]+du*Tu[i]),sl=hypot(...m);
   if(sl<.1){b.v*=exp(-d*4);b.z=(b.z||0)+d;if(b.z>5)b.r-=d*.6;if(b.r<.4)b.x=1}else{b.v=min(34,b.v+(20*sl+7)*d*b.r*D.spd);const q=b.v*d*D.spd*B.spd/P/sl;b.s+=ds*q;b.u+=du*q;if(Math.random()<d*1.7*B.stick&&b.v>7){b.w=on?rnd(.08,.5)*B.stick:rnd(.3,.9);b.v=0}}
   if(b.s>.985||abs(b.u)>.985){b.x=1;if(b.al>.4)fall.push({n:b.n,x:p[3],y:p[4],v:b.v*.5,r:b.r})}else if(b.s<.05)b.x=1}
  b.q.push([p[3],p[4],T]);while(b.q.length&&T-b.q[0][2]>.45)b.q.shift();
  for(const c of bd)if(c!==b&&c.p&&!c.x&&c.n===b.n&&hypot(c.p[3]-p[3],c.p[4]-p[4])<(b.r+c.r)*.62){b.r=min(2.4,Math.cbrt(b.r**3+c.r**3));c.x=1;b.w=0}}
 bd=bd.filter(b=>!b.x);
 for(const f of fall){f.v+=620*d;f.y+=f.v*d;const g=Rain.deep(X+f.x);if(-f.y<=g){f.x0=1;Rain.hit(X+f.x,0);if(g>.7)Rain.ring(X+f.x,0)}}fall=fall.filter(f=>!f.x0);
 // 花和茎叶：雨点一次只砸中一个，各抖各的
 if(st=='bloom'&&age<0){let m=on*(.35+K.dens*.65)*d*11*D.fh;while(m>0){if(Math.random()<m&&els.length){const i=Math.random()*els.length|0,e=els[i];if(e&&Math.random()<cl((K.high*50+70+e.y)/60)){const f=ev.get(i);if(!f||f.t>.16){const l=e.t=='l';ev.set(i,{t:0,l,a:rnd(.6,1.1)*mix(.75,1.3,K.size)*(l?1:Math.random()<.5?-1:1)});if(Math.random()<.6)Rain.spit(X+e.x+(l?e.d*e.r*.5:0),-e.y+(l?e.r*.4:e.r*.5),1,.5,0,1,-e.y-4)}}}m--}if(ev.size){for(const[i,e]of ev){e.t+=d;if(e.t>1.1)ev.delete(i)}}}
 for(const j of jl)j.t+=d;jl=jl.filter(j=>j.t<.42);
 // 大雨掉花瓣
 if(st=='bloom'&&age<0&&on&&K.size>=.7){let m=d*.85*D.pet*on*1.6;while(m>0){if(Math.random()<m)pluck();m--}if(tot&&off>=tot&&(bare+=d)>4){age=0;bare=0;lost.all=1}}
 // 花期过了：掉没掉光都一样，照常结果、枯掉
 if(age>=0&&age<1){age=min(1,age+d/9);if((rT-=d)<0||age>=1){rT=.07;Object.assign(o,{b:1,w:.44*age});ev.clear();render(0)}}else if(age>=1&&HOLD.on&&(bare+=d)>12)set(kind,st,ref);
 for(const p of pt){p.t+=d;if(!p.g){p.x+=(p.vx+16*sin(p.t*4+p.p))*d;p.y+=(56+26*sin(p.t*5.1+p.p))*d;p.r+=p.w*d;if(-p.y<=Rain.deep(X+p.x)+.8){p.g=1;p.t=0;p.r=rnd(-.2,.2);if(Rain.deep(X+p.x)>.7)Rain.ring(X+p.x,0)}}else{const h=Rain.deep(X+p.x);p.y=-h-.8;if(h>.7)p.x+=1.6*sin(T*.8+p.p)*d}}pt=pt.filter(p=>!p.g||p.t<45);
 // 枯茎：大雨里撑一会儿就断
 if(st=='dry'&&K.size>=.7&&on>.2&&!br&&(heavyT+=d)>3.2)snap();
 if(br){br.t+=d;if(br.on){br.av+=(11*sin(min(br.a,PI*.62)/.62*.5)+3)*d;br.a+=br.av*d;if(br.a>2.05){br.a=2.05;br.av*=-.28;if(++br.b>3)br.on=0}br.rel=min(1,br.t/.7);render(0)}for(const s of sd)if(!s.g){s.v+=(s.l?70:620)*d;if(s.l)s.v=min(s.v,60);s.y+=s.v*d;s.x+=s.u*d;s.u*=1-d;if(-s.y<=Rain.deep(X+s.x)*.3+2){s.g=1;s.y=-2;if(!s.l&&s.v>200&&!s.b){s.b=1;s.g=0;s.v=-70;s.u*=.5}}}if(br.t>16&&HOLD.on)set(kind,st,ref)}}
const HOLD={on:true};
function snap(){br={a:.2,av:2.2,t:0,b:0,on:1,rel:0};const L=[...tips].filter(t=>t.h!=null);for(let i=0;i<18;i++){const t=L.length?L[Math.random()*L.length|0]:{x:rnd(-20,20),y:-rnd(120,210)};sd.push({x:t.x,y:t.y,v:rnd(-70,20),u:rnd(-60,60),l:kind=='lettuce',r:rnd(0,6)})}}
// ---- 画 ----
let mk=null,tmp=null;
function draw(g,H){const q=Math.round(wet*8);if(q!==wq){wq=q;if(!cur||cur.width!==sp.width||cur.height!==sp.height)cur=cvs(sp.width,sp.height);const c=cur.getContext('2d');c.globalCompositeOperation='copy';c.drawImage(sp,0,0);if(q){c.globalCompositeOperation='source-atop';c.fillStyle=`rgba(10,44,40,${(q/8*.2).toFixed(3)})`;c.fillRect(0,0,cur.width,cur.height)}}
 g.save();g.translate(X,H);if(st!='bloom'||age>=0)g.drawImage(cur,-WD/2,-UP,WD,UP+DN);else{if(!LW||LW.q!==q){const a=+(q/8*.2).toFixed(3);LW=LY.map(c=>tint(c,a));AW=tint(AT,a);LW.q=q;LW.a=a}const lay=c=>g.drawImage(c,-WD/2,-UP,WD,UP+DN),el=f=>els.forEach((e,i)=>{if(!f(e))return;const v=ev.get(i),w=v?wob(v):0,l=e.t=='l';g.save();if(l){g.translate(e.x,e.y);g.rotate(w*e.d)}else{g.translate(e.x+e.r*.8*w,e.y+e.r*(.8+.7*abs(w)));g.rotate(w);g.translate(0,-e.r*.8)}g.drawImage(AW,e.ax,e.ay,e.S,e.S,-e.R,-e.R,e.S/k,e.S/k);g.restore()});
  lay(LW[0]);el(e=>e.t=='l'&&e.z<0);lay(LW[1]);el(e=>e.t=='l'&&e.z>=0);el(e=>e.t=='f');lay(LW[2])}
 // 局部轻颤：把雨点砸到的那一小块挪一点点，边上渐隐
 const R=D.rad,S=Math.ceil(R*2*k);if(D.jig>0&&jl.length){if(!mk||mk.width!==S){mk=cvs(S,S);tmp=cvs(S,S);const c=mk.getContext('2d'),r=c.createRadialGradient(S/2,S/2,S*.14,S/2,S/2,S/2);r.addColorStop(0,'#000');r.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=r;c.fillRect(0,0,S,S)}const c=tmp.getContext('2d');for(const j of jl){const y=1.15*D.jig*j.a*exp(-j.t*9)*sin(j.t*j.f+.3);if(abs(y)<.04)continue;c.globalCompositeOperation='copy';c.drawImage(st=='bloom'&&age<0?LW[2]:cur,(j.x+WD/2-R)*k,(j.y+UP-R)*k,S,S,0,0,S,S);c.globalCompositeOperation='destination-in';c.drawImage(mk,0,0);g.drawImage(tmp,j.x-R,j.y-R+y,R*2,R*2)}}
 for(const b of bd){if(!b.p)continue;g.globalAlpha=b.al;if(b.v>4&&b.q.length>2){g.strokeStyle=`rgba(225,241,248,${B.trail*.55})`;g.lineWidth=b.r*.8*B.size;g.lineCap='round';g.beginPath();b.q.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke()}drop(g,b.p[3],b.p[4],b.r,min(1,b.v/24))}g.globalAlpha=1;
 for(const f of fall)if(!hid(f.n,f.x,f.y))drop(g,f.x,f.y,f.r*.85,1);
 for(const p of pt){g.save();g.globalAlpha=p.g?cl((45-p.t)/6):1;g.translate(p.x,p.y);g.rotate(p.r);g.fillStyle='#fad628';g.strokeStyle='#c4920e';g.lineWidth=.45;g.beginPath();g.ellipse(0,0,p.l*.5,p.th?.55:p.g?p.l*.18:p.l*(.16+.2*abs(sin(p.t*6+p.p))),0,0,7);g.fill();g.stroke();g.restore()}
 for(const s of sd){g.save();g.translate(s.x,s.y);if(s.l){g.strokeStyle='rgba(245,248,246,.9)';g.lineWidth=.7;g.beginPath();for(let i=-2;i<=2;i++){g.moveTo(0,-3);g.lineTo(sin(i*.35)*6,-3-cos(i*.35)*5)}g.stroke();g.fillStyle='#8d7650';g.beginPath();g.ellipse(0,-1,1,2.6,0,0,7);g.fill()}else{g.fillStyle='#8a4f2a';g.strokeStyle='#4f2c14';g.lineWidth=.5;g.beginPath();g.arc(0,0,2.1,0,7);g.fill();g.stroke()}g.restore()}
 g.restore()}
function drop(g,a,b,r0,st){const r=r0*B.size,rx=r*(1-.12*st),ry=r*(1+.32*st);g.beginPath();g.ellipse(a,b,rx,ry,0,0,7);g.fillStyle=`rgba(205,230,242,${B.op})`;g.fill();const q=g.createLinearGradient(0,b-ry,0,b+ry);q.addColorStop(0,`rgba(12,30,14,${.5*B.lens})`);q.addColorStop(.45,`rgba(12,30,14,${.08*B.lens})`);q.addColorStop(.6,'rgba(240,255,225,0)');q.addColorStop(1,`rgba(240,255,225,${.8*B.lens})`);g.fillStyle=q;g.fill();g.fillStyle=`rgba(255,255,255,${B.hi})`;g.beginPath();g.ellipse(a-rx*.34,b-ry*.42,rx*.2,ry*.16,-.5,0,7);g.fill()}
const say=()=>{const r=Rain.R,s=Rain.K.size;if(!r)return wet>.05?'雨停了，叶子上还挂着水珠':'没下雨';if(br)return br.t<1?'“咔”，枯花茎被大雨打断了':'种子撒了一地';if(st=='bloom'&&age>=0)return age<.45?(lost.all?'花瓣没了，花梗照样结果':'花慢慢谢了，开始结果'):age<1?'种子熟了，菜慢慢枯下去':'枯了，种子一颗没少';if(st=='bloom'&&off>=tot)return'花瓣掉光了，只剩花心';if(st=='bloom')return s<.34?'小雨，偶尔有一朵颤一下':s<.7?'中雨，花和叶子各颤各的':`大雨打花，花瓣还剩 ${Math.max(1,Math.round(left()*100))}%`;if(st=='dry')return s>=.7?'枯花茎在大雨里硬撑着':'枯花茎一动不动，也断不了';return'雨点打得叶面轻轻颤，水珠顺着叶子滚下来'};
return{D,HOLD,set,step,draw,say,scale,snap,ripen(){if(st=='bloom'&&age<0){age=0;bare=0}},get left(){return left()},get age(){return age},get X(){return X},set X(v){X=v},get n(){return[bd.length,jl.length,pt.length,fall.length]},get bd(){return bd},get br(){return br},get st(){return st}}})();
