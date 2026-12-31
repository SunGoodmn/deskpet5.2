// 小树蛙的动作。姿势单位=青蛙自己的单位（身长 89），K 换算成桌面单位；50 桌面单位=1 厘米
const Fg=(()=>{const{sin,cos,PI,hypot,min,max,abs}=Math,cl=(u,a=0,b=1)=>min(b,max(a,u)),ez=u=>{u=cl(u);return u*u*(3-2*u)},ss=(a,b,u)=>ez((u-a)/(b-a)),mix=(a,b,u)=>a+(b-a)*u,m2=(a,b,u)=>[mix(a[0],b[0],u),mix(a[1],b[1],u)],rnd=(a,b)=>a+Math.random()*(b-a),DG=180/PI,rot=(p,a)=>[p[0]*cos(a/DG)-p[1]*sin(a/DG),p[0]*sin(a/DG)+p[1]*cos(a/DG)],bell=u=>u<=0||u>=1?0:sin(u*PI);
const D={len:.6,far:1.6,high:45,sac:1,rate:5,notes:10,tong:1};
let W=800,X=400,fl=1,K=.337,t=0,job=null,Q=[],o={},bk=9,nx=3,lk=[0,0],lt=[0,0],ln=1,fat=0,msg='',wm=null,sq=0,idle=0,mode='auto',home=1;
const base=()=>Frog.rest(),w2=p=>[X+p[0]*K*fl,p[1]*K];
// 跳：蹬直才离地，空中腿拖在后面再收回来，手先着地
function jump(L,hi=D.high){const th=hi/DG,s=min(74,max(20,L*.34)),S=[s*cos(th),-s*sin(th)],E=[L-7,-14],dx=max(8,E[0]-S[0]),dr=dx*Math.tan(th)+E[1]-S[1],T=.36*Math.sqrt(max(30,dr)/250),g=2*max(30,dr)/T/T,vx=dx/T,v=vx/cos(th),A=.3,B=min(.2,2*s/v),L2=.36,tot=A+B+T+L2,bent=f=>max(-30,min(20,f+18));
 const rA=min(-3,bent(-hi)*min(1,L/120));let gone=0;
 return{name:'jump',dur:tot,f(t){const q=base();msg='蹲低，蓄力';if(t<A){const u=ez(t/A*1.15);q.x=-4*u;q.y=4.5*u;q.rot=-3*u;o.br=1+u;return Frog.plant(q)}
  t-=A;if(t<B){msg='后腿蹬直';const u=t/B,d=u*u;q.x=mix(-4,S[0],d);q.y=mix(4.5,S[1],d);q.rot=mix(-3,rA,ez(u));Frog.plant(q);{const hp=Frog.at(q,[-26,-16]),dr=Math.atan2(q.ball[1]-hp[1],q.ball[0]-hp[0])*DG;q.fa=max(q.fa,mix(3,dr,ss(.15,.95,u)))}const h=ss(.7,1,u);q.ta=q.fa*.45*h;q.ball=[q.ball[0],q.ball[1]-18*sin(q.ta/DG)*h];const tk=Frog.at(q,[3,-14]);const k=ss(.2,.8,u);q.wr=m2(q.wr,tk,k);q.ha=130*k;gone=q;return q}
  t-=B;const fly=t=>{const u=t/T,vy=-v*sin(th)+g*t;q.x=S[0]+vx*t;q.y=S[1]-v*sin(th)*t+.5*g*t*t;const an=Math.atan2(vy,vx)*DG;q.rot=mix(rA,bent(an)*min(1,L/120),ss(0,.25,u));
   const e=1-ss(.3,.86,u),bA=mix(96,159,e),bL=mix(17,s>60?72:mix(30,72,s/60),e),hp=[-26,-16],a=q.rot,hw=Frog.at(q,hp),hl=[hw[0]+cos((bA+a)/DG)*bL,hw[1]+sin((bA+a)/DG)*bL],fa=mix(24,160,e)+a;let F={ball:[hl[0]+19.03*cos(fa/DG),hl[1]+19.03*sin(fa/DG)],fa,ta:mix(16,150,e)+a};
   // 刚离地那一下跟蹬地的姿势接上
   if(gone){const z=1-ss(0,.22,u);if(z>0){const r=[gone.ball[0]-gone.x+q.x,gone.ball[1]-gone.y+q.y];F={ball:m2(F.ball,r,z),fa:mix(F.fa,gone.fa,z),ta:mix(F.ta,gone.ta,z)}}}Object.assign(q,F);q.ball=[q.ball[0],min(q.ball[1],-3.4-18*max(0,sin(q.ta/DG)))];
   const r=ss(.22,.72,u),tk=Frog.at(q,[3,-14]),rc=Frog.at(q,[35,-9]);q.wr=m2(tk,rc,r);q.ha=mix(130,14,r)+a*.6;const p=ss(.72,1,u);q.wr=m2(q.wr,[L+20,-4.4],p);q.ha*=1-p;return q};
  if(t<T){msg=t<T*.4?'飞出去，腿拖在后面':'收腿，伸手准备落地';o.bl=.4*bell(t/T);return fly(t)}
  const a=fly(T),aB=[...a.ball],aF=a.fa,aT=a.ta;t-=T;const u=t/L2;msg='手先着地，身子压一下';const y=u<.3?mix(-14,6.5,1-(1-u/.3)**2):6.5*cos((u-.3)/.7*PI*1.5)*(1-(u-.3)/.7);q.x=mix(L-7,L,ez(u*2.2));q.y=y;q.rot=u<.35?mix(a.rot,-2,ez(u/.35)):-2*(1-(u-.35)/.65);const k=ss(0,.3,u);q.ball=m2(aB,[L-14,-3.4],k);q.ball[1]-=5*bell(k);q.wr=[L+20,-4.4];Frog.plant(q);q.fa=mix(aF,q.fa,k);q.ta=aT*(1-k);o.bl=bell(cl((u-.05)/.5))*.95;return q},end(){X+=L*K*fl}}}
// 叫：闭着嘴，肚子的气压进气囊，再弹回来
function call(){const N=Math.round(D.notes),r=D.rate,A=.55,B=N/r,C=.6;return{name:'call',dur:A+B+C,f(t){const q=base();let u=0,s=0,bd=0;if(t<A){u=ez(t/A);s=.42*ss(.45,1,t/A);bd=u*3.4;msg='吸一大口气'}else if(t<A+B){u=1;const p=(t-A)*r%1,z=p<.32?1-(1-p/.32)**3:1-ss(.32,1,p);s=mix(.42,1,z);bd=mix(3.4,.4,z);msg='呱、呱、呱';o.jit=z}else{u=1-ss(.1,1,(t-A-B)/C);s=.42*(1-ez((t-A-B)/C*1.5));bd=3.4*u*.5;msg='气囊瘪回去'}q.rot=-8*u-(o.jit||0)*1.6;q.y=-1.5*u;o.sac=s*D.sac;o.br=bd;o.bl=0;o.still=1;return Frog.plant(q)}}}
// 转身：小小地跳着转过去
function turn(){let k=0;return{name:'turn',dur:.42,f(t){const u=t/.42,q=base(),h=bell(cl((u-.2)/.6));msg='转个身';q.y=u<.2?3*ez(u/.2):-13*h;q.rot=-4*h;q.ball[1]-=11*h;q.wr[1]-=12*h;Frog.plant(q);o.sx=cos(ez((u-.2)/.6)*PI);return q},end(){fl=-fl}}}
const wait=(d,m,f)=>({name:'sit',dur:d,f(t){msg=m||'蹲着';const q=base();f&&f(t,q);return f?Frog.plant(q):q}});
// 蚯蚓：一串点，头朝外；out 露出来的长度；被粘住以后头跟着舌头走
const WL=40,NN=16,SG=WL/(NN-1);
function mkWorm(x){wm={x,out:0,goal:rnd(15,19),t:0,P:[],V:[],st:'peek',eat:0,s:Math.random()<.5?1:-1};for(let i=0;i<NN;i++){wm.P.push([x,4+i*SG]);wm.V.push([x,4+i*SG])}}
function wormStep(d){const w=wm;if(!w)return;w.t+=d;if(w.st=='peek'||w.st=='flee'){w.out+=(w.goal-w.out)*(1-Math.exp(-d*(w.st=='flee'?9:2.4)));for(let i=0;i<NN;i++){const s=i*SG,h=w.out-s;if(h>0){const k=h/18;w.P[i]=[w.x+(sin(w.t*1.7+k*1.4)*3.6+w.s*2.2)*k*k,-h*(1-.08*k)]}else w.P[i]=[w.x,-h];w.V[i]=[...w.P[i]]}if(w.st=='flee'&&w.out<.6)wm=null;return}
 // held：头被粘着
 const n=max(1,Math.ceil(d/.008)),e=d/n,G=900;for(let z=0;z<n;z++){for(let i=0;i<NN;i++){const p=w.P[i],v=w.V[i],dm=w.st=='hung'?.965:.95,a=[(p[0]-v[0])*dm,(p[1]-v[1])*dm];w.V[i]=[...p];if(w.st=='hung')a[0]+=sin(w.t*17+i*.9)*.03*(w.wig??1);p[0]+=a[0];p[1]+=a[1]+G*e*e}
  for(let j=0;j<10;j++){const f0=w.eat/SG;for(let i=0;i<NN;i++)if(i<=f0){w.P[i]=[...w.hold]}
   if(w.st=='pull'){for(let i=0;i<NN;i++){const dp=i*SG-w.out;if(dp>-SG)w.P[i][0]=w.x;if(dp>0){w.P[i]=[w.x,dp]}}}
   for(let i=0;i<NN-1;i++){const a=w.P[i],b=w.P[i+1],dx=b[0]-a[0],dy=b[1]-a[1],l=hypot(dx,dy)||1e-3;let r=SG*(w.st=='pull'?1.0:1);if(i<f0&&i+1>f0)r=SG*(i+1-f0);const k=(l-r)/l*.5;if(i+1<=f0)continue;if(i<=f0){b[0]-=dx*k*2;b[1]-=dy*k*2}else{a[0]+=dx*k;a[1]+=dy*k;b[0]-=dx*k;b[1]-=dy*k}}
   if(w.st!='pull')for(let i=0;i<NN;i++){const p=w.P[i];if(p[1]>-1.6){const dv=p[1]+1.6;p[1]=-1.6;w.V[i][1]=-1.6;w.V[i][0]+=(p[0]-w.V[i][0])*.15}}}}}
function wormSvg(){const w=wm;if(!w)return'';let P=[],Z=[];const f0=w.eat/SG;for(let i=0;i<NN;i++){if(i<f0){if(i+1>f0){P.push(w.hold);Z.push(w.eat/WL)}continue}P.push(w.P[i]);Z.push(i/(NN-1))}P=P.filter(p=>p[1]<7);if(P.length<2)return'';const n=v=>v.toFixed(2),A=[],B=[],R=[],ZZ=[];for(let i=0;i<P.length-1;i++){const a=P[max(0,i-1)],b=P[i],c=P[i+1],e=P[min(P.length-1,i+2)];for(let j=0;j<4;j++){const u=j/4,f=k=>.5*(2*b[k]+(c[k]-a[k])*u+(2*a[k]-5*b[k]+4*c[k]-e[k])*u*u+(3*b[k]-a[k]-3*c[k]+e[k])*u*u*u);R.push([f(0),f(1)]);ZZ.push(mix(Z[i],Z[min(Z.length-1,i+1)],u))}}R.push(P[P.length-1]);ZZ.push(Z[min(Z.length-1,P.length-1)]);
 const wd=h=>1.75*min(1,.42+h*7,.4+(1-h)*6)*(h>.27&&h<.36?1.16:1),N=R.length-1;for(let i=0;i<=N;i++){const a=R[max(0,i-1)],b=R[min(N,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],m=hypot(dx,dy)||1,q=.8*wd(ZZ[i])*(1+.1*sin(ZZ[i]*22-w.t*5));A.push([R[i][0]-dy/m*q,R[i][1]+dx/m*q]);B.push([R[i][0]+dy/m*q,R[i][1]-dx/m*q])}const F=p=>n(p[0])+' '+n(p[1]);let g='',c='';for(let i=0;i<N;i++){const h=ZZ[i];if(h>.27&&h<.36)c+=`M${F(A[i])}L${F(A[i+1])}L${F(B[i+1])}L${F(B[i])}Z`;else if(i)g+=`M${F(A[i])}L${F(B[i])}`}const body=`M${A.map(F).join('L')}L${B.reverse().map(F).join('L')}Z`;
 return`<path d="${body}" fill="#A26A5E" stroke="#744840" stroke-width="1.3" stroke-linejoin="round" paint-order="stroke"/><path d="${g}" stroke="#875449" stroke-width=".4" opacity=".5"/><path d="${c}" fill="#C1907F" stroke="#C1907F" stroke-width=".3"/>`}
const mouthW=(q,op=1)=>{const m=Frog.at(q,Frog.mouth(op));return w2(m)};
const reach=()=>66+52*D.tong; // 从身子原点到能粘着的距离（青蛙单位）
// 出舌头：扑一下 → 粘住 → 往回拽，蚯蚓整条被拔出来
function strike(){let tip=null,st0=0,h0=null;const A=.42,B=.07,C=.06,E=.12,P=.62,tot=A+B+C+E+P;return{name:'strike',dur:tot,f(t){const q=base();const f=(x,y,r)=>{q.x=x;q.y=y;q.rot=r;return Frog.plant(q)};o.still=1;
 const tg=wm?[wm.x,-max(5,wm.out*.72)]:w2([70,-20]);
 if(t<A){const u=ez(t/A);msg='盯住，慢慢压低';o.lk=[1.3,.9];return f(-3*u,3*u,3*u)}t-=A;
 if(t<B){const u=t/B;msg='舌头弹出去';f(mix(-3,15,u),mix(3,-1,u),mix(3,9,u));o.op=min(1,u*2.2);const m=mouthW(q);tip=m2(m,tg,ez(u));o.tip=tip;h0=tg;return q}t-=B;
 if(t<C){msg='粘住了';f(15,-1,9);o.op=1;o.tip=h0;if(wm&&wm.st=='peek'){wm.st='pull';wm.hold=[...h0];wm.eat=0}o.bl=.6;return q}t-=C;
 const m1=q=>mouthW(q,1);
 if(t<E){const u=ez(t/E);msg='往回拽';f(mix(15,4,u),mix(-1,0,u),mix(9,-3,u));o.op=1;o.bl=.7;const m=m1(q);const p=m2(h0,m,u*.55);o.tip=p;if(wm)wm.hold=p,wm.out=max(wm.out,hypot(p[0]-wm.x,p[1]));st0=p;return q}t-=E;
 {const u=t/P,z=ss(0,.62,u),sh=sin(t*46)*(1-u)*.8;msg=u<.6?'蚯蚓扒着洞不放':'啵，整条拔出来了';f(mix(4,-7,z)+sh,mix(0,1,z),mix(-3,-12,z)*(1-ss(.72,1,u)));o.op=mix(1,.45,ss(.6,.9,u));o.bl=.75*(1-ss(.6,.8,u));const m=m1(q),p=m2(st0,m,ss(0,.8,u));o.tip=u<.84?p:null;if(wm){wm.hold=u<.84?p:mouthW(q,o.op);if(wm.st=='pull'){const need=hypot(p[0]-wm.x,p[1])*.9;wm.out=max(wm.out,need,mix(wm.out,WL,u>.45?ss(.45,.64,u):0));if(u>.62){wm.st='hung';for(let i=0;i<NN;i++)wm.V[i]=[wm.P[i][0]-.05*fl,wm.P[i][1]-.04]}}}return q}}}}
// 咽：眼珠往下压，把虫子一截截顶进去
function gulp(k,n){const a=k/n,b=(k+1)/n,H=k==n-2;return{name:'gulp',dur:H?.8:.52,f(t){const u=t/this.dur,q=base();const s=ss(.25,.6,u);q.rot=-7*bell(cl(u*1.25));q.y=2*bell(cl(u*1.3));q.x=2*bell(cl(u*1.3));o.still=1;o.bl=bell(cl((u-.15)/.6))**.6;o.op=k==n-1?mix(.3,0,ss(.5,.62,u)):.3-.16*bell(u);o.th=1.6*bell(cl((u-.3)/.6));msg=H?'用手往嘴里塞':'咽一口，眼珠往下压';Frog.plant(q);if(H){const z=bell(cl(u*1.15))**.7,p=Frog.at(q,[50,-34]);q.wr=m2(q.wr,p,z);q.ha=-50*z;o.wrF=1}
 if(wm){wm.eat=WL*.999*mix(a,b,s);wm.hold=mouthW(q,o.op||0);wm.wig=1-a*.6}fat=mix(a,b,s);return q},end(){if(k==n-1)wm=null}}}
const push=(...a)=>Q.push(...a),face=x=>{if((x-X)*fl<0){fl0=-fl0;push(turn())}};let fl0=1;
const maxL=dir=>(dir>0?W-X-40*K-8:X-40*K-8)/K;
function hop(cm,hi){let L=(cm??D.far)*50/K;if(maxL(fl0)<L*.8+20){fl0=-fl0;push(turn())}L=min(L,max(60,maxL(fl0)));push(jump(L,hi))}
function plan(m){fl0=fl;const r=Math.random();if(m=='auto')m=r<.3?'sit':r<.6?'jump':r<.78?'call':'worm';
 if(m=='sit'){push(wait(rnd(2.2,4),'蹲着，喉咙一鼓一鼓'));if(Math.random()<.5)push(wait(.9,'挪挪屁股',(t,q)=>{q.x=2*sin(t/.9*PI*2);q.y=1.2*bell(t/.9);q.rot=2*sin(t/.9*PI*2)}));if(Math.random()<.35)push(wait(1.7,'抬高身子看看',(t,q)=>{const u=ss(0,.25,t/1.7)-ss(.75,1,t/1.7);q.rot=-9*u;q.y=-3*u;o.lk=[.6*u,-1.1*u]}));if(Math.random()<.3)push(turn())}
 if(m=='jump'){push(wait(.35));hop();push(wait(rnd(.7,1.4)))}
 if(m=='call')push(wait(.4),call(),wait(rnd(1.4,2.4),'歇口气'));
 if(m=='worm'){const R=reach()*K;let x=null;for(let i=0;i<30;i++){const d=(Math.random()<.5?1:-1)*rnd(60,130),y=X+d;if(y>26&&y<W-26&&abs(d)>R+22){x=y;break}}if(x==null)x=X<W/2?min(W-26,X+R+40):max(26,X-R-40);mkWorm(x);push(wait(1.3,'有蚯蚓冒头了'));face(x);push(wait(.5,'看见了',(t,q)=>{q.rot=-4*bell(t/.5)}));push({name:'near',dur:0,f:()=>base(),end(){const gap=(abs(wm.x-X)-R*.93)/K;if(gap>14){Q.unshift(jump(gap,38),wait(.35,'够近了'))}}});push(strike(),wait(.45,'叼着',(t,q)=>{o.op=.3;if(wm)wm.hold=mouthW(q,.3)}));for(let i=0;i<4;i++)push(gulp(i,4));push(wait(1.5,'吃饱了',(t,q)=>{q.y=1.2*bell(t/1.5);if(t>.3&&t<.7)o.bl=bell((t-.3)/.4)}))}}
let pose=base(),last={};
function step(d){t+=d;bk+=d;if(bk>nx){bk=0;nx=rnd(3,8)}ln-=d;if(ln<0){lt=[rnd(-1.3,1.3),rnd(-.3,.3)];ln=rnd(1.5,5)}for(const i of[0,1])lk[i]+=(lt[i]-lk[i])*min(1,d*14);if(!wm||wm.st=='peek')fat=max(0,fat-d*.12);
 o={};if(!job){if(!Q.length)plan(mode);job=Q.shift();job.t=0}job.t+=d;let q=job.f(min(job.t,job.dur));if(job.t>=job.dur){const e=job;job=null;const fl1=fl;if(e.end)e.end();if(e.name=='jump'||e.name=='turn'||e.name=='near'){o={bl:o.bl};q=base()}}
 pose=q;wormStep(d);last=o}
function svg(){const u=bk<.34?sin(min(1,bk/.34)*PI)*1.35:0,p=t%4.6,th=last.th!=null?last.th:last.still?0:(p<3.3?(.5-.5*cos(p/3.3*PI*2*10))*.8*min(1,p*3,(3.3-p)*3):0),br=(last.br!=null?last.br:.5-.5*cos(t*PI*2/2.6))+fat*2.2,k=last.sx??1;
 const f=Frog.svg({q:pose,bl:min(1,max(u,last.bl||0)),th,br,lk:last.lk||lk,sac:last.sac||0,op:last.op||0,id:'f'});let tg='';if(last.tip){const m=mouthW(pose,last.op||1),a=last.tip,mx=(m[0]+a[0])/2,my=(m[1]+a[1])/2+(job&&job.t>.6?0:-1.5),L=`M${m[0].toFixed(2)} ${m[1].toFixed(2)}Q${mx.toFixed(2)} ${my.toFixed(2)} ${a[0].toFixed(2)} ${a[1].toFixed(2)}`;tg=`<g stroke-linecap="round" fill="none"><path d="${L}" stroke="#A6484F" stroke-width="2.7"/><circle cx="${a[0].toFixed(2)}" cy="${a[1].toFixed(2)}" r="1.9" fill="#EC9A9B" stroke="#A6484F" stroke-width=".7"/><path d="${L}" stroke="#EC9A9B" stroke-width="1.7"/></g>`}
 const hung=wm&&wm.st!='peek'&&wm.st!='flee',W1=wormSvg(),F=`<g transform="translate(${X.toFixed(2)} 0) scale(${(K*fl*(abs(k)<.28?.28*(k<0?-1:1):k)).toFixed(4)} ${K})">${f}</g>`;return(hung?'':W1)+F+(hung?W1:'')+tg}
return{D,step,svg,set(m){mode=m;Q=[];job=null;if(wm){if(wm.st=='peek')wm.st='flee',wm.goal=0;else wm=null}o=last={};pose=base()},init(w){const k=X/W;W=w;X=w*k;K=D.len*50/89},reset(x){X=x;fl=1;Q=[];job=null;wm=null;fat=0;pose=base();last={}},size(v){D.len=v;K=v*50/89},get X(){const p=pose;return X+(p.x||0)*K*fl},get y(){return(pose.y||0)*K},get msg(){return msg},get wm(){return wm},get job(){return job&&job.name},get pose(){return pose},get K(){return K}}})();
