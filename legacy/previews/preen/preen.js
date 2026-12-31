const DEF={puff:70,hz:13,str:3,sd:1,flake:100,puf:100,op:42,sc:9,neck:64,joy:100,speed:1,zoom:2.8},Q={...DEF};
const SD=[['puff','理毛时羽毛蓬多少',20,130,5,v=>v+'%'],['hz','小口啃多快',6,22,1,v=>'每秒 '+v+' 下'],['str','理几处',1,5,1,v=>v+' 处左右'],['sd','理得多慢',.5,2,.1,v=>'× '+v.toFixed(1)],['sc','挠头多快',4,14,1,v=>'每秒 '+v+' 下'],['puf','蓬开时弹多大',0,250,10,v=>v+'%'],['op','羽管多实（越小越透）',10,100,2,v=>v+'%'],['flake','碎屑多少',30,250,10,v=>v+'%'],['speed','播放速度',.2,2,.1,v=>'× '+v.toFixed(1)],['zoom','画面放大',1,4.5,.1,v=>v.toFixed(1)+' 倍']];
try{const o=JSON.parse(localStorage.getItem('preen4')||'{}');for(const k in DEF)if(typeof o[k]===typeof DEF[k]&&k!=='speed')Q[k]=o[k]}catch{}
const save=()=>{try{localStorage.setItem('preen4',JSON.stringify(Q))}catch{}};
q('sl').innerHTML=SD.map(d=>`<label for="${d[0]}"><span>${d[1]}</span><output id="${d[0]}o"></output><input id="${d[0]}" type="range" min="${d[2]}" max="${d[3]}" step="${d[4]}"></label>`).join('');
const sync=()=>{for(const d of SD){q(d[0]).value=Q[d[0]];q(d[0]+'o').textContent=d[5](Q[d[0]])}};for(const d of SD)q(d[0]).oninput=e=>{Q[d[0]]=+e.target.value;if(d[0]=='zoom')fit();PIN.op=Q.op/100;sync();save()};
let snap=null,ww=400,hh=180,run=!matchMedia('(prefers-reduced-motion: reduce)').matches,msg='',seq=[],only='';
const cT=1e9;PIN.op=Q.op/100;
/*POSE*/
const pick=a=>a[Math.random()*a.length|0];
// ───── 碎屑
let FK=[],TB2=[];const tube=(x,y,L)=>TB2.push({x,y,L,a:rnd(150,210),w:rnd(-260,260),vx:rnd(-16,16),vy:-14,l:0,t:0});
const flake=(x,y,N)=>{let c=N*Q.flake/100;c=Math.floor(c)+(Math.random()<c%1);for(let i=0;i<c;i++)if(FK.length<90)FK.push({x:x+rnd(-1.5,1.5),y:y+rnd(-1.5,1.5),vx:rnd(-26,26),vy:rnd(-34,6),r:rnd(.8,1.9),a:rnd(0,360),w:rnd(-300,300),p:rnd(0,6),t:0,l:0})};
function flakeStep(d){for(const f of FK){f.t+=d;if(f.l){f.l+=d/5;continue}f.vy+=(24-f.vy)*2.2*d;f.vx*=1-1.8*d;f.x+=(f.vx+11*sin(f.t*3.1+f.p))*d;f.y+=f.vy*d;f.a+=f.w*d*(.4+.6*Math.abs(cos(f.t*3.1+f.p)));if(f.y>=GY-.6){f.y=GY-.6;f.l=.001}}FK=FK.filter(f=>f.l<1);for(const f of TB2){if(f.l){f.l+=d/7;continue}f.vy+=(90-f.vy)*2*d;f.x+=f.vx*d;f.y+=f.vy*d;f.a+=f.w*d;if(f.y>=GY-1){f.y=GY-1;f.a=0;f.l=.001}}TB2=TB2.filter(f=>f.l<1)}
const flakes=()=>TB2.map(f=>`<g transform="translate(${n(f.x)} ${n(f.y)}) rotate(${n(f.a)})" opacity="${(f.l>.6?(1-f.l)/.4:1).toFixed(2)}"><rect x="${n(-f.L/2)}" y="-.95" width="${n(f.L)}" height="1.9" rx=".7" fill="#E9ECF2" fill-opacity=".8" stroke="#A3ABBD" stroke-width=".3"/></g>`).join('')+FK.map(f=>`<path d="M-1 0Q-.4 -.62 .5 -.42L1 .1Q.2 .6 -.6 .4Z" transform="translate(${n(f.x)} ${n(f.y)}) rotate(${n(f.l?0:f.a)}) scale(${n(f.r)} ${(f.r*(f.l?.5:.95)).toFixed(2)})" fill="#F4F3EE" stroke="#A9AFBC" stroke-width=".22" opacity="${(f.l>.6?(1-f.l)/.4:1).toFixed(2)}"/>`).join('');
// ───── 头转到背后，嘴尖够到 (x,y)：挑脖子最舒服的转角
const rb=(R,y=180)=>{const c=cos(y/DEG);return rot2([64*c,14],R/DEG)};
function back(x,y,o={}){let b=1e9,r=null;for(let R=o.lo??-78;R<=(o.hi??24);R+=2){const v=rb(R),h=[x-v[0],y-v[1]],px=o.px??26,py=o.py??-107,d=Math.hypot(h[0]-16,h[1]+84),c=(h[0]-px)**2+1.3*(h[1]-py)**2+(d>Q.neck?(d-Q.neck)**2*30:0)+(d<24?(24-d)**2*20:0)+(R+(o.R??38))**2*.35;if(c<b){b=c;r=[h[0],h[1],R]}}return r}
// 把“从现在的站姿到够背后”的过程拆开：先转头再低下去
const setH=(s,h,k,o={})=>{const t=cl(k);s.ps=180*ease(t*1.25);const m=ease(t),u=sin(PI*m);s.hc=[mix(36,h[0],m),mix(-110,h[1],m)-7*u];s.R=mix(0,h[2],ease((t-.25)/.75))};
const TO=.55,BK2=.5;// 过去、回来
// 折起的翅膀上第 i 根：根、方向（画在 fold 的坐标里）；转到身体坐标
const DW=Math.atan2(-1,.44),WF=i=>i<6?{b:[-16+i*.8,-37-i*2.6],th:DW-.07+i*.035,L:64-i*5,w:7.5}:{b:[2+(i-6)*.6,-37-(i-6)*5.4],th:DW-.17+(i-6)*.06,L:47+(i-6)*1.2-(i-6)**2*.35,w:9.5};
const wpt=(s,b,th,l,up=0,off=0)=>{const a=th-up/DEG,x=b[0]+sin(a)*l-cos(a)*off-20,y=b[1]+cos(a)*l+sin(a)*off+74,r=(s.lift||0)/DEG;return bodyP(s,[20+x*cos(r)-y*sin(r),-74+x*sin(r)+y*cos(r)])};
const bodyP=(s,p)=>{const A=s.th/DEG,x=p[0]-5,y=p[1]+36;return[5+x*cos(A)-y*sin(A),-36+x*sin(A)+y*cos(A)]};
const tpt=(s,i,l,up=0,off=0)=>{const tr=bodyP(s,[-34,-41]),u=(i-4)/4,a=(155+s.th-s.tt+s.tail+up)/DEG+u*s.ts/DEG/2;return[tr[0]-sin((155+s.th-s.tt+s.tail)/DEG)*u*7+cos(a)*l-sin(a)*off,tr[1]+cos((155+s.th-s.tt+s.tail)/DEG)*u*7+sin(a)*l+cos(a)*off]};
const nib=t=>.5-.5*cos(t*Q.hz*2*PI);
const fl=(s,k=1)=>{s.pf=Q.puff/100*k};
const spring=t=>t<0?1:Math.exp(-t*7)*cos(t*30);
// 起手：把毛蓬开
const fluff=()=>J(.7,(u,t,s)=>{msg='先把羽毛蓬松开';body(s,UP);fl(s,ease(u));s.th+=1.2*sin(t*40)*sin(PI*u);s.ts+=8*sin(PI*u)});
const glance=()=>J(rnd(1.1,1.7),(u,t,s)=>{msg='停一下，看看四周';body(s,UP);fl(s,1);const y=sin(PI*cl((u-.1)/.8)*2);s.ps=y>0?-50*y:-64*y;s.ex=.4});
// 1 胸口：羽毛不动，嘴尖埋进去原地小口啃，抬一下，换个地方
const chest=()=>{const N=Q.str+1,one=Q.sd,D=TO+N*one+BK2,pts=Array.from({length:N},(_,i)=>[47-rnd(0,3),-76+((i*7)%19)]);return J(D,(u,t,s)=>{msg='理胸口：嘴尖埋进毛里，原地小口啃';const at=(p,R)=>{const v=rot2(BK,R/DEG);return{P:-5,x:p[0]-v[0],y:p[1]-v[1],R}};let c;const tt=t-TO,i=Math.max(0,Math.min(N-1,Math.floor(tt/one))),w=cl((tt-i*one)/one),R0=99;
 if(tt<0)c=lerp(UP,at([pts[0][0]+5,pts[0][1]-5],R0),ease(t/TO));else if(tt<N*one){const a=pts[i],b=pts[Math.min(N-1,i+1)],in1=ease(w/.16)*(1-ease((w-.84)/.16)),k=ease((w-.84)/.16);c=at([mix(a[0],b[0],k)+5*(1-in1)+.7*in1*sin(t*Q.hz*3.1),mix(a[1],b[1],k)-5*(1-in1)],R0+3*in1*sin(t*7));s.k=(.03+.13*nib(t))*in1}else c=lerp(at([pts[N-1][0]+5,pts[N-1][1]-5],R0),UP,ease((tt-N*one)/BK2));body(s,c);fl(s,1.15);s.ll=.3;s.ey=.4})};
