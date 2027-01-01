// ================== 冬天的画面 ==================
// 后台那页算好的雪、冰、雪人、菜和蜂巢，拿到这里照着画。wa 底边一条，wu 上面其余的（墙上的菜、蜂巢、扔高的雪球），wc 盖在乌鸦脚前
const WV=(()=>{const HS=340,A={},el={},cx={};let w=null,B=null,O={x:0,y:0},Z=1,q=1,dA=0,dU=0,hiP=0,cr=null,uri='',P9=['',0,null];
for(const k of['wu','wa','wc']){el[k]=document.getElementById(k);cx[k]=el[k].getContext('2d')}
const hideAll=()=>{for(const k in el){el[k].width=el[k].height=1;el[k].style.display='none'}};
function fit(o,z){O=o;Z=z;q=Math.min(devicePixelRatio||1,1.5);if(B)size()}
function size(){const k=q*Z,W=Math.ceil(B[2]*k),H=Math.ceil(HS*k),U=Math.max(1,Math.ceil((B[3]-HS)*k)),L=(B[0]-O.x)*Z,T=(B[1]-O.y)*Z,css=(e,t,h)=>Object.assign(e.style,{display:'',left:L+'px',top:t+'px',width:W/q+'px',height:h/q+'px'});
 for(const e of[el.wa,el.wc]){e.width=W;e.height=H;css(e,T+B[3]*Z-H/q,H)}el.wu.width=W;el.wu.height=U;css(el.wu,T+B[3]*Z-H/q-U/q,U);dA=dU=1}
const rend=(a,o)=>a.hive?w.Hw.put(o):g=>{g.save();const b=a.box;if(a.wall){g.beginPath();g.rect(b.x+(a.wall>0?1:0),b.y,b.w-1,b.h);g.clip()}Cabbage.drawPlant(g,o);g.restore()};
function apply(d,V){if('cr'in d||'w9'in d){cr=V.cr;if(w&&(P9[1]||P9[2]!=null))dA=1}if(!('w0'in d)&&!w)return;
 if('w0'in d){if(!d.w0){w=null;B=null;hideAll();return}const n=JSON.parse(d.w0);if(!w){w=mkWinter();w.Fr.made=rend}B=n;w.Snow.init(n[2],n[3]);if(uri!==n[4]){uri=n[4];const m=new Image();m.onload=()=>{if(w){w.Snow.img=m;w.Win.img=m;dA=1}};m.src=uri}size();for(const k in V)if(/^w[1-8]$/.test(k)&&!(k in d))d[k]=V[k]}
 if('w1'in d){w.Snow.putH(d.w1);dA=1}if('w2'in d){w.Snow.putF(d.w2);dA=1}if('w3'in d){w.Snow.putB(d.w3);dA=1}if('w4'in d){w.Man.put(d.w4);dA=1}if('w5'in d){w.Ice.put(d.w5);dA=1}if('w6'in d){w.Win.put(d.w6);dA=1}
 if('w7'in d||'w8'in d){w.Fr.put(d.w7,'w8'in d||'w7'in d?V.w8:null);dA=dU=1}
 if('w9'in d){const o=JSON.parse(d.w9||'["",0,null]');if(o[0]!==P9[0]){w.Hw.putB(o[0]);dA=dU=1}if(o[1]||P9[1]||o[2]!==P9[2])dA=1;P9=o}
 const y0=B[3]-HS+4,S=w.Snow.w,M=w.Man.m;let hi=S.balls.list.some(b=>b.y-b.radius<y0)||M&&M.hd.y&&M.hd.st!='on'&&M.hd.y<y0+20;if(!hi){const g=S.grains;for(let i=0;i<g.count&&!hi;i++)hi=g.y[i]<y0}if(hi||hiP)dU=1;hiP=hi}
// 脚踩在雪里：脚前面再盖一层雪
function feet(c){if(!cr||!cr.p||!P9[1]||!cr.feet)return;const H=B[3],px=cr.p[0]-B[0],y=cr.p[1]-B[1],Sn=w.Snow;for(let i=0;i<2;i++){const x=px+.5*cr.sx*(cr.feet[i][0]+3-6.5),up=(cr.gl-cr.feet[i][1])*.5;if(up>3)continue;const a=Sn.hAt(Math.max(1,x-9)),b=Sn.hAt(Math.min(B[2]-1,x+9));if(a<4||b<4)continue;c.beginPath();c.moveTo(x-10,H-a*.55);c.quadraticCurveTo(x-6,y-1.4,x-3,y+.6);c.quadraticCurveTo(x+1,y+1.6,x+4,y+.4);c.quadraticCurveTo(x+7,y-1.2,x+11,H-b*.55);c.lineTo(x+11,H+1);c.lineTo(x-10,H+1);c.closePath();const e=c.createLinearGradient(0,y-1,0,H);e.addColorStop(0,'rgba(244,249,253,.97)');e.addColorStop(1,'rgba(205,219,234,.97)');c.fillStyle=e;c.fill()}}
function draw(){if(!w||!dA&&!dU)return;const k=q*Z,H=B[3];const set=(g,e,y)=>{g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,e.width,e.height);g.setTransform(k,0,0,k,0,-y*k)};
 if(dA){dA=0;const y=H-el.wa.height/k;set(cx.wa,el.wa,y);w.Snow.draw(cx.wa);w.Ice.steam(cx.wa);set(cx.wc,el.wc,y);const f=P9[2];if(f!=null)w.Ice.front(cx.wc,f,46);w.Win.fog(cx.wc);w.Ice.steam(cx.wc,1);feet(cx.wc)}
 if(dU){dU=0;const y=H-el.wa.height/k-el.wu.height/k;set(cx.wu,el.wu,y);w.Snow.draw(cx.wu)}}
return{apply,draw,fit,get w(){return w},op(v){for(const k in el)el[k].style.opacity=v}}})();
