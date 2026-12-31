from playwright.sync_api import sync_playwright
T="""([a,e,N])=>{__m.run(false);__m.set(a,e);let o={nan:0,crawlBad:0,js:{},max:0,ends:{},oob:0,wst:0};let c0=__m.get().cnt,pv=null,t=0,cu=c0,ps='';
 for(let i=0;i<400000&&__m.get().cnt<c0+N;i++){const m0=__m.get().msg;__m.tick(12);if(i%5==0)__m.render();t+=.012;const q=__m.get(),s=q.snap,n=q.sn;if(![...s.hc,s.th,s.R,s.gl,...s.p,s.k||0,...s.feet.flat(),n.x,n.y,n.k,n.rot,n.e].every(Number.isFinite))o.nan++;
  if(n.st!='gone'&&n.st!='held'&&(n.x<8||n.x>q.ww-8||n.y>q.GY+1))o.oob++;
  if(pv&&pv.sx*s.sx>0&&s.p[0]>-200&&pv.p[0]>-200&&s.p[0]>0&&pv.p[0]>0){const d=Math.max(Math.abs(s.p[0]-pv.p[0]),Math.abs(s.p[1]-pv.p[1]),Math.abs(s.th-pv.th)/2);if(d>9){const k=m0.slice(0,6)+'>'+q.msg.slice(0,6);o.js[k]=Math.max(o.js[k]||0,+d.toFixed(1))}}pv={p:[...s.p],th:s.th,sx:s.sx};
  if(q.cnt!=cu){o.ends[ps]=(o.ends[ps]||0)+1;o.max=Math.max(o.max,t);t=0;cu=q.cnt}else ps=n.st+(n.naked?'·光':'')}
 o.done=__m.get().cnt-c0;o.max=+o.max.toFixed(1);return JSON.stringify(o)}"""
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1100,'height':950});g.on('pageerror',lambda e:print('ERR',e.stack[:300]))
    g.goto('file:///home/claude/meet2/index.html');g.wait_for_timeout(300)
    for a in (['fly','',5],['step','',5],['side','eat',5],['side','leave',5],['side','none',5],['tiny','',4],['carry','eat',6],['carry','leave',5],['carry','none',6],['','',30]):print(a,g.evaluate(T,a),flush=True)
    g.evaluate("()=>{__m.set('carry','eat');for(let i=0;i<5000&&!/馋/.test(__m.get().msg);i++)__m.tick(10);for(let i=0;i<30;i++)__m.tick(10);__m.render()}");g.screenshot(path='p.png')
    g.set_viewport_size({'width':360,'height':740});g.wait_for_timeout(200);print(g.evaluate(T,['','',12]),g.evaluate('document.documentElement.scrollWidth'));g.evaluate("()=>{__m.set('step','');for(let i=0;i<5000&&!/踩着壳/.test(__m.get().msg);i++)__m.tick(10);__m.render()}");g.screenshot(path='m.png')
