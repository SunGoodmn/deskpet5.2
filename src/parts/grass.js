// ================== 草和野菜（夏）：每片叶子、每根茎、每片花瓣、每粒种子都是单独一个零件 ==================
// 单位 50 = 1 厘米，5 = 1 毫米。y 往下为正，植株根在 (0,0)。
// 一片叶子 = {x,y 根的位置, a 朝向, len 长, w 半宽, cv 弯多少（正 = 往自己那边垂下去）, fl 侧过来多少 0–1, sh 叶形, c 颜色, bite 被啃掉多少 0–1}
// 动画以后只要改这些数，不用换图。
const Gs=(()=>{const{sin,cos,PI,abs,min,max,sqrt,floor,hypot,atan2}=Math,cl=(v,a=0,b=1)=>min(b,max(a,v)),mix=(a,b,u)=>a+(b-a)*u,ez=u=>{u=cl(u);return u*u*(3-2*u)};
const hs=(i,j=0)=>{const v=sin(i*41.31+j*17.77+1.7)*43758.5453;return v-floor(v)},rg=(i,j,a,b)=>a+hs(i,j)*(b-a);
// [正面, 背光那半, 边线, 叶脉]
const C={g0:['#5E9A3C','#4B8431','#33611F','#9CC874'],g1:['#79B24A','#639B3B','#3F7326','#B4D98A'],g2:['#94C45C','#7CAE49','#50842F','#CBE6A2'],g3:['#4C8537','#3E722D','#2A541D','#86B566'],
 dan:['#5F9A45','#4C8437','#2F5C23','#C6D99A'],ixe:['#7DAE7C','#67986A','#3F6C48','#CFE3C4'],fle:['#86B456','#6E9C44','#47722B','#C8E09E'],she:['#6BA350','#568C40','#35642A','#C3DDA0'],fer:['#7DB54A','#659D3A','#3E7024','#BFDD8C']};
// ---------- 枯黄 ----------
// 草：一片草叶只有一种颜色，枯多少看有几片变了（y0 刚黄 → y1 草黄 → y2 褐）。野菜：整株连着变，和白菜一样。
Object.assign(C,{y0:['#C2B84E','#A59A3C','#6E6526','#E2DA8E'],y1:['#D2B066','#B5924C','#7A5E2C','#EBD49A'],y2:['#A87F4A','#8C6638','#5B4122','#CBA673'],y3:['#BFA36C','#A08551','#6A5430','#E0CB9C']});
let DR=0;const HX=new Map,hx=h=>{let v=HX.get(h);if(!v)HX.set(h,v=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)));return v},dye=(h,d=DR)=>{if(d<=0||typeof h!='string'||h[0]!='#'||h.length!=7)return h;const c=hx(h),l=(c[0]*.35+c[1]*.55+c[2]*.1)/150,y=[208,180,84].map(v=>v*min(1.2,mix(.5,l,.8))),b=[158,120,76].map(v=>v*min(1.25,mix(.45,l,.85))),p=ez(d/.55),q=ez((d-.42)/.58);return'#'+c.map((v,i)=>Math.round(min(255,mix(mix(v,y[i],p),b[i],q))).toString(16).padStart(2,'0')).join('')},dyes=a=>DR>0&&Array.isArray(a)?a.map(h=>dye(h)):a;
// 一片叶子枯到 d：先塌、再变窄、尖上卷起来
const limp=(l,d)=>{if(d<=0)return l;const s=cos(l.a)>=0?1:-1,q=ez(d),dn=s>0?-.02:-PI+.02;return{...l,a:mix(l.a,dn,q*.72),cv:mix(l.cv||0,-.45,q),dir:l.dir??s,len:l.len*(1-.2*q),w:l.w*(1-.42*q),s:.35*q*(hs(l.id||1,77)-.5)*2}};
// ---------- 叶形：一侧的轮廓 [沿叶子的位置, 半宽]，两侧各走一遍 ----------
const lobes=(L,base,end)=>[...base,...L.flatMap(([a,b,h,back,s])=>[[a,s],[a-back,h],[mix(a,b,.45)-back*.35,h*.8],[b,s*1.15]]),...end];
const SH={
 blade:[[0,.62],[.15,.9],[.45,1],[.75,.74],[.92,.32],[1,0]],
 // 蒲公英：裂片尖朝叶根倒着长，顶上一块大三角
 dan:lobes([[.24,.32,.42,.05,.17],[.37,.47,.62,.06,.2],[.52,.62,.84,.07,.24]],[[0,.15],[.12,.12],[.2,.15]],[[.68,.3],[.63,1.02],[.78,.86],[.9,.5],[1,0]]),
 // 苦荬菜：细长，靠近根的地方有几个小齿
 ixe:lobes([[.26,.33,.62,.02,.42],[.42,.48,.74,.02,.56]],[[0,.26],[.15,.3]],[[.6,.8],[.78,.68],[.92,.32],[1,0]]),
 // 一年蓬：根上的叶子像勺子，有柄，边上粗齿；茎上的叶子窄长
 fleB:lobes([[.46,.54,.72,-.02,.6],[.58,.66,.98,-.02,.84],[.7,.78,.96,-.02,.8]],[[0,.13],[.2,.13],[.34,.3]],[[.84,.68],[.94,.36],[1,0]]),
 fleS:lobes([[.4,.47,1,-.03,.84],[.58,.65,.86,-.03,.7]],[[0,.3],[.2,.72]],[[.8,.42],[1,0]]),
 // 荠菜：一对对小裂片，顶上那片最大最圆
 she:lobes([[.2,.27,.4,-.01,.13],[.31,.39,.54,-.01,.14],[.43,.51,.68,-.01,.16],[.55,.63,.82,-.01,.18]],[[0,.12],[.14,.1]],[[.67,.22],[.7,.8],[.8,1],[.91,.8],[.98,.36],[1,0]]),
 // 荠菜茎上的叶子：箭头形，根部两个耳朵抱着茎
 sheS:[[.1,.2],[-.08,.95],[.06,1],[.3,.78],[.7,.4],[1,0]],
 // 蕨的小羽片：两边圆波浪
 pin:[[0,.4],[.06,.95],[.16,1],[.22,.66],[.3,.94],[.4,.88],[.46,.56],[.54,.78],[.63,.7],[.69,.42],[.77,.56],[.86,.42],[.94,.24],[1,0]]};
