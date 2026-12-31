from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1100,'height':900},device_scale_factor=2);g.on('pageerror',lambda e:print('ERR',e))
    g.goto('file:///home/claude/eat2/index.html');g.wait_for_timeout(300);n=0
    adv=lambda s: g.evaluate("s=>{for(let i=0;i<s/.03;i++){__e.step(.03);__e.render()}}",s)
    box=g.locator('#st').bounding_box()
    for w,k,s in ((0,'cabbage',14.4),(0,'cabbage',16.6),(0,'lettuce',45),(1,'cabbage',31),(1,'lettuce',33),(2,'lettuce',30)):
        g.evaluate("([w,k])=>{__e.run(false);__e.S.zoom=2.6;dispatchEvent(new Event('resize'));document.getElementById('zoom').value=2.6;document.getElementById('zoom').dispatchEvent(new Event('input'));__e.S.where=w;__e.setw(w);__e.S.kind=k;__e.A.all()}",[w,k]);adv(s)
        g.locator('#st').screenshot(path=f'c{n}.png');n+=1
    print(g.evaluate("""()=>{const E=__e,o=[];for(const w of[0,1,2])for(const k of['cabbage','lettuce'])for(const a of['hide','half','all']){E.setw(w);E.S.kind=k;E.S.speed=4;E.A[a]();const seen=[];let t=0,mx=0,ps=null,gap=0,c=0;while(t<900){E.step(.03);t+=.03;E.render();const q=E.get();if(seen[seen.length-1]!==q.k.st)seen.push(q.k.st);if(ps!=null&&q.k.st!='hide')mx=Math.max(mx,Math.abs(q.k.s-ps));ps=q.k.s;if(document.getElementById('g').innerHTML.includes('NaN'))return 'NaN '+w+k+a;if(q.p.mode=='ok')break}
     o.push([w,k,a,seen.join('>'),Math.round(t),+mx.toFixed(1),E.get().p.mode])}return o.map(x=>x.join(' ')).join('\\n')}"""))
    g.set_viewport_size({'width':360,'height':740});g.wait_for_timeout(200);print(g.evaluate('document.documentElement.scrollWidth'))
