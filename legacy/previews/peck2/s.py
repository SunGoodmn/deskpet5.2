from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1100,'height':950});g.on('pageerror',lambda e:print('ERR',e))
    g.goto('file:///home/claude/peck2/index.html');g.wait_for_timeout(400);g.screenshot(path='p.png');n=0;bx=g.locator('#sv').bounding_box()
    print(g.evaluate("[16,30,50,70,90,110,130,__s.maxX()].map(x=>{const r=__s.reach(x);return [Math.round(x),r.P,Math.round(r.x),Math.round(r.y),r.R]})"))
    for f,l,xs,mv,N,st in ((1,0,[20,60,130,300],'both',24,.12),(1,1,[60,260],'fly',16,.1),(1,0,[260],'skip',12,.1),(3,0,[70],'',28,.075)):
        g.evaluate("([f,l,x,m])=>{__s.run(false);__s.set(f,l,x,m)}",[f,l,xs,mv])
        for i in range(N):
            g.evaluate("s=>{for(let i=0;i<s;i++)__s.tick(5);__s.render()}",round(st*200));g.screenshot(path=f'f{n:02d}.png',clip={'x':bx['x']+40,'y':bx['y']+150,'width':460,'height':bx['height']-150});n+=1
