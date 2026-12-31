{
const $=i=>document.getElementById(i),NS='http://www.w3.org/2000/svg',dpr=Math.min(3,devicePixelRatio||1);
// 在一张画布上按 s 倍画；原点 ox oy 是植株根的位置（单位）
const pic=(w,h,s,ox,oy,f)=>{const c=document.createElement('canvas');c.width=Math.ceil(w*s*dpr);c.height=Math.ceil(h*s*dpr);c.style.width=w*s+'px';c.style.height='auto';const g=c.getContext('2d');g.scale(s*dpr,s*dpr);g.translate(ox,oy);f(g);return c};
const cell=(box,node,name)=>{const d=document.createElement('figure');d.append(node);const t=document.createElement('figcaption');t.textContent=name;d.append(t);box.append(d);return d};
const L=(sh,c,len,w,o={})=>g=>Gs.leaf(g,{id:3,a:-Math.PI/2,cv:.18,len,w,sh,c,fl:1,...o}),T=(len,o={})=>g=>Gs.stem(g,{a:-Math.PI/2,len,cv:.1,w:.7,w1:.5,...o}),U=-Math.PI/2;
// [名字, 宽, 高, 原点x, 原点y, 画法]
const PL=[
 ['dandelion','蒲公英','高约 6 毫米。叶子贴地一圈，裂片朝叶根倒着长；一根空心茎顶一朵花，花瓣三层，外面的苞片往下翻。开完变绒球，一粒种子一把小伞。',[['花苞、开花、绒球',44,40,20,36,g=>Gs.plant(g,'dandelion',1,{st:['bud','open','clock']})],['风吹掉一半',34,36,16,32,g=>Gs.plant(g,'dandelion',2,{st:['half']})]],
  [['一片叶子',8,17,4,16,L('dan','dan',15,2.8,{root:Gs.ROOT.dandelion})],['茎',3,17,1.5,16,T(15,{col:['#BFC28A','#ABA069'],root:Gs.ROOT.dandelion})],['一片花瓣',4,8.6,2,8,g=>Gs.one(g,'dan',0,{R:7})],['花托和苞片',11,10,5.5,2,g=>Gs.cup(g,'dan',{R:8,k:0})],['一粒种子',9,9.5,4.5,3.6,g=>{g.lineJoin='round';Gs.seed(g,0,0,[0,-1,.25],5,2.8)}]]],
 ['ixeris','苦荬菜','高约 6 毫米。叶子细长，发灰绿，靠根有几个小齿；茎分叉，每叉一朵。花瓣少，中间一撮深色花药，这是它和蒲公英最好认的区别。',[['整棵',34,38,16,34,g=>Gs.plant(g,'ixeris',1)]],
  [['一片叶子',5,17,2.5,16,L('ixe','ixe',15,1.5,{root:Gs.ROOT.ixeris})],['分叉的茎',3,11,1.5,10,T(9,{w:.45,w1:.36})],['一片花瓣',4,7.4,2,6.9,g=>Gs.one(g,'ixe',0,{R:6})],['花苞',6,13,3,12,g=>Gs.head(g,'ixe',[0,0,U],{R:6,k:.3,open:.12})],['一朵花',15,12,7.5,10.5,g=>Gs.head(g,'ixe',[0,0,U],{R:6,k:.5})]]],
 ['fleabane','一年蓬','高约 6.5 毫米。根上的叶子像勺子，茎上的一片片往上变小；顶上分几叉。花瓣细，白里带一点紫，中间一粒粒黄。',[['整棵',26,40,12,36,g=>Gs.plant(g,'fleabane',1)]],
  [['根上的叶子',7,12,3.5,11,L('fleB','fle',10,2.5,{root:Gs.ROOT.fleabane})],['茎上的叶子',5,10,2.5,9,L('fleS','fle',8,1.5)],['一片花瓣',2.4,6.4,1.2,7.6,g=>Gs.one(g,'fle',0,{R:6.6})],['花苞',8,9,4,7.4,g=>Gs.head(g,'fle',[0,0,U],{R:6,k:.3,open:.15})],['一朵花',15,12,7.5,8.6,g=>Gs.head(g,'fle',[0,0,U],{R:6.6,k:.55})]]],
 ['shepherd','荠菜','高约 7 毫米。叶子一对对小裂片，顶上那片最大；细高茎，顶上一簇四瓣小白花，下面一串倒三角的果子。',[['整棵',30,42,14,38,g=>Gs.plant(g,'shepherd',1)]],
  [['根上的叶子',6,14,3,13,L('she','she',12,2.2,{root:Gs.ROOT.shepherd})],['茎上的叶子',4,7.5,2,6.4,L('sheS','she',5.8,1.3)],['一朵小花',6,6,3,3,g=>Gs.cress(g,0,0,2.6,0,1)],['一个果子',4,6,2,5.4,g=>Gs.pod(g,0,0,2.6,U)]]],
 ['bracken','蕨菜','嫩时高约 4 毫米，展开约 7.5 毫米。先是一只毛茸茸的拳头，慢慢松成三叉，每叉都从根往尖松，尖上最后展平。每个小羽片单独一片。',[['从拳头到展平',112,43,48,39,g=>Gs.plant(g,'bracken',1,{gap:22,u:[.02,.25,.5,.75,1]})]],
  [['一片小羽片',3,9,1.5,8,L('pin','fer',7,1.3,{cv:.05,lw:.2})],['卷着的一叉',13,12,6.5,10,g=>Gs.frond(g,[0,0,U,14,.12,1],.02,3)],['松开的一叉',14,14,7,12.5,g=>Gs.frond(g,[0,0,U,14,.12,1],.5,3)],['展平的一叉',15,18,7.5,16,g=>Gs.frond(g,[0,0,U,14,.1,1],1,3)]]]];
const box=$('plants');const plants=()=>{box.replaceChildren();for(const[k,n,txt,big,small]of PL){const s=document.createElement('section');s.className='pl'+(big.length+(k=='bracken')<2?' two':'');const h=document.createElement('h2');h.textContent=n;const p=document.createElement('p');p.textContent=txt;const a=document.createElement('div');a.className='bd big';const b=document.createElement('div');b.className='bd parts';const vw=document.documentElement.clientWidth,tot=big.reduce((q,z)=>q+z[1],0),S=Math.min(9.5,Math.max(5,(vw-60)/(big.length>1&&vw<700?big[0][1]:tot)));
 for(const[nm,w,hh,ox,oy,f]of big)cell(a,pic(w,hh,S,ox,oy,f),nm);for(const[nm,w,hh,ox,oy,f]of small)cell(b,pic(w,hh,Math.min(11,S*1.25),ox,oy,f),nm);s.append(h,p,a,b);box.append(s)}};plants();
$('eg').onclick=()=>{Gs.K.edge=Gs.K.edge?0:1;$('eg').setAttribute('aria-pressed',!!Gs.K.edge);plants();blades();scene()};
// 草
const blades=()=>{const b=$('blades');b.replaceChildren();const B=(o)=>g=>Gs.leaf(g,{id:5,a:U,cv:.35,len:13,w:.9,sh:'blade',c:'g1',fl:1,lw:.22,...o}),s=11;cell(b,pic(31,17,s,17,15.5,g=>{for(const l of Gs.tuft(0,4,2.6))Gs.leaf(g,l)}),'一丛');for(const[n,w,o]of[['直的',6,{}],['垂下来的',15,{cv:1.5,a:U+.25}],['老一点的',6,{c:'g3',cv:.2}],['嫩的',6,{c:'g2',cv:.5,len:10}],['被啃过的',6,{bite:.42}],['被压倒的',16,{a:-.22,cv:.12,c:'g0'}]]){const f=n=='被压倒的';cell(b,pic(w,f?6:17,s,f?1:w*.35,f?4.5:15.5,B(o)),n)}}
blades();
// ---------- 蚂蚱 ----------
const svg=(inner,vb,w,h)=>{const s=document.createElementNS(NS,'svg');s.setAttribute('viewBox',vb.join(' '));s.setAttribute('width',w);s.setAttribute('height',h);s.innerHTML=inner;return s};
$('hbig').append(svg('<path d="M-70 .4H92" stroke="currentColor" stroke-width=".4" opacity=".45"/>'+Hop.svg({pose:'rest',id:'hb'}),[-64,-70,152,76],'100%','auto'));
for(const[k,n,vb]of[['cock','起跳前：小腿整个折进大腿下面',[-62,-66,142,72]],['leap','蹬出去：后腿一条线绷直',[-74,-122,142,128]],['fly','飞：前翅抬起，后翅像折扇打开',[-66,-108,142,114]],['eat','啃叶子：低头，前脚扒着',[-62,-66,142,72]]])cell($('poses'),svg('<path d="M-90 .4H110" stroke="currentColor" stroke-width=".4" opacity=".45"/>'+Hop.svg({pose:k,id:'h'+k}),vb,'100%','auto'),n);
for(const[n,col]of[['小腿绿色（现在用的）',{}],['小腿褐色',{T:'#A9794A',TL:'#5A3A1E'}]])cell($('tib'),svg('<path d="M-90 .4H110" stroke="currentColor" stroke-width=".4" opacity=".45"/>'+Hop.svg({col,id:'t'+n.length}),[-62,-66,142,72],'100%','auto'),n);
{const b=$('hparts'),tmp=svg('',[0,0,10,10],10,10);tmp.style.cssText='position:absolute;visibility:hidden';document.body.append(tmp);const Q=Hop.parts({id:'hx',all:1}),skip=/^[AHMF]|^W$/,ord=['hd','ey','a','ja','pa','pr','th','ab','w1','w2','hc','hf','ht','hs','mc','mf','mt','ms','fc','ff','ft','fs'],pre=/^h[cfts]$|^[mf][cfts]$/;
 for(const k of ord){const p=Q.find(z=>z.k==k);if(!p)continue;const G=document.createElementNS(NS,'g');G.innerHTML=p.svg;tmp.append(G);const r=G.getBBox();G.remove();const s=Math.min(4,innerWidth/110),m=2;cell(b,svg(p.svg,[r.x-m,r.y-m,r.width+2*m,r.height+2*m],(r.width+2*m)*s,(r.height+2*m)*s),p.name)}tmp.remove()}
// ---------- 放在一起 ----------
let Z=1;function scene(){const bx=$('sc'),w=bx.clientWidth,h=bx.clientHeight,W=w/Z,H=h/Z,cs=[$('c0'),$('c1')].map(c=>{c.width=w*dpr;c.height=h*dpr;const g=c.getContext('2d');g.setTransform(Z*dpr,0,0,Z*dpr,0,h*dpr);return g}),[g,f]=cs;
 const wide=Z==1,X=u=>u*W,hi=x=>2.05+.95*(.5+.5*Math.sin(x*.021+1)*Math.cos(x*.0083)),put=(G,x,y,F)=>{G.save();G.translate(x,y);F(G);G.restore()};
 if(wide){put(g,X(.12),0,q=>Cabbage.drawPlant(q,{t:1,kind:'cabbage',px:100,seed:3,boltH:2.2,frill:1.2}));if(W>620)put(g,X(.9),0,q=>Cabbage.drawPlant(q,{t:.9,kind:'lettuce',px:100,seed:5,boltH:2.2,frill:1.2}))}
 for(let x=2,i=0;x<W;x+=5.6,i++)for(const l of Gs.tuft(x+Gs.hs(i,2)*4,i+50,hi(x)))if(l.bk)Gs.leaf(g,l);
 const st=wide?62:44,x0=wide?W*.12+70:16,x1=wide?(W>620?W*.9-76:W-14):W-14,ks=['dandelion','ixeris','fleabane','shepherd','bracken','dandelion'],sx=[];for(let x=x0,i=0;x<x1;x+=st,i++){const k=ks[i%6];put(g,x,0,q=>Gs.plant(q,k,i+1,k=='dandelion'?{st:[['open','clock'],['bud','open'],['half']][(i/6+(i%6?1:0)|0)%3]}:k=='bracken'?{u:[.05,.45],gap:7}:{}));sx.push(x)}
 for(let x=0,i=0;x<W;x+=6.4,i++)for(const l of Gs.tuft(x+Gs.hs(i,2)*4,i+300,hi(x)*(sx.some(q=>Math.abs(q-x)<13)?.42:.8)))if(!l.bk)Gs.leaf(f,l);
 const s=$('ss');s.setAttribute('viewBox',`0 ${-H} ${W} ${H}`);const a=(sx[1]??W*.4)+st*.5,b=(sx[3]??W*.6)+st*.5,c=sx[6]!=null?sx[6]+st*.5:null;$('s2').setAttribute('viewBox',s.getAttribute('viewBox'));$('s2').innerHTML=`<g transform="translate(${a} -7.5) scale(.225)">${Hop.svg({id:'s1'})}</g>`;s.innerHTML=`<g transform="translate(${Math.min(b,W-22)} -.5) scale(.3)">${Frog.svg({id:'s2'})}</g>`+(c&&wide?`<g transform="translate(${c+10} 0) scale(.55)">${Snail.svg({e:1,b:0,g:1,ph:0,mv:0,rot:0,sw:0,sniff:0})}</g>`:'');
 $('rl').style.width=50*Z+'px'}
for(const[i,z]of[['z1',1],['z3',3]])$(i).onclick=()=>{Z=z;for(const j of['z1','z3'])$(j).setAttribute('aria-pressed',j==i);scene()};
['d','l','p'].forEach((k,i,A)=>$('b'+k).onclick=()=>{document.body.dataset.bg=k;for(const j of A)$('b'+j).setAttribute('aria-pressed',j==k)});
scene();const ro=new ResizeObserver(scene);ro.observe($('sc'));
}
