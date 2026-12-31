from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1100,'height':1000});g.on('pageerror',lambda e:print('ERR',e));g.goto('file:///home/claude/lay/index.html');g.click('[data-a=tug]');g.wait_for_timeout(7500);g.screenshot(path='y90.png');g.set_viewport_size({'width':360,'height':740});print(g.evaluate('document.documentElement.scrollWidth'))
