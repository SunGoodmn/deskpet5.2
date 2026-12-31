const DEF={f:100,len:72,wd:27,flat:4,inn:62,stk:72,hd:17,n:80,pr:21,brt:60,wob:35,zoom:2.6},Q={...DEF},K={ball:7,big:40,th:95,sw:60,up:1,cup:.4,lift:26,wid:100,pur:100,dark:55,vein:70},dg=v=>v+'°',pc=v=>v+'%',cm=v=>(v/50).toFixed(2)+' 厘米';
const SD=[['f','开到哪儿了',0,100,1,pc],['len','花瓣多长',45,105,1,cm],['wd','花瓣多宽',16,40,1,v=>cm(v*2)],['flat','最外一圈抬多高',-20,40,1,dg],['inn','最里一圈竖多高',30,85,1,dg],['wob','花瓣边起伏多少',0,100,5,pc],['stk','花球伸多高',16,110,1,cm],['hd','花球多大',8,26,.5,v=>cm(v*2)],['n','挂多少颗种子',20,130,5,v=>v+' 颗'],['pr','种子多大',12,36,1,v=>cm(v/5)],['brt','里面多亮',0,100,2,pc],['zoom','画面放大',1.2,3.8,.1,v=>v.toFixed(1)+' 倍']];
try{const o=JSON.parse(localStorage.getItem('bloom2')||'{}');for(const k in DEF)if(typeof o[k]===typeof DEF[k])Q[k]=o[k]}catch{}
const save=()=>{try{localStorage.setItem('bloom2',JSON.stringify(Q))}catch{}};
/*FE*/
/*STUMP*/
/*PETAL*/
const MK={};let SK=0,pT=null;const sm=(a,b,v)=>ease((v-a)/(b-a)),mx3=(a,b,u)=>a.map((v,i)=>mix(v,b[i],u)),TAU=2*PI,near0=a=>((a+PI)%TAU+TAU)%TAU-PI;
function cols(f){const d=K.dark/100,a=(x,y)=>mx3(x,y,d),b=Q.brt/100,u=sm(.02,.3,f);return{dk:a([40,20,54],[14,6,20]),lt:a([112,72,134],[64,36,80]),in0:mx3([44,20,55],mx3([70,26,96],[112,48,156],b),u),in1:mx3([96,56,110],mx3([150,78,188],[222,146,250],b),u),pale:[104,74,120],glow:[246,206,250],shd:[6,2,10],edge:a([134,100,152],[104,72,122]),ei:mx3([134,100,152],[236,196,248],u),vc:[200,170,218],vi:mx3([200,170,218],[240,206,252],u),vein:.15+.8*K.vein/100}}
// 四圈花瓣。合着的时候就是菜球那几层；每片记着自己从哪儿来、开了以后站到哪儿去
const RING=[6,8,7,6],RT=[[.02,.62],[.16,.76],[.3,.9],[.42,1]];
const PET=(()=>{const P=[],add=(rank,R,ext,W,phi,seed,ring)=>P.push({rank,R,ext,W,phi,seed,ring});
 for(const k of[0,1])add(4+k,1.012,.72,1.3,.9+k*PI,k*3,0);
 [[3,.90,1,1.35,.9],[4,.93,.97,1.2,2.1],[4,.96,.9,1.2,.35],[4,.985,.82,1.15,1.35]].forEach(([n0,f,e,W,p0],l)=>{for(let i=0;i<n0;i++)add(l,f,e,W,p0+i/n0*TAU,i*2.3+l*1.7,[2,1,1,0][l])});
 for(let i=0;i<4;i++)add(-1-i*.01,.86,1,1.1,.4+i*PI/2,i*1.9+.7,2);for(let i=0;i<6;i++)add(-2-i*.01,.8,1,1,i*TAU/6,i*2.7+.2,3);
 RING.forEach((n0,r)=>{const g=P.filter(p=>p.ring==r).sort((a,b)=>near0(a.phi)-near0(b.phi));let best=1e9,bo=0;for(let o=0;o<60;o++){let e=0;g.forEach((p,i)=>e+=near0(o/60*TAU/n0+i*TAU/n0-PI-p.phi)**2);if(e<best){best=e;bo=o/60*TAU/n0}}g.forEach((p,i)=>{p.to=p.phi+near0(bo+i*TAU/n0-PI-p.phi)+(((i*7+r*3)%5)-2)*.025})});return P})();