const SMOOTH={blade:1,ixe:0,pin:1,sheS:1};
// 叶子和茎的中线：从根走到尖，边走边弯
const N=14;function spine(l){const P=[],s=l.dir??(cos(l.a)>=0?1:-1);let x=l.x||0,y=l.y||0;for(let i=0;i<=N;i++){const u=i/N,a=l.a+s*(l.cv||0)*u**1.35+(l.bd||0)*u**1.2+(l.kk&&u>l.kk[0]?l.kk[1]*min(1,(u-l.kk[0])*N):0)+(l.s||0)*sin(u*PI*2);P.push([x,y,a]);x+=cos(a)*l.len/N;y+=sin(a)*l.len/N}return P}
const on=(P,u)=>{const k=cl(u)*N,i=min(N-1,floor(k)),f=k-i,A=P[i],B=P[i+1];return[mix(A[0],B[0],f),mix(A[1],B[1],f),mix(A[2],B[2],f)]};
const off=(P,u,v)=>{const p=on(P,u),e=u<0?u*30/N:0;return[p[0]-sin(p[2])*v+cos(p[2])*e,p[1]+cos(p[2])*v+sin(p[2])*e]};
const poly=(g,L,smooth,close=1)=>{g.beginPath();if(smooth){const n=L.length;g.moveTo(...L[0]);for(let i=1;i<n-1;i++)g.quadraticCurveTo(...L[i],(L[i][0]+L[i+1][0])/2,(L[i][1]+L[i+1][1])/2);g.lineTo(...L[n-1])}else L.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));if(close)g.closePath()};
function leaf(g,l){if(l.len<.3)return;const P=spine(l),S=SH[l.sh||'blade'],c=dyes(C[l.c]||l.c||C.g1),fl=l.fl??1,sd=l.id||1,lw=l.lw??.32,cut=1-(l.bite||0);
 const side=(e,k)=>S.filter(p=>p[0]<=cut+.001).map(([u,h],i)=>off(P,u,e*l.w*h*k*(.93+.14*hs(sd*7+i,e))));
 const A=side(-1,fl),B=side(1,mix(fl,1,.25)),up=cos(l.a)*(l.dir??1)>=0?A:B,dn=up===A?B:A;let end=[];if(cut<1){const m=on(P,cut-.06);end=[[m[0],m[1]]]}
 const all=[...A,...end,...B.slice().reverse()],sm=SMOOTH[l.sh||'blade'];g.lineJoin=g.lineCap='round';
 // 根部那一小截：颜色褪成 root 色，边线从没有慢慢变实，叶子和茎就长在一起了
 const q0=on(P,0),q1=on(P,l.fade??.34),gr=(...S)=>{const G=g.createLinearGradient(q0[0],q0[1],q1[0],q1[1]);for(const[o,v]of S)G.addColorStop(o,v);return G},rt=dyes(l.root),F0=rt?gr([0,rt[0]],[.3,rt[0]],[1,c[0]]):c[0],F1=rt?gr([0,rt[1]],[.3,rt[1]],[1,c[1]]):c[1];
 poly(g,all,sm);g.fillStyle=F0;g.fill();
 // 背光的那半片
 const mid=[];for(let i=0;i<=8;i++){const p=on(P,min(cut-(end.length?.15:0),i/8));mid.push([p[0],p[1]])}g.save();poly(g,all,sm);g.clip();poly(g,[...mid,...dn.slice().reverse()],0);g.fillStyle=F1;g.fill();g.restore();
 if(K.edge){poly(g,all,sm);g.strokeStyle=gr([0,c[2]+'00'],[.42,c[2]+'00'],[1,c[2]]);g.lineWidth=lw;g.stroke()}
 if(l.vein!==0){g.strokeStyle=c[3];g.lineWidth=max(lw*.9,l.w*(l.sh&&l.sh!='pin'?.1:.15));poly(g,mid.slice(0,-1),0,0);g.stroke();if(l.sh&&l.sh!='blade'&&l.sh!='pin'){g.save();poly(g,all,sm);g.clip();g.globalAlpha=.8;g.lineWidth=l.sh=='dan'?.2:.13;g.beginPath();S.forEach(([u,h],i)=>{if(!i||i>S.length-2||h<.36||u>cut-.05||h<=S[i-1][1]||h<S[i+1][1])return;const u0=u+(l.sh=='dan'?.085:-.045);for(const e of[-1,1]){const m=on(P,u0),q=off(P,mix(u0,u,.82),e*l.w*h*mix(1,fl,e<0?1:.75)*.7),z=off(P,mix(u0,u,.2),e*l.w*h*fl*.36);g.moveTo(m[0],m[1]);g.quadraticCurveTo(z[0],z[1],q[0],q[1])}});g.stroke();g.restore()}}}
