from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1100,'height':950},device_scale_factor=2);g.on('pageerror',lambda e:print('ERR',e))
    g.goto('file:///home/claude/poop/index.html');g.wait_for_timeout(300);n=0
    adv="t=>{for(let i=0;i<t*100;i++){__o.tick(10);__o.render()}}"
    for k in('cabbage','lettuce'):
        g.evaluate("k=>{__o.Q.kind=k;__o.setS('perch');__o.run(false);let i=0;while(!/丹田/.test(__o.get().msg)&&i++<4000){__o.tick(10);__o.render()}}",k)
        for t in (.02,.5,.55,.25,.5,.7,1.0,1.5):
            g.evaluate(adv,t);bx=g.locator('#st').bounding_box();g.screenshot(path=f'h{n:02d}.png',clip={'x':bx['x']+bx['width']*.52-170,'y':bx['y']+130,'width':300,'height':bx['height']-130});n+=1
    print(g.evaluate("()=>{let nan=0,cy=0,l=0,nf=0;for(let i=0;i<30000;i++){__o.tick(10);if(i%3==0)__o.render();const q=__o.get(),s=q.snap;if(![s.th,...s.hc,...s.p].every(Number.isFinite))nan++;if(q.flows.length>nf)cy++;nf=q.flows.length}return [nan,cy,__o.get().poops.length]}"))
    g.screenshot(path='p.png');g.evaluate("()=>{__o.setS('walk');__o.run(false);for(let i=0;i<900;i++)__o.tick(10);__o.render()}");g.screenshot(path='p2.png')
    g.set_viewport_size({'width':360,'height':740});g.evaluate("()=>{__o.setS('perch');__o.run(false);for(let i=0;i<900;i++){__o.tick(10);__o.render()}}");g.wait_for_timeout(200);print(g.evaluate('document.documentElement.scrollWidth'));g.screenshot(path='m.png')