// 2 翅膀、尾巴，一根分六步：①回头够到根部 ②咬住根部啃几下 ③往外啃到脖子够不着 ④嘴留条缝把羽毛卡住 ⑤抬头，羽毛从缝里滑过去 ⑥滑到尖，弹回去
const HB=(R)=>rot2([-55,12],R/DEG);// 羽毛卡在嘴里的位置（离嘴尖一点）
function hold(x,y,o){let b=1e9,r=null;for(let R=o.lo??-70;R<=(o.hi??12);R+=2){const v=HB(R),h=[x-v[0],y-v[1]],d=Math.hypot(h[0]-16,h[1]+84),c=(h[0]-o.px)**2+(h[1]-o.py)**2+(d>Q.neck?(d-Q.neck)**2*30:0)+(d<24?(24-d)**2*20:0)+(R-o.R)**2*.3;if(c<b){b=c;r=[h[0],h[1],R]}}return r}
// 弯着的羽毛中线：根 A 朝 a0 出去，经过嘴 B（离根 l），剩下的一截顺势拖着
function fcurve(A,a0,L,B,l){const d=[cos(a0),sin(a0)],c=Math.hypot(B[0]-A[0],B[1]-A[1]),C=[A[0]+d[0]*c*.55,A[1]+d[1]*c*.55],o=[];for(let i=0;i<=9;i++){const u=i/9,v=1-u;o.push([v*v*A[0]+2*u*v*C[0]+u*u*B[0],v*v*A[1]+2*u*v*C[1]+u*u*B[1]])}
 const n0=Math.max(0,(1-l)*L);if(n0>1){let a=Math.atan2(B[1]-C[1],B[0]-C[0]),x=B[0],y=B[1],df=((a0-a+3*PI)%(2*PI))-PI;for(let i=1;i<=6;i++){a+=df*.09;x+=cos(a)*n0/6;y+=sin(a)*n0/6;o.push([x,y])}}return o}
