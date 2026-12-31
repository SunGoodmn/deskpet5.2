const DEF={fA:46,fB:110,ang:16,sp:1.5,cone:20,up:85,arc:15,slip:8,lie:14,gapT:2.5,growT:4,neck:64,joy:100,speed:1,zoom:2,Tm:15,sT:30},Q={...DEF};
const SD=[['fA','荡着落多快',20,90,2,v=>(v/50).toFixed(2)+' 厘米/秒'],['fB','转着落多快',50,200,5,v=>(v/50).toFixed(1)+' 厘米/秒'],['ang','左右荡的幅度',4,30,1,v=>v+'°'],['arc','羽毛弯多少',4,30,1,v=>v+'°'],['up','落多少才竖起来',40,220,5,v=>(v/50).toFixed(1)+' 厘米'],['sp','每秒转几圈',.5,4,.1,v=>v.toFixed(1)+' 圈'],['cone','转的时候歪多少',5,40,1,v=>v+'°'],['slip','落地滑多远',0,25,1,v=>(v/5).toFixed(1)+' 毫米'],['sT','慢慢松出来用多久',2,60,1,v=>v+' 秒'],['Tm','拖地最多多久',4,15,1,v=>v+' 秒'],['lie','掉地上躺多久（预览用）',4,40,1,v=>v+' 秒'],['speed','播放速度',.2,2,.1,v=>'× '+v.toFixed(1)],['zoom','画面放大',1,3.5,.1,v=>v.toFixed(1)+' 倍']];
try{const o=JSON.parse(localStorage.getItem('fth3')||'{}');for(const k in DEF)if(typeof o[k]===typeof DEF[k]&&k!=='speed')Q[k]=o[k]}catch{}
const save=()=>{try{localStorage.setItem('fth3',JSON.stringify(Q))}catch{}};
q('sl').innerHTML=SD.map(d=>`<label for="${d[0]}"><span>${d[1]}</span><output id="${d[0]}o"></output><input id="${d[0]}" type="range" min="${d[2]}" max="${d[3]}" step="${d[4]}"></label>`).join('');
const sync=()=>{for(const d of SD){q(d[0]).value=Q[d[0]];q(d[0]+'o').textContent=d[5](Q[d[0]])}};for(const d of SD)q(d[0]).oninput=e=>{Q[d[0]]=+e.target.value;if(d[0]=='zoom')fit();sync();save()};
let snap=null,ww=400,hh=180,run=!matchMedia('(prefers-reduced-motion: reduce)').matches,msg='',seq=[],mode='';var wm='走过去看看';const cT=1e9;PIN.op=.42;Q.wag=70;
/*POSE*/
/*WALK*/
/*MOVE*/
const wrapF=(j,txt,on)=>{const st=j.step;j.step=(t,d)=>{const s=st.call(j,t,d);msg=txt;on&&on(t/j.dur,s,t);return s};return j};
const pick=a=>a[Math.random()*a.length|0];
// ───── 离开身体后的羽毛。位置记在离根 36% 的重心上
let FE=[],HF=null,uid=0;const DEGR=PI/180,CG=.36;
const LEN=k=>(k=='w'?84:78)*S,WID=k=>(k=='w'?12.5:15)*S,ARC=k=>Q.arc*(k=='w'?1:.45)*DEGR/8;
const angD=(a,b)=>{let d=(a-b)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;return d};
const curve=(x,y,a,L,b,k0=.5)=>Array.from({length:35},(_,i)=>{const t=i/34-k0,s=t*L,o=b*L*(4*(t+k0-.5)**2-4*(k0-.5)**2);return[x+cos(a)*s-sin(a)*o,y+sin(a)*s+cos(a)*o]});
// wash 往下的风，vx 带走的速度；a 根→尖的方向
function shed(k,root,a,vx,wash){const L=LEN(k),f={id:++uid,k,x:root[0]+cos(a)*L*CG,y:root[1]+sin(a)*L*CG,a,a0:a,t:0,h:0,vx,wash,ph:rnd(-.5,.5),s:Math.random()<.5?1:-1,dir:cos(a)>=0?1:-1,om:2*PI/rnd(1.25,1.5),H:(k=='w'?Q.up:Q.up*.68)*rnd(.85,1.15),up:0,sp:0,psi:rnd(-.4,.4),st:0,l:0,b:0,r:1,xs:0};f.x0=f.x;FE.push(f);return f}
function featherStep(d){for(const f of FE){f.t+=d;const L=LEN(f.k),fl=f.dir>0?0:PI,b0=ARC(f.k);
 if(f.st==5){f.l+=d/Q.lie;continue}
 if(f.st==0){f.wash*=Math.exp(-d/.22);f.vx*=Math.exp(-d/.14);f.x0+=f.vx*d;
  // 先荡：绕弧心来回摆，中间快两头慢；落够高度，羽根沉下去竖起来，边转边落
  const g=ease((f.h/f.H-.55)/.6),on=cl(f.t*2.2)*(1-g);f.ph+=f.om*d;const th=Q.ang*DEGR*sin(f.ph)*on,R0=62;f.up=g;
  const vA=Q.fA*(.55+.9*cos(f.ph)**2*on+.45*(1-on)),v=mix(vA,Q.fB,g)*cl(.35+f.t*1.8)+f.wash;f.h+=v*d;const yb=(f.yb??(f.yb=f.y))+v*d;f.yb=yb;
  f.x=f.x0+R0*sin(th)*f.s;f.y=yb-R0*(1-cos(th));
  f.sp+=(g*Q.sp*2*PI-f.sp)*Math.min(1,d*3);f.psi+=f.sp*f.s*d;
  const A=fl-th*f.s-.10*f.dir*(1-g)*on,V=-PI/2+Q.cone*DEGR*sin(f.psi)*ease(f.sp/(2*PI*Q.sp)*1.2)+.12*f.dir*(1-ease(g*1.3-.3));// A 近水平、羽根略低；V 尖朝上
  const T1=A+angD(V,A)*g;f.a+=angD(T1,f.a)*Math.min(1,d*(3.5+8*cl(f.t*1.5)));
  f.r=mix(.82+.12*cos(f.ph*.7),cos(f.psi),g);f.b=-f.dir*b0*mix(1,cos(f.psi),g);
  const rt=[f.x-cos(f.a)*L*CG,f.y-sin(f.a)*L*CG],tp=[f.x+cos(f.a)*L*(1-CG),f.y+sin(f.a)*L*(1-CG)],low=Math.max(rt[1],tp[1],f.y+Math.abs(cos(f.a))*L*b0*.7);
  if(low>=GY-.9){f.y-=low-(GY-.9);f.st=Math.abs(sin(f.a))>.62?2:1;f.q=0;f.xv=(f.st==1?R0*f.om*Q.ang*DEGR*cos(f.ph)*f.s*on:rnd(-1,1)*20);f.xg=0;f.sg=Math.sign(f.xv)||1;f.aL=f.a;f.P=rt;f.fall=f.st==2?(cos(f.a)>=0?1:-1):0;f.q=0}
 }else if(f.st==1){// 平着落：贴地滑一小段就停，只微微晃一下
  f.q+=d;const D=Q.slip,go=D*(1-Math.exp(-f.q*7));f.x+=(go-f.xg)*f.sg;f.xg=go;const e=ease(f.q/.28);f.a=fl+angD(f.aL,fl)*(1-e)+.028*sin(f.q*13)*Math.exp(-f.q*7)*f.sg;f.r=mix(f.r,.36*(f.r>=0?1:-1),Math.min(1,d*7));f.b=-f.dir*b0*mix(1,.55,e);{const ty=GY-1-Math.abs(sin(f.a))*L*.3;f.y+=(ty-f.y)*Math.min(1,d*13)}if(f.q>1){f.st=5;f.a=fl;f.y=GY-1}
 }else if(f.st==2){// 竖着落：羽根点地，软软倒下
  f.q+=d;const k=cl((f.q-.05)/.62),e=k*k*(1.75-.75*k),end=f.fall>0?0:-PI,a=f.aL+(end-(f.aL>0?f.aL-2*PI:f.aL))*e;f.a=a;f.dir=f.fall;const go=Q.slip*.6*ease((f.q-.45)/.35);const px=f.P[0]-go*f.fall*.5;f.x=px+cos(a)*L*CG;f.y=GY-1+sin(a)*L*CG;f.b=-f.fall*b0*.55*e-f.fall*.05*sin(PI*k);f.r=mix(f.r,.36*(f.r>=0?1:-1),Math.min(1,d*6));if(f.q>1){f.st=5;f.a=end;f.y=GY-1}
 }else if(f.st==3){// 从身上滑脱：尖已经在地上，羽根落下来躺平
  f.q+=d;const k=cl(f.q/.3),e=k*k,a=f.aL+angD(fl,f.aL)*e;f.a=a;const T0=[f.P[0]+f.vx*.12*(1-Math.exp(-f.q*8)),GY-1];f.x=T0[0]-cos(a)*L*(1-CG);f.y=T0[1]-sin(a)*L*(1-CG);f.b=-f.dir*b0*mix(1.5,.55,e);f.r=mix(f.r,.36,Math.min(1,d*8));if(f.q>.7){f.st=5;f.a=fl;f.y=GY-1}}
 if(f.st==4){f.st=5}}
 FE=FE.filter(f=>f.l<1)}
