// ================== 草地（夏）：一丛丛单独的草，每片叶子自己弯 ==================
// 世界端只管每丛几个数：g 长了多少、b 弯多少、fl 压倒多少、e 被吃掉多少。画的时候按颜色成批画，一屏两千多片也不卡。
// 长法：lo(x) 是地势，低的地方先冒，再连成片；淋过雨的地方（wet）更密。
const Turf=(()=>{const{sin,cos,PI,abs,min,max,sqrt,floor}=Math,cl=(v,a=0,b=1)=>min(b,max(a,v)),mix=(a,b,u)=>a+(b-a)*u,ez=u=>{u=cl(u);return u*u*(3-2*u)},hs=Gs.hs;
const K={high:2.5,dens:.66,bend:1,up:12,wither:1500,delay:.2};let fallOn=0,deep=()=>0,rainAt=()=>0;const DC=['y0','y1','y3','y2'],dk=(q,dy)=>{const v=dy*1.28-q.h1;return v<=0?-1:v<.07?0:q.h2<.55?1:q.h2<.8?2:3};
// 枯黄：一片草叶一种颜色，枯多少看变了几片。没枯死前下过雨，那一片就多撑一阵（K.delay 份），不返青。枯死的草泡在积水里就塌了、颜色变深（sog 塌了多少，wt 还多湿），干了也不再立起来
function wilt(o,d,pace){const r=rainAt(o.x)>.05;if(r&&o.dy<1)o.dl=K.wither*K.delay;if(!r){if(o.dl>0)o.dl-=d*pace;else o.dy=min(1,(o.dy||0)+d*pace/K.wither*(.75+.5*hs(o.id,31)))}if(deep(o.x)>1&&o.dy>.5){o.sog=min(1,(o.sog||0)+d/14);o.wt=1}else if(o.wt>0)o.wt=max(0,o.wt-d*pace/600);if(o.sog>0){o.fl=max(o.fl,o.sog*.93);o.ft=5;if(!o.fdS){o.fdS=1;o.fd=hs(o.id,77)<.5?-1:1}}}
let W=0,H=0,T=[],C=0,fade=0,wet=[],BF=[],tt=0,lumps=()=>[],low=()=>1,plants=()=>0,body=()=>null;
const lo=x=>cl(.5+.32*sin(x*.0131+1.7)+.2*sin(x*.031+.4)+.1*sin(x*.083)),hiOf=x=>.82+.38*(.5+.5*sin(x*.021+1)*cos(x*.0083)),wetAt=x=>wet.reduce((m,w)=>max(m,w[2]*(1-ez((abs(x-w[0])-w[1]*.6)/(w[1]*.4)))),0);
// 养分：积过水的地方（中间最足）、淋过雨的地方、乌鸦屎周围。k 慢慢涨到 to，之后很慢地退
const bfAt=x=>{let s=0;for(const b of BF){const q=(x-b.x)/b.r;if(abs(q)<1)s+=b.k*(1-q*q)}return min(1.25,s)};
function feed(x,r,to,rate=.02){const o=BF.find(b=>abs(b.x-x)<min(b.r,r)*.5&&abs(b.r-r)<r*.5);if(o){o.to=min(1,o.to+to*.6);o.r=max(o.r,r);o.rate=rate;o.hold=900}else BF.push({x,r,k:0,to,rate,hold:900});if(BF.length>40)BF.shift()}
function init(w,h){W=w;H=h;T=[];for(const[ly,st]of[[0,4.1],[1,4.7]])for(let x=1,i=0;x<w;x+=st,i++){const id=i+(ly?3000:0),X=x+hs(id,2)*3.4;T.push({x:X,ly,id,rk:hs(id,5),g:0,b:0,v:0,fl:0,fd:1,ft:0,fr:1,e:0,th:0,hg:hiOf(X)*(.86+.28*hs(id,6)),L:blades(id)})}}
const blades=id=>{const n=5+floor(hs(id,1)*4),L=[];for(let j=0;j<n;j++){const u=(j+.5)/n*2-1+(hs(id,j+9)-.5)*.4;L.push({x:u*2.7,a:-PI/2+u*.55+(hs(id,j+20)-.5)*.32,l:(.72+.5*hs(id,j+30))*(1+.18*abs(u)),w:.5+.3*hs(id,j+40),c:hs(id,j+50)*(.4+abs(u))*1.1,k:floor(hs(id,j+70)*2),h1:hs(id,j+110),h2:hs(id,j+120),gn:0})}return L};
function step(d,t,wind,pace=1){if(fallOn)for(const o of T)wilt(o,d,pace);for(const b of BF){if(b.k<b.to&&b.hold>0)b.k=min(b.to,b.k+b.rate*d*pace);else if((b.hold-=d*pace)<0)b.to=b.k=b.k-d*pace/1200}BF=BF.filter(b=>b.k>0||b.hold>0);for(const o of T){const bf=fallOn?0:bfAt(o.x);o.bf=(o.bf||0)+(bf-(o.bf||0))*min(1,d*2);const den=K.dens+(1-K.dens)*max(wetAt(o.x),min(1,bf*1.25)),on=o.rk<den,tg=on?ez((C*1.45-lo(o.x)*.92-o.rk*.12)/.34):0;o.g+=cl(tg-o.g,-d*.35*pace,d*.35*pace*(1+bf)/(C<1?1:14));
 // 前排的草给身子让路：往两边歪
 {let q=9;if(o.ly)for(const c of body()||[]){const z=(o.x-c[0])/c[1];if(abs(z)<abs(q))q=z}let m=abs(q)<1?cl((1-abs(q))*2.4):0,nr=0;for(const c of lumps()){const z=(o.x-c.x)/c.r;if(abs(z)<1.35&&c.k>0){const v=c.k*cl((1.35-abs(z))*2);if(v>m){m=v;q=z}if(c.bare)nr=max(nr,c.k*cl((1.05-abs(z))*4))}}o.nr=(o.nr||0)+(nr-(o.nr||0))*min(1,d*3);o.pt=(o.pt||0)+(m-(o.pt||0))*min(1,d*7);if(m>.05)o.pd=q>=0?1:-1}
 o.v+=((wind(o.x,t)*K.bend-o.b)*95-o.v*7.5)*d;o.b+=o.v*d;
 // 压倒：先趴一会儿，再慢慢立起来，最后轻轻弹一下
 if(o.fl>0){if((o.ft-=d)<0){const w=o.fl;o.fl=max(0,o.fl-d/(K.up*o.fr*.55)*(.35+.9*(1-o.fl)));if(w>.02&&o.fl<=.02){o.fl=0;o.v-=o.fd*.9*o.fr**.5}}}
 // 啃过的先秃着，过几分钟再慢慢长回来
 if(o.hold)o.rs=200;else if((o.e>0||o.th>0)&&!fallOn){if(o.rs>0)o.rs-=d*pace*(1+2*bf);else{const q=d*pace/420*(1+2*bf);o.e=max(0,o.e-q);o.th=max(0,o.th-q)}}o.hold=0}}
// k 压多平（壳 1，蜗牛身子一半），fr 恢复得多快（1 = K.up 秒，越小越快）
const press=(x,r,dir,k=1,fr=1,q=.7)=>{for(const o of T)if(abs(o.x-x)<r&&o.fl<=k+.01){o.fl=min(k,o.fl+(k-o.fl)*q);o.fd=dir;o.fr=fr;o.ft=K.up*fr*(.25+.35*hs(o.id,8));o.b*=.3;o.v=0}};
const kick=(x,r,v)=>{for(const o of T){const q=abs(o.x-x);if(q<r)o.v+=v*(1-q/r)*(o.x<x?-1:1)}};
// 蜗牛啃：bare 啃光，short 矮一截，thin 稀疏。u 0–1 是这一口吃到几成
const EAT={bare:[.96,.95],short:[.7,.1],thin:[.12,1]};
const graze=(x,r,mode,u,d)=>{const[A,B]=EAT[mode];for(const o of T)if(abs(o.x-x)<r){const j=.9+.14*hs(o.id,12);o.hold=1;o.e=max(o.e,min(.96,A*j)*u);o.th=max(o.th,min(1,B*j)*u);o.v+=sin(u*40+o.id)*1.1*d*8}};
const near=(x,ly=1)=>T.reduce((m,o)=>o.ly==ly&&o.g>.6&&o.e<.4&&o.th<.4&&!o.hold&&(!m||abs(o.x-x)<abs(m.x-x))?o:m,null);
const top=x=>{let s=0,n=0;for(const o of T)if(abs(o.x-x)<9){s+=(o.dy>.02?1-o.L.reduce((m,q)=>m+q.gn,0)/o.L.length:1)*K.high*5*o.hg*o.g*(1+.75*(o.bf||0))*(1-o.e)*(1-o.th*.6)*(1-o.fl*.8);n++}return n?s/n*(T.length?min(1,n/3):0):0};
// ---------- 画 ----------
const COL=[[['#4C8537','#2A541D','#86B566','#3F6E2E'],['#5E9A3C','#33611F','#9CC874','#4D7F33']],[['#79B24A','#3F7326','#B4D98A','#93B566'],['#94C45C','#50842F','#CBE6A2','#A5C474']]];
for(const[i,k]of[[0,.82],[1,1]])for(const n of[...DC,...DC.map(v=>v+'w')]){const wk=n.length>2?.6:1,c=Gs.C[n.slice(0,2)],m=h=>'#'+[1,3,5].map(j=>Math.round(parseInt(h.slice(j,j+2),16)*k*wk).toString(16).padStart(2,'0')).join('');COL[i].push([m(c[0]),m(c[2]),m(c[3]),m(c[1])])}const NC=10;
function draw(g,ly,x0=0,x1=1e9){const N=3,E=[],F=[],R=[];for(let i=0;i<N*NC;i++){E.push(new Path2D);R.push(new Path2D)}const al=1-fade;if(al<=0)return;
 for(const o of T){if(o.ly!=ly||o.g<.03||o.x<x0-14||o.x>x1+14)continue;const sh=ly?1-.5*plants(o.x):1,hh=K.high*5*o.hg*(ly?.84:1)*o.g*sh*(1+.75*(o.bf||0))*(1-(o.nr||0))*low(o.x),z=o.id%N;
  const pt=o.pt>.01?ez(o.pt):0,pd=o.pd||1;for(const q of o.L){let l=hh*q.l*(1-.36*pt),cut=0;if(o.e>0){const m=max(.1,1-o.e*(.86+.2*hs(o.id,q.k+q.x)));cut=m<.97;l*=m}const dd=o.dy>0?dk(q,o.dy):-1,cc=dd<0?q.k:2+dd+(o.wt>.12?4:0);if(q.gn>0)l*=1-q.gn;if(dd>0)l*=.94;if(o.th>0&&hs(o.id*3.1,q.a*7)<.8){l*=1-.95*o.th;cut=1}if(l<.5)continue;const s=q.x>=0?1:-1,fa=o.fd>0?-.14-.22*hs(o.id,q.w):-PI+.14+.22*hs(o.id,q.w),f=ez(o.fl)*.95,a=mix(q.a+o.b*.75+pd*pt*.62,fa,f),a2=mix(q.a+o.b*1.7+s*q.c*(dd>0?1.3:1)*(1-pt*.6)+pd*pt*1.05,fa+.04*o.fd,f),x=o.x+q.x,y=H+.6,mx=x+cos(a)*l*.5,my=y+sin(a)*l*.5,tx=mx+cos(a2)*l*.52,ty=min(H+.2,my+sin(a2)*l*.52),w=q.w*min(1,.4+o.g*.6),nx=-sin(a),ny=cos(a),p=E[z*NC+cc],r=R[z*NC+cc];
   if(cut){const nx2=-sin(a2)*w*.75,ny2=cos(a2)*w*.75;p.moveTo(x-nx*w*.6,y-ny*w*.6);p.quadraticCurveTo(mx-nx*w*1.1,my-ny*w*1.1,tx-nx2,ty-ny2);p.lineTo(tx+nx2,ty+ny2);p.quadraticCurveTo(mx+nx*w*1.1,my+ny*w*1.1,x+nx*w*.6,y+ny*w*.6)}
   else{p.moveTo(x-nx*w*.6,y-ny*w*.6);p.quadraticCurveTo(mx-nx*w*1.45,my-ny*w*1.45,tx,ty);p.quadraticCurveTo(mx+nx*w*1.45,my+ny*w*1.45,x+nx*w*.6,y+ny*w*.6)}p.closePath();
   r.moveTo(x,y);r.quadraticCurveTo(mx,my,mix(mx,tx,.8),mix(my,ty,.8))}}
 g.save();g.globalAlpha=al;g.lineJoin='round';g.lineCap='round';for(let i=0;i<N*NC;i++){const c=COL[ly][i%NC],G=g.createLinearGradient(0,H,0,H-4.5);G.addColorStop(0,c[3]);G.addColorStop(1,c[0]);g.strokeStyle=c[1];g.lineWidth=.44;g.stroke(E[i]);g.fillStyle=G;g.fill(E[i]);g.strokeStyle=c[2];g.lineWidth=.17;g.stroke(R[i])}g.restore()}
return{K,init,step,draw,press,kick,graze,near,top,lo,rain:(x,w)=>wet.push([x,w,1]),dry(){wet=[];BF=[]},feed,bfAt,get BF(){return BF},tap(x,v){for(const o of T)if(abs(o.x-x)<4)o.v+=v},get C(){return C},set C(v){C=v},get fade(){return fade},set fade(v){fade=v},set plants(f){plants=f},set autumn(v){fallOn=v;if(!v)for(const o of T){o.dy=o.dl=0;for(const q of o.L)q.gn=0}},set deep(f){deep=f},set rainAt(f){rainAt=f},set body(f){body=f},set lumps(f){lumps=f},set low(f){low=f},get T(){return T},full(){C=1;for(const o of T){o.e=o.fl=o.th=0;o.g=o.rk<K.dens+(1-K.dens)*wetAt(o.x)?1:0}},bare(){C=0;for(const o of T)o.g=o.e=o.fl=o.th=0}}})();