const straight=(A,a,L,b=0)=>Array.from({length:12},(_,i)=>{const l=i/11;return[A[0]+cos(a)*L*l-sin(a)*b*l*l*L,A[1]+sin(a)*L*l+cos(a)*b*l*l*L]});
const TS=.86;// 尾巴往这边转过来，看着短一点
const tailPose=(s,e)=>{body(s,{...UP,P:mix(-2.5,3,e)});s.tail+=50*e;s.ts=mix(14,58,e);s.tl=mix(1,TS,e)};
const rootOf=(s,k,i)=>{if(k=='w'){const f=WF(i),A=wpt(s,f.b,f.th,0),Z=wpt(s,f.b,f.th,f.L);return{A,a:Math.atan2(Z[1]-A[1],Z[0]-A[0]),L:f.L,w:f.w}}const L=82*(s.tl||1),A=tpt(s,i,0),Z=tpt(s,i,L);return{A,a:Math.atan2(Z[1]-A[1],Z[0]-A[0]),L,w:12.5}};
const wingP=()=>draws([0,2,4,1,3].sort(()=>Math.random()-.5).slice(0,Math.max(1,Q.str-1)),'w'),tailP=()=>draws([5,3,6].slice(0,Math.max(1,Math.min(3,Q.str-1))),'t');
function draws(L,k){const z=Q.sd,S=[.3,.5*z,.6*z,.18,.85*z,.4],one=S.reduce((a,b)=>a+b,0),N=L.length,D=TO+N*one+BK2,nm=k=='w'?'翅膀':'尾巴',TX=['回头够到根部','咬住根部，小口啃','一点点往外啃','脖子够不着了，嘴留条缝卡住羽毛','抬头，羽毛从嘴缝里滑过去','滑到尖，松开弹回去'];
 const l0=k=='w'?.3:.2,l1=k=='w'?.48:.4,near=k=='w'?{px:24,py:-106,R:-34}:{px:12,py:-104,R:-26},far=k=='w'?{px:30,py:-124,R:-14}:{px:20,py:-128,R:-6};let last=null;
 return J(D,(u,t,s)=>{const e=Math.min(ease(t/TO),ease((D-t)/BK2)),tt=t-TO;if(k=='w'){body(s,{...UP,P:-1.5});s.lift=-6*e;s.ts+=8*e}else tailPose(s,e);fl(s,1);s.nk=1-(k=='t'?.9:.6)*e;
 const i=Math.max(0,Math.min(N-1,Math.floor(tt/one)));let r=Math.max(0,tt-i*one),st=0;while(st<5&&r>=S[st]){r-=S[st];st++}const v=cl(r/S[st]),f=rootOf(s,k,L[i]),on=(l,up=0)=>[f.A[0]+cos(f.a)*f.L*l-sin(f.a)*up,f.A[1]+sin(f.a)*f.L*l+cos(f.a)*up];
 // 滑过去时嘴的终点：在根的斜上方，刚好把羽毛拉直
 const E=k=='w'?[f.A[0]-f.L*.5,f.A[1]-f.L*.78]:[f.A[0]-f.L*.46,f.A[1]-f.L*.82];let B,l=null,o=near,h;s.ey=.5;s.ll=.2;
 const P0=on(l0),P1=on(l1);
 if(st==0){h=hold(P0[0],P0[1]-6*(1-ease(v)),near);s.k=.22*sin(PI*Math.min(1,v*1.1))}
 else if(st==1){h=hold(P0[0],P0[1],near);h[0]+=.8*sin(t*Q.hz*3);s.k=.03+.13*nib(t);l=l0}
 else if(st==2){const g=Math.floor(v*4),w=v*4-g,l2=mix(l0,l1,Math.min(1,(g+ease((w-.45)/.4))/4));B=on(l2);h=hold(B[0],B[1],near);s.k=.03+.13*nib(t);l=l2}
 else if(st==3){h=hold(P1[0],P1[1],near);s.k=mix(.12,.055,ease(v*2));l=l1}
 else if(st==4){const m=Math.pow(ease(v),.95);B=[mix(P1[0],E[0],m),mix(P1[1],E[1],m)-6*sin(PI*m)];l=Math.max(mix(l1,1,Math.pow(v,1.15)),Math.hypot(B[0]-f.A[0],B[1]-f.A[1])/f.L*1.015);const a=hold(P1[0],P1[1],near),b=hold(E[0],E[1],far),R=mix(a[2],b[2],m),hv=HB(R);h=[B[0]-hv[0],B[1]-hv[1],R];s.k=.055+.012*sin(t*60)}
 else{const b=hold(E[0],E[1],far),n1=rootOf(s,k,L[Math.min(N-1,i+1)]),c=i<N-1?hold(n1.A[0]+cos(n1.a)*n1.L*l0,n1.A[1]+sin(n1.a)*n1.L*l0-6,near):b,m=ease((v-.35)/.65);h=b.map((x,q0)=>mix(x,c[q0],m));h[1]-=3*sin(PI*cl(v*2.5));s.k=.1*(1-v)}
 msg=tt<0?'回头':t>D-BK2?'转回来':`理${nm} ${'①②③④⑤⑥'[st]} ${TX[st]}`;
 setH(s,h,e);
 if(tt>0&&t<D-BK2){if(st<5&&l!=null){const v0=HB(s.R),bk=[s.hc[0]+v0[0],s.hc[1]+v0[1]];s.fc={k,w:f.w,pts:st==4?fcurve(f.A,f.a,f.L,B,Math.min(1,l)):straight(f.A,f.a,f.L)};last=null}else if(st==5){const g=Math.exp(-r*6.5)*cos(r*27),a=f.a+(k=='w'?.42:.62)*g;s.fc={k,w:f.w,pts:straight(f.A,a,f.L,.1*g)};if(k=='t')s.tail+=5*g}}})}
