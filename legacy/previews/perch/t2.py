from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1100,'height':900});g.on('pageerror',lambda e:print('ERR',e))
    g.goto('file:///home/claude/perch/index.html');g.wait_for_timeout(300)
    print(g.evaluate("""()=>{const P=__p,o=[];P.run(false);for(const w of[0,1,2])for(const k of[w==1?'lettuce':'cabbage'])for(const a of['snap','ok','shake']){P.Q.where=w;P.Q.kind=k;P.fit();P.play(a);P.run(false);let a0=null,j=[],nan=0,t=0,end=0,lo=1e9;while(t<24&&!(end&&t>end+.3)){P.tick(12);if((P.zz=(P.zz||0)+1)%2)P.render();t+=.012;const G=P.get(),s=G.snap;if(!isFinite(s.p[0]+s.p[1]+s.th))nan++;if(!s.off)0;lo=Math.min(lo,s.p[1]-62);if(a0){const d=Math.hypot(s.p[0]-a0.p[0],s.p[1]-a0.p[1]),q=Math.abs(s.th-a0.th);if((d>12||q>10)&&a0.sx*s.sx>0)j.push(G.msg.slice(0,6)+'/'+G.label.slice(0,4)+' '+d.toFixed(0)+' '+q.toFixed(0))}a0={p:[...s.p],th:s.th,sx:s.sx};if(!G.job&&!G.seq.length&&!end)end=t}
     o.push([w,k,a,'end',end.toFixed(1),'nan',nan,'top',lo.toFixed(0),'seeds',P.get().seeds.length,P.get().pl.st,j.slice(0,5).join('|')].join(' '))}return o.join('\\n')}"""))
    g.evaluate("__p.Q.where=1;__p.Q.kind='lettuce';__p.fit();__p.play('snap');__p.run(false)")
    g.evaluate("for(let i=0;i<520;i++){__p.tick(10);__p.render()}");g.locator('#st').screenshot(path='w0.png')
    g.evaluate("__p.Q.where=2;__p.Q.kind='cabbage';__p.fit();__p.play('shake');__p.run(false)")
    g.evaluate("for(let i=0;i<620;i++){__p.tick(10);__p.render()}");g.locator('#st').screenshot(path='w1.png')
    g.evaluate("__p.Q.where=0;__p.Q.kind='lettuce';__p.fit();__p.play('re');__p.run(false)")
    g.evaluate("for(let i=0;i<5500;i++){__p.tick(10)};__p.render()");g.screenshot(path='w2.png')
    g.set_viewport_size({'width':360,'height':740});g.wait_for_timeout(200);print(g.evaluate('document.documentElement.scrollWidth'))
