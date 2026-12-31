from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1100,'height':900});g.on('pageerror',lambda e:print('ERR',e))
    g.goto('file:///home/claude/lay/index.html');g.wait_for_timeout(300);bx=g.locator('#st').bounding_box();n=0
    def clip(w): return {'x':bx['x']+(230 if w==0 else 0),'y':bx['y'],'width':620,'height':bx['height']}
    for w,k,a,ds in ((0,'cabbage','give',()),(1,'lettuce','give',())):
        g.evaluate("([w,k,a])=>{const P=__p;P.run(false);P.Q.where=w;P.Q.kind=k;P.fit();P.play(a);P.run(false)}",[w,k,a])
        g.evaluate("a=>{let i=0;while(!(a=='give'?__p.get().pl.st=='shed':__p.get().pl.fall)&&i++<2000){__p.tick(12);if(i%3==0)__p.render()}__p.render()}",a)
        for d in ds or (0,15,40,130):
            g.evaluate("d=>{for(let i=0;i<d;i++){__p.tick(12);__p.render()}}",d);g.screenshot(path=f'y{n:02d}.png',clip=clip(w));n+=1
