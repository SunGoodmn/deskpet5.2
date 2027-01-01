// ================== 太阳雨：光柱里才看得见雨线 ==================
// 平时的雨只有雾和水花。太阳照着的那一片：雨线一丝丝亮一下、水花发金、雾里带暖色（后两样在 rain.js 的 K.sun）。
// L(x,y) 那一点有多亮 0–1（y 是离底边多高），I(x) 那里下多大
const Sr=(()=>{const{sin,min,max,abs}=Math,cl=(v,a=0,b=1)=>min(b,max(a,v)),K={n:1,len:1,h:240,bow:.62,bw:1};let S=[],GL=[],ac=0;
function step(d,L,I,x0,x1){const w=x1-x0;if(w>0){ac+=d*w*.9*K.n;while(ac>1){ac--;const x=x0+Math.random()*w,i=I(x);if(Math.random()<cl(i*2.5+.2)&&i>.02)S.push({x,y:K.h*(.75+.5*Math.random()),v:560+260*Math.random(),l:(7+11*Math.random())*K.len,a:.35+.65*Math.random(),t:0})}}
 for(const s of S){s.t+=d;s.y-=s.v*d;if(s.y<s.l&&!s.hit&&s.y<2){s.hit=1;if(L(s.x,0)>.35&&Math.random()<.4)GL.push({x:s.x,y:1+3*Math.random(),t:0,T:.12+.2*Math.random(),r:1.2+2.2*Math.random()})}}S=S.filter(s=>s.y>0);for(const q of GL)q.t+=d;GL=GL.filter(q=>q.t<q.T)}
function draw(g,H,L){g.save();g.lineCap='round';for(const s of S){const m=s.y+s.l*.5,b=L(s.x,m)*s.a;if(b<.04)continue;const G=g.createLinearGradient(0,H-s.y-s.l,0,H-s.y);G.addColorStop(0,'rgba(255,238,196,0)');G.addColorStop(1,`rgba(255,247,222,${(.8*b).toFixed(3)})`);const D=g.createLinearGradient(0,H-s.y-s.l,0,H-s.y);D.addColorStop(0,'rgba(196,142,58,0)');D.addColorStop(1,`rgba(196,142,58,${(.5*b).toFixed(3)})`);const ln=(c,w,o)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(s.x+o,H-s.y-s.l);g.lineTo(s.x+o,H-s.y);g.stroke()};ln(D,.7,.55);ln(G,.75,0)}
 // 水珠迎着光闪一下
 for(const q of GL){const k=sin(Math.PI*q.t/q.T),y=H-q.y,r=q.r*(.6+k);g.fillStyle=`rgba(224,164,70,${(.5*k).toFixed(3)})`;g.beginPath();g.arc(q.x,y,1.05,0,7);g.fill();g.strokeStyle=`rgba(255,244,206,${(.85*k).toFixed(3)})`;g.lineWidth=.45;g.beginPath();g.moveTo(q.x-r,y);g.lineTo(q.x+r,y);g.moveTo(q.x,y-r);g.lineTo(q.x,y+r);g.stroke();g.fillStyle=`rgba(255,252,238,${k.toFixed(3)})`;g.beginPath();g.arc(q.x,y,.55,0,7);g.fill()}g.restore()}

// ---------- 雨后的水雾和彩虹 ----------
// 照资料：太阳照得到、又有水滴的地方才有彩虹。带子宽约 2°，半径约 42°，所以宽 = 半径的 1/21；
// 水滴大（雨大）颜色鲜、带子窄；水滴小发白、变宽。红在外、紫在里，里侧那片比外侧亮一点。
const ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mx=(a,b,u)=>a+(b-a)*u;
const TN=Float32Array.from({length:4096},()=>Math.random()),vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v),p=(m,n)=>TN[(n&63)*64+(m&63)];return mx(mx(p(i,j),p(i+1,j),a),mx(p(i,j+1),p(i+1,j+1),a),b)};
// 水雾：贴着水塘往上冒，一缕缕慢慢飘；o={x,hw 半宽,h 高,m 0–1 还剩多少,t}，L 照到光的地方发暖
let MC=null,MX=null,MI=null;function mist(g,H,o,L,al=1){if(o.m<=.01)return;const S=6,hw=o.hw,h=o.h*mx(.5,1,o.m),nx=Math.ceil(hw*2/S),ny=Math.ceil(o.h*1.1/S);if(!MC||MC.width!=nx||MC.height!=ny){MC=document.createElement('canvas');MC.width=nx;MC.height=ny;MX=MC.getContext('2d');MI=MX.createImageData(nx,ny)}const D=MI.data;
 for(let i=0;i<nx;i++){const x=(i+.5)*S-hw,q=abs(x)/hw,e=(1-q*q)**1.4;for(let j=0;j<ny;j++){const y=(ny-1-j+.5)*S,k=(j*nx+i)*4,top=h*(.62+.5*vn(x*.016+o.t*.05,3+o.t*.06))*mx(.55,1,e),v=1-y/top;if(v<=0){D[k+3]=0;continue}
  const w=vn(x*.02-o.t*.06,y*.022-o.t*.2)*.65+vn(x*.055+9,y*.05-o.t*.38)*.35,a=e*ss(0,.8,v)*mx(.42,1.15,w)*(.75+.35*Math.exp(-y/18))*o.m,l=L?L(o.x+x,y):0;D[k]=mx(180,255,l*.8);D[k+1]=mx(197,238,l*.8);D[k+2]=mx(208,204,l*.8);D[k+3]=max(0,min(235,a*(150+60*l)+(a>.02?(Math.random()-.5)*2.4:0)))}}
 MX.putImageData(MI,0,0);g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.globalAlpha*=al;g.drawImage(MC,o.x-hw,H-ny*S,nx*S,ny*S);g.restore()}
