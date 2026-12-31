// ================== 白菜上能啃的一处：叶边在哪儿、身子怎么骑、咬一口算哪儿 ==================
// c={x 白菜在哪, gy() 地面 y, o 白菜的画法, bites:{} , ver}；rank 第几片叶子，e 哪一侧 ±1，s 从哪儿开始咬
const Nib=(()=>{const{sin,cos,PI,abs,min,max,hypot,atan2}=Math,mix=(a,b,u)=>a+(b-a)*u,cl=(v,a=0,b=1)=>min(b,max(a,v));let tmp=null;
function site(c,rank,e,o={}){const s1=o.s??.83,map={rank};tmp=tmp||document.createElement('canvas').getContext('2d');Cabbage.drawPlant(tmp,{...c.o,map});const at=map.at,P=c.o.px||150;
 // 叶边量一遍，抹平小折角
 let E=[];for(let s=.2;s<=1.0001;s+=.01){const p=at(min(s,.999),e),i=at(min(s,.999),e*.5);E.push([p[0],p[1],i[0],i[1],s])}for(let k=0;k<5;k++)E=E.map((p,i)=>i&&i<E.length-1?[0,1,2,3].map(j=>(E[i-1][j]+2*p[j]+E[i+1][j])/4).concat(p[4]):p);
 const L=[0];for(let i=1;i<E.length;i++)L.push(L[i-1]+hypot(E[i][0]-E[i-1][0],E[i][1]-E[i-1][1]));
 const on=l=>{let i=1;while(i<L.length-1&&L[i]<l)i++;const f=(l-L[i-1])/((L[i]-L[i-1])||1),A=E[i-1],B=E[i],p=[mix(A[0],B[0],f),mix(A[1],B[1],f)],q=[mix(A[2],B[2],f),mix(A[3],B[3],f)],d=hypot(q[0]-p[0],q[1]-p[1])||1;return{p,n:[(q[0]-p[0])/d,(q[1]-p[1])/d]}},lOf=s=>{const i=E.findIndex(p=>p[4]>=s);return L[max(0,i)]},l0=lOf(s1),side=sign0(on(l0).n[0]<0?1:-1);
 const wx=p=>[c.x+p[0],c.gy()+p[1]];
 // 身子骑在叶边上：后脚到前脚那一段叶边连一条线，整体往前走、往里低头，一步一步
 const STEP=10.5,TILT=5,base=u=>{const A=on(l0-62*u).p,B=on(l0-6*u).p,a=atan2(B[1]-A[1],B[0]-A[0]),n=on(l0-34*u).n,fl=(sin(a)*n[0]-cos(a)*n[1])<0?1:-1;let bul=0;for(let j=1;j<6;j++){const m=on(l0-62*u+56*u*j/6).p;bul=max(bul,((m[0]-A[0])*sin(a)-(m[1]-A[1])*cos(a))*fl)}return{A,a,fl,bul}};
 const frame=(k,u)=>{const{A,a,fl,bul}=base(u),a2=a+fl*TILT*k*PI/180,up=[sin(a)*fl,-cos(a)*fl],h=bul*.75,ox=A[0]+up[0]*h+cos(a)*k*STEP*u,oy=A[1]+up[1]*h+sin(a)*k*STEP*u,w=wx([ox+cos(a2)*24*u,oy+sin(a2)*24*u]);return{x:w[0],y:w[1],a:a2*180/PI,fl}};
 const feet=(k,u)=>{const g=(l,d)=>{const q=on(l);return wx([q.p[0]+q.n[0]*d*u,q.p[1]+q.n[1]*d*u])};return{hind:g(l0-(62-k*STEP)*u,5),mid:g(l0-max(16,30-k*STEP*.8)*u,8+k*1.5),front:g(l0-max(3,10-k*2)*u,7+k*4.5)}};
 // 画面上的点落在叶面哪儿
 const inv=(X,Y)=>{let s=s1,v=e;for(let i=0;i<26;i++){const p=at(s,v),h=.004,a=at(s+h,v),b=at(s,v+h*e),J=[(a[0]-p[0])/h,(b[0]-p[0])/(h*e),(a[1]-p[1])/h,(b[1]-p[1])/(h*e)],D=J[0]*J[3]-J[1]*J[2]||1e-6,dx=X-p[0],dy=Y-p[1];s+=cl((J[3]*dx-J[1]*dy)/D,-.08,.08)*.8;v+=cl((-J[2]*dx+J[0]*dy)/D,-.2,.2)*.8;s=cl(s,.05,1.04)}const p=at(s,v);return{s,v,err:hypot(p[0]-X,p[1]-Y)}};
 const list=()=>c.bites[rank]||(c.bites[rank]=[]),done=[];
 return{side,rank,e,stances:o.stances||4,frame,feet,inv,ready(){return !this.done},done:0,p:0,k:0,
  // 嘴边还有没有叶子
  near(w){const x=w[0]-c.x,y=w[1]-c.gy(),q=inv(x,y);return q.err<1.2&&abs(q.v)<1.05&&!done.some(b=>hypot(b[0]-x,b[1]-y)<b[2]*.5)},
  bite(X,Y,u,nk){const x=X-c.x,y=Y-c.gy(),q=inv(x,y);if(q.err>2.5||abs(q.v)>1.6)return;const r=(o.r||3.6)*u*(.9+.22*Math.random());list().push([q.s,q.v,r/P]);
   // 这一口到脖子之间本来就啃空了，叶边上的碎屑一起带走
   if(nk)for(const f of[.35,.7]){const z=inv(mix(x,nk[0]-c.x,f),mix(y,nk[1]-c.gy(),f));if(z.err<1.5&&abs(z.v)<1.7)list().push([z.s,z.v,r*1.05/P])}done.push([x,y,r]);c.ver++},
  // 接着上次的地方
  reset(){done.length=0;c.bites[rank]=[];c.ver++;this.done=0;this.p=0;this.k=0}}}
const sign0=v=>v<0?-1:1;return{site}})();
