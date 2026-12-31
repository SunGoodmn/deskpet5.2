from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1100,'height':950},device_scale_factor=2);g.on('pageerror',lambda e:print('ERR',e.stack[:400]))
    g.goto('file:///home/claude/meet2/index.html');g.wait_for_timeout(300);bx=g.locator('#sv').bounding_box()
    for nm,a,e,st,N,W in (('step','step','',.3,40,300),('fly','fly','',.3,40,300),('carry','carry','none',.16,32,300),('tiny','tiny','',.25,24,300)):
        import glob,os
        for f in glob.glob(f'{nm}_*.png'):os.remove(f)
        g.evaluate("([a,e])=>{__m.run(false);Math.random=(()=>{let s=7;return()=>(s=(s*16807)%2147483647)/2147483647})();__m.set(a,e);let i=0;while(/溜达/.test(__m.get().msg)|| i<3){__m.tick(10);if(++i>3000)break}}",[a,e])
        for n in range(N):
            g.evaluate("t=>{for(let i=0;i<t*100;i++)__m.tick(10);__m.render()}",st)
            c=dict(bx) if not W else {'x':bx['x']+g.evaluate("__m.get().sn.x>0&&__m.get().sn.st!='gone'?(window.LX=__m.get().sn.x)/__m.get().ww:LX/__m.get().ww")*bx['width']-W/2-40,'y':bx['y']+bx['height']-230,'width':W+40,'height':230}
            g.screenshot(path=f'{nm}_{n:02d}.png',clip=c)
