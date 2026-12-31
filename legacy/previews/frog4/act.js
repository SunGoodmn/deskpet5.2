// 小树蛙的动作。姿势单位=青蛙自己的单位（身长 89），K 换算成桌面单位；50 桌面单位=1 厘米
const Fg=(()=>{const{sin,cos,PI,hypot,min,max,abs}=Math,cl=(u,a=0,b=1)=>min(b,max(a,u)),ez=u=>{u=cl(u);return u*u*(3-2*u)},ss=(a,b,u)=>ez((u-a)/(b-a)),mix=(a,b,u)=>a+(b-a)*u,m2=(a,b,u)=>[mix(a[0],b[0],u),mix(a[1],b[1],u)],rnd=(a,b)=>a+Math.random()*(b-a),DG=180/PI,rot=(p,a)=>[p[0]*cos(a/DG)-p[1]*sin(a/DG),p[0]*sin(a/DG)+p[1]*cos(a/DG)],bell=u=>u<=0||u>=1?0:sin(u*PI);
const D={len:.6,far:1.6,high:45,sac:1,rate:4,notes:8,tong:1.6,fail:60};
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
// 蚯蚓：一串点，头朝外；大小两号，只差粗细和长短。out=露出来的长度
// 被叼住时 hold=嘴的位置，s0=叼在哪一截，e=已经塞进嘴的比例（往两头吃）
const NN=16,BIG=56;
function mkWorm(x,big){const L=big?BIG:BIG/3;wm={x,big,L,SG:L/(NN-1),th:big?1.85:.95,out:0,goal:big?rnd(15,19):rnd(6.4,7.6),t:0,P:[],V:[],st:'peek',s0:0,e:0,s:Math.random()<.5?1:-1};for(let i=0;i<NN;i++){wm.P.push([x,4+i*wm.SG]);wm.V.push([x,4+i*wm.SG])}}
const span=w=>[w.s0*(1-w.e),w.s0+(w.L-w.s0)*w.e],inn=(w,s,a)=>s>=a[0]-1e-6&&s<=a[1]+1e-6;
function wormStep(d){const w=wm;if(!w)return;w.t+=d;const SG=w.SG;if(w.st=='peek'||w.st=='flee'){w.out+=(w.goal-w.out)*(1-Math.exp(-d*(w.st=='flee'?7:2.4)));const z=w.big?1:.36,b=w.st=='flee'?1-Math.exp(-d*16):1;for(let i=0;i<NN;i++){const s=i*SG,h=w.out-s;let p;if(h>0){const k=h/18/z;p=[w.x+(sin(w.t*1.7+k*1.4)*3.6+w.s*2.2)*z*k*k,-h*(1-.08*k)]}else p=[w.x,-h];w.P[i]=m2(w.P[i],p,b);w.V[i]=[...w.P[i]]}if(w.st=='flee'&&w.out<.5)wm=null;return}
 const n=max(1,Math.ceil(d/.008)),e=d/n,G=900;for(let z=0;z<n;z++){for(let i=0;i<NN;i++){const p=w.P[i],v=w.V[i],dm=.96,a=[(p[0]-v[0])*dm,(p[1]-v[1])*dm];w.V[i]=[...p];if(w.st=='hung')a[0]+=sin(w.t*17+i*.9)*.035;p[0]+=a[0];p[1]+=a[1]+G*e*e}
  const A=span(w);for(let j=0;j<12;j++){for(let i=0;i<NN;i++)if(inn(w,i*SG,A))w.P[i]=[...w.hold];
   if(w.s0%SG>1e-3&&w.e<.02){const i=Math.floor(w.s0/SG),a=w.P[i],b=w.P[min(NN-1,i+1)],u=w.s0/SG-i,c=m2(a,b,u),dx=w.hold[0]-c[0],dy=w.hold[1]-c[1];for(const p of[a,b]){p[0]+=dx;p[1]+=dy}}
   if(w.st=='pull')for(let i=0;i<NN;i++){const dp=i*SG-w.out;if(dp>-SG)w.P[i][0]=w.x;if(dp>0)w.P[i]=[w.x,dp]}
   for(let i=0;i<NN-1;i++){const s0=i*SG,s1=s0+SG,x=inn(w,s0,A),y=inn(w,s1,A);if(x&&y)continue;const a=w.P[i],b=w.P[i+1],l=hypot(b[0]-a[0],b[1]-a[1])||1e-3,R=x?s1-A[1]:y?A[0]-s0:SG,k=(l-R)/l,dx=(b[0]-a[0])*k,dy=(b[1]-a[1])*k,ka=x?0:y?1:.5,kb=1-ka;a[0]+=dx*ka;a[1]+=dy*ka;b[0]-=dx*kb;b[1]-=dy*kb}
   if(w.st!='pull')for(let i=0;i<NN;i++){const p=w.P[i],g=-w.th*.85;if(p[1]>g){p[1]=g;w.V[i][1]=g;w.V[i][0]+=(p[0]-w.V[i][0])*.15}}}}}
function piece(w,P,Z){const q=P.map((p,i)=>[p,Z[i]]).filter(p=>p[0][1]<7);P=q.map(a=>a[0]);Z=q.map(a=>a[1]);if(P.length<2)return'';const n=v=>v.toFixed(2),A=[],B=[],R=[],ZZ=[];for(let i=0;i<P.length-1;i++){const a=P[max(0,i-1)],b=P[i],c=P[i+1],e=P[min(P.length-1,i+2)];for(let j=0;j<4;j++){const u=j/4,f=k=>.5*(2*b[k]+(c[k]-a[k])*u+(2*a[k]-5*b[k]+4*c[k]-e[k])*u*u+(3*b[k]-a[k]-3*c[k]+e[k])*u*u*u);R.push([f(0),f(1)]);ZZ.push(mix(Z[i],Z[i+1],u))}}R.push(P[P.length-1]);ZZ.push(Z[Z.length-1]);
 const wd=h=>w.th*min(1,.42+h*7,.4+(1-h)*6)*(h>.27&&h<.36?1.16:1),N=R.length-1;for(let i=0;i<=N;i++){const a=R[max(0,i-1)],b=R[min(N,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],m=hypot(dx,dy)||1,q=wd(ZZ[i])*(1+.1*sin(ZZ[i]*22-w.t*5));A.push([R[i][0]-dy/m*q,R[i][1]+dx/m*q]);B.push([R[i][0]+dy/m*q,R[i][1]-dx/m*q])}const F=p=>n(p[0])+' '+n(p[1]);let g='',c='';for(let i=0;i<N;i++){const h=ZZ[i];if(h>.27&&h<.36)c+=`M${F(A[i])}L${F(A[i+1])}L${F(B[i+1])}L${F(B[i])}Z`;else if(i)g+=`M${F(A[i])}L${F(B[i])}`}const body=`M${A.map(F).join('L')}L${B.reverse().map(F).join('L')}Z`,k=w.big?1:.62;
 return`<path d="${body}" fill="#A26A5E" stroke="#744840" stroke-width="${1.3*k}" stroke-linejoin="round" paint-order="stroke"/>${w.big?`<path d="${g}" stroke="#875449" stroke-width=".4" opacity=".5"/>`:''}<path d="${c}" fill="#C1907F" stroke="#C1907F" stroke-width="${.3*k}"/>`}
function wormSvg(){const w=wm;if(!w)return'';const Z=i=>i/(NN-1);if(w.st=='peek'||w.st=='flee'||w.st=='pull'&&w.e<.02)return piece(w,w.P,w.P.map((_,i)=>Z(i)));const A=span(w),a=[],b=[],za=[],zb=[];for(let i=0;i<NN;i++){const s=i*w.SG;if(s<A[0]-1e-6){a.push(w.P[i]);za.push(Z(i))}else if(s>A[1]+1e-6){if(!b.length){b.push(w.hold);zb.push(A[1]/w.L)}b.push(w.P[i]);zb.push(Z(i))}}if(a.length){a.push(w.hold);za.push(A[0]/w.L)}return piece(w,a,za)+piece(w,b,zb)}
const mouthW=(q,op=1)=>{const m=Frog.at(q,Frog.mouth(op));return w2(m)};
const reach=()=>66+52*D.tong; // 从身子原点到能粘着的距离（青蛙单位）
const PL=(x,y,r)=>{const q=base();q.x=x;q.y=y;q.rot=r;return Frog.plant(q)},tgt=()=>wm?[wm.x,wm.big?-wm.out*.72:-wm.out*.62]:w2([120,-14]);
const grab=(st,s0=.01)=>{wm.st=st;wm.s0=s0;wm.e=0;if(st=='hung')for(let i=0;i<NN;i++)wm.V[i]=[...wm.P[i]]};
const crouch=(t,A)=>{const u=ez(t/A);msg='盯住，慢慢压低';o.lk=[1.3,.9];o.still=1;return PL(-3*u,3*u,3*u)};
// 小的：舌头粘住，连虫带舌头收回来，嘴一闭，咽
function gobble(){let h0=null,m0=null;const A=.42,B=.07,C=.045,E=.085,H=.42,S=.6;return{name:'gobble',dur:A+B+C+E+H+S,f(t){if(t<A)return crouch(t,A);t-=A;o.still=1;let q;
 if(t<B){const u=t/B;msg='舌头弹出去';q=PL(mix(-3,12,u),mix(3,-1,u),mix(3,7,u));o.op=min(1,u*2.4);h0=tgt();o.tip=m2(mouthW(q),h0,ez(u));return q}t-=B;
 if(t<C){msg='粘住';o.op=1;o.tip=h0;if(wm&&wm.st=='peek'){grab('hung',wm.L*.3);wm.hold=[...h0]}return PL(12,-1,7)}t-=C;
 if(t<E){const u=t/E;msg='收回来';q=PL(mix(12,2,u),mix(-1,0,u),mix(7,-3,u));o.op=1-.55*ss(.6,1,u);const p=m2(h0,mouthW(q,o.op),u*u);o.tip=p;o.bl=.5*u;if(wm){wm.hold=p;wm.e=ss(.55,1,u)}return q}t-=E;wm=null;
 if(t<H){const u=t/H;msg='一口闷';o.op=.45*(1-ss(0,.12,u));o.bl=.5*(1-ss(0,.3,u));o.th=1.5*ss(0,.15,u);return PL(2*(1-ez(u)),1.5*bell(u),-3*(1-ez(u)))}t-=H;
 {const u=t/S,b=bell(cl(u*1.15))**.6;msg='眼珠往下一压，咽了';o.bl=b;o.th=1.5*(1-ss(.35,.7,u));fat=max(fat,.3*ss(.4,.8,u));return PL(1.5*bell(u),2*bell(u),-5*bell(u))}}}}
// 大的，用舌头硬拽：拉不动，脚底打滑，舌头弹回来糊自己一脸
function tug(){let h0=null,p0=null,sl=0;const A=.42,B=.08,C=.06,E=1.35,F=.075,G=.2,R=.5;const sh=(q,x)=>{q.x+=x;q.ball[0]+=x;q.wr[0]+=x;return q},SL=20;return{name:'tug',dur:A+B+C+E+F+G+R,f(t){if(t<A)return crouch(t,A);t-=A;o.still=1;let q;
 if(t<B){const u=t/B;msg='舌头弹出去';q=PL(mix(-3,14,u),mix(3,-1,u),mix(3,8,u));o.op=min(1,u*2.4);h0=tgt();o.tip=m2(mouthW(q),h0,ez(u));return q}t-=B;
 if(t<C){msg='粘住了';o.op=1;o.tip=h0;if(wm&&wm.st=='peek'){grab('pull',min(wm.out*.3,5));wm.hold=[...h0]}return PL(14,-1,8)}t-=C;
 if(t<E){const u=t/E,b=ss(0,.22,u),pl=.5+.5*sin(t*13-1.5),k=b*(.75+.25*pl);sl=SL*ss(.3,1,u);msg=u<.3?'往后拽':'拽不动，脚底打滑了';q=PL(mix(14,-9,k),mix(-1,1.5,k),mix(8,-13,k));sh(q,sl);q.x+=sin(t*55)*.6*b;const st=sin(t*26);if(u>.3){q.ball[0]+=2.2*st;q.wr[0]-=2.2*st}o.op=1;o.bl=.75*b;
  if(wm){const dir=wm.x>X?1:-1,p=[wm.x-dir*(5+6*b+1.2*pl*b),h0[1]*(1-.18*b)];wm.hold=p;wm.out=max(wm.out,min(wm.goal+1.5,hypot(p[0]-wm.x,p[1])+wm.s0+.5));p0=p;o.tip=p;o.tw=1-.35*b}return q}t-=E;
 const fc=q=>w2(Frog.at(q,[44,-60]));
 if(t<F){const u=t/F;msg='啪';if(wm&&wm.st=='pull'){wm.st='flee';wm.goal=0}q=sh(PL(mix(-9,-14,u),mix(1.5,-1,u),mix(-13,-20,u)),SL);o.op=1;const e=fc(q);o.tip=[mix(p0[0],e[0],u),mix(p0[1],e[1],u)-9*bell(u)];o.bl=.6;return q}t-=F;
 if(t<G){const u=t/G;msg='糊了自己一脸';q=sh(PL(mix(-14,-10,u),3*bell(u),mix(-20,-12,ez(u))),SL);o.op=1;o.bl=1;o.tip=fc(q);o.lap=1;return q}t-=G;
 {const u=t/R,z=ez(u);msg='收好舌头，算了';q=sh(PL(-10*(1-z),2*bell(u),-12*(1-z)),SL);const c=ss(0,.35,u);o.op=1-ss(.3,.5,u);o.bl=1-ss(.05,.4,u);if(c<1){o.tip=m2(fc(q),mouthW(q,1),c);o.lap=1}return q}},end(){X+=SL*K*fl}}}
// 大的，低头用嘴咬：叼住 → 往后一仰整条拔出来 → 两只手轮流往嘴里塞 → 咽
const BX=24,BR=17,BY=1;
function bite(){let h0=null,dx=BX,s0=0;const A=.45,B=.1,C=.12,P=.55,N=6,HT=.27,S=.95;return{name:'bite',dur:A+B+C+P+N*HT+S,f(t){if(t<A){const q=crouch(t,A);if(wm)dx=max(8,min(42,(abs(wm.x-X)/K)-(Frog.at({x:0,y:BY,rot:BR},Frog.mouth(.9))[0])+2));return q}t-=A;o.still=1;let q;
 if(t<B){const u=t/B;msg='低头扑上去';q=PL(mix(-3,dx,u),mix(3,BY,u),mix(3,BR,u));o.op=min(1,u*2);return q}t-=B;
 if(t<C){const u=t/C;msg='用嘴咬住';q=PL(dx,BY,BR);o.op=mix(1,.3,ss(0,.5,u));const m=mouthW(q,o.op);if(wm&&wm.st=='peek'){s0=cl(wm.out+m[1],2,wm.out-1);grab('pull',s0)}if(wm)wm.hold=m;o.bl=.7*u;return q}t-=C;
 if(t<P){const u=t/P,z=ss(0,.75,u);msg=u<.5?'往后仰着拔':'整条拔出来了';q=PL(mix(dx,-6,z)+sin(t*50)*.6*(1-u),mix(BY,1,z),mix(BR,-13,z));o.op=.3;o.bl=.7*(1-ss(.6,.9,u));const m=mouthW(q,.3);if(wm){wm.hold=m;if(wm.st=='pull'){wm.out=max(wm.out,wm.s0+hypot(m[0]-wm.x,m[1])*1.02,mix(wm.goal,wm.L,ss(.3,.6,u)));if(u>.6)grab('hung',wm.s0)}}return q}t-=P;
 if(t<N*HT){const i=Math.floor(t/HT),u=t/HT-i,nr=i%2==0;msg='掌心朝嘴，勾住往里塞';q=PL(-6,1,-13-2.5*bell(u));const lift=min(1,t/.14);
  // 手的路线：[腕的位置, 手的角度, 手指勾多紧]；前臂不会翻掌，靠手腕往内扣让掌心对着嘴
  const KH=[[0,34,-14,48,.25],[.3,59,-31,38,.15],[.46,58,-32,82,1],[.72,49,-36,112,1],[.84,46,-29,90,.5],[1,34,-14,48,.25]],key=u=>{let k=0;while(k<KH.length-2&&u>KH[k+1][0])k++;const a=KH[k],b=KH[k+1],z=ez((u-a[0])/(b[0]-a[0]));return a.map((v,n)=>mix(v,b[n],z))},w0=[...q.wr];
  const hand=(on,dx)=>{const k=key(on?u:0),p=Frog.at(q,[k[1],k[2]]);return{wr:m2(w0,[p[0]+dx,p[1]],lift),ha:(k[3]-13)*lift,grip:k[4]*lift,shx:cl((k[1]-34)/24)*6*lift}};
  Object.assign(q,hand(nr,0));o.qf=hand(!nr,-6);const pu=ss(.42,.72,u);o.op=.34+.3*bell(cl((u-.25)/.5));o.bl=.55*bell(cl((u-.4)/.5));o.th=.5+1*((i+pu)/N);if(wm){wm.e=max(.001,(i+pu)/N)*.999;wm.hold=mouthW(q,o.op)}fat=max(fat,.8*(i+pu)/N);return q}t-=N*HT;wm=null;
 {const u=t/S,d=ss(0,.3,u);msg='眼珠一压一压，咽下去';q=PL(-6*(1-d),1+1.5*bell(u),-13*(1-d)-4*bell(u));const w0=[20,-4.4],p=Frog.at(q,[34,-14]);q.wr=m2(p,w0,d);q.ha=35*(1-d);q.grip=.25*(1-d);o.qf={wr:[mix(p[0]-6,20,d),mix(p[1],-4.4,d)],ha:q.ha,grip:q.grip};o.op=.34*(1-ss(0,.12,u));o.bl=max(bell(cl((u-.12)/.36)),bell(cl((u-.52)/.36)))**.6;o.th=1.6*(1-ss(.5,.85,u));fat=max(fat,ss(.3,.8,u));return q}}}}
const push=(...a)=>Q.push(...a),face=x=>{if((x-X)*fl<0){fl0=-fl0;push(turn())}};let fl0=1;
const maxL=dir=>(dir>0?W-X-40*K-8:X-40*K-8)/K;
function hop(cm,hi){let L=(cm??D.far)*50/K;if(maxL(fl0)<L*.8+20){fl0=-fl0;push(turn())}L=min(L,max(60,maxL(fl0)));push(jump(L,hi))}
function plan(m){fl0=fl;const r=Math.random();if(m=='auto')m=r<.3?'sit':r<.6?'jump':r<.72?'call':r<.86?'small':Math.random()<.3?'big':'look';
 if(m=='sit'){push(wait(rnd(2.2,4),'蹲着，喉咙一鼓一鼓'));if(Math.random()<.5)push(wait(.9,'挪挪屁股',(t,q)=>{q.x=2*sin(t/.9*PI*2);q.y=1.2*bell(t/.9);q.rot=2*sin(t/.9*PI*2)}));if(Math.random()<.35)push(wait(1.7,'抬高身子看看',(t,q)=>{const u=ss(0,.25,t/1.7)-ss(.75,1,t/1.7);q.rot=-9*u;q.y=-3*u;o.lk=[.6*u,-1.1*u]}));if(Math.random()<.3)push(turn())}
 if(m=='jump'){push(wait(.35));hop();push(wait(rnd(.7,1.4)))}
 if(m=='call')push(wait(.4),call(),wait(rnd(1.4,2.4),'歇口气'));
 if(m=='small'||m=='bigF'||m=='bigS'||m=='big'||m=='look'){const big=m!='small',how=m=='big'?(Math.random()*100<D.fail?'bigF':'bigS'):m,R=how=='bigS'?(Frog.at({x:BX,y:BY,rot:BR},Frog.mouth(.9))[0]-2)*K:reach()*K*(big?1:.95);let x=null;for(let i=0;i<40;i++){const d=(Math.random()<.5?1:-1)*rnd(max(45,R+6),max(130,R+50)),y=X+d;if(y>26&&y<W-26){x=y;break}}if(x==null)x=X<W/2?min(W-26,X+R+30):max(26,X-R-30);mkWorm(x,big);push(wait(1.3,big?'冒出来一条大的':'冒出来一条小的'));face(x);push(wait(.5,'看见了',(t,q)=>{q.rot=-4*bell(t/.5)}));
  if(how=='look'){push(wait(1.6,'太大了，看一眼就算了',(t,q)=>{const u=ss(0,.2,t/1.6)-ss(.7,1,t/1.6);q.rot=-5*u;o.lk=[1.3*u,.6*u]}));push({name:'near',dur:0,f:()=>base(),end(){if(wm)wm.st='flee',wm.goal=0}});push(turn(),wait(1));return}
  push({name:'near',dur:0,f:()=>base(),end(){const gap=(abs(wm.x-X)-R)/K;if(gap>14)Q.unshift(jump(gap,38),wait(.35,'够近了'))}});push(how=='bigF'?tug():how=='bigS'?bite():gobble());push(wait(how=='bigF'?1.2:1.6,how=='bigF'?'跟没事一样':'吃饱了'))}}
let pose=base(),last={};
function step(d){t+=d;bk+=d;if(bk>nx){bk=0;nx=rnd(3,8)}ln-=d;if(ln<0){lt=[rnd(-1.3,1.3),rnd(-.3,.3)];ln=rnd(1.5,5)}for(const i of[0,1])lk[i]+=(lt[i]-lk[i])*min(1,d*14);if(!job||job.name=='sit'||job.name=='jump')fat=max(0,fat-d*.05);
 o={};if(!job){if(!Q.length)plan(mode);job=Q.shift();job.t=0}job.t+=d;let q=job.f(min(job.t,job.dur));if(job.t>=job.dur){const e=job;job=null;const fl1=fl;if(e.end)e.end();if(['jump','turn','near','tug'].includes(e.name)){o={bl:o.bl};q=base()}}
 pose=q;wormStep(d);last=o}
function svg(){const u=bk<.34?sin(min(1,bk/.34)*PI)*1.35:0,p=t%4.6,th=last.th!=null?last.th:last.still?0:(p<3.3?(.5-.5*cos(p/3.3*PI*2*10))*.8*min(1,p*3,(3.3-p)*3):0),br=(last.br!=null?last.br:.5-.5*cos(t*PI*2/2.6))+fat*2.2,k=last.sx??1;
 const f=Frog.svg({q:pose,bl:min(1,max(u,last.bl||0)),th,br,lk:last.lk||lk,sac:last.sac||0,op:last.op||0,qf:last.qf,split:!!last.qf&&!!wm,id:'f'});let tg='';if(last.tip){const m=mouthW(pose,last.op||1),a=last.tip,tw=last.tw||1,mx=(m[0]+a[0])/2+(last.lap?5*fl:0),my=(m[1]+a[1])/2+(last.lap?-1:last.tw?0:-1.5),L=`M${m[0].toFixed(2)} ${m[1].toFixed(2)}Q${mx.toFixed(2)} ${my.toFixed(2)} ${a[0].toFixed(2)} ${a[1].toFixed(2)}`;tg=`<g stroke-linecap="round" fill="none"><path d="${L}" stroke="#A6484F" stroke-width="${2.7*tw}"/><circle cx="${a[0].toFixed(2)}" cy="${a[1].toFixed(2)}" r="1.9" fill="#EC9A9B" stroke="#A6484F" stroke-width=".7"/><path d="${L}" stroke="#EC9A9B" stroke-width="${1.7*tw}"/></g>`}
 const hung=wm&&wm.st!='peek'&&wm.st!='flee',W1=wormSvg(),F=`<g transform="translate(${X.toFixed(2)} 0) scale(${(K*fl*(abs(k)<.28?.28*(k<0?-1:1):k)).toFixed(4)} ${K})">${f}</g>`;const TP=Frog.Fr.top?`<g transform="translate(${X.toFixed(2)} 0) scale(${(K*fl).toFixed(4)} ${K})">${Frog.Fr.top}</g>`:'';return(hung?'':W1)+F+(hung?W1:'')+TP+tg}
return{D,step,svg,set(m){mode=m;Q=[];job=null;if(wm){if(wm.st=='peek'||wm.st=='flee')wm.st='flee',wm.goal=0;else wm=null}o=last={};pose=base()},init(w){const k=X/W;W=w;X=w*k;K=D.len*50/89},reset(x){X=x;fl=1;Q=[];job=null;wm=null;fat=0;pose=base();last={}},size(v){D.len=v;K=v*50/89},get X(){const p=pose;return X+(p.x||0)*K*fl},get y(){return(pose.y||0)*K},get msg(){return msg},get wm(){return wm},get job(){return job&&job.name},get pose(){return pose},get K(){return K}}})();
