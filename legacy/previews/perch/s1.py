from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1700,'height':1100});g.on('pageerror',lambda e:print('ERR',e))
    g.goto('file:///home/claude/perch/t.html');g.screenshot(path='a.png')
