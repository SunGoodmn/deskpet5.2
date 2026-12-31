// 壳压过水坑：水花由壳的真实速度算出来。50 单位 = 1 厘米，y 是离地高度（向上为正）
// 规律：慢 → 水只贴着壳、前面鼓一道；过临界速度 → 两侧掀水帘；越快水帘越高、越往后拖、水滴越碎；离壳水珠沿切线从后沿甩出
const Sp=(()=>{const {sin,cos,PI,min,max,abs,sqrt,exp,hypot}=Math,cl=v=>max(0,min(1,v)),ez=u=>{u=cl(u);return u*u*(3-2*u)},mix=(a,b,u)=>a+(b-a)*u,rnd=(a=0,b=1)=>a+Math.random()*(b-a),n=v=>v.toFixed(1);
const K={high:1,amt:1,side:1,tail:1,drag:1,loss:1,rain:1,dry:1},G=880,N=110,V0=70;
let P={x:300,rx:110,h:9,q:46,mx:999,a:[1,2,.05]},eta=new Float32Array(N+1),vel=new Float32Array(N+1),cur=[],drops=[],mist=[],spots=[],track=[],rp=[],crowns=[],film=0,wetA=0,T=0,was=0,gap=0,lost=0;
const u2=x=>(x-P.x)/P.rx,rim=u=>{const v=cl(1-abs(u)**2.4);return v**.62*(1+(.07*sin(u*4.2+P.a[0])+.05*sin(u*8.5+P.a[1]))*v)*(1+P.a[2]*u)},D=x=>abs(u2(x))<1?P.h*rim(u2(x)):0,ix=x=>(u2(x)+1)/2*N;
const etaAt=x=>{const i=ix(x);if(i<0||i>N)return 0;const k=min(N-1,i|0);return mix(eta[k],eta[k+1],i-k)},surf=x=>max(0,D(x)+etaAt(x));
// 等效速度：越快越难再高（水被打碎，空气也挡）
const eff=v=>v/(1+v/1200),rise=v=>.55*eff(v)*sqrt(K.high),on=v=>ez((v-V0)/170);
const drop=(x,y,vx,vy,r,w=0)=>{if(drops.length<900)drops.push({x,y,vx,vy,r,w,t:0})},ripple=(x,r,a=.7)=>{if(abs(u2(x))<.86&&rp.length<36)rp.push({x,r,a,t:0})},cnt=c=>(c|0)+(Math.random()<c%1);
const fog=(x,y,k,vx=0)=>{for(let i=cnt(k);i--;)if(mist.length<110)mist.push({x:x+rnd(-6,6),y:y+rnd(-2,4),vx:vx+rnd(-40,40),vy:rnd(10,90),r:rnd(4,11),t:0,T:rnd(.25,.6)})};
// 水量变了，宽度跟着变：越薄越往中间收
const sz=()=>{P.rx=max(16,min(P.mx,P.q*max(.2,P.h)**.4))},lose=v=>{P.h=max(0,P.h-v);sz()},fill=(h,rx,mx=999)=>{P.h=h;P.mx=mx;P.q=rx/h**.4;sz();eta.fill(0);vel.fill(0)},feed=(d,k,w)=>{const a=k*K.rain;if(P.h<.3){P.h=.3;P.q=w/3**.4}P.h=min(14,P.h+a*.75*d*(1-P.h/14.5));P.q+=(w*1.02/3**.4>P.q?1:.35)*a*1.6*d*(P.q<75?1:.15);sz()};
const push=(x,w,a)=>{const i=ix(x),s=w/P.rx*N/2;for(let j=max(0,(i-s*2)|0);j<=min(N,i+s*2);j++)eta[j]+=a*exp(-(((j-i)/s)**2))};
// 壳滚过一小段 dx
function roll(x,v,R,dx,dt){const sp=abs(v),d=v>0?1:-1,h=D(x),dep=h/9;if(h<.6){if(was){cur.push(null);was=0}
  // 离开水坑：带着的水甩完、滴完，地上留一道湿印
  if(film>.02){track.push({x,a:min(1,film*1.3),t:0});if(track.length>700)track.shift()}}
 else{if(!was){was=1;if(sp>150)ripple(x,26,.9)}film=min(1,film+dx*.03*min(1,dep*1.6)+dt*2);wetA=1;const s=on(sp),th=ez((h-1.6)/4.4),half=sqrt(2*R*min(h,R));
  // 水被推开：壳底下凹，前面鼓；超过波速以后凹槽来不及合上，留在身后
  const q=min(1,dx/9+dt*2);const e0=etaAt(x),want=-h*mix(.22,.86,s);push(x,half*.75,(want-e0)*q*.8);const f=x+d*(half+7);push(f,7,(min(5.5,h*.62)*(sp<30?sp/30:1)*mix(1,.65,s)-etaAt(f))*q*.6);
  if(s>0){const ns=gap+=dx;const k=1+.075*sin(ns*.075+P.a[0])+.055*sin(ns*.19+P.a[1])+.03*sin(ns*.41),g=s*sqrt(min(1.6,dep))*mix(.45,1,th)*k,vy=rise(sp)*g,vx=d*eff(sp)*mix(.42,.22,ez(sp/1600));
   cur.push({x:x+d*R*.55,t:0,vx,vy,k2:1+.09*sin(ns*.09+1)+.06*sin(ns*.23+4),z:rnd(.75,1.12),s:sp,g:s*mix(.25,1,th)});
   const c=dx*.36*s*K.amt*min(1.5,max(.45,dep))*(.5+sp/900),br=mix(2.1,1.15,ez(sp/1500))*mix(.62,1,th);for(let i=cnt(c);i--;){const l=rnd(.55,1.12);drop(x+d*R*.5,h*.6,vx*rnd(.6,1.5)+rnd(-22,22),vy*l,br*rnd(.4,1.15),mix(.05,.5,Math.random()**1.6)*min(1,vy/220))}
   // 前面贴地窜出去的一小股
   for(let i=cnt(dx*.045*s*K.amt);i--;)drop(x+d*R,h*.7,d*sp*rnd(1,1.22),rise(sp)*rnd(.12,.4),br*rnd(.4,.8));if(sp>mix(330,650,th))fog(x,h+2,dx*mix(.075,.03,th)*(sp/1200)*K.amt,vx)}
  else if(sp>14&&Math.random()<dt*5)ripple(x+d*half,12,.7)
  // 溅出去的就没了：滚得越快带走越多
  lose(dx/(2*P.rx)*(.08+1.0*s+.4*cl(sp/1800))*K.loss)}
 // 甩水：贴着壳转上去，转得越快脱得越早、甩得越多；慢的时候只往下滴
 if(film>.02){const w=sp/R,k=cl((sp-60)/300);let c=film*dx*.055*K.tail*K.amt*(.35+k)*(k>0?1:0);for(let i=cnt(c);i--;){const ph=mix(rnd(.9,2.1),rnd(.25,1.25),k),e=eff(sp)*.72*sqrt(K.high);drop(x-d*R*sin(ph),R-R*cos(ph),d*e*(1-cos(ph))*.8,e*sin(ph)*rnd(.75,1.05),mix(1.5,.95,k)*rnd(.45,1.1))}
  if(k<.4&&Math.random()<film*dt*4)drop(x-d*R*rnd(.5,.95),R*rnd(.3,.9),0,0,rnd(.7,1.2));if(h<.6)film=max(0,film-dt*(.35+w*.05)-dx*.0016)}}
// 点一下 / 东西掉进去：k 大小
function hit(x,k=1){const h=max(2,D(x));if(D(x)<.8)return false;lose(.12*k*K.loss);push(x,7*k,-h*.85);push(x-13*k,5*k,3*k);push(x+13*k,5*k,3*k);ripple(x,44*k,1);ripple(x,24*k,.9);const vy=250*sqrt(k)*sqrt(K.high)*sqrt(min(1.1,h/8));crowns.push({x,k,t:0,vy,vr:58*sqrt(k),j:0,z:Array.from({length:11},()=>rnd(.72,1.12))});for(let i=cnt(20*k*K.amt);i--;){const a=rnd(0,2*PI);drop(x+cos(a)*6*k,h*.6,cos(a)*rnd(45,120)*sqrt(k),vy*rnd(.6,1.3),rnd(.6,1.7),rnd(.04,.12))}return true}
let px=null;
function step(d,b){T+=d;if(P.h>0)lose((P.h<1?.3:.06*K.dry)*d);
 // b：{x,v,R}，按路程切细，跑多快水帘都是连的
 if(b){if(px==null||b.jump)px=b.x;const L=b.x-px,m=max(1,Math.ceil(abs(L)/3.5));if(b.down)for(let i=1;i<=m;i++){const x=px+L*i/m;for(let j=0;j<1;j++)roll(x,b.v,b.R,abs(L)/m,d/m);const q=d*(1-i/m),c=cur[cur.length-1];if(c&&c.t===0&&!c.i){c.i=1;c.t=q+1e-6}}else if(was){was=0;cur.push(null)}px=b.x}
 // 水面：浅水波，波速 √(g·深)
 const dx=2*P.rx/N,m=max(1,Math.ceil(d/.012)),dt=d/m;for(let s=0;s<m;s++){let sum=0;for(let i=0;i<=N;i++){const c2=G*max(1.2,D(P.x+(i/N*2-1)*P.rx)),l=eta[i?i-1:1],r=eta[i<N?i+1:N-1];vel[i]+=(c2*(l+r-2*eta[i])/(dx*dx)-1.6*vel[i])*dt;sum+=eta[i]}const mean=sum/(N+1);for(let i=0;i<=N;i++){const h=D(P.x+(i/N*2-1)*P.rx);eta[i]+=vel[i]*dt-mean*min(1,dt*2.4);if(eta[i]<-h*.92){eta[i]=-h*.92;vel[i]*=.3}if(eta[i]>h*.75){eta[i]=h*.75;vel[i]*=.3}}}
 for(const c of cur)if(c){c.t+=d}while(cur.length&&(cur[0]===null||cur[0].t>1.6))cur.shift();if(cur.length>900)cur.splice(0,cur.length-900);
 for(const p of drops){p.t+=d;if(p.t<p.w){p.x+=p.vx*d;p.y+=p.vy*d-G*p.t*d;continue}p.x+=p.vx*d;p.y+=(p.vy-G*p.t)*d;p.vx*=1-.5*d;const g=D(p.x)>1?surf(p.x)*.6:.5;if(p.vy-G*p.t<0&&p.y<=g){p.dead=1;if(D(p.x)>1){if(p.r>.9&&Math.random()<.4)ripple(p.x,rnd(5,11),.6)}else{if(spots.length<130)spots.push({x:p.x,r:p.r*rnd(1.2,1.9),t:0});if(p.r>1&&Math.random()<.3)drop(p.x,1,rnd(-45,45),rnd(40,90),p.r*.5)}}}drops=drops.filter(p=>!p.dead&&p.t<3);
 for(const p of mist){p.t+=d;p.vx*=1-3*d;p.vy=p.vy*(1-3*d)-40*d;p.x+=p.vx*d;p.y+=p.vy*d}mist=mist.filter(p=>p.t<p.T);for(const s of spots)s.t+=d/6;spots=spots.filter(s=>s.t<1);for(const s of track)s.t+=d/7;track=track.filter(s=>s.t<1);for(const r of rp)r.t+=d/.95;rp=rp.filter(r=>r.t<1);
 for(const c of crowns){c.t+=d;if(!c.j&&c.t>.15){c.j=1;for(let i=0;i<4;i++)drop(c.x+rnd(-1,1),2,rnd(-7,7),c.vy*(.62+.13*i),(2.1-.35*i)*sqrt(c.k))}}crowns=crowns.filter(c=>c.t<.75);if(film<.02)wetA=max(0,wetA-d/3)}
// 画：gy 地面的 y
function sheet(gy,bk){let o='';const runs=[];let r=[];for(const c of cur){if(!c){if(r.length>1)runs.push(r);r=[]}else r.push(c)}if(r.length>1)runs.push(r);const sd=K.side*(bk?.86:1);
 for(const R of runs){const top=[],mid=[],bot=[];let al=0;const st=max(1,Math.floor(R.length/70));for(let i=0;i<R.length;i+=i+st<R.length||i==R.length-1?st:R.length-1-i){const c=R[i],vy=c.vy*(bk?c.k2:1)*sd,y=vy*c.t-G*c.t*c.t/2,b0=surf(c.x)*.55+(bk?2:-1),x=c.x+c.vx*c.t+(bk?c.vx*.03:0),life=c.t/max(.05,2*vy/G);top.push([x,max(b0,b0+y),life,c,y]);const f=.55;mid.push([c.x+c.vx*c.t*f,max(b0,b0+f*vy*c.t-G*c.t*c.t/2)]);
   // 水帘从底下先破开
   const u=ez((life-.38)/.55)*.94;bot.push([mix(c.x+c.vx*c.t*.15,x,u),mix(b0,max(b0,b0+y),u)])}
  const pt=p=>n(p[0])+' '+n(gy-p[1]),sm=A=>{let d='';for(let i=0;i<A.length;i++){const a=A[i],b=A[i+1];d+=(i?'':pt(a));if(b)d+=`Q${pt(a)} ${n((a[0]+b[0])/2)} ${n(gy-(a[1]+b[1])/2)}`;else d+='L'+pt(a)}return d};
  const g=max(...R.map(c=>c.g)),op=(bk?.6:.52)*g,id=(bk?'sb':'sf')+runs.indexOf(R),xa=top[0][0],xb=top[top.length-1][0],gs=[...Array(9)].map((_,i)=>{const q=top[Math.round((top.length-1)*i/8)];return[(q[0]-xa)/((xb-xa)||1),cl(1.1-cl(q[2])**1.15*1.3)]}),gr=(c,k,o)=>`<linearGradient id="${id+k}" gradientUnits="userSpaceOnUse" x1="${n(xa)}" x2="${n(xb)}" y1="0" y2="0">${gs.map(q=>`<stop offset="${cl(q[0]).toFixed(3)}" stop-color="${c}" stop-opacity="${(q[1]*o).toFixed(2)}"/>`).join('')}</linearGradient>`;o+=gr(bk?'#8FBFD6':'#B4D9E9','a',op)+gr('#8FC0D8','b',.34*g)+gr('#F4FBFE','c',bk?.6:.95)+gr('#EFF9FD','d',bk?.35:.55);o+=`<path d="M${sm(top)}L${sm([...bot].reverse()).replace(/^/,'')}Z" fill="url(#${id}a)"/>`;if(!bk)o+=`<path d="M${sm(mid)}L${sm([...bot].reverse())}Z" fill="url(#${id}b)"/>`;
  // 帘上的水丝 + 顶边亮线，越老越淡
  let a='',l='',ao=0;for(let i=1;i<top.length;i++){const p=top[i],q=top[i-1];if(p[4]>1&&q[4]>1&&p[2]<.86){a+=(ao?'':`M${pt(q)}`)+`Q${pt(q)} ${n((q[0]+p[0])/2)} ${n(gy-(q[1]+p[1])/2)}`;ao=1}else{ao=0}if((i*7+(bk?3:0))%4==0&&p[4]>5&&p[2]<.8){const c=p[3],z=c.z*.9,b=bot[i];l+=`M${n(mix(b[0],p[0],.18))} ${n(gy-mix(b[1],p[1],.18))}Q${n(mix(b[0],p[0],.45))} ${n(gy-mix(b[1],p[1],.6))} ${n(mix(b[0],p[0],z))} ${n(gy-mix(b[1],p[1],z))}`}}
  o+=`<path d="${l}" fill="none" stroke="url(#${id}d)" stroke-width=".7" stroke-linecap="round"/><path d="${a}" fill="none" stroke="url(#${id}c)" stroke-width="${bk?.9:1.3}" stroke-linecap="round" stroke-linejoin="round"/>`}
 for(const c of crowns){const M=c.z.length,k=sqrt(c.k),r=6*c.k+c.vr*c.t*(1-.35*c.t),u=min(1,c.t/.5),A=[],B=[];for(let i=0;i<=M*2;i++){const a=PI*i/(M*2)*(bk?1:-1),z=i%2?c.z[(i>>1)%M]:.66,y=max(0,c.vy*.8*z*c.t-G*c.t*c.t/2);A.push([c.x+cos(a)*r*1.12,surf(c.x)*.5+y+sin(a)*r*.13]);B.push([c.x+cos(a)*r*.72,surf(c.x)*.5+sin(a)*r*.13+y*ez((u-.45)*1.6)*.55])}const pq=p=>n(p[0])+' '+n(gy-p[1]),q=X=>X.map((p,i)=>i<X.length-1?(i?'Q':'')+pq(p)+(i?' '+n((p[0]+X[i+1][0])/2)+' '+n(gy-(p[1]+X[i+1][1])/2):''):'L'+pq(p)).join('');o+=`<path d="M${q(A)}L${q(B.reverse())}Z" fill="${bk?'#93C2D8':'#B7DBEA'}" fill-opacity="${(.6*(1-u)**1.7).toFixed(2)}" stroke="#F2FAFD" stroke-width=".9" stroke-linejoin="round" stroke-opacity="${(.95*(1-u)**1.7).toFixed(2)}"/>`}
 return o}
const line=(k,f)=>{let d='';for(let i=0;i<=80;i++){const u=-cos(PI*i/80),x=P.x+u*P.rx*k;d+=(i?'L':'M')+n(x)+' '+f(x,u)}return d};
function pool(gy,front,bx){if(P.h<.12)return'';const cap=P.h*.52,O=cl(P.h/.8);if(O<1&&!front)return`<g opacity="${O.toFixed(2)}"><path d="${line(1,x=>(gy-surf(x)).toFixed(2))}V${gy+2}H${n(P.x-P.rx)}Z" fill="#7FB2CC" fill-opacity=".7"/></g>`;if(!front){let s=[[1,'#7FB2CC',.66,1],[.8,'#5E97B6',.28,.82],[.52,'#4A84A6',.24,.6]].map(([k,c,o,v])=>`<path d="${line(k,(x,u)=>(gy-surf(x)*(k<1?v*rim(u):1)).toFixed(2))}V${gy+2}H${n(P.x-P.rx*k)}Z" fill="${c}" fill-opacity="${o}"/>`).join('');return s+rips(gy,0)+`<path d="${line(1,x=>(gy-surf(x)).toFixed(2))}" fill="none" stroke="#E3F3F9" stroke-width=".9" opacity=".85"/>`}
 let s='';if(bx!=null&&D(bx)>.5)s=`<linearGradient id="pg" gradientUnits="userSpaceOnUse" x1="${n(bx-60)}" x2="${n(bx+60)}" y1="0" y2="0"><stop offset="0" stop-color="#74AAC6" stop-opacity="0"/><stop offset=".24" stop-color="#74AAC6" stop-opacity=".72"/><stop offset=".76" stop-color="#74AAC6" stop-opacity=".72"/><stop offset="1" stop-color="#74AAC6" stop-opacity="0"/></linearGradient><path d="${line(1,x=>(gy-min(surf(x)*.8,cap+max(0,etaAt(x))*.8)).toFixed(2))}V${gy+2}H${n(P.x-P.rx)}Z" fill="url(#pg)"/>`;return s+rips(gy,1)}
function rips(gy,f){let s='';const cy=gy-P.h*.52,ry=P.h*.55;for(const r of rp)for(const q0 of[0,.22]){const u=(r.t-q0)/(1-q0);if(u<=0)continue;const m=min(2+r.r*u**.7,max(2,P.rx-abs(r.x-P.x))),h=min(ry*.75,m*.24);s+=`<path d="M${n(r.x-m)} ${n(cy)}A${n(m)} ${n(h)} 0 0 ${f?0:1} ${n(r.x+m)} ${n(cy)}" fill="none" stroke="#EFF9FD" stroke-width="${(.9*(1-u)+.2).toFixed(2)}" opacity="${((1-u)*r.a).toFixed(2)}"/>`}return s}
const ground=gy=>{let s='',p=null,d='',al=0,c=0;const fl=()=>{if(d)s+=`<path d="${d}" fill="none" stroke="#7FB2CC" stroke-width="1.8" stroke-linecap="round" opacity="${(.62*al/max(1,c)).toFixed(2)}"/>`;d='';al=c=0;p=null};for(const t of track){if(p&&(abs(t.x-p.x)>9||c>9)){const l=p;fl();if(abs(t.x-l.x)<=9){d=`M${n(l.x)} ${gy-.4}`;c=0}}d+=(d?'L':'M')+n(t.x)+' '+(gy-.4);al+=t.a*(1-t.t);c++;p=t}fl();for(const t of spots)s+=`<ellipse cx="${n(t.x)}" cy="${gy-.3}" rx="${n(t.r*(1-.4*t.t))}" ry=".9" fill="#7FB2CC" opacity="${(.55*(1-t.t)).toFixed(2)}"/>`;return s};
const air=gy=>{let a='',h='';for(const p of drops){if(p.t<p.w)continue;const vy=-(p.vy-G*p.t),v=hypot(p.vx,vy)||1,r=p.r,L=min(8,v*.012)*min(1.4,r),ux=p.vx/v,uy=vy/v,y=gy-p.y;a+=`M${n(p.x-ux*(L+r))} ${n(y-uy*(L+r))}L${(p.x+uy*r).toFixed(1)} ${(y-ux*r).toFixed(1)}A${r.toFixed(2)} ${r.toFixed(2)} 0 1 1 ${(p.x-uy*r).toFixed(1)} ${(y+ux*r).toFixed(1)}Z`;if(r>1)h+=`M${n(p.x-r*.25)} ${n(y-r*.3)}h.01`}
 return'<radialGradient id="mz"><stop offset="0" stop-color="#E6F4FA" stop-opacity=".7"/><stop offset="1" stop-color="#E6F4FA" stop-opacity="0"/></radialGradient>'+mist.map(p=>`<circle cx="${n(p.x)}" cy="${n(gy-p.y)}" r="${n(p.r*(.6+p.t/p.T))}" fill="url(#mz)" opacity="${(.5*(1-p.t/p.T)).toFixed(2)}"/>`).join('')+`<path d="${a}" fill="#9CCBE0" fill-opacity=".92" stroke="#EAF6FB" stroke-width=".35"/><path d="${h}" stroke="#fff" stroke-width=".9" stroke-linecap="round" opacity=".85"/>`};
// 贴在壳上的水膜：慢的时候裹一圈，快的时候只剩后下方一段
const coat=(R,v)=>{if(film<.04)return'';const d=v<0?-1:1,k=ez((abs(v)-60)/500),a1=mix(4.6,1.5,k)*mix(.6,1,film),A=[],B=[];for(let i=0;i<=22;i++){const u=i/22,a=u*a1,w=R+.6+mix(2.3,1.5,k)*film*sin(PI*min(1,u*1.05+.02))**.6;A.push([-d*sin(a)*w,cos(a)*w]);B.push([-d*sin(a)*(R-.4),cos(a)*(R-.4)])}const q=X=>X.map(p=>p[0].toFixed(2)+' '+p[1].toFixed(2)).join('L');return`<path d="M${q(A)}L${q(B.reverse())}Z" fill="#A9D4E6" fill-opacity=".8" stroke="#F1FAFD" stroke-width=".5"/>`};
const clear=()=>{eta.fill(0);vel.fill(0);cur=[];drops=[];mist=[];spots=[];track=[];rp=[];crowns=[];film=0;wetA=0;was=0;px=null};
// 水的阻力：越快越明显，每秒减掉几分之几
const drag=(x,v)=>D(x)>.6?K.drag*(D(x)/9)*(.35+abs(v)/650):0;
return{fill,feed,K,D,get dryT(){return P.h/(.06*K.dry)},surf,step,hit,sheet,pool,ground,air,coat,clear,drag,V0,set(o){Object.assign(P,o)},get P(){return P},get film(){return film},get wet(){return wetA},stat:()=>[cur.length,drops.length,mist.length,rp.length,film,max(...eta),min(...eta)],top:()=>max(0,...cur.filter(c=>c).map(c=>c.vy*c.t-G*c.t*c.t/2))}})();
