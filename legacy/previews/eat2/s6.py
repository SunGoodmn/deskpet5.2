from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1100,'height':900});g.on('pageerror',lambda e:print('ERR',e))
    g.goto('file:///home/claude/eat2/index.html');g.wait_for_timeout(1500)
    for w,a,s in ((1,'half',70),(0,'all',62)):
        g.evaluate("([w,a,s])=>{__e.run(false);__e.S.where=w;__e.setw(w);__e.A[a]();for(let i=0;i<s/.03;i++){__e.step(.03);__e.render()}}",[w,a,s]);g.locator('#st').screenshot(path=f'z{w}.png');print(g.inner_text('#t1'))
