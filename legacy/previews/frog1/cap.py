import json,base64
from playwright.sync_api import sync_playwright
cj=open('../rain7/cabbage.js').read();ref=json.load(open('../rain7/ref.json'))['cabbage_full']
with sync_playwright() as p:
    b=p.chromium.launch();q=b.new_page(viewport=dict(width=1200,height=900));q.goto('file:///home/claude/desk/previews/rain8/index.html');q.wait_for_timeout(300)
    q.evaluate("__c('stay',.18);__a(.6)")
    r=q.evaluate("(()=>{const e=document.getElementById('a1'),u=e.getBBox();return[e.innerHTML,u.x,u.y,u.width,u.height,e.getAttribute('transform'),document.querySelector('#w').getBoundingClientRect().bottom]})()")
    print(r[1:],len(r[0]))
    q=b.new_page();q.set_content('<canvas id=c width=720 height=560></canvas>')
    u=q.evaluate("([js,o])=>{(0,eval)(js+';window.Cabbage=Cabbage');const c=document.getElementById('c'),g=c.getContext('2d');g.scale(4,4);g.translate(90,130);Cabbage.drawPlant(g,o);return c.toDataURL('image/webp',.9)}",[cj,ref])
    json.dump(dict(crow=r[0],box=r[1:5],cab=u),open('cap.json','w'));print(len(u))
    open('/tmp/cab.webp','wb').write(base64.b64decode(u.split(',')[1]));b.close()