// 茎和叶轴：一整根，不描边，只在一侧压一道暗面。P = [[x,y,朝向,半宽]…]，e 暗面在哪侧（1 朝上看时在右）
const K={edge:1};
function axis(g,P,c,e=1,rt){c=dyes(c);rt=dyes(rt);if(rt){const a=P[0],b=P[min(P.length-1,5)],G=k=>{const q=g.createLinearGradient(a[0],a[1],b[0],b[1]);q.addColorStop(0,rt[k]);q.addColorStop(.25,rt[k]);q.addColorStop(1,c[k]);return q};c=[G(0),G(1)]}const at=(p,k)=>[p[0]-sin(p[2])*p[3]*k,p[1]+cos(p[2])*p[3]*k],z=P[P.length-1];g.fillStyle=c[0];poly(g,[...P.map(p=>at(p,1)),...P.map(p=>at(p,-1)).reverse()],0);g.fill();g.beginPath();g.arc(z[0],z[1],z[3],0,7);g.fill();poly(g,[...P.map(p=>at(p,e)),...P.map((p,i)=>at(p,e*mix(.3,.62,i/P.length))).reverse()],0);g.fillStyle=c[1];g.fill()}
// 能弯的一根茎；返回顶端 [x,y,朝向]
function stem(g,s){const P=spine(s),w0=s.w??.9,w1=s.w1??w0*.7,c=s.col||['#9CC06C','#7FA552'];
 if(s.hair){g.strokeStyle=dye(s.hair);g.lineWidth=.16;g.beginPath();for(let i=2;i<N;i++)for(const e of[-1,1]){const q=P[i],w=mix(w0,w1,i/N),a=q[2]+e*1.3,x=q[0]-sin(q[2])*w*e,y=q[1]+cos(q[2])*w*e;g.moveTo(x,y);g.lineTo(x+cos(a)*w0*1.1,y+sin(a)*w0*1.1)}g.stroke()}
 axis(g,P.map((p,i)=>[...p,mix(w0,w1,i/N)*(s.root?1+.45*(1-ez(i/N/.2)):1)]),c,1,s.root);return P[N]}
// ---------- 花 ----------
// 花盘是一个斜着看的圆面：k = 看到多扁（0 正侧面，1 正对着人）。每片花瓣各自算位置，后面的先画
const FL={dan:{n:[20,16,11],R:[1,.76,.5],el:[.12,.5,.95],w:.125,sq:1,c:[['#F6C91F','#D9A40F','#A87408'],['#FBD73A','#E2B018','#AE7C0A'],['#FCE05A','#E8BC28','#B5850F']],cup:['#7FA84E','#628A39','#3F6427']},
 ixe:{n:[13,9],R:[1,.62],el:[.1,.55],w:.17,sq:1,c:[['#F8D743','#DDB31F','#A9820F'],['#FBE36A','#E6C13A','#B08B17']],cup:['#7FA06C','#67885A','#40603C'],an:1},
 fle:{n:[30,24],R:[1,.92],el:[.06,.22],w:.062,sq:0,c:[['#FFFFFF','#DCDDEA','#8F93AE'],['#FFFFFF','#E6E4F0','#9A9BB6']],cup:['#93B565','#789B4C','#4C6E30'],disc:.42}};
function petal(g,f,r,phi,o){const k=o.k,c=f.c[r],R=o.R*f.R[r]*(.94+.12*hs(o.id+r*31,floor(phi*20))),e=mix(1.45,f.el[r],ez(o.open)),r0=o.R*(f.disc?f.disc*.8:.12),z=sqrt(1-k*k),pt=(d,s)=>{const q=r0+(d-r0)*cos(e),h=(d-r0)*sin(e),x=cos(phi)*q-sin(phi)*s,y=sin(phi)*q+cos(phi)*s;return[x,y*k-h*z]},w=o.R*f.w;
 const L=f.sq?[pt(r0,-w*.5),pt(R*.7,-w),pt(R,-w*.95),pt(R*.95,-w*.45),pt(R*1.02,0),pt(R*.95,w*.45),pt(R,w*.95),pt(R*.7,w),pt(r0,w*.5)]:[pt(r0,-w*.7),pt(R*.6,-w),pt(R*.95,-w*.8),pt(R*1.03,0),pt(R*.95,w*.8),pt(R*.6,w),pt(r0,w*.7)];
 poly(g,L,0);g.fillStyle=sin(phi)<-.15?c[1]:c[0];g.fill();g.strokeStyle=c[2];g.lineWidth=o.R*(f.sq?.032:.024);g.stroke()}
function cup(g,f,o){const R=o.R,z=sqrt(1-o.k*o.k),w=R*(o.kind=='fle'?.42:o.kind=='ixe'?.2:.34),h=R*(o.kind=='fle'?.42:o.kind=='ixe'?.95:.72)*max(.35,z),c=f.cup,n=o.kind=='fle'?7:5;
 g.beginPath();g.moveTo(-w,-.0);g.bezierCurveTo(-w*1.12,h*.6,-w*.7,h,0,h*1.04);g.bezierCurveTo(w*.7,h,w*1.12,h*.6,w,0);g.closePath();g.fillStyle=c[1];g.fill();g.strokeStyle=c[2];g.lineWidth=R*.05;g.stroke();
 for(let i=0;i<n;i++){const u=(i+.5)/n*2-1,x=u*w*.95,b=w*1.1/n;g.beginPath();g.moveTo(x*.55-b*.6,h*.92);g.quadraticCurveTo(x-b,h*.4,x*1.04,-h*(o.open<.5?.22:.04));g.quadraticCurveTo(x+b,h*.4,x*.55+b*.6,h*.92);g.closePath();g.fillStyle=c[0];g.fill();g.lineWidth=R*.032;g.stroke()}
 // 蒲公英外面那圈苞片往下翻
 if(o.kind=='dan')for(const e of[-1,-.45,.45,1]){g.beginPath();const x=e*w*.7;g.moveTo(x-.12*R,h*.55);g.quadraticCurveTo(x+e*R*.24,h*.6,x+e*R*.2,h*1.25);g.quadraticCurveTo(x+e*R*.04,h*.98,x+.1*R,h*.72);g.closePath();g.fillStyle=c[0];g.fill();g.stroke()}}
