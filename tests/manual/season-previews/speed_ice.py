from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1100,'height':900});g.on('pageerror',lambda e:print('ERR',(e.stack or str(e))[:600]));g.goto('file:///home/claude/dp/DeskPet-5.0-source/previews/ice1/index.html');g.wait_for_timeout(300)
    print(g.evaluate("()=>{__t.stop();document.getElementById('man').click();const L=[];let x=Man.m.x;for(let i=0;i<130;i++){__t.step(6);L.push(Math.round((Man.m.x-x)*-10));x=Man.m.x}return '每 0.1 秒的速度：'+L.join(' ')}"))
    print(g.evaluate("()=>{document.getElementById('melt').click();const L=[];for(let i=0;i<40;i++){const b=Snow.w.balls.list[0];L.push(b?b.radius.toFixed(1)+(Ice.wet(b.x)?'w':''):'没了');__t.step(20)}return L.join(' ')}"))
