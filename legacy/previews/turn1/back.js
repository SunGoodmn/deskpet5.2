const Crow2=(()=>{const D='#2F364B',W='#434D6B',R='#66729A',B='#23262F',L='#A08A78',{sin,cos,PI}=Math,DEG=180/PI,cl=u=>Math.max(0,Math.min(1,u)),ease=u=>{u=cl(u);return u*u*(3-2*u)},mix=(a,b,u)=>a+(b-a)*u,F=v=>(+v).toFixed(1);
const PAL={top:{p:'#283046',s:'#333C56',t:'#3B4562',g:'#434E6E',m:'#4C587B',l:'#566388',e:'#65729B'},bot:{p:'#444D66',s:'#4B5570',t:'#414A63',g:'#363F58',m:'#30384F',l:'#2B3247',e:'#6C789C'},ftop:{p:'#1F2536',s:'#272E43',t:'#2D354C',g:'#333C56',m:'#3A4461',l:'#414C6B',e:'#4C587A'},fbot:{p:'#333B50',s:'#394259',t:'#323A50',g:'#2A3146',m:'#262C3F',l:'#222838',e:'#525D7C'}};
const lp=(p,z,u)=>[mix(p[0],z[0],u),mix(p[1],z[1],u)],at=(p,a,l)=>[p[0]+cos(a/DEG)*l,p[1]-sin(a/DEG)*l];
function fe(x,y,a,L,w,bend,c,e,o={}){const r=a/DEG,d=[cos(r),-sin(r)],p=[-d[1],d[0]],b=-bend/100,P=(l,t)=>F(x+d[0]*L*l+p[0]*(w*t+b*l*l*L))+' '+F(y+d[1]*L*l+p[1]*(w*t+b*l*l*L)),k=o.sharp?.36:.5;
 return`<path d="M${P(0,-.28)}C${P(.28,-.52)} ${P(.78,-.58)} ${P(.95,-.26)}Q${P(1.03,0)} ${P(.95,.24)}C${P(.8,k)} ${P(.3,.5)} ${P(0,.28)}Z" fill="${c}" stroke="${e}" stroke-width=".9" stroke-linejoin="round"/>`+(o.vane?`<path d="M${P(.02,0)}Q${P(.5,.02)} ${P(1,0)}Q${P(.99,.16)} ${P(.95,.24)}C${P(.8,k)} ${P(.3,.5)} ${P(0,.28)}Z" fill="${o.vane}"/>`:'')+(o.shaft?`<path d="M${P(.06,0)}Q${P(.5,0)} ${P(.95,0)}" fill="none" stroke="${e}" stroke-width=".8" opacity=".75"/>`:'')}
const WF={s:[25,-82],a1:-80,l1:30,a2:-98,l2:16,hA:-97,hl:9,out:-91,inn:-100,pl:.33,wr:.72,A0:-88,A1:-94,L:33,ds:1,fs:.35,bd:0,pw:.8},
 WO={s:[17,-80],a1:-28,l1:36,a2:9,l2:47,hA:26,hl:30,out:34,inn:-47,pl:.97,wr:1.12,A0:-97,A1:-56,L:48.6,ds:0,fs:1,bd:11,pw:1},
 WM={s:[27,-81],a1:-60.6,l1:36.7,a2:-153.4,l2:31.3,hA:-184,hl:8,out:-172,inn:-198,pl:.35,wr:.42,A0:-70,A1:-97,L:42,ds:1,fs:-1,bd:-5,pw:.62};

const wl=(a,b,u)=>{const o={};for(const k in a)o[k]=Array.isArray(a[k])?lp(a[k],b[k],u):mix(a[k],b[k],u);return o},short=(o,k)=>{o.pl*=k;o.L*=mix(1,k,.45);return o};
function wing(w){const c3=(a,b)=>{const p=v=>[1,3,5].map(i=>parseInt(v.slice(i,i+2),16)),A=p(a),B1=p(b);return`rgb(${A.map((v,i)=>mix(v,B1[i],w.tp??w.ds)|0)})`},C={};for(const k of['p','s','t','g','m','l','e'])C[k]=c3(PAL.bot[k],PAL.top[k]);const E=C.e,s0=w.s,el=at(s0,w.a1,w.l1),wr=at(el,w.a2,w.l2),ti=at(wr,w.hA,w.hl),PL=[70,75,82,90,98,106,112,113,106,90],V2='rgba(18,22,36,.17)',sA=u=>mix(w.A0,w.A1,Math.pow(u,1.1)),sL=u=>w.L*mix(1,w.wr,u);let o='';
 for(let i=0;i<4;i++){const u=i/4,p=lp(s0,el,.25+u*.75);o+=fe(...p,mix(w.A0-7,w.A0,u),w.L*mix(.72,.98,u),14,-2,C.t,E,{shaft:1,vane:V2})}
 for(let i=0;i<9;i++){const u=(i+.4)/9,p=lp(el,wr,u);o+=fe(...p,sA(u),sL(u),mix(15,12.5,w.ds),mix(-3,5,u)*(1-w.ds),i%2?C.s:C.t,E,{shaft:1,vane:V2})}
 for(let i=0;i<10;i++){const u=i/9,p=lp(wr,ti,.02+u*.95);o+=fe(...p,mix(w.inn,w.out,Math.pow(u,.92)),PL[i]*w.pl,mix(17,12.5,u)*w.pw,w.bd*mix(.9,.8,u),i%2?C.p:C.s,E,{shaft:1,vane:V2,sharp:u>.45})}
 const cs=mix(1,.62,w.ds);for(let i=0;i<9;i++){const u=i/8,p=lp(wr,ti,u*.95);o+=fe(...p,mix(w.inn,w.out,Math.pow(u,.92)),mix(35,33,u)*mix(.35,1,w.pl),13*w.pw,w.bd*.5,C.g,E,{vane:V2})}
 for(let i=0;i<11;i++){const u=(i+.3)/11,q1=(u-.35)/.65,p=u<.35?lp(s0,el,.2+u/.35*.8):lp(el,wr,q1);o+=fe(...p,u<.35?w.A0-4:sA(q1),32*cs*(u<.35?1:mix(1,w.wr,q1)),13,0,C.g,E,{vane:V2})}
 for(let i=0;i<9;i++){const u=i/8,p=lp(wr,ti,u*.9);o+=fe(...p,mix(w.inn+4,w.out-2,Math.pow(u,.92)),20*mix(.4,1,w.pl),11*w.pw,0,C.m,E)}
 for(let i=0;i<12;i++){const u=(i+.3)/12,q1=(u-.35)/.65,p=u<.35?lp(s0,el,.15+u/.35*.85):lp(el,wr,q1);o+=fe(...p,u<.35?w.A0-4:sA(q1)+3,20*cs*(u<.35?1:mix(1,w.wr,q1)),11.5,0,C.m,E)}
 // 手臂：沿骨头的一条，两边留出厚度
 const n0=a=>[-sin(a/DEG),-cos(a/DEG)],up=(p,a,k)=>{const v=n0(a);return[p[0]+v[0]*k,p[1]+v[1]*k]},pt=p=>F(p[0])+' '+F(p[1]),th=mix(9,8,w.ds),hm=(w.a2+w.hA)/2,em=(w.a1+w.a2)/2,ed=k=>[up(s0,w.a1,k*th*1.1),up(lp(s0,el,.5),w.a1,k*th*1.25),up(el,em,k*th*1.2),up(lp(el,wr,.5),w.a2,k*th),up(wr,hm,k*th*.85),up(ti,w.hA,k*4)],sm2=(P,first)=>{let d=(first?'M':'L')+pt(P[0]);for(let i=1;i<P.length-1;i++)d+=`Q${pt(P[i])} ${pt(lp(P[i],P[i+1],.5))}`;return d+'L'+pt(P[P.length-1])};
 const web=Math.max(0,w.fs)*(w.tp?1:1-w.ds);if(web>.05){const m=lp(s0,wr,.5),t=lp(m,el,mix(1,.3,web));o+=`<path d="M${pt(s0)}Q${pt(up(t,w.a2,4))} ${pt(up(wr,hm,6))}L${pt(el)}Z" fill="${C.l}" stroke="${E}" stroke-width="1.2" stroke-linejoin="round"/>`}
 o+=`<path d="${sm2(ed(1),1)}Q${pt(at(ti,w.hA,5))} ${pt(ed(-1)[5])}${sm2(ed(-1).reverse(),0)}Z" fill="${C.l}" stroke="${E}" stroke-width="1.2" stroke-linejoin="round"/>`;
 let sc='';for(const[A,B1,a,N]of[[s0,el,w.a1,4],[el,wr,w.a2,5]])for(let i=0;i<N;i++){const p=lp(A,B1,(i+.5)/N);for(const k of[-4,2.4])sc+=`M${F(p[0]-3.3+k*.4)} ${F(p[1]-1.3+k)}q3.3 4.6 6.6 0`}
 return o+`<path d="${sc}" fill="none" stroke="${E}" stroke-width=".9" stroke-linecap="round" opacity=".7"/>`}

// 乌鸦背面。原点在两肩之间往下，坐标和正面那张一样：头心 (0,-116)，屁股 y≈-22
const WB={...WO,ds:1,tp:1};
// 收着的翅膀：盖在背上，翅尖搭在尾根，两边几乎碰到
function foldB(k,o1=0){const C=PAL.top,E=C.e,V2='rgba(12,15,26,.18)',A=a=>k>0?a:180-a,g=(x,y,a,L,w,b,c,s)=>fe(k*x,y,A(a),L,w,k*b,c,E,s);let o='';const t=o1*16;
 for(let i=0;i<6;i++)o+=g(30-i*1.3+t*.5,-56+i*2,-104+i*2.1+t,63-i*4.4,9,-6,i%2?C.p:C.s,{shaft:1,vane:V2,sharp:1});
 for(let i=0;i<6;i++)o+=g(29-i*3.4+t*.4,-66+i*1.4,-98-i*1.2+t*.7,50-i*1.6,11.5,-4,i%2?C.s:C.t,{shaft:1,vane:V2});
 for(let i=0;i<3;i++)o+=g(14-i*4.4,-64,-91-i*1.2,44-i*5,12.5,0,C.t,{shaft:1,vane:V2});
 for(let i=0;i<6;i++)o+=g(31-i*4.4+t*.3,-72+i*.8,-93-i*.4+t*.5,27,11.5,-1,C.g,{vane:V2});
 for(let i=0;i<6;i++)o+=g(31-i*4.6+t*.2,-80+i*.4,-92-i*.3+t*.3,20,11,-1,C.m,{});
 return o}
// 肩背的小羽片，越往下越大
function mantle(){let o='',s='';o+=`<path d="M0 -104C15 -104 29 -96 33 -82C35 -72 31 -66 24 -64C16 -60 8 -56 0 -50C-8 -56 -16 -60 -24 -64C-31 -66 -35 -72 -33 -82C-29 -96 -15 -104 0 -104Z" fill="${PAL.top.l}" stroke="${PAL.top.e}" stroke-width="1.1"/>`;
 for(let r=0;r<5;r++){const y=-91+r*8.4,w=[21,24,20,13,5][r],N=[5,6,5,4,2][r];for(let i=0;i<N;i++){const x=mix(-w,w,i/(N-1));s+=`M${F(x-4)} ${F(y-2.4)}Q${F(x)} ${F(y+4.4)} ${F(x+4)} ${F(y-2.4)}`}}return o+`<path d="${s}" fill="none" stroke="${PAL.top.e}" stroke-width="1" stroke-linecap="round" opacity=".75"/>`}
// 尾巴：n 收拢程度（度），L 看上去多长（往巢那边弯就短），hk 尖上往里勾
function tailB(sp,L,hk=0,sw=0){let o='';for(const i of[0,8,1,7,2,6,3,5,4]){const v=(i-4)/4;o+=fe(v*6.5,-30,-90+v*sp/2+sw,L-5*v*v,12.5,v*hk,i%2?'#232A3D':'#283046',PAL.top.e,{shaft:1})}return o}
// 一只脚。q 脚掌位置，a 朝向，op 张开 0..1（1 全张、爪伸直；0 扣住）
function footB(k,hip,q,a,op){const st=(d,w,c)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`,m=lp(hip,q,.5),kn=[m[0]+k*5,m[1]+4],leg=`M${F(hip[0])} ${F(hip[1])}Q${F(kn[0])} ${F(kn[1])} ${F(q[0])} ${F(q[1])}`;let t='',cw='';
 for(const [da,l] of[[-mix(34,46,op),mix(17,20,op)],[0,mix(20,24,op)],[mix(34,44,op),mix(16,19,op)],[180+14,mix(12,17,op)]]){const g=(a+(k>0?-da:da))/DEG,d=[cos(g),-sin(g)],p=[-d[1]*k,d[0]*k],e=[q[0]+d[0]*l,q[1]+d[1]*l],b=mix(-2.4,3.2,op),c=[q[0]+d[0]*l*.55+p[0]*b*.6,q[1]+d[1]*l*.55+p[1]*b*.6];t+=`M${F(q[0])} ${F(q[1])}Q${F(c[0])} ${F(c[1])} ${F(e[0])} ${F(e[1])}`;const cl1=mix(5.2,7.5,op),z=mix(3.4,2,op);cw+=`M${F(e[0])} ${F(e[1])}Q${F(e[0]+d[0]*cl1*.7)} ${F(e[1]+d[1]*cl1*.7)} ${F(e[0]+d[0]*cl1+p[0]*z)} ${F(e[1]+d[1]*cl1+p[1]*z)}`}
 return st(leg,6.6,'#5E4E40')+st(leg,4.6,L)+st(t,4.9,'#5E4E40')+st(cw,3.2,'#0F1013')+st(t,3.2,L)+st(cw,1.7,'#4A4E5A')}
// 头：yaw 0 全背对，±1 完全侧过去；tilt 低头仰头（度，正=低头）；mo 张嘴；bit 叼着的格子
function headB(yaw,tilt=0,mo=0,cell=''){const k=yaw<0?-1:1,y=Math.abs(yaw),G=(d,f,w=1.5,c=R)=>`<path d="${d}" fill="${f}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;let o='';
 // 冠羽：从背后看朝着我们翘
 const cd=`M${F(-8-3*y)} -14Q${F(-13-7*y)} -21 ${F(-20-8*y)} -23Q${F(-12-6*y)} -24 ${F(-9-6*y)} -22Q${F(-10-9*y)} -29 ${F(-15-11*y)} -34Q${F(-6-9*y)} -31 ${F(-2-6*y)} -24Q${F(1-7*y)} -30 ${F(1-10*y)} -36Q${F(8-8*y)} -30 ${F(6-5*y)} -23Q${F(11-7*y)} -26 ${F(16-9*y)} -27Q${F(13-6*y)} -21 ${F(9-3*y)} -14`,cr=`<path d="${cd}Q${F(-2*y)} -7 ${F(-8-3*y)} -14Z" fill="${D}"/><path d="${cd}" fill="none" stroke="${R}" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"/>`;
 // 嘴在头的那一侧露出来，转得越多露得越长
 if(y>.12){const Lb=46*sin(y*PI/2),x0=16+4*y,op=mo;o+=G(`M${x0-4} 4L${F(x0+Lb*.72)} ${F(9+op*.5)}L${x0-6} 14Z`,'#181B23',1.2);if(cell)o+=`<g transform="translate(${F(x0+Lb*.86)} 7) scale(2)">${cell}</g>`;o+=G(`M${x0-6} -9C${F(x0+Lb*.45)} -10 ${F(x0+Lb*.85)} -2 ${F(x0+Lb)} ${F(9-op*.4)}C${F(x0+Lb*.7)} 5 ${F(x0+Lb*.3)} 6 ${x0-6} 7Z`,B,1.4)+`<path d="M${x0+3} -4Q${F(x0+Lb*.5)} -4 ${F(x0+Lb*.8)} 2" fill="none" stroke="#7A8299" stroke-width="1.2" stroke-linecap="round" opacity=".7"/>`}
 o+=`<path d="M-23 10C-27 -9 -16 -24 0 -24C16 -24 27 -9 23 10C21 19 12 24 0 24C-12 24 -21 19 -23 10Z" fill="${D}"/><path d="M-22.5 12C-27 -9 -16 -24 0 -24C16 -24 27 -9 22.5 12${y>.6?'Q21 18 14 21':''}" fill="none" stroke="${R}" stroke-width="1.5" stroke-linecap="round"/>`;
 if(y>.12)o+=`<path d="M19 -11L${F(21+13*y)} -7L${F(20+8*y)} -3L${F(20+14*y)} 0L${F(20+6*y)} 3L${F(20+9*y)} 8L18 7Z" fill="${W}"/>`;
 // 眼睛：转过去一点才看得见，先是一条边
 if(y>.3){const v=cl((y-.3)/.7);o+=`<g transform="translate(${F(mix(20.5,9,v))} -4)"><ellipse rx="${F(mix(2,8.6,v))}" ry="9" fill="#F6E7BE"/><ellipse cx="${F(mix(.5,1.6,v))}" cy=".6" rx="${F(mix(1.2,4.6,v))}" ry="4.9" fill="#16181F"/><circle cx="${F(mix(.8,3,v))}" cy="-1.5" r="${F(mix(.6,1.6,v))}" fill="#fff"/><path d="M${F(mix(-2.4,-9,v))} -6Q${F(mix(0,1,v))} ${F(mix(-11,-13,v))} ${F(mix(2.4,9,v))} -7" fill="none" stroke="${B}" stroke-width="3.6" stroke-linecap="round"/></g>`}
 let s='';for(const[x,z]of[[-9,-6],[2,-9],[-13,5],[-3,3],[8,6],[-7,14],[4,15]])if(x<16-22*y||y<.3)s+=`M${x-3.4} ${z-1.8}q3.4 5 6.8 0`;
 o+=`<path d="${s}" fill="none" stroke="${R}" stroke-width="1" stroke-linecap="round" opacity=".45"/>`+cr;
 return`<g transform="scale(${k} 1) rotate(${F(tilt)} 0 14)">${o}</g>`}
// p: wing 0 收/数值对象，tail [张角,长,勾,摆]，feet [{q,a,op}×2]，yaw，hd 头偏移，tilt，mo，cell
function crowB(p){const T=PAL.top,hd=p.hd||[0,0];let o='',ft='';
 for(const k of[-1,1]){const f=p.feet[k<0?0:1];if(f)ft+=footB(k,[k*13,-36],f.q,f.a,f.op)}
 const spread=p.wing!==0,w=spread?`<g transform="scale(-1 1)">${wing(p.wingL||p.wing)}</g>${wing(p.wing)}`:'';
 if(!p.fd)o+=ft;o+=tailB(...p.tail);if(p.fd)o+=ft;
 o+=`<path d="M0 -100C18 -100 30 -92 34 -76C38 -58 33 -38 20 -27C12 -21 5 -19 0 -19C-5 -19 -12 -21 -20 -27C-33 -38 -38 -58 -34 -76C-30 -92 -18 -100 0 -100Z" fill="${D}" stroke="${R}" stroke-width="1.5"/>`;
 // 腰上盖住尾根的羽毛
 for(const[x,y,a,l]of[[-9,-40,-96,22],[9,-40,-84,22],[-4,-42,-92,27],[4,-42,-88,27],[0,-44,-90,31]])o+=fe(x,y,a,l,13,0,T.g,T.e,{vane:'rgba(12,15,26,.18)'});
 o+=spread?w:foldB(-1,p.sh||0)+foldB(1,p.sh||0);o+=mantle();
 // 脖子连着头一起动
 const hx=hd[0],hy=-113+hd[1];o+=`<path d="M${F(hx-20)} ${F(hy+4)}C${F(hx-24)} ${F(hy+16)} -31 -95 -30 -86L-23 -88L-19 -79L-12 -84L-6 -74L0 -81L6 -74L12 -84L19 -79L23 -88L30 -86C31 -95 ${F(hx+24)} ${F(hy+16)} ${F(hx+20)} ${F(hy+4)}Z" fill="${D}"/><path d="M${F(hx-22)} ${F(hy+9)}C${F(hx-25)} ${F(hy+18)} -31 -95 -30 -86L-23 -88L-19 -79L-12 -84L-6 -74L0 -81L6 -74L12 -84L19 -79L23 -88L30 -86C31 -95 ${F(hx+25)} ${F(hy+18)} ${F(hx+22)} ${F(hy+9)}" fill="none" stroke="${R}" stroke-width="1.4" stroke-linejoin="round"/>`;
 o+=`<g transform="translate(${F(hx)} ${F(hy)})">${headB(p.yaw||0,p.tilt,p.mo,p.cell)}</g>`;return o}

return{crowB,WB,wl,WO}})();