// 一朵头花：at=[x,y,茎顶朝向]，open 0 花苞 – 1 全开
function head(g,kind,at,o={}){let f=FL[kind];if(DR>0)f={...f,c:f.c.map(dyes),cup:dyes(f.cup)};o={R:6,k:.42,open:1,id:1,tilt:0,kind,...o};if(o.R<.2)return;g.save();g.translate(at[0],at[1]);g.rotate(at[2]+PI/2+o.tilt);const z=sqrt(1-o.k*o.k),h=o.R*(kind=='fle'?.42:kind=='ixe'?.95:.72)*max(.35,z);g.translate(0,-h*.95);g.lineJoin='round';
 const Q=[];if(o.open>.04)f.n.forEach((n,r)=>{for(let i=0;i<n;i++)if(!(o.lost&&hs(o.id+i,r+50)<o.lost))Q.push([r,(i+r*.5+.35*(hs(o.id+i,r)-.5))/n*2*PI])});
 const bk=Q.filter(q=>sin(q[1])<0).sort((a,b)=>a[0]-b[0]||sin(a[1])-sin(b[1])),fr=Q.filter(q=>sin(q[1])>=0).sort((a,b)=>a[0]-b[0]||sin(a[1])-sin(b[1]));
 const at0=o.open<.5?1:0;if(at0){for(const q of[...bk,...fr])petal(g,f,q[0],q[1],o);cup(g,f,o)}else{cup(g,f,o);const R0=q=>petal(g,f,q[0],q[1],o);if(f.disc){bk.forEach(R0);fr.forEach(R0);disc(g,f,o)}else for(let r=0;r<f.n.length;r++){bk.filter(q=>q[0]==r).forEach(R0);fr.filter(q=>q[0]==r).forEach(R0)}if(f.an)anth(g,o)}g.restore()}
// 一年蓬中间的黄心：一粒粒管状小花
function disc(g,f,o){const r=o.R*f.disc,k=o.k,z=sqrt(1-k*k),dm=r*.5;g.beginPath();g.ellipse(0,-dm*z*.35,r,r*k+dm*z*.6,0,0,7);g.fillStyle=dye('#E9B21C');g.fill();g.strokeStyle='#9A6A0A';g.lineWidth=o.R*.045;g.stroke();for(let i=0;i<34;i++){const a=i*2.39996,q=sqrt((i+.5)/34)*.9,x=cos(a)*r*q,y=sin(a)*r*q*k-dm*z*(1-q*q)*.85-dm*z*.1;g.beginPath();g.arc(x,y,r*.12,0,7);g.fillStyle=dye(q>.7?'#D99A12':'#F7D040');g.fill();g.strokeStyle='#A87410';g.lineWidth=o.R*.014;g.stroke()}}
// 苦荬菜的记号：中间一撮深色花药管
function anth(g,o){const z=sqrt(1-o.k*o.k);g.lineCap='round';for(let i=0;i<9;i++){const a=i*2.4,q=.09+.2*sqrt(i/9),x=cos(a)*o.R*q,y=sin(a)*o.R*q*o.k;g.beginPath();g.moveTo(x,y);g.lineTo(x*1.2,y*1.2-o.R*.24*z);g.strokeStyle='#3E3A2C';g.lineWidth=o.R*.075;g.stroke();g.beginPath();g.arc(x*1.24,y*1.24-o.R*.28*z,o.R*.045,0,7);g.fillStyle='#F2D34A';g.fill()}}
// ---------- 蒲公英绒球：一粒种子一把小伞 ----------
function seed(g,x,y,n,r,s,o={}){const a=o.al??1,[nx,ny,nz]=n,L=hypot(nx,ny)||1e-3,tx=-ny/L,ty=nx/L,sx=-nx*nz/L,sy=-ny*nz/L,H=[],cw=o.cl||0,p1=s*(.34+.6*cw),p2=s*(1-.72*cw);for(let i=0;i<11;i++){const t=i/11*2*PI+.3;H.push([x+nx*p1+(cos(t)*tx+sin(t)*sx)*p2,y+ny*p1+(cos(t)*ty+sin(t)*sy)*p2])}
 g.save();g.globalAlpha=a;g.lineCap='round';if(r){g.beginPath();g.moveTo(x-nx*r,y-ny*r);g.lineTo(x,y);g.strokeStyle='#93A07F';g.lineWidth=s*.05;g.stroke();g.beginPath();g.moveTo(x-nx*r,y-ny*r);g.lineTo(x-nx*r*.72,y-ny*r*.72);g.strokeStyle='#7A5A34';g.lineWidth=s*.14;g.stroke()}
 const hair=()=>{g.beginPath();for(const h of H){g.moveTo(x,y);g.lineTo(...h)}g.stroke()};g.strokeStyle='rgba(96,112,138,.62)';g.lineWidth=s*.15;hair();g.strokeStyle='#FBFCFE';g.lineWidth=s*.075;hair();g.restore()}
