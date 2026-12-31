// ================== 抽卡：每一样数怎么抽 ==================
// s={d:'flat'|'norm'|'t'|'beta'|'fix', a:最小, b:最大, m:中心, w:胖瘦, nu:尾巴(自由度), sk:往哪边拖 -1左…1右, al,be:贝塔两个参数, n:1 只取整数}
// 都先算成一张密度表，砍掉范围外的，再从表里抽：画出来的样子和真抽到的一定一样
const Dist=(()=>{const N=240,C=new Map;const pdf=(s,x)=>{if(s.d=='flat')return 1;if(s.d=='beta'){const u=Math.min(.9975,Math.max(.0025,(x-s.a)/(s.b-s.a||1)));return u**(s.al-1)*(1-u)**(s.be-1)}const k=s.d=='t'?(x<s.m?1-s.sk*.8:1+s.sk*.8):1,z=(x-s.m)/(Math.max(1e-6,s.w)*k);return s.d=='t'?(1+z*z/s.nu)**(-(s.nu+1)/2):Math.exp(-z*z/2)};
function table(s){const key=JSON.stringify(s);let T=C.get(key);if(T)return T;const pad=s.n?.5:0,a=s.a-pad,b=s.b+pad,P=[],h=(b-a)/N;let sum=0;for(let i=0;i<N;i++){const x=a+(i+.5)*h;let p=pdf(s.n&&s.d=='beta'?{...s,a,b}:s,x);if(!isFinite(p))p=0;P.push(p);sum+=p}if(!(sum>0)){P.fill(1);sum=N}let c=0;T={a,b,h,p:P.map(v=>v/sum),c:[]};for(const v of T.p)T.c.push(c+=v);if(C.size>300)C.clear();C.set(key,T);return T}
const draw=(s,r=Math.random)=>{if(s.d=='fix')return s.m;const T=table(s),u=r()*T.c[N-1];let lo=0,hi=N-1;while(lo<hi){const m=lo+hi>>1;T.c[m]<u?lo=m+1:hi=m}const x=T.a+(lo+r())*T.h;return s.n?Math.min(s.b,Math.max(s.a,Math.round(x))):x};
// 分成 k 格，每格占几成（画图用）
const bars=(s,k)=>{if(s.d=='fix')return null;const T=table(s),o=Array(k).fill(0);T.p.forEach((v,i)=>o[Math.min(k-1,Math.floor((i+.5)/N*k))]+=v);return o};
const mean=s=>{if(s.d=='fix')return s.m;const T=table(s);return T.p.reduce((q,v,i)=>q+v*(T.a+(i+.5)*T.h),0)};
// 按份数抽一个：[50,35,15] → 0/1/2
const pick=(w,r=Math.random)=>{let u=r()*w.reduce((a,b)=>a+Math.max(0,b),0);for(let i=0;i<w.length;i++)if((u-=Math.max(0,w[i]))<0)return i;return 0};
return{draw,bars,mean,pick}})();
if(typeof module!='undefined')module.exports=Dist;
