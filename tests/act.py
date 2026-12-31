# act.py：逐个动作跑一遍，报错、NaN、瞬移、最后有没有回到平时
from pathlib import Path
_ROOT = Path(__file__).resolve().parent.parent
import sys,json
from playwright.sync_api import sync_playwright
L=[dict(id=1,b=dict(x=0,y=0,width=1512,height=982),x0=0,x1=1512,y0=38,y1=982,top=38,fl=982,cm=50,primary=True)]
JS="""([L,names])=>{const w=__w,out=[];w.screens(L);for(const nm of names){const [k,arg]=nm.split(':');Object.assign(w.E,{veg:1,snail:0,crow:1,pool:1,sun:1});w.reset('none');w.Nt.hr=arg=='pm'?16:9;const g0=()=>w.get(),C=w.C;w.use(0);w.arrive(0,700);
 const run=(s,f)=>{let e=0;for(let i=0;i<s*50;i++){if(k!='nap')w.idle=0;w.tick(.02);if(i%5==0)w.frame();if(f&&f(i))return i/50}return s};
 const o={k:nm,msgs:[],jump:0,nan:0,err:''};let pv=null,last='';try{run(6);C.poopAt=C.meetAt=C.fun=1e9;C.big=-1e9;
 if(k=='hide'||k=='poke'||k=='seeds')for(let i=0;i<6;i++)g0().seeds.push({sc:0,x:560+i*40,y:g0().scr[0].h,stuck:1,wall:0,l:i%2==1,ph:1,age:0,r:0});
 run(1.5);if(k=='wall'){w.Nt.Lt.st=0;let n=0;do{w.Nt.Lt.st=0;w.Nt.sun(1)}while(!w.Nt.Lt.wall&&n++<200);o.wall=w.Nt.Lt.wall;C.fq='bask'}
 else if(k=='pin'){w.Fe.load({w:[3,0,0,2],t:[3,0,0,5]});C.fq='preen'}
 else if(k=='worm'){C.wk=arg||'';C.fq='worm'}
 else if(k=='poke'){w.doIt('hide');run(60,()=>w.Hide.H.on&&w.C.m=='b')}
 else if(k=='nap'){w.idle=1e6}
 else{const ok=w.doIt(k);if(!ok)o.err='不能做'}
 const chk=()=>{const g=g0(),S=g.snapG;if(S){const P=S.p||[S.x,S.y];if(!isFinite(P[0]+P[1]+(S.th||0)+(S.hc?S.hc[0]+S.hc[1]:0)+(S.R||0)+(S.ow||0)))o.nan++;if(pv){const d=Math.hypot(P[0]-pv[0],P[1]-pv[1]);if(d>22){o.jump=Math.max(o.jump,d|0);o.jm=g.msg}}pv=P}else pv=null;if(g.msg.replace(/\d+.*/,'')!==last){last=g.msg.replace(/\d+.*/,'');if(o.msgs.length<60&&!o.msgs.includes(last))o.msgs.push(last)}return false};
 let st=0;const T=k=='poke'?0:run(400,()=>{chk();if(C.act||C.goB||g0().snapG&&g0().snapG.phi&&C.m=='w')st=1;return st&&!C.act&&!C.goB&&C.m=='b'&&!C.fq});o.t=T.toFixed(0);
 if(k=='poke')for(let n=0;n<3;n++){const H=w.Hide.Hl;w.cursor(H.x+0,38+944-3);o['点'+n]=w.Hide.poke();run(60,()=>{chk();return !H.req&&C.m=='b'&&!C.act});run(3);o['状态'+n]=[w.Hide.H.on,+H.m.toFixed(1),+H.cv.toFixed(1),H.n,H.busy]}
 o.end=[C.m,C.act,w.PM&&g0().seeds.length,w.Hide.H.on]}catch(e){o.err=e.stack.slice(0,700)}
 out.push(o)}return out}"""
N=sys.argv[1:] or ['bath','bask','bask:pm','wall','wall:pm','preen','pin','feather','feather','feather','feather','sleep','nap','stretch','worm:shake','worm:stomp','worm:snap','worm:dead','hide','poke']
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page();g.on('pageerror',lambda e:print('ERR',str(e)[:600],(e.stack or '')[:600]));g.set_default_timeout(0);g.goto((_ROOT / 'app/world-sim.html').as_uri())
    for o in g.evaluate(JS,[L,N]):print(json.dumps(o,ensure_ascii=False)[:1500])
    b.close()
