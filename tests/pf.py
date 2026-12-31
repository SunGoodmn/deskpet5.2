from pathlib import Path
_ROOT = Path(__file__).resolve().parent.parent
from shot import *
M="()=>new Promise(r=>{let n=0,t=performance.now();const f=()=>{if(++n>60)r(((performance.now()-t)/60).toFixed(1));else requestAnimationFrame(f)};f()})"
with sync_playwright() as p:
    for W,dpr in((1300,2),(1512,2),(1300,1)):
        D=Desk(p,W,760,dpr);print(W,dpr,'空',D.v.evaluate(M),end=' ')
        D.js("()=>{const w=__w;w.Rn.now({size:.95,wide:20,mode:'pop',x:650});for(let i=0;i<900;i++)w.run(.0125,false)}");D.run(.3);print('大雨',D.v.evaluate(M),end=' ')
        c=D.v.context.new_cdp_session(D.v);c.send('Profiler.enable');c.send('Profiler.start');D.v.evaluate(M);P=c.send('Profiler.stop')['profile']
        from collections import Counter;N={n['id']:n['callFrame'] for n in P['nodes']};S=Counter(N[i]['functionName']+':'+str(N[i]['lineNumber']) for i in P['samples']);T=len(P['samples']);print([(k,round(v/T*100)) for k,v in S.most_common(7)])
    g=D.b.new_page(viewport={'width':1300,'height':760},device_scale_factor=2)
    for d in('rain8','rain7','roll2'):
        try:
            g.goto((_ROOT / 'legacy' / 'previews' / d / 'index.html').as_uri());g.wait_for_timeout(2500);print(d,g.evaluate(M))
        except Exception as e:print(d,str(e)[:80])
