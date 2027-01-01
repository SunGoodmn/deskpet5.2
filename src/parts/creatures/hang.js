// 侧面挂巢。世界坐标：巢顶正中是 (0,0)，50=1 厘米；鸦在右边，脸朝左
const Side=(()=>{const F=v=>(+v).toFixed(2),mix=(a,b,u)=>a+(b-a)*u,PI=Math.PI,SEG=14;
const base={sx:-1,th:-50,tail:-20,hc:[30,-112],R:0,F:1,w:0,m:1,an:38,hu:0,hp:.55,G:0,ts:12,tt:2,bl:0,ex:0,ey:0,gl:12};
const st=(d,w,c)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`,P=p=>F(p[0])+' '+F(p[1]);
const pol=(q,a,l)=>[q[0]+Math.cos(a*PI/180)*l,q[1]+Math.sin(a*PI/180)*l];
// 一根脚趾：两节，中间拱起来，末端一只往掌心弯的爪。a 朝向，cv 往哪边弯（1 顺时针）
function toe(q,a,l,cv,arch,K,claw=3.6){const m=pol(q,a-cv*arch,l*.52),e=pol(m,a+cv*arch*.9,l*.5),d=`M${P(q)}Q${P(pol(m,a-cv*arch,.8))} ${P(e)}`,c1=pol(e,a+cv*(arch+18),claw*.6),c2=pol(c1,a+cv*(arch+72),claw*.62),c=`M${P(e)}Q${P(c1)} ${P(c2)}`;
 return st(d,2.9,K[0])+st(c,1.9,'#0F1013')+st(d,1.8,K[1])+st(c,.95,'#565B68')+`<circle cx="${F(m[0])}" cy="${F(m[1])}" r=".95" fill="${K[1]}"/>`}
// 骨头：髋、膝长在身体上（跟着身子转），膝到踝 TB1，踝到脚掌根 TB2，踝朝下朝后弯
const HIP=[-32,-52],KNEE=[4,-35],TB1=19.5,TB2=13.5,OFF=[4,-1.5];
const body=(s,p,pt)=>{const a=s.th*PI/180,x=pt[0]-20,y=pt[1]+84,X=20+x*Math.cos(a)-y*Math.sin(a),Y=-84+x*Math.sin(a)+y*Math.cos(a);return[p[0]+.5*s.sx*(X-6.5),p[1]+.5*(Y-s.gl)]};
function ankle(h,q){const dx=q[0]-h[0],dy=q[1]-h[1],L=Math.hypot(dx,dy)||1,d=Math.max(TB1-TB2+.5,Math.min(TB1+TB2-.3,L)),a=(d*d+TB1*TB1-TB2*TB2)/(2*d),z=Math.sqrt(Math.max(0,TB1*TB1-a*a)),u=[dx/L,dy/L],n=[-u[1]*-1,u[0]*-1];return[h[0]+u[0]*a+n[0]*z,h[1]+u[1]*a+n[1]*z]}
// o: h 小腿从羽毛里出来的地方，q 脚掌根，a 脚的朝向（180=朝左），m 'grip' 扣住巢边 / 'open' 张开 / 'soft' 半松
// 返回 [巢后面的, 巢前面的]
function leg(o,far){const K=far?['#46392F','#7D6D5F']:['#5E4E40','#A88F7B'],{h,q,m='grip',a=m=='grip'?222:240}=o,k=ankle(h,q),op=m=='open';let hind='',fr='';
 if(m=='grip')hind=toe(q,a-48,4.6,1,8,K,2);// 后趾绕到巢背后，和前趾对着扣，正面看不见
 else hind=toe(q,a-(op?128:105),op?6.4:5,1,op?6:18,K,3.4);
 const gx=o.g,ml=(A,B,u)=>A.map((p,i)=>p.map((v,j)=>mix(v,B[i][j],u)));const T=gx!=null?ml(ml([[24,7],[2,8],[-20,7]],[[38,8.2],[2,9.6],[-32,8.4]],o.op),[[30,7.2],[2,8.6],[-25,7.4]],gx):m=='grip'?[[30,7.2],[2,8.6],[-25,7.4]]:op?[[40,8.4],[2,10],[-34,8.6]]:[[24,7],[2,8],[-20,7]],ar=gx!=null?mix(mix(24,6,o.op),13,gx):m=='grip'?13:op?4:26;if(gx!=null)hind=toe(q,mix(a-122,a-48,gx),mix(6,4.6,gx),1,mix(10,8,gx),K,mix(3.3,2,gx));
 for(const[da,l]of T)fr+=toe(q,a+da,l,-1,ar,K);
 const bone=`M${P(k)}L${P(q)}`,ag0=Math.atan2(k[1]-h[1],k[0]-h[0]),sh=`M${P([h[0]+Math.cos(ag0)*6,h[1]+Math.sin(ag0)*6])}L${P(k)}`;fr+=st(sh,3.9,K[0])+st(bone,3.6,K[0])+st(sh,2.7,K[1])+st(bone,2.4,K[1])+`<circle cx="${F(k[0])}" cy="${F(k[1])}" r="1.75" fill="${K[1]}"/><circle cx="${F(q[0])}" cy="${F(q[1])}" r="1.7" fill="${K[1]}"/>`;
 // 裤腿：小腿上半截裹在羽毛里
 const D=far?'#262C3E':'#2F364B',R=far?'#4C5675':'#66729A',ag=Math.atan2(k[1]-h[1],k[0]-h[0]),c=Math.cos(ag),s=Math.sin(ag),w=(x,y)=>P([h[0]+c*(x+3.4)-s*y,h[1]+s*(x+3.4)+c*y]);
 // 羽毛的外沿画在身子后面，里面那半用同色填，跟肚子连成一片
 const tip=`L${w(5.2,2.5)}L${w(4.4,1.1)}L${w(7.4,.1)}L${w(4.6,-1)}L${w(5,-2.6)}`,sh1=`M${w(-1,0)}Q${w(-.5,3.9)} ${w(1.6,4.2)}Q${w(3.8,3.8)} ${w(5.2,2.5)}${tip}Q${w(3.4,-4)} ${w(1.4,-4.2)}Q${w(-.5,-3.8)} ${w(-1,0)}Z`;
 const pre=`<path d="${sh1}" fill="${D}" stroke="${R}" stroke-width="1.5" stroke-linejoin="round"/>`;
 fr+=`<path d="M${w(-1.6,0)}Q${w(-1,3.7)} ${w(1.6,3.9)}Q${w(3.6,3.6)} ${w(5.2,2.5)}${tip}Q${w(3.4,-3.3)} ${w(1.4,-3.9)}Q${w(-1,-3.6)} ${w(-1.6,0)}Z" fill="${D}"/><path d="M${w(2.6,4)}Q${w(4,3.4)} ${w(5.2,2.5)}${tip}Q${w(4,-3.500)} ${w(2.6,-4.1)}" fill="none" stroke="${R}" stroke-width=".75" stroke-linejoin="round" stroke-linecap="round"/>`;
 return[hind,fr,m,pre]}
return{leg,base,body,ankle,KNEE,OFF}})();
// 倒飞、转身：全部是时间 t 的函数，所以可以拖着看
const Turn=(()=>{const {PI,sin,cos,min,max,abs,floor}=Math,cl=v=>max(0,min(1,v)),ez=u=>{u=cl(u);return u*u*(3-2*u)},mix=(a,b,u)=>a+(b-a)*u,F=v=>(+v).toFixed(2);
const T={hang:.9,crouch:1.27,kick:1.40,back:2.02,turn:2.68,end:3.8};
// 关键帧 [t,值...]，中间平滑接
const tr=K=>t=>{let i=0;while(i<K.length-2&&t>K[i+1][0])i++;const a=K[max(0,i-1)],b=K[i],c=K[i+1],d=K[min(K.length-1,i+2)],h=c[0]-b[0],u=cl((t-b[0])/h),u2=u*u,u3=u2*u;return b.slice(1).map((v,j)=>{const q=j+1,m=(x,y,z)=>{const d0=(y[q]-x[q])/((y[0]-x[0])||1),d1=(z[q]-y[q])/((z[0]-y[0])||1);return d0*d1<=0?0:(abs(d0)<abs(d1)?d0*.6+d1*.4:d1*.6+d0*.4)},m1=i?m(a,b,c)*h:0,m2=i<K.length-2?m(b,c,d)*h:0;return(2*u3-3*u2+1)*v+(u3-2*u2+u)*m1+(-2*u3+3*u2)*c[q]+(u3-u2)*m2})};
const CT=[0,-55];// 身体中心（本体坐标）
const base=Side.base,P0={th:-58,sx:-1,gl:12},c0=Side.body({...base,th:-58},[76,82],CT);
const path=tr([[0,0,0],[T.hang,0,0],[T.crouch,-3,2],[T.kick,7,1],[1.62,34,4],[T.back,72,14],[2.3,97,22],[T.turn,128,22],[2.9,192,12],[3.4,320,0],[T.end,540,-20]]);
const BODY=tr([[0,-58],[T.hang,-58],[T.crouch,-63],[T.kick,-66],[1.7,-72],[T.back,-68],[2.3,-62],[T.turn,-46],[2.85,-20],[3.2,-7],[T.end,-5]]);
const AN=tr([[0,36],[T.crouch,36],[T.kick,40],[1.52,74],[T.back,74],[2.3,60],[T.turn,46],[2.9,28],[3.3,16],[T.end,14]]);
const TAIL=tr([[0,-14,16],[T.hang,-14,16],[T.crouch,-34,9],[T.kick,4,46],[1.7,16,70],[T.back,10,64],[2.3,12,72],[T.turn,4,48],[3.0,2,20],[T.end,0,16]]);
const HEAD=tr([[0,33,-103,-4],[T.hang,33,-103,-4],[T.crouch,30,-103,-9],[T.kick,31,-110,-4],[1.6,28,-114,9],[T.back,29,-113,6],[T.turn,38,-110,-2],[3.0,47,-104,-3],[T.end,50,-98,0]]);
const FOLD=tr([[0,1],[T.hang,1],[T.crouch,.40],[T.kick,0],[T.end,0]]);
const yaw=t=>180*ez((t-1.96)/.74);// 0 朝左，90 背对我们，180 朝右
const hyaw=t=>180*ez((t-1.84)/.56);// 头先转
// 翅膀节拍：0 举到最高，.5 拍到底
const phase=t=>{if(t<T.kick)return mix(.93,1,ez((t-T.crouch)/(T.kick-T.crouch)))-1;const a=3.5,b=2.5,s=2.5,e=3.3,x=t-T.kick,S=s-T.kick,E=e-T.kick;if(x<S)return a*x;if(x<E){const u=x-S;return a*S+a*u+(b-a)*u*u/2/(E-S)}return a*S+(a+b)/2*(E-S)+b*(x-E)};
const bump=(w,a,b)=>w<a||w>b?0:sin(PI*(w-a)/(b-a))**2;
const say=t=>t<T.hang?'挂着':t<T.crouch?'蹲紧':t<T.kick?'蹬开':t<1.98?'倒飞：身子立着，翅膀前后扫':t<T.turn+.02?'转身：头先到，身子跟上':'放平，往前飞';
// 腿跟着身体转：先在正侧面里算好，再按转角压到画面上
function legs(A,s,p,c,t,rel,y0,J){const C=cos(y0*PI/180),Sn=sin(y0*PI/180),kn=Side.body(s,p,Side.KNEE),kf=Side.body(s,p,[Side.KNEE[0]+Side.OFF[0],Side.KNEE[1]+Side.OFF[1]]);
 const one=(k,q0,far)=>{let foot,o;if(rel<=0){foot=[q0[0]-c[0],q0[1]-c[1]];o={g:1,op:0,a:222}}else{const L=far?.035:0,u=ez((rel-L)/.2),v=ez((rel-.38-L)/.45),z=ez((t-(J&&J.tk||2.62)-L*2)/.5),k1=cl(rel/.09),e0=[q0[0]-(c0[0]+path(T.kick)[0]),q0[1]-(c0[1]+path(T.kick)[1])],st0={...base,th:BODY(T.kick)[0]},pp=Side.body(st0,[0,0],CT),kk=Side.body(st0,[-pp[0],-pp[1]],far?[Side.KNEE[0]+Side.OFF[0],Side.KNEE[1]+Side.OFF[1]]:Side.KNEE),v0=[e0[0]-kk[0],e0[1]-kk[1]],vx=mix(mix(mix(v0[0],far?-20:-22,u),far?-9:-12,v),7,z),vy=mix(mix(mix(v0[1],far?9:14,u),far?22:24,v),1.5,z);foot=[k[0]+vx,k[1]+vy];const an=Side.ankle(k,foot),d=Math.atan2(foot[1]-an[1],foot[0]-an[0])*180/PI,a=((d+360)%360)+mix(24,8,v);o={g:J?J.g(rel-L):1-k1,op:mix(.95,.1,v),a:mix(222,a<90?a+360:a,ez(rel/.16))}}
  const l=Side.leg({h:k,q:foot,m:'soft',...o},y0>90?!far:far),z=far?-1:1,f=C<0?-1:1,qx=f*max(.34,abs(C)),w=x=>`<g transform="translate(${F(-7*z*Sn)} 0) scale(${F(qx)} 1)">${x}</g>`;return{hind:rel>0?w(l[0]):'',pre:w(l[3]),fr:w(l[1])}};
 if(t>(J&&J.tk||2.62)+.5){A.b.innerHTML=A.f.innerHTML='';return}
 const f=one(kf,Turn.QF,1),n1=one(kn,Turn.QN,0),bk=y0>38;// 背对我们时两条腿都在身子后面
 const N=y0>90?[n1,f]:[f,n1];
 A.b.innerHTML=N[0].hind+N[0].pre+N[0].fr+N[1].pre+(bk?N[1].hind+N[1].fr:'');A.f.innerHTML=bk?'':N[1].hind+N[1].fr}
function mk(g){g.innerHTML='<g class="s"><g class="b"></g><g class="m"></g><g class="f"></g></g>';const A=g.a={s:g.querySelector('.s'),b:g.querySelector('.b'),m:g.querySelector('.m'),f:g.querySelector('.f')};A.sc=SideCrow.make(A.m);A.sc.el.querySelectorAll('.far,.near').forEach(e=>e.remove());A.f.remove();A.sc.el.insertBefore(A.f,A.sc.el.querySelector('.lw'));return A}
// ov：只画某个角度的静态图时用 {yaw,w}
const M0={path,BODY,AN,TAIL,HEAD,phase,yaw,hyaw};
function pose(t,J){const ov=null;const{path,BODY,AN,TAIL,HEAD,phase,yaw,hyaw}=J&&J.M||M0,w=(ov?ov.w:phase(t))+(J?J.ph:0),fr=w-floor(w),y0=ov?ov.yaw:yaw(t),hy=ov?min(180,ov.yaw*1.12):hyaw(t),[dx,dy]=path(t).map((v,i)=>v+(J?J.c[i]:0)),air=J?1:ez((t-T.kick)/.2),lift=sin(2*PI*(fr-.3)),c=ov?[0,0]:[c0[0]+dx,c0[1]+dy-air*3.2*lift],tn=sin(PI*cl(y0/180))**2;
 const[ta,ts]=TAIL(t).map((v,i)=>v+(J?J.ta[i]:0)),h=HEAD(t).map((v,i)=>v+(J?J.h[i]:0)),s={...base,yw:y0,th:BODY(t)[0]+(J?J.th:0)-air*2.4*lift,tail:ta+air*3*sin(2*PI*(fr-.45)),ts,hc:[h[0],h[1]+air*1.6*lift],R:h[2],F:FOLD(t)[0],w:!ov&&t<T.kick?w+1:fr,m:1-.5*bump(fr,.52,.96)*air,an:AN(t)[0]+(J?J.an:0),k:J?J.k:0,bw:J?J.bw:0,ex:t<T.hang?0:t<T.kick?-.8:.3,ey:.1,ps:-hy,as:tn};
 Hang.fix(s);const p0=Side.body(s,[0,0],CT),p=[-p0[0],-p0[1]];s.p=p;const ab=mix(160,150,air),af=mix(220,190,air);return{s,c,y0,ab,af,say:say(t),rd(g){const A=g.a||mk(g);if(A.t)A.t.innerHTML='';SideCrow.V.ab=ab;SideCrow.V.af=af;SideCrow.draw(A.sc,s);
 A.f.setAttribute('transform',`translate(6.5 ${s.gl}) scale(-2 2) translate(${F(-p[0])} ${F(-p[1])})`);legs(A,s,p,c,t,t-T.kick,y0,J);
 A.s.setAttribute('transform',`translate(${F(c[0])} ${F(c[1])}) rotate(${F(13*tn)})`)}}}
return{T,pose,mk,phase,tr,c0,CT,path,BODY,AN,TAIL,HEAD,QN:null,QF:null}})();

// 新鲜的巢，整段。t 的纯函数：飞来、抓住、吃、扑一下，之后接 Turn 的起飞和转身
const Eat=(()=>{const {PI,sin,cos,min,max,abs,floor}=Math,cl=v=>max(0,min(1,v)),ez=u=>{u=cl(u);return u*u*(3-2*u)},mix=(a,b,u)=>a+(b-a)*u,F=v=>(+v).toFixed(2),{tr,c0,CT}=Turn,base=Side.base,DEG=180/PI;
const TC=1.55,LOOK=2.75,OFF=.72;// TC 爪子碰到巢
// 每一块：两下啄松，第三下扯下来
const G=[{g:[[30,37],[28.5,39],[31,38]],r:3.9},{g:[[27,32],[29,33],[26,33.5]],r:3.7},{g:[[33.5,32],[32,30],[34,31]],r:3.9},{g:[[30.5,44],[29,45.5],[32,43.5]],r:3.8}],AT=[.28,.58,.94];
// 这一趟吃几块、第几块之后扑一次翅膀（-1 就不扑），决定后面每件事的时间
let PC=[],FL=99,FE=99,K=0;const plan=(n,f)=>{let t=LOOK;PC=[];FL=FE=99;for(let i=0;i<n;i++){PC.push({t,...G[i]});t+=1.7;if(i==f){FL=t-.03;FE=FL+.83;t+=.9}}K=t+.03};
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
const say=t=>t<1?'从旁边飞过来':t<TC?'身子立起来刹住，两只爪往前伸':t<2.2?'抓住巢边，腿弯下去接住':t<LOOK?'挂稳，左右看看':t>=FL&&t<FE?'扑两下翅膀，重新抓稳':(()=>{const c=[...PC].reverse().find(c=>t>=c.t);const x=t-c.t;return x<AT[2]?'啄松一点':x<1.12?'扯下一块':x<1.6?'仰一点头，咽下去':'歇一下'})();
function pose(t){if(t>=K)return Turn.pose(t-K+OFF);const fl=t>=FL&&t<FE?t-FL:-1,air=t<TC?1:1-ez((t-TC)/.15);
 let w=t<1.6?phase(t)+Hang.ph(t):.93,fold=FOLD(t)[0],[dx,dy]=path(t),th=BODY(t)[0],[ta,ts]=TAIL(t),an=AN(t)[0],[hx,hyy,R]=HEAD(t),k=0,bl=0,ex=t<1.6?.3:0,ey=t<1.6?.1:0,lo=0;
 if(fl>=0){const D=FE-FL,u=fl/D,e=ez(fl/.13)*ez((D-fl)/.2);fold=1-e;w=.93+2*ez(u*1.02)*1;an=46;dx+=6.5*sin(PI*cl(u*1.05));dy-=2.500*sin(PI*u);th-=4*e;ta+=14*e;ts+=34*e;lo=e}
 let fr=w-floor(w);const lift=sin(2*PI*(fr-.3));dy-=(air+lo*.6)*3*lift;
 if(t>2.15&&t<LOOK){ex=.9*sin((t-2.15)*9);R+=3*sin((t-2.15)*7)*ez((t-2.15)/.1)*ez((LOOK-t)/.1)}
 const c=[c0[0]+dx,c0[1]+dy],s={...base,th:th-(air+lo*.5)*2.4*lift,tail:ta+(air+lo)*3*sin(2*PI*(fr-.45)),ts,hc:[hx,hyy+air*1.6*lift],R,F:fold,w:fr,m:1-.5*bump(fr,.52,.96)*max(air,lo),an,ex,ey};
 Hang.fix(s);const p0=Side.body(s,[0,0],CT),p=[-p0[0],-p0[1]],pw=[p[0]+c[0],p[1]+c[1]];s.p=p;let bite=null;
 // 啄和咽：只动头，尾巴反着摆
 for(const q of PC){const x=t-q.t;if(x<0||x>1.68)continue;s.ex=.7;s.ey=.4;let dip=0,to=q.g[0];AT.forEach((a,j)=>{const y=x-a;let d=0;if(y>-.10&&y<=0)d=((y+.10)/.10)**2;else if(y>0&&y<=.05)d=1;else if(y>.05&&y<(j==2?.24:.2))d=1-ez((y-.05)/(j==2?.19:.15));if(d>dip){dip=d;to=q.g[j]}if(abs(y)<.17&&d>=0&&!dip)to=q.g[j]});
  const RR=11,v=rot([64,14],RR),b=toLocal(s,pw,to),h=[b[0]-v[0],b[1]-v[1]];s.hc=[mix(s.hc[0],h[0],dip),mix(s.hc[1],h[1],dip)];s.R=mix(s.R,RR,dip);s.k=.16*ez((dip-.35)/.4);s.tail+=13*dip;s.ts+=5*dip;s.th-=.8*dip;
  if(x>AT[2]+.03){const u=ez((x-1.0)/.16)*ez((1.62-x)/.2),got=1-ez((x-1.2)/.16);s.hc=[s.hc[0]-2.500*u,s.hc[1]-2*u];s.R=mix(s.R,-13,u);s.k=max(s.k*0+.2*got,(.2+.12*sin((x-1.05)*26))*u*got);s.bl=.35*u*(1-got);s.tail-=12*u;s.ts-=7*u;s.ex=.2;if(got>.02)bite={got}}}
 const ab=mix(160,150,max(air,lo)),af=mix(220,190,max(air,lo));return{s,c,y0:0,ab,af,say:say(t),rd(g){const A=g.a||Turn.mk(g);SideCrow.V.ab=ab;SideCrow.V.af=af;SideCrow.draw(A.sc,s);
 A.f.setAttribute('transform',`translate(6.5 ${s.gl}) scale(-2 2) translate(${F(-p[0])} ${F(-p[1])})`);
 // 脚
 const kn=Side.body(s,p,Side.KNEE),kf=Side.body(s,p,[Side.KNEE[0]+Side.OFF[0],Side.KNEE[1]+Side.OFF[1]]);
 const leg=(k0,Q,far)=>{let foot,o;const L=far?.03:0;if(t<TC){const out=ez((t-.86-L)/.36),op=ez((t-1.02)/.25),hit=ez((t-1.36)/(TC-1.36)),gr=ez((t-TC+.05)/.05),v=[mix(7,far?-21:-23,out),mix(1.500,far?7:12,out)+7*sin(PI*out)];foot=[mix(k0[0]+v[0],Q[0]-c[0],hit),mix(k0[1]+v[1],Q[1]-c[1],hit)];{const X=foot[0]-k0[0],Y=foot[1]-k0[1],q=Math.hypot(X,Y),m=32.4;if(q>m)foot=[k0[0]+X*m/q,k0[1]+Y*m/q]}const n=Side.ankle(k0,foot),d=(Math.atan2(foot[1]-n[1],foot[0]-n[0])*DEG+360)%360;o={g:gr,op,a:mix((d<90?d+360:d)+mix(8,26,op),222,ez((t-1.3)/.2))}}
  else{const z=fl>=0?sin(PI*cl((fl-(far?.12:.22))/.36)):0;foot=[Q[0]-c[0]+3.2*z,Q[1]-c[1]-2.200*z];o={g:1-z,op:.6*z,a:222+8*z}}return Side.leg({h:k0,q:foot,m:'soft',...o},far)};
 if(t<.84)A.b.innerHTML=A.f.innerHTML='';else{const f=leg(kf,Turn.QF,1),n=leg(kn,Turn.QN,0),hv=l=>t<TC||fl>=0?l[0]:'';A.b.innerHTML=hv(f)+f[3]+f[1]+n[3];A.f.innerHTML=hv(n)+n[1]}
 // 嘴里那一格，往里滑
 let top='';if(bite){const v=rot([mix(38,56,bite.got),13],s.R),q=[s.hc[0]+v[0],s.hc[1]+v[1]],X=pw[0]-.5*(q[0]-6.5)-c[0],Y=pw[1]+.5*(q[1]-s.gl)-c[1];top=`<path transform="translate(${F(X)} ${F(Y)}) rotate(${F(-20*bite.got)}) scale(${F(.55+.45*bite.got)})" d="M-3.200 0L-1.600 -2.800H1.600L3.200 0L1.600 2.800H-1.600Z" fill="#E39A1F" stroke="#7A4A12" stroke-width=".8"/>`}
 if(!A.t){A.t=document.createElementNS('http://www.w3.org/2000/svg','g');A.s.append(A.t)}A.t.innerHTML=top;
 A.s.setAttribute('transform',`translate(${F(c[0])} ${F(c[1])})`)}}}
return{pose,plan,path,BODY,AN,TAIL,HEAD,phase,AT,TC,OFF,get PC(){return PC},get K(){return K}}})();
// 风干的巢：一碰就碎，不落地，倒飞转身飞走。乌鸦是 t 的函数；碎块先整段算好存下来，拖到哪里都对
const Dry=(()=>{const {PI,sin,cos,min,max,abs,floor,hypot}=Math,cl=v=>max(0,min(1,v)),ez=u=>{u=cl(u);return u*u*(3-2*u)},mix=(a,b,u)=>a+(b-a)*u,F=v=>(+v).toFixed(2),n1=v=>(+v).toFixed(1);
const TC=Eat.TC,KT=Turn.T.kick,END=TC+3.6-KT+1.1;
// 接缝：碰到那一刻的姿势差多少，慢慢补回来
// 往前飞：不刹了，身子放平，从塌下来的碎块前面冲过去
const FW=(()=>{const{tr}=Turn,k=KT,ph=x=>{const a=4,b=2.7,s=.55,e=1.2;return x<s?a*x:x<e?a*s+a*(x-s)+(b-a)*(x-s)**2/2/(e-s):a*s+(a+b)/2*(e-s)+b*(x-e)};return{path:tr([[k,7,1],[k+.13,-3,8],[k+.36,-25,21],[k+.7,-84,25],[k+1.1,-180,10],[k+1.6,-335,-10],[k+2.3,-590,-34]]),BODY:tr([[k,-61],[k+.13,-55],[k+.42,-31],[k+.85,-13],[k+1.3,-6],[k+3,-6]]),AN:tr([[k,40],[k+.15,46],[k+.5,35],[k+1.0,19],[k+3,14]]),TAIL:tr([[k,-16,60],[k+.16,8,68],[k+.5,8,38],[k+1.0,1,19],[k+3,0,16]]),HEAD:tr([[k,35,-104,4],[k+.16,33,-108,-9],[k+.6,45,-104,-3],[k+1.1,50,-98,0],[k+3,50,-98,0]]),phase:t=>ph(t-k),yaw:()=>0,hyaw:()=>0}})();
let mode={dir:'back',co:0};
const d0=(a,b)=>a(TC).map((v,i)=>v-b(KT)[i]),JB={c:d0(Eat.path,Turn.path),th:d0(Eat.BODY,Turn.BODY)[0],an:d0(Eat.AN,Turn.AN)[0],ta:d0(Eat.TAIL,Turn.TAIL),h:d0(Eat.HEAD,Turn.HEAD),ph:Eat.phase(TC)-1},J1={...JB,c:d0(Eat.path,FW.path),th:d0(Eat.BODY,FW.BODY)[0],an:d0(Eat.AN,FW.AN)[0],ta:d0(Eat.TAIL,FW.TAIL),h:d0(Eat.HEAD,FW.HEAD)};
const say=t=>t<1?'从旁边飞过来':t<TC-.02?'身子立起来，两只爪往前伸':t<TC+.32?'爪尖一碰，碎了':mode.dir=='fwd'?(t<TC+.75?'没落稳，顺着往前冲':'放平身子，往前飞走'):t<TC+.72?'没落稳，倒着扑翅膀退开':t<TC+1.3?'转身':'加速飞走，碎块落了一地';
function pose(t){if(t<TC)return{...Eat.pose(t),say:say(t)};const fw=mode.dir=='fwd',J0=fw?J1:JB,x=t-TC,q=1-ez(x/.26),dip=sin(PI*cl(x/.62))**1.2;
 const J={c:[J0.c[0]*q-(fw?0:8*sin(PI*cl(x/.3))),J0.c[1]*q+(fw?0:9*dip)],th:J0.th*q-5*sin(PI*cl(x/.4)),an:J0.an*q,ta:[J0.ta[0]*q,J0.ta[1]*q+14*dip],h:[J0.h[0]*q-3*dip,J0.h[1]*q-3*dip,J0.h[2]*q-9*dip],ph:J0.ph*(1-ez(x/.7)),k:.42*ez(x/.07)*ez((.55-x)/.25),bw:-3*dip,g:r=>.75*sin(PI*cl((r+.01)/.16)),...(fw?{M:FW,tk:KT+.5}:{})};
 return{...Turn.pose(KT+x,J),say:say(t)}}
return{pose,TC,tr:KT,set dir(v){mode.dir=v}}})();
// ================== 乌鸦挂在蜂巢上：吃新鲜的、碰碎干的、倒飞转身 ==================
// 隐藏页用 Hang.pose 知道它在哪；画面页拿同一份描述 d，用 Hang.draw 画。坐标都是“鸦在右边、脸朝左”，左边整个翻过来
// d：k 'eat'/'dry'/'esc'，t 时间，t0 从哪一刻接进来，ph 翅膀节拍差，n 吃几块，f 哪块后扑翅膀，v 'back'/'fwd'，qn qf 两只脚，x y m 位置和翻不翻，j 被吓到时和当时姿势的差，cw 张嘴叫
const Hang=(()=>{let D={};const ez=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)};
const fix=s=>{const j=D.j;if(j){const k=1-ez((D.t-D.t0)/.24);if(k>0){for(const q of['th','tail','ts','R','an','k','F'])s[q]+=(j[q]||0)*k;s.hc=[s.hc[0]+j.hc[0]*k,s.hc[1]+j.hc[1]*k]}}if(D.cw)s.k=Math.max(s.k||0,D.cw)};
const ph=t=>D.ph?D.ph*(1-ez((t-D.t0)/.8)):0;
const pose=d=>{D=d;Turn.QN=d.qn;Turn.QF=d.qf;Eat.plan(d.n||0,d.f??-1);if(d.k=='dry'){Dry.dir=d.v;return Dry.pose(d.t)}return d.k=='esc'?Turn.pose(d.t):Eat.pose(d.t)};
const draw=(g,d)=>{const p=pose(d);if(!g.w){g.innerHTML='<g></g>';g.w=g.firstChild}g.setAttribute('transform',`translate(${d.x.toFixed(2)} ${d.y.toFixed(2)}) scale(${d.m} 1)`);p.rd(g.w)};
return{fix,ph,pose,draw}})();
