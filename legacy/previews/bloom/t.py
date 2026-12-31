from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1100,'height':1000});g.on('pageerror',lambda e:print('ERR',e.stack[:300]))
    g.goto('file:///home/claude/bloom/index.html');g.click('#pg');g.wait_for_timeout(4000);print(g.evaluate("__b.Q.f"));g.wait_for_timeout(45000);print(g.evaluate("[__b.Q.f,document.getElementById('pg').textContent]"))
