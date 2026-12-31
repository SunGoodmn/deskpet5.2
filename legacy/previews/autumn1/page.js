{
const $=i=>document.getElementById(i),NS='http://www.w3.org/2000/svg',dpr=Math.min(3,devicePixelRatio||1),vw=()=>document.documentElement.clientWidth;
const pic=(w,h,s,ox,oy,f,a)=>{const c=document.createElement('canvas');c.width=Math.ceil(w*s*dpr);c.height=Math.ceil(h*s*dpr);c.style.width=w*s+'px';c.style.height='auto';const g=c.getContext('2d');g.scale(s*dpr,s*dpr);g.translate(ox,oy);f(g);if(a){c.setAttribute('role','img');c.setAttribute('aria-label',a)}return c};
const cell=(box,node,name)=>{const d=document.createElement('figure');d.append(node);const t=document.createElement('figcaption');t.textContent=name;d.append(t);box.append(d);return d};
const svg=(inner,vb,w,h)=>{const s=document.createElementNS(NS,'svg');s.setAttribute('viewBox',vb.join(' '));s.setAttribute('width',w);s.setAttribute('height',h);s.innerHTML=inner;return s},D=Math.PI/180;
// ---------- 枫叶 ----------
const M=(k,c,o={})=>g=>Mp.draw(g,{k,c,R:40,curl:.2,...o});
for(const[k,c,n]of[['jz','red','鸡爪枫，红'],['yb','org','元宝枫，橙'],['tf','yel','糖枫，黄'],['fx','half','枫香，半枯'],['jz','dry','鸡爪枫，枯透']])cell($('mk'),pic(96,86,1.7,48,48,M(k,c,{rz:.12,id:k.length+c.length}),n),n);
[['平着',0,.3,0,.15],['一头翘起来',.5,.75,.1,.3],['立着',1.1,1.25,.3,.4],['翻到背面',1.7,2.35,.2,.4],['侧着落下',2.3,2.7,.9,.45],['卷起来',2.9,.55,.6,1.05]].forEach(([n,rz,rx,ry,cu],i)=>cell($('mt'),pic(84,80,1.45,42,40,M('yb','org',{rz,rx,ry,curl:cu,id:4}),n),n));
// ---------- 褐蚂蚱 ----------
const ln='<path d="M-90 .4H110" stroke="currentColor" stroke-width=".4" opacity=".45"/>';
cell($('hb'),svg(ln+Hop.svg({skin:'brown',id:'b1'}),[-62,-66,142,72],'100%','auto'),'秋天：褐蚂蚱');cell($('hb'),svg(ln+Hop.svg({id:'g1'}),[-62,-66,142,72],'100%','auto'),'夏天：绿蚂蚱');
// ---------- 草枯黄 ----------
const strip=(s,w,dry)=>pic(w,20,s,0,17,g=>{for(const ly of[1,0])for(let x=3,i=0;x<w;x+=ly?4.2:4.8,i++)for(const l of Gs.tuft(x+Gs.hs(i,2)*3,i+(ly?50:300),ly?2.7:2.1,1,dry))if(!!l.bk==!!ly)Gs.leaf(g,l)});
const gr=()=>{const b=$('gr');b.replaceChildren();const s=Math.min(6,(vw()-70)/66);for(const[n,d]of[['刚入秋',0],['两成枯了',.2],['一半枯了',.5],['八成枯了',.8],['全枯',1]])cell(b,strip(s,60,d),n)};gr();
// ---------- 野菜枯黄 ----------
const PK=[['dandelion','蒲公英',{st:['open','clock']}],['ixeris','苦荬菜',{}],['fleabane','一年蓬',{}],['shepherd','荠菜',{}],['bracken','蕨菜',{u:[1,1],gap:7}]];
const wd=()=>{const b=$('wd');b.replaceChildren();const w=46,s=Math.min(4.6,(vw()-64)/(w*4)),h=44;for(const[k,n,o]of PK){const c=pic(w*4,h,s,0,h-3,g=>{[0,.35,.7,1].forEach((d,j)=>{g.save();g.translate(w*(j+.5),0);Gs.plant(g,k,1,{...o,dry:d});g.restore()})},n+'从活着到枯透的四步');cell(b,c,n)}};wd();
// ---------- 啃菜叶 ----------
const CV={t:1,kind:'cabbage',px:100,seed:5,boltH:2.2,frill:1.2},HK=.225;
// 缺口：哪片叶子、沿叶子哪儿、哪一侧、多宽、多深
const N0=[[9,.62,1],[9,.8,1],[7,.66,-1]];
const nips=a=>{const o={};a.forEach(([r,s,e,p,w=.085,d=.62],i)=>(o[r]||(o[r]=[])).push({s,e,r:w,d,p,id:i*3+1}));return o};
// 站在叶边上：脚踩着叶边，头朝缺口。返回蚂蚱的位置和角度
const sit=(at,back)=>{const L=Math.hypot(at.b[0]-at.a[0],at.b[1]-at.a[1])||1,tx=(at.b[0]-at.a[0])/L*back,ty=(at.b[1]-at.a[1])/L*back,ox=at.c[0]-at.i[0],oy=at.c[1]-at.i[1],fl=(tx*oy-ty*ox)<0?1:-1;return{a:Math.atan2(ty,tx)/D,fl,tx,ty}};
const hop=(m,s,q,id)=>{const mx=39*HK,my=-(q.my??5)*HK,a=s.a*D,c=Math.cos(a),z=Math.sin(a),x=m[0]-(mx*c-my*s.fl*z),y=m[1]-(mx*z+my*s.fl*c);return`<g transform="translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${s.a.toFixed(1)}) scale(${HK} ${HK*s.fl})">${Hop.svg({skin:'brown',id,q})}</g>`};
const EAT={y:-19,rot:9,head:26,front:[33,-1.4],mid:[8,-1.4],hind:[-22,-1.7],ant:[-14,-36],jaw:.8,palp:.8,my:3};
const cab=(z,np,h,vb,id)=>{const box=document.createElement('div');box.className='cb';const at=[],[x,y,w,hh]=vb,c=pic(w,hh,z,-x,-y,g=>Cabbage.drawPlant(g,{...CV,nip:nips(np),nipAt:at}));let o='';if(h){const m=at.find(q=>q.rank==h.r&&Math.abs(q.n.s-h.s)<.01);if(m)o=hop(m.mouth,sit(m,h.back),h.q||EAT,id)}const s=svg(o,vb,w*z,hh*z);box.append(c,s);return box};
window.__cab=cab;
const bite=()=>{const b=$('bt');b.replaceChildren();const s=Math.min(3.4,(vw()-60)/128);
 for(const[n,np,h]of STEPS)cell(b,cab(s,np,h,VB,'e'+n.length+n.charCodeAt(0)),n)};
const VB=[-60,-104,126,108];const STEPS=[
 ['跳上来，骑在叶边上',[[10,.84,1,.002,.1,.42]],{r:10,s:.84,back:-1}],
 ['第一口：从叶边挖进去',[[10,.84,1,.35,.1,.42]],{r:10,s:.84,back:-1}],
 ['一圈圈往里挖',[[10,.84,1,.8,.1,.42]],{r:10,s:.84,back:-1}],
 ['啃完一处，挪个地方接着啃',[[10,.84,1,1,.1,.42],[10,.6,1,.65,.085,.4]],{r:10,s:.6,back:1}]];
bite();
// ---------- 放在一起 ----------
let Z=1,dry=.5;const scene=()=>{const bx=$('sc'),w=bx.clientWidth,h=bx.clientHeight,W=w/Z,H=h/Z,cs=[$('c0'),$('c1')].map(c=>{c.width=w*dpr;c.height=h*dpr;const g=c.getContext('2d');g.setTransform(Z*dpr,0,0,Z*dpr,0,h*dpr);return g}),[g,f]=cs,put=(G,x,y,F)=>{G.save();G.translate(x,y);F(G);G.restore()},hi=x=>2.05+.95*(.5+.5*Math.sin(x*.021+1)*Math.cos(x*.0083)),wide=Z==1,cx=wide?W*.3:W*.32;
 const at=[];put(g,cx,0,q=>Cabbage.drawPlant(q,{...CV,nip:nips([[10,.6,1,1,.085,.4],[10,.84,1,.7,.1,.42]]),nipAt:at}));
 for(let x=2,i=0;x<W;x+=4.6,i++)for(const l of Gs.tuft(x+Gs.hs(i,2)*4,i+50,hi(x),1,dry))if(l.bk)Gs.leaf(g,l);
 const ks=['dandelion','ixeris','fleabane','shepherd','bracken'],sx=[];for(let x=cx+(wide?115:85),i=0;x<W-16;x+=wide?70:46,i++){put(g,x,0,q=>Gs.plant(q,ks[i%5],i+1,{...(i%5==0?{st:['open','clock']}:i%5==4?{u:[1,1],gap:7}:{}),dry:Math.min(1,dry*1.05)}));sx.push(x)}
 for(let x=0,i=0;x<W;x+=5.2,i++)for(const l of Gs.tuft(x+Gs.hs(i,2)*4,i+300,hi(x)*(sx.some(q=>Math.abs(q-x)<13)||Math.abs(x-cx)<44?.42:.8),1,dry))if(!l.bk)Gs.leaf(f,l);
 const T=[['jz','red'],['yb','org'],['tf','yel'],['fx','half'],['jz','org'],['yb','red'],['tf','red'],['jz','yel']],n=wide?Math.max(4,W/90|0):4;for(let i=0;i<n;i++){const[k,c]=T[i%8],R=15+4*Gs.hs(i,5),x=(i+.25+.5*Gs.hs(i,6))/n*W,fly=i%4==2;if(Math.abs(x-cx)<30)continue;put(f,x,fly?-60-H*.12*Gs.hs(i,7):-7,q=>Mp.draw(q,{k,c,R,id:i+3,rz:Gs.hs(i,8)*6,rx:fly?.7:1.15,ry:fly?.6:.15,curl:.35}))}
 const s=$('ss');s.setAttribute('viewBox',`0 ${-H} ${W} ${H}`);const m=at.find(q=>Math.abs(q.n.s-.84)<.01);let o='';if(m)o=`<g transform="translate(${cx} 0)">${hop(m.mouth,sit(m,-1),EAT,'sc1')}</g>`;const gx=(sx[0]??W*.7)-32;s.innerHTML=o+`<g transform="translate(${gx} -7) scale(${HK})">${Hop.svg({skin:'brown',id:'sc2'})}</g>`;$('rl').style.width=50*Z+'px'};
for(const[i,z]of[['z1',1],['z3',3]])$(i).onclick=()=>{Z=z;for(const j of['z1','z3'])$(j).setAttribute('aria-pressed',j==i);scene()};
['d','l','p'].forEach((k,i,A)=>$('b'+k).onclick=()=>{document.body.dataset.bg=k;for(const j of A)$('b'+j).setAttribute('aria-pressed',j==k)});
$('dr').oninput=e=>{dry=e.target.value/100;$('dv').textContent=e.target.value+'%';scene()};
scene();new ResizeObserver(scene).observe($('sc'));let ow=vw();addEventListener('resize',()=>{if(vw()!=ow){ow=vw();gr();wd();bite()}});
}
