from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1100,'height':1000},device_scale_factor=2);g.on('pageerror',lambda e:print('ERR',e.stack[:400]))
    g.goto('file:///home/claude/life/index.html');g.wait_for_timeout(300);g.evaluate("()=>{__s.start();__s.run(false)}");bx=g.locator('#st').bounding_box();T=0
    for i,t in enumerate((.2,1.4,2.4,3.4,7,10,12.5,16,19.3,19.6,22,25,28.3,28.6,32,35,38.5,42,46,50)):
        ms=g.evaluate("n=>{for(let i=0;i<n;i++)__s.tick(1/60);const a=performance.now();__s.render();return performance.now()-a}",round((t-T)*60));T=t;g.screenshot(path=f'v{i:02d}.png',clip={'x':bx['x']+134,'y':bx['y'],'width':800,'height':bx['height']});print(t,round(ms),g.locator('#t1').text_content())
    g.set_viewport_size({'width':360,'height':740});g.wait_for_timeout(300);print(g.evaluate('document.documentElement.scrollWidth'))
