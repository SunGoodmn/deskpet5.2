import os
os.chdir('/home/claude/meet2');exec(open('gen.py').read());os.chdir('/home/claude/sleep')
crow=open('/home/claude/meet2/crow.js').read()
def one(s,a,b):
    assert s.count(a)==1,(s.count(a),a);return s.replace(a,b)
# 身体蓬起来；背上一层盖住头的羽毛（与身体同形）+ 肩羽
crow=one(crow,"rotate(${n(s.th)} ${pv[0]} ${pv[1]})`);","rotate(${n(s.th)} ${pv[0]} ${pv[1]})`+(s.pf?` translate(-5 -46) scale(${(1+.09*s.pf).toFixed(4)} ${(1+.13*s.pf).toFixed(4)}) translate(5 46)`:''));o.cov.setAttribute('transform',o.body.getAttribute('transform'));o.cov.style.display=s.un||s.sf?'':'none';o.cvb.style.display=s.un?'':'none';o.cvl.setAttribute('opacity',n(s.cv||0));o.scp.innerHTML=s.sf?scap(s.sf,s.sl||0):'';o.scp.setAttribute('opacity',Math.min(1,(s.sf||0)*3).toFixed(2));if(o.un!==!!s.un){o.un=!!s.un;o.head.parentNode.insertBefore(o.head,o.un?o.cov:o.nw)}o.brl.setAttribute('opacity',(s.nk??1).toFixed(2));")
crow=one(crow,'<g class="fold"></g>','<g class="cov"><path class="cvb" d="M-50 -46C-40 -82 -8 -98 22 -96C48 -92 52 -62 38 -40C22 -17 -14 -13 -36 -26C-46 -32 -52 -38 -50 -46Z" fill="${D}"/><path class="cvl" d="M-50 -46C-40 -82 -8 -98 22 -96C48 -92 52 -62 38 -40C22 -17 -14 -13 -36 -26C-46 -32 -52 -38 -50 -46Z" fill="none" stroke="${R}" stroke-width="1.5"/><g class="scp"></g></g><g class="fold"></g>')
crow=one(crow,"'fold','fx']","'fold','fx','cov','cvb','cvl','scp']")
# 肩羽：贴着背的几片软羽，k 掀起多少
crow=one(crow,"function make(el){","""function scap(f,k){let o='';const c=PAL.top;for(const[x,y,a,L,w]of[[-14,-79,152,27,13],[-4,-84,156,29,14],[7,-86,160,30,15],[18,-85,164,30,15],[-12,-68,148,27,13],[-1,-73,151,29,14],[10,-75,154,30,15],[21,-75,157,29,14]]){const A=(a+k*13)/DEG,d=[cos(A),sin(A)],p=[-d[1],d[0]],pt=(l,t)=>n(x+d[0]*L*l*(.35+.65*f)+p[0]*w*t)+' '+n(y+d[1]*L*l*(.35+.65*f)+p[1]*w*t);
o+=`<path d="M${pt(0,-.35)}C${pt(.3,-.62)} ${pt(.85,-.6)} ${pt(1,0)}C${pt(.85,.6)} ${pt(.3,.62)} ${pt(0,.35)}Z" fill="${D}"/><path d="M${pt(.45,-.55)}C${pt(.75,-.58)} ${pt(.93,-.35)} ${pt(1,0)}C${pt(.93,.35)} ${pt(.75,.58)} ${pt(.45,.55)}" fill="none" stroke="${R}" stroke-width="1" stroke-linecap="round" opacity=".75"/>`}return o}
function toes(cu,op){const P=(a,L)=>[cos(a/DEG)*L,sin(a/DEG)*L],e=[[-9,0],[14,0],[12.5,-2.4],[12,-5]],O=[P(172,16),P(36,22),P(2,25),P(-32,22)],C=[[-2,5],[5,7],[6.5,5],[7,3]];return e.map((v,i)=>{const x=mix(mix(v[0],O[i][0],op),C[i][0],cu),y=mix(mix(v[1],O[i][1],op),C[i][1],cu),r=i&&i<3?.45:.5;return`M0 -2Q${n(x*r)} ${n(y*r-2+op*1.4-cu*2)} ${n(x)} ${n(y)}`}).join('')}
function make(el){""")
crow=one(crow,"o.legs.forEach((l,i)=>{","o.legs.forEach((l,i)=>{const te=s.toe&&s.toe[i];l[1].setAttribute('d',te&&(te[0]||te[1])?toes(te[0],te[1]):'M-9 0L0 -2L14 0M0 -2L12 -5');")
# 伸懒腰：整条翅膀在身侧竖直垂下，肱骨略向后、前臂略向前、手向下
crow=one(crow,"let AN=65,FO=0;","let AN=65,FO=0,ST=0,SW=0;")
crow=one(crow,"if(FO>0)[[[-.72","if(ST){const g=a=>[-sin(a/DEG),-cos(a/DEG)];[[14,.12],[-12,.12],[6,.1]].forEach(([a,o],j)=>{const v=g(a+SW),h=g(a+SW+90),d=nrm([v[0],v[1],o]),b=[h[0],h[1],0],cc=nrm(add(b,d,-dot(b,d)));f[j]={d,c:cc}})}\nif(FO>0)[[[-.72")
crow=one(crow,"*(V.still?0:1)","*(V.still||ST?0:1)")
crow=one(crow,"AN=s.an;FO=s.F;","AN=s.an;FO=s.F;ST=s.st||0;SW=s.sw||0;")
crow=one(crow,"o.fw.innerHTML=wing(s.w-.025,s.m,true,TB([20,-78]));","o.fw.innerHTML=s.st?'':wing(s.w-.025,s.m,true,TB([20,-78]));")
# 下眼睑：从下往上盖
crow=one(crow,"+`<path d=\"M${n(-10*g*q1)} ${n(-7+bw)}","+(s.ll>.01?(()=>{const h0=8.9,w0=w1+.4,y0=h0*(1-1.86*Math.min(1,s.ll)),x0=w0*Math.sqrt(Math.max(0,1-(y0/h0)**2)),up=2.2;return`<path d=\"M${n(-x0)} ${n(y0)}Q0 ${n(y0-up)} ${n(x0)} ${n(y0)}A${n(w0)} ${h0} 0 ${y0<0?1:0} 1 ${n(-x0)} ${n(y0)}Z\" fill=\"#4A5473\"/><path d=\"M${n(-x0)} ${n(y0)}Q0 ${n(y0-up)} ${n(x0)} ${n(y0)}\" fill=\"none\" stroke=\"#8792B4\" stroke-width=\"1.3\" stroke-linecap=\"round\"/>`})():'')+`<path d=\"M${n(-10*g*q1)} ${n(-7+bw)}")
crow=one(crow,"rotate(${n(26*(1-ease((s.F-.5)/.5)))})","rotate(${n(26*(s.st?-.9:1)*(1-ease((s.F-.5)/.5)))})")
crow=one(crow,"TB(i?[8,yy]:[-3,yy])","TB(i?[8-(s.fem||0),yy]:[-3,yy])")
main=open('sleep.js').read().replace('/*POSE*/',pose)
h=open('page.html').read()
for k,t in [('CROW',crow),('FLY',f),('MAIN',main)]:h=h.replace('/*%s*/'%k,t)
open('index.html','w').write(h)
