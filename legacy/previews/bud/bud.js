const DEF={g:0,ball:7,leaf:27,ang:16,stalk:13,big:40,dark:55,vein:70,pur:100,lift:26,wid:100,zoom:3},Q={...DEF},dg=v=>v+'°',pc=v=>v+'%',cm=v=>(v/50).toFixed(2)+' 厘米';
const SD=[['g','长到哪儿了',0,100,1,pc],['ball','刚冒芽时球多大',4,14,.5,v=>cm(v*2)],['leaf','两片小叶多长',14,40,1,cm],['ang','小叶往上抬多少',-10,70,1,dg],['stalk','芽的茎多高',4,30,1,cm],['big','长成后球多大',24,60,1,v=>cm(v*2)],['dark','紫得多深',0,100,2,pc],['vein','叶脉多明显',0,100,2,pc],['pur','菜梗变紫多少',0,100,2,pc],['zoom','画面放大',1.4,4.4,.1,v=>v.toFixed(1)+' 倍']];
try{const o=JSON.parse(localStorage.getItem('bud4')||'{}');for(const k in DEF)if(typeof o[k]===typeof DEF[k]&&!['lift','wid'].includes(k))Q[k]=o[k]}catch{}
const save=()=>{try{localStorage.setItem('bud4',JSON.stringify(Q))}catch{}};
/*FE*/
/*STUMP*/
/*PETAL*/
const sm=(a,b,v)=>ease((v-a)/(b-a));
// 颜色：外面深紫，里面偏玫紫，脉和边是浅紫
function cols(){const d=Q.dark/100,a=(x,y)=>x.map((v,i)=>mix(v,y[i],d));return{dk:a([40,20,54],[14,6,20]),lt:a([112,72,134],[64,36,80]),in0:a([64,32,76],[40,18,50]),in1:a([132,86,146],[96,56,110]),pale:[104,74,120],shd:[6,2,10],edge:a([134,100,152],[104,72,122]),vc:[200,170,218],vein:.15+.8*Q.vein/100}}
function budPetals(){const g=Q.g/100,G=ease(g),rb=mix(Q.ball,Q.big,Math.pow(G,.9)),st=Q.stalk*(1-sm(0,.4,g)),C=cols(),P=[],ew=mix(.5,1.05,G),vw=mix(.28,.95,G);
 // 球：四层，里面的绕到顶，越外面越短，叶边斜着绕过来
 [[3,.90,1,1.35,.9],[4,.93,.97,1.2,2.1],[4,.96,.9,1.2,.35],[4,.985,.82,1.15,1.35]].forEach(([n0,f,ext,W,p0],l)=>{for(let i=0;i<n0;i++)P.push({...C,rank:l,Rb:rb*f,ext,W:W*rb,phi:p0+i/n0*2*PI,tw:.55,z0:st+rb*(1-f),wave:.06,seed:i*2.3+l*1.7,tuck:.035,ew,vw,foot:.3*G+.06})});
 // 两片小叶：先摊开，球长大时慢慢贴上去，成了最外面一层
 const c=sm(.08,.5,g),op=1-c,R1=rb*1.012,ln=mix(Q.leaf,R1*PI*.72,sm(.02,.46,g));for(const k of[0,1])P.push({...C,dk:C.dk.map((v,i)=>mix(v+[16,10,18][i],v,c)),in0:C.in0.map((v,i)=>mix(v+18,v,c)),rank:4+k,Rb:ln/PI/.72,ext:.72,len:ln,W:mix(Q.leaf*.5,1.3*rb,c),phi:mix(k*PI+(k?-.12:.12),.9+k*PI,c),tw:.55*c,op,a0:Q.ang/DEG-.2,a1:.45,z0:mix(st*.74,(R1-ln/PI/.72),c),sh:mix(1.35,.62,c),notch:.15*op,cup:.08,roll:.42,wave:.05*c,seed:k*3,tuck:.03,ew:mix(.7,1.05,G),vw:mix(.42,.95,G),foot:mix(.45,.36,c)});
 return{P,st}}
function render(){const el=q('st').getBoundingClientRect(),d=devicePixelRatio||1,z=Math.min(Q.zoom,el.width/110,el.height/124),w=el.width/z,h=el.height/z,g=h-15,k=.7;q('sv').setAttribute('viewBox',`${F(-w/2)} 0 ${F(w)} ${F(h)}`);q('cr').innerHTML=`<path d="M${-w} ${F(g)}H${w}V${h}H${-w}Z" fill="var(--gd)"/><g transform="translate(0 ${F(g-Q.lift*k)}) scale(${k})"><clipPath id="ck"><rect x="-200" y="-60" width="400" height="${Q.lift+60}"/></clipPath><g clip-path="url(#ck)">${stump(Q.lift)}</g></g>`;
 const cv=q('pl'),cx=cv.getContext('2d');cv.width=el.width*d;cv.height=el.height*d;cx.setTransform(z*d,0,0,z*d,w/2*z*d,(g-Q.lift*k-9*k+2)*z*d);const{P,st}=budPetals(),C=cols();
 if(st>.6){const a=C.dk,b=C.lt,m=a.map((v,i)=>mix(v,b[i],.55)|0);for(const[c,wd]of[[`rgb(${C.edge.map(v=>v|0)})`,5.2],[`rgb(${m})`,3.9]]){cx.strokeStyle=c;cx.lineWidth=wd;cx.lineCap='round';cx.beginPath();cx.moveTo(.6,.5);cx.quadraticCurveTo(-1.6,-st*.5,0,-st*.97);cx.stroke()}}
 Bud.draw(cx,P);document.querySelectorAll('[data-g]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.g==Q.g))}
q('sl').innerHTML=SD.map(d=>`<label for="${d[0]}"><span>${d[1]}</span><output id="${d[0]}o"></output><input id="${d[0]}" type="range" min="${d[2]}" max="${d[3]}" step="${d[4]}"></label>`).join('');
const sync=()=>{for(const d of SD){q(d[0]).value=Q[d[0]];q(d[0]+'o').textContent=d[5](Q[d[0]])}};for(const d of SD)q(d[0]).oninput=e=>{Q[d[0]]=+e.target.value;sync();save();render()};sync();
document.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{Q.g=+b.dataset.g;sync();save();render()});
q('rs').onclick=()=>{Object.assign(Q,DEF);sync();save();render()};
q('cb').onclick=async()=>{try{await navigator.clipboard.writeText('紫芽参数 '+JSON.stringify(Q));q('cb').textContent='已复制'}catch{q('cb').textContent='复制失败'}setTimeout(()=>q('cb').textContent='复制参数',1500)};
render();new ResizeObserver(render).observe(q('st'));window.__b={Q,render};
