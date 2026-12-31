# 舔蜜 / 喝水 / 角上巢带蜂 / 侧墙蜗牛被赶
from pathlib import Path
_ROOT = Path(__file__).resolve().parent.parent
import sys,io
from PIL import Image,ImageDraw
from playwright.sync_api import sync_playwright
S=[dict(id=1,b=dict(x=0,y=0,width=1512,height=982),x0=0,x1=1512,y0=0,y1=982,top=0,fl=982,cm=50,primary=True)]
PRE="""([S,k])=>{const w=__w;w.screens(S);Object.assign(w.E,{veg:0,snail:1,crow:0,worm:0,bee:1,pool:0,sun:0});w.reset('none');w.Nt.hr=11;w.use(0);w.RULE.lick=100;const run=n=>{for(let i=0;i<n;i++)w.tick(.02)};window.pt=null;
if(k=='lick'){do{w.start('snail');run(600);if(w.get().sn.surf||w.get().sn.k<.4)w.reset('none')}while(w.get().sn.st=='gone');const s=w.get().sn;for(let i=0;i<3;i++)w.Bz.drip(0,s.x+s.fl*(70+i*3),900);run(40);pt=()=>[s.x+s.fl*20,955]}
if(k=='drink'){w.Bz.load({x:.5,co:0,size:.9,hT:0,clicks:0,life:4000,e:0,age:0,dh:0},0);w.E.pool=1;w.Nt.pool(1);run(500);w.doIt('bdrink');run(420);const P=w.Nt.Pd;const b=w.Bz.list.find(b=>b.kind=='drink');pt=()=>[b.x,b.y-20]}
if(k=='corner'){w.Bz.found({co:-1});run(9000);w.Bz.N.size=1;run(3000);w.Bz.round();w.Bz.leave;pt=()=>[1400,100]}
if(k=='side'||k=='side2'){const co=k=='side'?1:-1;w.Bz.load({x:0,co,size:1,hT:0,clicks:0,life:4000,e:0,age:0,dh:0},0);w.RULE.sturn=0;w.start('snail');run(700);const s=w.get().sn;Object.assign(s,{br:0,st:'crawl',surf:co,h:982-260,y:260,x:co>0?0:1512,fl:1,flv:1,k:.55,kk:.55});w.SB.k.rest=0;let y0=0;pt=()=>[co>0?100:1412,Math.min(s.y+0,400)]}
w.redraw();return w.frame()[1]}"""
k,out,n,st,cw,ch,z=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5]),int(sys.argv[6]),float(sys.argv[7])
with sync_playwright() as p:
    b=p.chromium.launch();a=b.new_page();a.on('pageerror',lambda e:print('SIM',(e.stack or str(e))[:500]));a.goto((_ROOT / 'app/world-sim.html').as_uri())
    g=b.new_page(viewport=dict(width=1512,height=982),device_scale_factor=z);g.on('pageerror',lambda e:print('VIEW',(e.stack or str(e))[:500]))
    g.add_init_script("window.h={};window.deskIO={on(k,f){h[k]=f},send(){}}");g.goto((_ROOT / 'app/world-view.html').as_uri());g.add_style_tag(content='html,body{background:#2a2c30!important}')
    g.evaluate("h.origin({z:1,x:0,y:0,w:1512,h:982})");g.evaluate("d=>h.frame(d)",a.evaluate(PRE,[S,k]));I=[];last=''
    for i in range(n):
        for _ in range(st):
            r=a.evaluate("()=>{const w=__w;w.tick(.04);return[w.frame()[1]||{},pt(),w.get().sn.st+' '+(w.get().sn.surf||0)+' '+(w.get().sn.fl||0),w.get().logs[0]&&w.get().logs[0].s]}");g.evaluate("d=>h.frame(d)",r[0])
            if r[3]!=last:last=r[3];print(i,last)
        g.wait_for_timeout(30);x=max(0,min(1512-cw,r[1][0]-cw/2));y=max(0,min(982-ch,r[1][1]-ch/2))
        I.append((Image.open(io.BytesIO(g.screenshot(clip=dict(x=x,y=y,width=cw,height=ch)))),r[2]))
    b.close()
w,h=I[0][0].size;C=max(1,1500//w);R=(len(I)+C-1)//C;o=Image.new('RGB',(C*w,R*h))
for i,(im,tx) in enumerate(I):o.paste(im,((i%C)*w,(i//C)*h));ImageDraw.Draw(o).text(((i%C)*w+4,(i//C)*h+3),tx,fill='#ff0')
o.save(out)
