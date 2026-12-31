// 青蛙的同伴（预览用替身）：蜗牛 Sn、蜜蜂 Hv。装程序时换成真的 sn / Bz
const Stg=(()=>{const{sin,cos,PI,hypot,min,max,abs}=Math,cl=(u,a=0,b=1)=>min(b,max(a,u)),ez=u=>{u=cl(u);return u*u*(3-2*u)},mix=(a,b,u)=>a+(b-a)*u,rnd=(a,b)=>a+Math.random()*(b-a),DG=180/PI,n=v=>v.toFixed(2);
const k=.55,RR=31*k;
const Sn={on:0,x:0,fl:1,e:1,ph:0,mv:1,st:'crawl',t:0,d:0,dv:0,
 put(x,fl){Object.assign(this,{on:1,x,fl,e:1,mv:1,st:'crawl',t:0,d:0,dv:0})},go(st){this.st=st;this.t=0},
 step(d){if(!this.on)return;this.t+=d;this.dv+=(-this.d*420-this.dv*15)*d;this.d+=this.dv*d;let m=0;if(this.st=='crawl'){m=1;this.x+=6.5*this.fl*d*this.mv}else if(this.st=='hide')this.e=max(0,this.e-d*4.2);else if(this.st=='peek'){this.e=min(1,this.e+d*(this.e<.5?.32:.55));if(this.e>=1)this.go('crawl')}this.mv+=(m-this.mv)*min(1,d*4);this.ph+=d*.65*this.mv},
 C(){const q=ez(this.e);return[this.x-this.fl*9*q*k,mix(-31,-42.4,q)*k+this.d]},
 frame(a){const c=this.C(),r=RR-.9,b=a/DG;return{x:c[0]+sin(b)*r,y:c[1]-cos(b)*r,th:a}},
 svg(){return this.on?`<g transform="translate(${n(this.x)} ${n(this.d*.5)}) scale(${this.fl*k} ${k})">${Snail.svg({e:this.e,b:0,g:1,ph:this.ph,mv:this.mv,rot:0,sniff:0,sw:0})}</g>`:''}};
// 蜂：fly 朝 to() 飞；back 趴在巢上；held 被舌头粘着
let BS=[],N=null;const mk=o=>{const b={x:0,y:0,vx:0,vy:0,f:1,T:rnd(0,9),s:rnd(0,9),m:'fly',al:1,v:80,...o};BS.push(b);return b};
const Hv={get list(){return BS},get N(){return N},mk,clear(){BS=[];N=null},
 nest(x,H,sd){const L=Bee.cells(.62,0,1),b=max(...L.map(c=>c.y))+5;N={x,H,sd,b,h:Bee.comb(L,0,0)};for(let i=0;i<4;i++){const y=i?rnd(10,b-22):b-9,cs=L.filter(c=>abs(c.y-y)<9),c=cs[Math.random()*cs.length|0]||L[0];mk({m:'back',x:x-sd*c.x*1,y:-H+c.y,a:rnd(0,360),low:!i})}},
 step(d){for(const b of BS){b.T+=d;if(b.m=='fly'){const t=b.to?b.to(b):null;if(!t)continue;const dx=t[0]-b.x,dy=t[1]-b.y,l=hypot(dx,dy)||1,s=min(b.v,l*3.4+14),w=min(1,l/46)*30+7,q=1-Math.exp(-d*5.2);b.vx+=(dx/l*s+w*sin(b.T*3.1+b.s)+w*.5*sin(b.T*7.3+b.s*2)-b.vx)*q;b.vy+=(dy/l*s+w*.9*sin(b.T*3.9+b.s*1.7)+w*.4*sin(b.T*8.9)-b.vy)*q;b.x+=b.vx*d;b.y+=b.vy*d;if(abs(b.vx)>5)b.f=b.vx>0?1:-1;if(b.end&&l<5)b.gone=1}if(b.gone)b.al-=d*3}BS=BS.filter(b=>b.al>0)},
 under(){return N?`<g transform="translate(${n(N.x)} ${n(-N.H)}) scale(${-N.sd} 1)">${N.h}</g>`:''},
 over(){return BS.map(b=>{const K=.56;if(b.m=='back')return`<use href="#bee_back" transform="translate(${n(b.x)} ${n(b.y)}) rotate(${n(b.a+3*sin(b.T*2+b.s))}) scale(${K})"/>`;const id=(b.ang?'d':'f')+(Math.floor(b.T*26)%2),r=cl(b.vy*.09,-24,24)+cl(abs(b.vx)*.05,0,9),z=b.z??1;return`<use href="#bee_${id}" transform="translate(${n(b.x)} ${n(b.y)}) scale(${b.f*K*z} ${K*z}) rotate(${n(r)})" opacity="${n(cl(b.al))}"/>`}).join('')}};
return{Sn,Hv}})();
