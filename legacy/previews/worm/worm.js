const DEF={odds:40,snap:10,live:60,stomp:40,len:1,thk:.09,wig:100,sets:3,shake:100,neck:64,joy:100,speed:1,zoom:2.6},Q={...DEF};
const pc=v=>v+'%',SD=[['odds','拽出蚯蚓的几率',0,100,5,pc],['snap','其中拽断的几率',0,100,5,pc],['live','没断的，还活着的几率',0,100,5,v=>v+'%（其余耷拉）'],['stomp','活的，踩住撕开吃的几率',0,100,5,v=>v+'%（其余甩死）'],['len','蚯蚓多长',.7,1.6,.05,v=>v.toFixed(2)+' 厘米'],['thk','蚯蚓多粗',.05,.16,.005,v=>(v*10).toFixed(2)+' 毫米'],['wig','蚯蚓力气多大',30,200,10,pc],['sets','甩几下',1,6,1,v=>v+' 下'],['shake','甩多大劲',40,170,5,pc],['speed','播放速度',.2,2,.1,v=>'× '+v.toFixed(1)],['zoom','画面放大',1,4,.1,v=>v.toFixed(1)+' 倍']];
try{const o=JSON.parse(localStorage.getItem('worm2')||'{}');for(const k in DEF)if(typeof o[k]===typeof DEF[k]&&k!=='speed')Q[k]=o[k]}catch{}
const save=()=>{try{localStorage.setItem('worm2',JSON.stringify(Q))}catch{}};
q('sl').innerHTML=SD.map(d=>`<label for="${d[0]}"><span>${d[1]}</span><output id="${d[0]}o"></output><input id="${d[0]}" type="range" min="${d[2]}" max="${d[3]}" step="${d[4]}"></label>`).join('');
const sync=()=>{for(const d of SD){q(d[0]).value=Q[d[0]];q(d[0]+'o').textContent=d[5](Q[d[0]])}};for(const d of SD)q(d[0]).oninput=e=>{Q[d[0]]=+e.target.value;if(d[0]=='zoom')fit();sync();save()};
let snap=null,ww=400,hh=180,run=!matchMedia('(prefers-reduced-motion: reduce)').matches,msg='',seq=[],only='';var wm='走两步';PIN.w.p=PIN.t.p=1;const cT=1e9;
/*POSE*/
/*WALK*/
/*MOVE*/
// ───── 蚯蚓：身上的位置是固定的（环带长在离头 26%–34%）。力气大、不弹：拽它就缩短变粗往回顶
const NN=22,BKL=49*S,CLA=.27,CLB=.345,GRV=1500;
const WM={hole:0,em:0,q:4,D:0,hx:0,dir:'head',a:0,L0:50,ct:0,bk:null,t:0,stub:0,sq:0};let RP=[],bits=[];
const beakAt=(s,d)=>inBeak(s,1-d/BKL),crumbs=(k,x=WM.hx)=>{for(let i=0;i<k;i++)bits.push({x:x+rnd(-4,4),y:GY-1,vx:rnd(-40,40),vy:-rnd(40,110),r:rnd(.7,1.5),t:0})};
const mkRope=(n,l,s0,o)=>({n,l,s0,a:1,q:0,held:0,foot:null,ac:0,pt:0,p0:0,cut0:0,cut1:0,...o});
// 刚拽出来：地上那段绷着，地下那段还在洞里，被一节节带出来
function pop(len=WM.L0,o={}){const a=WM.bk(0),h=[WM.hx,GY+1],l=WM.L0/(NN-1),D=Math.hypot(a[0]-h[0],a[1]-h[1])||1,N=Math.max(4,Math.round(len/l)+1),n=[];for(let i=0;i<N;i++){const d=Math.max(0,i*l-WM.q),u=d/D,x=u<1?mix(a[0],h[0],u):h[0],y=u<1?mix(a[1],h[1],u):h[1]+(d-D);n.push({x,y,px:x,py:y,in:u>=1})}RP=[mkRope(n,l,0,{held:1,q:WM.q,a:WM.a,...o})];WM.hole=0;crumbs(9)}
function wormStep(d){WM.t+=d;for(const b of bits){b.t+=d;b.vy+=700*d;b.x+=b.vx*d;b.y+=b.vy*d;if(b.y>GY-1){b.y=GY-1;b.vy*=-.2;b.vx*=.6}}bits=bits.filter(b=>b.t<1.4);if(WM.stub>0)WM.stub=Math.max(0,WM.stub-d*26);for(const R of RP)ropeStep(R,d)}
function ropeStep(R,d){const h=.003,l=R.l,N=R.n.length;R.ac+=d;while(R.ac>=h){R.ac-=h;R.pt+=h;const A=R.a*Math.min(1.6,Q.wig/100)*mix(.12,1,ease((R.pt-R.p0-.5)/1.1)),tm=R.pt,pin=R.n.map((p,i)=>R.held&&i*l<=R.q?1:R.foot&&i===R.foot.i?2:0);
 R.n.forEach((p,i)=>{if(pin[i]==1){const b=WM.bk(Math.min(BKL*1.02,R.q-i*l));p.px=p.x;p.py=p.y;p.x+=(b[0]-p.x)*.4;p.y+=(b[1]-p.y)*.4;return}if(pin[i]==2){p.px=p.x=R.foot.x;p.py=p.y=GY-1.6;return}let vx=(p.x-p.px)*.972,vy=(p.y-p.py)*.972;const V=Math.hypot(vx,vy),VM=.62;if(V>VM){vx*=VM/V;vy*=VM/V}p.px=p.x;p.py=p.y;p.x+=vx;p.y+=vy+GRV*h*h;if(p.in){p.x+=(WM.hx-p.x)*.5;if(p.y<GY-2)p.in=0}});
 // 肌肉：慢而有力地卷紧、再使劲蹬直
 R.cu=0;if(A>.01){const sq=Math.sin(tm*2.1+.6),cu=.36*Math.sign(sq)*Math.pow(abs(sq),.5)*(.65+.35*sin(tm*.83+1));R.cu=cu*A;for(let i=1;i<N-1;i++){if(pin[i-1]&&pin[i]&&pin[i+1])continue;const o=R.n[i-1],p=R.n[i],r=R.n[i+1];if(p.in||r.in)continue;const ex=p.x-o.x,ey=p.y-o.y,m=Math.hypot(ex,ey)||1,th=Math.min(1.25,A)*(cu*mix(.5,1.25,i/N)+.2*sin(i*.55-tm*4.6)),c=cos(th),e=sin(th),tx=p.x+(ex*c-ey*e)/m*l,ty=p.y+(ex*e+ey*c)/m*l,g=.17,dx=(tx-r.x)*g,dy=(ty-r.y)*g;if(!pin[i+1]){r.x+=dx;r.y+=dy;r.px+=dx*.55;r.py+=dy*.55}if(!pin[i]){p.x-=dx*.5;p.y-=dy*.5;p.px-=dx*.3;p.py-=dy*.3}}}
 else for(let i=1;i<N-1;i++){if(pin[i])continue;const o=R.n[i-1],p=R.n[i],r=R.n[i+1],mx=(o.x+r.x)/2-p.x,my=(o.y+r.y)/2-p.y;p.x+=mx*.05;p.y+=my*.05}
 for(let it=0;it<9;it++)for(let i=0;i<N-1;i++){const p=R.n[i],r=R.n[i+1],dx=r.x-p.x,dy=r.y-p.y,m=Math.hypot(dx,dy)||1,f=(m-l)/m;if(pin[i]&&pin[i+1])continue;if(pin[i]){r.x-=dx*f;r.y-=dy*f}else if(pin[i+1]){p.x+=dx*f;p.y+=dy*f}else{p.x+=dx*f*.5;p.y+=dy*f*.5;r.x-=dx*f*.5;r.y-=dy*f*.5}}
 R.n.forEach((p,i)=>{if(!pin[i]&&!p.in&&p.y>GY-1.8){p.y=GY-1.8;p.px=mix(p.px,p.x,.35);p.py=p.y}})}}
