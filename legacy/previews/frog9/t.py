from playwright.sync_api import sync_playwright
import subprocess
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':900,'height':800});er=[];g.on('pageerror',lambda e:er.append(str(e)[:300]))
    g.goto('file:///home/claude/desk/previews/frog9/index.html');g.wait_for_timeout(200);bx=g.locator('#bx');k=0
    print(er)
    def s(a,t):
        global k;print(k,a,t,g.evaluate(f"__t({a},{t})"));bx.screenshot(path=f'/tmp/g{k:02d}.png');k+=1
    s("'side'",.95);s('0',3);s("'veg'",.6);s('0',.85);s('0',2)
    s("'held'",.5);s('0',1);s('0',2.2);s('0',.6)
    s("'pool'",.1)
    for i in range(900):
        r=g.evaluate("__t(0,.02)")
        if r[1]=='手先着地，身子压一下' and abs(r[3]-g.evaluate('Sp.P.x'))<50:break
    s('0',.1);s('0',.2);s('0',1.5)
    s("'rain'",9);s("'rain'",1);s("'sleep'",3);s("'out'",2)
    print(er);b.close()
