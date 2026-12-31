from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1100,'height':950},device_scale_factor=2);g.on('pageerror',lambda e:print('ERR',e))
    g.goto('file:///home/claude/poop/index.html');g.wait_for_timeout(300);g.evaluate("__o.run(false)");n=0
    for m in('stop','go'):
        g.evaluate("m=>{__o.mode(m);let i=0;while((__o.get().pt>=0||Math.abs(__o.get().me.x-130)>4||__o.get().snap.sx<.9)&&i++<9000)__o.tick(5);__o.now()}",m)
        for i in range(12):
            g.evaluate("()=>{for(let i=0;i<30;i++)__o.tick(5);__o.render()}");x=g.evaluate("130*document.querySelector('#st').clientWidth/__o.get().ww");bx=g.locator('#st').bounding_box();g.screenshot(path=f'f{n:02d}.png',clip={'x':bx['x']+x-150,'y':bx['y']+130,'width':360,'height':bx['height']-130});n+=1
    g.evaluate("()=>{for(let i=0;i<600;i++)__o.tick(5);for(const x of [.5,.62,.74,.86])__o.add(Object.assign(__o.mk(__o.get().ww*x),{t:1}));__o.grow()}")
    for t in (2,6,12):
        g.evaluate("t=>{for(let i=0;i<t*100;i++)__o.tick(10);__o.render()}",t);g.screenshot(path=f'g{t:02d}.png',clip={'x':bx['x']+bx['width']*.42,'y':bx['y']+180,'width':600,'height':bx['height']-180})
    g.evaluate("()=>{window.QQ=[0,0,0];let pv=null;for(let i=0;i<60000;i++){if(i==30000)__o.mode('stop');__o.tick(10);const q=__o.get(),s=q.snap;if(![s.th,s.gl,...s.hc,...s.p,...s.feet.flat()].every(Number.isFinite))QQ[0]++;if(q.me.x<5||q.me.x>q.ww-5)QQ[1]++;const hx=[s.p[0]+.5*s.sx*s.hc[0],s.p[1]+.5*(s.hc[1]-s.gl)];if(pv&&q.pt>.5&&q.pt<1)QQ[2]=Math.max(QQ[2],Math.hypot(hx[0]-pv[0],hx[1]-pv[1]));pv=hx}}")
    print('nan,out,headmove/tick',g.evaluate("QQ"),g.evaluate("__o.get().k0"));g.evaluate("__o.render()");g.screenshot(path='p.png')
    g.set_viewport_size({'width':360,'height':740});g.wait_for_timeout(200);print(g.evaluate('document.documentElement.scrollWidth'))
