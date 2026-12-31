const BK=[64,14],rot2=(v,a)=>[v[0]*cos(a)-v[1]*sin(a),v[0]*sin(a)+v[1]*cos(a)],L2W=(s,l)=>[s.p[0]+S*s.sx*(l[0]-6.5),s.p[1]+S*(l[1]-s.gl)];
const inBeak=(s,t)=>{const y=(s.ps||0)/DEG,v=rot2([mix(14,63,t)*cos(y),mix(7,14.5,t)],(s.R||0)/DEG);return L2W(s,[s.hc[0]+v[0],s.hc[1]+v[1]])};
const UP={P:-2.5,x:36,y:-110,R:0};let cur={...UP};
const J0=()=>Q.joy/100,lxOf=(x,mx=me.x,f=face)=>(x-mx)/(S*f)+6.5,maxX=()=>43+Math.sqrt((Q.neck+62)**2-78*78)*.95,MINX=16;
function body(s,c){const v=rot2([13,-48],c.P/DEG),nb=[5+v[0],-36+v[1]],d=[c.x-nb[0],c.y-nb[1]],l=Math.hypot(...d)||1,m=Math.min(l,Q.neck+4);s.hip=1;s.th=c.P;s.hc=[nb[0]+d[0]/l*m,nb[1]+d[1]/l*m];s.R=c.R;s.tail=-3+.45*Math.max(0,c.P);cur={P:c.P,x:s.hc[0],y:s.hc[1],R:c.R};return s}
// 嘴尖要到 lx：身子弯多少、嘴朝哪边，挑最省力的
function reach(lx,y=H-3,jit=0,RP=null){const f=(lx-MINX)/(maxX()-MINX),pp=9+25*cl(f),rp=(RP??mix(104,34,cl(f)))+jit;let b=1e9,o=null;for(let P=2;P<=40;P+=2){const v=rot2([13,-48],P/DEG),nb=[5+v[0],-36+v[1]];for(let R=10;R<=122;R+=3){const t=rot2(BK,R/DEG),x=lx-t[0],yy=y-t[1],m=Math.hypot(x-nb[0],yy-nb[1]);const c=(m>Q.neck?(m-Q.neck)*9:0)+(m<27?(27-m)*3:0)+(m-42)**2*.012+(P-pp)**2*.03+(R-rp)**2*.012+(yy>-15?(yy+15)*5:0)+(x<nb[0]-12?(nb[0]-12-x)*1.2:0);if(c<b){b=c;o={P,x,y:yy,R}}}}return o}
const lerp=(a,b,k,kb=k)=>({P:mix(a.P,b.P,kb),x:mix(a.x,b.x,k),y:mix(a.y,b.y,k),R:mix(a.R,b.R,k)});
const J=(dur,f,end)=>({dur,step(t,dt){const s=stand();s.sx=face;s.p=[me.x,me.y];return f(Math.min(1,t/dur),t,s,dt)||s},end});
const wag=(s,k=1)=>{s.tail+=5*k*J0()*sin(T/48);s.ts+=5*k*J0()};

function wfoot(p){const A=22;p-=Math.floor(p);if(p<.6)return[A-2*A*p/.6,0,0];const u=(p-.6)/.4;return[-A+2*A*ease(u),-15*sin(PI*u),u<.6?42*sin(PI*u/.6):-12*sin(PI*(u-.6)/.4)]}
const walk=x1=>{const x0=me.x,D0=Math.max(.05,Math.abs(x1-x0)/S),dir=x1>=x0?1:-1,v=90,r=Math.min(.28,D0/v),dur=D0/v+r;return J(dur,(u,t,s)=>{msg=wm;const d=t<r?v*t*t/2/r:t<dur-r?v*(t-r/2):D0-v*(dur-t)*(dur-t)/2/r,ph=d/(44/.6),m=Math.min(ease(t/r),ease((dur-t)/r),1);body(s,UP);s.p=[x0+dir*S*d,GY];s.gl=H+2.2*m*cos(ph*4*PI+.6);s.th+=1.6*m*sin(ph*2*PI);s.tail+=2.5*m*sin(ph*4*PI);s.ey=.6;s.feet=[0,1].map(i=>{const f=wfoot((dir===face?1:-1)*ph+i*.5);return[mix(BX[i],f[0]+(i?8:-1),m),s.gl+f[1]*m,f[2]*m]})},()=>{me.x=x1})};

const flip=d=>{const f0=face;return J(.3,(u,t,s)=>{msg='倒两脚转个身';const c=cos(PI*u),a=4*u*(1-u);s.sx=(u<.5?f0:d)*Math.max(.1,Math.abs(c));s.p=[me.x,me.y];body(s,UP);s.feet=BX.map((b,i)=>{const e=i?cl(u/.6):cl((u-.4)/.6);return[b,H-9*sin(PI*e),10*sin(PI*e)]})},()=>{face=d})};
function flutterTo(x1,y1,tx){const y0=me.y;const x0=me.x,D=Math.abs(x1-x0),dir=x1>=x0?1:-1,h=mix(20,40,cl(D/170)),TA=.36+D/300,n0=Math.max(2,Math.round(TA*4.6)),t0=.13,t2=.24;return J(t0+TA+t2,(u,t,s)=>{msg=tx;
 if(t<t0){const v=ease(t/t0);body(s,{P:mix(-2.5,12,v),x:36+2*v,y:-110+10*v,R:4*v});s.gl=H-15*v;s.feet=BX.map(b=>[b,s.gl,0]);s.F=1-.6*v;s.w=.93;s.an=40;setWing(1);return}
 t-=t0;if(t<TA){const v=t/TA,a=1-Math.pow(Math.abs(2*v-1),2.2),x=mix(x0,x1,mix(v,ease(v),.35)),w=.93+v*n0,b=sin(2*PI*(w-.3)),e=ease(v/.18),z=ease((v-.72)/.28);body(s,{P:mix(12,mix(2,-17,z),e),x:mix(38,44,e)-5*z,y:mix(-100,-105,e)-6*z,R:mix(4,-6,e)+8*z});s.p=[x,mix(y0,y1,ease(v))-h*a-2.2*b*a];s.gl=H;s.F=.4*(1-ease(v/.12));s.w=w;s.an=mix(40,mix(28,54,z),e);setWing(mix(1.05,.95,z));s.ts=mix(26,80,z);s.tail+=12*z;s.off=1;s.hp=mix(.8,.3,z);const k=ease(v/.25)*(1-z);s.feet=BX.map((f,i)=>[mix(f+8*z,-22+i*10,k),mix(H,-14,k),mix(-10*z,55,k)]);s.ex=.9;s.ey=.6;return}
 t-=TA;const v=t/t2,q1=sin(PI*cl(v*1.3))*(1-v*.4);body(s,{P:mix(-17,-2.5,ease(v*2.2))+11*q1,x:mix(39,36,v),y:-110+7*q1,R:2*(1-v)});s.p=[x1,y1];s.gl=H-10*q1;s.feet=BX.map(b=>[b,s.gl,0]);s.F=cl(v*1.25);s.w=.93;s.an=mix(54,38,v);s.ts=mix(80,14,ease(v));setWing(1)},()=>{me.x=x1;me.y=y1;cur={...UP}})}