// 5 挠头
const scratch=()=>{const D=.45+1.9+.45;return J(D,(u,t,s)=>{msg='单脚站着，用爪子挠头';const e=Math.min(ease(t/.45),ease((D-t)/.45)),a=ease((t-.4)/.1)*ease((D-.4-t)/.1),c=sin(t*Q.sc*2*PI);body(s,lerp(UP,{P:2,x:47,y:-86,R:22},e));fl(s,.9);s.ro=-14*e;s.ps=22*e;s.hc[0]+=.9*c*a;s.hc[1]-=1.1*c*a;s.ll=.85*e;s.tail+=4*e;s.gl=H-3*e;
 const hd=s.hc,ft=[hd[0]-19+3.5*c*a,hd[1]+13+6*c*a],p=t/.45;s.feet=[[BX[0]+2*e,s.gl,0],[mix(BX[1],ft[0],e)+10*sin(PI*e),mix(s.gl,ft[1]+2,e),mix(0,-62+12*c*a,e)]];s.toe=[[0,0],[.25*e,.35*e]];s.leg2=e>.03;s.legk=ease(e*3)})};
// 羽管。第一次：夹住中间往外一拉，远处半截壳像套子一样顺着滑出去，滑过的地方跟着蓬开；后两次：根部一点点咬松，掉一块蓬开一块
const pinRoot=(s,k)=>{const G=PIN.geo[k];if(k=='w'){const A=wpt(s,G.b,G.th,0),Z=wpt(s,G.b,G.th,G.L);return{A,a:Math.atan2(Z[1]-A[1],Z[0]-A[0]),L:G.L}}const L=G.L*(s.tl||1),A=tpt(s,G.i,0),Z=tpt(s,G.i,L);return{A,a:Math.atan2(Z[1]-A[1],Z[0]-A[0]),L}};
function pinStep(d){for(const k of['w','t']){const P=PIN[k],e=P.p>=1?0:PIN.e(P.hold??P.p),o=P.ed;P.ed=e>P.ed?e:P.ed+(e-P.ed)*(1-Math.exp(-d*16));P.pv+=(o-P.ed)*26*Q.puf/100;P.pv+=(-P.pop*520-P.pv*13)*d;P.pop=Math.max(-.25,Math.min(.55,P.pop+P.pv*d))}}
function pinA(k){const P=PIN[k];if(P.p>=1)Object.assign(P,{p:0,lo:0,wb:0,ed:1,pop:0,pv:0});const q0=P.p,first=q0<.45,ST=first?[.35,.55,1,.55]:[.35,2.9,.6],one=ST.reduce((a,b)=>a+b,0),D=TO+one+BK2,near=k=='w'?{px:24,py:-106,R:-34}:{px:12,py:-104,R:-26},far=k=='w'?{px:30,py:-124,R:-14}:{px:20,py:-128,R:-6},q1=first?.5:q0<.7?.78:1,NB=9,e0=.46;let c0=-1,drp=0;
 return J(D,(u,t,s)=>{const e=Math.min(ease(t/TO),ease((D-t)/BK2)),tt=t-TO;if(k=='w'){body(s,{...UP,P:-1});s.lift=-3*e}else tailPose(s,e);fl(s,1);s.nk=1-(k=='t'?.9:.6)*e;let r=Math.max(0,tt),st=0;while(st<ST.length-1&&r>=ST[st]){r-=ST[st];st++}const v=cl(r/ST[st]),f=pinRoot(s,k),on=l=>[f.A[0]+cos(f.a)*f.L*l,f.A[1]+sin(f.a)*f.L*l];let B;s.ey=.6;s.ll=.2;
 if(first){const P1=on(e0),E=k=='w'?[f.A[0]-f.L*.74,f.A[1]-f.L*.52]:[f.A[0]-f.L*.46,f.A[1]-f.L*.82];msg=tt<0?'发现一根羽管：整根细得像筷子':['① 够到羽管中间','② 夹住，轻轻晃两下','③ 往外一拉，远处那截壳滑出去，羽毛跟着蓬开','④ 甩掉空壳'][st];let h;
  if(st<2){B=P1;h=hold(B[0],B[1],near);if(st==1)h[0]+=1.4*sin(v*PI*5);P.wb=st==1?1.8*sin(v*PI*5):0;P.p=0;P.slv=null}
  else if(st==2){const m=Math.pow(ease(v),1.05),l=Math.max(mix(e0,1.02,Math.pow(v,1.2)),0);B=[mix(P1[0],E[0],m),mix(P1[1],E[1],m)-6*sin(PI*m)];const lc=Math.max(Math.min(1,l),Math.hypot(B[0]-f.A[0],B[1]-f.A[1])/f.L*1.015),a=hold(P1[0],P1[1],near),b=hold(E[0],E[1],far),R=mix(a[2],b[2],m),hv=HB(R);h=[B[0]-hv[0],B[1]-hv[1],R];P.hold=.5;P.ed=Math.min(P.ed,e0);P.slv=l;P.p=.5*v;P.wb=0;s.grab=l;
   // 羽毛按嘴的真实位置弯
   s.k0=[lc]}
  else{const b=hold(E[0],E[1],far);h=b;h[1]-=4*ease(v*3);P.slv=null;P.hold=null;P.p=.5;B=E}
  s.k=st==0?.2*sin(PI*v):st==3&&v>.5?.22*sin(PI*cl((v-.5)/.4)):.05;setH(s,h,e);const v0=HB(s.R),bk=[s.hc[0]+v0[0],s.hc[1]+v0[1]];
  if(st==2&&tt>0){const C=fcurve(f.A,f.a,f.L,bk,Math.min(1,s.k0[0]));s.pfc={k,pts:C};const m=C.length;P.ta=Math.atan2(C[m-1][1]-C[m-2][1],C[m-1][0]-C[m-2][0])}
  if(st==3&&t<D-BK2+.05){const g=Math.exp(-r*6.5)*cos(r*27);s.pfc={k,pts:straight(f.A,f.a+(k=='w'?.42:.62)*g,f.L,.1*g)};if(k=='t')s.tail+=4*g;const SLL=PIN.SL*f.L;if(!drp){const a=(P.ta??PI)+.35*ease(v*3)*(k=='t'?-1:-1)+.5*sin(v*38)*ease(v*4);s.tube={x:bk[0]+cos(a)*SLL*.44,y:bk[1]+sin(a)*SLL*.44,a,L:SLL}}if(!drp&&v>.55){drp=1;s.tube=null;const w=L2W(s,bk);tube(w[0],w[1],SLL*S);flake(w[0],w[1],4)}}
 }else{const lo0=k=='w'?.1:.2,ed=P.ed,x=Math.max(lo0,ed-.05-.07*(.5+.5*sin((st==1?v:0)*PI*5))),A=on(x),n1=st==1?Math.floor(v*NB):-1,w=v*NB-n1;P.hold=null;P.slv=null;
  msg=tt<0?'发现没掐完的羽管':['① 够到根部那截壳','② 一口一口咬松，掉一块，蓬开一块','③ '][st];if(st==2)msg=q1>=1?'③ 最后一圈脱落，整根都蓬开了':'③ 又掉了一块，剩下的下次再咬';
  let h=hold(A[0],A[1],near);if(st==1){h[0]+=1.2*sin(w*PI*2);h[1]-=sin(PI*w)}s.k=st==0?.2*sin(PI*v):st==1?.03+.15*Math.max(0,sin(w*PI*2)):.12*(1-v);setH(s,h,e);
  if(st==1){P.lo=Math.min(1,((n1%3)+ease(w*2))/3);P.wb=2.4*P.lo*sin(t*34)*(w<.5?1:.2);const gone=Math.floor(n1/3)+(n1%3==2&&w>.6?1:0);P.p=mix(q0,q1,gone*.27);if(n1!==c0&&w>.6){c0=n1;const z=L2W(s,A);flake(z[0],z[1],n1%3==2?6:1.5)}}
  else if(st==2){P.lo=1-ease(v*4);P.wb=0;P.p=v>.12?(q1>=1?.985:q1):P.p;if(!drp&&v>.12){drp=1;const z=L2W(s,A);flake(z[0],z[1],5);tube(z[0],z[1],3)}}}
 },()=>{P.p=q1;P.lo=0;P.wb=0;P.hold=null;P.slv=null})}
