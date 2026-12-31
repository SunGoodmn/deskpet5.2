from playwright.sync_api import sync_playwright
import random
with sync_playwright() as p:
    b=p.chromium.launch()
    for w in(1100,390):
        g=b.new_page(viewport={'width':w,'height':850});g.on('pageerror',lambda e:print('ERR',e.stack[:400]));g.goto('file:///home/claude/eat3/index.html');g.wait_for_timeout(300)
        for k in('lettuce','cabbage'):
            for wh in(0,1,2):
                g.click(f'[data-k={k}]');g.click(f'[data-w="{wh}"]')
                print(w,k,wh,g.evaluate("""()=>{__e.run(false);__e.A.all();let t=0,mx=0,seen={},r=0,n=0,jm=0,pm=null;while(__e.get().k.st=='eat'&&t<600){__e.step(1/30);const a=performance.now();if(n%2==0)__e.render();r+=performance.now()-a;n++;t+=1/30;const m=__e.get().k.m;if(m&&pm)jm=Math.max(jm,Math.hypot(m[0]-pm[0],m[1]-pm[1]));pm=m&&[...m];seen[document.getElementById('t1').textContent.replace(/，已经.*/,'')]=1}return JSON.stringify([Math.round(t)+'s',jm.toFixed(1),(r/n*2).toFixed(1)+'ms',Object.keys(seen),document.documentElement.scrollWidth])}"""))
    print('种子数',g.evaluate("""()=>{const x=document.createElement('canvas').getContext('2d'),o={};for(const k of['lettuce','cabbage']){const a=[];for(let s=1;s<13;s++){const l=Cabbage.drawPlant(x,{t:1,b:1,w:.47,kind:k,seed:s,px:100,boltH:2.2});a.push(Math.ceil(l.length/(k=='lettuce'?2:3)))}o[k]=a}return JSON.stringify(o)}"""))