// 一根羽毛：C 中线（根→尖），w 宽，r 翻面 -1..1（窄=侧着看）
function plume(C,w,r,k,u=1){const N=C.length-1,L=[],R=[],mid=[],a=Math.abs(r),fr=Math.max(.16,a),asy=k=='w'?.62:.9,side=r>=0;for(let i=0;i<=N;i++){const A=C[Math.max(0,i-1)],B=C[Math.min(N,i+1)],m=Math.hypot(B[0]-A[0],B[1]-A[1])||1,nx=-(B[1]-A[1])/m,ny=(B[0]-A[0])/m,t=i/N,pf=t<.1?0:t<.24?ease((t-.1)/.14)*.94+.06:t<.66?1:Math.sqrt(Math.max(0,1-Math.pow((t-.66)/.345,2.3))),h=w*.54*pf*fr,q0=side?[asy,1]:[1,asy],mi=.32*u;L.push((C[i][0]+nx*Math.max(mi,h*q0[0])).toFixed(2)+' '+(C[i][1]+ny*Math.max(mi,h*q0[0])).toFixed(2));R.push((C[i][0]-nx*Math.max(mi,h*q0[1])).toFixed(2)+' '+(C[i][1]-ny*Math.max(mi,h*q0[1])).toFixed(2));mid.push([C[i][0],C[i][1],nx,ny,h,q0])}
 const c=side?['#333C56','#7D8AB2']:['#465070','#8B97BB'];let bb='';if(a>.3)for(const t of[.36,.47,.58,.7,.82]){const i=Math.round(t*N),j=Math.min(N,i+2),p=mid[i],e=mid[j];bb+=`M${n(p[0])} ${n(p[1])}L${(e[0]+e[2]*e[4]*e[5][0]*.85).toFixed(2)} ${(e[1]+e[3]*e[4]*e[5][0]*.85).toFixed(2)}M${n(p[0])} ${n(p[1])}L${(e[0]-e[2]*e[4]*e[5][1]*.85).toFixed(2)} ${(e[1]-e[3]*e[4]*e[5][1]*.85).toFixed(2)}`}
 const g=i=>mid[i][0].toFixed(2)+' '+mid[i][1].toFixed(2),cut=Math.round(N*.16);
 return`<path d="M${L.join('L')}L${R.reverse().join('L')}Z" fill="${c[0]}" stroke="${c[1]}" stroke-width="${.42*u}" stroke-linejoin="round"/><path d="${bb}" fill="none" stroke="${c[1]}" stroke-width="${.26*u}" opacity=".55"/><path d="M${mid.slice(0,-2).map((p,i)=>g(i)).join('L')}" fill="none" stroke="${c[1]}" stroke-width="${.42*u}"/><path d="M${mid.slice(0,cut+1).map((p,i)=>g(i)).join('L')}" fill="none" stroke="#D9D6CC" stroke-width="${.75*u}" stroke-linecap="round"/>`}
