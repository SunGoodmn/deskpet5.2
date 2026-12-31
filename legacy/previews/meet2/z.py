from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1100,'height':950},device_scale_factor=3);g.on('pageerror',lambda e:print('ERR',e.stack[:300]))
    g.goto('file:///home/claude/meet2/index.html');g.wait_for_timeout(300);g.evaluate("()=>{__m.run(false);Math.random=(()=>{let s=7;return()=>(s=(s*16807)%2147483647)/2147483647})();__m.set('carry','none');let i=0;while(!/歪过/.test(__m.get().msg)&&i++<4000)__m.tick(10);}")
    bx=g.locator('#sv').bounding_box()
    for n,t in enumerate((.3,.25,.4,.15,.12,.12,.12,.2,.5,.35,.2,.35)):
        g.evaluate("t=>{for(let i=0;i<t*100;i++)__m.tick(10);__m.render()}",t)
        x,y=g.evaluate("[__m.get().sn.x/__m.get().ww,__m.get().sn.y]");Y=y*1.6
        g.screenshot(path=f'z{n:02d}.png',clip={'x':bx['x']+x*bx['width']-95,'y':bx['y']+Y-120,'width':150,'height':140})