// 收尾猛抖
const rouse=()=>J(1.05,(u,t,s,dt)=>{msg='猛抖一下，把毛理顺';const e=ease(u*6)*ease((1-u)*4),g=c=>ease((u-c)*7)*ease((c+.55-u)*7);body(s,{P:mix(-2.5,5,e),x:mix(36,40,e),y:mix(-110,-104,e),R:mix(0,8,e)});s.gl=H-6*e;s.feet=BX.map((b,i)=>[b+(i?4:-4)*e,s.gl,0]);s.pf=mix(Q.puff/100,1.35,e)*ease((1-u)*5);s.ro=32*g(0)*sin(t*74);s.th+=3.2*g(.12)*sin(t*70);s.tail+=12*g(.3)*sin(t*66);s.ts=mix(14,56,e);s.ll=e;s.lift=8*g(.12)*Math.abs(sin(t*35))});
const stay=(d,m)=>J(d,(u,t,s)=>{msg=m;body(s,UP)});
const ACT={chest,wing:wingP,tail:tailP,scratch,pw:()=>pinA('w'),pt:()=>pinA('t')};
function play(){me.x=ww/2+10;me.y=GY;face=1;job=null;bl0=null;lastJ=null;cur={...UP};if(only){seq=[()=>stay(.4,'站着'),fluff,ACT[only],rouse,()=>stay(.6,'站着')];return}
 const L=['chest','wing','tail','scratch'].sort(()=>Math.random()-.5).slice(0,3);if(PIN.w.p<1)L.splice(L.indexOf('wing')+1||1,0,'pw');else if(PIN.t.p<1)L.push('pt');else{PIN.w.p=0;PIN.t.p=0;L.push('pw')}seq=[()=>stay(.7,'闲着，站一会儿'),fluff];L.forEach((a,i)=>{if(i)seq.push(glance);seq.push(ACT[a])});seq.push(rouse,()=>stay(1.2,'理好了'))}