function clock(g,at,o={}){const R=o.R||7,gone=o.gone||0,n=o.n||46,id=o.id||1;g.save();g.translate(at[0],at[1]);g.rotate(at[2]+PI/2);g.lineJoin='round';for(const e of[-1,-.5,.5,1]){g.beginPath();g.moveTo(-.4,0);g.quadraticCurveTo(e*R*.3,R*.02,e*R*.24,R*.34);g.quadraticCurveTo(e*R*.1,R*.2,.4,0);g.closePath();g.fillStyle='#8AA95E';g.fill();g.strokeStyle='#52723A';g.lineWidth=.18;g.stroke()}g.translate(0,-R*.12);
 const S=[];for(let i=0;i<n;i++){const y=1-(i+.5)/n*1.82,q=sqrt(max(0,1-y*y)),a=i*2.39996+id;S.push([cos(a)*q,-y,sin(a)*q,i])}S.sort((a,b)=>a[2]-b[2]);const has=s=>!((o.off&&o.off.has(s[3]))||hs(id+s[3],9)<gone||(o.side&&s[0]*o.side>1-gone*1.6));
 for(const s of S)if(has(s)&&s[2]<=0)seed(g,s[0]*R*.74,s[1]*R*.74,s,R*.52,R*.3,{al:.55+.3*(1+s[2]),cl:o.wet});g.beginPath();g.ellipse(0,0,R*.17,R*.15,0,0,7);g.fillStyle='#D9DDBE';g.fill();g.strokeStyle='#87906A';g.lineWidth=R*.025;g.stroke();g.fillStyle='#8E9670';for(let i=0;i<9;i++){const a=i*2.4,q=sqrt(i/9)*R*.13;g.beginPath();g.arc(cos(a)*q,sin(a)*q*.85,R*.013,0,7);g.fill()}
 for(const s of S)if(has(s)&&s[2]>0)seed(g,s[0]*R*.74,s[1]*R*.74,s,R*.52,R*.3,{cl:o.wet});g.restore()}
// ---------- 荠菜的小白花和三角果 ----------
function cress(g,x,y,r,a=0,k=.7){g.save();g.translate(x,y);g.rotate(a);g.lineJoin='round';for(let i=0;i<4;i++){const t=i*PI/2+PI/4,c=cos(t),s=sin(t)*k;g.beginPath();g.ellipse(c*r*.56,s*r*.56,r*.46,r*.33*(.75+.25*k),atan2(s,c),0,7);g.fillStyle=dye('#FFFFFF');g.fill();g.strokeStyle=dye('#8593A6');g.lineWidth=r*.09;g.stroke()}g.beginPath();g.arc(0,0,r*.2,0,7);g.fillStyle='#D9C94A';g.fill();g.restore()}
function pod(g,x,y,r,a){g.save();g.translate(x,y);g.rotate(a);g.lineJoin='round';g.beginPath();g.moveTo(0,0);g.lineTo(r*1.5,-r*.72);g.quadraticCurveTo(r*1.72,-r*.4,r*1.46,0);g.quadraticCurveTo(r*1.72,r*.4,r*1.5,r*.72);g.closePath();g.fillStyle=dye('#A9C873');g.fill();g.strokeStyle=dye('#55793A');g.lineWidth=r*.15;g.stroke();g.beginPath();g.moveTo(r*.1,0);g.lineTo(r*1.44,0);g.strokeStyle=dye('#7FA352');g.lineWidth=r*.11;g.stroke();g.restore()}
// ================== 一棵一棵 ==================
// 每棵 = 零件清单；draw 按清单画。i 是种子，同一个 i 长得一样
const ros=(n,i,o)=>{const L=[];for(let j=0;j<n;j++){const u=n>1?j/(n-1):.5,s=u<.5?-1:1,e=abs(u*2-1);L.push({id:i*20+j,a:-PI/2+s*mix(o.a0??.35,o.a1??1.42,e**.8)+rg(i,j,-.08,.08),len:o.len*mix(.78,1.05,e)*rg(i,j+40,.88,1.1),w:o.w,cv:mix(.5,o.cv??.35,e)*rg(i,j+60,.7,1.2),fl:mix(.62,.95,hs(i,j+80)),sh:o.sh,c:o.c,lw:o.lw,z:e})}return L.sort((a,b)=>a.z<.5&&b.z<.5?a.z-b.z:b.z-a.z)};
const PLANT={
 // 蒲公英：st bud 花苞 / open 开花 / clock 绒球 / half 散了一半 / bare 光杆
 dandelion(i=1,o={}){const st=o.st||['open','clock'],L=ros(9,i,{len:15,w:2.7,sh:'dan',c:'dan',a1:1.36,cv:.34}),T=st.map((k,j)=>({kind:'stem',id:j,x:(j-(st.length-1)/2)*1.3,y:-1,a:-PI/2+(st.length<2?.08:({bud:-.42,open:-.1,clock:.42,half:.42,bare:.3})[k])+rg(i,j,-.04,.04),len:({bud:12,open:19,clock:25,half:23,bare:22})[k]*rg(i,j+5,.94,1.05),cv:.12,w:.78,w1:.58,col:['#BFC28A','#ABA069','#6A6A38'],top:k}));return{L,T}},
 // 苦荬菜：几根细茎，上面分叉，每叉一朵；中间一撮深色花药
 ixeris(i=1){const L=ros(7,i+3,{len:14.5,w:1.35,sh:'ixe',c:'ixe',a1:1.3,cv:.32}),T=[{kind:'stem',a:-PI/2-.1,len:15,cv:.06,w:.62,w1:.46,y:-1,br:[[.62,-.62,8.5,1],[.8,.55,8,1],[1,-.08,8.5,1],[1,.42,6,.12],[.45,.6,7.5,.35]]},{kind:'stem',a:-PI/2+.42,len:9,cv:.2,w:.55,w1:.42,y:-1,x:.8,br:[[1,.1,6.5,1],[.85,-.5,4,.1]]}];return{L,T}},
 // 一年蓬：茎直，叶子一片片互生往上变小，顶上分几叉
 fleabane(i=1){const L=ros(6,i+7,{len:9.5,w:2.1,sh:'fleB',c:'fle',a1:1.35,cv:.36}),T=[{kind:'stem',a:-PI/2+.03,len:22,cv:.06,w:.72,w1:.5,y:-1,hair:'#A9C487',lv:[[.2,-1,7.5],[.34,1,7],[.48,-1,6],[.6,1,5.2],[.72,-1,4.2],[.84,1,3.4]],br:[[.74,-.72,9,1],[.8,.7,8.5,1],[.9,-.32,7.5,1],[.94,.36,7,1],[1,.02,6.6,1],[.68,.95,6.5,.15]]}];return{L,T}},
 // 荠菜：叶子贴地一圈，细高茎，顶上一簇小白花，下面一串三角果
 shepherd(i=1){const L=ros(9,i+11,{len:11.5,w:2,sh:'she',c:'she',a0:.7,a1:1.5,cv:.12}),T=[{kind:'stem',a:-PI/2+.04,len:31,cv:.1,w:.55,w1:.32,y:-1,lv:[[.17,-1,4.4,'sheS'],[.27,1,4],[.36,-1,3.2]],rac:1}];return{L,T}},
 // 蕨菜：u 0 卷着的拳头 – 1 三叉全展开；一根秆三个分支，每个小羽片单独一片
 bracken(i=1,o={}){return{L:[],T:(o.u||[.06,.45,1]).map((u,j,A)=>({kind:'fern',id:j,x:(j-(A.length-1)/2)*(o.gap??5),y:0,u,a:-PI/2+(j-(A.length-1)/2)*.1,len:mix(14,20,u),cv:.06,w:mix(1,.72,u),w1:mix(.86,.5,u)}))}}};