function petals(f){const C=cols(f),rb=K.big,un=1-sm(0,.8,f),TH=K.th/DEG*un,SW=K.sw/DEG*un,zr=6;
 return PET.map(p=>{const r=p.ring,op=sm(...RT[r],f),t=r/3,sd=((p.seed*37)%1+1)%1,ln0=PI*rb*p.R*p.ext,ln1=Q.len*[1,.98,.86,.66][r]*(1+.05*sin(p.seed*5)),el=mix(Q.flat,Q.inn,Math.pow(t,.85))/DEG+.05*sin(p.seed*9),z1=zr+r*1.5;
  return{...C,rank:mix(p.rank,10-r*3+(p.rank%1),op>.02?1:0),Rb:rb*p.R,ext:p.ext,len:mix(ln0,ln1,op),W:mix(p.W*rb,Q.wd*[1,.95,.82,.62][r],sm(.05,.75,op)),phi:mix(p.phi+TH,p.to,op),tw:.55+SW,full:p.rank>=4&&op<.02,op,a0:el-.12,a1:mix(.32,.5,t),r0:mix(8,4,t),z0:mix(rb*(1-p.R)*(p.rank>=4?-1:1)*(p.rank>=4?0:1),z1,op),
   sh:mix(.62,.92,op),ex:mix(.6,.82,op),en:mix(.9,.965,op),cup:mix(.2,.55,t)*.9,wave:mix(p.rank>=4?.05:.06,Q.wob/100*.16,op),seed:p.seed,tuck:.035,ew:mix(1.05,.85,op),vw:mix(.95,.6,op),foot:mix(.36,.2,op),gl:.55*sm(.2,.8,f)}})}
// ---------- 花球：一根短茎顶着，四面伸出小梗，梗尖挂一颗米色种子 ----------
const GA=PI*(3-Math.sqrt(5));
function head(cx,f){const u=sm(.45,.95,f);if(u<=.01)return;const h=mix(24,Q.stk,u),R=Q.hd*mix(.45,1,u),g=sm(.66,1,f),pr=Q.pr/10*g,pro=Bud.pro,rgbA=(c)=>`rgb(${c.map(v=>v|0)})`;
 const a=pro([0,0,18]),b=pro([0,0,h-R*.5]);cx.lineCap='round';for(const[c,w]of[[[20,10,27],5.2],[[78,44,96],3.8]]){cx.strokeStyle=rgbA(c);cx.lineWidth=w;cx.beginPath();cx.moveTo(a[0],a[1]);cx.quadraticCurveTo(-1.4,(a[1]+b[1])/2,b[0],b[1]);cx.stroke()}cx.strokeStyle='rgba(200,170,218,.55)';cx.lineWidth=.7;cx.beginPath();cx.moveTo(a[0]-.9,a[1]);cx.quadraticCurveTo(-2.3,(a[1]+b[1])/2,b[0]-.9,b[1]);cx.stroke();
 const N=Q.n,L=[];for(let i=0;i<N;i++){const z=1-(i+.5)/N*1.86,r=Math.sqrt(1-z*z),p=i*GA+.4,d=[r*cos(p),r*sin(p),z],k=R*(1+.05*sin(i*7.3)),A=pro([d[0]*R*.5,d[1]*R*.5,h+d[2]*R*.5]),B0=pro([d[0]*k,d[1]*k,h+d[2]*k-.25*(1-z)]);L.push({A,B:B0,z:B0[2],i,dr:d})}
 const core=pro([0,0,h]);L.push({core,z:core[2]+R*.1});L.sort((p,q)=>p.z-q.z);const z0=core[2];
 for(const o of L){if(o.core){const G=cx.createRadialGradient(core[0]-R*.2,core[1]-R*.24,R*.05,core[0],core[1],R*.62);G.addColorStop(0,'rgb(112,66,138)');G.addColorStop(1,'rgb(30,14,40)');cx.fillStyle=G;cx.strokeStyle='rgb(20,10,27)';cx.lineWidth=.9;cx.beginPath();cx.arc(core[0],core[1],R*.6,0,TAU);cx.fill();cx.stroke();continue}
  const n0=Math.max(0,Math.min(1,.5+(o.z-z0)/R*.5)),s=pr*(1+.1*sin(o.i*3.1));cx.strokeStyle=rgbA(mx3([64,34,80],[176,130,200],n0));cx.lineWidth=.75;cx.beginPath();cx.moveTo(o.A[0],o.A[1]);cx.lineTo(o.B[0],o.B[1]);cx.stroke();
  if(s>.15){cx.fillStyle=rgbA(mx3([168,146,108],[243,231,201],n0));cx.strokeStyle=rgbA(mx3([92,74,50],[154,128,86],n0));cx.lineWidth=.45;cx.beginPath();cx.arc(o.B[0],o.B[1],s,0,TAU);cx.fill();cx.stroke();cx.fillStyle=`rgba(255,255,250,${.35+.6*n0})`;cx.beginPath();cx.arc(o.B[0]-s*.34,o.B[1]-s*.38,s*.28,0,TAU);cx.fill()}else{cx.fillStyle='rgb(196,160,214)';cx.beginPath();cx.arc(o.B[0],o.B[1],.7,0,TAU);cx.fill()}}}