const HUE=[[0,[236,78,66]],[.2,[247,150,62]],[.38,[250,220,84]],[.56,[104,200,116]],[.76,[82,150,232]],[1,[146,100,206]]];let BC=null,bk='';
// x 落脚处，R 半径，dir 1 往右弯 / -1 往左弯，top 雾有多高（没有水滴的地方就没有彩虹），drop 0 小水滴 – 1 大水滴，a 多明显
// 宽度抽卡：1–3 倍，多数偏宽（2.4 倍上下），尾巴拖向 1 倍；用自由度 4 的 t 分布，往窄那边拉长
const bowW=()=>{const n=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(6.2832*Math.random());for(;;){let c=0;for(let i=0;i<4;i++)c+=n()**2;const t=n()/Math.sqrt(c/4),w=2.45+(t<0?.5:.22)*t;if(w>=1&&w<=3)return w}};
function bow(g,H,x,R,dir,top,drop,a,wd=1){if(a<=.004)return;const z=2,B=R/21*min(3,wd*mx(1.3,1,drop))*K.bw,pad=B*.7,sat=mx(.5,1,drop),A1=Math.asin(min(.88,top/R)),w=Math.ceil(R*(1-Math.cos(A1))+B*5+pad*2),h=Math.ceil(R*sin(A1)+4),key=[R|0,dir,Math.round(top/7),drop,K.bw,wd].join();if(bk!==key){bk=key;BC=document.createElement('canvas');BC.width=Math.ceil(w*z);BC.height=Math.ceil(h*z);BC.w=w;BC.h=h;BC.p=pad;const q=BC.getContext('2d'),I=q.createImageData(BC.width,BC.height),D=I.data;for(let j=0;j<BC.height;j++)for(let i=0;i<BC.width;i++){const X=R+pad-(dir>0?i:BC.width-1-i)/z,Y=h-j/z,r=Math.hypot(X,Y),u=(R-r)/B,k=(j*BC.width+i)*4;if(u<-.4||u>4)continue;const an=Math.atan2(Y,X)/A1;
   let c=HUE[0][1];const v=cl(u);for(let n=1;n<HUE.length;n++)if(v<=HUE[n][0]){const[p,A]=HUE[n-1],[r1,C]=HUE[n],f=(v-p)/(r1-p);c=A.map((s,m)=>mx(s,C[m],f));break}const gy=228;c=c.map(s=>mx(gy,s,sat));
   const e=ss(-.35,.15,u)*(1-ss(.8,1.3,u)),L=ss(.02,.22,an)*(1-ss(.5,1,an)),inn=u>.9?.13*ss(.9,1.3,u)*(1-ss(1.3,4,u)):0;let al=(e+inn)*L*255;const t=e/(e+inn+1e-6);al+=al>2?(Math.random()-.5)*2.4:0;D[k]=mx(236,c[0],t);D[k+1]=mx(240,c[1],t);D[k+2]=mx(244,c[2],t);D[k+3]=max(0,al)}q.putImageData(I,0,0)}
 g.save();g.globalAlpha*=min(1,a*K.bow);g.drawImage(BC,dir>0?x-BC.p:x-BC.w+BC.p,H-BC.h,BC.w,BC.h);g.restore()}
return{K,step,draw,mist,bow,bowW,clear(){S=[];GL=[]}}})();
