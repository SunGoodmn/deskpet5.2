from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1100,'height':900},device_scale_factor=2);g.on('pageerror',lambda e:print('ERR',e))
    g.goto('file:///home/claude/peckseed/index.html');g.wait_for_timeout(300);n=0
    bx=g.locator('#sv').bounding_box()
    for f,l,ts in ((1,0,(.95,1.1,1.2,1.35,1.5,1.7)),(2,0,(1.2,1.6,2.2,2.9,3.55,3.6,3.65,3.7,3.75,3.82,3.9)),(2,1,(1.2,3.55,3.62,3.68,3.74,3.8,3.88))):
        g.evaluate("([f,l])=>{__s.run(false);__s.set(f,l)}",[f,l]);T=0
        for t in ts:
            g.evaluate("s=>{for(let i=0;i<s;i++)__s.tick(5);__s.render()}",round((t-T)*200));T=t
            g.screenshot(path=f'z{n:02d}.png',clip={'x':bx['x']+150,'y':bx['y']+170,'width':240,'height':bx['height']-170});n+=1
    r=g.evaluate("""()=>{const o=[];for(const l of [0,1]){__s.set(null,l);let e0=__s.get().eaten,nan=0,j=0,w='',pv=null,maxT=0,since=0;
     for(let i=0;i<60000;i++){if(i%6000==0)__s.add(8);const a=__s.get().msg;__s.tick(10);const q=__s.get(),s=q.snap;if(![...s.hc,s.th,s.R,s.gl,...s.p,s.k||0].every(Number.isFinite))nan++;if(pv&&pv.sx==s.sx){const d=Math.max(Math.hypot(s.hc[0]-pv.hc[0],s.hc[1]-pv.hc[1])/2,Math.abs(s.th-pv.th),Math.abs(s.R-pv.R)/3,Math.abs(s.p[0]-pv.p[0]));if(d>j){j=d;w=a+'>'+q.msg}}pv={hc:[...s.hc],th:s.th,R:s.R,p:[...s.p],sx:s.sx}}
     const q=__s.get();o.push([l,'eaten',q.eaten-e0,'left',q.seeds.length,'nan',nan,'maxjump',j.toFixed(2),w])}return o}""")
    for x in r:print(x)
    g.set_viewport_size({'width':360,'height':740});g.wait_for_timeout(300);g.evaluate("__s.render()");print(g.evaluate('document.documentElement.scrollWidth'));g.screenshot(path='m.png')