function render(){const el=q('st').getBoundingClientRect(),d=devicePixelRatio||1,z=Math.min(Q.zoom,el.width/200,el.height/150),w=el.width/z,h=el.height/z,g=h-15,k=.7,f=Q.f/100,H0=K.lift*k+9*k-2,H=H0+K.up;q('sv').setAttribute('viewBox',`${F(-w/2)} 0 ${F(w)} ${F(h)}`);q('cr').innerHTML=`<path d="M${-w} ${F(g)}H${w}V${h}H${-w}Z" fill="var(--gd)"/><g transform="translate(0 ${F(g-K.lift*k)}) scale(${k})">${stump(K.lift,true)}</g>`;
 const cv=q('pl'),cx=cv.getContext('2d');cv.width=el.width*d;cv.height=el.height*d;cx.setTransform(z*d,0,0,z*d,w/2*z*d,(g-H)*z*d);
 const un=1-sm(0,.8,f),SO={H,w:34*K.wid/100*k,rb:K.big,c:1,th:K.th/DEG*un,vc:[164,128,184],cup:K.cup,H0,g0:K.lift,mk:MK},under=sm(...RT[0],f)>.1;cx.save();cx.beginPath();cx.rect(-900,-900,1800,900+H);cx.clip();Bud.stem(cx,SO,0);if(under)Bud.stem(cx,SO,1);
 const P=petals(f);Bud.draw(cx,f>0?P:P.filter(p=>p.rank>=0),()=>head(cx,f));if(!under){Bud.stem(cx,SO,2);Bud.stem(cx,SO,1)}cx.restore();
 document.querySelectorAll('[data-g]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.g==Q.f))}
q('sl').innerHTML=SD.map(d=>`<label for="${d[0]}"><span>${d[1]}</span><output id="${d[0]}o"></output><input id="${d[0]}" type="range" min="${d[2]}" max="${d[3]}" step="${d[4]}"></label>`).join('');
const sync=()=>{for(const d of SD){q(d[0]).value=Q[d[0]];q(d[0]+'o').textContent=d[5](d[0]=='f'?Math.round(Q.f):Q[d[0]])}};for(const d of SD)q(d[0]).oninput=e=>{Q[d[0]]=+e.target.value;sync();save();render()};sync();
document.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{if(pT!=null)q('pg').onclick();Q.f=+b.dataset.g;sync();save();render()});
q('rs').onclick=()=>{Object.assign(Q,DEF);sync();save();render()};
let l0=0;const fin=()=>{pT=null;Bud.res(24,16);q('pg').textContent='播放开花';render()};function fr(t){if(pT==null)return;const dt=Math.min(60,t-l0);l0=t;Q.f=Math.min(100,Q.f+dt/120);sync();render();if(Q.f>=100)return fin();requestAnimationFrame(fr)}
q('pg').onclick=()=>{if(pT!=null)return fin();if(Q.f>=100)Q.f=0;pT=1;Bud.res(13,8);q('pg').textContent='停下';l0=performance.now();requestAnimationFrame(fr)};
q('cb').onclick=async()=>{try{await navigator.clipboard.writeText('紫花参数 '+JSON.stringify(Q));q('cb').textContent='已复制'}catch{q('cb').textContent='复制失败'}setTimeout(()=>q('cb').textContent='复制参数',1500)};
render();new ResizeObserver(render).observe(q('st'));window.__b={Q,render};
