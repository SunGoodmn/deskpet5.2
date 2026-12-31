import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();g=await b.new_page(viewport={'width':900,'height':800});er=[]
        g.on('pageerror',lambda e:er.append(str(e)));g.on('console',lambda m:er.append(m.text) if m.type=='error' else None)
        await g.goto('file:///home/claude/desk/previews/roll2/index.html');bx=g.locator('#bx');k=0
        async def s():
            nonlocal k;await bx.screenshot(path=f'/tmp/r{k:02d}.png');k+=1
        for w in('thin','big','full'):
            for v in(330,750,1900):
                await g.evaluate(f"__t.w('{w}')");r=await g.evaluate(f'__t.to({v},.9)');print(w,v,[round(x,1) for x in r]);await s()
        await g.evaluate("__t.w('big')")
        for i in range(11):
            await g.evaluate('__t.to(750,1.3)');print(i,round(await g.evaluate('Sp.P.h'),2),round(await g.evaluate('Sp.P.rx')),end=' | ')
            if i in(4,7):await s()
        await g.evaluate("__t.w('thin')")
        print()
        for i in range(5):
            await g.evaluate('__t.to(750,1.3)');print(i,round(await g.evaluate('Sp.P.h'),2),end=' | ')
        await g.evaluate("__t.w('big')");print('雨',await g.evaluate('__t.rn(8)'));await s();print(await g.evaluate('__t.rn(16)'));
        print(await g.evaluate("(()=>{let bad=0;for(const w of['thin','big','full'])for(const v of[60,330,1900,3200]){__t.w(w);for(let k=0;k<12;k++){__t.go(v,1.5);const s=__t.more(.3);if(s.some(x=>!isFinite(x)))bad++}}return bad})()"))
        await g.set_viewport_size({'width':390,'height':780});await g.wait_for_timeout(200);print(await g.evaluate('document.documentElement.scrollWidth'),er[:4]);await b.close()
asyncio.run(main())
