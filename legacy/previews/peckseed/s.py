from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1100,'height':900});g.on('pageerror',lambda e:print('ERR',e))
    g.goto('file:///home/claude/peckseed/index.html');g.wait_for_timeout(400);g.screenshot(path='p.png');n=0
    for f,l,N,st in ((1,0,14,.18),(2,1,24,.19)):
        g.evaluate("([f,l])=>{__s.run(false);__s.set(f,l)}",[f,l])
        for i in range(N):
            g.evaluate("s=>{for(let i=0;i<s*100;i++)__s.tick(10);__s.render()}",st);bx=g.locator('#sv').bounding_box();g.screenshot(path=f'f{n:02d}.png',clip={'x':bx['x']+60,'y':bx['y']+140,'width':320,'height':bx['height']-140});n+=1