// 蕨的一叉。b=[x,y,朝向,长,弯,往哪边卷 ±1,根部半宽]，pre 是接在前面的茎（同一根画完，没有接缝）
// 从根往尖松：先直起来的是靠根那段，尖上还卷着。小羽片自己也是卷的，轮到它那段直了才一片片打开。
const FC=['#A3C566','#86A94C'];
function frond(g,b,u,sd,pre=[]){const n=60,open=cl(u),e=b[5]||1,P=[],W0=b[6]||.72,L=b[3]*mix(.74,1,ez(open)),front=open*1.25-.12;let x=b[0],y=b[1],a=b[2];
 // 每一小段弯多少：松到哪儿，哪儿就直
 for(let i=0;i<=n;i++){const t=i/n,c=1-ez((front-t)/.42+.5),ds=L/n*mix(1,mix(1.6,.55,t),c);P.push([x,y,a,mix(W0,mix(.16,.34,c)*W0/.72,t**.7)]);x+=cos(a)*ds;y+=sin(a)*ds;a+=e*c*ds/mix(2.75,.5,t**.62)*(open>=1?0:1)*mix(1,.9,open)+(b[4]||0)*(1-c)/n*(cos(b[2])>=0?1:-1)}
 const m=10,pins=[];for(let j=0;j<m;j++){const t=(j+.8)/(m+.1),k=cl((front-t)/.62+.62+.4*ez((open-.7)/.3)),q=P[Math.round(t*n)];for(const z of[-1,1])pins.push([q,z,k,t,j])}
 for(const[q,z,k,t,j]of pins){if(k<=.03)continue;const v=ez(k),len=b[3]*.52*(1-t**1.3*.84)*mix(.16,1,v),w=q[3]*.5;leaf(g,{id:sd*30+j*2+(z>0),x:q[0]-sin(q[2])*w*z,y:q[1]+cos(q[2])*w*z,a:q[2]+z*mix(.5,1.1,v),dir:z,cv:mix(-3.6,-.14,v)-DR*1.5,len:len*(1-.2*DR),w:max(.3,len*mix(.26,.19,v)),sh:'pin',c:'fer',lw:.17,fl:.92})}
 // 拳头外侧的细绒毛，松开就褪掉
 if(open<.9){g.lineCap='round';g.strokeStyle=`rgba(176,146,96,${(.8*(1-open/.9)).toFixed(2)})`;g.lineWidth=.14;g.beginPath();for(let i=2;i<n;i+=2){const p=P[i],h=p[2]-e*PI/2,x=p[0]+cos(h)*p[3]*.9,y=p[1]+sin(h)*p[3]*.9;g.moveTo(x,y);g.lineTo(x+cos(h+e*.6)*.75,y+sin(h+e*.6)*.75)}g.stroke()}
 axis(g,[...pre,...P],FC,e)}
// 头花、绒球从这里画；程序里换成存小图的版本
let HF={head,clock};const seedDir=(j,id,n=46)=>{const y=1-(j+.5)/n*1.82,q=sqrt(max(0,1-y*y)),a=j*2.39996+id;return[cos(a)*q,-y,sin(a)*q]};
function top1(g,s,P,i){const e=P[N];
 if(s.top=='live'){const t=s.tp;if(t.clock>.01)HF.clock(g,e,{R:7.4*mix(.3,1,ez(t.clock)),id:i+s.id*7,off:t.off,wet:t.wet});else HF.head(g,'dan',e,{R:6.4*t.size,k:mix(.2,.44,ez(t.open)),open:t.open,id:i*9+s.id});return}
 if(s.top=='open')head(g,'dan',e,{R:6.4,k:.44,id:i*9});else if(s.top=='bud')head(g,'dan',e,{R:5,k:.2,open:.12,id:i*9});else if(s.top=='clock')clock(g,e,{R:7.4,id:i});else if(s.top=='half')clock(g,e,{R:7.4,id:i,gone:.5,side:1});else if(s.top=='bare')clock(g,e,{R:7.4,id:i,gone:1});}
