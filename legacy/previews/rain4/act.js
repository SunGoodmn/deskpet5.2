// 蜗牛淋雨：雨前爬墙缩壳、雨打在壳上、水珠滚落、雨停探头。50 = 1 厘米，y 是离地高度
const Act=(()=>{const {sin,cos,PI,min,max,abs,sqrt}=Math,cl=v=>max(0,min(1,v)),ez=u=>{u=cl(u);return u*u*(3-2*u)},mix=(a,b,u)=>a+(b-a)*u,rnd=(a=0,b=1)=>a+Math.random()*(b-a),k=.56,RR=31*k;
const D={size:1,op:.06,lens:.6,rim:.25,hi:.85,num:1,grow:1,spd:1,stick:1,trail:.12,spl:.7,sa:.5,wet:1};
let s=null,bd=[],fall=[],wet0=0,T=0,kind='wall',ringT=0,W=1500,dripT=0;
// kind：wall 爬上墙停低处、high 爬到高处、ground 留在地上
function start(kd,w){kind=kd;W=w;bd=[];fall=[];wet0=0;const x=kd=='ground'?W*.42:min(W*.3,170);s={st:'crawl',t:0,x,h:0,surf:0,fl:kd=='ground'?1:1,flv:1,e:1,ph:0,mv:1,snf:0,sw:0,tf:null,tb:null,cu:0,to:kd=='high'?300:rnd(66,96),rain:0,b:0,shake:0};Rain.clear()}
const HOLD={on:false};
const to=(st)=>{s.st=st;s.t=0};
const rainAt=()=>Rain.inten(s.surf?20:s.x);
function rain(){if(s.rain)return;s.rain=1;Rain.start({mode:'pop',x:kind=='ground'?s.x+26:rnd(70,110),life:HOLD.on?1e9:40})}
function step(d){T+=d;s.t+=d;const t=s.t;let mv=0;s.ph+=d*.8;const go=v=>{mv=1;s.ph+=d*3.4;return d*v*max(0,1+.8*sin(s.ph))};
 switch(s.st){
 case'crawl':s.x+=s.fl*go(18);if(t>1.6)to('sniff');break;
 case'sniff':{const u=t/2.6;s.snf=ez(u*5)*(1-ez((u-.85)/.15));s.sw=sin(t*5)*9*ez(u*4)*(1-ez((u-.75)/.25));if(u>=1){s.snf=s.sw=0;if(kind=='ground'){to('walk');rain()}else to('turn')}break}
 case'walk':s.x+=s.fl*go(9);if(rainAt()>.09||t>7)to('duck');break;
 case'turn':s.fl=-1;if(t>.7)to('run');break;
 case'run':s.x-=go(34);if(s.x<34){s.x=34;to('corner')}break;
 case'corner':mv=1;s.ph+=d*3;s.cu=min(1,t/1.5);if(s.cu>=1){s.surf=1;s.h=34;s.fl=1;s.flv=1;to('climb');if(kind!='high')rain()}break;
 case'climb':s.h+=go(kind=='high'?46:26);if(s.h>=s.to){to('settle');rain()}break;
 case'settle':s.sw=6*sin(t*4)*(1-t/1.1);if(t>1.1){s.sw=0;to('duck')}break;
 // 触角先一缩，再整个收进去
 case'duck':{const L=kind=='ground'?.75:1.3,u=t/L;s.e=u<.25?1-.16*ez(u/.25):mix(.84,0,ez((u-.25)/.75));if(u>=1){s.e=0;to('shell')}break}
 case'shell':{const r=Rain.R;if(s.rain&&(!r)&&t>3){s.w0=(s.w0||0)+d;if(s.w0>3.2)to('peek')}break}
 // 先探一点头，伸一根触角试试，缩一下，再两根都出来
 case'peek':{s.e=.5*ez(t/1.1);const a=ez((t-1)/.6)*(1-ez((t-2.4)/.22))+ez((t-3)/.6),b=ez((t-3.35)/.6);s.tf=a*.8;s.tb=b*.8;s.sw=6*sin(t*4.4)*ez((t-1.4)/.4)*(1-ez((t-4)/.4));if(t>4.4)to('out');break}
 case'out':{const u=ez(t/1.6);s.e=mix(.5,1,u);s.tf=s.tb=mix(.8,1,u);s.sw=0;if(t>1.7){s.e=1;s.tf=s.tb=null;to('gone')}break}
 case'gone':if(t>.8){if(s.surf)s.h+=go(14);else s.x+=s.fl*go(14)}break}
 s.mv+=(mv-s.mv)*min(1,d*6);s.flv+=(s.fl-s.flv)*min(1,d*7);water(d)}
// 壳心在画面里的位置
function shell(){const e=ez(s.e),c=[mix(0,-9,e)*k,mix(31,31*.82+17,e)*k],f=s.surf?1:s.flv;if(s.st=='corner'){const u=ez(s.cu),a=u*PI/2,r=34,x=r*(1-u)**1.4,y=r*u**1.4;return[x+(-c[0])*cos(a)+c[1]*sin(a),y-(-c[0])*sin(a)*1+c[1]*cos(a)]}if(s.surf)return[c[1],s.h+c[0]];return[s.x+c[0]*f,c[1]]}
// ---- 雨打在壳上 ----
function water(d){const C=shell(),x=C[0],y=C[1],I=Rain.inten(x),top=Rain.K.high*50,on=I*cl((top*.95-y)/40),fl=Rain.deep(x);wet0=cl(wet0+(on>.03?on*.5:-.035)*d);
 // 雨点只从上面来：砸在壳的上半圈，水花顺着壳面往外弹
 let n=on*(.35+Rain.K.dens*.65)*d*88;Rain.K.sa=D.sa;while(n>0){if(Math.random()<n){const q=rnd(-.93,.93),a=Math.asin(q),nx=sin(a),ny=cos(a);if(Math.random()<D.spl)Rain.spit(x+nx*RR,y+ny*RR,Math.random()<.4?2:1,.62,nx,ny,y+ny*RR-RR*.9);
   if(s.e<.4&&Math.random()<.14*D.num&&bd.length<(5+9*Rain.K.size)*D.num)bd.push({s:q*rnd(.6,.98),b:max(.25,abs(a)*.7+rnd(0,.25)),r:rnd(.75,1.25),v:0,w:rnd(.1,1.4),m:Math.random()<.4?rnd(.9,1.25):rnd(1.5,2.1),t:0})}n--}
 // 水珠：先挂住，攒大了往下滑，路过壳上的纹路会顿一下；遇到别的就并进来
 for(const b of bd){b.t+=d;b.r=min(max(b.m,b.r),b.r+on*.42*d*D.grow);if((b.w-=d*(on>.02?(b.r>1.35?1.8:1):b.r>1.7?.4:b.r>1.3?.12:0))<0){b.v=min(3.4,b.v+(2.2+2*sin(b.b))*d*b.r);b.b+=b.v*d*D.spd;if(Math.random()<d*1.7*D.stick&&b.v>.7){b.w=on>.02?rnd(.08,.5)*D.stick:rnd(.3,.9);b.v=0}}
  for(const c of bd)if(c!==b&&!c.x&&!b.x&&abs(c.b-b.b)<.13*D.size&&abs(c.s-b.s)<.13*D.size){b.r=min(2.3,Math.cbrt(b.r**3+c.r**3));c.x=1;b.w=0}
  if(b.b>PI-.42){b.x=1;const p=bp(b,C);if(p[1]>fl+3)fall.push({x:p[0],y:p[1],v:0,r:b.r});else Rain.ring(p[0],0)}}
 bd=bd.filter(b=>!b.x);if(s.e>.45)for(const b of bd)b.w=min(b.w,.2);
 for(const f of fall){f.v+=620*d;f.y-=f.v*d;const g=Rain.deep(f.x);if(f.y<=g){f.x0=1;Rain.hit(f.x,0);if(g>.7)Rain.ring(f.x,0)}}fall=fall.filter(f=>!f.x0);
 // 泡在水里时，壳边一圈圈小波纹
 if(!s.surf&&fl>1.2&&(ringT-=d)<0){ringT=rnd(.35,.8);const hw=sqrt(max(0,RR*RR-(y-fl)**2));Rain.ring(x+(Math.random()<.5?-1:1)*(hw+rnd(1,3)),Math.random()<.5)}}
const bp=(b,C)=>[C[0]+RR*.97*b.s*sin(b.b),C[1]+RR*.97*cos(b.b)*sqrt(1-.25*b.s*b.s)];
function svg(H){const t=s,f=abs(t.flv)<.08?.08*t.fl:t.flv,K=k;let tf;if(t.st=='corner'){const u=ez(t.cu),a=u*90,r=34;tf=`translate(${(r*(1-u)**1.4).toFixed(2)} ${(H-r*u**1.4).toFixed(2)}) rotate(${a.toFixed(1)}) scale(${-K} ${K})`}else if(t.surf)tf=`translate(0 ${(H-t.h).toFixed(2)}) rotate(90) scale(${-K} ${K})`;else tf=`translate(${t.x.toFixed(2)} ${H.toFixed(2)}) scale(${(K*f).toFixed(4)} ${K})`;
 return`<g transform="${tf}">${Snail.svg({e:t.e,b:0,g:1,ph:t.ph,mv:t.mv,rot:0,sniff:t.snf,sw:t.sw,...(t.tf!=null?{tf:t.tf,tb:t.tb}:{})})}</g>`}
// 画在蜗牛上面、水和前景雾下面
function over(g,H){const C=shell(),x=C[0],y=H-C[1];const wetS=wet0*D.wet;if(wetS>.02){g.save();g.beginPath();g.arc(x,y,RR*1.02,0,7);g.clip();g.fillStyle=`rgba(34,40,52,${(.2*wetS).toFixed(3)})`;g.fillRect(x-RR*1.1,y-RR*1.1,RR*2.2,RR*2.2);
  const q=g.createLinearGradient(0,y-RR,0,y-RR*.1);q.addColorStop(0,`rgba(232,244,250,${(.5*wetS).toFixed(3)})`);q.addColorStop(1,'rgba(232,244,250,0)');g.fillStyle=q;g.beginPath();g.ellipse(x,y-RR*.62,RR*.72,RR*.34,0,0,7);g.fill();g.strokeStyle=`rgba(240,250,254,${(.75*wetS).toFixed(3)})`;g.lineWidth=.9;g.lineCap='round';g.beginPath();g.arc(x,y,RR*.86,-2.3,-1.25+.1*sin(T*2));g.stroke();g.restore()}
 // 透明的水珠：几乎没有自己的颜色，靠上暗下亮和一点高光看出来
 const drop=(a,b,r0,st)=>{const r=r0*D.size,rx=r*(1-.12*st),ry=r*(1+.32*st);g.beginPath();g.ellipse(a,b,rx,ry,0,0,7);if(D.op>0){g.fillStyle=`rgba(205,230,242,${D.op.toFixed(2)})`;g.fill()}const q=g.createLinearGradient(0,b-ry,0,b+ry);q.addColorStop(0,`rgba(30,18,10,${(.5*D.lens).toFixed(2)})`);q.addColorStop(.45,`rgba(30,18,10,${(.08*D.lens).toFixed(2)})`);q.addColorStop(.6,'rgba(255,238,212,0)');q.addColorStop(1,`rgba(255,240,216,${(.8*D.lens).toFixed(2)})`);g.fillStyle=q;g.fill();if(D.rim>0){g.strokeStyle=`rgba(236,247,252,${D.rim.toFixed(2)})`;g.lineWidth=.28;g.stroke()}if(D.hi>0){g.fillStyle=`rgba(255,255,255,${D.hi.toFixed(2)})`;g.beginPath();g.ellipse(a-rx*.34,b-ry*.42,rx*.2,ry*.16,-.5,0,7);g.fill()}};
 for(const b of bd){const p=bp(b,C),v=min(1,b.v/2.4);if(b.v>.5&&D.trail>0){g.strokeStyle=`rgba(225,241,248,${D.trail})`;g.lineWidth=b.r*.9*D.size;g.beginPath();g.moveTo(p[0],H-p[1]);const q=bp({s:b.s,b:max(.2,b.b-.3*v)},C);g.lineTo(q[0],H-q[1]);g.stroke()}drop(p[0],H-p[1],b.r,v)}for(const f of fall)drop(f.x,H-f.y,f.r*.85,1)}
const say=()=>({crawl:'天还没变，照常爬',sniff:'竖起触角，闻到要下雨了',turn:'掉头，往墙边去',run:'赶紧往墙边爬',corner:'转过墙角',climb:kind=='high'?'一直往高处爬，那里淋不到':'爬上墙一点点',settle:'就停这儿',walk:'没当回事，接着爬',duck:'缩进壳里',peek:'雨停了，先伸一根触角试试',out:'探出头来',gone:'没事了，接着爬'}[s.st]||(Rain.R?(kind=='high'?'缩在高处，一点也没淋着':Rain.deep(s.x)>1.5&&!s.surf?'雨打在壳上，脚下积起了水':'雨打在壳上，水珠顺着壳滚下来'):'雨停了，壳上还挂着水珠'));
return{D,HOLD,start,step,svg,over,say,shell,get s(){return s},get n(){return bd.length},done:()=>s.st=='gone'&&s.t>4}})();
