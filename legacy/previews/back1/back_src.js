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
 const spread=p.wing!==0,w=spread?`<g transform="scale(-1 1)">${wing(p.wing)}</g>${wing(p.wing)}`:'';
 if(!p.fd)o+=ft;o+=tailB(...p.tail);if(p.fd)o+=ft;
 o+=`<path d="M0 -100C18 -100 30 -92 34 -76C38 -58 33 -38 20 -27C12 -21 5 -19 0 -19C-5 -19 -12 -21 -20 -27C-33 -38 -38 -58 -34 -76C-30 -92 -18 -100 0 -100Z" fill="${D}" stroke="${R}" stroke-width="1.5"/>`;
 // 腰上盖住尾根的羽毛
 for(const[x,y,a,l]of[[-9,-40,-96,22],[9,-40,-84,22],[-4,-42,-92,27],[4,-42,-88,27],[0,-44,-90,31]])o+=fe(x,y,a,l,13,0,T.g,T.e,{vane:'rgba(12,15,26,.18)'});
 o+=spread?w:foldB(-1,p.sh||0)+foldB(1,p.sh||0);o+=mantle();
 // 脖子连着头一起动
 const hx=hd[0],hy=-113+hd[1];o+=`<path d="M${F(hx-20)} ${F(hy+4)}C${F(hx-24)} ${F(hy+16)} -31 -95 -30 -86L-23 -88L-19 -79L-12 -84L-6 -74L0 -81L6 -74L12 -84L19 -79L23 -88L30 -86C31 -95 ${F(hx+24)} ${F(hy+16)} ${F(hx+20)} ${F(hy+4)}Z" fill="${D}"/><path d="M${F(hx-22)} ${F(hy+9)}C${F(hx-25)} ${F(hy+18)} -31 -95 -30 -86L-23 -88L-19 -79L-12 -84L-6 -74L0 -81L6 -74L12 -84L19 -79L23 -88L30 -86C31 -95 ${F(hx+25)} ${F(hy+18)} ${F(hx+22)} ${F(hy+9)}" fill="none" stroke="${R}" stroke-width="1.4" stroke-linejoin="round"/>`;
 o+=`<g transform="translate(${F(hx)} ${F(hy)})">${headB(p.yaw||0,p.tilt,p.mo,p.cell)}</g>`;return o}