function drawT(g,s,i,kind){if(s.kind=='fern'){const u=s.u,sd=s.id+i*3,S=spine(s),n1=S.length-1,E=S[n1],w1=mix(.74,.5,u),pre=S.slice(0,-1).map((p,j)=>[...p,mix(s.w,w1,j/n1)]);g.save();if(hs(sd)<.5){g.translate(s.x,0);g.scale(-1,1);g.translate(-s.x,0)}const a=E[2],lw=w1*.8,k=mix(.62,1.12,u),l=12.8*mix(.86,1,u);
  const B=on(S,.985);frond(g,[B[0],B[1],a-k,l,mix(.2,.35,u),-1,lw],cl(u*1.06),sd+1);frond(g,[B[0],B[1],a+k,l,mix(.2,.35,u),1,lw],cl(u*1.02),sd+2);frond(g,[E[0],E[1],a,16.4*mix(.86,1,u),.12,1,w1],u,sd,pre);g.restore();return}
 const G=s.gw??1,gs=(a,b)=>ez((G-a)/(b-a));if(G<1)s={...s,len:max(.4,s.len*gs(0,.62)),w:(s.w??.9)*mix(.45,1,gs(0,.5)),w1:(s.w1??.6)*mix(.45,1,gs(0,.5))};
 const P=spine(s),hk={ixeris:'ixe',fleabane:'fle'}[kind],R=kind=='ixeris'?4.5:3.7,lf=(s.lv||[]).map(([u,e,len,sh],j)=>{const p=on(P,u);len*=gs(.1+u*.55,.42+u*.55);return{id:i*50+j,x:p[0],y:p[1],a:p[2]+e*(kind=='shepherd'?.62:.95),cv:kind=='shepherd'?.2:.5,len,w:len*(kind=='shepherd'?.2:.17),sh:kind=='shepherd'?'sheS':'fleS',c:kind=='shepherd'?'she':'fle',fl:.9,e,root:['#9CC06C','#7FA552'],fade:.22}}).map(l=>s.dry?{...limp(l,ez(s.dry*1.1)),cv:(l.cv||0)+1.5*s.dry,a:l.a}:l);
 const br=(s.br||[]).map(([u,da,len,open],j)=>{const p=on(P,u);return{x:p[0],y:p[1],a:p[2]+da,dir:da>=0?-1:1,cv:abs(da)*.7,len:len*gs(.4,.75),w:.42,w1:.34,open:open<.5?open:mix(.1,open,gs(.78,1)*(1-(s.shut||0))),id:j,big:open>=.5,bd:s.ld?.[j]||0}});
 for(const l of lf)if(l.e<0&&l.len>.4)leaf(g,l);
 if(s.rac){const M=17,Q=[];for(let j=0;j<M;j++){const u=mix(.42,.93,j/(M-1)),p=on(P,u),e=j%2?1:-1,ln=mix(4.6,1.6,(u-.42)/.51)*rg(i,j,.82,1.15)*gs(.3+u*.3,.6+u*.4);Q.push([p,e,ln,u])}for(const[p,e,ln,u]of Q){const a=p[2]+e*mix(1.12,.8,(u-.42)/.5)*(.85+.32*hs(u*90,i)),x=p[0]+cos(a)*ln,y=p[1]+sin(a)*ln;g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(x,y);g.lineCap='round';g.strokeStyle=dye('#93B963');g.lineWidth=.34;g.stroke();if(ln<.3)continue;if(u<.8)pod(g,x,y,mix(1.55,.85,(u-.42)/.38)*gs(.62,1),a);else cress(g,x,y,1.45*gs(.5,.9),a,.75)}}
 for(const b of br)stem(g,b);stem(g,s);for(const l of lf)if(l.e>0&&l.len>.4)leaf(g,l);
 if(s.rac){const e=P[N];for(let j=0;j<8;j++){const a=-PI/2+(j/7*2-1)*1.25,r=2.3+(j%2)*.7;if(G>.5)cress(g,e[0]+cos(a)*r*gs(.5,.9),e[1]+sin(a)*r*.8*gs(.5,.9),1.5*gs(.5,.9),j,.72)}for(let j=0;j<6;j++){const a=j*2.4,q=sqrt(j/6)*1.2;g.beginPath();g.ellipse(e[0]+cos(a)*q,e[1]-1.3+sin(a)*q*.7,.5,.62,0,0,7);g.fillStyle=dye('#B9D48A');g.fill();g.strokeStyle=dye('#5F8440');g.lineWidth=.16;g.stroke()}}
 for(const b of br){if(b.len<.4)continue;const e=spine(b)[N];s.out?.push({k:hk,b:b.id,x:e[0],y:e[1],a:e[2],R,open:b.open});const dd=s.dry||0;HF.head(g,hk,e,{R:(b.big?R:R*.8)*gs(.4,.8)*(1-.25*dd),k:[.5,.4,.62,.34,.46][b.id%5],open:b.open*(1-.62*ez(dd*1.5)),lost:dd>.45?ez((dd-.45)/.45)*.92:0,tilt:dd*.9*(b.id%2?1:-1),id:i*13+b.id*5})}
 if(s.top)top1(g,s.dry&&s.top=='open'?{...s,top:'live',tp:{open:1-.8*ez(s.dry*1.4),size:1-.2*s.dry,clock:0}}:s.dry>.5&&s.top=='clock'?{...s,top:s.dry>.8?'bare':'half'}:s,P,i);if(s.tp&&s.out)s.out.push({k:'dan',b:-1,x:P[N][0],y:P[N][1],a:P[N][2],R:6.4,open:s.tp.clock>.01?0:s.tp.open,clock:s.tp.clock});}
