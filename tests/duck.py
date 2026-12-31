from pathlib import Path
_ROOT = Path(__file__).resolve().parent.parent
import json
from playwright.sync_api import sync_playwright
S=[dict(id=1,b=dict(x=0,y=0,width=1512,height=982),x0=0,x1=1512,y0=38,y1=982,top=38,fl=982,cm=50,primary=True)]
JS="""S=>{const w=__w,Bz=w.Bz,o=[];for(const [dx,ag] of [[0,0],[22,0],[75,0],[-75,0],[150,0],[0,3],[75,4],[0,7]]){w.screens(S);Object.assign(w.E,{veg:0,snail:1,crow:0,worm:0,bee:1,pool:0,sun:0});w.reset('none');w.Nt.hr=11;Bz.put({sc:0,x:700,size:.95,st:'empty',age:400,c1:1,c2:1,ct:1e9});w.tick(.03);Bz.demoSnail(1);const sn=w.get().sn;sn.surf=0;w.SB.V.S=sn.k;w.SB.place(0,0,700,982,{dir:1,g:1,naked:false,st:'crawl'});for(let i=0;i<30;i++)w.tick(.03);Bz.dropAt(40,sn.x+dx,0);let t=0,sh=null,out=null,again=0,seen=[],mxE=0,last=0,k0=0;while(t<40){w.tick(.03);t+=.03;const e=sn.e;if(Bz.PC.length)last=t;if(sh==null&&e<.05)sh=t;if(sh!=null&&ag&&!again&&t>sh+ag){again=1;Bz.dropAt(30,sn.x,0)}if(sh!=null&&out==null&&e>.1)out=t;const z=sn.st+'/'+(sn.br?w.SB.k.st:'-');if(seen.at(-1)!==z)seen.push(z)}o.push([dx,ag,'缩',sh&&+sh.toFixed(1),'最后落地',+last.toFixed(1),'探头',out&&+out.toFixed(1),seen.slice(0,9).join(' ')])}return o}"""
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page();g.on('pageerror',lambda e:print('ERR',(e.stack or str(e))[:500]));g.goto((_ROOT / 'app/world-sim.html').as_uri())
    for x in g.evaluate(JS,S):print(x)
    b.close()