function feathers(){return FE.map(f=>`<g opacity="${(f.l>.75?(1-f.l)/.25:1).toFixed(2)}">${plume(curve(f.x,f.y-(f.st==5?.4:0),f.a+(f.rk||0)*.05*sin(f.t*22),LEN(f.k),f.b,CG),WID(f.k),Math.sign(f.r||1)*Math.max(.22,Math.abs(f.r)),f.k)}</g>`).join('')}
// ───── 松了还挂在身上的羽毛：大松拖地，小松只露出一截
let LS=null;const bodyP=(s,p)=>{const A=s.th/DEG,x=p[0]-5,y=p[1]+36;return[5+x*cos(A)-y*sin(A),-36+x*sin(A)+y*cos(A)]};
function looseStep(s,d){const l=LS;if(!l)return;l.sl=Math.min(l.big?1:.42,l.sl+d/(l.fast||Q.sT));if(!l.big||l.sl>=1)l.t+=d;const L=LEN(l.k)/S;let r0,a0;
 if(l.k=='w'){const u=[sin(PIN.geo.w.th),cos(PIN.geo.w.th)],b=[11,-58],p=bodyP(s,[b[0]+u[0]*30*l.sl,b[1]+u[1]*30*l.sl]),z=bodyP(s,[b[0]+u[0]*60,b[1]+u[1]*60]);r0=p;a0=Math.atan2(z[1]-p[1],z[0]-p[0])}
 else{const tr=bodyP(s,[-34,-41]),ta=(155+s.th-s.tt+s.tail)/DEG,u=(slot.t-4)/4,a=ta+u*s.ts/DEG/2;r0=[tr[0]-sin(ta)*u*7+cos(a)*26*l.sl,tr[1]+cos(ta)*u*7+sin(a)*26*l.sl];a0=a}
 let be=PI-(a0<0?a0+2*PI:a0);const mx=Math.asin(Math.max(-.2,Math.min(.97,(s.gl-1.2-r0[1])/L))),want=l.big?mix(be+.02,mx,ease((l.sl-.35)/.65)):be+.05*l.sl;l.be=l.be==null?be:l.be+(want-l.be)*Math.min(1,d*7);l.wv=(l.wv||0)+(-(l.jx||0)*160-(l.wv||0)*10)*d+(l.kick||0);l.kick=0;l.jx=(l.jx||0)+l.wv*d;let B=l.be+l.jx+(l.big?.02*sin(T/33)*cl((s.mv||0)):0);if(l.big)B=Math.min(B,mx);l.drag=l.big&&B>mx-.03;
 const a=PI-B;l.root=r0;l.a=a;s.lo={k:l.k,C:curve(r0[0],r0[1],a,L,ARC(l.k)*(l.drag?1.5:1),0),w:WID(l.k)/S,r:l.k=='w'?.72:.9}}
