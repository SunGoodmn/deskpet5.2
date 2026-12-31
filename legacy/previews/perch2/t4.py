from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1100,'height':900});g.on('pageerror',lambda e:print('ERR',e))
    g.goto('file:///home/claude/perch2/index.html');g.wait_for_timeout(2500);g.click('[data-a=give]');g.wait_for_timeout(3000);g.screenshot(path='p.png');g.set_viewport_size({'width':360,'height':740});g.wait_for_timeout(200);print(g.evaluate('document.documentElement.scrollWidth'))