// 根颈：叶柄和花茎共用的一截，颜色按种类（蒲公英发白带红，苦荬菜、荠菜浅黄绿）
const ROOT={dandelion:['#D3C3A0','#BC9F86'],ixeris:['#CBD6AE','#AEBE92'],fleabane:['#C3D592','#A3BB72'],shepherd:['#CCD6A0','#AFBE80'],bracken:['#A98F60','#8E7549']};
// 根前面一小坨土，和白菜根下的是同一种颜色
function soil(g,w=3.4,h=1.25,i=1){const n=9,U=[];for(let k=0;k<=n;k++){const u=k/n*2-1;U.push([u*w,.55-h*(1-u*u)**.7*(.82+.36*hs(i,k+200))])}g.beginPath();g.moveTo(-w,.6);for(let k=1;k<=n;k++)g.quadraticCurveTo(U[k-1][0],U[k-1][1],(U[k-1][0]+U[k][0])/2,(U[k-1][1]+U[k][1])/2);g.lineTo(w,.6);g.closePath();g.fillStyle='#7A5236';g.fill();g.save();g.clip();g.fillStyle='#67442C';g.fillRect(-w,.05,w*2,1);g.fillStyle='#9A6D49';for(let k=0;k<7;k++){g.beginPath();g.ellipse((hs(i,k+220)*1.7-.85)*w,-h*.75*hs(i,k+230)*.7,.32,.2,0,0,7);g.fill()}g.restore();for(const[e,k]of[[-1,1],[1,2]]){g.beginPath();g.ellipse(e*w*(1.12+.1*k),.38,.3,.22,0,0,7);g.fillStyle='#7C5435';g.fill()}}
// 画一棵：叶子全在后面，茎在前，脚下都收到同一点，最后压一小坨土
const each=(d,i,j,k=.35)=>cl(d*(1+k)-k*hs(i,j+400));
function plant(g,kind,i=1,o={}){const p=PLANT[kind](i,o),rt=ROOT[kind],dr=o.dry||0;p.L.forEach((l,j)=>{const d=each(dr*1.15,i,j,.45);DR=d;leaf(g,{...limp(l,d),root:rt,x:(l.x||0)+cos(l.a)*.5,y:0})});for(const s0 of p.T){let s=s0;const d=dr?each(dr,i,s.id||0,.12):0;DR=d;if(d){const q=ez((d-.25)/.75),sd=hs(i,(s.id||0)+90)<.5?-1:1;s={...s,dry:d,bd:(s.bd||0)+sd*q*(kind=='bracken'?.5:.75),len:s.len*(1-.1*q),w:(s.w??.9)*(1-.3*q),w1:(s.w1??.6)*(1-.35*q)}}drawT(g,{...s,root:rt,y:s.kind=='fern'?s.y:-.25,x:s.kind=='fern'?s.x:(s.x||0)*.55},i,kind)}DR=0;if(kind=='bracken')for(const s of p.T){g.save();g.translate(s.x,0);soil(g,2.3,.95,s.id+i);g.restore()}else soil(g,kind=='dandelion'?3.7:2.8,1.35,i);return p}
// ---------- 草 ----------
// 一丛 = 5–9 片单独的草叶。hi 是高（毫米）
const dryC=(h,dry,k)=>{const q=dry*1.28-h;return q<=0?null:q<.07?'y0':k<.55?'y1':k<.8?'y3':'y2'};
function tuft(x,i,hi=2.5,d=1,dry=0){const n=5+floor(hs(i,1)*5),L=[];for(let j=0;j<n;j++){const u=(j+.5)/n*2-1+rg(i,j+9,-.2,.2),bk=hs(i,j+3)<.45;L.push({id:i*13+j,x:x+u*2.6*d,y:.5,a:-PI/2+u*.55+rg(i,j+20,-.16,.16),len:hi*5*rg(i,j+30,.72,1.22)*(1+.18*abs(u)),w:rg(i,j+40,.5,.82),cv:rg(i,j+50,.15,1.15)*(.4+abs(u)),fl:rg(i,j+60,.7,1),sh:'blade',root:bk?['#5F8A45','#4F7838']:['#A9C27A','#8FAE62'],fade:.3,c:bk?(hs(i,j+70)<.5?'g3':'g0'):(hs(i,j+70)<.55?'g1':'g2'),lw:.22,bk});const y=dry&&dryC(hs(i,j+110),dry,hs(i,j+120));if(y){const l=L[L.length-1];l.c=y;l.root=y=='y0'?['#A89C48','#8E8238']:['#A98D58','#8A7044'];l.w*=.88;l.cv*=1.25}}return L.sort((a,b)=>b.bk-a.bk)}
return{K,ROOT,dryC,dye,limp,each,get DR(){return DR},set DR(v){DR=v},soil,drawT,seedDir,HF:o=>{HF={head,clock,...o}},C,SH,spine,on,leaf,stem,head,petal,seed,clock,cress,pod,frond,plant,PLANT,tuft,FL,hs,cup:(g,k,o)=>cup(g,FL[k],{R:6,k:.42,open:1,kind:k,...o}),one:(g,k,r,o)=>{const f=FL[k];petal(g,f,r,-PI/2,{R:6,k:1,open:1,id:1,...o})},disc:(g,o)=>disc(g,FL.fle,{R:6,k:.42,...o})}})();