function release(s,how){const l=LS;if(!l||!l.root)return null;const r=L2W(s,l.root),c=[cos(l.a),sin(l.a)],t=L2W(s,[l.root[0]+c[0]*50,l.root[1]+c[1]*50]),a=Math.atan2(t[1]-r[1],t[0]-r[0]);LS=null;const f=shed(l.k,r,a,how=='slip'?face*36:how=='fly'?face*70:face*10,how=='fly'?55:how=='mid'?25:18);
 if(how=='slip'){f.st=3;f.q=0;f.aL=a;f.r=.8;f.P=[r[0]+cos(a)*LEN(l.k),GY-1]}if(how=='shake')f.ph=0;CUR=f;return f}
function loosen(k,big,fast){slot.k=k;if(k=='w'){slot.w=(slot.w+1)%10;DROP.w=[slot.w];DROP.gw=1}else{slot.t=[3,5,2,6][(slot.tn=(slot.tn??-1)+1)%4];DROP.t=[slot.t];DROP.gt=1}LS={k,big,t:0,T:rnd(3,Q.Tm),sl:0,be:null,fast}}
// 叼在嘴里：角度有惯性，头一甩羽毛就跟着扇
function holdStep(s,d){if(!HF)return;const h=HF,R=(s.R||0),y=(s.ps||0)*DEGR,c=cos(y),tgt=(R*.55+(h.o>0?-44:224))*DEGR,hx=s.hc[0]+rot2([54*c,11],R/DEG)[0],hy=s.hc[1]+rot2([54*c,11],R/DEG)[1];h.t+=d;
 const ax=h.px==null?0:(hx-h.px)/Math.max(.004,d),ay=h.py==null?0:(hy-h.py)/Math.max(.004,d);h.px=hx;h.py=hy;const dv=[(ax-(h.vx||0)),(ay-(h.vy||0))];h.vx=ax;h.vy=ay;
 const nx=-sin(h.a),ny=cos(h.a);h.av+=-(dv[0]*nx+dv[1]*ny)*.006;h.av+=(angD(tgt,h.a)*150-h.av*11)*d;h.av=Math.max(-14,Math.min(14,h.av));h.a+=h.av*d;h.b+=((-h.av*.018)-h.b)*Math.min(1,d*18);h.roll+=(.88-h.roll)*Math.min(1,d*8);
 h.x=hx;h.y=hy;const g=h.g;s.hfp={C:curve(hx,hy,h.a,LEN(h.k)/S,Math.max(-.16,Math.min(.16,h.b))*1,g),w:WID(h.k)/S,r:h.roll*(1-.45*Math.abs(sin(y)))-.2*Math.min(1,Math.abs(h.av)/9),k:h.k}}
