// 侧面挂巢。世界坐标：巢顶正中是 (0,0)，50=1 厘米；鸦在右边，脸朝左
const Side=(()=>{const F=v=>(+v).toFixed(2),mix=(a,b,u)=>a+(b-a)*u,PI=Math.PI,SEG=14;
const base={sx:-1,th:-50,tail:-20,hc:[30,-112],R:0,F:1,w:0,m:1,an:38,hu:0,hp:.55,G:0,ts:12,tt:2,bl:0,ex:0,ey:0,gl:12};
const st=(d,w,c)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`,P=p=>F(p[0])+' '+F(p[1]);
const pol=(q,a,l)=>[q[0]+Math.cos(a*PI/180)*l,q[1]+Math.sin(a*PI/180)*l];
// 一根脚趾：两节，中间拱起来，末端一只往掌心弯的爪。a 朝向，cv 往哪边弯（1 顺时针）
function toe(q,a,l,cv,arch,K,claw=3.6){const m=pol(q,a-cv*arch,l*.52),e=pol(m,a+cv*arch*.9,l*.5),d=`M${P(q)}Q${P(pol(m,a-cv*arch,.8))} ${P(e)}`,c1=pol(e,a+cv*(arch+18),claw*.6),c2=pol(c1,a+cv*(arch+72),claw*.62),c=`M${P(e)}Q${P(c1)} ${P(c2)}`;
 return st(d,2.9,K[0])+st(c,1.9,'#0F1013')+st(d,1.8,K[1])+st(c,.95,'#565B68')+`<circle cx="${F(m[0])}" cy="${F(m[1])}" r=".95" fill="${K[1]}"/>`}
// 骨头：髋、膝长在身体上（跟着身子转），膝到踝 TB1，踝到脚掌根 TB2，踝朝下朝后弯
const HIP=[-32,-52],KNEE=[4,-35],TB1=19.5,TB2=13.5,OFF=[4,-1.5];
const body=(s,p,pt)=>{const a=s.th*PI/180,x=pt[0]-20,y=pt[1]+84,X=20+x*Math.cos(a)-y*Math.sin(a),Y=-84+x*Math.sin(a)+y*Math.cos(a);return[p[0]+.5*s.sx*(X-6.5),p[1]+.5*(Y-s.gl)]};
function ankle(h,q){const dx=q[0]-h[0],dy=q[1]-h[1],L=Math.hypot(dx,dy)||1,d=Math.max(TB1-TB2+.5,Math.min(TB1+TB2-.3,L)),a=(d*d+TB1*TB1-TB2*TB2)/(2*d),z=Math.sqrt(Math.max(0,TB1*TB1-a*a)),u=[dx/L,dy/L],n=[-u[1]*-1,u[0]*-1];if(L>TB1+TB2)console.warn('腿不够长',L.toFixed(1));return[h[0]+u[0]*a+n[0]*z,h[1]+u[1]*a+n[1]*z]}
// o: h 小腿从羽毛里出来的地方，q 脚掌根，a 脚的朝向（180=朝左），m 'grip' 扣住巢边 / 'open' 张开 / 'soft' 半松
// 返回 [巢后面的, 巢前面的]
function leg(o,far){const K=far?['#46392F','#7D6D5F']:['#5E4E40','#A88F7B'],{h,q,m='grip',a=m=='grip'?222:240}=o,k=ankle(h,q),op=m=='open';let hind='',fr='';
 if(m=='grip')hind=toe(q,a-48,4.6,1,8,K,2);// 后趾绕到巢背后，和前趾对着扣，正面看不见
 else hind=toe(q,a-(op?128:105),op?6.4:5,1,op?6:18,K,3.4);
 const gx=o.g,ml=(A,B,u)=>A.map((p,i)=>p.map((v,j)=>mix(v,B[i][j],u)));const T=gx!=null?ml(ml([[24,7],[2,8],[-20,7]],[[38,8.2],[2,9.6],[-32,8.4]],o.op),[[30,7.2],[2,8.6],[-25,7.4]],gx):m=='grip'?[[30,7.2],[2,8.6],[-25,7.4]]:op?[[40,8.4],[2,10],[-34,8.6]]:[[24,7],[2,8],[-20,7]],ar=gx!=null?mix(mix(24,6,o.op),13,gx):m=='grip'?13:op?4:26;if(gx!=null)hind=toe(q,mix(a-122,a-48,gx),mix(6,4.6,gx),1,mix(10,8,gx),K,mix(3.3,2,gx));
 for(const[da,l]of T)fr+=toe(q,a+da,l,-1,ar,K);
 const bone=`M${P(k)}L${P(q)}`,ag0=Math.atan2(k[1]-h[1],k[0]-h[0]),sh=`M${P([h[0]+Math.cos(ag0)*6,h[1]+Math.sin(ag0)*6])}L${P(k)}`;fr+=st(sh,3.9,K[0])+st(bone,3.6,K[0])+st(sh,2.7,K[1])+st(bone,2.4,K[1])+`<circle cx="${F(k[0])}" cy="${F(k[1])}" r="1.75" fill="${K[1]}"/><circle cx="${F(q[0])}" cy="${F(q[1])}" r="1.7" fill="${K[1]}"/>`;
 // 裤腿：小腿上半截裹在羽毛里
 const D=far?'#262C3E':'#2F364B',R=far?'#4C5675':'#66729A',ag=Math.atan2(k[1]-h[1],k[0]-h[0]),c=Math.cos(ag),s=Math.sin(ag),w=(x,y)=>P([h[0]+c*(x+3.4)-s*y,h[1]+s*(x+3.4)+c*y]);
 // 羽毛的外沿画在身子后面，里面那半用同色填，跟肚子连成一片
 const tip=`L${w(5.2,2.5)}L${w(4.4,1.1)}L${w(7.4,.1)}L${w(4.6,-1)}L${w(5,-2.6)}`,sh1=`M${w(-1,0)}Q${w(-.5,3.9)} ${w(1.6,4.2)}Q${w(3.8,3.8)} ${w(5.2,2.5)}${tip}Q${w(3.4,-4)} ${w(1.4,-4.2)}Q${w(-.5,-3.8)} ${w(-1,0)}Z`;
 const pre=`<path d="${sh1}" fill="${D}" stroke="${R}" stroke-width="1.5" stroke-linejoin="round"/>`;
 fr+=`<path d="M${w(-1.6,0)}Q${w(-1,3.7)} ${w(1.6,3.9)}Q${w(3.6,3.6)} ${w(5.2,2.5)}${tip}Q${w(3.4,-3.3)} ${w(1.4,-3.9)}Q${w(-1,-3.6)} ${w(-1.6,0)}Z" fill="${D}"/><path d="M${w(2.6,4)}Q${w(4,3.4)} ${w(5.2,2.5)}${tip}Q${w(4,-3.500)} ${w(2.6,-4.1)}" fill="none" stroke="${R}" stroke-width=".75" stroke-linejoin="round" stroke-linecap="round"/>`;
 return[hind,fr,m,pre]}
// 骨头对照
function bones(s,o,kn){const h=body(s,o.p,HIP),q=o.near.q,k=ankle(kn,q),ln=(a,b,w)=>st(`M${P(a)}L${P(b)}`,w+1.1,'#5A3E08')+st(`M${P(a)}L${P(b)}`,w,'#F2C230'),dt=a=>`<circle cx="${F(a[0])}" cy="${F(a[1])}" r="1.7" fill="#F2C230" stroke="#5A3E08" stroke-width=".55"/>`,tx=(a,b,t,dx,dy)=>{const m=[(a[0]+b[0])/2,(a[1]+b[1])/2];return`<path d="M${P(m)}L${P([m[0]+dx,m[1]+dy])}" stroke="#FFF3CF" stroke-width=".45"/><text x="${F(m[0]+dx+(dx>0?1:-1))}" y="${F(m[1]+dy+1.3)}" font-size="4" fill="#FFF3CF" text-anchor="${dx>0?'start':'end'}">${t}</text>`};
 return ln(h,kn,2.4)+ln(kn,k,2.2)+ln(k,q,2)+dt(h)+dt(kn)+dt(k)+dt(q)+tx(h,kn,'股骨',24,-10)+tx(kn,k,'胫跗骨',30,14)+tx(k,q,'跗跖骨',-6,13)}
let id=0;const jobs=[];
// comb 巢；o.near/o.far 两条腿；bite 用一块多边形把巢盖回到嘴的下半片上
function scene(comb,o){const k='sc'+id++,S0={...base,...o.pose},kn=body(S0,o.p,KNEE),kf=body(S0,o.p,[KNEE[0]+OFF[0],KNEE[1]+OFF[1]]);if(o.near)o={...o,near:{...o.near,h:kn}};if(o.far)o={...o,far:{...o.far,h:kf}};jobs.push([k,{...base,...o.pose,p:o.p}]);const f=o.far&&leg(o.far,1),n=o.near&&leg(o.near,0),hb=l=>l&&l[2]=='grip'?l[0]:'',hf=l=>l&&l[2]!='grip'?l[0]:'';
 return hb(f)+hb(n)+comb+(f?hf(f)+f[3]+f[1]:'')+(n?n[3]:'')+`<g id="${k}"${o.bones?' opacity=".45"':''}></g>`+(n?hf(n)+n[1]:'')+(o.bones?bones(S0,o,kn):'')+(o.bite?`<clipPath id="b${k}"><path d="${o.bite}"/></clipPath><g clip-path="url(#b${k})">${comb}</g>`:'')}
function run(){for(const[k,s]of jobs.splice(0)){const c=SideCrow.make(document.getElementById(k));SideCrow.draw(c,s);c.el.querySelectorAll('.far,.near').forEach(e=>e.remove())}}
return{scene,run,leg,base,body,ankle,KNEE,OFF}})();
