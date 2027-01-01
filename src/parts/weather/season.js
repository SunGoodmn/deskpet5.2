// ================== 季节的钟（5.0） ==================
// 平常 2–4 小时 → 抽一季 → 渐变进来 → 住 1–2 小时 → 渐变出去。只管“现在是哪一季、有多浓”，不管画面。
// 哪一季做好了就把它放进 Se.ready；一个都没有时，钟停在平常，跟 4.2 完全一样。
const SEA={spring:['二月载阳','春'],summer:['五月鸣蜩','夏'],autumn:['七月流火','秋'],winter:['九月肃霜','冬']},SEAK=Object.keys(SEA);
const Se=(()=>{const IN={spring:180,summer:180,autumn:180,winter:600},OUT={spring:180,summer:180,autumn:180,winter:300},NEXT={summer:['autumn','sa'],autumn:['winter','aw']};
let k=null,ph='calm',t=0,T1=0,last=null,way='',prev=null,auto=true,num=0;const ready=new Set(SEAK);
const calm=()=>{k=null;ph='calm';t=0;T1=dz('calm',7200,14400);way='';prev=null};calm();
const w=s=>ready.has(s)?Math.max(0,+RULE[s]||0):0;
// 抽签：同一季不连着来，除非其余都是 0
function draw(){const all=SEAK.filter(s=>w(s)>0);let L=all.filter(s=>s!==last);if(!L.length)L=all;let r=Math.random()*L.reduce((a,s)=>a+w(s),0);for(const s of L)if((r-=w(s))<0)return s;return L[0]||null}
function enter(s,by){num++;prev=k;k=last=s;way=by;ph='in';t=0;T1=IN[s];cnt('季节 '+SEA[s][0]);log(`${SEA[s][0]}（${SEA[s][1]}）来了`)}
function leave(){ph='out';t=0;T1=OUT[k]}
function step(d){if(resting||Rite.on||RC)return;t+=d;if(t<T1)return;if(ph=='on'&&Gn.holds()&&t<T1+1500)return;   // 草垛还没烧完，等它烧完再换季

 if(ph=='calm'){if(!auto){t=T1;return}const s=draw();if(s)enter(s,'draw');else t=0}
 else if(ph=='in'){ph='on';t=0;T1=dz('stay',3600,7200)}
 else if(ph=='on'){const n=NEXT[k];if(auto&&n&&w(n[0])>0&&Math.random()*100<RULE[n[1]])enter(n[0],'after');else leave()}
 else{log(`${SEA[k][0]}过去了`);calm()}}
return{ready,step,get k(){return k},get ph(){return ph},get way(){return way},get prev(){return prev},get left(){return Math.max(0,T1-t)},get last(){return last},get n(){return num},get len(){return T1},
 // 现在有多像 s 这一季：0–1，进出时渐变
 m:s=>k!==s?(ph=='in'&&prev===s?1-ease(t/T1):0):ph=='in'?ease(t/T1):ph=='out'?1-ease(t/T1):1,
 is:s=>k===s,
 // 菜单：现在就来 / 马上结束 / 要不要自己来
 call(s){if(!ready.has(s)||k===s&&ph!='out')return false;enter(s,'call');return true},
 end(){if(!k||ph=='out')return false;leave();return true},
 skip(){if(ph=='in'){ph='on';t=0;T1=dz('stay',3600,7200)}},
 set auto(v){if(v&&!auto&&ph=='calm')t=0;auto=!!v},get auto(){return auto},
 reset(){calm();last=null},
 save:()=>({k,ph,t:Math.round(t),T:Math.round(T1),last,way,prev}),
 load(o){num++;calm();last=null;if(!o||typeof o!='object')return;if(SEAK.includes(o.last))last=o.last;const ok=isFinite(o.t)&&o.t>=0&&o.T>0&&o.T<=14400;
  if(o.k==null){if(ok&&o.ph=='calm'){t=o.t;T1=o.T}return}
  if(!ok||!SEAK.includes(o.k)||!ready.has(o.k)||!['in','on','out'].includes(o.ph))return;k=o.k;ph=o.ph;t=o.t;T1=o.T;way=['draw','after','call'].includes(o.way)?o.way:'draw';prev=SEAK.includes(o.prev)?o.prev:null}}})();
// ================== 底边一排数 ==================
// 雪厚、草高、灰、火都是“底边上每一格一个数”。一格 3 个单位（0.6 毫米）。按屏幕分开存，屏幕增减、变宽时跟着走。
const ROW=3;
const mkRow=(o={})=>{const max=o.max??1e3,q=o.q||.1;let by=new Map();
 const nOf=i=>Math.ceil(scr[i].w/ROW),of=i=>{const s=scr[i],n=nOf(i);let a=by.get(s.id);if(!a){a=new Float32Array(n);by.set(s.id,a)}else if(a.length!==n){a=fit(a,n);by.set(s.id,a)}return a};
 // 宽度变了：按比例拉伸，形状不变
 const fit=(a,n)=>{const b=new Float32Array(n),m=a.length;if(!m)return b;for(let i=0;i<n;i++){const u=(i+.5)/n*m-.5,j=Math.max(0,Math.min(m-1,Math.floor(u))),f=cl(u-j);b[i]=a[j]+(a[Math.min(m-1,j+1)]-a[j])*f}return b};
 const at=(a,x)=>Math.max(0,Math.min(a.length-1,Math.floor(x/ROW)));
 return{of,get:(i,x)=>{const a=of(i);return a[at(a,x)]},
  add(i,x,v,r=0){const a=of(i),c=at(a,x),R=Math.max(0,Math.round(r/ROW));let s=0;for(let k=-R;k<=R;k++)s+=1-Math.abs(k)/(R+1);for(let k=-R;k<=R;k++){const j=c+k;if(j>=0&&j<a.length)a[j]=Math.max(0,Math.min(max,a[j]+v*(1-Math.abs(k)/(R+1))/s))}},
  cut(i,x0,x1,v=0){const a=of(i);let got=0;for(let j=at(a,Math.min(x0,x1));j<=at(a,Math.max(x0,x1));j++)if(a[j]>v){got+=a[j]-v;a[j]=v}return got},
  sum:i=>of(i).reduce((s,v)=>s+v,0),mean:i=>{const a=of(i);return a.reduce((s,v)=>s+v,0)/a.length},top:(i,x0,x1)=>{const a=of(i);let m=0;for(let j=at(a,x0);j<=at(a,x1);j++)m=Math.max(m,a[j]);return m},
  clear(){by=new Map()},
  // 存成 [个数,值,个数,值…]，一屏大约几百到一两千个字
  save(){const r={};for(const s of scr){const a=by.get(s.id);if(!a||!a.some(v=>v>q/2))continue;const L=[];for(const v of a){const k=Math.round(v/q);if(L.length&&L[L.length-1]===k)L[L.length-2]++;else L.push(1,k)}r[s.id]=L}return r},
  load(o){by=new Map();if(!o||typeof o!='object')return;scr.forEach((s,i)=>{const L=o[s.id];if(!Array.isArray(L)||L.length%2||L.length>4e4)return;const a=[];for(let k=0;k<L.length;k+=2){const n=L[k],v=L[k+1];if(!(n>0&&n<=4e4&&isFinite(v))||a.length+n>4e4)return;for(let j=0;j<n;j++)a.push(Math.max(0,Math.min(max,v*q)))}if(a.length)by.set(s.id,fit(Float32Array.from(a),nOf(i)))})}}};
