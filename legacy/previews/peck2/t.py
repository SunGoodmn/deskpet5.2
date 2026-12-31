from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1100,'height':950},device_scale_factor=2);g.on('pageerror',lambda e:print('ERR',e))
    g.goto('file:///home/claude/peck2/index.html');g.wait_for_timeout(300);g.evaluate("__s.run(false)")
    T="""([l,f,mv])=>{__s.set(f,l,[60],mv);let e0=__s.get().eaten,nan=0,js={},pv=null,idle=0,mi=0,hist={},near=0,miss=0;
     for(let i=0;i<60000;i++){if(i%2500==0)__s.add();const a=__s.get().msg;__s.tick(10);const q=__s.get(),s=q.snap;hist[q.msg]=(hist[q.msg]||0)+1;
      if(![...s.hc,s.th,s.R,s.gl,...s.p,s.k||0,...s.feet.flat()].every(Number.isFinite))nan++;
      const lv=q.seeds.filter(z=>z.on&&!z.gone&&!z.toy).length;if(lv&&!q.job){idle++;mi=Math.max(mi,idle)}else idle=0;
      if(pv&&pv.sx==s.sx){const d=Math.max(Math.abs(s.p[0]-pv.p[0]),Math.abs(s.p[1]-pv.p[1]),Math.abs(s.th-pv.th)/2);if(d>5){const k=a.slice(0,6)+'>'+q.msg.slice(0,6);js[k]=Math.max(js[k]||0,d.toFixed(1))}}pv={th:s.th,p:[...s.p],sx:s.sx}}
     const q=__s.get();for(const k in hist)hist[k]=Math.round(hist[k]/600);return JSON.stringify({l,f,mv,eaten:q.eaten-e0,left:q.seeds.length,nan,maxIdleMs:mi*10,js,hist})}"""
    for a in ([0,None,''],[1,None,''],[0,3,''],[0,2,'skip']):print(g.evaluate(T,a))
    g.set_viewport_size({'width':360,'height':740});g.wait_for_timeout(200);print(g.evaluate(T,[0,None,'']));print('w',g.evaluate('document.documentElement.scrollWidth'));g.evaluate("__s.run(true)");g.wait_for_timeout(900);g.screenshot(path='m.png')
    g.set_viewport_size({'width':1100,'height':950});g.wait_for_timeout(200);bx=g.locator('#sv').bounding_box();n=0
    g.evaluate("()=>{__s.run(false);__s.set(3,0,[46]);for(let i=0;i<2000&&!/使劲/.test(__s.get().msg);i++)__s.tick(5)}")
    for i in range(8):
        g.evaluate("()=>{for(let i=0;i<9;i++)__s.tick(5);__s.render()}");g.screenshot(path=f'z{n}.png',clip={'x':bx['x']+90,'y':bx['y']+190,'width':300,'height':bx['height']-190});n+=1
