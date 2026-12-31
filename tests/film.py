# 真程序两边一起跑：隐藏页算、画面页画，截成拼图。用法 film.py dry co v out  [起 止 步 裁剪半宽]
from pathlib import Path
_ROOT = Path(__file__).resolve().parent.parent
import sys,io
from PIL import Image,ImageDraw
from playwright.sync_api import sync_playwright
dry,co,v,out=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3],sys.argv[4]
t0,t1,st=map(float,sys.argv[5:8]);cw,ch=int(sys.argv[8]),int(sys.argv[9]);nx=float(sys.argv[10]) if len(sys.argv)>10 else .4;sz=float(sys.argv[11]) if len(sys.argv)>11 else .95
S=[dict(id=1,b=dict(x=0,y=0,width=1512,height=982),x0=0,x1=1512,y0=0,y1=982,top=0,fl=982,cm=50,primary=True)]
SET="""([S,dry,co,v,nx,sz])=>{const w=__w;w.screens(S);Object.assign(w.E,{veg:1,snail:0,crow:1,worm:0,bee:1,pool:0,sun:0});w.reset('none');w.Nt.hr=11;w.use(0);w.arrive(0,nx>.5?400:1100);for(let i=0;i<500;i++)w.tick(.02);w.RULE.hang=0;w.RULE.fwd=v=='fwd'?100:0;w.Bz.load({x:nx,co,size:sz,hT:0,clicks:0,life:9,e:1,age:dry?235:0,dh:0},0);w.tick(.02);let n=0;while(!w.free1()&&n++<4000)w.tick(.02);w.C.fq='hang';w.C.poopAt=w.C.meetAt=1e9;w.redraw();n=0;while(n++<4000){w.tick(.02);const s=w.get().snapG;if(s&&w.get().msg.startsWith('飞到蜂巢'))break}w.redraw();const f=w.frame();return f[1]}"""
with sync_playwright() as p:
    b=p.chromium.launch();a=b.new_page();a.on('pageerror',lambda e:print('SIM',(e.stack or str(e))[:500]));a.goto((_ROOT / 'app/world-sim.html').as_uri())
    g=b.new_page(viewport=dict(width=1512,height=982));g.on('pageerror',lambda e:print('VIEW',(e.stack or str(e))[:500]));g.on('console',lambda m:print('C',m.text[:120]) if m.type in('warning','error') else 0)
    g.add_init_script("window.h={};window.deskIO={on(k,f){h[k]=f},send(){}}");g.goto((_ROOT / 'app/world-view.html').as_uri());g.add_style_tag(content='html,body{background:#2a2c30!important}')
    g.evaluate("h.origin({z:1,x:0,y:0,w:1512,h:982})")
    d=a.evaluate(SET,[S,dry,co,v,nx,sz]);g.evaluate("d=>h.frame(d)",d);t=0;I=[]
    while t<t1:
        r=a.evaluate("()=>{const w=__w;w.tick(.02);const s=w.get().snapG;return[w.frame()[1]||{},w.get().msg,s&&(s.c1||s.p||[s.x,s.y]),s&&s.hg?s.hg.t:-1]}");t+=.02
        g.evaluate("d=>h.frame(d)",r[0])
        k1=int(round(t/.02)); s1=int(round(t0/.02)); q1=int(round(st/.02))
        if k1>=s1 and (k1-s1)%q1==0:
            im=Image.open(io.BytesIO(g.screenshot()));c=r[2] or[756,500]
            if cw<1500:
                x=int(max(0,min(1512-cw,c[0]-cw/2)));y=int(max(0,min(982-ch,c[1]-ch/2)));im=im.crop((x,y,x+cw,y+ch))
            else: im=im.resize((cw//4,ch//4))
            I.append((im,f"{t:.2f} {r[3]:.2f}"))
    b.close()
w,h=I[0][0].size;C=max(1,1500//w);R=(len(I)+C-1)//C;o=Image.new('RGB',(C*w,R*h))
for i,(im,tx) in enumerate(I):
    o.paste(im,((i%C)*w,(i//C)*h));ImageDraw.Draw(o).text(((i%C)*w+4,(i//C)*h+3),tx,fill='#ff0')
o.save(out);print(len(I),o.size)
