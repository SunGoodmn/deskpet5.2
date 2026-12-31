import asyncio,sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();g=await b.new_page(viewport={'width':900,'height':800});er=[]
        g.on('pageerror',lambda e:er.append(str(e)));g.on('console',lambda m:er.append(m.text) if m.type=='error' else None)
        await g.goto('file:///home/claude/desk/previews/roll1/index.html')
        bx=g.locator('#bx');k=0
        async def s():
            nonlocal k;await bx.screenshot(path=f'/tmp/s{k}.png');k+=1
        for v,f in[(60,.1),(330,.1),(330,.8),(750,.1),(750,.9),(1900,.2),(1900,1.0)]:
            print(v,f,[round(x,2) for x in await g.evaluate(f'__t.to({v},{f})')]);await s()
        await g.evaluate('__t.more(.25)');await s()
        for t in(.08,.2,.35):
            await g.evaluate(f'__t.hit({t})');await s()
        
        print(await g.evaluate("(()=>{let bad=0,mx=0;for(const v of[60,330,750,1900,3200])for(let k=0;k<6;k++){__t.go(v,3);const s=__t.more(1);if(s.some(x=>!isFinite(x)))bad++}const t=performance.now();for(let i=0;i<60;i++)__t.more(1/60);return[bad,(performance.now()-t)/60]})()"))
        await g.evaluate('__t.to(1900,.9)');print('ms/frame', await g.evaluate("(()=>{const t=performance.now();for(let i=0;i<20;i++)__t.more(1/60);return(performance.now()-t)/20})()"))
        # 真拖
        await g.reload();await g.click('[data-v="0"]');bb=await bx.bounding_box();x=await g.evaluate("0");
        await g.mouse.move(bb['x']+bb['width']*.16,bb['y']+bb['height']-30);await g.mouse.down();await g.mouse.move(bb['x']+bb['width']*.95,bb['y']+bb['height']-60,steps=4);await g.wait_for_timeout(330);await s();print(await g.inner_text('#say'));await g.wait_for_timeout(200);print(await g.inner_text('#say'));await g.mouse.up()
        await g.click('#hit');await g.wait_for_timeout(150)
        await g.set_viewport_size({'width':390,'height':780});await g.click('[data-v="750"]');await g.wait_for_timeout(700);await g.screenshot(path='/tmp/mob.png',full_page=True);print(await g.evaluate('document.documentElement.scrollWidth'))
        print(er[:5]);await b.close()
asyncio.run(main())
