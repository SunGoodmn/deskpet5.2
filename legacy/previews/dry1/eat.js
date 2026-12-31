// 新鲜的巢，整段。t 的纯函数：飞来、抓住、吃、扑一下，之后接 Turn 的起飞和转身
const Eat=(()=>{const {PI,sin,cos,min,max,abs,floor}=Math,cl=v=>max(0,min(1,v)),ez=u=>{u=cl(u);return u*u*(3-2*u)},mix=(a,b,u)=>a+(b-a)*u,F=v=>(+v).toFixed(2),{tr,c0,CT}=Turn,base=Side.base,DEG=180/PI;
const TC=1.55,LOOK=2.75,OFF=.72;// TC 爪子碰到巢
// 每一块：两下啄松，第三下扯下来
const PC=[{t:2.75,g:[[30,37],[28.500,39],[31,38]],r:3.900},{t:4.45,g:[[27,32],[29,33],[26,33.500]],r:3.700},{t:7.05,g:[[33.500,32],[32,30],[34,31]],r:3.900}],AT=[.28,.58,.94],FL=6.12,FE=6.95,K=8.78,END=K+3.6-OFF;
const path=tr([[0,330,66],[.7,176,46],[1.12,72,24],[1.38,27,8],[TC,7,1],[1.70,-4,4],[1.95,1,0],[2.2,0,0],[99,0,0]]);
const BODY=tr([[0,-7],[.65,-13],[1.05,-42],[1.36,-62],[TC,-61],[1.70,-53],[1.95,-59],[2.2,-58],[99,-58]]);
const AN=tr([[0,14],[.7,20],[1.1,48],[1.4,60],[TC,40],[1.8,36],[99,36]]);
const TAIL=tr([[0,0,16],[.7,2,22],[1.1,12,58],[1.38,8,72],[TC,-16,60],[1.70,-32,46],[2.0,-10,26],[2.35,-14,16],[99,-14,16]]);
const HEAD=tr([[0,50,-98,0],[.7,47,-102,-1],[1.1,41,-108,5],[1.4,36,-107,6],[1.70,35,-101,2],[2.2,33,-103,-4],[99,33,-103,-4]]);
const FOLD=tr([[0,0],[1.66,0],[2.08,1],[99,1]]);
// 翅膀节拍：落上去那一刻正好举在上面
const fq=t=>mix(2.6,3.5,ez((t-.6)/.5));const PH=[];{let a=0;for(let i=0;i<=160;i++){PH.push(a);a+=fq(i*.01)*.01}}const phase=t=>{const x=cl(t/1.6)*160,i=min(159,floor(x));return mix(PH[i],PH[i+1],x-i)-PH[160]+.93};
const bump=(w,a,b)=>w<a||w>b?0:sin(PI*(w-a)/(b-a))**2;
const rot=(v,a)=>[v[0]*cos(a/DEG)-v[1]*sin(a/DEG),v[0]*sin(a/DEG)+v[1]*cos(a/DEG)];
// 头要放在哪里，嘴尖才正好点到世界里的 q
const toLocal=(s,p,q)=>[(q[0]-p[0])/(.5*s.sx)+6.5,(q[1]-p[1])/.5+s.gl];
const ate=t=>{let k=0;PC.forEach((c,i)=>AT.forEach((a,j)=>{if(t>=c.t+a+.02)k=i*3+j+1}));return k};
const holes=k=>{const o=[];for(let i=0;i<k;i++){const c=PC[i/3|0],j=i%3;o.push([...c.g[j],j==2?c.r+1.1:2.4])}return o};
const say=t=>t<1?'从旁边飞过来':t<TC?'身子立起来刹住，两只爪往前伸':t<2.2?'抓住巢边，腿弯下去接住':t<LOOK?'挂稳，左右看看':t>=FL&&t<FE?'扑两下翅膀，重新抓稳':(()=>{const c=[...PC].reverse().find(c=>t>=c.t);const x=t-c.t;return x<AT[2]?'啄松一点':x<1.12?'扯下一块':x<1.6?'仰一点头，咽下去':'歇一下'})();
function draw(g,t){if(t>=K){if(g.a&&g.a.t)g.a.t.innerHTML='';return Turn.draw(g,t-K+OFF)}const A=g.a||Turn.mk(g),fl=t>=FL&&t<FE?t-FL:-1,air=t<TC?1:1-ez((t-TC)/.15);
 let w=t<1.6?phase(t):.93,fold=FOLD(t)[0],[dx,dy]=path(t),th=BODY(t)[0],[ta,ts]=TAIL(t),an=AN(t)[0],[hx,hyy,R]=HEAD(t),k=0,bl=0,ex=t<1.6?.3:0,ey=t<1.6?.1:0,lo=0;
 if(fl>=0){const D=FE-FL,u=fl/D,e=ez(fl/.13)*ez((D-fl)/.2);fold=1-e;w=.93+2*ez(u*1.02)*1;an=46;dx+=6.5*sin(PI*cl(u*1.05));dy-=2.500*sin(PI*u);th-=4*e;ta+=14*e;ts+=34*e;lo=e}
 let fr=w-floor(w);const lift=sin(2*PI*(fr-.3));dy-=(air+lo*.6)*3*lift;
 if(t>2.15&&t<LOOK){ex=.9*sin((t-2.15)*9);R+=3*sin((t-2.15)*7)*ez((t-2.15)/.1)*ez((LOOK-t)/.1)}
 const c=[c0[0]+dx,c0[1]+dy],s={...base,th:th-(air+lo*.5)*2.4*lift,tail:ta+(air+lo)*3*sin(2*PI*(fr-.45)),ts,hc:[hx,hyy+air*1.6*lift],R,F:fold,w:fr,m:1-.5*bump(fr,.52,.96)*max(air,lo),an,ex,ey};
 const p0=Side.body(s,[0,0],CT),p=[-p0[0],-p0[1]],pw=[p[0]+c[0],p[1]+c[1]];s.p=p;let bite=null;
 // 啄和咽：只动头，尾巴反着摆
 for(const q of PC){const x=t-q.t;if(x<0||x>1.68)continue;s.ex=.7;s.ey=.4;let dip=0,to=q.g[0];AT.forEach((a,j)=>{const y=x-a;let d=0;if(y>-.10&&y<=0)d=((y+.10)/.10)**2;else if(y>0&&y<=.05)d=1;else if(y>.05&&y<(j==2?.24:.2))d=1-ez((y-.05)/(j==2?.19:.15));if(d>dip){dip=d;to=q.g[j]}if(abs(y)<.17&&d>=0&&!dip)to=q.g[j]});
  const RR=11,v=rot([64,14],RR),b=toLocal(s,pw,to),h=[b[0]-v[0],b[1]-v[1]];s.hc=[mix(s.hc[0],h[0],dip),mix(s.hc[1],h[1],dip)];s.R=mix(s.R,RR,dip);s.k=.16*ez((dip-.35)/.4);s.tail+=13*dip;s.ts+=5*dip;s.th-=.8*dip;
  if(x>AT[2]+.03){const u=ez((x-1.0)/.16)*ez((1.62-x)/.2),got=1-ez((x-1.2)/.16);s.hc=[s.hc[0]-2.500*u,s.hc[1]-2*u];s.R=mix(s.R,-13,u);s.k=max(s.k*0+.2*got,(.2+.12*sin((x-1.05)*26))*u*got);s.bl=.35*u*(1-got);s.tail-=12*u;s.ts-=7*u;s.ex=.2;if(got>.02)bite={got}}}
 SideCrow.V.ab=mix(160,150,max(air,lo));SideCrow.V.af=mix(220,190,max(air,lo));SideCrow.draw(A.sc,s);
 A.f.setAttribute('transform',`translate(6.5 ${s.gl}) scale(-2 2) translate(${F(-p[0])} ${F(-p[1])})`);
 // 脚
 const kn=Side.body(s,p,Side.KNEE),kf=Side.body(s,p,[Side.KNEE[0]+Side.OFF[0],Side.KNEE[1]+Side.OFF[1]]);
 const leg=(k0,Q,far)=>{let foot,o;const L=far?.03:0;if(t<TC){const out=ez((t-.86-L)/.36),op=ez((t-1.02)/.25),hit=ez((t-1.36)/(TC-1.36)),gr=Eat.dry?0:ez((t-TC+.05)/.05),v=[mix(7,far?-21:-23,out),mix(1.500,far?7:12,out)+7*sin(PI*out)];foot=[mix(k0[0]+v[0],Q[0]-c[0],hit),mix(k0[1]+v[1],Q[1]-c[1],hit)];{const X=foot[0]-k0[0],Y=foot[1]-k0[1],q=Math.hypot(X,Y),m=32.4;if(q>m)foot=[k0[0]+X*m/q,k0[1]+Y*m/q]}const n=Side.ankle(k0,foot),d=(Math.atan2(foot[1]-n[1],foot[0]-n[0])*DEG+360)%360;o={g:gr,op,a:mix((d<90?d+360:d)+mix(8,26,op),222,ez((t-1.3)/.2))}}
  else{const z=fl>=0?sin(PI*cl((fl-(far?.12:.22))/.36)):0;foot=[Q[0]-c[0]+3.2*z,Q[1]-c[1]-2.200*z];o={g:1-z,op:.6*z,a:222+8*z}}return Side.leg({h:k0,q:foot,m:'soft',...o},far)};
 if(t<.84)A.b.innerHTML=A.f.innerHTML='';else{const f=leg(kf,Turn.QF,1),n=leg(kn,Turn.QN,0),hv=l=>t<TC||fl>=0?l[0]:'';A.b.innerHTML=hv(f)+f[3]+f[1]+n[3];A.f.innerHTML=hv(n)+n[1]}
 // 嘴里那一格，往里滑
 let top='';if(bite){const v=rot([mix(38,56,bite.got),13],s.R),q=[s.hc[0]+v[0],s.hc[1]+v[1]],X=pw[0]-.5*(q[0]-6.5)-c[0],Y=pw[1]+.5*(q[1]-s.gl)-c[1];top=`<path transform="translate(${F(X)} ${F(Y)}) rotate(${F(-20*bite.got)}) scale(${F(.55+.45*bite.got)})" d="M-3.200 0L-1.600 -2.800H1.600L3.200 0L1.600 2.800H-1.600Z" fill="#E39A1F" stroke="#7A4A12" stroke-width=".8"/>`}
 if(!A.t){A.t=document.createElementNS('http://www.w3.org/2000/svg','g');A.s.append(A.t)}A.t.innerHTML=top;
 A.s.setAttribute('transform',`translate(${F(c[0])} ${F(c[1])})`);return say(t)}
// 渣子：每啄一下掉几粒
function crumbs(t,H){let o='';PC.forEach((c,i)=>AT.forEach((a,j)=>{const x=t-c.t-a;if(x<0||x>1.1)return;const N=j==2?6:3;for(let n=0;n<N;n++){const h=q=>{const v=sin(i*31.7+j*17.3+n*7.9+q*3.1)*4375.85;return v-floor(v)},px=c.g[j][0]+(h(1)-.5)*5+(h(2)-.35)*46*x,py=c.g[j][1]-h(3)*34*x+430*x*x/1;if(py<H)o+=`<circle cx="${F(px)}" cy="${F(py)}" r="${F(.6+h(4)*.7)}" fill="${['#E39A1F','#D59B3D','#F0B64A'][n%3]}"/>`}}));return o}
return{draw,crumbs,ate,holes,K,END,TC,FL,path,BODY,AN,TAIL,HEAD,phase,dry:0}})();
