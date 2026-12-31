from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':900,'height':800});er=[];g.on('pageerror',lambda e:er.append(str(e)))
    g.goto('file:///home/claude/desk/previews/wreck1/index.html');bx=g.locator('#bx');k=0
    def s(a,t,kd='null'):
        global k;print(a,t,g.evaluate(f"__t({a},{t},{kd})"));bx.screenshot(path=f'/tmp/w{k:02d}.png');k+=1
    s("'snap'",1.8,"'cabbage'");s('0',.35);s('0',.55);s('0',.35);s('0',2.5)
    s("'fall'",1.8,"'lettuce'");s('0',.5);s('0',1.5);s("'both'",8,"'cabbage'")
    s("'nest'",.2,"'cabbage'");s('0',.25);s('0',.9)
    print(er);b.close()
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':900,'height':800});er=[];g.on('pageerror',lambda e:er.append(str(e)))
    g.goto('file:///home/claude/desk/previews/wreck1/index.html');g.click('#again');bb=g.locator('#bx').bounding_box()
    def at(x,y):return bb['x']+bb['width']*x,bb['y']+bb['height']-y
    X,Y=at(.345,60);g.mouse.move(X,Y);say=lambda:g.inner_text('#say')
    g.mouse.down(button='right');g.wait_for_timeout(900);print(say());g.mouse.up(button='right');g.wait_for_timeout(60);print(say())
    g.wait_for_timeout(500);g.mouse.down(button='right');g.mouse.move(X-20,Y,steps=3);g.wait_for_timeout(2300);print(say(),g.evaluate('Wk.p.dir'));g.mouse.up(button='right');g.wait_for_timeout(2500);print(g.evaluate('Wk.p.top.rest'),g.evaluate('Wk.p.top.y'))
    g.mouse.move(X,Y);g.mouse.down();g.wait_for_timeout(2300);g.mouse.up();g.wait_for_timeout(1500);print(say())
    X,Y=at(.79,10);g.mouse.click(X,Y);print(g.evaluate('Wk.n'));g.mouse.click(X,Y,button='right');g.wait_for_timeout(700);print(g.evaluate('Wk.n'),say())
    # 乱来：各长相都折一遍
    print(g.evaluate("(()=>{let bad=[];for(const k of['cabbage','lettuce'])for(let s=1;s<13;s++)for(const d of[-1,1]){Wk.plant(k,300,s);Wk.press('R',d);for(let i=0;i<900;i++)Wk.step(1/60);const t=Wk.p.top;if(!t||!t.rest||!isFinite(t.x+t.y+t.a)||Math.abs(t.y)>90)bad.push([k,s,d,t&&t.y,t&&t.rest,t&&t.w])}return bad})()"))
    g.set_viewport_size({'width':390,'height':780});g.wait_for_timeout(200);g.evaluate("__t('both',9,'cabbage')");g.screenshot(path='/tmp/mob.png');print(g.evaluate('document.documentElement.scrollWidth'),er);b.close()
