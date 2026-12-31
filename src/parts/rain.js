// 雨：没有雨丝。一片往下飘的雾 + 底边密密的小水花 + 从薄到厚的积水。单位 50 = 1 厘米，y 往上是正（离地面多高）
const Rain=(()=>{const {sin,cos,PI,abs,min,max,floor,exp,sqrt,pow,hypot}=Math,cl=v=>max(0,min(1,v)),ez=u=>{u=cl(u);return u*u*(3-2*u)},mix=(a,b,u)=>a+(b-a)*u,rnd=(a=0,b=1)=>a+Math.random()*(b-a);
let z0=1234567;const TB=Float32Array.from({length:65536},()=>(z0=z0*16807%2147483647)/2147483647);// 两边用同一张随机表，积水的样子才对得上

const ns=(x,y)=>{const i=floor(x),j=floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v),p=TB[(j&255)*256+(i&255)],q=TB[(j&255)*256+((i+1)&255)],r=TB[((j+1)&255)*256+(i&255)],s=TB[((j+1)&255)*256+((i+1)&255)];return(p+(q-p)*a)*(1-b)+(r+(s-r)*a)*b};
const G=2;// 地面每 2 个单位一格
let W=1500,R=null,K={size:.55,wide:9,fog:1,high:3,dens:1,jump:1,pd:1,lite:0,nop:null,sea:null,top:null,clean:0,sun:null},dr=[],rp=[],T=0,ST=0,wet=new Float32Array(1),dep=new Float32Array(1),bed=new Float32Array(1),P=null,sp=0,FC=null,FX=null,ID=null,small=1;
// 雨的大小定了，雾、水滴、积水全跟着走。jump 是跳起来的高度（1=100%），pd 是积水的厚度、来得多快、退得多慢
const setSize=v=>{K.size=v;K.high=mix(1.9,5,v);K.fog=mix(.75,1.5,v);K.dens=mix(.5,2.4,pow(v,1.3));K.jump=v<.34?mix(.6,1,v/.34):mix(1,4,(v-.34)/.66);K.pd=v<.5?mix(.55,1,v/.5):mix(1,3,(v-.5)/.5)};
const roll=max1=>{const z=Math.random();return{size:z<.5?rnd(.03,.33):z<.85?rnd(.36,.68):rnd(.72,1),wide:rnd(4,min(20,max1||20))}};
const init=w=>{W=w;R=null;ST=0;const n=floor(W/G)+2;wet=new Float32Array(n);dep=new Float32Array(n);bed=new Float32Array(n);P=null;dr=[];rp=[]};
// mode：drift 从一侧飘来，pop 原地突然下。stop：走到一半停住
function start(o={}){const w=K.wide*50,dir=o.dir||(Math.random()<.8?1:-1),mode=o.mode||'drift',v=rnd(10,25);R={mode,dir,w,v,stop:o.stop?1:0,x:mode=='pop'?o.x??rnd(.25,.75)*W:dir>0?-w*.55:W+w*.55,tx:o.x??rnd(.35,.65)*W,t:0,vv:mode=='pop'?0:v,A:mode=='pop'?0:1,sd:rnd(0,99),held:0,hold:rnd(32,50),life:o.life||rnd(60,110),end:0,ph:'come'};R.life*=mix(1.25,.75,K.size)}
const stopRain=()=>{if(R&&!R.end)R.end=R.t};
// 离中心多远 → 雨多密。前沿短，后面拖得长；中间一个密的芯，往外按指数掉
function prof(x){const r=R;if(!r)return 0;const g=r.mode=='pop'?ez(r.t/14):1,w=r.w*mix(.3,1,g)*(1+.12*sin(r.t*.11+r.sd)),s=(x-r.x)*r.dir,sy=r.vv<2?mix(.5,.36,r.vv/2):.36,L=s>0?w*sy:w*(1-sy),q=abs(s)/L;if(q>=1)return 0;return exp(-q*1.7)*(1-q*q)*(.72+.56*ns(x*.012+r.sd,T*.16))}
const gust=()=>R?.86+.14*sin(R.t*.23+R.sd)+.1*sin(R.t*.61+R.sd*2):1;
const inten=x=>R?prof(x)*R.A*gust()*mix(.22,1.25,K.size):0;
const say=()=>{const r=R;if(!r)return P&&P.L>.05?'雨停了，积水慢慢变薄':ST>.1?'只剩一点薄雾':'没下雨';if(r.end)return'雨变小，剩一层毛毛雨';if(r.mode=='pop')return r.t<3?'先掉几滴大的':r.t<14?'变密，往两边铺开':P&&P.L>.6?'下着，地上开始积水':'下着';if(r.held&&r.vv>3&&(r.x-r.tx)*r.dir>20)return P?'又往前飘走了，积水留在后面慢慢干':'慢慢飘走';if(r.held)return P&&P.L>.6?'停住了，积水整片变厚':'停住了，地上先出现一点点湿斑';return r.x*r.dir<(r.dir>0?.12*W:-.88*W)?'远处先飘进来一片淡雾':'慢慢飘过去，只打湿地面'};
// 积水：地面有看不见的高低，水先积在低处，成点、连片，再整片变厚
function pond(x,q){if(!q&&K.nop&&K.nop(x))return;const n=dep.length;P=q||{x,w:R.w*rnd(.8,.92),k:K.pd,L:0,mx:rnd(4.1,4.9)*K.pd,sd:rnd(0,200)};const{w,k,sd}=P;for(let i=0;i<n;i++){const u=(i*G-x)/(w/2);bed[i]=(1.5*ns(i*G*.075+sd,3)+.7*ns(i*G*.21+sd,9))*.9*mix(1,1.35,cl((k-1)/2))+(5+P.mx)*pow(cl((abs(u)-.8)/.2),2.2)}}
const refill=()=>{for(let i=0;i<dep.length;i++)dep[i]=max(0,P.L-bed[i])};
function soak(f){if(P){const I=inten(P.x),L0=P.L;P.L+=(I>.1?.17*P.k*min(1,.35+I*1.2)*(1-P.L/P.mx):-(P.mx*.75)/36/max(.7,P.k))*f;for(let i=0;i<dep.length;i++){const h=max(0,P.L-bed[i]);dep[i]=h}if(P.L<=0&&L0>=P.L){P=null;dep.fill(0)}}}
function step(d,pace){T+=d;const f=d*pace,r=R;if(r){r.t+=f;
  if(r.mode=='pop'){r.A=r.t<14?.12+.88*pow(cl((r.t-2)/12),1.4):1;r.vv=0;if(r.t>r.life&&!r.end)r.end=r.t;if(!P&&r.t>9)pond(r.x)}
  else{let v=r.v*(1+.35*sin(r.t*.17+r.sd));if(r.stop&&!r.end){const D=(r.tx-r.x)*r.dir;if(D<60&&r.held<r.hold){v*=cl(D/60);if(D<4){v=0;r.held+=f;if(!P&&r.held>2)pond(r.x)}}}r.vv+=(v-r.vv)*min(1,f*.8);r.x+=r.vv*r.dir*f;if(r.x*r.dir>(r.dir>0?W+r.w*.75:r.w*.75))R=null}
  if(r.end){const u=(r.t-r.end)/16;r.A=(1-ez(u*1.05))*(1-.35*cl(u*4));if(u>=1)R=null}}
 if(K.lite){soak(f);return}
 let sum=0,big=R&&R.mode=='pop'&&R.t<9?1-R.t/9:0;
 for(let i=0;i<wet.length;i++){const I=inten(i*G);sum+=I;wet[i]=cl(wet[i]+(I*.35-(I>.02?0:.035))*f)}
 ST+=(cl(sum*G/(K.wide*25))-ST)*min(1,d*(sum>1?1.2:.28*max(1,pace*.5)));
 soak(f);
 // 水花
 if(R){const N=K.dens*d*sum*G*8;sp+=N;if(big||R.mode=='drift')sp+=0;while(sp>=1){sp--;let x=0,k=0;do x=rnd(0,W);while(rnd(0,1.1)>inten(x)&&k++<40);if(k>=40)continue;hit(x,0)}
  // 前沿、刚开始：稀稀的大雨点先到
  const n1=(R.mode=='pop'?(R.t<12&&!R.end?7*(1-R.t/14):0):R.end?0:5)*mix(.5,1.3,K.size)*d;if(Math.random()<n1){const x=R.mode=='pop'?R.x+rnd(-.3,.3)*R.w:R.x+R.dir*R.w*rnd(.2,.42);if(x>0&&x<W)hit(x,1)}}
 for(const p of dr){p.t+=d;p.v-=560*d;p.y+=p.v*d;p.x+=p.u*d}dr=dr.filter(p=>p.t<.05||p.y>p.y0);for(const q of rp)q.t+=d;rp=rp.filter(q=>q.t<q.l)}
const pondAt=x=>P?dep[max(0,min(dep.length-1,Math.round(x/G)))]||0:0,deep=x=>max(pondAt(x),K.sea?K.sea(x):0);
const n2=v=>Math.round(v*100)/100,dump=()=>({r:R&&{...R,x:n2(R.x),t:n2(R.t),vv:n2(R.vv),A:n2(R.A)},p:P&&{...P,L:n2(P.L)},k:{size:K.size,wide:K.wide}}),sync=o=>{if(o.k.size!==K.size)setSize(o.k.size);K.wide=o.k.wide;R=o.r&&{...o.r};if(!o.p){if(P){P=null;dep.fill(0)}}else if(!P||P.sd!==o.p.sd)pond(o.p.x,{...o.p}),refill();else{P.L=o.p.L}};
function hit(x,big){const tp=K.top?K.top(x):0,h=max(deep(x),tp),n=big?3+(Math.random()*3|0):Math.random()<.45?2:1;rp.push({x,y:h,t:0,l:big?.3:.13,big,w:h>.7&&h>tp});if(rp.length>2200)rp.shift();for(let i=0;i<n;i++)dr.push({x,y:h,y0:h,v:big?rnd(55,96)*sqrt(K.jump):rnd(20,62)*sqrt(K.jump),u:rnd(-1,1)*(big?30:17),t:0,r:big?rnd(1.1,1.8):rnd(.7,1.3),c:Math.random()<.42?1:0});if(dr.length>7500)dr.splice(0,dr.length-7500)}
// ---- 画 ----
const FH=4;
function fog(g,H,front){const hi=K.high*50,nx=max(8,floor(W/5)),ny=max(8,floor(hi*1.15/FH));if(!FC||FC.width!==nx||FC.height!==ny){FC=document.createElement('canvas');FC.width=nx;FC.height=ny;FX=FC.getContext('2d');ID=FX.createImageData(nx,ny)}const D=ID.data,sx=W/nx,drift=R?R.x*.35:T*3;let any=0;const sl=R?.22*R.dir*cl(R.vv/18):0;
 const base=[],resid=ST*.16*(R?0:1);for(let i=0;i<nx;i++){const x=i*sx;let a=0;if(R){// 雾比水花铺得更宽，也先到
   const r=R,w=r.w*1.0,s=(x-r.x)*r.dir,L=s>0?w*.62:w*.8,q=abs(s)/L,m=r.mode=='pop'?ez(r.t/18):1;if(q<1)a=(1-q)*(1-q)*(1+q*1.1)*m*(r.end?mix(1,.35,ez((r.t-r.end)/16)):1);a=(.42*a+.75*inten(x))*mix(.6,1.1,K.size)}else if(resid>.004){const l=last;if(l){const q=abs(x-l.x)/(l.w*.6);a=resid*max(0,1-q*q)}}base.push(a);if(a>.003)any=1}
 if(!any)return;for(let j=0;j<ny;j++){const y=(ny-1-j+.5)*FH,u=y/hi,v0=u<1?pow(1-u,1.25)*(1-.25*u):0,lo=exp(-y/13);for(let i=0;i<nx;i++){const k=(j*nx+i)*4,b=base[i];if(b<.003){D[k+3]=0;continue}const x=i*sx;
  // 一缕缕往下沉的浓淡：横向窄、竖向长，边都是软的
  const X=x+y*sl,f=.6*ns(X*.0085-T*.03,y*.006+T*.5)+.25*ns(X*.03+7,y*.013+T*1.7)+.15*ns(X*.085+31,y*.02+T*3.2),veil=.5+f*1.0,mist=.62+.7*ns(x*.03+50+T*.12,y*.07-T*.1);
  const a=b*(v0*.62*veil+lo*.42*mist)*K.fog;D[k]=172+lo*22;D[k+1]=189+lo*20;D[k+2]=201+lo*18;let A8=a*255;if(K.sun){const s=K.sun(x,y);if(s>.01){D[k]+=(255-D[k])*s*.85;D[k+1]+=(233-D[k+1])*s*.85;D[k+2]+=(186-D[k+2])*s*.85;A8*=1+.45*s}}A8=A8<12?A8*A8/12-.6:A8+(TB[(k*7+floor(T*30)*131)&65535]-.5)*2.2;D[k+3]=max(0,min(225,A8))}}
 FX.putImageData(ID,0,0);g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';if(!front){g.globalAlpha=.6}else g.globalAlpha=K.clean?.3:.55;g.drawImage(FC,0,H-ny*FH,W,ny*FH);g.restore()}
let last=null;
function ground(g,H){// 湿痕
 const n=wet.length;if(!K.clean)for(let i=0;i<n;i+=2){const a=wet[i];if(a<.03)continue;g.fillStyle=`rgba(112,142,160,${(.5*a).toFixed(2)})`;g.fillRect(i*G,H-.9-.5*a*TB[i*37&65535],G*2+.2,2)}
 if(!P)return;let i=0;while(i<n){if(dep[i]<=.05){i++;continue}let k=i;while(k<n&&dep[k]>.05)k++;const x0=(i-1)*G,x1=k*G,pt=[];
  // 水面是平的，只在边上收成圆的
  for(let q=i;q<k;q++){const e=min(q-i+1,k-q)*G,top=min(P.L*.95+.35,.7+dep[q]*2.2),rd=sqrt(cl(1-pow(1-min(1,e/(3+P.L*2.2)),2)));pt.push([q*G,H-top*rd])}
  const path=()=>{g.beginPath();g.moveTo(x0,H+1);for(const p of pt)g.lineTo(p[0],p[1]);g.lineTo(x1,H+1)};path();g.closePath();g.fillStyle='rgba(127,178,204,.68)';g.fill();const gr=g.createLinearGradient(0,H-P.L,0,H);gr.addColorStop(0,'rgba(94,151,182,0)');gr.addColorStop(1,'rgba(74,132,166,.55)');g.fillStyle=gr;g.fill();
  g.beginPath();pt.forEach((p,j)=>j?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.strokeStyle='rgba(227,243,249,.85)';g.lineWidth=.7;g.stroke();i=k}}
function splash(g,H){for(const q of rp){const u=q.t/q.l,y=H-q.y;if(q.w){const m=(q.big?9:4.5)*sqrt(u)+1;g.strokeStyle=`rgba(239,249,253,${(.8*(1-u)).toFixed(2)})`;g.lineWidth=.6;g.beginPath();g.ellipse(q.x,y+.6,m,m*.2,0,0,7);g.stroke()}else{const m=(q.big?4.5:2.2)*(.4+u);g.fillStyle=`rgba(196,216,227,${(.65*(1-u)).toFixed(2)})`;g.fillRect(q.x-m,y-.9,m*2,.8)}}
 for(const c of[0,1,2]){g.fillStyle=c==2?`rgba(214,230,238,${K.sa??.5})`:c?'rgba(104,132,150,.85)':'rgba(222,235,242,.92)';for(const p of dr)if(p.c==c&&!(K.sun&&K.sun(p.x,p.y)>.28))g.fillRect(p.x-p.r/2,H-p.y-p.r,p.r,p.r)}
 if(K.sun)for(const p of dr){const s=K.sun(p.x,p.y);if(s<=.28)continue;g.fillStyle=p.c==1?`rgba(236,190,104,${(.55+.4*s).toFixed(2)})`:`rgba(255,246,218,${(.7+.3*s).toFixed(2)})`;g.fillRect(p.x-p.r*.55,H-p.y-p.r,p.r*1.1,p.r*1.1)}}
const draw=(g,H,mid,g2)=>{if(R)last={x:R.x,w:R.w};fog(g,H,0);if(mid)mid();g2=g2||g;ground(g2,H);splash(g2,H);fog(g2,H,1)};
const spit=(x,y,n,k,nx=0,ny=1,floor0)=>{for(let i=0;i<n;i++){const v=rnd(18,58)*sqrt(K.jump)*k;dr.push({x,y,y0:floor0??y-3,v:ny*v+rnd(4,12),u:nx*v*.7+rnd(-12,12),t:0,r:rnd(.6,1.15),c:2})}},ring=(x,m)=>rp.push({x,y:deep(x),t:0,l:.55,big:m,w:1});
return{init,spit,ring,deep,hit,setSize,roll,start,step,draw,say,K,stopRain,inten,get R(){return R},get P(){return P},get n(){return dr.length},pondAt,dump,sync,drain(v){if(P){P.L-=v;if(P.L<=0){P=null;dep.fill(0)}else refill()}},prof,get wetAny(){return dr.length||rp.length||ST>.004||wet.some(v=>v>.03)},get W(){return W},clear(){R=null;P=null;dep.fill(0);wet.fill(0);dr=[];rp=[];ST=0}}})();
