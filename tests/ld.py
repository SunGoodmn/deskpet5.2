from pathlib import Path
_ROOT = Path(__file__).resolve().parent.parent
import json,sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page();g.goto((_ROOT / 'app/world-sim.html').as_uri())
    S=[dict(id=1,b=dict(x=0,y=300,width=1512,height=982),x0=0,x1=1512,y0=338,y1=1282,top=338,fl=1282,cm=50,primary=True),dict(id=2,b=dict(x=1512,y=0,width=1920,height=1080),x0=1512,x1=3432,y0=25,y1=1080,top=25,fl=1080,cm=40,primary=False)]
    for f in sys.argv[1:]:
        o=json.load(open(f))
        print(f,g.evaluate("([S,o])=>{const w=__w;try{w.screens(S);const r=w.load(o);let e=0;for(let i=0;i<20000;i++){w.tick(.03);if(i%50==0)w.frame()}return [r,w.get().plants.length,w.get().logs.slice(0,3).map(l=>l.s)]}catch(e){return e.stack.slice(0,900)}}",[S,o]))