const hexc=[[126,62,58],[196,116,104],[214,152,138]],colAt=h=>{const c=h<.3?[0,1,2].map(i=>mix(hexc[0][i],hexc[1][i],ease(h/.3))):[0,1,2].map(i=>mix(hexc[1][i],hexc[2][i],ease((h-.3)/.7)));return`rgb(${c.map(Math.round)})`};
// 粗细：头尖，环带最粗，尾巴扁宽
const wdt=h=>{const t=Math.min(1,.34+Math.pow(h*7,.7)*.66)*Math.min(1,.45+Math.pow(Math.max(0,1-h)*14,.6)*.55),r=ease((h-CLA+.012)/.018)*ease((CLB+.012-h)/.018);return t*(1+.1*ease((h-.7)/.2))+.3*r};
// P 中线点，每点带身上的位置（从嘴咬的那头量，厘米画布单位）
function body2(P,M,a,ct,ph,c0,c1){if(P.length<2)return'';const R=[],Z=[];for(let i=0;i<P.length-1;i++){const p0=P[Math.max(0,i-1)],b=P[i],c=P[i+1],e=P[Math.min(P.length-1,i+2)];for(let j=0;j<4;j++){const t=j/4,t2=t*t,t3=t2*t,f=k=>.5*(2*b[k]+(c[k]-p0[k])*t+(2*p0[k]-5*b[k]+4*c[k]-e[k])*t2+(3*b[k]-p0[k]-3*c[k]+e[k])*t3);R.push([f(0),f(1)]);Z.push(mix(M[i],M[i+1],t))}}R.push(P[P.length-1]);Z.push(M[M.length-1]);
 const N=R.length-1,T0=Q.thk*25*ct,hd=z=>{const u=cl(z/WM.L0);return WM.dir=='head'?u:1-u},A=[],B=[];for(let i=0;i<=N;i++){const p=R[Math.max(0,i-1)],r=R[Math.min(N,i+1)],dx=r[0]-p[0],dy=r[1]-p[1],m=Math.hypot(dx,dy)||1,h=hd(Z[i]),bl=(c0&&i<2?.7:1)*(c1&&i>N-2?.7:1),w=T0*wdt(h)*(1+.17*a*sin(Z[i]*.42-ph*6))*bl;A.push([R[i][0]-dy/m*w,R[i][1]+dx/m*w]);B.push([R[i][0]+dy/m*w,R[i][1]-dx/m*w])}
 const F=p=>p[0].toFixed(2)+' '+p[1].toFixed(2);let o=`<path d="M${A.map(F).join('L')}L${B.slice().reverse().map(F).join('L')}Z" fill="#74403C" stroke="#70393A" stroke-width="1.5" stroke-linejoin="round"/>`,rg='',cl2='',hi='';for(let i=0;i<N;i++){const h=hd((Z[i]+Z[i+1])/2),ring=h>CLA&&h<CLB,c=ring?'#EFC3AC':colAt(h),q0=`M${F(A[i])}L${F(A[i+1])}L${F(B[i+1])}L${F(B[i])}Z`;if(ring)cl2+=q0;else o+=`<path d="${q0}" fill="${c}" stroke="${c}" stroke-width=".35"/>`;if(!ring&&i)rg+=`M${F(A[i])}L${F(B[i])}`;if(i>1&&i<N-1)hi+=(hi?'L':'M')+n(R[i][0])+' '+n(R[i][1]-T0*.42)}
 return o+`<path d="${rg}" stroke="#7E3F3C" stroke-width=".4" opacity=".5"/><path d="${hi}" fill="none" stroke="#F7D9CC" stroke-width=".6" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>`+(cl2?`<path d="${cl2}" fill="#EFC3AC" stroke="#EFC3AC" stroke-width=".4"/>`:'')}
