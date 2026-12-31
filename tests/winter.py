# 冬天装进程序以后：真的 world-sim + world-view 一起跑，截图。用法 winter.py 1|3 脚本
from pathlib import Path
_ROOT = Path(__file__).resolve().parent.parent
import sys,json,base64
from playwright.sync_api import sync_playwright
def scr(id,x,y,w,h,top=0,bot=0,primary=False):return dict(id=id,b=dict(x=x,y=y,width=w,height=h),x0=x,x1=x+w,y0=y+top,y1=y+h-bot,top=y+top,fl=y+h-bot,cm=50 if primary else 40,primary=primary)
LAY={'1':[scr(1,0,0,1512,982,38,0,True)],'3':[scr(1,0,0,1512,982,38,0,True),scr(2,1512,-200,1920,1080,25),scr(3,-1920,100,1920,1080,25)],'dock':[scr(1,0,0,1512,982,38,80,True),scr(2,-200,-1080,1920,1080,25)]}
MOCK="window.__q={};window.__out=[];window.deskIO={on:(c,f)=>{__q[c]=f},send:(c,...a)=>{if(c=='err')(window.__er=window.__er||[]).push(a[0]);__out.push([c,...a]);if(__out.length>50)__out.shift()}};"
class W:
    def __init__(s,p,lay='1',bg='#3a4350'):
        s.b=p.chromium.launch(args=['--allow-file-access-from-files']);s.L=LAY[lay];s.er=[]
        s.g=s.b.new_page();s.g.set_default_timeout(0);s.g.on('pageerror',lambda e:s.er.append('SIM '+str(e)[:400]));s.g.goto((_ROOT / 'app/world-sim.html').as_uri())
        s.g.evaluate("L=>{__w.OC.set({wP:35,wT:12,wB:25,wO:18,wS:10,pj:60,pc:40,pt:15,pb:50,pm:85,wk:3.5,ch:70});__w.screens(L);__w.reset('none')}",s.L);s.V={}
        for o in s.L:
            q=s.b.new_page(viewport=dict(width=o['x1']-o['x0'],height=o['y1']-o['y0']));q.on('pageerror',lambda e:s.er.append('VIEW '+str(e)[:400]));q.on('console',lambda m:s.er.append('CON '+m.text[:500]) if m.type=='error' else 0);q.add_init_script(MOCK);q.goto((_ROOT / 'app/world-view.html').as_uri());q.evaluate("c=>document.body.style.background=c",bg);q.evaluate("o=>__q.origin(o)",dict(x=o['x0'],y=o['y0'],w=o['x1']-o['x0'],h=o['y1']-o['y0'],z=1));s.V[o['id']]=q
    def ev(s,js,a=None):return s.g.evaluate(js,a)
    def tick(s,sec,d=1/60):return s.g.evaluate("async([n,d])=>{for(let i=0;i<n;i++){__w.tick(d);if(i%600==0)await new Promise(r=>setTimeout(r))}}",[int(sec/d),d])
    def push(s):
        f=s.g.evaluate("()=>JSON.parse(JSON.stringify(__w.frame()))")
        for k,v in f.items():s.V[int(k)].evaluate("d=>__q.frame(d)",v)
        return f
    def shot(s,name,id=1,clip=None,scale=None):
        s.push();q=s.V[id];q.wait_for_timeout(120);q.screenshot(path=name,**({'clip':dict(zip(('x','y','width','height'),clip))} if clip else {}))
if __name__=='__main__':
    with sync_playwright() as p:
        w=W(p,sys.argv[1] if len(sys.argv)>1 else '1');exec(open(sys.argv[2]).read());print('错',w.er[:6]);w.b.close()
