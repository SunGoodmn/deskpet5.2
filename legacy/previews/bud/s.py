from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1100,'height':1000},device_scale_factor=2);g.on('pageerror',lambda e:print('ERR',e.stack[:300]))
    g.goto('file:///home/claude/bud/index.html');g.wait_for_timeout(300);bx=g.locator('#st').bounding_box()
    for i,q in enumerate((0,15,35,65,85,100)):
        g.evaluate("q=>{__b.Q.g=q;__b.render()}",q);g.screenshot(path=f'v{i}.png',clip={'x':bx['x']+334,'y':bx['y']+100,'width':400,'height':bx['height']-100})
    g.evaluate("()=>document.getElementById('rs').click()");g.screenshot(path='p.png');print(g.evaluate("()=>{const t=performance.now();for(let i=0;i<20;i++)__b.render();return (performance.now()-t)/20}"));g.set_viewport_size({'width':360,'height':740});g.wait_for_timeout(200);print(g.evaluate('document.documentElement.scrollWidth'))