let lastJ=null,bl0=null,blT=0;
function tick(dt){const d=dt/1000*Q.speed;T+=dt*Q.speed;let s,i=0;while(!job&&seq.length&&i++<8){const j=seq.shift()();if(j){job=j;job.t=0}}if(!job){play();return tick(dt)}
 const j=job;j.t+=d;if(j.t>=j.dur){s=j.step(j.dur,d);job=null;j.end&&j.end()}else s=j.step(j.t,d);
/*BLEND*/
 if(snap&&snap.sx===s.sx){const k=1-Math.exp(-d/.06);s.hc=[mix(snap.hc[0],s.hc[0],k),mix(snap.hc[1],s.hc[1],k)];s.R=mix(snap.R,s.R,k)}
 snap=s;flakeStep(d);pinStep(d)}
function fit(){const r=q('sv').getBoundingClientRect(),z=Math.min(Q.zoom,r.width/130);ww=r.width/z;hh=r.height/z;GY=hh-9;q('sv').setAttribute('viewBox',`0 0 ${ww} ${hh}`);q('fl').setAttribute('d',`M0 ${GY}H${ww}V${hh}H0Z`);me.y=GY;me.x=ww/2+10}
sync();const c1=make(q('a1'));
const mark=()=>document.querySelectorAll('[data-a]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.a==only));
function render(){draw(c1,snap);q('fk').innerHTML=flakes();const m2=msg+`　｜　羽管掐开：翅膀 ${Math.round(PIN.w.p*100)}%，尾巴 ${Math.round(PIN.t.p*100)}%`;if(q('t1').textContent!==m2)q('t1').textContent=m2}
const go=()=>{run=true;q('play').textContent='暂停'};
document.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{only=b.dataset.a;mark();go();play()});q('rs').onclick=()=>{for(const k of['w','t']){Object.assign(PIN[k],{p:0,lo:0,wb:0,ed:1,pop:0,pv:0,slv:null,hold:null})}};q('slow').onclick=()=>{Q.speed=Q.speed<=.35?1:.3;sync()};q('play').onclick=()=>{run=!run;q('play').textContent=run?'暂停':'继续'};
q('cb').onclick=async()=>{try{await navigator.clipboard.writeText('乌鸦理毛参数 '+JSON.stringify(Q));q('cb').textContent='已复制'}catch{q('cb').textContent='复制失败'}setTimeout(()=>q('cb').textContent='复制参数',1500)};
fit();mark();play();new ResizeObserver(()=>{fit();if(snap){tick(1);render()}}).observe(q('sv'));tick(1);if(!run)q('play').textContent='继续';render();
let last=performance.now();function frame(t){requestAnimationFrame(frame);let dt=Math.min(50,Math.max(0,t-last));if(dt<14)return;last=t;if(run){while(dt>0){const d=Math.min(12,dt);tick(d);dt-=d}render()}}requestAnimationFrame(frame);
window.__e={tick,render,Q,fit,run:x=>run=x,PIN,do:(a)=>{only=a;run=false;job=null;bl0=null;lastJ=null;cur={...UP};seq=[ACT[a]]},all:()=>{only='';play()},get:()=>({snap,msg,FK,ww,GY})};