function wormDraw(){let o='';if(WM.hole&&WM.bk){const a=WM.bk(0),h=[WM.hx,GY+3],dx=h[0]-a[0],dy=h[1]-a[1],D=Math.hypot(dx,dy)||1,P=[],M=[];for(let i=0;i<4;i++){P.push(WM.bk(WM.q*(1-i/4)));M.push(WM.q*i/4)}for(let i=0;i<=10;i++){const u=i/10,k=sin(PI*u)*(.9*sin(WM.t*31)*WM.st+1.6*WM.back*sin(u*5+WM.t*9));P.push([a[0]+dx*u-dy/D*k,a[1]+dy*u+dx/D*k]);M.push(WM.q+WM.em*u)}if(D>3)o+=body2(P,M,.8+.4*WM.back,WM.ct,WM.t,0,0)}
 if(WM.stub>.4){const h=WM.stub,P=[0,1,2,3].map(i=>[WM.hx+sin(WM.t*26+i)*.5,GY+2-(h+2)*(1-i/3)]);o+=body2(P,P.map((_,i)=>WM.s1+(h+2)*i/3),.6,1.2,WM.t,1,0)}
 for(const R of RP){const P=[],M=[];R.n.forEach((p,i)=>{const z=i*R.l;if(!R.held||R.q-z<BKL*.98){P.push([p.x,p.y]);M.push(R.s0+z)}});o+=body2(P,M,R.a*.9,1+.1*R.a,R.pt,R.cut0,R.cut1)}return o}