const stay=(d,m,o={})=>J(d,(u,t,s)=>{msg=m;body(s,UP);if(o.y)s.ps=o.y*sin(PI*cl((u-.15)/.7));if(o.bl)s.bl=u>.5&&u<.62?1:0});
let CUR=null,slot={w:-1,t:3},cyc=0;const NAME=k=>k=='w'?'飞羽':'尾羽';
// 溜达：能随时慢慢停下，走到边上自己掉头
const strl=(txt,until)=>{let x=me.x,v=0,ph=0,stop=0,rel=0;const j={dur:1e9,step(t,d){const s=stand();s.sx=face;const edge=face>0?ww-64-x:x-64;if(edge<14||until&&until(t))stop=1;v+=((stop?0:90)-v)*Math.min(1,d*(stop?7:4));if(stop&&v<3)v=0;x+=face*S*v*d;ph+=v*d/(44/.6);const m=cl(v/90);me.x=x;body(s,UP);s.p=[x,GY];s.gl=H+2.2*m*cos(ph*4*PI+.6);s.th+=1.6*m*sin(ph*2*PI);s.tail+=2.5*m*sin(ph*4*PI);s.ey=.6;s.mv=m;s.feet=[0,1].map(i=>{const f=wfoot(ph+i*.5);return[mix(BX[i],f[0]+(i?8:-1),m),s.gl+f[1]*m,f[2]*m]});msg=typeof txt=='function'?txt():txt;if(stop&&v==0){j.dur=0;if(!until||!until(t+.01))if(edge<14)seq.unshift(()=>flip(-face),()=>strl(txt,until))}return s}};return j};
// 走着掉：松了 → 拖着走 → 掉 → 又走两步 → 停
const dragWalk=()=>{let rel=null,t1=0;return strl(()=>LS?(LS.sl<1?`一根${NAME(slot.k)}松了，边走边慢慢滑出来 ${Math.round(LS.sl*100)}%`:`拖着走，再过 ${Math.max(0,LS.T-LS.t).toFixed(0)} 秒掉`):'滑出来掉在地上，它又走了一两步',t=>{if(LS)return false;t1=t1||t;return t-t1>.75})};
const notice=()=>J(1.15,(u,t,s)=>{msg='咦？回头看';const e=ease(t/.38)*ease((1.15-t)/.3);body(s,{...UP,x:mix(36,24,e),y:-110-2*e});s.ps=170*ease(t/.42)*(1-ease((t-.85)/.3));s.R=8*e;s.ex=.6;s.ey=.5*e;s.ro=8*e});
const flipTo=d=>d!==face?flip(d):null;
// 站的位置：让嘴尖正好够到羽毛靠根的那一段
const gx=()=>{const f=CUR,cx=f.x+cos(f.a)*LEN(f.k)*(.5-CG),side=me.x<cx?1:-1,o=cos(f.a)*side>0?1:-1,g=o>0?.2:.8;return{f,side,o,g,x:cx+cos(f.a)*LEN(f.k)*((o>0?.2:.8)-.5)}};
const goF=()=>{if(!CUR||CUR.st!=5)return null;const a=gx(),x=a.x-a.side*(61-6.5)*S;const d=x>=me.x?1:-1;if(Math.abs(x-me.x)<3)return null;if(d!==face){seq.unshift(goF);return flip(d)}wm='走过去看看';return walk(x)};
const faceF=()=>CUR?flipTo(CUR.x>me.x?1:-1):null;
const tilt=()=>J(1.7,(u,t,s)=>{msg='歪着头打量';const e=ease(u*6)*ease((1-u)*6),y=u<.5?ease(u*7):1-2*ease((u-.5)*7);body(s,lerp(UP,{P:9,x:46,y:-94,R:20},e));s.ro=30*y*e;s.ps=(24+10*y)*e;s.ex=.6;s.ey=.7*e;if(u>.44&&u<.5)s.bl=1});
const poke=()=>{let h=0;return J(.75,(u,t,s)=>{msg='先啄一下试试';const A=reach(61,H-3,0,70),B={P:9,x:46,y:-94,R:20},v=t<.18?ease(t/.18):t<.26?1:1-ease((t-.26)/.4);body(s,lerp(lerp(UP,B,ease(t*5)*ease((.75-t)*4)),A,v));s.ey=.8;if(!h&&t>.18&&CUR){h=1;CUR.rk=2.2;CUR.x+=face*1.6;CUR.t=0}})};
const pickUp=()=>{let g=0;return J(1.05,(u,t,s)=>{msg='叼起来';const A=reach(61,H-3,0,66),up={P:-5,x:35,y:-111,R:-8};if(t<.34)body(s,lerp(UP,A,ease(t/.34)));else if(t<.5)body(s,A);else body(s,lerp(A,up,ease((t-.5)/.45)));s.k=t<.42?.2*sin(PI*cl(t/.42)):.05;s.ey=.7;if(!g&&t>.42&&CUR){g=1;const a=gx(),f=CUR;FE=FE.filter(q0=>q0!==f);HF={k:f.k,o:a.o,g:a.g>.5?.8:.2,a:a.o>0?0:PI,av:0,b:0,roll:.34,t:0};CUR=null;HF.a=face>0?f.a:PI-f.a;HF.a=Math.atan2(sin(HF.a),cos(HF.a))}})};
const letGo=()=>{let g=0;return J(.95,(u,t,s)=>{msg='张嘴，丢掉';const k=ease(t/.25)*ease((.95-t)/.3);body(s,lerp(UP,{P:3,x:42,y:-103,R:12},k));s.k=t>.2?.3*sin(PI*cl((t-.2)/.4)):.05;s.ey=.8;if(!g&&t>.27&&HF){g=1;const h=HF,p=[h.x,h.y],c=[p[0]+cos(h.a)*LEN(h.k)/S*(.5-h.g),p[1]+sin(h.a)*LEN(h.k)/S*(.5-h.g)],w=L2W(s,c),a=s.sx>0?h.a:PI-h.a,f=shed(h.k,[w[0]-cos(a)*LEN(h.k)*.5,w[1]-sin(a)*LEN(h.k)*.5],a,face*12,6);f.ph=0;HF=null}})};
const glance2=()=>J(1.2,(u,t,s)=>{msg='看了一眼，没兴趣了';const e=ease(u*4)*ease((1-u)*4);body(s,lerp(UP,{P:4,x:43,y:-101,R:18},e));s.ro=-14*e;s.ey=.7*e});
const waitDown=()=>({dur:1e9,step(t,d){const s=stand(),f=CUR;s.sx=face;s.p=[me.x,me.y];body(s,UP);msg='等它落稳';if(!f||f.st==5)this.dur=0;return s}});
const two=()=>{wm='叼着走两步';const room=face>0?ww-46-me.x:me.x-46;if(room<34){seq.unshift(two);return flip(-face)}return walk(me.x+face*Math.min(38,room))};
const PLAY=()=>[notice,faceF,waitDown,goF,faceF,tilt,poke,pickUp,two,letGo,glance2];
// 起飞甩脱 / 飞到一半掉：不回头，照常飞、照常落
const flyOff=k=>()=>{let dn=0;const right=me.x<ww/2,x1=right?ww-80:80;face=right?1:-1;return wrapF(fly(x1,GY,'stand'),'',(u,s,t)=>{msg=dn?'羽毛自己落，它照常飞，不回头':LS?'小松的那根露着一小截，起飞':'起飞';if(!dn&&s.off&&LS&&u>.23){dn=1;release(s,'fly')}})};
const midFly=k=>()=>{let dn=0;const right=me.x<ww/2,x1=right?ww-80:80;face=right?1:-1;loosen(k,0);LS=null;const g=k=='w'?slot.w:slot.t;if(k=='w'){DROP.w=[];DROP.gw=0;DROP.rw=g}else{DROP.t=[];DROP.gt=0;DROP.rt=g}return wrapF(fly(x1,GY,'stand'),'',(u,s,t)=>{msg=dn?`飞到一半掉了一根${NAME(k)}，它不回头`:'起飞';if(!dn&&s.off&&u>.42){dn=1;const G=k=='w'?DROP.geoW:DROP.geoT,a=L2W(s,G?.[0]||[-10,-60]),b=L2W(s,G?.[1]||[-70,-40]);if(k=='w'){DROP.w=[g];DROP.gw=1;DROP.rw=-1}else{DROP.t=[g];DROP.gt=1;DROP.rt=-1}CUR=shed(k,a,Math.atan2(b[1]-a[1],b[0]-a[0]),face*70,30)}})};
const rouse=()=>{let dn=0;return J(1.1,(u,t,s)=>{msg=dn?'抖掉了':'猛抖一下';const e=ease(u*6)*ease((1-u)*4),g=c=>ease((u-c)*7)*ease((c+.55-u)*7);body(s,{P:mix(-2.5,5,e),x:mix(36,40,e),y:mix(-110,-104,e),R:8*e});s.gl=H-6*e;s.feet=BX.map((b,i)=>[b+(i?4:-4)*e,s.gl,0]);s.pf=1.2*e;s.ro=32*g(0)*sin(t*74);s.th+=3.2*g(.12)*sin(t*70);s.tail+=12*g(.3)*sin(t*66);s.ts=mix(14,56,e);s.ll=e;s.lift=8*g(.12)*Math.abs(sin(t*35));if(LS){LS.kick=sin(t*70)*.5;if(!dn&&u>.42){dn=1;release(s,'shake')}}})};
const settle=()=>({dur:1e9,step(t,d){const s=stand();s.sx=face;s.p=[me.x,me.y];body(s,UP);msg='落地了，没理它';if(t>.8&&FE.every(f=>f.st==5))this.dur=0;return s}});
// 快进：空着 → 冒出羽管 → 长长
const grow=()=>{const k=slot.k,D=Q.gapT+Q.growT+.4;return J(D,(u,t,s)=>{body(s,UP);if(t<Q.gapT){msg='（快进）那个位置先空着'}else{msg='（快进）冒出羽管，慢慢长长';if(DROP.gw||DROP.gt){PIN[k].p=0;PIN[k].ed=1;DROP.gw=DROP.gt=0;DROP.w=[];DROP.t=[];if(k=='t')PIN.geo.t.i=slot.t}PIN[k].gl=ease((t-Q.gapT)/Q.growT)}})};
function play(){FE=[];HF=null;CUR=null;LS=null;me.x=90;face=1;me.y=GY;job=null;snap=null;bl0=null;lastJ=null;PIN.w.p=PIN.t.p=1;PIN.w.gl=PIN.t.gl=1;DROP.w=[];DROP.t=[];DROP.gw=DROP.gt=0;DROP.rw=DROP.rt=-1;next()}
function next(){const m=mode||['walk','fly','mid','shake'][cyc%4],k=cyc%3==1?'t':'w';cyc++;PIN.w.p=PIN.t.p=1;DROP.gw=DROP.gt=0;DROP.w=[];DROP.t=[];
 const to=()=>flipTo(me.x<ww/2?1:-1);
 if(m=='walk')seq=[()=>stay(.4,'闲着'),to,()=>{let n=0;return strl('溜达',t=>t>.9)},()=>{loosen(k,1);return null},dragWalk,...PLAY(),grow];
 else if(m=='fly')seq=[()=>stay(.5,'闲着'),to,()=>{loosen(k,0,3);return stay(2.2,'小松：只露出一小截，走路也不掉')},()=>strl('小松：只露出一小截，走路也不掉',t=>t>1.4),()=>flyOff(k)(),settle,grow];
 else if(m=='mid')seq=[()=>stay(.5,'闲着'),to,midFly(k),settle,grow];
 else seq=[()=>stay(.4,'闲着'),to,()=>{loosen(k,0,3);return stay(1.4,'小松：露着一小截')},rouse,()=>stay(.3,'抖掉了'),...PLAY(),grow]}
