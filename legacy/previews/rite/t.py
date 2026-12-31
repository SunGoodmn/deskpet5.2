from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':360,'height':1000});er=[];pg.on('pageerror',lambda e:er.append(str(e)))
    pg.goto('file:///home/claude/rite/index.html');pg.wait_for_timeout(500)
    print(pg.evaluate("""()=>{__s.run(false);__s.from(0);const o=[];for(let i=0;i<75*30;i++){__s.tick(1/30);if(i%5==0){__s.render();const m=/.{60}(NaN|undefined).{20}/.exec(document.querySelector('#st').innerHTML);if(m)o.push([i/30,m[0],__s.get().msg])}}return[o.length,o[0],o[o.length-1]]}"""))
    pg.fill('#tx','今天的种子我先替你收着，下次见面记得给我留一颗最大的！Bye <b>');pg.evaluate("()=>{__s.run(false);__s.from(3);for(let i=0;i<230;i++)__s.tick(1/30);__s.render()}");pg.locator('#st').screenshot(path='/tmp/long.png')
    for i in range(1,7): pg.click(f'button[data-p="{i}"]');pg.wait_for_timeout(500);print(pg.evaluate("__s.get().msg"))
    print(er,pg.evaluate("document.documentElement.scrollWidth"));b.close()
