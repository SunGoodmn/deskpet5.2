// ================== 绿蚂蚱：侧面，朝右，y=0 是地面，连翅膀约 100 长 ==================
// 照稻蝗、蝗虫的结构：头 / 前胸背板（马鞍）/ 中后胸 / 腹部 8 节 / 前翅 / 后翅；
// 六条腿每条都分 基节-转节-腿节-胫节-跗节（3 小节）-爪和爪垫。每一段是单独的零件，姿势只给关节。
// 后腿：腿节粗，外面人字纹，纹尖朝膝盖（里面是羽状肌，一头连壳、一头连中间的筋）；胫节后缘两排小刺，末端有距。
const Hop=(()=>{const{sin,cos,PI,abs,min,max,hypot,atan2,acos,sqrt}=Math,n=v=>(+v).toFixed(2),mix=(a,b,u)=>a+(b-a)*u,DG=180/PI,cl=(v,a=0,b=1)=>min(b,max(a,v));
const SK={green:{B:'#8CBB48',D:'#6A9834',H:'#BEDC85',L:'#3C5A1E',F:'#6B8F3A',FL:'#36511C',W:'#A3B75E',WD:'#7F9342',V:'#6B7D36',BAND:'#5B3A24',BEL:'#D5DD9C',T:'#93BE52',TL:'#3C5A1E',E:'#7C4A2C',EL:'#3F2414',HW:'rgba(196,224,196,.55)'},
 brown:{B:'#B08F58',D:'#8C6E3E',H:'#D3BA86',L:'#4C3A1C',F:'#85693E',FL:'#44341A',W:'#B89D6B',WD:'#92794B',V:'#74603A',BAND:'#4A361D',BEL:'#C4A56C',T:'#A98A55',TL:'#4C3A1C',E:'#5C4024',EL:'#2C1E10',HW:'rgba(222,208,176,.55)'}};
function sp(p,close=true,k=.17){const N=p.length,g=i=>close?p[(i+N)%N]:p[max(0,min(N-1,i))];let d=`M${n(p[0][0])} ${n(p[0][1])}`;for(let i=0;i<(close?N:N-1);i++){const a=g(i-1),b=g(i),c=g(i+1),e=g(i+2);d+=`C${n(b[0]+(c[0]-a[0])*k)} ${n(b[1]+(c[1]-a[1])*k)} ${n(c[0]-(e[0]-b[0])*k)} ${n(c[1]-(e[1]-b[1])*k)} ${n(c[0])} ${n(c[1])}`}return d+(close?'Z':'')}
// 一节：A→B，U 是上侧半宽，V 是下侧半宽
function seg(a,b,U,V=U){const dx=b[0]-a[0],dy=b[1]-a[1],l=hypot(dx,dy)||1,ux=dx/l,uy=dy/l,A=[],B=[],m=U.length-1;for(let i=0;i<=m;i++){const u=i/m,x=a[0]+dx*u,y=a[1]+dy*u;A.push([x+uy*U[i],y-ux*U[i]]);B.unshift([x-uy*V[i],y+ux*V[i]])}return sp([...A,[b[0]+ux*(U[m]+V[m])*.42,b[1]+uy*(U[m]+V[m])*.42],...B,[a[0]-ux*(U[0]+V[0])*.42,a[1]-uy*(U[0]+V[0])*.42]])}
const rot=(p,a)=>{const c=cos(a/DG),s=sin(a/DG);return[p[0]*c-p[1]*s,p[0]*s+p[1]*c]};
// 够不着就把两节一起拉直指过去，不拉长
const ik=(a,c,l,m,sg)=>{const dx=c[0]-a[0],dy=c[1]-a[1],d=cl(hypot(dx,dy),abs(l-m)+.6,(l+m)*.999),t=acos(cl((l*l+d*d-m*m)/(2*l*d),-1,1))*sg,b=atan2(dy,dx),k=[a[0]+cos(b+t)*l,a[1]+sin(b+t)*l],q=[a[0]+cos(b)*d,a[1]+sin(b)*d];return[k,q]};
const LEN={hf:43,ht:38,ff:13,ft:13.5,mf:14,mt:14.5};
// 静止姿势：x y 身子位置，rot 抬头为负；hk/mk/fk 三对腿的脚跟落点；ta 跗节朝向
const REST=()=>({x:0,y:-21,rot:-7,head:0,ant:[-34,-52],antc:14,hind:[-24,-1.7],hta:183,mid:[3,-1.4],mta:176,front:[37,-1.4],fta:4,wing:0,hw:0,abd:0,palp:0,jaw:0,far:5});
const POSE={
 rest:{},
 // 起跳前：胫节整个折进腿节下面，扣住，身子压低
 cock:{y:-15.5,rot:-13,hind:[-3,-2],hta:184,mid:[5,-1.4],front:[38,-1.4],ant:[-22,-36]},
 // 蹬出去：后腿一条线绷直，前中腿收起来
 leap:{x:6,y:-65,rot:-36,hind:[-53.5,-10.5],hta:142,mid:[6,-49],mta:200,front:[36,-73],fta:60,ant:[-10,-22],antc:4,far:3},
 // 飞：前翅抬起，后翅像折扇打开，后腿往后收
 fly:{x:0,y:-46,rot:-10,hind:[-52,-34],hta:176,mid:[-6,-33],mta:186,front:[32,-34],fta:120,wing:58,hw:1,ant:[-18,-34],far:3},
 // 啃：头低下去，前脚抱着叶边
 eat:{y:-20,rot:2,head:16,front:[47,-9],fta:-40,ant:[-24,-44],jaw:1,palp:1}};
let uid=0;
function parts(o={}){const s={...SK[o.skin||'green'],...(o.col||{})},q={...REST(),...(POSE[o.pose]||{}),...(o.q||{})},id=o.id||'hp'+(uid++),L=[],add=(k,name,svg,c)=>L.push({k,name,svg,c});
 const W=p=>{const r=rot(p,q.rot);return[r[0]+q.x,r[1]+q.y]},TB=`translate(${n(q.x)} ${n(q.y)}) rotate(${n(q.rot)})`,g=(t,b)=>`<g transform="${t}">${b}</g>`,P=(d,f,l,w=1.1,x='')=>`<path d="${d}" fill="${f}" stroke="${l}" stroke-width="${w}" stroke-linejoin="round" ${x}/>`;
 // ---------- 跗节：三小节 + 两只爪 + 爪垫 ----------
 const tarsus=(p,a,k,c,l,flip)=>{const S=[[0,4.6*k],[4.6*k,7*k],[7*k,12*k]];let r='';S.forEach(([x0,x1],i)=>{r+=P(seg([x0,0],[x1-.3,0],[1*k,.95*k,.8*k],[1.1*k,1.35*k,(i==2?.8:1.25)*k]),c,l,.75)});r+=`<path d="M${n(12*k)} -.2Q${n(14*k)} ${n(-1.5*k)} ${n(15*k)} ${n(.9*k)}M${n(12*k)} 0Q${n(13.4*k)} ${n(-.2*k)} ${n(14*k)} ${n(1.3*k)}" fill="none" stroke="${l}" stroke-width=".8" stroke-linecap="round"/><ellipse cx="${n(12.9*k)}" cy="${n(.7*k)}" rx="${n(1.1*k)}" ry="${n(.7*k)}" fill="${s.H}" stroke="${l}" stroke-width=".5"/>`;return g(`translate(${n(p[0])} ${n(p[1])}) rotate(${n(a)}) scale(1 ${flip})`,r)};
 // ---------- 前腿、中腿 ----------
 const small=(k,name,cx,ank,ta,l1,l2,sg,far)=>{const c=far?s.F:s.B,l=far?s.FL:s.L,ox=far?q.far:0,a=W([cx[0]+ox*.6,cx[1]-(far?1:0)]),tr=[a[0]+(sg>0?-1:1)*.6,a[1]+3.2],[kn,an]=ik(tr,[ank[0]+ox,ank[1]],l1,l2,sg);
  add(k+'c',name+'基节',P(seg([a[0],a[1]-1.6],[tr[0],tr[1]-.6],[2.7,2.9,2]),far?s.F:s.D,l,.95)+P(seg([tr[0],tr[1]-.4],[mix(tr[0],kn[0],.12),mix(tr[1],kn[1],.12)],[1.7,1.6]),c,l,.8),tr);
  add(k+'f',name+'腿节',P(seg(tr,kn,[1.5,2,1.9,1.5,1.55]),c,l,.95),kn);
  let spn='';for(let i=0;i<5;i++){const u=.4+i*.12,x=mix(kn[0],an[0],u),y=mix(kn[1],an[1],u),b=atan2(an[1]-kn[1],an[0]-kn[0])+(ta>90&&ta<270?1:-1)*.9;spn+=`M${n(x)} ${n(y)}l${n(cos(b)*2)} ${n(sin(b)*2)}`}
  add(k+'t',name+'胫节',`<path d="${spn}" stroke="${l}" stroke-width=".55" stroke-linecap="round" fill="none"/>`+P(seg(kn,an,[1.45,1.15,1,1.05]),c,l,.9),an);
  add(k+'s',name+'跗节',tarsus(an,ta,.62,c,l,ta>90&&ta<270?-1:1),an)};
 // ---------- 后腿 ----------
 const hind=far=>{const c=far?s.F:s.B,l=far?s.FL:s.L,k=far?'H':'h',nm=far?'远侧后腿':'后腿',ox=far?q.far+1:0,h=W([1+ox,3-(far?1:0)]),[kn,an]=ik(h,[((far&&q.F?.hind)||q.hind)[0]+ox,((far&&q.F?.hind)||q.hind)[1]-(far?1:0)],LEN.hf,LEN.ht,1),dx=kn[0]-h[0],dy=kn[1]-h[1],A=atan2(dy,dx),F=(u,v)=>{const x=u*LEN.hf;return[h[0]+cos(A)*x+sin(A)*v,h[1]+sin(A)*x-cos(A)*v]};
  // 腿节朝后，局部的“上”跟着翻过来
  const U=[2.6,5.4,6.1,5.4,3.9,2.5,1.9,2.5],V=[2.8,4.7,5,4.2,3,2,1.7,2.7],fl=dx<0?-1:1,UU=fl<0?V:U,VV=fl<0?U:V;
  add(k+'c',nm+'基节',P(seg([h[0]+2.4,h[1]-2.6],[h[0]-.4,h[1]+1.2],[3.4,4,3]),far?s.F:s.D,l,.95),h);
  let rib='';if(!far)for(let i=0;i<10;i++){const u=.13+i*.066,w=1-abs(u-.32)*.95,a=F(u,3.7*w),m=F(u+.055,0),b=F(u,-3.5*w);rib+=`M${n(a[0])} ${n(a[1])}L${n(m[0])} ${n(m[1])}L${n(b[0])} ${n(b[1])}`}
  const e1=[],e2=[];for(let i=0;i<=8;i++){const u=.08+i*.1,w=(u<.3?mix(.72,1,u/.3):mix(1,.36,(u-.3)/.58));e1.push(F(u,4.1*w));e2.push(F(u,-3.9*w))}
  add(k+'f',nm+'腿节',P(seg(h,kn,UU,VV),c,l,1.1)+(far?'':`<path d="${sp([...e1,...e2.slice().reverse()],true,.12)}" fill="${s.H}" opacity=".6"/><path d="${rib}" fill="none" stroke="${s.D}" stroke-width=".95" stroke-linecap="round" stroke-linejoin="round"/><path d="${sp(e1,false)}${sp(e2,false)}" fill="none" stroke="${s.D}" stroke-width=".7"/>`)+`<path d="${seg(F(.93,0),F(1.03,0),[2,2.6,2.3],[1.9,2.6,2.3])}" fill="${s.BAND}" stroke="${l}" stroke-width=".7" opacity="${far?.7:.92}"/>`,kn);
  const tx=an[0]-kn[0],ty=an[1]-kn[1],B=atan2(ty,tx),G=(u,v)=>[kn[0]+tx*u-sin(B)*v,kn[1]+ty*u+cos(B)*v],out=((kn[0]-h[0])*-(ty)+(kn[1]-h[1])*tx)>0?1:-1;let sn='',tip='';for(let i=0;i<10;i++){const u=.26+i*.071,a=G(u,out*1),b=G(u+.045,out*4),m=G(u+.028,out*2.9);sn+=`M${n(a[0])} ${n(a[1])}L${n(b[0])} ${n(b[1])}`;tip+=`M${n(m[0])} ${n(m[1])}L${n(b[0])} ${n(b[1])}`}
  const spur=[[.985,3.2,.03],[.985,-2,.03],[.99,2,.05]].map(([u,v,e])=>{const a=G(u,out*v*.3),b=G(u+e,out*v);return`M${n(a[0])} ${n(a[1])}L${n(b[0])} ${n(b[1])}`}).join('');
  add(k+'t',nm+'胫节',`<path d="${sn}" stroke="${far?s.FL:s.TL}" stroke-width="1" stroke-linecap="round"/><path d="${tip}" stroke="#1E1710" stroke-width=".9" stroke-linecap="round"/>`+P(seg(kn,an,[1.9,1.5,1.25,1.2,1.35,1.75]),far?s.F:s.T,far?s.FL:s.TL,.95)+(far?'':P(seg(G(-.01,0),G(.09,0),[1.7,1.75,1.45]),s.BAND,s.TL,.6))+`<path d="${spur}" stroke="#2A1D12" stroke-width="1" stroke-linecap="round"/>`,an);
  add(k+'s',nm+'跗节',tarsus(an,q.hta,1,far?s.F:s.T,far?s.FL:s.TL,cos(q.hta/DG)<0?-1:1),an)};
 // ---------- 触角：24 小节 ----------
 const HP=[31.5,-4.5],HR=p=>{const r=rot([p[0]-HP[0],p[1]-HP[1]],q.head);return W([r[0]+HP[0],r[1]+HP[1]])};
 const ant=(i,far)=>{const a0=HR([42.6-(far?1:0),-9.2]),m=24;let x=a0[0],y=a0[1],a=(q.ant[i]+q.rot+q.head)/DG;let r='';for(let j=0;j<m;j++){const l=j==0?2:j==1?1.2:1.18,w=j==0?1.5:j==1?1.25:mix(.98,.6,j/m),x1=x+cos(a)*l,y1=y+sin(a)*l;r+=`<path d="M${n(x)} ${n(y)}L${n(x1-cos(a)*.16)} ${n(y1-sin(a)*.16)}" stroke-width="${n(w*2*.62)}"/>`;x=x1;y=y1;a+=q.antc/DG/m*(1+j/m)}return[`<g fill="none" stroke="${far?s.FL:s.BAND}" stroke-linecap="butt">${r}</g>`,[x,y]]};
 // ================== 从里到外 ==================
 {const a=ant(1,1);add('A','远侧触角',a[0],a[1])}
 hind(1);small('M','远侧中腿',[15,8],q.F?.mid||q.mid,q.mta,LEN.mf,LEN.mt,1,1);small('F','远侧前腿',[26,6],q.F?.front||q.front,q.fta,LEN.ff,LEN.ft,-1,1);
 // 后翅：折扇。平时整个收在前翅底下，打开才画
 if(q.hw>.02||o.all){const u=o.all?1:q.hw,H0=[13,-9],R=[],m=13,a0=-176,a1=mix(-172,-84,u);for(let i=0;i<=m;i++){const t=i/m,a=mix(a0,a1,t),l=mix(56,47,t)*(1-.05*(i%2))*(t<.12?mix(.94,1,t/.12):1);R.push([H0[0]+cos(a/DG)*l,H0[1]+sin(a/DG)*l])}let d=`M${H0[0]} ${H0[1]}`,v='';R.forEach((p,i)=>{d+=i?`Q${n((R[i-1][0]+p[0])/2+ (p[0]-H0[0])*.03)} ${n((R[i-1][1]+p[1])/2+(p[1]-H0[1])*.03)} ${n(p[0])} ${n(p[1])}`:`L${n(p[0])} ${n(p[1])}`;v+=`M${H0[0]} ${H0[1]}L${n(p[0])} ${n(p[1])}`});for(const f of[.45,.7,.88])v+='M'+R.map(p=>`${n(mix(H0[0],p[0],f))} ${n(mix(H0[1],p[1],f))}`).join('L');add('w2','后翅',g(TB,P(d+'Z',s.HW,s.V,.9)+`<path d="${v}" fill="none" stroke="${s.V}" stroke-width=".45" opacity=".8"/>`),W([-20,-36]))}
 const wing=(far)=>{const w=far?[14,-9.5]:[14.5,-8.5],D=sp([[17,-10.4],[10,-12.2],[-6,-12],[-26,-9.6],[-42,-6.6],[-49.5,-3.4],[-50,-1],[-44,.6],[-26,1],[-8,.8],[6,-.6],[15,-4.2]],true,.15),v=['M15 -8.6C2 -9.6 -22 -7.4 -46 -4','M14 -7.2C2 -6.4 -20 -4.6 -47 -2.4','M13 -5.8C4 -3.6 -14 -1.9 -42 -.6','M4 -10.8C-10 -10.6 -26 -8.6 -42 -5.8'].map(x=>`<path d="${x}"/>`).join('');let c='';for(let i=0;i<17;i++){const x=6-i*2.9;c+=`M${n(x)} ${n(-9.2+i*.33)}l-1 ${n(3.1-i*.07)}M${n(x-1.4)} ${n(-5.4+i*.18)}l-.8 ${n(3-i*.07)}`}
  const T=`${TB} rotate(${n((far?q.wing*1.12:q.wing))} ${w[0]} ${w[1]})`;return g(T,P(D,far?s.F:s.W,far?s.FL:s.L,1.05)+(far?'':`<path d="M15 -4.2C4 -.6 -26 1 -44 .6L-50 -1C-30 -1.6 0 -2.6 15 -7Z" fill="${s.WD}" opacity=".65"/><g fill="none" stroke="${s.V}" stroke-width=".6">${v}<path d="${c}" stroke-width=".32"/></g>`))};
 if(q.wing>3||o.all)add('W','远侧前翅',wing(1),W([-20,-24]));
 // 腹部：八节，一节一块背板，下面一块腹板；第一节上有耳朵（鼓膜）
 const ab=[];{const X=[4,-2,-7.6,-13,-18.2,-23.2,-28,-32.4,-36.4],T=[-7,-7.6,-7.4,-6.8,-6,-5,-3.9,-2.7,-1.6],Bt=[8.6,8.4,7.9,7.2,6.4,5.6,4.8,4,3.2];let r='';const cu=i=>q.abd*i*i*.12;
  r+=P(sp([[-34.5,-1.4],[-39,-2.6+cu(8)],[-42.6,-1.6+cu(9)],[-39.5,.6+cu(8)],[-43,2.6+cu(9)],[-38.6,3.6+cu(8)],[-34.5,3.2+cu(7)]],true,.12),s.D,s.L,.9);
  for(let i=7;i>=0;i--){const x0=X[i],x1=X[i+1]-1.1,y0=T[i]+cu(i),y1=T[i+1]+cu(i+1),b0=Bt[i]+cu(i),b1=Bt[i+1]+cu(i+1);r+=P(`M${x0} ${n(y0)}L${n(x1)} ${n(y1)}Q${n(x1-1)} ${n((y1+b1)/2)} ${n(x1)} ${n(b1)}L${x0} ${n(b0)}Z`,s.B,s.L,.95)+`<path d="M${x0} ${n(b0-3.2)}L${n(x1-.4)} ${n(b1-2.8)}L${n(x1)} ${n(b1)}L${x0} ${n(b0)}Z" fill="${s.BEL}"/><path d="M${x0-.4} ${n(b0-3.2)}L${n(x1-.4)} ${n(b1-2.8)}" stroke="${s.D}" stroke-width=".6"/><path d="M${n(x1+1.5)} ${n(y1+1)}L${n(x1+.9)} ${n(b1-3.4)}" stroke="${s.D}" stroke-width="1.2" opacity=".55"/><circle cx="${n(x0-2.2)}" cy="${n(b0-4.6)}" r=".55" fill="${s.L}"/>`;r+=`<path d="M${x0} ${n(y0)}L${n(x1)} ${n(y1)}Q${n(x1-1)} ${n((y1+b1)/2)} ${n(x1)} ${n(b1)}L${x0} ${n(b0)}Z" fill="none" stroke="${s.L}" stroke-width=".95" stroke-linejoin="round"/>`}
  r+=`<ellipse cx="0" cy="-1.6" rx="1.8" ry="2.5" fill="${s.BEL}" stroke="${s.L}" stroke-width=".7"/>`;add('ab','腹部',g(TB,r),W([-24,2]))}
 // 中胸、后胸：两块侧板，斜缝
 add('th','中后胸',g(TB,P(sp([[24,-8],[14,-9],[4,-8],[-1,-3],[-1,5],[4,9.6],[14,10.6],[23,9.6],[27,3]],true,.15),s.B,s.L,1.05)+`<path d="M0 9C8 10.8 18 10.8 24.4 8.6L23 9.6C16 11 8 10.8 3 9.6Z" fill="${s.BEL}" stroke="${s.L}" stroke-width=".7"/><path d="M8 -8C8.6 -2 11 4 15 10M17 -8.6C17 -3 19 4 22.6 9.4M3 -7C3 -1 5 4 8 9" fill="none" stroke="${s.D}" stroke-width=".95"/><circle cx="13.2" cy="-1.4" r=".7" fill="${s.L}"/>`),W([12,4]));
 add('w1','前翅',wing(0),W([-20,-6]));
 // 前胸背板：马鞍，三条横沟
 const PR=sp([[33.4,-11],[27,-13],[19,-13.4],[12.4,-12.4],[9.4,-9.6],[12.6,-6.6],[15.6,-1.6],[17.6,4],[21.6,6.6],[28,6.2],[32.4,4],[34.2,-3]],true,.14);
 add('pr','前胸背板',g(TB,`<defs><clipPath id="${id}p"><path d="${PR}"/></clipPath></defs>`+P(PR,s.B,s.L,1.15)+`<g clip-path="url(#${id}p)"><path d="M36 -8.6C28 -9.6 20 -9.4 8 -8.4L10 -5C20 -5.6 28 -5.4 36 -4.4Z" fill="${s.BAND}"/><path d="M14 -4C22 -4.6 28 -4.2 36 -3L36 9L14 9Z" fill="${s.D}" opacity=".32"/><path d="M36 -11.2C27 -12.2 18 -12.4 10 -11" fill="none" stroke="${s.H}" stroke-width="1.3"/><path d="M28.6 -13.4C27.6 -9 27.8 -4 29.4 1M23.8 -13.8C22.8 -8.6 23 -3 24.4 2.6M18.6 -13.8C17.6 -9 17.8 -5 19 -1" fill="none" stroke="${s.L}" stroke-width=".85" stroke-linecap="round"/></g><path d="${PR}" fill="none" stroke="${s.L}" stroke-width="1.15"/>`),W([22,-5]));
 // 头：能绕脖子转。脸往后斜；大复眼、三只单眼、上唇、大颚、下颚须
 {const HD=sp([[31,-10.6],[36,-13],[41.6,-13.2],[44.4,-10.8],[44.2,-6.4],[42.4,1],[39.6,6.6],[35.6,6.8],[31.6,3.4],[30,-3]],true,.16),t=`${TB} rotate(${n(q.head)} ${HP[0]} ${HP[1]})`,pj=q.jaw*9,pp=q.palp*12;
 add('pa','下颚须',g(t,`<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M35.6 5.6L${n(34.4-pp*.05)} 9.4L${n(37-pp*.06)} 11.8L${n(39.6)} 12.6M38 6L38.2 9L40.6 10.6" stroke="${s.L}" stroke-width="2.3"/><path d="M35.6 5.6L${n(34.4-pp*.05)} 9.4L${n(37-pp*.06)} 11.8L${n(39.6)} 12.6M38 6L38.2 9L40.6 10.6" stroke="${s.H}" stroke-width="1.1"/></g>`),HR([37,11]));
 add('ja','大颚',g(`${t} rotate(${n(pj)} 35.4 3)`,P(sp([[34,2],[38.6,2.4],[40.6,5.4],[40,8.4],[36.6,8.6],[34,6]],true,.15),'#7A5330','#3A2412',.8)),HR([37.5,6]));
 add('hd','头',g(t,`<defs><clipPath id="${id}h"><path d="${HD}"/></clipPath></defs>`+P(HD,s.B,s.L,1.15)+`<g clip-path="url(#${id}h)"><path d="M28 -9.6L36 -9L36 -4L28 -4Z" fill="${s.BAND}"/><path d="M28 -1C33 0 38 4 40 9L28 10Z" fill="${s.D}" opacity=".35"/><path d="M42.4 -10C42.6 -5 41 1 38.6 6" fill="none" stroke="${s.H}" stroke-width="1.5"/></g><path d="M37.4 .4L36.4 6.4M31.8 -1L34.6 5.4" fill="none" stroke="${s.D}" stroke-width=".85" stroke-linecap="round"/>`+P(sp([[38.6,3.4],[42,2.4],[41.4,5.8],[39.6,8.6],[37.6,7.8]],true,.15),s.H,s.L,.8)+`<path d="${HD}" fill="none" stroke="${s.L}" stroke-width="1.15"/><circle cx="43" cy="-10.7" r=".75" fill="#F2E7B8" stroke="${s.L}" stroke-width=".4"/>`),HR([36,-2]));
 add('ey','复眼',g(t,`<ellipse cx="38.4" cy="-7.2" rx="3.5" ry="4.7" fill="${s.E}" stroke="${s.EL}" stroke-width="1" transform="rotate(-8 38.4 -7.2)"/><path d="M36.6 -10.2C35.8 -7.6 36 -5.4 37 -3.6M38.2 -11.2C37.4 -8 37.6 -5 38.6 -2.8M40 -10.6C39.4 -8 39.6 -5.4 40.2 -3.6" fill="none" stroke="${s.EL}" stroke-width=".5" opacity=".6"/><ellipse cx="39.6" cy="-9.3" rx="1.1" ry="1.5" fill="#fff" opacity=".92"/>`),HR([38.4,-7]))}
 {const a=ant(0,0);add('a','触角',a[0],a[1])}
 small('m','中腿',[14,8.4],q.mid,q.mta,LEN.mf,LEN.mt,1,0);small('f','前腿',[25.4,6],q.front,q.fta,LEN.ff,LEN.ft,-1,0);hind(0);
 return L}
// behind：骑在叶边上，另一侧的腿在叶子背后，叶边以下看不见
const svg=o=>{const L=parts(o);if(!o.behind)return L.map(p=>p.svg).join('');const f=p=>/^[HMF]/.test(p.k),id=(o.id||'hp')+'bk';return`<clipPath id="${id}"><rect x="-300" y="-300" width="600" height="301"/></clipPath><g clip-path="url(#${id})">${L.filter(f).map(p=>p.svg).join('')}</g>`+L.filter(p=>!f(p)).map(p=>p.svg).join('')};
return{parts,svg,POSE,REST,SK,LEN}})();
if(typeof module!='undefined')module.exports=Hop;
