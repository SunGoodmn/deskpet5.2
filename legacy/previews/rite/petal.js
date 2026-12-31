// ---------- 花瓣：一张会卷的曲面。卷起来是球的一层，松开就是莲花瓣 ----------
// Rb 球半径；ext 从底绕到哪儿（1 绕到顶）；op 打开多少；tw 斜着绕；roll 把叶面转向人
const Bud=(()=>{let NV=24,NS=16;const EL=13/DEG,cE=cos(EL),sE=sin(EL),LT=(()=>{const a=[-.55,.55,.66],l=Math.hypot(...a);return a.map(v=>v/l)})(),mx=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u),css=(c,a=1)=>`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a})`;
const pro=p=>[p[0],-(p[2]*cE-p[1]*sE),p[1]*cE+p[2]*sE];
function mesh(o){const{Rb,ext=1,len=Rb*PI*ext,W,phi,op=0,a0=.15,a1=.9,z0=0,sh=.62,notch=0,wave=0,seed=0,tuck=.03,cup=.2,tw=0,roll=0,ex=.6,en=.9,r0=0}=o;
 const r=[r0*op],z=[0],M=NV*3;for(let i=1;i<=M;i++){const v=(i-.5)/M,al=mix(PI*v*ext,a0+a1*v,op);r.push(r[i-1]+cos(al)*len/M);z.push(z[i-1]+sin(al)*len/M)}
 const cr=cos(roll*op),sr=sin(roll*op);
 return(v,s)=>{const v1=v*(1-notch*Math.exp(-((s/.42)**2)))*(1+wave*mix(.35,.08,op)*sin(s*5+seed*2)*v*v),f=Math.max(0,Math.min(1,v1))*M,i=Math.min(M-1,f|0),rr=mix(r[i],r[i+1],f-i),zz=mix(z[i],z[i+1],f-i),w=W*Math.pow(Math.max(0,sin(PI*Math.pow(Math.min(.999,v1*en+.03),sh))),ex),t=s*w*(1+wave*sin(v*13+seed+s*3)*Math.abs(s)*v),ph=phi+tw*v*(1-op),ra=Math.max(rr*(1+tuck*s*(1-op)),.001),d0=Math.max(-1.8,Math.min(1.8,t/Math.max(ra,len*.02))),d=o.full?mix(s*1.8,d0,ease((v-.12)/.3)):d0,cx=ra*cos(ph+d),cy=ra*sin(ph+d),ly=cos(ph)*t;
  return[mix(cx,rr*cos(ph)-t*sin(ph),op),mix(cy,rr*sin(ph)+ly*cr,op),z0+zz+cup*op*w*s*s-ly*sr*op+wave*op*w*.4*sin(v*13+seed+s*4)*Math.abs(s)*v]}}
const nrm=(at,v,s)=>{const e=.03,a=at(Math.max(.01,v-e),s),b=at(Math.min(.99,v+e),s),c=at(v,Math.max(-1,s-.08)),d=at(v,Math.min(1,s+.08)),u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],w=[d[0]-c[0],d[1]-c[1],d[2]-c[2]],n=[w[1]*u[2]-w[2]*u[1],w[2]*u[0]-w[0]*u[2],w[0]*u[1]-w[1]*u[0]],l=Math.hypot(...n)||1;return n.map(v=>v/l)};
// 先画朝里的面（外层到里层），再画朝外的面（里层到外层），一层压一层
function draw(cx,petals,mid){cx.lineJoin=cx.lineCap='round';const L=petals.map(o=>{const at=mesh(o),I=[],O=[],P=[],face=n=>n[1]*cE+n[2]*sE>0;for(let i=0;i<=NV;i++){P.push([]);for(let j=0;j<=NS;j++)P[i].push(at(i/NV,j/NS*2-1))}
  const Zq=[];for(let i=0;i<NV;i++)for(let j=0;j<NS;j++){const v=(i+.5)/NV,s=(j+.5)/NS*2-1;let n=nrm(at,v,s);const out=face(n);if(!out)n=n.map(v=>-v);const k=Math.max(0,n[0]*LT[0]+n[1]*LT[1]+n[2]*LT[2]),b=out?mx(o.dk,o.lt,Math.pow(k,1.15)):mx(o.in0,o.in1,.12+.88*Math.pow(k,.9)),q=[P[i][j],P[i+1][j],P[i+1][j+1],P[i][j+1]].map(pro);Zq.push({out,z:q[0][2]+q[2][2],q,c:css(out?mx(b,o.pale,(o.foot??.28)*Math.pow(1-v,3)):mx(b,o.glow||o.pale,(o.gl??.2)*Math.pow(1-v,2)))})}
  Zq.sort((a,b)=>a.z-b.z).forEach(t=>(t.out?O:I).push(t));
  let V0=null,V1=null;const line=(vs,col,wd,dx=0)=>{for(let i=1;i<vs.length;i++){const m=[(vs[i][0]+vs[i-1][0])/2,(vs[i][1]+vs[i-1][1])/2],out=face(nrm(at,...m)),a=pro(at(...vs[i-1])),b=pro(at(...vs[i]));(out?O:I).push({l:[a,b],c:col===V0&&!out?V1:col,w:typeof wd=='function'?wd(i/vs.length):wd,dx})}};
  const ve=o.vein??1;if(ve>0){const V=css(mx(o.dk,o.vc,.3+.7*ve)),Vi=css(o.vi||o.vc);V0=V;V1=Vi;line(Array.from({length:NV+1},(_,i)=>[i/NV*.94,0]),V,t=>mix(o.vw*2.2,o.vw*.5,t));for(let k=0;k<6;k++)for(const g of[-1,1]){const v0=.08+k*.135;line(Array.from({length:9},(_,i)=>{const t=i/8;return[Math.min(.98,v0+t*(.19-.012*k)+.07*t*t),g*.9*Math.pow(t,.8)]}),V,t=>mix(o.vw*1.1,o.vw*.3,t))}}
  const E=[];for(let i=0;i<=NV;i++)E.push([i/NV,-1]);for(let j=1;j<=NS*2;j++)E.push([1,j/NS-1]);for(let i=NV-1;i>=0;i--)E.push([i/NV,1]);
  const c=pro(at(.5,0));return{I,O,E:E.map(e=>pro(at(...e))),Ef:E.map(e=>face(nrm(at,Math.min(.97,e[0]),e[1]*.97))),z:o.zk??c[2],rk:o.rank,o}});
 const put=s=>{cx.beginPath();if(s.q){s.q.forEach((p,i)=>i?cx.lineTo(p[0],p[1]):cx.moveTo(p[0],p[1]));cx.closePath();cx.fillStyle=cx.strokeStyle=s.c;cx.lineWidth=.5;cx.fill();cx.stroke()}else{cx.moveTo(...s.l[0]);cx.lineTo(...s.l[1]);cx.strokeStyle=s.c;cx.lineWidth=s.w;cx.stroke()}};
 const run=(p,f,c,w)=>{cx.strokeStyle=c;cx.lineWidth=w;cx.beginPath();let on=0;for(let i=0;i<p.E.length;i++){if(p.Ef[i]!==f){on=0;continue}on?cx.lineTo(p.E[i][0],p.E[i][1]):cx.moveTo(p.E[i][0],p.E[i][1]);on=1}cx.stroke()};
 for(const f of[false,true]){if(f&&mid)mid();[...L].sort((a,b)=>f?a.rk-b.rk||a.z-b.z:b.rk-a.rk||a.z-b.z).forEach(p=>{{cx.globalCompositeOperation='source-atop';run(p,f,css(p.o.shd,.3),p.o.ew*4.4);run(p,f,css(p.o.shd,.38),p.o.ew*2.6);cx.globalCompositeOperation='source-over'}(f?p.O:p.I).forEach(put);run(p,f,css(f?p.o.edge:p.o.ei||p.o.edge),p.o.ew)})}}
