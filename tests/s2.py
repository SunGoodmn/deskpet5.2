from shot import *
with sync_playwright() as p:
    D=Desk(p,dpr=3);D.js("()=>{__w.Frog1.come({sc:0})}");D.run(6)
    print(D.v.evaluate("()=>{const e=document.getElementById('fg').innerHTML;const m=e.match(/clip[^>]{0,60}/g);const b=document.querySelector('#fg g[clip-path]');return [m,b&&getComputedStyle(b).clipPath,document.querySelectorAll('clipPath').length,[...document.querySelectorAll('clipPath')].map(x=>x.id+':'+x.parentNode.parentNode.id+x.innerHTML.slice(0,60))]}"))
    x=D.js("()=>__w.Fg.X");D.shot('/tmp/q0.png',h=120,x=max(0,x-90),w=180);D.shot('/tmp/q1.png',h=120,x=max(0,x-90),w=180)
