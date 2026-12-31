from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();er=[]
    for w,h,n in((1200,900,'a'),(390,800,'b')):
        q=b.new_page(viewport=dict(width=w,height=h));q.on('pageerror',lambda e:er.append(e.stack[:300]));q.goto('file:///home/claude/desk/previews/frog1/index.html');q.wait_for_timeout(900);q.screenshot(path=f'/tmp/g{n}.png',full_page=True);print(q.evaluate('document.documentElement.scrollWidth'))
        for s in('[data-k=brown]','#flip','#bg','#blink'):q.click(s)
        q.wait_for_timeout(130);q.screenshot(path=f'/tmp/h{n}.png')
    print(er);b.close()
