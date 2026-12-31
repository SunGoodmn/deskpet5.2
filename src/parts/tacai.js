// ================== 塔菜（冬苗）：一片一片独立的叶子 ==================
// 每片叶子自己记着：积了多少雪 s、被压多平 f、弹到哪 b、身上的印子（roll 滚过的长条、land 坐下的圆印、poke 树枝戳的小坑）。
// 状态挂在 Win.sprout 上（{x,g,dead,s}），这里只管叶子。单位 50 = 1 厘米
const Tc=(()=>{const{sin,cos,PI,abs,min,max,floor,hypot,atan2,round,sqrt,exp}=Math,cl=(v,a=0,b=1)=>min(b,max(a,v)),ez=u=>{u=cl(u);return u*u*(3-2*u)},mix=(a,b,u)=>a+(b-a)*u,rnd=(a=0,b=1)=>a+Math.random()*(b-a),hs=(i,j=0)=>{const v=sin(i*41.31+j*17.77+1.7)*43758.5453;return v-floor(v)};
const K={share:.6,back:4};let T=0;const H=()=>Snow.H,sp=()=>Win.sprout;
const ROW1=[[11,1,.02],[9,.78,.3],[7,.52,.62],[4,.27,.9]];
function own(s){if(s.lv)return s.lv;const L=[];ROW1.forEach(([n,k,up],r)=>{for(let i=0;i<n;i++){const a=(i+.5*(r%2)+.25*(hs(r*20+i,s.s)-.5))/n*2*PI;L.push({a,c:cos(a),q:sin(a),k:k*(.9+.2*hs(r*20+i+7,s.s)),up,r,i,h:hs(r*20+i+3,s.s),s:0,f:0,b:0,v:0,ld:0,roll:0,land:0,poke:0,px:.6,dir:1})}});L.sort((a,b)=>a.r-b.r||b.q-a.q);return s.lv=L}
// 一片叶子现在的样子：根、尖、宽
function geo(s,l){const R=s.wd*25*ez(s.g),hh=s.hi*5*ez(s.g),dk=s.dead,dn=cl(l.f*.95+l.b*.75),w0=R*(.2-.018*l.r),rad=R*l.k*(1+.14*l.f),q=l.q,ry=q*rad*.3,tx=l.c*rad*(1-dk*.12),lift=hh*(.2+.62*l.up)*(1-dk*.5)*(1-dn),ty=min(1.2,-(ry+lift)+dk*hh*.1),bx=l.c*rad*.18,by=-(hh*.08+hh*.3*l.up)*(1-.6*l.f),len=max(w0*1.5,hypot(tx-bx,ty-by));return{R,hh,tx,ty,bx,by,an:atan2(ty-by,tx-bx),len,w:max(1.6,w0)*(q<-.2?1.08:1)*(1-dk*.35),fl:mix(1,mix(.56,.8,l.f),abs(q)),x0:min(bx,tx)-w0*.6,x1:max(bx,tx)+w0*.6}}
// ---------- 雪落下来：一部分被叶子接住，一部分从缝里漏到地上 ----------
function land(p){const s=sp();if(!s||s.g<.15)return 0;const x=p.x-s.x,R=s.wd*25*ez(s.g);if(abs(x)>R+2)return 0;if(p.tc==null)p.tc=rnd()<K.share?1:0;if(!p.tc)return 0;let b=null,by=1e9;for(const l of own(s)){const G=geo(s,l);if(x<G.x0||x>G.x1)continue;const u=cl((x-G.bx)/((G.tx-G.bx)||1)),y=mix(G.by,G.ty,u)-G.w*.4;if(y<by&&l.s<1.05){by=y;b=l}}if(!b||p.y-H()<by)return 0;b.s+=.085*(p.w>0?min(1.6,.6+p.r*.35):1);b.v+=.5;return 1}
// ---------- 压上来 ----------
const crumbs=(s,l,G,k)=>{const n=max(1,round(3*l.s*k));for(let i=0;i<n;i++)Win.grain(s.x+mix(G.bx,G.tx,rnd(.5,1.1)),H()+G.ty-1,rnd(-26,26)+l.c*18,-rnd(6,36),l.s*k*4)};
function tread(x,r,kind,d=1/60,dir=1){const s=sp();if(!s||s.g<.15)return;const dx=x-s.x,R=s.wd*25*ez(s.g);if(abs(dx)>R+r+4)return;for(const l of own(s)){const G=geo(s,l),mx=mix(G.bx,G.tx,.62),q=abs(mx-dx);
  if(kind=='roll'){if(q<r){const k=min(1,d*16*(1-(q/r)**2+.15));if(l.s>.12&&l.f<.5)crumbs(s,l,G,.5);l.f+=(1-l.f)*k;l.b*=1-k;l.v=0;l.roll=min(1,l.roll+k*(.5+l.s));l.s*=1-k*.85;l.dir=dir}}
  else if(kind=='land'){if(q<r){if(l.s>.1)crumbs(s,l,G,.8);l.f=max(l.f,.92*(1-(q/r)**2*.35));l.land=1;l.lx=dx-mx;l.s*=.2;l.b=0;l.v=0}else if(q<r*2.4){l.v-=3.4*(1-q/(r*2.4));if(l.s>.3){crumbs(s,l,G,.5);l.s*=.5}}}
  else if(kind=='poke'){if(q<r+3){l.poke=1;l.px=cl((dx-G.bx)/((G.tx-G.bx)||1),.35,.85);l.f=max(l.f,.5);l.v+=2;if(l.s>.1){crumbs(s,l,G,.4);l.s*=.6}}}
  else if(kind=='step'){if(q<r+2){l.f=max(l.f,.45);l.v+=2.4;l.s*=.75}}}}
// ---------- 一步 ----------
function step(d,pace=1){T+=d;const s=sp();if(!s)return;const L=own(s),it=Snow.S?Snow.inten(cl(s.x,1,Snow.W-1)):0,deep=Win.avg(s.x,s.wd*18);
 for(const l of L){if(it>0&&deep<s.hi*5)l.s+=it*d*pace*.0042*(.4+l.h)*(1-.35*l.r/3);const tg=cl(l.s*.62,0,.8);l.v+=((tg-l.b)*70-l.v*7)*d;l.b=cl(l.b+l.v*d,-.5,1);
  // 压弯了：一歪，雪滑下去，叶子弹回来
  if(l.s>1.02+.5*l.h){const G=geo(s,l);crumbs(s,l,G,.8);l.s*=.14;l.v-=4.5}
  const r=d*pace/(K.back*60);l.f=max(l.f-r*(l.roll>.3||l.land?.8:2),0);l.roll=max(0,l.roll-r*.75);l.land=max(0,l.land-r*.75);l.poke=max(0,l.poke-r*.6);if(Fr1())l.s=max(0,l.s-d*pace/70)}}
const Fr1=()=>typeof Fr!='undefined'&&Fr.warm;
const shake=()=>{const s=sp();if(!s)return 0;for(const l of own(s)){if(l.s>.08)crumbs(s,l,geo(s,l),.9);l.s*=.08;l.v-=rnd(2,5)}return 1};
const hit=(x,y)=>{const s=sp();return s&&s.g>.2&&abs(x-s.x)<s.wd*25*ez(s.g)&&y>H()-s.hi*5*ez(s.g)-3&&y<H()+1};
// ---------- 画 ----------
function draw(g,s){const dk=s.dead,mx=(a,b)=>{const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),A=p(a),Z=p(b);return`rgb(${A.map((v,i)=>round(mix(v,Z[i],dk)))})`};g.save();g.translate(s.x,H()-.5);g.lineJoin=g.lineCap='round';{const R=s.wd*25*ez(s.g),hh=s.hi*5*ez(s.g),L=own(s),f=L.reduce((a,l)=>a+l.f,0)/L.length;g.beginPath();g.moveTo(-R*.42,.8);g.bezierCurveTo(-R*.36,-hh*.5*(1-f*.6),-R*.14,-hh*.74*(1-f*.75),0,-hh*.72*(1-f*.75));g.bezierCurveTo(R*.14,-hh*.74*(1-f*.75),R*.36,-hh*.5*(1-f*.6),R*.42,.8);g.closePath();g.fillStyle=mx('#1C4026','#5C4828');g.fill()}
 for(const l of own(s)){const G=geo(s,l),{len,w,fl}=G,r=l.r,R=G.R;g.save();g.translate(G.bx,G.by);g.rotate(G.an);
  g.beginPath();g.moveTo(0,-w*.16);g.quadraticCurveTo(len*.3,-w*.14,len*.5,-w*.1);g.lineTo(len*.5,w*.1);g.quadraticCurveTo(len*.3,w*.14,0,w*.16);g.closePath();g.fillStyle=mx('#BFD3A4','#A48A5C');g.fill();
  const b0=len*mix(.3,.02,cl(1.35-len/(R*l.k))),blade=()=>{g.beginPath();g.moveTo(b0,0);g.bezierCurveTo(len*.34,-w*.95*fl,len*.78,-w*1.18*fl,len*1.02,-w*.34*fl);g.quadraticCurveTo(len*1.1,0,len*1.02,w*.34*fl);g.bezierCurveTo(len*.78,w*1.18*fl,len*.34,w*.95*fl,b0,0);g.closePath()};
  blade();g.fillStyle=mx(['#24502F','#2C5C36','#356A3E','#47804B'][r],['#6E5732','#7A6138','#866B40','#927648'][r]);g.fill();if(l.f>.05){g.fillStyle=`rgba(14,34,20,${(.34*l.f).toFixed(2)})`;g.fill()}g.strokeStyle=mx('#16351F','#4A3A20');g.lineWidth=.6;g.stroke();
  g.strokeStyle=mx('#9FBF8E','#B39B6A');g.lineWidth=.55;g.beginPath();g.moveTo(len*.32,0);g.lineTo(len*.93,0);g.stroke();g.lineWidth=.35;g.globalAlpha=.7;g.beginPath();for(const u of[.5,.66,.8])for(const e of[-1,1]){g.moveTo(len*u,0);g.lineTo(len*(u+.12),e*w*.62*fl)}g.stroke();
  g.globalAlpha=.32*(1-.8*l.f);g.fillStyle=mx('#7FAE79','#B39B6A');for(let j=0;j<5;j++){g.beginPath();g.ellipse(len*(.5+.1*j),(j%2?1:-1)*w*.36*fl,len*.05,w*.15*fl,0,0,7);g.fill()}g.globalAlpha=1;
  // 印子：都裁在这片叶子里面，按世界的横竖画
  if(l.roll>.05||l.land>.05||l.poke>.05){g.save();blade();g.clip();
   if(l.roll>.05){g.save();g.rotate(-G.an);g.globalAlpha=min(1,l.roll*1.1);const x0=-len*1.2-4,x1=len*1.2+4;g.lineCap='butt';for(let k=-4;k<=5;k++){const y=floor(G.by/2.6)*2.6-G.by+k*2.6;g.beginPath();for(let x=x0;x<x1;x+=7){const j=hs(floor(x+G.bx),k+floor(G.by/2.6));if(j<.1)continue;g.moveTo(x+j*2,y);g.lineTo(x+5+j*3,y+.25)}g.strokeStyle='rgba(247,251,254,.93)';g.lineWidth=.95;g.stroke();g.strokeStyle='rgba(120,150,176,.5)';g.lineWidth=.3;g.stroke()}g.restore()}
   if(l.land>.05){g.save();g.rotate(-G.an);g.globalAlpha=min(1,l.land*1.1);const cx=(G.tx-G.bx)*.62+cl(l.lx||0,-6,6)*.35,cy=(G.ty-G.by)*.62;g.beginPath();g.ellipse(cx,cy,w*1.15,w*.62,0,0,7);g.fillStyle='rgba(244,249,253,.92)';g.fill();g.strokeStyle='rgba(118,148,176,.7)';g.lineWidth=.5;g.stroke();g.beginPath();g.ellipse(cx,cy+.4,w*.62,w*.28,0,0,7);g.fillStyle='rgba(170,194,216,.65)';g.fill();g.restore()}
   if(l.poke>.05){g.globalAlpha=min(1,l.poke*1.2);const x=len*l.px;g.strokeStyle='#0F2416';g.lineWidth=.95;g.beginPath();for(const a of[-.75,0,.75]){g.moveTo(x-1.4,0);g.lineTo(x-1.4+cos(a)*3.6,sin(a)*3.6*fl)}g.stroke();g.strokeStyle='rgba(240,247,252,.8)';g.lineWidth=.35;g.stroke()}
   g.restore()}
  // 叶边一点霜
  g.globalAlpha=.55*(1-dk*.5)*(1-.7*l.f);g.strokeStyle='#EAF3F8';g.lineWidth=.6;g.beginPath();g.moveTo(len*.6,-w*1.02*fl);g.quadraticCurveTo(len*.86,-w*1.02*fl,len*1.0,-w*.36*fl);g.stroke();g.globalAlpha=1;g.restore();
  // 叶子上的雪：顺着叶子搁在朝上的那面
  if(l.s>.05){const k=min(1,l.s),n=9,U=[],D=[],tk=min(4.4,1.2+len*.14)*k**.75,u0=mix(.62,.34,k),face=l.q<0?.5:.12;for(let i=0;i<=n;i++){const v=i/n,u=mix(u0,1.03,v),e=sqrt(max(0,1-(2*v-1)**2)),x=mix(G.bx,G.tx,u),y=mix(G.by,G.ty,u),ww=w*fl*(u<.75?1:.72);U.push([x,y-ww*.45*k*e-tk*e]);D.push([x,y+ww*face*k*e])}const pt=(A,B)=>{g.beginPath();g.moveTo(...A[0]);for(let i=1;i<=n;i++)g.quadraticCurveTo(A[i-1][0],A[i-1][1],(A[i-1][0]+A[i][0])/2,(A[i-1][1]+A[i][1])/2);g.lineTo(...A[n]);for(let i=n-1;i>=0;i--)g.lineTo(...B[i]);g.closePath()};pt(U,D);g.strokeStyle='rgba(88,116,152,.8)';g.lineWidth=.8;g.stroke();g.fillStyle='#FAFCFE';g.fill();const M=U.map((p,i)=>[p[0],mix(p[1],D[i][1],.6)]);pt(M,D);g.fillStyle='rgba(188,207,228,.75)';g.fill()}}
 g.restore()}
return{K,own,geo,land,tread,step,draw,shake,hit,load(v){const s=sp();if(s)for(const l of own(s))l.s=v*(.55+.6*l.h)},stat(){const s=sp();if(!s)return null;const L=own(s);return{snow:L.reduce((a,l)=>a+l.s,0)/L.length,flat:L.reduce((a,l)=>a+l.f,0)/L.length}}}})();