const bitsDraw=()=>bits.map(b=>`<circle cx="${n(b.x)}" cy="${n(b.y)}" r="${n(b.r)}" fill="#7d5638" opacity="${cl((1.4-b.t)*3).toFixed(2)}"/>`).join('');
// ───── 拽地面：前半段和程序里的一样
const TXG=66,tors=(P,ox,oy,p)=>{const v=rot2([p[0]-5,p[1]+36],P/DEG);return[5+ox+v[0],-36+oy+v[1]]},REST={P:0,ox:0,oy:0,hc:[36,-110],R:0},lerpP=(a,b,u)=>({P:mix(a.P,b.P,u),ox:mix(a.ox,b.ox,u),oy:mix(a.oy,b.oy,u),hc:[mix(a.hc[0],b.hc[0],u),mix(a.hc[1],b.hc[1],u)],R:mix(a.R,b.R,u)});
function tugP(e,tr,l=0){const P=34-5*e-15*l,ox=1-17*e+tr-4*l,oy=H-6+4*e-tr*.4-3*l,nb=tors(P,ox,oy,[18,-84]),want=mix(31,37,Math.min(1,e)),tx=TXG-28*l,ty=H+3-58*l;let R=60,bd=1e9;for(let a=66-34*l;a<=100;a+=.5){const b=rot2(BK,a/DEG),d=Math.abs(Math.hypot(tx-b[0]-nb[0],ty-b[1]-nb[1])-want)+.004*Math.abs(a-(88-30*l));if(d<bd){bd=d;R=a}}const b=rot2(BK,R/DEG);return{P,ox,oy,hc:[tx-b[0],ty-b[1]],R}}
const setP=(s,p)=>{s.hip=1;s.th=p.P;s.bx=p.ox;s.by=p.oy;s.hc=p.hc.slice();s.R=p.R;cur={P:p.P,x:p.hc[0],y:p.hc[1],R:p.R}};
function tug(kind){const M=kind?4:2+(Math.random()*3|0),pl=[];let e=.9,l0=0;for(let i=0;i<M;i++){const L=i==M-1,d=(kind?1.05:.9)*(L?1.6:rnd(.9,1.1)),l1=kind?[0,.42,.78,1.1][i]:0,c=kind?[0,.16,.42,1.1][i]:0;pl.push([e,d,L?1.1:rnd(.6,.9),l0,l1,c]);l0=c;e+=d+(L?0:.17*rnd(.7,1.3))}const ge=e,g0=.52,up=lerpP(REST,tugP(0,0),.55),tail=WM.dir=='tail',jam=(1-CLB)*Q.len*50+6.4;let done=0,jm=0;
 return J(ge+(kind?1:1.9),(u,b,s)=>{let p,hit=1e9;s.tail=0;s.ex=.4;s.ey=.7;const lk=(a,z,t)=>ease((t-a)/(z-a));
 if(b<g0){msg='低头瞄准';p=lerpP(REST,up,lk(0,.47,b))}else if(b<g0+.13)p=lerpP(up,tugP(0,0),((b-g0)/.13)**2);
 else if(b<ge){let e=0,l=0,k=-1,v=0;pl.forEach(([t1,d,m,a,z,c],i)=>{if(b>=t1){k=i;v=Math.min(1,(b-t1)/d);const y=ease((v-.72)/.16);e=v>=1?0:m*(i==M-1?ease(v/.4):v<.5?ease(v/.5):1-y);l=i==M-1?mix(a,z,ease(v/.5)):v<.72?mix(a,z,ease(v/.55)):mix(z,c,y)}});
  const L=k==M-1,back=kind&&k>0&&!L?ease((v-.7)/.08)*ease((1-v)/.12):0;if(kind&&k>0&&!WM.hole&&!done)Object.assign(WM,{hole:1,L0:Q.len*50,a:1,q:9,em:0,back:0,st:0,hx:L2W({p:[me.x,GY],sx:face,gl:H},[TXG,0])[0]});
  if(kind)e=Math.max(e,l*.6);const sh=e>.4?1:0;p=tugP(e,(sin(b/.021)*1.2+.7*sin(b/.037))*e*sh,l);s.tail=-14*e;s.bw=2*e;s.bl=Math.max(s.bl,.35*e);s.pf=.25*l;
  msg=!kind||k<1?'咬住地面往后拽':back>.3?'蚯蚓使劲往回缩，把头都拽低了':L?(tail?'环带卡在洞口了，憋着劲拔':'憋足劲，往后坐'):k==1?'咦，下面有东西':tail&&k==2?'咬低一点，再来':'扒着土不放，跟它较劲';
  if(WM.hole){const D=Math.hypot(WM.bk(0)[0]-WM.hx,WM.bk(0)[1]-GY-3);WM.D=D;WM.back=back;WM.st=e>.5?1:.2;const want=tail&&k>=2?Math.min(20,Math.max(9,jam-30)):9;WM.q=mix(WM.q,want,.03);let em=D/1.05;if(tail)em=Math.min(em,jam-WM.q);if(tail&&L&&v>.4)em=jam-WM.q;WM.em=em;WM.ct=1+.24*back-.07*(L?1:e);if(tail&&L&&v>.45&&!jm){jm=1;crumbs(6)}if(tail&&jm==1&&v>.72){jm=2;crumbs(4)}}}
 else{const z=b-ge,sn=kind=='snap',A=sn?1.5:1,bk={P:-14*A,ox:-10*A,oy:2,hc:[14-6*(A-1),-116],R:-22*A};if(kind&&!done){done=1;WM.a=kind=='dead'?0:1;if(sn){const cut=WM.q+WM.em*.72;WM.stub=WM.em*.28;WM.s1=cut;pop(cut,{a:.55,cut1:1})}else pop()}
  msg=!kind?'什么都没有，自己往后一仰':sn?'啪，拽断了！往后一个趔趄':WM.a?(tail?'啵！连头一起拔出来了':'啵！拔出来了，还在使劲扭'):'啵！拔出来了，已经耷拉了';p=z<.13?lerpP(tugP(1.1,0,kind?1.1:0),bk,ease(z/.13)):lerpP(REST,bk,Math.exp(-(z-.13)/.26)*cos((z-.13)/.095));if(!kind&&z>.9){p=lerpP(REST,{P:8,ox:0,oy:0,hc:[46,-100],R:22},lk(.9,1.15,z)*(1-lk(1.5,1.75,z)));msg='低头看看，没有就算了'}}
 if(b>=g0+.13)hit=b-g0-.13;if(b>=ge)hit=b-ge;if(hit<.24)s.hit=[hit/.24,TXG];if(hit<.2)s.tail+=5*(1-hit/.2);setP(s,p);if(WM.hole||RP.length)s.k=.07})}
