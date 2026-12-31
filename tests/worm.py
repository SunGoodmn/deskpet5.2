# worm.py：把蚯蚓每一种出场画成连环图 /tmp/w_*.png
from pathlib import Path
_ROOT = Path(__file__).resolve().parent.parent
import sys
from playwright.sync_api import sync_playwright
W,H=700,460
L=[dict(id=1,b=dict(x=0,y=0,width=W,height=H),x0=0,x1=W,y0=0,y1=H,top=0,fl=H,cm=50,primary=True)]
JS="""([L,k,ts])=>{const w=__w,o=[];w.screens(L);Object.assign(w.E,{veg:1,snail:0,crow:0,pool:1,sun:1,worm:1});w.reset('none');w.Nt.hr=12;w.use(0);const Cr=w.Cr,P=w.Nt.Pd,G=w.Nt.Lt;let W0,n=0;
if(k=='wall')W0=Cr.come({kind:'crawl',sf:1,x:230});if(k=='wallR')W0=Cr.come({kind:'peek',sf:-1,x:230});if(k=='top')W0=Cr.come({kind:'peek',sf:2,x:350});if(k=='fall')W0=Cr.come({kind:'fall',sf:2,x:350});if(k=='pk')W0=Cr.come({kind:'peek',sf:0,x:350});if(k=='crawl')W0=Cr.come({kind:'crawl',sf:0,x:300});
if(k=='sun'){Object.assign(G,{sc:0,wall:0,x:350,w:5,g:1,st:2,t:0,dur:99,mv:0,hr:12});W0=Cr.come({sf:0,x:350,kind:'peek'})}
if(k=='rain'){Object.assign(P,{sc:0,x:350,w:4.4,h:8.5,g:.5,t:0,st:1,rp:[],busy:0,fast:2,quick:8,dur:1,a:[1,2,0]})}
if(k=='swim'||k=='back'){W0=Cr.come({kind:'crawl',sf:0,x:300})}
if(k=='digin')W0=Cr.come({kind:'crawl',sf:0,x:300});const msgs=[];let t=0,i=0;while(i<ts.length&&t<230){w.tick(.02);t+=.02;const W=W0;if(k=='digin'&&!n){if(W.st!='dig')continue;n=1;ts=ts.map(v=>v+t);window.sx=W.x+W.d*(17+W.D)}if((k=='swim'||k=='back')&&!n&&W.out&&W.Q>75){n=1;const x=(W.P[0][0]+W.P[14][0])/2;Object.assign(P,{sc:0,x:x+(k=='swim'?-1:1)*W.d*18,w:3.6,h:8,g:.35,t:0,st:1,rp:[],busy:0,fast:1,quick:2,dur:60,a:[1,2,0]});ts=ts.map(v=>v+t);msgs.push('t0 '+t.toFixed(1))}
 if((k=='swim'||k=='back')&&!n)continue;if(t>=ts[i]){i++;const f=w.frame()[1]||{};window.vv=Object.assign(window.vv||{},f);o.push([(vv.bk||'')+(vv.wo||'')+(vv.fr||''),Cr.list.map(q=>q.st+q.Q.toFixed(0)+' d'+q.d).join(),t.toFixed(1)])}}
return[o,w.get().logs.map(l=>l.s),msgs,window.sx||0]}"""
R=lambda a,b,s:[round(a+i*s,2) for i in range(int((b-a)/s)+1)]
K={'pk':(R(1.5,7,.5),310,415,80,45),'wall':(R(1.5,42,2.4),0,150,150,150),'wallR':(R(1.5,7,.5),640,200,60,60),'top':(R(1.5,7,.5),310,0,80,45),'fall':(R(2,6,.5)+R(6,14,.16),250,0,200,460),'sun':(R(1,5,.25),275,385,150,75),'rain':(R(1,30,2.2)+R(33,60,4)+R(70,190,9),160,380,380,80),'swim':(R(0,16,.9),180,390,280,70),'back':(R(0,16,.9),180,390,280,70),'crawl':(R(2,40,1.6),180,385,240,75),'digin':(R(0,9,.24),300,420,110,42)}
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport=dict(width=1500,height=700));g.on('pageerror',lambda e:print('ERR',str(e)[:400]))
    sun=open(_ROOT / 'src/parts/sundefs.svg', encoding='utf-8').read()
    for k,(ts,x,y,w,h) in K.items():
        if len(sys.argv)>1 and k not in sys.argv[1:]:continue
        g.goto((_ROOT / 'app/world-sim.html').as_uri());o,l,m,sx=g.evaluate(JS,[L,k,ts]);print(k,l[:3],m)
        x=sx-55 if k=='digin' else x;cw=max(120,min(480,1.7*w if h<200 else .7*w))
        s=''.join(f'<div><svg width="{cw}" height="{cw*h/w}" viewBox="{x} {y} {w} {h}"><rect width="{W}" height="{H}" fill="#e9edf0"/>{q}</svg><p>{t}s {m}</p></div>' for q,m,t in o)
        g.set_content('<style>body{margin:4px;display:flex;flex-wrap:wrap;align-content:flex-start;gap:4px;font:11px sans-serif}p{margin:0}</style><svg width=0 height=0 style="position:absolute">'+sun+'</svg>'+s);g.screenshot(path=f'/tmp/w_{k}.png',full_page=True)
    b.close()
