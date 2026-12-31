// 蜗牛壳上的水珠：s = {x,y 离地高度,r 半径,e 身子伸出来多少}
const Sb=(()=>{const {sin,cos,PI,min,max,abs,sqrt}=Math,cl=v=>max(0,min(1,v)),ez=u=>{u=cl(u);return u*u*(3-2*u)},rnd=(a=0,b=1)=>a+Math.random()*(b-a);
const D={size:.85,op:.54,lens:.8,rim:0,hi:.4,num:1.7,grow:.8,spd:1,stick:1.2,trail:.6,spl:.7,sa:.55,wet:1.2};let s=null,bd=[],fall=[],wet0=0,T=0,ringT=0,RR=17;
const shell=()=>[s.x,s.y];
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
function over(g,H){const C=shell(),x=C[0],y=H-C[1];const wetS=wet0*D.wet;if(wetS>.02){g.save();g.beginPath();g.arc(x,y,RR*1.02,0,7);g.clip();g.fillStyle=`rgba(34,40,52,${(.2*wetS).toFixed(3)})`;g.fillRect(x-RR*1.1,y-RR*1.1,RR*2.2,RR*2.2);
  const q=g.createLinearGradient(0,y-RR,0,y-RR*.1);q.addColorStop(0,`rgba(232,244,250,${(.5*wetS).toFixed(3)})`);q.addColorStop(1,'rgba(232,244,250,0)');g.fillStyle=q;g.beginPath();g.ellipse(x,y-RR*.62,RR*.72,RR*.34,0,0,7);g.fill();g.strokeStyle=`rgba(240,250,254,${(.75*wetS).toFixed(3)})`;g.lineWidth=.9;g.lineCap='round';g.beginPath();g.arc(x,y,RR*.86,-2.3,-1.25+.1*sin(T*2));g.stroke();g.restore()}
 // 透明的水珠：几乎没有自己的颜色，靠上暗下亮和一点高光看出来
 const drop=(a,b,r0,st)=>{const r=r0*D.size,rx=r*(1-.12*st),ry=r*(1+.32*st);g.beginPath();g.ellipse(a,b,rx,ry,0,0,7);if(D.op>0){g.fillStyle=`rgba(205,230,242,${D.op.toFixed(2)})`;g.fill()}const q=g.createLinearGradient(0,b-ry,0,b+ry);q.addColorStop(0,`rgba(30,18,10,${(.5*D.lens).toFixed(2)})`);q.addColorStop(.45,`rgba(30,18,10,${(.08*D.lens).toFixed(2)})`);q.addColorStop(.6,'rgba(255,238,212,0)');q.addColorStop(1,`rgba(255,240,216,${(.8*D.lens).toFixed(2)})`);g.fillStyle=q;g.fill();if(D.rim>0){g.strokeStyle=`rgba(236,247,252,${D.rim.toFixed(2)})`;g.lineWidth=.28;g.stroke()}if(D.hi>0){g.fillStyle=`rgba(255,255,255,${D.hi.toFixed(2)})`;g.beginPath();g.ellipse(a-rx*.34,b-ry*.42,rx*.2,ry*.16,-.5,0,7);g.fill()}};
 for(const b of bd){const p=bp(b,C),v=min(1,b.v/2.4);if(b.v>.5&&D.trail>0){g.strokeStyle=`rgba(225,241,248,${D.trail})`;g.lineWidth=b.r*.9*D.size;g.beginPath();g.moveTo(p[0],H-p[1]);const q=bp({s:b.s,b:max(.2,b.b-.3*v)},C);g.lineTo(q[0],H-q[1]);g.stroke()}drop(p[0],H-p[1],b.r,v)}for(const f of fall)drop(f.x,H-f.y,f.r*.85,1)}

return{shake(){if(!s)return;const C=shell();for(const b of bd){const p=bp(b,C);fall.push({x:p[0]+rnd(-3,3),y:p[1],v:-rnd(20,90),r:b.r})}bd=[]},step(d,q){T+=d;if(!q){s=null;bd=[];fall=[];wet0=0;return}s={...q,surf:0};RR=q.r;water(d)},draw(g,H){if(s)over(g,H)},get left(){return s?bd.length+wet0:0}}})();
