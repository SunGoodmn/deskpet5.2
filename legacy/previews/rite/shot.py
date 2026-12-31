import sys,asyncio
from playwright.sync_api import sync_playwright
ts=[float(x) for x in sys.argv[1].split(',')];W=int(sys.argv[2]) if len(sys.argv)>2 else 900
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':W,'height':900});er=[]
    pg.on('pageerror',lambda e:er.append(str(e)));pg.goto('file:///home/claude/rite/index.html');pg.wait_for_timeout(700)
    print(er[:3]);
    try: print(pg.evaluate("[document.documentElement.scrollWidth,innerWidth,JSON.stringify(__s.Pre.TL())]"))
    except Exception as e: print(e)
    pg.evaluate("__s.run(false)")
    for i,t in enumerate(ts):
        pg.evaluate("t=>{__s.from(0);const n=Math.round(t*30);for(let i=0;i<n;i++)__s.tick(1/30);__s.render()}",t)
        pg.locator('#st').screenshot(path=f'/tmp/r{i}.png') if pg.locator('#st').count() else pg.screenshot(path=f'/tmp/r{i}.png')
    print(er[:3],pg.evaluate("document.querySelector('#st').innerHTML.includes('NaN')"));b.close()
