// ================== 枫叶（秋）：整片一张，不描边，叶脉直接画在叶面上 ==================
// 一片 = 立体的薄片：绕三个方向转、卷边，都只是给角度，翻滚时正反面、明暗自己变。
// draw(g,{k 叶形, c 颜色, R 半径, rz 平面里转, rx ry 往里翻, curl 卷多少, id})，原点是叶柄接叶子的地方
const Mp=(()=>{const{sin,cos,PI,abs,min,max,hypot,floor}=Math,D=PI/180,mix=(a,b,u)=>a+(b-a)*u,cl=(v,a=0,b=1)=>min(b,max(a,v)),hs=(i,j=0)=>{const v=sin(i*41.31+j*17.77+1.7)*43758.5453;return v-floor(v)};
// 裂片 [朝向, 长]；sn 凹口多深；bw 裂片鼓多少；tooth 锯齿 [几个, 多大]
const KIND={
 jz:{n:'鸡爪枫',L:[[0,1],[37,.95],[75,.78],[116,.46]],sn:.25,bw:.06,tooth:[7,.02],pet:.62},
 yb:{n:'元宝枫',L:[[0,1],[48,.93],[98,.68]],sn:.47,bw:.04,tooth:[0,0],pet:.7},
 fx:{n:'枫香',L:[[0,1],[64,.96]],sn:.46,bw:.075,tooth:[9,.012],pet:.75},
 tf:{n:'糖枫',L:[[0,1],[50,.95],[106,.6]],sn:.42,bw:.05,tooth:[2,.13],pet:.7}};
// [靠叶心, 靠叶尖, 叶脉, 背面, 叶柄]
const COL={red:['#D8432B','#B3221F','#F0A070','#D98B72','#8E2A20'],org:['#EFA02E','#DA5A1E','#FFD98C','#E3AE78','#A24A1E'],yel:['#EDBB35','#D9921B','#FBE79C','#E2C67E','#9A6A22'],dry:['#C08A4C','#8C5429','#DDB57E','#B79468','#6B4322'],half:['#D9A233','#A8431F','#F3D08A','#CDA06A','#7C3E1E']};
const hx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mc=(a,b,u)=>a.map((v,i)=>mix(v,b[i],u)),css=c=>`rgb(${c.map(v=>Math.round(cl(v,0,255)))})`;
const cache={};function geo(k){if(cache[k])return cache[k];const q=KIND[k],A=[];for(const[a,l]of q.L)for(const e of a?[-1,1]:[1])A.push([a*e*D,l]);A.sort((a,b)=>a[0]-b[0]);const pt=(a,r)=>[sin(a)*r,-cos(a)*r],H=[];
 A.forEach(([a,l],i)=>{for(const e of[-1,1]){const nb=A[i+e],S=nb?pt((a+nb[0])/2,q.sn*mix(1,min(l,nb[1])/max(l,nb[1]),.5)):[e*.03,.03],T=pt(a,l),dx=T[0]-S[0],dy=T[1]-S[1],L=hypot(dx,dy),nx=-dy/L*e,ny=dx/L*e,P=[],[tn,ta]=q.tooth,M=tn>3?tn*3:18;
  for(let j=0;j<=M;j++){const t=j/M;let o=q.bw*sin(PI*t**.8)*(nb?1:1.5)*(l<.7?.8:1);if(tn>3)o+=ta*(1-(t*tn)%1)*(t<.96)*(t>.05);else if(tn)for(const c of nb?[.42,.7]:[.3,.52,.74]){const z=(t-c)/.13;if(z>-1.1&&z<=.28)o+=ta*(l<.8?.7:1)*(c>.6?.72:1)*(z<0?(1+z/1.1)**1.5:1-z/.28)}P.push([S[0]+dx*t+nx*o,S[1]+dy*t+ny*o])}H.push({P,T,a,e,l,S})}});
 return cache[k]={H,q,A}}
function draw(g,o){const{H,q,A}=geo(o.k||'jz'),R=o.R||40,C=(Array.isArray(o.c)?o.c:COL[o.c||'red']).map(hx),id=o.id||1,cu=o.curl??.25,cx=cos(o.rx||0),sx=sin(o.rx||0),cy=cos(o.ry||0),sy=sin(o.ry||0),cz=cos(o.rz||0),sz=sin(o.rz||0);
 // 叶尖往上卷，每个裂片卷得不一样；靠中脉再折一点
 const wr=(x,y,k=0)=>{const r=x*x+y*y,i=Math.round(Math.atan2(x,-y)*2.2);let z=cu*r*(.6+.7*hs(id,i+9))+.035*k,s=1-cu*.16*r;x*=s;y*=s;let X=x*cz-y*sz,Y=x*sz+y*cz;if(o.m){const p=o.m(X,Y,z);return[p[0]*R,p[1]*R,p[2]*R]}const Y1=Y*cx-z*sx,Z1=Y*sx+z*cx,X1=X*cy+Z1*sy,Z2=-X*sy+Z1*cy;return[X1*R,Y1*R,Z2*R]};
 const O=wr(0,0),F=H.map(h=>{const P=h.P.map(p=>wr(p[0],p[1],1)),T=wr(h.T[0],h.T[1]),m=P[P.length>>1];let nx=(T[1]-O[1])*(m[2]-O[2])-(T[2]-O[2])*(m[1]-O[1]),ny=(T[2]-O[2])*(m[0]-O[0])-(T[0]-O[0])*(m[2]-O[2]),nz=(T[0]-O[0])*(m[1]-O[1])-(T[1]-O[1])*(m[0]-O[0]);const l=hypot(nx,ny,nz)||1,s=h.e;return{h,P,T,n:[nx/l*s,ny/l*s,nz/l*s],z:(T[2]+m[2])/2}}).sort((a,b)=>a.z-b.z);
 g.save();g.lineJoin=g.lineCap='round';
 const pet=()=>{const L=q.pet,b=.22*(hs(id,3)-.5),p=[0,.35,.7,1].map(u=>wr(b*u*u*L*2,L*u));g.beginPath();g.moveTo(...p[0]);g.bezierCurveTo(p[1][0],p[1][1],p[2][0],p[2][1],p[3][0],p[3][1]);g.strokeStyle=css(C[4]);g.lineWidth=R*.036;g.stroke();g.beginPath();g.arc(p[3][0],p[3][1],R*.028,0,7);g.fillStyle=css(C[4]);g.fill()};const pz=wr(0,q.pet)[2]<O[2];if(pz)pet();
 for(const f of F){const bk=f.n[2]<0,lt=f.n.map(v=>bk?-v:v),li=-.42*lt[0]-.62*lt[1]+.66*lt[2]-.62,sh=c=>li>0?mc(c,[255,246,214],min(.3,li*.55)):mc(c,[52,16,24],min(.45,-li*.5)),a=hs(id,20+Math.round(f.h.a*9)),i=bk?mc(C[3],C[0],.15):C[0],e=bk?mc(C[3],C[1],.35):mc(C[1],C[0],a*.35),G=g.createLinearGradient(O[0],O[1],f.T[0]+.01,f.T[1]+.01);G.addColorStop(0,css(sh(i)));G.addColorStop(.28,css(sh(mc(i,e,.25))));G.addColorStop(.8,css(sh(e)));G.addColorStop(1,css(sh(mc(e,[96,52,26],.35+.3*(o.dry||0)))));
  g.beginPath();g.moveTo(O[0],O[1]);for(const p of f.P)g.lineTo(p[0],p[1]);g.closePath();g.fillStyle=G;g.strokeStyle=G;g.lineWidth=R*.012;g.fill();g.stroke();
  // 叶脉：中间一根，两边几根细的，都在这张叶面里
  g.strokeStyle=css(mc(bk?C[4]:C[2],e,bk?.45:.42));g.lineWidth=R*.017;g.beginPath();g.moveTo(O[0],O[1]);g.lineTo(mix(O[0],f.T[0],.93),mix(O[1],f.T[1],.93));g.stroke();g.lineWidth=R*.009;g.beginPath();for(const u of[.4,.56,.72]){const p=f.P[Math.round(f.P.length*(u*.95))]||f.T,b=u-.12,x=mix(O[0],f.T[0],b),y=mix(O[1],f.T[1],b);g.moveTo(x,y);g.lineTo(mix(x,p[0],.74),mix(y,p[1],.74))}g.stroke()}
 if(!pz)pet();g.restore()}
return{draw,KIND,COL,geo}})();
if(typeof module!='undefined')module.exports=Mp;