const HOLD={P:-3,x:37,y:-108,R:4},R0=()=>RP[0],GRIP=s=>{if(!(s.k>.07))s.k=.07};
// 蚯蚓一使劲，头跟着被带一下
const drag=s=>{const R=R0();if(R&&R.a>.05){const f=R.cu||0;s.hc[0]+=7*f;s.hc[1]+=5*abs(f);s.R+=13*f;s.th+=2*f}};
const watch=(d,txt,ex=.7)=>{const a={...cur};return J(d,(u,t,s)=>{msg=txt;body(s,lerp(a,HOLD,ease(t/.3)));GRIP(s);drag(s);s.ex=ex;s.ey=.55;s.pf=.25*(R0()?R0().a:0)})};
const shakeJ=(i,M)=>{const a1=i==M-1?0:mix(1,0,Math.pow((i+1)/M,.8))*.9;let a0=1;return J(.98,(u,t,s,dt)=>{const R=R0();if(t<=dt)a0=R.a;msg=['叼紧了猛甩','再甩','还动？接着甩'][Math.min(2,i)];const k=ease(t/.08)*ease((.62-t)/.12),z=sin(t*2*PI*4.2),A=Q.shake/100;body(s,{P:-3+4*k*z*A,x:37+7*k*z*A,y:-107+3*k*abs(z),R:4+25*k*z*A});s.ps=34*k*sin(t*2*PI*4.2+.5)*A;GRIP(s);s.ll=.4*k;s.bw=2.5*k;s.tail+=7*k*z;s.pf=.35*k;s.ex=.5;s.ey=.4;R.a=mix(a0,a1,cl(t/.6));if(t>.65)drag(s)})};
const peek=txt=>J(1.25,(u,t,s)=>{msg=txt;const k=ease(u*5)*ease((1-u)*5);body(s,{...HOLD,R:HOLD.R+7*k,y:-108+3*k});s.ro=36*k;s.ps=20*k;GRIP(s);s.ex=.6;s.ey=.7;s.bl=Math.max(s.bl,.8*sin(PI*cl((u-.55)/.15)))});
// 看洞口：断在地里那截缩回去了
const lookHole=()=>J(1.7,(u,t,s)=>{msg=u<.55?'低头看看洞口，那截早缩回去了':'算了，有半截也行';const k=ease(t/.4)*ease((1.7-t)/.4);body(s,lerp(HOLD,{P:12,x:52,y:-92,R:30},k));s.ro=22*k*sin(t*2.6);GRIP(s);s.ex=.7;s.ey=.9});
// ───── 吃：头往后一甩，食物跟着往嘴里飞，松口；头往前一送，嘴套上去，再咬住
const throwJ=txt=>{let q0=0;const DN={P:0,x:41,y:-103,R:6},UPB={P:-12,x:21,y:-117,R:-34},FW={P:0,x:45,y:-112,R:-20},EN={P:-4,x:36,y:-110,R:-8},a0={...cur};return J(.66,(u,t,s,dt)=>{const R=R0();if(t<=dt&&R)q0=R.q;msg=txt||(t<.27?'头往后一甩':t<.42?'松口，头往前一送，嘴套上去':'咬住');const A=t<.14?lerp(a0,DN,ease(t/.14)):t<.27?lerp(DN,UPB,ease((t-.14)/.13)):t<.41?lerp(UPB,FW,ease((t-.27)/.14)):lerp(FW,EN,ease((t-.41)/.25));body(s,A);s.k=t<.24?.07:t<.3?mix(.07,.62,ease((t-.24)/.06)):t<.38?.62:mix(.62,.07,ease((t-.38)/.06));if(R&&t>.27)R.q=q0+17*ease((t-.27)/.14);s.tail+=6*sin(PI*cl((t-.14)/.27));s.ex=.3;s.ey=-.2})};
const gulp=()=>J(.75,(u,t,s)=>{msg='咽下去';const b={P:-7,x:34,y:-112,R:-22},k=ease(t/.16)*ease((.75-t)/.28);body(s,lerp({P:-4,x:36,y:-110,R:-8},b,k));if(u>.6){const f=ease((u-.6)/.4);body(s,lerp({...cur},UP,f))}const y=sin(PI*cl((t-.18)/.3));s.hc[1]+=3*y;s.gl=H-2.5*y;s.pf=.4*y;s.bl=Math.max(s.bl,.85*y);s.k=.12*(1-ease(t/.12))},()=>{RP.shift()});
const eat=()=>{const j=throwJ();const R=R0();const left=R?(R.n.length-1)*R.l-R.q-17:-9;seq.unshift(left>-2?eat:gulp);return j};
// ───── 踩住，撕开
let ft=null;const FX=37,put2=(s,k,lift=0)=>{s.feet=[[BX[0],H,0],[mix(BX[1],FX,k),H-lift,lift*1.3]]};
const footX=()=>L2W({p:[me.x,GY],sx:face,gl:H},[FX+3,0])[0];
const layDown=()=>{const a={...cur};return J(.75,(u,t,s)=>{msg='低头把它按到地上';body(s,lerp(a,reach(70,H-5),ease(t/.55)));GRIP(s);drag(s);s.ex=.5;s.ey=.8})};
const stamp=()=>J(.62,(u,t,s,dt)=>{const v=t/.3;msg=t<.3?'抬脚':'一脚踩住！';body(s,reach(70,H-5));GRIP(s);const up=sin(PI*cl(v));put2(s,ease(v),18*up);s.th+=-2*up;if(t>=.3&&t-dt<.3){const R=R0(),x=footX(),N=R.n.length,i=Math.round((N-1)*.62);R.foot={i,x:R.n[i].x};R.fx=x;crumbs(3,x)}if(t>.3){const R=R0(),z=(t-.3)/.32;R.foot.x=mix(R.foot.x,R.fx,.2);s.gl=H+1.5*sin(PI*cl(z*2));s.hit=[cl(z),FX]}});
const rip=()=>{let kB=null;return J(2.05,(u,t,s,dt)=>{const T1=1.35,R=R0(),A=reach(70,H-5),B={P:4,x:46,y:-92,R:8};let k;if(t<T1){const p=t/T1*3,i=Math.floor(p),z=p-i;k=mix(i*.3,Math.min(1,i*.3+.42),ease(z/.5))-(i<2?.1*ease((z-.6)/.4):0);msg=i<2?'嘴咬紧往上拽，脚下踩死':'再使劲……';k=cl(k);const av=R.foot?(R.foot.i*R.l-R.q)*1.07:99;for(let g=0;g<60;g++){body(s,lerp(A,B,k));const z=inBeak(s,1);if(k<=0||Math.hypot(z[0]-R.foot.x,z[1]-GY+1.6)<=av)break;k-=.02}kB={...cur};s.th+=1.2*sin(t/.02);s.hc[0]+=.9*sin(t/.021);s.bw=2;s.tail-=8*k}else{const z=t-T1;if(t-dt<T1&&R&&R.foot){const i=R.foot.i,n2=R.n.splice(i+1);const j=R.n[i];RP.push(mkRope([{...j},...n2],R.l,R.s0+i*R.l,{p0:-9,a:R.a*.55,cut0:1,cut1:R.cut1,foot:{i:0,x:R.foot.x}}));R.foot=null;R.cut1=1;R.a*=.45;crumbs(2,j.x)}msg='扯断了！';const b={P:-9,x:27,y:-115,R:-16};body(s,z<.12?lerp(kB,b,ease(z/.12)):lerp(HOLD,b,Math.exp(-(z-.12)/.2)*cos((z-.12)/.1)))}put2(s,1);GRIP(s);s.ex=.5;s.ey=t<T1?.7:.2})};
const keep=f=>()=>{const j=f(),st=j.step;j.step=(t,d)=>{const s=st.call(j,t,d);put2(s,1);const B=RP[1];if(B)B.a*=1-.25*d;return s};return j};
const eatHalf=()=>{const j=keep(()=>throwJ('先吃这半截'))(),R=R0(),left=(R.n.length-1)*R.l-R.q-17;seq.unshift(left>-2?eatHalf:keep(gulp));return j};
const second=()=>J(1.25,(u,t,s,dt)=>{const R=R0(),A=reach(FX+6,H-4);msg=t<.6?'低头，咬住脚下那半截':'松脚，叼起来';const g=.55;if(t<g)body(s,lerp(UP,A,ease(t/.5)));else body(s,lerp(A,HOLD,ease((t-g-.12)/.45)));s.k=t<.4?.3*ease(t/.3):mix(.3,.07,ease((t-.4)/.12));if(t>=g&&t-dt<g&&R){R.held=1;R.q=8;R.foot=null}const b=ease((t-g-.15)/.3);put2(s,1-b,10*sin(PI*b))});
const calm=(d,m)=>J(d,(u,t,s)=>{msg=m;body(s,UP)}),abs=Math.abs;
function play(){Object.assign(WM,{hole:0,em:0,D:0,q:9,a:0,bk:null,stub:0,ct:1,back:0,st:0,L0:Q.len*50,dir:only=='head'?'head':only=='tail'?'tail':Math.random()<.5?'head':'tail'});RP=[];bits=[];job=null;snap=null;bl0=null;lastJ=null;cur={...UP};face=1;me.y=GY;me.x=ww/2-16;const r=p=>Math.random()*100<p,kind=only=='head'||only=='tail'?'shake':only||(!r(Q.odds)?'none':r(Q.snap)?'snap':!r(Q.live)?'dead':r(Q.stomp)?'stomp':'shake');
 seq=[()=>calm(.5,'站着'),()=>tug(kind=='none'?0:kind)];if(kind=='shake')seq.push(()=>watch(1.5,'蚯蚓劲很大，把头拽得一歪一歪'),...Array.from({length:Q.sets},(_,i)=>()=>shakeJ(i,Q.sets)),()=>watch(.5,'不动了'),()=>peek('歪头确认一下'),eat);
 else if(kind=='dead')seq.push(()=>watch(.5,'软塌塌挂着'),()=>peek('歪头看看，不动了'),eat);else if(kind=='snap')seq.push(()=>watch(.6,'嘴里只剩半截'),lookHole,eat);
 else if(kind=='stomp')seq.push(()=>watch(1.1,'还挺有劲，换个办法'),layDown,stamp,rip,eatHalf,second,eat);seq.push(()=>calm(1.2,'接着溜达'))}
