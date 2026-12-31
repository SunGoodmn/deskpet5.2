// 乌鸦本体：原样取自「乌鸦桌宠：整套动作预览」
const D='#2F364B',W='#434D6B',R='#66729A',B='#23262F',L='#A08A78',L2='#75665B',q=i=>document.getElementById(i);
const leg=(c,k)=>`<g class="${c}" stroke="${k}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" fill="none"><path class="b"/><path class="t" d="M-9 0L0 -2L14 0M0 -2L12 -5"/></g>`;
const ART=`<g class="fw"></g><g class="tail"></g>`+leg('far',L2)+leg('near',L)+`<g class="body">
<path d="M-50 -46C-40 -82 -8 -98 22 -96C48 -92 52 -62 38 -40C22 -17 -14 -13 -36 -26C-46 -32 -52 -38 -50 -46Z" fill="${D}" stroke="${R}" stroke-width="1.5"/>
</g><path class="br" fill="${D}"/><path class="brl" fill="none" stroke="${R}" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"/><g class="fold"></g><g class="head"></g><g class="nw"></g><g class="fx"></g>`;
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
let AN=65,FO=0;
function pose(w,m0){const m=mix(.7,1,m0);
const ca=cos(AN/DEG),sa=sin(AN/DEG),rt=v=>[v[0]*ca-v[1]*sa,v[0]*sa+v[1]*ca,v[2]];
const lag=(V.lg-40)/100*.16,ang=(j,x)=>V.ce*CB[j]*mix(.4,1,m)+(k=>k*(k>0?V.ab:V.af)/2*m)(key(KE,x,j));
const wj=[w,w,w-lag],fl=V.fl/55,f=[];
for(let j=0;j<3;j++){const e=ang(j,wj[j])/DEG,s0=key(KS,wj[j],j),s=(j===2&&s0<0?s0*fl:s0)/DEG,d=[cos(e)*sin(s),sin(e),cos(e)*cos(s)],b=[-1,key(KP,w-j*.03)*m,0],c=nrm(add(b,d,-dot(b,d)));f.push({d:rt(d),c:rt(c)});}
const wb=(180-V.wa)/DEG,h=f[2];f[2]={d:nrm(add(add([0,0,0],h.d,cos(wb)),h.c,sin(wb))),c:nrm(add(add([0,0,0],h.c,cos(wb)),h.d,-sin(wb)))};
const k=ease(m0),g=V.dr/100;
if(k<1)[[-5-60*g,-25],[-10-72*g,8],[-15-72*g,-14]].forEach(([e,sv],j)=>{const E=e/DEG,Z=sv/DEG,d=[cos(E)*sin(Z),sin(E),cos(E)*cos(Z)],b=[-1,-.25,0],c=nrm(add(b,d,-dot(b,d))),D3=nrm(lin(d,f[j].d,k)),c1=lin(c,f[j].c,k);f[j]={d:D3,c:nrm(add(c1,D3,-dot(c1,D3)))};});
if(FO>0)[[[-.72,-.42,.5],[-.5,-.8,0]],[[.9,.2,.36],[-.93,-.36,0]],[[-.92,-.36,.1],[-.38,-.92,0]]].forEach(([d,c],j)=>{const u=ease(FO*1.15-(2-j)*.07),D3=nrm(lin(f[j].d,nrm(d),u)),c1=lin(f[j].c,nrm(c),u);f[j]={d:D3,c:nrm(add(c1,D3,-dot(c1,D3)))};});
const vel=(1-FO)*k*(ang(2,wj[2]+.02)-ang(2,wj[2]-.02))/.04*(V.still?0:1);
return{f,bend:Math.max(-1,Math.min(1,-vel/520))*V.bd/50};}
function wing(w,m,far,root){
const k=mix(V.ln/100,.92,ease(FO)),o3=[root[0],-root[1]],LB=lb(),pz=V.pz/100,iz=V.iz/100,{f,bend}=pose(w,m),z=far?-1:1,cam=far?.26:CA;
const pr=p=>n(o3[0]+k*(p[0]+z*p[2]*KX))+' '+n(-o3[1]+k*(-p[1]*CC+z*p[2]*cam));
const S=[0,0,0],E=add(S,f[0].d,LB[0]),Wr=add(E,f[1].d,LB[1]),J=[S,E,Wr];
const frame=(j,u)=>{const a=f[j],b=f[Math.min(2,j+1)],d=nrm(lin(a.d,b.d,u)),c0=lin(a.c,b.c,u),c=nrm(add(c0,d,-dot(c0,d)));return{d,c,N:crs(c,d)};};
const nv=N=>N[0]*KX*z*.5+N[1]*cam*z*(far?-1:1)+N[2]*z*CC,vis=j=>nv(crs(f[j].c,f[j].d));
const pal=j=>PAL[(far?'f':'')+(vis(j)>=0?'top':'bot')];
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
P.push(ord(10,i=>blade(at(2,i/9*.95,4-2*i/9),hF(i),fan(i),(i<8?PP[i]:PL[i]*pz),mix(10.5,8,i/9)*mix(1,sp,.3)*mix(1,pz,.7),c2.p,c2.e,bend*mix(.12,.42,i/9),1)));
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
const fold=dot(f[1].d,f[2].d),dep=j=>{const p=at(j,.5,20);return p[2]*z*CC+p[1]*cam*.5;};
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
function make(el){el.innerHTML=ART;const o={};for(const c of['body','tail','head','nw','fw','br','brl','fold','fx'])o[c]=el.querySelector('.'+c);
o.legs=['far','near'].map(c=>[el.querySelector('.'+c+' .b'),el.querySelector('.'+c+' .t')]);o.fold.innerHTML=folded();return{el,o};}
const PV=[20,-84],pal0=PAL.top;
function bl2(x,y,a,L0,w,bend,col){const d=[cos(a),sin(a)],p=[-d[1],d[0]],pt=(l,t)=>n(x+d[0]*L0*l+p[0]*(w*t+bend*l*l*L0))+' '+n(y+d[1]*L0*l+p[1]*(w*t+bend*l*l*L0));
return`<path d="M${pt(0,-.3)}C${pt(.3,-.5)} ${pt(.8,-.6)} ${pt(.95,-.3)}Q${pt(1.03,0)} ${pt(.95,.3)}C${pt(.8,.6)} ${pt(.3,.5)} ${pt(0,.3)}Z" fill="${col}" stroke="${pal0.e}" stroke-width=".9" stroke-linejoin="round"/><path d="M${pt(.35,0)}Q${pt(.65,0)} ${pt(.93,0)}" stroke="${pal0.e}" stroke-width=".8" fill="none" opacity=".6"/>`;}
function skull(s){
const gp=s.k||0,ps=(s.ps||0)/DEG,ro=(s.ro||0)/DEG,c=cos(ps),d=sin(ps),cr=cos(ro),sr=sin(ro),pt=(s.pt||0)*c/DEG,cp=cos(pt),sp=sin(pt);
const P3=(f,u,l)=>{const u1=u*cr-l*sr,l1=u*sr+l*cr,x=f*c-l1*d,y=u1,z=f*d+l1*c;return[x*cp-y*sp,x*sp+y*cp,z];},dz=(f,u,l)=>P3(f,u,l)[2],X=(f,u,l=0)=>{const p=P3(f,u,l);return n(p[0]+36)+' '+n(p[1]-110);};
const hg=a=>{const ca=cos(a/DEG),sa=sin(a/DEG);return(f,u,l=0)=>X(16+(f-16)*ca-(u-7)*sa,7+(f-16)*sa+(u-7)*ca,l);},U=hg(-17*gp),Lo=hg(24*gp);
const w=9.5;
const top=b=>`M${U(14,-9,b*w*.3)}C${U(36,-11,b*w*.7)} ${U(56,-3,b*w*.3)} ${U(64,14)}C${U(52,9,b*w*.25)} ${U(34,8,b*w*.6)} ${U(14,9,b*w)}Z`;
const low=b=>`M${Lo(14,7,b*w*.85)}L${Lo(55,11,b*1.5)}C${Lo(44,19,b*w*.3)} ${Lo(30,20,b*w*.4)} ${Lo(14,18,b*w*.3)}Z`;
const op=Math.min(1,Math.abs(c)*1.5).toFixed(2),ln=`fill="none" stroke="${R}" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round" opacity="${op}"`;
const topL=b=>`M${U(16,-9,b*w*.3)}C${U(36,-11,b*w*.7)} ${U(56,-3,b*w*.3)} ${U(64,14)}C${U(52,9,b*w*.25)} ${U(34,8,b*w*.6)} ${U(18,9,b*w)}`,lowL=b=>(gp>.03?`M${Lo(20,8,b*w*.8)}L`:'M')+`${Lo(55,11,b*1.5)}C${Lo(44,19,b*w*.3)} ${Lo(30,20,b*w*.4)} ${Lo(18,18,b*w*.3)}`;
const root=P3(17,4,0),cap=gp>.03?`<path d="M${X(15,2)}L${U(44,7)}L${Lo(42,12)}L${X(15,12)}Z" fill="#D2605A"/><path d="M${Lo(18,10)}Q${Lo(30,5)} ${Lo(38,9)}" fill="none" stroke="#F0A39B" stroke-width="${n(Math.min(4,5*gp))}" stroke-linecap="round"/>`:`<path d="M${X(14,-10,0)}L${X(14,-6,w*.7)}L${X(14,4,w)}L${X(64,14)}L${X(14,14,w*.7)}L${X(14,18.5,0)}L${X(14,14,-w*.7)}L${X(64,14)}L${X(14,4,-w)}L${X(14,-6,-w*.7)}Z" fill="${B}" stroke="${B}" stroke-width="2" stroke-linejoin="round"/>`;
const beak=`<ellipse cx="${n(root[0]+36)}" cy="${n(root[1]-110)}" rx="${n(4+6*Math.abs(d))}" ry="13.5" fill="${B}"/>`+cap+[-1,1].sort((a,b)=>dz(20,0,a*w)-dz(20,0,b*w)).map((b,i)=>`<path d="${low(b)}" fill="${B}"/><path d="${top(b)}" fill="${B}"/>`+(i?`<path d="${lowL(b)}" ${ln}/><path d="${topL(b)}" ${ln}/>`:'')).join('');
const a0=mix(-133,-205,(1-c)/2)/DEG,a1=mix(25,-47,(1-c)/2)/DEG,rr=23.4;
const sk=`<circle cx="36" cy="-110" r="${rr}" fill="${D}"/><path d="M${n(36+rr*cos(a0))} ${n(-110+rr*sin(a0))}A${rr} ${rr} 0 0 1 ${n(36+rr*cos(a1))} ${n(-110+rr*sin(a1))}" fill="none" stroke="${R}" stroke-width="1.5" stroke-linecap="round"/>`;
const tuft=`<path d="M${X(-12,-21)}L${X(-26,-32,-3)}L${X(-15,-18,-2)}L${X(-32,-22,3)}L${X(-20,-12,2)}Z" fill="${D}" stroke="${D}" stroke-width="2" stroke-linejoin="round"/>`;
const br=[-1,1].map(b=>dz(18,0,b*9)>2?`<path d="M${X(16,-8,b*9)}L${X(32,-3,b*8)}L${X(18,0,b*9)}L${X(29,4,b*8)}L${X(16,7,b*9)}Z" fill="${W}" opacity="${cl(Math.abs(c)*2.2-.9).toFixed(2)}"/>`:'').join('');
let ey='';for(const b of[-1,1]){const vis=dz(.36,0,.933*b);if(vis<.12)continue;const p=P3(5,-2,b*19.5),g=c>=0?1:-1,q1=Math.min(1,.12+vis*1.02),w1=8.5*q1,h=8.5*(1-.92*(s.bl||0)),fx=(s.ex||0)*2.6*q1,fy=(s.ey||0)*2.4,bw=s.bw||0;
ey+=`<g transform="translate(${n(p[0]+36)} ${n(p[1]-110)})"><ellipse rx="${n(w1)}" ry="${n(h)}" fill="#F6E7BE"/>`+(h>3?`<ellipse cx="${n((fx+1.2)*g)}" cy="${n(fy)}" rx="${n(5*q1)}" ry="${n(Math.min(5,h*.9))}" fill="#16181F"/><circle cx="${n((fx+2.6)*g)}" cy="${n(fy-2)}" r="${n(1.7*q1)}" fill="#fff"/>`:'')+`<path d="M${n(-10*g*q1)} ${n(-7+bw)}Q0 ${n(-13+bw)} ${n(10*g*q1)} ${n(-5+bw)}" fill="none" stroke="${B}" stroke-width="4" stroke-linecap="round"/></g>`;}
return d>.3?tuft+sk+beak+br+ey:tuft+beak+sk+br+ey;}
const S=.5,H=12;
function draw(c,s){const o=c.o,bx=s.bx||0,A=s.th/DEG,ca=cos(A),sa=sin(A),pv=s.hip?[5,-36]:PV,by=s.by||0,TB=p=>{const x=p[0]-pv[0],y=p[1]-pv[1];return[pv[0]+bx+x*ca-y*sa,pv[1]+by+x*sa+y*ca];};
o.body.setAttribute('transform',`translate(${n(bx)} ${n(by)}) rotate(${n(s.th)} ${pv[0]} ${pv[1]})`);
const hu=s.R!=null?-s.R:s.hu,na=-hu*.45/DEG,nx=18,ny=-26,hc=s.hc||[18+nx*cos(na)-ny*sin(na),-84+nx*sin(na)+ny*cos(na)];
o.head.setAttribute('transform',`translate(${n(hc[0]-36)} ${n(hc[1]+110)}) rotate(${n(-hu)} 36 -110)`);o.head.innerHTML=skull(s);
const tb=TB([40,-58]),tn=TB([-22,-74]),mid=[(tb[0]+tn[0])/2,(tb[1]+tn[1])/2],v=[hc[0]-mid[0],hc[1]-mid[1]],vl=Math.hypot(...v)||1,pp=[-v[1]/vl,v[0]/vl],hf=[hc[0]+pp[0]*22.5,hc[1]+pp[1]*22.5],hb=[hc[0]-pp[0]*22.5,hc[1]-pp[1]*22.5],P2=p=>n(p[0])+' '+n(p[1]);
const bow=(a,b,k)=>[(a[0]+b[0])/2+pp[0]*k,(a[1]+b[1])/2+pp[1]*k],q1=bow(hf,tb,-3),q2=bow(hb,tn,3);
const sp=t=>{const u=1-t;return[u*u*hf[0]+2*u*t*q1[0]+t*t*tb[0],u*u*hf[1]+2*u*t*q1[1]+t*t*tb[1]];},sk=(t,k)=>{const a=sp(t);return[a[0]+pp[0]*k-v[0]/vl*k*.9,a[1]+pp[1]*k-v[1]/vl*k*.9];};
const front=`L${P2(sp(.25))}L${P2(sk(.42,6))}L${P2(sp(.48))}L${P2(sk(.66,6))}L${P2(sp(.72))}L${P2(tb)}`;
o.br.setAttribute('d',`M${P2(hf)}${front}L${P2(TB([10,-50]))}L${P2(tn)}Q${P2(q2)} ${P2(hb)}Z`);
const m2=(p,z,u)=>[mix(p[0],z[0],u),mix(p[1],z[1],u)],k1=m2(hb,q2,.55),k2=m2(k1,m2(q2,tn,.55),.55);o.brl.setAttribute('d',`M${P2(hf)}${front}M${P2(hb)}Q${P2(k1)} ${P2(k2)}`);
AN=s.an;FO=s.F;const fo=ease((s.F-.5)/.16);o.fold.setAttribute('transform',o.body.getAttribute('transform')+` translate(20 -74) rotate(${n(26*(1-ease((s.F-.5)/.5)))}) translate(-20 74)`);o.fold.setAttribute('opacity',n(fo));o.nw.setAttribute('opacity',n(1-ease((s.F-.58)/.12)));o.fw.setAttribute('opacity',n(1-ease((s.F-.55)/.12)));
if(s.F>=.72){o.nw.innerHTML='';o.fw.innerHTML='';}else{o.nw.innerHTML=wing(s.w,s.m,false,TB([14,-74]));o.fw.innerHTML=wing(s.w-.025,s.m,true,TB([20,-78]));}
const tr=TB([-34,-41]),tk=s.tt,ta=(155+s.th-tk+(s.tail||0))/DEG,sd=s.ts/DEG;let tl='';
for(const i of[0,8,1,7,2,6,3,5,4]){const u=(i-4)/4,a=ta+u*sd/2;tl+=bl2(tr[0]-sin(ta)*u*7,tr[1]+cos(ta)*u*7,a,82-8*u*u,12.5,-tk/100*.22,i%2?'#2A3247':'#30394F');}
o.tail.innerHTML=tl;
o.legs.forEach((l,i)=>{const yy=mix(-32,-58,s.hp),[hx,hy]=TB(i?[8,yy]:[-3,yy]),g=(s.lg||0),a1=(V.l1+g*.6+(i?4:-7))/DEG,a2=(V.l2+g+(i?3:-9))/DEG,TL=24*V.tl/100,SL=27;
let ex=hx+sin(a1)*TL+sin(a2)*SL,ey=hy+cos(a1)*TL+cos(a2)*SL,ro=58-V.l2*.5-g*.5;const F2=s.feet&&s.feet[i];
if(F2){ex=mix(ex,F2[0],s.G);ey=mix(ey,F2[1]-2,s.G);ro=mix(ro,F2[2],s.G);}
const dx=ex-hx,dy=ey-hy,d0=Math.hypot(dx,dy)||1,d=Math.max(TL-SL+2,Math.min(TL+SL-.5,d0)),ux=dx/d0,uy=dy/d0,z=(TL*TL-SL*SL+d*d)/(2*d),h=Math.sqrt(Math.max(0,TL*TL-z*z));ex=hx+ux*d;ey=hy+uy*d;
l[0].setAttribute('d',`M${n(hx)} ${n(hy)}L${n(hx+ux*z-uy*h)} ${n(hy+uy*z+ux*h)}L${n(ex)} ${n(ey)}`);l[1].setAttribute('transform',`translate(${n(ex)} ${n(ey+2)}) rotate(${n(ro)})`);});
c.el.setAttribute('transform',`translate(${s.p[0].toFixed(2)} ${s.p[1].toFixed(2)}) scale(${(S*s.sx).toFixed(3)} ${S}) translate(-6.5 ${n(-s.gl)})`);}