// ---------- 会拧的菜梗：底下不动，越往上转得越多；c 从平顶长成托着球的杯子 ----------
const NL=8;
function stem(cx,o,phase){const{H,w,rb,c,th,cup=.4,H0=H,wi=0}=o,wf=v=>ease((wi*1.3-(1-v))/.3),Y=(c,d,v)=>mx(c,d,wf(v)),ST=[206,176,112],SD=[120,88,46],SO=[70,50,26],SV=[112,82,42],N=72,M=16,lob=u=>Math.pow(.5+.5*cos(NL*u),.8);
 const rim=u=>{const b=mix(0,1,c),be=(20+(30*cup-2)*b+18*cup*b*lob(u))/DEG,R=rb*1.035,f=ease(c*1.6);return[mix(w*(1.06+.03*cos(11*u)),Math.max(w*(.98+.05*lob(u)),R*sin(be)),f),mix(0,rb-R*cos(be),f)]};
 const at=(u,v)=>{const[rr,rz]=rim(u),k=1-v,B=[[w*.99,-H],[w*(.88-.1*c),-H*mix(.45,.42,c)],[mix(w*.98,Math.max(w*.8,rr*.86),c),rz-mix(H*.3,rb*.3+3,c)],[rr,rz]],b=[k*k*k,3*k*k*v,3*k*v*v,v*v*v],r=(B[0][0]*b[0]+B[1][0]*b[1]+B[2][0]*b[2]+B[3][0]*b[3])*(1+.075*c*cos(NL*u)*sin(PI*Math.min(1,v*.92+.04))),z=B[0][1]*b[0]+B[1][1]*b[1]+B[2][1]*b[2]+B[3][1]*b[3],p=u+th*ease(v*.9+.05);return[r*cos(p),r*sin(p),z]};
 const inn=(u,q)=>{const[rr,rz]=rim(u),r=rr*q,z=c>0?mix(rz*q*q,Math.max(0,rb-Math.sqrt(Math.max(0,rb*rb*1.07-r*r))),.6):0,p=u+th;return[r*cos(p),r*sin(p),Math.min(rz,z)-.3]};
 const nz=(f,u,v)=>{const e=.02,a=f(u,Math.max(0,v-e)),b=f(u,Math.min(1,v+e)),g=f(u-e,v),d=f(u+e,v),A=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],D2=[d[0]-g[0],d[1]-g[1],d[2]-g[2]],n=[D2[1]*A[2]-D2[2]*A[1],D2[2]*A[0]-D2[0]*A[2],D2[0]*A[1]-D2[1]*A[0]],l=Math.hypot(...n)||1;return n.map(x=>x/l)};
 cx.lineJoin=cx.lineCap='round';const poly=(q,col)=>{cx.beginPath();q.forEach((p,i)=>i?cx.lineTo(p[0],p[1]):cx.moveTo(p[0],p[1]));cx.closePath();cx.fillStyle=cx.strokeStyle=col;cx.lineWidth=.5;cx.fill();cx.stroke()};
 const stroke=(pts,col,wd)=>{for(let i=1;i<pts.length;i++){const[a,A]=pts[i-1],[b,B1]=pts[i];if(!A||!B1)continue;cx.beginPath();cx.moveTo(a[0],a[1]);cx.lineTo(b[0],b[1]);cx.strokeStyle=col;cx.lineWidth=typeof wd=='function'?wd(i/pts.length):wd;cx.stroke()}};
 const rl=Array.from({length:N*2+1},(_,i)=>{const u=i/N*PI;return[at(u,1),u]});
 if(!phase){ // 里面：断口，或者杯子的内壁
  const Q2=[];for(let i=0;i<N;i++)for(let j=0;j<5;j++){const u=i/N*2*PI,u2=(i+1)/N*2*PI,q=[inn(u,j/5),inn(u,(j+1)/5),inn(u2,(j+1)/5),inn(u2,j/5)].map(pro);Q2.push({z:q[1][2],q,j})}Q2.sort((a,b)=>a.z-b.z).forEach(s=>poly(s.q,css(Y(mx([96,66,110],[34,18,44],c*.8),[176,146,90],1))));
  if(c<.4)stroke(Array.from({length:49},(_,i)=>[pro(inn(i/24*PI,.72)),1]),css([164,128,184],1-c*2.5),.84);stroke(rl.map(([p])=>[pro(p),1]),css(Y([20,10,27],SO,1)),1.1);return}
 // 外壁
 const Qs=[];for(let i=0;i<N;i++)for(let j=0;j<M;j++){const u=(i+.5)/N*2*PI,v=(j+.5)/M,n=nz(at,u,v);if(n[1]*cE+n[2]*sE<=-.22||at(u,v)[1]<-1.5)continue;const k=Math.max(0,n[0]*LT[0]+n[1]*LT[1]+n[2]*LT[2]),gr=.5-.5*cos(NL*u),q=[[i,j],[i,j+1],[i+1,j+1],[i+1,j]].map(([a,b])=>pro(at(a/N*2*PI,b/M)));Qs.push({z:q[0][2]+q[2][2],q,c:css(mx(mx(mx([24,12,31],[92,60,110],Math.pow(k,1.05)),[16,7,21],.42*c*gr),mx(mx(SD,ST,Math.pow(k,.8)),[96,68,34],.4*gr),wf(v)))})}
 if(phase==2){cx.globalCompositeOperation='source-atop';stroke(rl.map(([p])=>[pro(p),p[1]>-1]),`rgba(5,1,9,${.4*Math.min(1,c*3)})`,5);cx.globalCompositeOperation='source-over';return}
 const SL=[-1,1].map(g=>Array.from({length:M+1},(_,j)=>{let b=null;for(let i=0;i<N;i++){const p=pro(at(i/N*2*PI,j/M));if((!b||p[0]*g>b[0]*g)&&(j<M||p[1]>-99))b=p}return b}));poly([...SL[0].slice(0,14),...SL[1].slice(0,14).reverse()],css(Y([24,12,31],SD,.35)));
 Qs.sort((a,b)=>a.z-b.z).forEach(s=>poly(s.q,s.c));
 const vis=(u,v)=>{const n=nz(at,u,v);return n[1]*cE+n[2]*sE>.05&&at(u,v)[1]>0},V=css(o.vc);
 // 纹路就用原来那几道：先按平面图上的位置贴到梗上，之后梗怎么拧，它就怎么斜；背面补几道，转过来才不会空
 if(!o.mk.pts){const zv=v=>{const k=1-v;return-H0*k*k*k-H0*.45*3*k*k*v-H0*.3*3*k*v*v},g=o.g0,A=[[-.42,.2,.36],[.4,.36,.36],[-.3,.62,.4],[.34,.82,.34],[-.62,.9,.26]],vm=(x,y)=>{const Y=(g*y+2)*.7+4.3,z=(w*.92*Math.sqrt(1-x*x)*sE-Y)/cE;let lo=.01,hi=.99;for(let n=0;n<14;n++){const m=(lo+hi)/2;zv(m)<z?lo=m:hi=m}return lo},arc=(a,b,v)=>Array.from({length:15},(_,i)=>{const t=i/14;return[mix(a,b,t),Math.max(.015,v+.13*(2*t-1)**2)]}),ac=x=>Math.acos(Math.max(-.94,Math.min(.94,x)));
  o.mk.pts=[...A.map(([x,y,q])=>arc(ac(x-q),ac(x+q),vm(x,y))),...[[3.55,.52],[3.8,.2],[4.35,.66],[4.55,.36],[5.15,.55],[5.2,.2],[5.95,.64],[6.05,.38],[5.95,.12]].map(([u,v])=>arc(u-.36,u+.36,v))]}
 for(const P of o.mk.pts)stroke(P.map(([u,v])=>[pro(at(u,v)),vis(u,v)]),wi>0?css(Y(o.vc,SV,P[7][1])):V,1.12);
 // 轮廓和杯口
 for(const g of[-1,1]){const P=[];for(let j=0;j<=M;j++){let b=null;for(let i=0;i<N;i++){const p=pro(at(i/N*2*PI,j/M));if(!b||p[0]*g>b[0]*g)b=p}P.push([b,1])}if(wi>0)for(let j=1;j<P.length;j++)stroke([P[j-1],P[j]],css(Y([20,10,27],SO,j/M)),1.1);else stroke(P,css([20,10,27]),1.1)}
 stroke(rl.map(([p])=>[pro(p),p[1]>-1.2]),css(Y(mx([20,10,27],[134,100,152],c),[222,196,138],1)),mix(1.1,1.2,c))}
return{draw,mesh,pro,stem,res:(a,b)=>{NV=a;NS=b}}})();
