from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1600,'height':1300});g.on('pageerror',lambda e:print('ERR',e))
    g.goto('file:///home/claude/eat2/t.html');g.screenshot(path='a.png')
