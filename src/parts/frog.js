// 小树蛙侧面，朝右，y=0 是地面，坐姿约 100 宽 64 高；各关节都是参数，以后跳、爬直接喂关节
const Frog=(()=>{const n=v=>v.toFixed(2),{sin,cos,PI,hypot}=Math,mix=(a,b,u)=>a+(b-a)*u;
const SK={green:{B:'#7FB347',D:'#5F9235',H:'#A5CF67',L:'#38571F',F:'#577F37',FL:'#30491C',P:'#C9C77C'},olive:{B:'#96964A',D:'#767737',H:'#B9B86C',L:'#474820',F:'#6B6B36',FL:'#3A3B1C',P:'#CFC68A'},brown:{B:'#A08D70',D:'#816F55',H:'#C2B194',L:'#4F4231',F:'#73644D',FL:'#40352A',P:'#D3C4A2'}};
const CR='#F1EBD0',ST='#4A3120',YL='#E4DC8C';
function sp(p,close=true,k=.17){const N=p.length,g=i=>close?p[(i+N)%N]:p[Math.max(0,Math.min(N-1,i))];let d=`M${n(p[0][0])} ${n(p[0][1])}`;for(let i=0;i<(close?N:N-1);i++){const a=g(i-1),b=g(i),c=g(i+1),e=g(i+2);d+=`C${n(b[0]+(c[0]-a[0])*k)} ${n(b[1]+(c[1]-a[1])*k)} ${n(c[0]-(e[0]-b[0])*k)} ${n(c[1]-(e[1]-b[1])*k)} ${n(c[0])} ${n(c[1])}`}return d+(close?'Z':'')}
// 一节腿：a→b，W 是沿途半宽；bow 往一侧鼓（肌肉）
function bone(a,b,W,bow=0){const dx=b[0]-a[0],dy=b[1]-a[1],l=hypot(dx,dy)||1,ux=dx/l,uy=dy/l,A=[],B=[],m=W.length-1;for(let i=0;i<=m;i++){const u=i/m,o=bow*sin(u*PI),x=a[0]+dx*u-uy*o,y=a[1]+dy*u+ux*o;A.push([x-uy*W[i],y+ux*W[i]]);B.unshift([x+uy*W[i],y-ux*W[i]])}
 return sp([...A,[b[0]+ux*W[m]*.8,b[1]+uy*W[m]*.8],...B,[a[0]-ux*W[0]*.8,a[1]-uy*W[0]*.8]])}
const toes=(o,T,c,l,r,w,h)=>{const L=T.map(t=>`M${n(o[0])} ${n(o[1])}Q${n(mix(o[0],t[0],.6))} ${n(mix(o[1],t[1],.6)-t[2])} ${n(t[0])} ${n(t[1])}`).join('');const D=T.map(t=>`<circle cx="${n(t[0])}" cy="${n(t[1])}" r="${r}"/>`).join('');return`<g fill="${l}" stroke="${l}" stroke-linecap="round"><path d="${L}" fill="none" stroke-width="${w+2}"/><g stroke-width="2">${D}</g></g><path d="${L}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/><g fill="${h}">${D}</g>`};
const DG=180/PI,rotp=(p,a)=>{const c=cos(a/DG),s=sin(a/DG);return[p[0]*c-p[1]*s,p[0]*s+p[1]*c]};
const PV=[0,-28],L1=32.47,L2=42.55,LF=19.03,A1=14.33,A2=14.23;
const at=(q,p)=>{const r=rotp([p[0]-PV[0],p[1]-PV[1]],q.rot||0);return[PV[0]+r[0]+(q.x||0),PV[1]+r[1]+(q.y||0)]};
// 两节骨头找中间那个关节；够不着就稍微拉长，太近就缩短大腿
const ik=(a,c,l,m,sg)=>{const dx=c[0]-a[0],dy=c[1]-a[1],d=Math.max(1,hypot(dx,dy));if(d>(l+m)*.999){const k=d/((l+m)*.999);l*=k;m*=k}const t=(Math.acos(Math.max(-1,Math.min(1,(l*l+d*d-m*m)/(2*l*d)))))*sg,b=Math.atan2(dy,dx)+t;return[a[0]+cos(b)*l,a[1]+sin(b)*l]};
const REST0=()=>({x:0,y:0,rot:0,ball:[-14,-3.4],fa:3,ta:0,wr:[20,-4.4],ha:0});
// 膝盖：屁股贴近脚跟时角度算不准，直接朝前；拉开了才按骨长算
const knee=(h,e)=>{const d=hypot(e[0]-h[0],e[1]-h[1]),u=Math.max(0,Math.min(1,(d-14)/12)),z=u*u*(3-2*u),f=[h[0]+31.8,h[1]-5.5+Math.max(0,0)];if(z<=0)return f;const k=ik(h,e,L1,L2,-1);return[mix(f[0],k[0],z),mix(f[1],k[1],z)]};
const kneeOf=(q,fa)=>{const hip=at(q,[-26,-16]),b=q.ball,h=[b[0]-LF*cos(fa/DG),b[1]-LF*sin(fa/DG)];return[knee(hip,h),hypot(hip[0]-h[0],hip[1]-h[1])]};
// 脚钉在地上时，脚跟该抬多高：抬得最少、膝盖不进地、腿又够得着
const plant=q=>{for(let f=3;f<=165;f+=1.5){const[k,d]=kneeOf(q,f);if(k[1]<=-6&&d<=(L1+L2)*.985){q.fa=f;return q}}const h=at(q,[-26,-16]);q.fa=Math.atan2(q.ball[1]-h[1],q.ball[0]-h[0])*DG;return q};
const REST={hip:[-26,-16],knee:[6,-21.5],heel:[-33,-4.4],ball:[-14,-3.4],sh:[17,-27],el:[10,-14.5],wr:[20,-4.4]};
let uid=0;const Fr={top:''};
function svg(o={}){const s=SK[o.skin||'green'],br=o.br||0,th=o.th||0,bl=o.bl||0,lk=o.lk||[0,0],q=o.q||{},op=o.op||0,sac=o.sac||0,id=o.id||'fg'+(uid++),b=br*.8;
 const body=[[54,-45],[52.6,-51],[47,-56],[38,-59],[27,-59.5],[16,-57.5-b*.5],[4,-52-b],[-8,-44.5-b],[-18.5,-36-b*.7],[-27,-25],[-35,-13.5],[-33,-8],[-19,-6.5],[-3,-9+b*.4],[11,-15+b*.4],[21,-23],[31,-31+th*3.6],[42,-36.6+th*2.8],[51,-40]];
 const JC=[27,-43.5],lo=p=>{const r=rotp([p[0]-JC[0],p[1]-JC[1]],op*30);return[JC[0]+r[0],JC[1]+r[1]]};if(op)for(const i of[16,17,18])body[i]=lo(body[i]);
 const P=sp(body);
 const mouth=`M53.2 -43.6C47 -41.6 40 -40.6 34 -41C30 -41.2 27.6 -42 26 -43.6`;
 const belly=`${op>.02?`M60 -30L${n(lo([53,-42])[0])} ${n(lo([53,-42])[1])}L27 -43`:'M60 -44.6C48 -41.6 40 -40.6 34 -41'}C28 -41 22 -37 15 -32C5 -24.5 -8 -16.5 -22 -13L-45 -9L-45 5L62 5Z`;
 const stripe=[[53,-49.6],[46,-51.6],[37,-52],[27,-50],[17,-43.8],[5,-35],[-7,-27],[-18,-21],[-28,-17],[-28,-15],[-17,-16.8],[-5,-21.5],[7,-29.3],[17,-37.6],[26,-44],[36,-48],[46,-49.6],[53,-48.6]];
 const ex=37.5,ey=-56.5+bl*3.6,er=8.2;
 const toe=(b,a,T,c,l,h)=>`<g transform="translate(${n(b[0])} ${n(b[1])}) rotate(${n(a)})">${toes([0,.3],T,c,l,2.05,1.7,h)}</g>`;
 const limb=(ox,oy,c,l,D,h,far)=>{const Q={...REST0(),...q,...(far?o.qf||{}:{})},ad=p=>[p[0]+ox,p[1]+oy],A=p=>ad(at(q,p)),hip=A([-26,-16]),ball=ad(Q.ball),heel=[ball[0]-LF*cos(Q.fa/DG),ball[1]-LF*sin(Q.fa/DG)],kn=knee(hip,heel),sh=A([17+(Q.shx||0),-27-(Q.shx||0)*.25]),wr=ad(Q.wr),el=ik(sh,wr,A1,A2,1);
  const fo=`<path d="${bone(heel,ball,[2.2,2,1.8])}" fill="${c}" stroke="${l}" stroke-width="1.35"/>`+toe(ball,Q.ta,[[5.5,1.3,1],[12,1.3,2.6],[18.5,1.1,4]],c,l,h);
  const th=`<path d="${bone(hip,kn,[6,7.2,6.4,4.4,3],-1)}" fill="${D}" stroke="${l}" stroke-width="1.35" stroke-linejoin="round"/>`,sk=`<path d="${bone(kn,heel,[3,4.4,4.7,3.5,2.3],.6)}" fill="${c}" stroke="${l}" stroke-width="1.35" stroke-linejoin="round"/>`;
  const mx=(a,b,u)=>[mix(a[0],b[0],u),mix(a[1],b[1],u)],nx=kn[1]-heel[1]>0?1:-1,g1=mx(kn,heel,.14),g2=mx(kn,heel,.62),shine=far?'':`<path d="M${n(g1[0])} ${n(g1[1]-1.6)}L${n(g2[0])} ${n(g2[1]-1.6)}" stroke="${s.H}" stroke-width="1.9" stroke-linecap="round" opacity=".8"/>`;
  return[th+fo+sk+shine,uni([bone(sh,el,[4.2,3.8,2.7]),bone(el,wr,[2.7,3,2.3,1.7])],c,l)+toe(wr,Q.ha,[[-4,2.1,0],[5,2.1,2],[12,1.9,3.4]].map((a,i)=>{const g=Q.grip||0,b=[[-.5,4.6,1.5],[4.6,6.4,3.6],[8.2,5.2,5.4]][i];return a.map((v,k)=>mix(v,b[k],g))}),c,l,h)]};
 const uni=(P,c,l)=>{const d=P.join('');return`<path d="${d}" fill="${l}" stroke="${l}" stroke-width="2.7" stroke-linejoin="round"/><path d="${d}" fill="${c}"/>`};
 const r0=5+14*sac,sx=36+7*Math.min(1.2,sac),sy=-38+12.5*Math.min(1.25,sac),SAC=`<ellipse cx="${n(sx)}" cy="${n(sy)}" rx="${n(r0)}" ry="${n(r0*.95)}" fill="#D8C98F" stroke="#7C6C3A" stroke-width="1.35"/><path d="M${n(sx+r0*.25)} ${n(sy+r0*.72)}A${n(r0*.78)} ${n(r0*.74)} 0 0 0 ${n(sx+r0*.76)} ${n(sy+r0*.05)}" fill="none" stroke="#B9A562" stroke-width="${n(r0*.16)}" stroke-linecap="round" opacity=".7"/><ellipse cx="${n(sx+r0*.42)}" cy="${n(sy-r0*.36)}" rx="${n(r0*.17)}" ry="${n(r0*.12)}" fill="#FFF8DF" opacity=".9" transform="rotate(35 ${n(sx+r0*.42)} ${n(sy-r0*.36)})"/>`;
 const TB=`translate(${n(q.x||0)} ${n(q.y||0)}) rotate(${n(q.rot||0)} ${PV[0]} ${PV[1]})`,F1=limb(12,-1,s.F,s.FL,s.F,s.F,1),N1=limb(0,0,s.B,s.L,s.D,s.H,0);
 Fr.top=o.split?N1[1]:'';
 return `<defs><clipPath id="${id}Kb"><path d="${P}"/></clipPath><clipPath id="${id}Ke"><circle cx="${ex}" cy="${n(ey)}" r="${er}"/></clipPath></defs>
${F1[0]+F1[1]}<g transform="${TB}">${sac>.01?SAC:''}
<path d="M42 -57C43.5 -63.4 50 -62.6 50.6 -53Z" fill="${s.F}" stroke="${s.FL}" stroke-width="1.5" transform="translate(0 ${n(bl*3)})"/>
<path d="${P}" fill="${s.B}"/><g clip-path="url(#${id}Kb)"><path d="M-44 -8C-24 -14 -4 -30 14 -42L24 -47L22 -36L-44 6Z" fill="${s.D}" opacity=".55"/><path d="${belly}" fill="${CR}"/><path d="M-30 -2C-4 -3 18 -10 30 -24C38 -31 48 -34 56 -36L60 0Z" fill="#CFC59C" opacity=".6"/><path d="${sp([[20,-54],[10,-50.5],[0,-45.5],[-10,-38.5],[-19,-29.5],[-18,-32.5],[-9,-41.5],[2,-49],[13,-54],[22,-56]])}" fill="${s.H}" opacity=".8"/>
<path d="${sp(stripe)}" fill="${ST}"/><path d="M-11 -24C-11 -29 -13 -32 -15.5 -32C-15 -28.5 -15 -25 -17 -21Z" fill="${ST}"/><path d="M22 -48.6C14 -43.6 4 -35.4 -7 -28.2" fill="none" stroke="${YL}" stroke-width="1.2" stroke-linecap="round"/></g>
<circle cx="24" cy="-47" r="3.3" fill="#7A5334" stroke="${ST}" stroke-width="1.2"/>
${op>.02?`<path d="M27 -43.5L53 -44.6L${n(lo([51.5,-41.5])[0])} ${n(lo([51.5,-41.5])[1])}Z" fill="#7E2F33"/><path d="M27 -43.5L${n(lo([51,-42])[0])} ${n(lo([51,-42])[1])}" stroke="${s.L}" stroke-width="1.5" stroke-linecap="round"/>`:""}<path d="${mouth}" fill="none" stroke="${s.L}" stroke-width="1.5" stroke-linecap="round"/><path d="${P}" fill="none" stroke="${s.L}" stroke-width="1.4" stroke-linejoin="round"/><ellipse cx="50.4" cy="-51.8" rx=".9" ry=".7" fill="${s.L}"/>
<circle cx="${ex}" cy="${n(ey)}" r="${er+.7}" fill="${s.L}"/>
<g clip-path="url(#${id}Ke)"><circle cx="${ex}" cy="${n(ey)}" r="${er}" fill="#E0A93C"/><path d="M${ex-9} ${n(ey+2)}Q${ex} ${n(ey+11)} ${ex+9} ${n(ey+2)}V${n(ey+10)}H${ex-9}Z" fill="#B87A25" opacity=".7"/><ellipse cx="${n(ex+.8+lk[0])}" cy="${n(ey+lk[1])}" rx="5.2" ry="3.7" fill="#17130E"/><circle cx="${n(ex+3.2+lk[0]*.6)}" cy="${n(ey-2.6)}" r="1.9" fill="#fff"/>${bl>.02?`<rect x="${ex-10}" y="${n(ey+er-bl*er*2)}" width="20" height="20" fill="${s.B}"/><path d="M${ex-10} ${n(ey+er-bl*er*2)}h20" stroke="${s.L}" stroke-width="1.4"/>`:''}</g><circle cx="${ex}" cy="${n(ey)}" r="${er}" fill="none" stroke="${s.L}" stroke-width=".9"/><path d="M${n(ex-er-1.2)} ${n(ey-1)}A${er+1.2} ${er+1.2} 0 0 1 ${n(ex+er+.6)} ${n(ey-3)}" fill="none" stroke="${s.L}" stroke-width="3.6" stroke-linecap="round"/><path d="M${n(ex-er-1.1)} ${n(ey-1.2)}A${er+1.2} ${er+1.2} 0 0 1 ${n(ex+er+.4)} ${n(ey-3.1)}" fill="none" stroke="${s.B}" stroke-width="1.7" stroke-linecap="round"/>
</g>${N1[0]+(o.split?'':N1[1])}`}
return{svg,Fr,at,plant,kneeOf,mouth:op=>{const r=rotp([22,2],op*30);return[27+r[0],-43.5+r[1]]},rest:REST0,SK}})();
if(typeof module!='undefined')module.exports=Frog;
