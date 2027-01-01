// 乌鸦本体：原样取自「乌鸦桌宠：整套动作预览」
const D='#2F364B',W='#434D6B',R='#66729A',B='#23262F',L='#A08A78',L2='#75665B',q=i=>document.getElementById(i);
const leg=(c,k)=>`<g class="${c}" stroke="${k}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" fill="none"><path class="b"/><path class="t" d="M-9 0L0 -2L14 0M0 -2L12 -5"/></g>`;
const ART=`<g class="fw"></g><g class="tail"></g>`+leg('far',L2)+leg('near',L)+`<g class="body">
<path d="M-50 -46C-40 -82 -8 -98 22 -96C48 -92 52 -62 38 -40C22 -17 -14 -13 -36 -26C-46 -32 -52 -38 -50 -46Z" fill="${D}" stroke="${R}" stroke-width="1.5"/>
<g class="wt" fill="none" stroke-linecap="round"><path d="M-34 -66L-43 -55M-24 -76L-33 -62M-12 -84L-22 -69M1 -89L-9 -74M34 -52L30 -38M26 -40L20 -27M12 -32L6 -21M-2 -28L-8 -19" stroke="#1B2030" stroke-width="3.2"/><path d="M-31 -64L-38 -55M-8 -84L-16 -72M31 -50L28 -41M9 -31L5 -23" stroke="#8FA3CC" stroke-width="1" opacity=".8"/><path d="M31 -36L26 -24L21 -32M14 -27L9 -15L4 -24M-4 -23L-10 -13L-14 -23M-22 -23L-29 -14L-32 -25" fill="${D}" stroke="${R}" stroke-width="1.2" stroke-linejoin="round"/></g></g><path class="br" fill="${D}"/><path class="brl" fill="none" stroke="${R}" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"/><g class="cov"><path class="cvb" d="M-50 -46C-40 -82 -8 -98 22 -96C48 -92 52 -62 38 -40C22 -17 -14 -13 -36 -26C-46 -32 -52 -38 -50 -46Z" fill="${D}"/><path class="cvl" d="M-50 -46C-40 -82 -8 -98 22 -96C48 -92 52 -62 38 -40C22 -17 -14 -13 -36 -26C-46 -32 -52 -38 -50 -46Z" fill="none" stroke="${R}" stroke-width="1.5"/><g class="scp"></g></g><g class="lw"></g><g class="fold"><g class="fo"></g><g class="pw"></g></g><g class="cvf"></g><g class="head"></g><g class="tb2"></g><path class="ht" fill="${D}" stroke="${R}" stroke-width="1.2" stroke-linejoin="round"/><g class="nw"></g><g class="fx" stroke="#8A7656" stroke-width="3" stroke-linecap="round"></g>`;
const cl=u=>Math.max(0,Math.min(1,u)),PI=Math.PI,ease=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u);},n=v=>v.toFixed(1),mix=(a,b,u)=>a+(b-a)*u,DEG=180/Math.PI,sin=Math.sin,cos=Math.cos;
const V={ce:-30,ln:135,lg:40,fl:15,fs:130,dn:50,bd:70,ab:160,af:220,pz:110,iz:90,dr:80,wa:190,so:135,l1:-5,l2:60,tl:200};
const PAL={top:{p:'#283046',s:'#333C56',t:'#3B4562',g:'#434E6E',m:'#4C587B',l:'#566388',e:'#65729B'},bot:{p:'#444D66',s:'#4B5570',t:'#414A63',g:'#363F58',m:'#30384F',l:'#2B3247',e:'#6C789C'},ftop:{p:'#1F2536',s:'#272E43',t:'#2D354C',g:'#333C56',m:'#3A4461',l:'#414C6B',e:'#4C587A'},fbot:{p:'#333B50',s:'#394259',t:'#323A50',g:'#2A3146',m:'#262C3F',l:'#222838',e:'#525D7C'}};
const KT=[0,.12,.25,.38,.5,.59,.69,.79,.89,.95];
const KE=[[.82,1.1,1.3],[.5,.72,1.2],[.04,.1,.6],[-.34,-.44,-.16],[-.5,-.76,-.74],[-.16,-.5,-1.02],[.34,.24,-1.0],[.68,.78,-.5],[.84,1.06,.42],[.86,1.14,1.06]];
const KS=[[-26,-2,-18],[-24,8,-12],[-14,24,4],[-4,34,16],[4,38,22],[-8,40,10],[-24,34,-6],[-34,22,-26],[-32,8,-30],[-28,0,-24]];
const KP=[.1,.2,.26,.22,.05,-.2,-.38,-.4,-.25,-.05];
function key(tab,w,j){w-=Math.floor(w);const N=KT.length;let i=N-1;while(i>0&&KT[i]>w)i--;
const g=k=>{const m=((k%N)+N)%N,z=Math.floor(k/N);return[KT[m]+z,j==null?tab[m]:tab[m][j]];},[t0,a]=g(i-1),[t1,b]=g(i),[t2,c]=g(i+1),[t3,d]=g(i+2),h=t2-t1,u=(w-t1)/h,m1=(c-a)/(t2-t0)*h,m2=(d-b)/(t3-t1)*h,u2=u*u,u3=u2*u;
return(2*u3-3*u2+1)*b+(u3-2*u2+u)*m1+(-2*u3+3*u2)*c+(u3-u2)*m2;}
const add=(a,b,k)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],nrm=a=>{const l=Math.hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l];},lin=(a,b,u)=>[mix(a[0],b[0],u),mix(a[1],b[1],u),mix(a[2],b[2],u)],crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const CA=.34,CC=.94,KX=-.1,LB0=[20,34,22],CB=[.3,.5,.7];
const lb=()=>[LB0[0]*V.iz/100,LB0[1]*V.iz/100,LB0[2]*mix(1,V.pz/100,.5)];
let AN=65,FO=0,ST=0,SW=0,YC=1,YS=0;const HX=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),PMX={};
const mixPal=(a,b,u)=>{u=Math.round(u*12)/12;const k=a+u;if(PMX[k])return PMX[k];const o={};for(const c in PAL[a])o[c]='#'+HX(PAL[a][c]).map((v,i)=>Math.round(mix(v,HX(PAL[b][c])[i],u)).toString(16).padStart(2,'0')).join('');return PMX[k]=o};
function pose(w,m0){const m=mix(.7,1,m0);
const ca=cos(AN/DEG),sa=sin(AN/DEG),rt=v=>[v[0]*ca-v[1]*sa,v[0]*sa+v[1]*ca,v[2]];
const lag=(V.lg-40)/100*.16,ang=(j,x)=>V.ce*CB[j]*mix(.4,1,m)+(k=>k*(k>0?V.ab:V.af)/2*m)(key(KE,x,j));
const wj=[w,w,w-lag],fl=V.fl/55,f=[];
for(let j=0;j<3;j++){const e=ang(j,wj[j])/DEG,s0=key(KS,wj[j],j),s=(j===2&&s0<0?s0*fl:s0)/DEG,d=[cos(e)*sin(s),sin(e),cos(e)*cos(s)],b=[-1,key(KP,w-j*.03)*m,0],c=nrm(add(b,d,-dot(b,d)));f.push({d:rt(d),c:rt(c)});}
const wb=(180-V.wa)/DEG,h=f[2];f[2]={d:nrm(add(add([0,0,0],h.d,cos(wb)),h.c,sin(wb))),c:nrm(add(add([0,0,0],h.c,cos(wb)),h.d,-sin(wb)))};
const k=ease(m0),g=V.dr/100;
if(k<1)[[-5-60*g,-25],[-10-72*g,8],[-15-72*g,-14]].forEach(([e,sv],j)=>{const E=e/DEG,Z=sv/DEG,d=[cos(E)*sin(Z),sin(E),cos(E)*cos(Z)],b=[-1,-.25,0],c=nrm(add(b,d,-dot(b,d))),D3=nrm(lin(d,f[j].d,k)),c1=lin(c,f[j].c,k);f[j]={d:D3,c:nrm(add(c1,D3,-dot(c1,D3)))};});
if(ST){const g=a=>[-sin(a/DEG),-cos(a/DEG)];[[14,.12],[-12,.12],[6,.1]].forEach(([a,o],j)=>{const v=g(a+SW),h=g(a+SW+90),d=nrm([v[0],v[1],o]),b=[h[0],h[1],0],cc=nrm(add(b,d,-dot(b,d)));f[j]={d,c:cc}})}
if(FO>0)[[[-.72,-.42,.5],[-.5,-.8,0]],[[.9,.2,.36],[-.93,-.36,0]],[[-.92,-.36,.1],[-.38,-.92,0]]].forEach(([d,c],j)=>{const u=ease(FO*1.15-(2-j)*.07),D3=nrm(lin(f[j].d,nrm(d),u)),c1=lin(f[j].c,nrm(c),u);f[j]={d:D3,c:nrm(add(c1,D3,-dot(c1,D3)))};});
const vel=(1-FO)*k*(ang(2,wj[2]+.02)-ang(2,wj[2]-.02))/.04*(V.still||ST?0:1);
return{f,bend:Math.max(-1,Math.min(1,-vel/520))*V.bd/50};}
const DROP=window.DROP={w:[],t:[],rw:-1,rt:-1,gw:0,gt:0,geoW:null,geoT:null};
function wing(w,m,far,root){
const k=mix(V.ln/100,.92,ease(FO)),o3=[root[0],-root[1]],LB=lb(),pz=V.pz/100,iz=V.iz/100,{f,bend}=pose(w,m),z=far?-1:1,cam=mix(.26,CA,(1+z*YC)/2),fa=(1-z*YC)/2,Dp=p=>-p[0]*YS+z*p[2]*YC;
const pr=p=>n(o3[0]+k*(p[0]*YC+z*p[2]*YS+Dp(p)*KX*YC))+' '+n(-o3[1]+k*(-p[1]*CC+Dp(p)*cam));
const S=[0,0,0],E=add(S,f[0].d,LB[0]),Wr=add(E,f[1].d,LB[1]),J=[S,E,Wr];
const frame=(j,u)=>{const a=f[j],b=f[Math.min(2,j+1)],d=nrm(lin(a.d,b.d,u)),c0=lin(a.c,b.c,u),c=nrm(add(c0,d,-dot(c0,d)));return{d,c,N:crs(c,d)};};
const nv=N=>N[0]*KX*z*.5*YC+N[1]*cam+(-N[0]*YS+z*N[2]*YC)*CC,vis=j=>nv(crs(f[j].c,f[j].d));
const pal=j=>{const t=vis(j)>=0?'top':'bot';return mixPal(t,'f'+t,fa)};
function blade(b,F,th,Ln,wd,col,e,bn,sh){
const ed=Math.abs(nv(F.N));if(ed<.34){e=col;sh=0;}
const dr=add(add([0,0,0],F.c,cos(th)),F.d,sin(th)),qv=add(add([0,0,0],F.d,cos(th)),F.c,-sin(th)),pt=(l,t)=>pr(add(add(add(b,dr,Ln*l),qv,wd*t),F.N,Ln*bn*l*l));
return`<path d="M${pt(0,-.3)}C${pt(.3,-.52)} ${pt(.8,-.56)} ${pt(.95,-.24)}Q${pt(1.03,0)} ${pt(.95,.24)}C${pt(.8,.52)} ${pt(.3,.5)} ${pt(0,.3)}Z" fill="${col}" stroke="${e}" stroke-width=".9" stroke-linejoin="round"/>`+(sh?`<path d="M${pt(.3,0)}Q${pt(.65,0)} ${pt(.93,0)}" stroke="${e}" stroke-width=".8" fill="none" opacity=".65"/>`:'');}
const rad=1/DEG,sp=V.fs/100,PL=[46,49,54,60,66,72,76,76,69,57],dors=vis(1)>=0;
const S0=27,S1=PL[0]*pz*V.so/100,prog=i=>mix(S0,S1,i/11),PP=PL.map((v,i)=>Math.max(v*pz,S1+(76*pz-S1)*Math.min(1,i/6)*.999));
const at=(j,t,v)=>add(add(J[j],f[j].d,LB[j]*t),f[j].c,v);
const fan=i=>{const u=i/9;return mix(Math.min(86,16+58*u*mix(1,sp,.45)),80+u*8,ease(FO))*rad;};
const hF=i=>i<3?frame(1,.45+.2*i):frame(2,0),uF=t=>t>.6?frame(1,(t-.6)*.8):t<.25?frame(0,.6+t*1.6):frame(1,0);
const P=[],Q=[],T=[];const c2=pal(2),c1=pal(1),c0=pal(0);
const ord=(N,g)=>{let r='';for(let i=0;i<N;i++)r+=g(dors?N-1-i:i);return r;};
P.push(ord(10,i=>{if(!far){if(DROP.w.includes(i))return'';if(i===DROP.rw){const b=at(2,i/9*.95,4-2*i/9),F=hF(i),th=fan(i),dr=add(add([0,0,0],F.c,cos(th)),F.d,sin(th)),g=v=>pr(v).split(' ').map(Number);DROP.geoW=[g(b),g(add(b,dr,i<8?PP[i]:PL[i]*pz))]}}return blade(at(2,i/9*.95,4-2*i/9),hF(i),fan(i),(i<8?PP[i]:PL[i]*pz),mix(10.5,8,i/9)*mix(1,sp,.3)*mix(1,pz,.7),c2.p,c2.e,bend*mix(.12,.42,i/9),1)}));
P.push(ord(9,i=>blade(at(2,i/8,2),hF(i),fan(i+.6),mix(22,27,i/8)*mix(1,pz,.6),7.5*mix(1,pz,.6),c2.g,c2.e,bend*.06,0)));
Q.push(ord(8,i=>{const t=(i+.6)/8;return blade(at(1,t,4),uF(t),mix(0,16,t)*rad,prog(4+i),10*mix(1,sp,.3)*iz,c1.s,c1.e,bend*.1,1);}));
Q.push(ord(8,i=>{const t=(i+.6)/8;return blade(at(1,t,1),uF(t),mix(0,14,t)*rad,23*iz,9.5*iz,c1.g,c1.e,bend*.05,0);}));
Q.push(ord(8,i=>{const t=(i+.6)/8;return blade(at(1,t,-1),uF(t),mix(0,13,t)*rad,15*iz,9*iz,c1.m,c1.e,0,0);}));
T.push(ord(4,i=>{const t=(i+.5)/4;return blade(at(0,t,4),frame(0,t*.6),mix(-10,0,t)*rad,prog(i),12*iz,c0.t,c0.e,bend*.05,1);}));
T.push(ord(4,i=>{const t=(i+.5)/4;return blade(at(0,t,0),frame(0,t*.6),mix(-8,0,t)*rad,20*iz,10*iz,c0.g,c0.e,0,0);}));
const cp=(j,t,v)=>pr(at(j,t,v)),pg=lin(S,Wr,.5),lead=add(add(pg,f[0].c,-4),f[1].d,2);
const skin=`<path d="M${cp(0,0,10)}Q${cp(0,-.25,2)} ${cp(0,.05,-5)}Q${pr(lead)} ${cp(1,.97,-6)}L${cp(2,.55,-4)}Q${cp(2,1.15,-2)} ${cp(2,1.05,2)}L${cp(2,.3,6)}L${cp(1,.95,6)}Q${cp(1,.45,6)} ${cp(1,0,7)}Q${cp(0,.5,9)} ${cp(0,0,10)}Z" fill="${c1.l}" stroke="${c1.e}" stroke-width=".9" stroke-linejoin="round"/>`;
let sc='';if(dors)for(let i=0;i<7;i++){const t=.08+i*.125;sc+=`M${cp(1,t-.05,-1.5)}Q${cp(1,t,4)} ${cp(1,t+.05,-1.5)}`;}
if(dors)for(let i=0;i<3;i++){const t=.3+i*.27;sc+=`M${cp(0,t-.1,1)}Q${cp(0,t,6)} ${cp(0,t+.1,1)}`;}
let al='';for(let i=0;i<3;i++)al+=blade(at(2,.02+i*.05,-3+i*2),frame(2,0),(74-i*9)*rad,20-i*4,6,c2.m,c2.e,0,0);
const fold=dot(f[1].d,f[2].d),dep=j=>{const p=at(j,.5,20);return Dp(p)*CC+p[1]*cam*.5;};
const hand=P.join(''),fore=Q.join(''),up=T.join('');
const front=fold<.45?dep(2)>dep(1):!dors;
return(front?up+fore+hand:hand+fore+up)+skin+(sc&&`<path d="${sc}" fill="none" stroke="${c1.e}" stroke-width=".9" stroke-linecap="round"/>`)+al;}
function fblade(P,b,th,L,w,col,e,sh){
const d=[sin(th),cos(th)],q=[cos(th),-sin(th)],pt=(l,k)=>{const r=P(b[0]+d[0]*L*l+q[0]*w*k,b[1]+d[1]*L*l+q[1]*w*k);return n(r[0])+' '+n(r[1]);};
return`<path d="M${pt(0,-.3)}C${pt(.3,-.52)} ${pt(.82,-.56)} ${pt(.96,-.2)}Q${pt(1.02,.02)} ${pt(.95,.22)}C${pt(.8,.52)} ${pt(.3,.5)} ${pt(0,.3)}Z" fill="${col}" stroke="${e}" stroke-width=".9" stroke-linejoin="round"/>`+(sh?`<path d="M${pt(.35,0)}L${pt(.93,.02)}" stroke="${e}" stroke-width=".8" fill="none" opacity=".7"/>`:'');}
function folded(){
const c=PAL.top,P=(u,v)=>[u,v],dir=Math.atan2(-1,.44);let o='';
for(let i=0;i<6;i++)o+=fblade(P,[-16+i*.8,-37-i*2.6],dir-.07+i*.035,64-i*5,7.5,c.p,c.e,1);
for(let i=0;i<7;i++)o+=fblade(P,[2+i*.6,-37-i*5.4],dir-.17+i*.06,47+i*1.2-i*i*.35,9.5,c.s,c.e,1);
for(let i=0;i<3;i++)o+=fblade(P,[6,-63-i*5],dir+.16+i*.05,44-i*7,11,c.t,c.e,1);
for(let i=0;i<7;i++)o+=fblade(P,[12+i*.3,-40-i*6],dir-.2+i*.075,29,9.5,c.g,c.e,0);
for(let i=0;i<7;i++)o+=fblade(P,[19,-43-i*5.8],dir-.22+i*.08,21,9,c.m,c.e,0);
o+=`<path d="M27 -46C14 -40 5 -52 6 -68C8 -84 22 -88 29 -78C34 -68 34 -54 27 -46Z" fill="${c.l}" stroke="${c.e}" stroke-width=".9"/>`;
let sc='';for(const[x,y]of[[10,-56],[10,-66],[13,-76],[17,-50],[18,-60],[19,-70],[25,-55],[26,-65]])sc+=`M${x+2} ${y-3.5}Q${x-3} ${y} ${x+2} ${y+3.5}`;
return o+`<path d="${sc}" fill="none" stroke="${c.e}" stroke-width=".9" stroke-linecap="round"/>`;}
function scap(f,k){let o='';const c=PAL.top;for(const[x,y,a,L,w]of[[-14,-79,152,27,13],[-4,-84,156,29,14],[7,-86,160,30,15],[18,-85,164,30,15],[-12,-68,148,27,13],[-1,-73,151,29,14],[10,-75,154,30,15],[21,-75,157,29,14]]){const A=(a+k*13)/DEG,d=[cos(A),sin(A)],p=[-d[1],d[0]],pt=(l,t)=>n(x+d[0]*L*l*(.35+.65*f)+p[0]*w*t)+' '+n(y+d[1]*L*l*(.35+.65*f)+p[1]*w*t);
o+=`<path d="M${pt(0,-.35)}C${pt(.3,-.62)} ${pt(.85,-.6)} ${pt(1,0)}C${pt(.85,.6)} ${pt(.3,.62)} ${pt(0,.35)}Z" fill="${D}"/><path d="M${pt(.45,-.55)}C${pt(.75,-.58)} ${pt(.93,-.35)} ${pt(1,0)}C${pt(.93,.35)} ${pt(.75,.58)} ${pt(.45,.55)}" fill="none" stroke="${R}" stroke-width="1" stroke-linecap="round" opacity=".75"/>`}return o}
function toes(cu,op){const P=(a,L)=>[cos(a/DEG)*L,sin(a/DEG)*L],e=[[-9,0],[14,0],[12.5,-2.4],[12,-5]],O=[P(172,16),P(36,22),P(2,25),P(-32,22)],C=[[-2,5],[5,7],[6.5,5],[7,3]];return e.map((v,i)=>{const x=mix(mix(v[0],O[i][0],op),C[i][0],cu),y=mix(mix(v[1],O[i][1],op),C[i][1],cu),r=i&&i<3?.45:.5;return`M0 -2Q${n(x*r)} ${n(y*r-2+op*1.4-cu*2)} ${n(x)} ${n(y)}`}).join('')}
// 羽管：整根和正常羽毛一样长。壳箍住 [0,ed]（从根算），箍着的地方细得像筷子，壳掉到哪儿就蓬开到哪儿
const PIN=window.PIN={op:.42,puf:1};for(const k of['w','t'])PIN[k]={p:1,gl:1,lo:0,wb:0,ed:1,pop:0,pv:0,slv:null};
PIN.e=p=>p<=0?1:p<.5?1-1.08*p:Math.max(0,.46*(1-(p-.5)/.5));
PIN.geo={w:{b:[-13,-47],th:Math.atan2(-1,.44)+.01,L:59,w:8.4},t:{i:5,L:82,w:12.5}};PIN.SL=.54;
function pinF(C0,w,P){if(P.gl!=null&&P.gl<1){const g=Math.max(.04,P.gl);C0=C0.map(p=>[mix(C0[0][0],p[0],g),mix(C0[0][1],p[1],g)])}const cum=[0];for(let i=1;i<C0.length;i++)cum.push(cum[i-1]+Math.hypot(C0[i][0]-C0[i-1][0],C0[i][1]-C0[i-1][1]));const LT=cum[cum.length-1],at=l=>{const s=l*LT;let i=1;while(i<cum.length-1&&cum[i]<s)i++;const h=cum[i]-cum[i-1]||1,u=(s-cum[i-1])/h,A=C0[i-1],B=C0[i],m=Math.hypot(B[0]-A[0],B[1]-A[1])||1;return{x:A[0]+(B[0]-A[0])*u,y:A[1]+(B[1]-A[1])*u,d:[(B[0]-A[0])/m,(B[1]-A[1])/m]}};
const iv=[];if(P.ed>.015)iv.push([0,P.ed]);if(P.slv!=null&&P.slv<1.02)iv.push([P.slv,P.slv+PIN.SL]);
const sq=l=>{let k=1;for(const[a,b]of iv){const d=Math.max(a-l,l-b,0);k*=ease(d/.15)}return k},pf=u=>u<.3?mix(.3,.52,u/.3):u<.62?.54:.54*Math.sqrt(Math.max(0,1-Math.pow((u-.62)/.385,2.4)));
const N=48,half=u=>{const k=sq(u);return Math.max(u>.97?.55:1.05,w*pf(u)*k*(1+P.pop*k))},pt=(q0,t)=>n(q0.x-q0.d[1]*t)+' '+n(q0.y+q0.d[0]*t);let l=[],r=[],mid=[];for(let i=0;i<=N;i++){const u=i/N,q0=at(u),h=half(u);l.push(pt(q0,h));r.push(pt(q0,-h));mid.push(pt(q0,0))}
let o=`<path d="M${l.join('L')}L${r.reverse().join('L')}Z" fill="#48547A" stroke="#8390B6" stroke-width=".9" stroke-linejoin="round"/><path d="M${mid.slice(0,-1).join('L')}" fill="none" stroke="#8390B6" stroke-width=".8" opacity=".8"/>`;
// 羽枝：越靠近箍口，越是挤在一起往外炸
let bb='';for(let u=.06;u<.95;u+=.055){const k=sq(u);if(k<.12||k>.985)continue;const q0=at(u),h=half(u)*.86,f=Math.min(.96,u+.05+.05*(1-k)),e=at(f);bb+=`M${pt(q0,0)}L${pt(e,h)}M${pt(q0,0)}L${pt(e,-h)}`}o+=`<path d="${bb}" fill="none" stroke="#8390B6" stroke-width=".55" opacity=".5"/>`;
const lo=P.lo||0;for(const[a,b]of iv){const M=Math.max(2,Math.ceil((Math.min(1,b)-a)*18)),L1=[],R1=[],E=at(1),pp=u=>{if(u<=1)return at(u);const x=(u-1)*LT;return{x:E.x+E.d[0]*x,y:E.y+E.d[1]*x,d:E.d}},M2=b>1?M+6:M,sl=a>0;for(let i=0;i<=M2;i++){const u=mix(a,b,i/M2),q0=pp(u),h=(i==M2&&b>=.99?.9:1.95)+(sl?0:lo*.5*Math.max(0,1-(b-u)*9));L1.push(pt(q0,h));R1.push(pt(q0,-h))}
let rg='';for(let u=a+.05;u<b-.02;u+=.05){const q0=pp(u);rg+=`M${pt(q0,1.6)}L${pt(q0,-1.6)}`}
o+=`<g opacity="${Math.min(1,PIN.op*(sl?1.5:1)).toFixed(2)}"><path d="M${L1.join('L')}L${R1.reverse().join('L')}Z" fill="#D3D8E2" stroke="#99A2B6" stroke-width=".6" stroke-linejoin="round"/><path d="${rg}" stroke="#99A2B6" stroke-width=".45" fill="none"/></g>`;
if(!sl&&lo>.02){const u=Math.max(.02,b-.09),A=pp(b),B=pp(u),D2=pp(Math.max(0,b-.16));o+=`<path d="M${pt(A,.6)}L${pt(pp(b-.03),-.7)}L${pt(B,.8)}L${pt(pp(Math.max(0,b-.125)),-.4)}L${pt(D2,1)}M${pt(B,.8)}L${pt(pp(Math.max(0,b-.1)),1.9)}" fill="none" stroke="#1A2030" stroke-width=".85" stroke-linejoin="round" stroke-linecap="round" opacity="${lo.toFixed(2)}"/>`}}
return o}
function cfeather(C,w,col){const N=C.length-1,l=[],r=[];for(let i=0;i<=N;i++){const a=C[Math.max(0,i-1)],b=C[Math.min(N,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],m=Math.hypot(dx,dy)||1,u=i/N,h=w*(u<.3?mix(.28,.52,u/.3):u<.72?.54:.54*Math.sqrt(Math.max(0,1-((u-.72)/.3)**2)));l.push(n(C[i][0]-dy/m*h)+' '+n(C[i][1]+dx/m*h));r.push(n(C[i][0]+dy/m*h)+' '+n(C[i][1]-dx/m*h))}
const Z=C[N],Y=C[N-1],zl=Math.hypot(Z[0]-Y[0],Z[1]-Y[1])||1;l.pop();r.pop();l.push(n(Z[0]+(Z[0]-Y[0])/zl*1.5)+' '+n(Z[1]+(Z[1]-Y[1])/zl*1.5));
return`<path d="M${l.join('L')}L${r.reverse().join('L')}Z" fill="${col}" stroke="${pal0.e}" stroke-width=".9" stroke-linejoin="round"/><path d="M${C.slice(3,-1).map(p=>n(p[0])+' '+n(p[1])).join('L')}" fill="none" stroke="${pal0.e}" stroke-width=".8" opacity=".6"/>`}
// 翅膀从收拢到打开。收拢时和 folded() 逐根重合；肱骨、前臂、手三段骨头按角度转，肘和腕联动，每根羽毛长在自己的骨头上跟着走
const WK={S:[24,-78],
 fold:{h:[-35,40],f:[133,31],m:[-56,40]},// 角度：0 向下，负 向后，正 向前；第二个数是看上去的长度
 sq:{h:[-46,27],f:[31,31],m:[-30,19]},lie:{h:[-52,24],f:[40,26],m:[-30,17]},st:{h:[-17,36],f:[13,46],m:[-3,44]},far:{h:[-112,14],f:[122,16],m:[-118,15]}};
function swing(k,fl,far,br,st=0,tr=0){
 const B=ease(cl(k/.82)),ov=Math.max(0,k-1),op=far?WK.far:st?WK.st:null,g=(b,i)=>op?op[b][i]+(st&&!i?tr:0):mix(WK.sq[b][i],WK.lie[b][i],fl);
 const bone=(b,u,z)=>[mix(WK.fold[b][0],g(b,0),u),mix(WK.fold[b][1],g(b,1),u)],to=(p,[a,L],t=1)=>[p[0]+sin(a/DEG)*L*t,p[1]+cos(a/DEG)*L*t];
 const sk=u=>{const h=bone('h',u),f=bone('f',u),m=bone('m',u),E=to(WK.S,h),Wr=to(E,f);return{h:[WK.S,h],f:[E,f],m:[Wr,m]}},K0=sk(0),K=sk(B),at=(Z,b,t)=>to(Z[b][0],Z[b][1],t);
 const c=PAL[far?'ftop':'top'],P=(u,v)=>[u,v],dir=Math.atan2(-1,.44)*DEG;let o='';
 // b 骨头 t 位置；x,y,a,L,w 收拢时的样子；A,L2,w2 打开时的样子；d 晚多少才滑出来
 const F=(b,t,x,y,a,L,w,A,L2,w2,col,sh,d=0)=>{const u=ease(cl((k-d)/(1-d))),r=1-B,p0=at(K0,b,t),p=at(K,b,t),gr=far?mix(.35,1,ease(k*1.6)):1;
  o+=fblade(P,[p[0]+(x-p0[0])*r,p[1]+(y-p0[1])*r],(mix(a,A,u)+(st?tr:(ov*40+br*.9)*(A+93)/12*(far?-1:1)))/DEG,mix(L,L2,u)*gr,mix(w,w2,u),col,c.e,sh)};
 const AN2=(lo,hi,u)=>mix(lo,hi,u),pr=far?[-103,-95]:st?[-2,-17]:[mix(-83,-87,fl),mix(-93,-94,fl)],se=far?[-95,-88]:st?[-21,-41]:[mix(-94,-95,fl),mix(-104,-102,fl)];
 const fi=[0,1,1,2,2,3,3,4,5],PL=[80,86,88,87,83,78,72,66,61];
 fi.forEach((i,j)=>F('m',1-j/8*.92,-16+i*.8,-37-i*2.6,dir-4+i*2,64-i*5,7.5,mix(pr[0],pr[1],Math.pow(j/8,.9)),PL[j],10.5,c.p,1,.16*(1-j/8)));
 if(k>.02)for(let j=0;j<6;j++)F('m',.95-j/5*.85,-6+j*1.4,-42-j*4,dir-2,8,4,mix(pr[0],pr[1],(j+.8)/6),25,8.5,c.g,0,.1);
 for(let i=0;i<7;i++)F('f',.95-i/6*.95,2+i*.6,-37-i*5.4,dir-10+i*3.4,47+i*1.2-i*i*.35,9.5,mix(se[0],se[1],i/6),mix(60,52,i/6),10.5,c.s,1,.06);
 for(let i=0;i<3;i++)F('h',.85-i*.3,6,-63-i*5,dir+9+i*2.9,44-i*7,11,far?-90:st?-46-i*4:-103-i*2,44-i*6,12,c.t,1);
 for(let i=0;i<7;i++)F('f',.97-i/6*1.0,12+i*.3,-40-i*6,dir-11.5+i*4.3,29,9.5,mix(se[0]+2,se[1]+2,i/6),31,10,c.g,0);
 for(let i=0;i<7;i++)F('f',.98-i/6*1.02,19,-43-i*5.8,dir-12.6+i*4.6,21,9,mix(se[0]+4,se[1]+4,i/6),20,9.5,c.m,0);
 // 肩和前缘那块小羽：跟着肘、腕拉长
 const E=K.f[0],Wr=K.m[0],T=at(K,'m',1),q=(a,b)=>n(mix(a[0],b[0],B))+' '+n(mix(a[1],b[1],B)),off=(p,x,y)=>[p[0]+x,p[1]+y];
 if(!far){o+=`<path d="M${q([27,-46],off(T,6,1))}C${q([14,-40],off(T,-3,1))} ${q([5,-52],off(E,1,14))} ${q([6,-68],off(E,1,0))}C${q([8,-84],off(E,3,-16))} ${q([22,-88],[20,-88])} ${q([29,-78],[29,-78])}C${q([34,-68],off(Wr,13,-24))} ${q([34,-54],off(Wr,9,1))} ${q([27,-46],off(T,6,1))}Z" fill="${c.l}" stroke="${c.e}" stroke-width=".9"/>`;
 let sc='';const mp=(x,y)=>{const v=cl((y+80)/34),l=[mix(E[0]+8,T[0]+1,v),mix(-72,T[1]-5,v)],r=[mix(26,Wr[0]+5,v),mix(-72,T[1]-7,v)],h=(x-10)/16;return[mix(x,mix(l[0],r[0],h),B),mix(y,mix(l[1],r[1],h),B)]};
 for(const[x,y]of[[10,-56],[10,-66],[13,-76],[17,-50],[18,-60],[19,-70],[25,-55],[26,-65]]){const z=mp(x,y);sc+=`M${n(z[0]+2)} ${n(z[1]-3.5)}Q${n(z[0]-3)} ${n(z[1])} ${n(z[0]+2)} ${n(z[1]+3.5)}`}
 o+=`<path d="${sc}" fill="none" stroke="${c.e}" stroke-width=".9" stroke-linecap="round"/>`}
 return o}
function plume(C,w,r,k,u=1){const N=C.length-1,L=[],R=[],mid=[],a=Math.abs(r),fr=Math.max(.16,a),asy=k=='w'?.62:.9,side=r>=0;for(let i=0;i<=N;i++){const A=C[Math.max(0,i-1)],B=C[Math.min(N,i+1)],m=Math.hypot(B[0]-A[0],B[1]-A[1])||1,nx=-(B[1]-A[1])/m,ny=(B[0]-A[0])/m,t=i/N,pf=t<.1?0:t<.24?ease((t-.1)/.14)*.94+.06:t<.66?1:Math.sqrt(Math.max(0,1-Math.pow((t-.66)/.345,2.3))),h=w*.54*pf*fr,q0=side?[asy,1]:[1,asy],mi=.32*u;L.push((C[i][0]+nx*Math.max(mi,h*q0[0])).toFixed(2)+' '+(C[i][1]+ny*Math.max(mi,h*q0[0])).toFixed(2));R.push((C[i][0]-nx*Math.max(mi,h*q0[1])).toFixed(2)+' '+(C[i][1]-ny*Math.max(mi,h*q0[1])).toFixed(2));mid.push([C[i][0],C[i][1],nx,ny,h,q0])}
 const c=side?['#333C56','#7D8AB2']:['#465070','#8B97BB'];let bb='';if(a>.3)for(const t of[.36,.47,.58,.7,.82]){const i=Math.round(t*N),j=Math.min(N,i+2),p=mid[i],e=mid[j];bb+=`M${n(p[0])} ${n(p[1])}L${(e[0]+e[2]*e[4]*e[5][0]*.85).toFixed(2)} ${(e[1]+e[3]*e[4]*e[5][0]*.85).toFixed(2)}M${n(p[0])} ${n(p[1])}L${(e[0]-e[2]*e[4]*e[5][1]*.85).toFixed(2)} ${(e[1]-e[3]*e[4]*e[5][1]*.85).toFixed(2)}`}
 const g=i=>mid[i][0].toFixed(2)+' '+mid[i][1].toFixed(2),cut=Math.round(N*.16);
 return`<path d="M${L.join('L')}L${R.reverse().join('L')}Z" fill="${c[0]}" stroke="${c[1]}" stroke-width="${.42*u}" stroke-linejoin="round"/><path d="${bb}" fill="none" stroke="${c[1]}" stroke-width="${.26*u}" opacity=".55"/><path d="M${mid.slice(0,-2).map((p,i)=>g(i)).join('L')}" fill="none" stroke="${c[1]}" stroke-width="${.42*u}"/><path d="M${mid.slice(0,cut+1).map((p,i)=>g(i)).join('L')}" fill="none" stroke="#D9D6CC" stroke-width="${.75*u}" stroke-linecap="round"/>`}

window.plume=plume;
function make(el){el.innerHTML=ART;const o={};for(const c of['body','tail','head','nw','fw','br','brl','fold','fo','pw','fx','cov','cvb','cvl','scp','wt','ht','tb2','cvf','lw'])o[c]=el.querySelector('.'+c);
o.legs=['far','near'].map(c=>[el.querySelector('.'+c+' .b'),el.querySelector('.'+c+' .t')]);o.fo.innerHTML=folded();return{el,o};}
const PV=[20,-84],pal0=PAL.top;
function bl2(x,y,a,L0,w,bend,col){const d=[cos(a),sin(a)],p=[-d[1],d[0]],pt=(l,t)=>n(x+d[0]*L0*l+p[0]*(w*t+bend*l*l*L0))+' '+n(y+d[1]*L0*l+p[1]*(w*t+bend*l*l*L0));
return`<path d="M${pt(0,-.3)}C${pt(.3,-.5)} ${pt(.8,-.6)} ${pt(.95,-.3)}Q${pt(1.03,0)} ${pt(.95,.3)}C${pt(.8,.6)} ${pt(.3,.5)} ${pt(0,.3)}Z" fill="${col}" stroke="${pal0.e}" stroke-width=".9" stroke-linejoin="round"/><path d="M${pt(.35,0)}Q${pt(.65,0)} ${pt(.93,0)}" stroke="${pal0.e}" stroke-width=".8" fill="none" opacity=".6"/>`;}
function skull(s){
const gp=s.k||0,ps=(s.ps||0)/DEG,ro=(s.ro||0)/DEG,c=cos(ps),d=sin(ps),cr=cos(ro),sr=sin(ro),pt=(s.pt||0)*c/DEG,cp=cos(pt),sp=sin(pt);
const P3=(f,u,l)=>{const u1=u*cr-l*sr,l1=u*sr+l*cr,x=f*c-l1*d,y=u1,z=f*d+l1*c;return[x*cp-y*sp,x*sp+y*cp,z];},dz=(f,u,l)=>P3(f,u,l)[2],X=(f,u,l=0)=>{const p=P3(f,u,l);return n(p[0]+36)+' '+n(p[1]-110);};
const hg=a=>{const ca=cos(a/DEG),sa=sin(a/DEG);return(f,u,l=0)=>X(16+(f-16)*ca-(u-7)*sa,7+(f-16)*sa+(u-7)*ca,l);},M=s.mm||0,U=hg(-(M?2:17)*gp),Lo=hg((M?32:24)*gp);
const w=9.5;
const top=b=>`M${U(14,-9,b*w*.3)}C${U(36,-11,b*w*.7)} ${U(56,-3,b*w*.3)} ${U(64,14)}C${U(52,9,b*w*.25)} ${U(34,8,b*w*.6)} ${U(14,9,b*w)}Z`;
const low=b=>`M${Lo(14,7,b*w*.85)}L${Lo(55,11,b*1.5)}C${Lo(44,19,b*w*.3)} ${Lo(30,20,b*w*.4)} ${Lo(14,18,b*w*.3)}Z`;
const op=Math.min(1,Math.abs(c)*1.5).toFixed(2),ln=`fill="none" stroke="${R}" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round" opacity="${op}"`;
const topL=b=>`M${U(16,-9,b*w*.3)}C${U(36,-11,b*w*.7)} ${U(56,-3,b*w*.3)} ${U(64,14)}C${U(52,9,b*w*.25)} ${U(34,8,b*w*.6)} ${U(18,9,b*w)}`,lowL=b=>(gp>.03?`M${Lo(20,8,b*w*.8)}L`:'M')+`${Lo(55,11,b*1.5)}C${Lo(44,19,b*w*.3)} ${Lo(30,20,b*w*.4)} ${Lo(18,18,b*w*.3)}`;
const root=P3(17,4,0),cap=gp>.03?(M?`<path d="M${X(12,3)}L${U(16+15,8.5)}Q${X(17+15*.35,8+3*gp)} ${Lo(16+15*.8,10)}L${X(12,13)}Z" fill="#A83F3D"/><path d="M${X(13,7)}L${U(16+15*.55,8.5)}Q${X(16+15*.2,8+2*gp)} ${Lo(16+15*.4,10)}Z" fill="#7C2A2E"/>`+(M===2?`<path d="M${Lo(18,10)}Q${Lo(32,4.5)} ${Lo(47,8.5)}Q${Lo(34,8.5)} ${Lo(20,12)}Z" fill="#C4767A"/>`:''):`<path d="M${X(15,2)}L${U(44,7)}L${Lo(42,12)}L${X(15,12)}Z" fill="#D2605A"/><path d="M${Lo(18,10)}Q${Lo(30,5)} ${Lo(38,9)}" fill="none" stroke="#F0A39B" stroke-width="${n(Math.min(4,5*gp))}" stroke-linecap="round"/>`):`<path d="M${X(14,-10,0)}L${X(14,-6,w*.7)}L${X(14,4,w)}L${X(64,14)}L${X(14,14,w*.7)}L${X(14,18.5,0)}L${X(14,14,-w*.7)}L${X(64,14)}L${X(14,4,-w)}L${X(14,-6,-w*.7)}Z" fill="${B}" stroke="${B}" stroke-width="2" stroke-linejoin="round"/>`;
const beak=`<ellipse cx="${n(root[0]+36)}" cy="${n(root[1]-110)}" rx="${n(4+6*Math.abs(d))}" ry="13.5" fill="${B}"/>`+cap+[-1,1].sort((a,b)=>dz(20,0,a*w)-dz(20,0,b*w)).map((b,i)=>`<path d="${low(b)}" fill="${B}"/><path d="${top(b)}" fill="${B}"/>`+(i?`<path d="${lowL(b)}" ${ln}/><path d="${topL(b)}" ${ln}/>`:'')).join('');
const a0=mix(-133,-205,(1-c)/2)/DEG,a1=mix(25,-47,(1-c)/2)/DEG,rr=23.4;
const sk=`<circle cx="36" cy="-110" r="${rr}" fill="${D}"/><path d="M${n(36+rr*cos(a0))} ${n(-110+rr*sin(a0))}A${rr} ${rr} 0 0 1 ${n(36+rr*cos(a1))} ${n(-110+rr*sin(a1))}" fill="none" stroke="${R}" stroke-width="1.5" stroke-linecap="round"/>`;
const tw=cl(-d*1.6),TX=(f,u,l,l2)=>X(f-6*(f<-24?1:0)*(s.wet||0),u+(f<-24?13:0)*(s.wet||0),mix(l,l2,tw)),tuft=`<path d="M${TX(-12,-21,0,-9)}L${TX(-26,-32,-3,-13)}L${TX(-15,-18,-2,-3)}${tw>0?`L${X(mix(-15,-24,tw),mix(-18,-35,tw),0)}L${TX(-16,-17,-2,4)}`:''}L${TX(-32,-22,3,14)}L${TX(-20,-12,2,9)}Z" fill="${D}" stroke="${D}" stroke-width="2" stroke-linejoin="round"/>`;
const tl0=`<path d="M${X(-14,-17,-9)}L${X(-26,-32,-12)}L${X(-17,-19,-3)}L${X(-27,-36,1)}L${X(-19,-17,4)}L${X(-32,-22,13)}L${X(-20,-12,9)}" fill="none" stroke="${R}" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round" opacity="${cl((-d-.3)*2).toFixed(2)}"/>`;
const br=[-1,1].map(b=>dz(18,0,b*9)>2?`<path d="M${X(16,-8,b*9)}L${X(32,-3,b*8)}L${X(18,0,b*9)}L${X(29,4,b*8)}L${X(16,7,b*9)}Z" fill="${W}" opacity="${cl(Math.abs(c)*2.2-.9).toFixed(2)}"/>`:'').join('');
let ey='';for(const b of[-1,1]){const vis=dz(.36,0,.933*b);if(vis<.12)continue;const p=P3(5,-2,b*19.5),g=c>=0?1:-1,q1=Math.min(1,.12+vis*1.02),w1=8.5*q1,h=8.5*(1-.92*(s.bl||0)),fx=(s.ex||0)*2.6*q1,fy=(s.ey||0)*2.4,bw=s.bw||0;
ey+=`<g transform="translate(${n(p[0]+36)} ${n(p[1]-110)})"><ellipse rx="${n(w1)}" ry="${n(h)}" fill="#F6E7BE"/>`+(h>3?`<ellipse cx="${n((fx+1.2)*g)}" cy="${n(fy)}" rx="${n(5*q1)}" ry="${n(Math.min(5,h*.9))}" fill="#16181F"/><circle cx="${n((fx+2.6)*g)}" cy="${n(fy-2)}" r="${n(1.7*q1)}" fill="#fff"/>`:'')+(s.ll>.01?(()=>{const h0=8.9,w0=w1+.4,y0=h0*(1-1.86*Math.min(1,s.ll)),x0=w0*Math.sqrt(Math.max(0,1-(y0/h0)**2)),up=2.2;return`<path d="M${n(-x0)} ${n(y0)}Q0 ${n(y0-up)} ${n(x0)} ${n(y0)}A${n(w0)} ${h0} 0 ${y0<0?1:0} 1 ${n(-x0)} ${n(y0)}Z" fill="#4A5473"/><path d="M${n(-x0)} ${n(y0)}Q0 ${n(y0-up)} ${n(x0)} ${n(y0)}" fill="none" stroke="#8792B4" stroke-width="1.3" stroke-linecap="round"/>`})():'')+`<path d="M${n(-10*g*q1)} ${n(-7+bw)}Q0 ${n(-13+bw)} ${n(10*g*q1)} ${n(-5+bw)}" fill="none" stroke="${B}" stroke-width="4" stroke-linecap="round"/></g>`;}
return d>.3?tuft+sk+beak+br+ey:d<-.3?beak+sk+tuft+tl0+br+ey:tuft+beak+sk+br+ey;}
const S=.5,H=12;
const BP=(()=>{const P=[],b=(p0,p1,p2,p3)=>{for(let i=0;i<14;i++){const u=i/14,v=1-u;P.push([0,1].map(k=>v*v*v*p0[k]+3*v*v*u*p1[k]+3*v*u*u*p2[k]+u*u*u*p3[k]))}};b([-50,-46],[-40,-82],[-8,-98],[22,-96]);b([22,-96],[48,-92],[52,-62],[38,-40]);b([38,-40],[22,-17],[-14,-13],[-36,-26]);b([-36,-26],[-46,-32],[-52,-38],[-50,-46]);return P})();
function bodyYaw(TB,xp,C,Sn){const Q=BP.map(TB),ys=Q.map(p=>p[1]),y0=Math.min(...ys),y1=Math.max(...ys),L=[],R1=[],N=34;for(let i=0;i<=N;i++){const e=(1-cos(PI*i/N))/2,y=mix(y0+.15,y1-.15,e);let a=1e9,b=-1e9;for(let j=0;j<Q.length;j++){const p=Q[j],q=Q[(j+1)%Q.length];if((p[1]-y)*(q[1]-y)<=0&&p[1]!==q[1]){const x=p[0]+(q[0]-p[0])*(y-p[1])/(q[1]-p[1]);a=Math.min(a,x);b=Math.max(b,x)}}const m=(a+b)/2-xp,h=(b-a)/2,v=(y-y0)/(y1-y0),w=33*Math.pow(sin(PI*Math.pow(v,.86)),.62),k=Math.sqrt(h*h*C*C+w*w*Sn*Sn);L.push([xp+m*C-k,y]);R1.push([xp+m*C+k,y])}
 const A=[...L,...R1.reverse()];return'M'+A.map(p=>n(p[0])+' '+n(p[1])).join('L')+'Z'}
function draw(c,s){const o=c.o,yw=(s.yw||0)*PI/180,C=YC=cos(yw),Sn=YS=sin(yw),bx=s.bx||0,A=s.th/DEG,ca=cos(A),sa=sin(A),pv=s.hip?[5,-36]:PV,by=s.by||0,TB=p=>{const x=p[0]-pv[0],y=p[1]-pv[1];return[pv[0]+bx+x*ca-y*sa,pv[1]+by+x*sa+y*ca];},xp=TB([0,-55])[0],pj=(p,z=0)=>[xp+(p[0]-xp)*C+z*Sn,p[1]];
o.body.setAttribute('transform',`translate(${n(bx)} ${n(by)}) rotate(${n(s.th)} ${pv[0]} ${pv[1]})`+(s.pf?` translate(-5 -46) scale(${(1+.09*s.pf).toFixed(4)} ${(1+.13*s.pf).toFixed(4)}) translate(5 46)`:'')+(s.fy?` translate(0 -20) scale(${(1+.05*s.fy).toFixed(3)} ${(1-.2*s.fy).toFixed(3)}) translate(0 20)`:''));o.cov.setAttribute('transform',o.body.getAttribute('transform'));o.cov.style.display=s.un||s.sf?'':'none';o.cvb.style.display=s.un?'':'none';o.cvl.setAttribute('opacity',n(s.cv||0));o.scp.innerHTML=s.sf?scap(s.sf,s.sl||0):'';o.scp.setAttribute('opacity',Math.min(1,(s.sf||0)*3).toFixed(2));if(o.un!==!!s.un){o.un=!!s.un;o.head.parentNode.insertBefore(o.head,o.un?o.cov:o.nw)}o.brl.setAttribute('opacity',(s.nk??1).toFixed(2));o.wt.setAttribute('opacity',Math.min(1,(s.wet||0)*1.3).toFixed(2));const wf=s.wet>.02?`brightness(${(1-.2*s.wet).toFixed(2)})`:'';if(o.wf!==wf)c.el.style.filter=o.wf=wf;
if(!o.bp){o.bp=o.body.querySelector('path');o.bd=o.bp.getAttribute('d')}if(yw){o.body.setAttribute('transform','');o.bp.setAttribute('d',bodyYaw(TB,xp,C,Sn))}else o.bp.setAttribute('d',o.bd);
const hu=(s.R!=null?-s.R:s.hu)*(yw?cos((s.ps||0)*PI/180):1),na=-hu*.45/DEG,nx=18,ny=-26,hc0=s.hc||[18+nx*cos(na)-ny*sin(na),-84+nx*sin(na)+ny*cos(na)],hc=pj(hc0);
o.head.setAttribute('transform',`translate(${n(hc[0]-36)} ${n(hc[1]+110)}) rotate(${n(-hu)} 36 -110)`);o.head.innerHTML=skull(s);
const t0=TB([40,-58]),t1=TB([-22,-74]),tm=pj([(t0[0]+t1[0])/2,(t0[1]+t1[1])/2]),tf=C<0?-1:1,tk0=Math.sqrt(((t0[0]-t1[0])/2*C)**2+(27*Sn)**2)*tf,ty=(t0[1]-t1[1])/2*Math.abs(C),tb=yw?[tm[0]+tk0,tm[1]+ty+3*Sn]:t0,tn=yw?[tm[0]-tk0,tm[1]-ty+3*Sn]:t1,sp0=6*Math.abs(C),mid=[(tb[0]+tn[0])/2,(tb[1]+tn[1])/2],v=[hc[0]-mid[0],hc[1]-mid[1]],vl=Math.hypot(...v)||1,pp=[-v[1]/vl*tf,v[0]/vl*tf],hf=[hc[0]+pp[0]*22.5,hc[1]+pp[1]*22.5],hb=[hc[0]-pp[0]*22.5,hc[1]-pp[1]*22.5],P2=p=>n(p[0])+' '+n(p[1]);
const bow=(a,b,k)=>[(a[0]+b[0])/2+pp[0]*k,(a[1]+b[1])/2+pp[1]*k],q1=bow(hf,tb,-3),q2=bow(hb,tn,3);
const sp=t=>{const u=1-t;return[u*u*hf[0]+2*u*t*q1[0]+t*t*tb[0],u*u*hf[1]+2*u*t*q1[1]+t*t*tb[1]];},sk=(t,k)=>{const a=sp(t);return[a[0]+pp[0]*k-v[0]/vl*k*.9,a[1]+pp[1]*k-v[1]/vl*k*.9];};
const front=`L${P2(sp(.25))}L${P2(sk(.42,sp0))}L${P2(sp(.48))}L${P2(sk(.66,sp0))}L${P2(sp(.72))}L${P2(tb)}`;
o.br.setAttribute('d',`M${P2(hf)}${front}L${P2(pj(TB([10,-50])))}L${P2(tn)}Q${P2(q2)} ${P2(hb)}Z`);
const m2=(p,z,u)=>[mix(p[0],z[0],u),mix(p[1],z[1],u)],k1=m2(hb,q2,.55),k2=m2(k1,m2(q2,tn,.55),.55);o.brl.setAttribute('d',`M${P2(hf)}${front}M${P2(hb)}Q${P2(k1)} ${P2(k2)}`);
{const k=s.ow||0;if(k||o.ow)o.fo.innerHTML=k?swing(k,s.of||0,0,s.wbr||0,s.ost||0,s.osw||0):folded();o.ow=k}
AN=s.an;FO=s.F;ST=s.st||0;SW=s.sw||0;const fo=ease((s.F-.5)/.16);o.fold.setAttribute('transform',o.body.getAttribute('transform')+` translate(20 -74) rotate(${n(26*(s.st?-.9:1)*(1-ease((s.F-.5)/.5))+(s.lift||0))}) translate(-20 74)`);o.fold.setAttribute('opacity',n(fo));o.nw.setAttribute('opacity',n(1-ease((s.F-.58)/.12)));o.fw.setAttribute('opacity',n(1-ease((s.F-.55)/.12)));
if(s.F>=.72){o.nw.innerHTML='';const k=s.ofw||0;if(k>.002){o.fw.setAttribute('opacity',1);o.fw.innerHTML=`<g transform="${o.body.getAttribute('transform')}">${swing(k,1,1,s.wbr||0)}</g>`}else o.fw.innerHTML='';}else{if(!yw){o.nw.innerHTML=wing(s.w,s.m,false,TB([14,-74]));o.fw.innerHTML=s.st?'':wing(s.w-(s.wd||.025),s.m,true,TB([20,-78]));}
else{const g=pj(TB([17,-76])),rt=z=>[g[0]+z*(12*Sn-3*C*C),g[1]+2*z*C],as=s.as||0,a0=AN;AN=a0+as*10;const W1=wing(s.w+as*.03,s.m,false,rt(1));AN=a0-as*8;const W2=wing(s.w-.025*C-as*.03,s.m,true,rt(-1));AN=a0;
 // 背上那片小羽：越背对我们越宽
 const u=ease((Sn-.08)/.3),mw=Math.max(.02,Sn),mx=g[0]-9*C,my=g[1],M=(x,y)=>n(mx+x*mw)+' '+n(my+y);let sc='';for(let r=0;r<4;r++){const w=[20,20,13,5][r],N=[5,6,4,2][r];for(let i=0;i<N;i++){const x=mix(-w,w,i/(N-1)),y=-4+r*8;sc+=`M${M(x-3.6,y-2.2)}Q${M(x,y+4)} ${M(x+3.6,y-2.2)}`}}
 const mn=u>.01?`<g opacity="${u.toFixed(2)}"><path d="M${M(0,-13)}C${M(12,-14)} ${M(24,-11)} ${M(27,-3)}C${M(27,5)} ${M(20,9)} ${M(14,13)}C${M(8,18)} ${M(4,23)} ${M(0,29)}C${M(-4,23)} ${M(-8,18)} ${M(-14,13)}C${M(-20,9)} ${M(-27,5)} ${M(-27,-3)}C${M(-24,-11)} ${M(-12,-14)} ${M(0,-13)}Z" fill="${PAL.top.l}" stroke="${PAL.top.e}" stroke-width="1"/><path d="${sc}" fill="none" stroke="${PAL.top.e}" stroke-width=".9" stroke-linecap="round" opacity=".8"/></g>`:'';
 const D2=C>.8?[W2,W1]:C<-.8?[W1,W2]:['',C>0?W2+W1:W1+W2];o.fw.innerHTML=D2[0];o.nw.innerHTML=D2[1]+mn;}}
o.lw.innerHTML=s.lo&&s.lo.k=='w'?plume(s.lo.C,s.lo.w,s.lo.r,'w',2.2):'';o.cvf.innerHTML=(s.hfp?window.plume(s.hfp.C,s.hfp.w,s.hfp.r,s.hfp.k,2.2):'')+(s.fc&&s.fc.k=='w'?cfeather(s.fc.pts,s.fc.w,'#4C5880'):'')+(s.pfc&&s.pfc.k=='w'?pinF(s.pfc.pts,PIN.geo.w.w,PIN.w):'');o.tb2.innerHTML=s.tube?`<g transform="translate(${n(s.tube.x)} ${n(s.tube.y)}) rotate(${n(s.tube.a*DEG)})"><rect x="${n(-s.tube.L/2)}" y="-2" width="${n(s.tube.L)}" height="4" rx="1.4" fill="#E9ECF2" fill-opacity=".75" stroke="#A3ABBD" stroke-width=".6"/></g>`:'';
if(!!o.l2!==!!s.leg2){o.l2=!!s.leg2;const g=o.legs[1][0].parentNode;if(s.leg2)g.parentNode.insertBefore(g,o.nw);else g.parentNode.insertBefore(g,o.body)}
{const cf=s.cf;let h='';if(cf&&cf.k=='w'){const i=cf.i,f=i<6?{b:[-16+i*.8,-37-i*2.6],th:Math.atan2(-1,.44)-.07+i*.035,L:64-i*5,w:7.5}:{b:[2+(i-6)*.6,-37-(i-6)*5.4],th:Math.atan2(-1,.44)-.17+(i-6)*.06,L:47+(i-6)*1.2-(i-6)**2*.35,w:9.5},a=Math.atan2(cos(f.th),sin(f.th))+cf.up/DEG;h+=bl2(f.b[0],f.b[1],a,f.L,f.w,cf.bend,'#55628A')}if(PIN.w.p<1&&!(s.pfc&&s.pfc.k=='w')){const G=PIN.geo.w,wb=PIN.w.wb/DEG,A=Math.atan2(cos(G.th),sin(G.th))+wb*.6;h+=pinF([[G.b[0],G.b[1]],[G.b[0]+cos(A)*G.L*.5,G.b[1]+sin(A)*G.L*.5],[G.b[0]+cos(A)*G.L,G.b[1]+sin(A)*G.L]],G.w,PIN.w)}if(DROP.gw){const G=PIN.geo.w;const V=(l,t)=>n(G.b[0]+sin(G.th)*l+cos(G.th)*t)+' '+n(G.b[1]+cos(G.th)*l-sin(G.th)*t);h+=`<path d="M${V(12,0)}Q${V(24,-2.1)} ${V(40,-.4)}Q${V(26,2)} ${V(12,0)}Z" fill="#222A3E" opacity=".85"/>`}o.pw.innerHTML=h}
if(s.leg2){const h=TB([9,-34]),P=(x,y)=>n(h[0]+x)+' '+n(h[1]+y);o.ht.setAttribute('d',`M${P(-11,7)}C${P(-11,-5)} ${P(-4,-11)} ${P(3,-13)}L${P(6,-20)}L${P(9,-14)}L${P(14,-18)}L${P(14,-10)}C${P(15,0)} ${P(8,12)} ${P(-11,7)}Z`);o.ht.setAttribute('stroke-opacity','.55');o.ht.setAttribute('opacity',s.legk)}else o.ht.setAttribute('d','');
{let fx='';if(s.hit){const[u,tx]=s.hit,r=8+16*u,e=5*(1-u),gy=s.gl;for(const a of[-150,-95,-35]){const x=cos(a/DEG),y=sin(a/DEG);fx+=`M${n(tx+x*r)} ${n(gy+y*r)}l${n(x*e)} ${n(y*e)}`}fx=`<path d="${fx}"/>`}o.fx.innerHTML=fx}
const tr=pj(TB([-34,-41])),tk=s.tt,ta0=mix(155+s.th-tk+(s.tail||0),s.ta||173,s.tq||0)/DEG,ta=yw?Math.atan2(sin(ta0),cos(ta0)*C):ta0,tll=yw?Math.max(.62,Math.hypot(sin(ta0),cos(ta0)*C)):1,sd=s.ts/DEG;let tl='';
for(const i of[0,8,1,7,2,6,3,5,4]){if(i==PIN.geo.t.i&&PIN.t.p<1||DROP.t.includes(i))continue;if(i===DROP.rt){const u0=(i-4)/4,a0=ta+u0*sd/2,x0=tr[0]-sin(ta)*u0*7,y0=tr[1]+cos(ta)*u0*7;DROP.geoT=[[x0,y0],[x0+cos(a0)*80,y0+sin(a0)*80]]}const u=(i-4)/4,a=ta+u*sd/2;tl+=bl2(tr[0]-sin(ta)*u*7,tr[1]+cos(ta)*u*7,a,(82-8*u*u)*(s.tl||1)*tll,12.5,-tk/100*.22*C,i%2?'#2A3247':'#30394F');}
{const cf=s.cf,bs=i=>{const u=(i-4)/4;return[tr[0]-sin(ta)*u*7,tr[1]+cos(ta)*u*7,ta+u*sd/2]};if(cf&&cf.k=='t'){const b=bs(cf.i);tl+=bl2(b[0],b[1],b[2]+cf.up/DEG,82,12.5,-tk/100*.22+cf.bend,'#4C5880')}if(s.fc&&s.fc.k=='t')tl+=cfeather(s.fc.pts,s.fc.w,'#46527A');if(PIN.t.p<1){const G=PIN.geo.t,b=bs(G.i),L=G.L*(s.tl||1),A=b[2]+PIN.t.wb*.6/DEG;tl+=pinF(s.pfc&&s.pfc.k=='t'?s.pfc.pts:[[b[0],b[1]],[b[0]+cos(A)*L*.5,b[1]+sin(A)*L*.5],[b[0]+cos(A)*L,b[1]+sin(A)*L]],G.w,PIN.t)}}
if(s.lo&&s.lo.k=='t')tl+=plume(s.lo.C,s.lo.w,s.lo.r,'t',2.2);o.tail.innerHTML=tl;{const q0=s.tq||0,a=n(ta*DEG);o.tail.setAttribute('transform',q0?`translate(${n(tr[0])} ${n(tr[1])}) rotate(${a}) scale(1 ${mix(1,.24,q0).toFixed(3)}) rotate(${-a}) translate(${n(-tr[0])} ${n(-tr[1])})`:'')}
{const nl=s.nl||0;if(o.nl!==nl){o.nl=nl;for(const l of o.legs)l[1].parentNode.setAttribute('opacity',(1-nl).toFixed(2))}}
o.legs.forEach((l,i)=>{const te=s.toe&&s.toe[i];l[1].setAttribute('d',te&&(te[0]||te[1])?toes(te[0],te[1]):'M-9 0L0 -2L14 0M0 -2L12 -5');const yy=mix(-32,-58,s.hp),[hx,hy]=TB(i?[8-(s.fem||0),s.leg2?mix(yy,-31,s.legk):yy]:[-3,yy]),g=(s.lg||0),a1=(V.l1+g*.6+(i?4:-7))/DEG,a2=(V.l2+g+(i?3:-9))/DEG,TL=24*V.tl/100*(i&&s.leg2?mix(1,.78,s.legk):1),SL=27*(i&&s.leg2?mix(1,.85,s.legk):1);
let ex=hx+sin(a1)*TL+sin(a2)*SL,ey=hy+cos(a1)*TL+cos(a2)*SL,ro=58-V.l2*.5-g*.5;const F2=s.feet&&s.feet[i];
if(F2){ex=mix(ex,F2[0],s.G);ey=mix(ey,F2[1]-2,s.G);ro=mix(ro,F2[2],s.G);}
const dx=ex-hx,dy=ey-hy,d0=Math.hypot(dx,dy)||1,d=Math.max(TL-SL+2,Math.min(TL+SL-.5,d0)),ux=dx/d0,uy=dy/d0,z=(TL*TL-SL*SL+d*d)/(2*d),h=Math.sqrt(Math.max(0,TL*TL-z*z));ex=hx+ux*d;ey=hy+uy*d;
l[0].setAttribute('d',`M${n(hx)} ${n(hy)}L${n(hx+ux*z-uy*h)} ${n(hy+uy*z+ux*h)}L${n(ex)} ${n(ey)}`);l[1].setAttribute('transform',`translate(${n(ex)} ${n(ey+2)}) rotate(${n(ro)})`);});
const sc=`rotate(${n(s.phi||0)}) scale(${(S*s.sx).toFixed(3)} ${S})`;c.el.setAttribute('transform',s.p?`translate(${s.p[0].toFixed(2)} ${s.p[1].toFixed(2)}) ${sc} translate(-6.5 ${n(-s.gl)})`:`translate(${s.x.toFixed(2)} ${s.y.toFixed(2)}) ${sc} translate(2 92)`)}