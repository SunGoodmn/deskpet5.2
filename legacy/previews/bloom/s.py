from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1100,'height':1000},device_scale_factor=2);g.on('pageerror',lambda e:print('ERR',e.stack[:300]))
    g.goto('file:///home/claude/bloom/index.html');g.wait_for_timeout(400);bx=g.locator('#st').bounding_box()
    for i,q in enumerate((8,22,60,78,90,100)):
        g.evaluate("q=>{__b.Q.f=q;__b.render()}",q);g.screenshot(path=f'v{i}.png',clip={'x':bx['x']+184,'y':bx['y'],'width':700,'height':bx['height']})
    g.evaluate("()=>document.getElementById('rs').click()");g.screenshot(path='p.png');print(g.evaluate("()=>{const t=performance.now();for(let i=0;i<5;i++)__b.render();return (performance.now()-t)/5}"));g.set_viewport_size({'width':360,'height':740});g.wait_for_timeout(300);print(g.evaluate('document.documentElement.scrollWidth'))