let lastJ=null,bl0=null,blT=0;
function tick(dt){const d=dt/1000*Q.speed;T+=dt*Q.speed;let s,i=0;while(!job&&seq.length&&i++<8){const j=seq.shift()();if(j){job=j;job.t=0}}if(!job){if(!seq.length)play();return tick(dt)}
 const j=job;j.t+=d;if(j.t>=j.dur){s=j.step(j.dur,d);job=null;j.end&&j.end()}else s=j.step(j.t,d);
/*BLEND*/
 if(snap&&snap.sx===s.sx&&!/甩|啵|断|松口|咬住$|往后/.test(msg)){const k=1-Math.exp(-d/.03);s.hc=[mix(snap.hc[0],s.hc[0],k),mix(snap.hc[1],s.hc[1],k)]}
 snap=s;WM.bk=d2=>beakAt(s,d2);wormStep(d)}
function fit(){const r=q('sv').getBoundingClientRect(),z=Math.min(Q.zoom,r.width/170);ww=r.width/z;hh=r.height/z;GY=hh-9;q('sv').setAttribute('viewBox',`0 0 ${ww} ${hh}`);q('fl').setAttribute('d',`M0 ${GY}H${ww}V${hh}H0Z`);me.y=GY}
sync();const c1=make(q('a1'));const mark=()=>document.querySelectorAll('[data-m]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m==only));
function render(){draw(c1,snap);q('wo').innerHTML=wormDraw()+bitsDraw();if(q('t1').textContent!==msg)q('t1').textContent=msg}
const go=()=>{run=true;q('play').textContent='暂停'};document.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{only=b.dataset.m;mark();go();play();tick(1)});
q('slow').onclick=()=>{Q.speed=Q.speed<=.35?1:.3;sync()};q('play').onclick=()=>{run=!run;q('play').textContent=run?'暂停':'继续'};
q('cb').onclick=async()=>{try{await navigator.clipboard.writeText('乌鸦拽蚯蚓参数 '+JSON.stringify(Q));q('cb').textContent='已复制'}catch{q('cb').textContent='复制失败'}setTimeout(()=>q('cb').textContent='复制参数',1500)};
fit();mark();play();let w0=innerWidth;new ResizeObserver(()=>{fit();if(innerWidth!==w0){w0=innerWidth;play()}tick(1);render()}).observe(q('sv'));tick(1);if(!run)q('play').textContent='继续';render();
let last=performance.now();function frame(t){requestAnimationFrame(frame);let dt=Math.min(50,Math.max(0,t-last));if(dt<14)return;last=t;if(run){while(dt>0){const d=Math.min(12,dt);tick(d);dt-=d}render()}}requestAnimationFrame(frame);
window.__e={tick,render,Q,fit,run:x=>run=x,play:m=>{only=m||'';mark();play()},get:()=>({snap,msg,W:WM,RP,ww,GY,me})};
