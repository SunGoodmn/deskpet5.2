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
let sc=null;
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
function draw(g,t,ov,J){const{path,BODY,AN,TAIL,HEAD,phase,yaw,hyaw}=J&&J.M||M0,w=(ov?ov.w:phase(t))+(J?J.ph:0),fr=w-floor(w),y0=ov?ov.yaw:yaw(t),hy=ov?min(180,ov.yaw*1.12):hyaw(t),[dx,dy]=path(t).map((v,i)=>v+(J?J.c[i]:0)),air=J?1:ez((t-T.kick)/.2),lift=sin(2*PI*(fr-.3)),c=ov?[0,0]:[c0[0]+dx,c0[1]+dy-air*3.2*lift],tn=sin(PI*cl(y0/180))**2,A=g.a||mk(g);
 const[ta,ts]=TAIL(t).map((v,i)=>v+(J?J.ta[i]:0)),h=HEAD(t).map((v,i)=>v+(J?J.h[i]:0)),s={...base,yw:y0,th:BODY(t)[0]+(J?J.th:0)-air*2.4*lift,tail:ta+air*3*sin(2*PI*(fr-.45)),ts,hc:[h[0],h[1]+air*1.6*lift],R:h[2],F:FOLD(t)[0],w:!ov&&t<T.kick?w+1:fr,m:1-.5*bump(fr,.52,.96)*air,an:AN(t)[0]+(J?J.an:0),k:J?J.k:0,bw:J?J.bw:0,ex:t<T.hang?0:t<T.kick?-.8:.3,ey:.1,ps:-hy,as:tn};
 const p0=Side.body(s,[0,0],CT),p=[-p0[0],-p0[1]];s.p=p;SideCrow.V.ab=mix(160,150,air);SideCrow.V.af=mix(220,190,air);SideCrow.draw(A.sc,s);
 A.f.setAttribute('transform',`translate(6.5 ${s.gl}) scale(-2 2) translate(${F(-p[0])} ${F(-p[1])})`);legs(A,s,p,c,t,t-T.kick,y0,J);
 A.s.setAttribute('transform',`translate(${F(c[0])} ${F(c[1])}) rotate(${F(13*tn)})`);return say(t)}
return{T,draw,mk,tr,c0,CT,path,BODY,AN,TAIL,HEAD,QN:null,QF:null}})();
