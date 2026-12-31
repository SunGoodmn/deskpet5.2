// ================== 前半段：走来、转身、展翅、菜梗托起、打坐、说话、升起 ==================
const Pre=(()=>{
/*FLY*/
/*POSE*/
/*WALK*/
var msg='',wm='走到底边正中间',seq=[];
const FR=(()=>{const lp=(p,z,u)=>[mix(p[0],z[0],u),mix(p[1],z[1],u)],at=(p,a,l)=>[p[0]+cos(a/DEG)*l,p[1]-sin(a/DEG)*l];
/*SIT*/
// ---------- 一只翅膀，三个姿势之间连着变：收在身边 F、张开 O、放到身前 M ----------
const WF={s:[25,-82],a1:-80,l1:30,a2:-98,l2:16,hA:-97,hl:9,out:-91,inn:-100,pl:.33,wr:.72,A0:-88,A1:-94,L:33,ds:1,fs:.35,bd:0,pw:.8},
 WO={s:[17,-80],a1:-28,l1:36,a2:9,l2:47,hA:26,hl:30,out:34,inn:-47,pl:.97,wr:1.12,A0:-97,A1:-56,L:48.6,ds:0,fs:1,bd:11,pw:1},
 WM={s:[27,-81],a1:-60.6,l1:36.7,a2:-153.4,l2:31.3,hA:-184,hl:8,out:-172,inn:-198,pl:.35,wr:.42,A0:-70,A1:-97,L:42,ds:1,fs:-1,bd:-5,pw:.62};
const WL={...WO,a1:-37,a2:-6,hA:3,out:9,inn:-34,L:33,wr:.92,pl:.86,A0:-92,A1:-44,bd:5},WU={...WO,a1:46,a2:74,hA:92,out:100,inn:8,A0:-78,A1:-14,pl:.9,L:44},
 WD={...WM,a2:WM.a2+360,hA:WM.hA+360,out:WM.out+360,inn:WM.inn+360};
// 从头顶收回腹前：肘先往下沉，小臂再转到胸前，往下按到肚子
const down=u=>{const e=ease(u*1.35),v=cl((u-.12)/.88),f=mix(v,ease(v),.45),o=wl(WU,WD,f);for(const k of['a1','l1','s'])o[k]=k=='s'?lp(WU.s,WD.s,e):mix(WU[k],WD[k],e);for(const k of['pl','pw','L','wr','ds'])o[k]=mix(WU[k],WD[k],e);return o};
const wl=(a,b,u)=>{const o={};for(const k in a)o[k]=Array.isArray(a[k])?lp(a[k],b[k],u):mix(a[k],b[k],u);return o},short=(o,k)=>{o.pl*=k;o.L*=mix(1,k,.45);return o};
function wing(w){const c3=(a,b)=>{const p=v=>[1,3,5].map(i=>parseInt(v.slice(i,i+2),16)),A=p(a),B1=p(b);return`rgb(${A.map((v,i)=>mix(v,B1[i],w.ds)|0)})`},C={};for(const k of['p','s','t','g','m','l','e'])C[k]=c3(PAL.bot[k],PAL.top[k]);const E=C.e,s0=w.s,el=at(s0,w.a1,w.l1),wr=at(el,w.a2,w.l2),ti=at(wr,w.hA,w.hl),PL=[70,75,82,90,98,106,112,113,106,90],V2='rgba(18,22,36,.17)',sA=u=>mix(w.A0,w.A1,Math.pow(u,1.1)),sL=u=>w.L*mix(1,w.wr,u);let o='';
 for(let i=0;i<4;i++){const u=i/4,p=lp(s0,el,.25+u*.75);o+=fe(...p,mix(w.A0-7,w.A0,u),w.L*mix(.72,.98,u),14,-2,C.t,E,{shaft:1,vane:V2})}
 for(let i=0;i<9;i++){const u=(i+.4)/9,p=lp(el,wr,u);o+=fe(...p,sA(u),sL(u),mix(15,12.5,w.ds),mix(-3,5,u)*(1-w.ds),i%2?C.s:C.t,E,{shaft:1,vane:V2})}
 for(let i=0;i<10;i++){const u=i/9,p=lp(wr,ti,.02+u*.95);o+=fe(...p,mix(w.inn,w.out,Math.pow(u,.92)),PL[i]*w.pl,mix(17,12.5,u)*w.pw,w.bd*mix(.9,.8,u),i%2?C.p:C.s,E,{shaft:1,vane:V2,sharp:u>.45})}
 const cs=mix(1,.62,w.ds);for(let i=0;i<9;i++){const u=i/8,p=lp(wr,ti,u*.95);o+=fe(...p,mix(w.inn,w.out,Math.pow(u,.92)),mix(35,33,u)*mix(.35,1,w.pl),13*w.pw,w.bd*.5,C.g,E,{vane:V2})}
 for(let i=0;i<11;i++){const u=(i+.3)/11,q1=(u-.35)/.65,p=u<.35?lp(s0,el,.2+u/.35*.8):lp(el,wr,q1);o+=fe(...p,u<.35?w.A0-4:sA(q1),32*cs*(u<.35?1:mix(1,w.wr,q1)),13,0,C.g,E,{vane:V2})}
 for(let i=0;i<9;i++){const u=i/8,p=lp(wr,ti,u*.9);o+=fe(...p,mix(w.inn+4,w.out-2,Math.pow(u,.92)),20*mix(.4,1,w.pl),11*w.pw,0,C.m,E)}
 for(let i=0;i<12;i++){const u=(i+.3)/12,q1=(u-.35)/.65,p=u<.35?lp(s0,el,.15+u/.35*.85):lp(el,wr,q1);o+=fe(...p,u<.35?w.A0-4:sA(q1)+3,20*cs*(u<.35?1:mix(1,w.wr,q1)),11.5,0,C.m,E)}
 // 手臂：沿骨头的一条，两边留出厚度
 const n0=a=>[-sin(a/DEG),-cos(a/DEG)],up=(p,a,k)=>{const v=n0(a);return[p[0]+v[0]*k,p[1]+v[1]*k]},pt=p=>F(p[0])+' '+F(p[1]),th=mix(9,8,w.ds),hm=(w.a2+w.hA)/2,em=(w.a1+w.a2)/2,ed=k=>[up(s0,w.a1,k*th*1.1),up(lp(s0,el,.5),w.a1,k*th*1.25),up(el,em,k*th*1.2),up(lp(el,wr,.5),w.a2,k*th),up(wr,hm,k*th*.85),up(ti,w.hA,k*4)],sm2=(P,first)=>{let d=(first?'M':'L')+pt(P[0]);for(let i=1;i<P.length-1;i++)d+=`Q${pt(P[i])} ${pt(lp(P[i],P[i+1],.5))}`;return d+'L'+pt(P[P.length-1])};
 const web=Math.max(0,w.fs)*(1-w.ds);if(web>.05){const m=lp(s0,wr,.5),t=lp(m,el,mix(1,.3,web));o+=`<path d="M${pt(s0)}Q${pt(up(t,w.a2,4))} ${pt(up(wr,hm,6))}L${pt(el)}Z" fill="${C.l}" stroke="${E}" stroke-width="1.2" stroke-linejoin="round"/>`}
 o+=`<path d="${sm2(ed(1),1)}Q${pt(at(ti,w.hA,5))} ${pt(ed(-1)[5])}${sm2(ed(-1).reverse(),0)}Z" fill="${C.l}" stroke="${E}" stroke-width="1.2" stroke-linejoin="round"/>`;
 let sc='';for(const[A,B1,a,N]of[[s0,el,w.a1,4],[el,wr,w.a2,5]])for(let i=0;i<N;i++){const p=lp(A,B1,(i+.5)/N);for(const k of[-4,2.4])sc+=`M${F(p[0]-3.3+k*.4)} ${F(p[1]-1.3+k)}q3.3 4.6 6.6 0`}
 return o+`<path d="${sc}" fill="none" stroke="${E}" stroke-width=".9" stroke-linecap="round" opacity=".7"/>`}
// ---------- 正面的乌鸦：wo 张翅 0..1，me 收到打坐 0..1，sq 横向压扁（转身用） ----------
function front(p){const u=p.me,T=PAL.top;let o='',tl='';Q.lid=p.lid*100;const by=mix(0,9,u)+12*(p.cr||0);
 const spread=mix(26,96,Math.max(p.wo,u));for(const i of[0,8,1,7,2,6,3,5,4]){const v=(i-4)/4;tl+=fe(v*7.5,-32+by*u,-90+v*spread/2,mix(47,56,u)-6*v*v,13,0,i%2?'#232A3D':'#283046',T.e,{shaft:1})}
 const cy=12*(p.cr||0),dip=v=>1-.44*sin(PI*cl(v)),pose=u>0?down(p.mr/.8):p.up>0?wl(WL,WU,p.up):short(wl(WF,WL,p.wo),dip(p.wo)),both=v=>`<g transform="scale(-1 1)">${v}</g><g>${v}</g>`,w=u<1?`<g transform="translate(0 ${F(cy)})">${both(wing(pose))}</g>`:'',arm=sm(.86,1,u),behind=u>0?p.mr<.2:p.wo>.3;
 const leg=k=>{const v=ease(u*1.15),hip=[k*13,-30+cy],fo=lp([k*15,H-3],[-k*19,-10.5],v),kn=lp([k*(14.5+cy*.75),-10+cy*.2],[k*mix(16,Q.knee*.35,v),-17],v),st=(d,wd,c)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${wd}" stroke-linecap="round" stroke-linejoin="round"/>`,hp=lp(hip,[k*(Q.knee-3),-28],v),d=`M${F(hp[0])} ${F(hp[1])}Q${F(kn[0])} ${F(kn[1])} ${F(fo[0])} ${F(fo[1])}`,ts=[0,1,2].map(i=>lp([[-9,1.6],[9,1.6],[0,4.6]][i],[[-k*10,-3.4],[-k*10.5,2],[-k*6,6]][i],v)).map(q=>`M${F(fo[0])} ${F(fo[1])}Q${F(fo[0]+q[0]*.58)} ${F(fo[1]+q[1]*.35-1)} ${F(fo[0]+q[0])} ${F(fo[1]+q[1])}`);return st(d,7,'#5E4E40')+st(d,5,L)+ts.map(q=>st(q,5.8,'#5E4E40')).join('')+ts.map(q=>st(q,4.1,L)).join('')};
 o+=tl;if(behind)o+=w;if(u<.5)o+=leg(-1)+leg(1);
 o+=`<g transform="translate(0 ${F(by)})">`+[-1,1].map(k=>`<path d="M${k*4} -44C${k*8} -52 ${k*28} -52 ${k*29} -38C${k*28} -27 ${k*20} -20 ${k*15.5} -13C${k*8} -20 ${k*3} -32 ${k*4} -44Z" fill="${D}" stroke="${R}" stroke-width="1.4" opacity="${F(1-ease(u*1.6))}"/>`).join('');
/*TORSO*/
 o+='</g>';if(u>=.5)o+=leg(1)+leg(-1);if(u>.3)o+=`<g transform="translate(0 -36) scale(${F(mix(.3,1,ease((u-.3)/.5)))}) translate(0 36)">`+[-1,1].map(k=>`<path d="M${k*3} -36C${k*10} -42 ${k*(Q.knee-2)} -38 ${k*(Q.knee+6)} -23C${k*(Q.knee+9)} -14 ${k*(Q.knee+3)} -7 ${k*(Q.knee-5)} -9C${k*(Q.knee-14)} -12 ${k*7} -16 ${k*3} -36Z" fill="${D}" stroke="${R}" stroke-width="1.4" stroke-linejoin="round"/>`).join('')+'</g>';
 if(!behind)o+=u>0?`<g transform="translate(0 ${F(by)})" opacity="${F(1-arm*arm)}">${w}</g>`:w;if(arm>0){const[a,hd]=armS();o+=`<g transform="translate(0 9)" opacity="${F(Math.min(1,arm*1.7))}">${both(hd+a)}</g>`}
 o+=`<g transform="translate(0 ${F(by)})">`;
/*NECK*/
 const tp=u>0?ease((p.mr-.14)/.12)*(1-ease((p.mr-.58)/.16)):0;return o+face(HY,p.mouth||0)+'</g>'+(tp>0?`<g transform="translate(0 ${F(by)})" opacity="${F(tp)}">${w}</g>`:'')}
return{front,Q}})(),front=FR.front;
// ---------- 种子拼成的字 ----------
const words=t=>{try{return[...new Intl.Segmenter('zh',{granularity:'word'}).segment(t)].map(o=>o.segment)}catch{return[...t]}};
let SD0=null,SK0='';
function seedText(txt){const EM=22,K=5,SPC=1.13,cw=c=>/[\u0000-\u00ff]/.test(c)?.6:SPC,len=t=>[...t].reduce((a,c)=>a+cw(c),0),tot=[...txt].length,per=tot<=12?12:Math.max(9,Math.ceil(tot/Math.ceil(tot/12))+1),L=[''];
 for(const wd of words(txt)){if(L[L.length-1]&&len(L[L.length-1]+wd)/SPC>per&&!/^[，。！？、；：,.!?…”』」）]/.test(wd))L.push('');for(const c of wd){if(len(L[L.length-1]+c)/SPC>per+1)L.push('');L[L.length-1]+=c}}
 const c=document.createElement('canvas'),W=Math.ceil((Math.max(...L.map(len))+1)*EM*K),HH=Math.ceil(L.length*EM*1.2*K);c.width=W;c.height=HH;const y=c.getContext('2d',{willReadFrequently:true});y.font=`${EM*K}px KuaiLe,'PingFang SC',sans-serif`;y.textAlign='center';y.textBaseline='middle';L.forEach((t,i)=>{t=t.trim();let x=W/2-len(t)*EM*K/2;for(const c of t){const w=cw(c)*EM*K;y.fillText(c,x+w/2,(i+.5)*EM*1.2*K);x+=w}});
 // 每个点离笔画边有多远：种子先沿笔画正中排，像串珠子
 const a=y.getImageData(0,0,W,HH).data,D1=new Float32Array(W*HH);for(let i=0;i<D1.length;i++)D1[i]=a[i*4+3]>120?1e3:0;
 for(let i=W;i<D1.length;i++)if(D1[i])D1[i]=Math.min(D1[i],D1[i-1]+1,D1[i-W]+1,D1[i-W-1]+1.41,D1[i-W+1]+1.41);
 for(let i=D1.length-W-1;i>=0;i--)if(D1[i])D1[i]=Math.min(D1[i],D1[i+1]+1,D1[i+W]+1,D1[i+W+1]+1.41,D1[i+W-1]+1.41);
 const P=[];for(let i=0;i<D1.length;i++)if(D1[i]>1.5)P.push(i);P.sort((p,q)=>Math.round(D1[q]/2)-Math.round(D1[p]/2)||p-q);
 const sp=1.55*K,G=new Map(),out=[];for(const i of P){const x=i%W,v=i/W|0,gx=x/sp|0,gy=v/sp|0;let ok=1;for(let u=-1;u<2&&ok;u++)for(let w=-1;w<2;w++){const q=G.get((gx+u)+(gy+w)*4096);if(q&&q.some(o=>(o[0]-x)**2+(o[1]-v)**2<sp*sp)){ok=0;break}}if(!ok)continue;const k=gx+gy*4096;G.has(k)?G.get(k).push([x,v]):G.set(k,[[x,v]]);
  out.push({x:(x-W/2)/K,y:(v-HH)/K,a:rnd(0,PI),r:rnd(.93,1.12),q:rnd(0,1),sx:rnd(-19,19),j:rnd(-1,1),c:rnd(0,1)})}
 return{P:out,w:W/K-EM*.6,h:HH/K}}
// tf：聚成字的时间；fl：0..1 往上飞散
function drawText(c,x0,y0,k,ti,fl){if(!Q0.txt.trim())return;const key=Q0.txt+(document.fonts.check('20px KuaiLe',Q0.txt)?1:0);if(key!==SK0){SK0=key;SD0=seedText(Q0.txt)}
 const hw=SD0.w/2||1,L=[];for(const p of SD0.P){const de=(p.x/hw+1)*.5*.75+p.q*.3,u=cl((ti-de)/1);if(u<=0)continue;const e=ease(u),f=cl((fl*1.5-p.q*.3-(p.x/hw+1)*.1)/1),up=f*f*.6+f*.4;L.push([mix(p.sx/k,p.x,e)+sin(PI*u)*p.j*5+p.j*up*7+sin(f*5+p.q*6)*1.2*f,mix(6/k,p.y,1-(1-u)**2.2)-up*46,p,Math.min(1,u*5)*(1-ease(f)),mix(.75,1,e)])}
 c.save();c.translate(x0,y0);c.scale(k,k);const el=(q1,g)=>{const[x,y,p,al,z]=q1;c.globalAlpha=al;c.beginPath();c.ellipse(x,y,1.02*p.r*z+g,.76*p.r*z+g,p.a,0,2*PI);c.fill()};
 c.fillStyle='#6f5c3a';for(const o of L)el(o,.34);for(const o of L){c.fillStyle=o[2].c<.5?'#F6EDD6':o[2].c<.8?'#EFE2C2':'#FBF6E8';el(o,0)}
 c.fillStyle='#fff';for(const[x,y,p,al,z]of L){c.globalAlpha=al*.8;c.beginPath();c.arc(x-.3*z,y-.32*z,.27*z,0,2*PI);c.fill()}c.restore()}
// ---------- 时间表 ----------
let c1=null,wk=null,WT=4,lastT=1e9;const KS=.5,E1=.38,E2=.34;
const TL=()=>{const a=WT+E1+E2,b=a+.3,c=b+1.05,d=c+2.1,e=d+Q0.hold,f=e+2.7,g=f+.9,h=g+1.2,i=h+2.6,j=i+.25,k=j+2.05+Q0.say;return{turn:WT,sw:WT+E1,std:a,open:b,low:c,up:d,fold:e,sat:f,gho:g,sink:h,in:i,txt:j,fly:k,end:k+FLY}};
const FLY=2.6,Q0={hold:.8,say:2.5,txt:''};
const start=w=>{me.y=0;face=1;me.x=-Math.min(w/2+26,170);cur={...UP};T=0;bT=-1e9;wk=walk(0);WT=wk.dur;lastT=0};
function svg(t,o){ // o：地面 g、菜梗顶离地多高 top(0..1)、画布宽
 const K0=TL(),G=o.g;if(t<K0.sw){const el=document.createElementNS('http://www.w3.org/2000/svg','g');if(!c1||c1.host!==o.el){o.el.innerHTML='<g class="sc"></g>';c1=make(o.el.firstChild);c1.host=o.el}me.y=G;T=t*1000;let s;if(t<WT)s=wk.step(t,.016);else{const u=ease((t-WT)/E1);s=stand();s.p=[0,G];body(s,UP);s.ps=88*u;s.feet=BX.map(b=>[b,H,0]);const z=ease((t-WT-E1*.45)/(E1*.55));s.sx=mix(1,.42,z);s.p=[mix(0,1.5,z),G];msg='停下，头先转过来看你'}draw(c1,s);return null}
 if(c1){c1=null}
 const wo=ease((t-K0.open)/(K0.low-K0.open)),ur=cl((t-K0.low)/(K0.up-K0.low)),up=t<K0.low?0:ease(ur)+(t>K0.up-.25?.06*sin((t-K0.up+.25)*4)*Math.exp(-(t-K0.up+.25)*1.5):0),cr=sm(K0.open-.1,K0.low-.15,t)*(1-ease(ur*1.25)),me0=cl((t-K0.fold)/(K0.sat-K0.fold)),me1=me0<1?mix(me0,ease(me0),.6):1,sq=mix(.5,1,ease((t-K0.sw)/E2)),lift=ease((ur-.06)/.94),gh=ease((t-K0.gho)/(K0.sink-K0.gho)),si=cl((t-K0.sink)/(K0.in-K0.sink)),sk=mix(si*si,ease(si),.6),bl=t%3.7<.13&&me1<.2?1:0;
 msg=t<K0.std?'转过身来，正对着你':t<K0.open?'站定':t<K0.low?'身子往下压，打开翅膀':t<K0.up?'双手从两侧往上举，菜梗跟着升起来':t<K0.fold?'举过头顶':t<K0.sat?'双手从胸前收回腹前交叉，盘腿坐下':t<K0.gho?'坐在菜梗上':t<K0.sink?'身子慢慢变虚':t<K0.in?'往下没入菜梗，菜梗从上往下变紫':t<K0.fly?'断口上浮出米白的种子，聚成一行字':'字往上飞，越来越淡';
 const top=o.top*lift,stY=G-top,br=me1>=1?.6*sin((t-K0.sat)*2.6)*(1-gh):0,y=stY-mix(H-3-2*lift,-1,me1)*KS-(o.rim*lift*mix(.55,1,me1))+br+sk*76,sh=lift>0&&lift<1?.5*sin(t*46):0;let h='';
 if(t<K0.in){const cr1=front({wo,up,cr,me:me1,mr:me0,lid:me1>0?ease((me0-.35)/.5):bl}),bd=`<g transform="translate(${F(sh)} ${F(y)}) scale(${F(KS*sq*mix(1,.8,sk))} ${KS})">${cr1}</g>`;
  // 虚化以后，断口前沿以下的部分先淡掉，再整个往下没进去
  const ry=stY-6.3,mk=v=>`<rect x="-300" y="-400" width="600" height="${F(ry+400)}" fill="#fff"/><path d="M-24.5 ${F(ry-1)}H24.5C23 ${F(ry+3.6)} 12 ${F(ry+5.6)} 0 ${F(ry+5.6)}C-12 ${F(ry+5.6)} -23 ${F(ry+3.6)} -24.5 ${F(ry-1)}Z" fill="#fff"/><rect x="-300" y="${F(ry)}" width="600" height="300" fill="#fff" opacity="${F(v)}"/>`;
  h=gh>0?`<mask id="gm" maskUnits="userSpaceOnUse" x="-300" y="-400" width="600" height="900">${mk(1-gh)}</mask><g mask="url(#gm)"><g opacity="${F(mix(1,.5,gh)*(1-.35*sk)*(1-ease((si-.8)/.18)))}">${bd}</g></g>`:bd}
 return{h,lift,sh,pur:cl((sk-.1)/.86),text:t>K0.txt?c=>{const k=Math.min(1,(o.w-10)/((SD0?SD0.w:Q0.txt.length*25)+6));drawText(c,0,stY-o.rim-13,k,t-K0.txt,cl((t-K0.fly)/FLY))}:null}}
return{svg,start,TL,Q:Q0,dur:()=>TL().end,msg:()=>msg,ph:(p)=>{const k=TL();return[0,k.open-.2,k.fold-.2,k.gho-.2][p]}}})();