let lastJ=null,bl0=null,blT=0;
function tick(dt){const d=dt/1000*Q.speed;T+=dt*Q.speed;let s,i=0;while(!job&&seq.length&&i++<8){const j=seq.shift()();if(j){job=j;job.t=0}}if(!job){if(!seq.length)next();if(!job)return tick(dt)}
 const j=job;j.t+=d;if(j.t>=j.dur){s=j.step(j.dur,d);job=null;j.end&&j.end()}else s=j.step(j.t,d);if(job&&job.dur===0)job=null;
/*BLEND*/
 if(LS){if(snap&&snap.sx*s.sx<0)LS.kick=(LS.kick||0)-1.6;looseStep(s,d);if(LS.big&&LS.t>LS.T&&Math.abs(s.sx)>.98)release(s,'slip')}
 holdStep(s,d);snap=s;featherStep(d)}
function fit(){const r=q('sv').getBoundingClientRect(),z=Math.min(Q.zoom,r.width/330);ww=r.width/z;hh=r.height/z;GY=hh-9;q('sv').setAttribute('viewBox',`0 0 ${ww} ${hh}`);q('fl').setAttribute('d',`M0 ${GY}H${ww}V${hh}H0Z`);me.y=GY;P.hh=Math.max(46,(hh-92)/mix(.42,1,cl((ww-160)/620)))}
sync();const c1=make(q('a1'));
const mark=()=>document.querySelectorAll('[data-k]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k==mode));
function render(){draw(c1,snap);q('fe').innerHTML=feathers();if(q('t1').textContent!==msg)q('t1').textContent=msg}
const go=()=>{run=true;q('play').textContent='暂停'};
q('again').onclick=()=>{go();play()};document.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{mode=b.dataset.k;mark();go();play()});q('slow').onclick=()=>{Q.speed=Q.speed<=.35?1:.3;sync()};q('play').onclick=()=>{run=!run;q('play').textContent=run?'暂停':'继续'};
q('cb').onclick=async()=>{try{await navigator.clipboard.writeText('乌鸦掉羽毛参数 '+JSON.stringify(Q));q('cb').textContent='已复制'}catch{q('cb').textContent='复制失败'}setTimeout(()=>q('cb').textContent='复制参数',1500)};
fit();mark();play();let w0=innerWidth;new ResizeObserver(()=>{fit();if(innerWidth!==w0){w0=innerWidth;play()}if(snap){tick(1);render()}}).observe(q('sv'));tick(1);if(!run)q('play').textContent='继续';render();
let last=performance.now();function frame(t){requestAnimationFrame(frame);let dt=Math.min(50,Math.max(0,t-last));if(dt<14)return;last=t;if(run){while(dt>0){const d=Math.min(12,dt);tick(d);dt-=d}render()}}requestAnimationFrame(frame);
window.__e={tick,render,Q,fit,run:x=>run=x,play:(k,n)=>{mode=k||'';if(n!=null)cyc=n;play()},get:()=>({snap,msg,FE,HF,LS,ww,GY,me,face,DROP,PIN})};
