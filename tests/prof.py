from pathlib import Path
_ROOT = Path(__file__).resolve().parent.parent
import sys,json
from playwright.sync_api import sync_playwright
s=open('new.py').read();JS=s.split('JS="""')[1].split('"""')[0]
def scr(id,x,y,w,h,top=0,bot=0,primary=False):return dict(id=id,b=dict(x=x,y=y,width=w,height=h),x0=x,x1=x+w,y0=y+top,y1=y+h-bot,top=y+top,fl=y+h-bot,cm=50,primary=primary)
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page();g.set_default_timeout(0);g.goto((_ROOT / 'app/world-sim.html').as_uri())
    c=g.context.new_cdp_session(g);c.send('Profiler.enable');c.send('Profiler.start')
    r=g.evaluate(JS,[1.2,[scr(1,0,0,1512,982,38,0,True)],0]);print(r['bad'],r['ms'],r['最慢'],sum((r['慢']or{}).values()))
    P=c.send('Profiler.stop')['profile'];N={n['id']:n for n in P['nodes']};par={};
    for n in P['nodes']:
        for k in n.get('children',[]):par[k]=n['id']
    from collections import Counter
    self_=Counter();tot=Counter()
    for i in P['samples']:
        f=N[i]['callFrame'];self_[f"{f['functionName']}:{f['lineNumber']}"]+=1;seen=set();j=i
        while j:
            f=N[j]['callFrame'];k=f"{f['functionName']}:{f['lineNumber']}"
            if k not in seen:tot[k]+=1;seen.add(k)
            j=par.get(j)
    T=len(P['samples']);print([(k,round(v/T*100,1)) for k,v in self_.most_common(12)]);print([(k,round(v/T*100,1)) for k,v in tot.most_common(40)])
