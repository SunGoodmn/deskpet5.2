# 预览页：直接用 app/ 里的真代码
import re
A='/home/claude/desk/app/';O='/home/claude/desk/previews/snail1/'
open(O+'sim.js','w').write(open(A+'world-sim.js').read())
v=open(A+'world-view.js').read()
i=v.rindex("(()=>{const io=window.deskIO")
t=v[i:].replace('innerWidth','VW.w').replace('innerHeight','VW.h');t=re.sub(r"let b=null;addEventListener\('mousedown'.*?preventDefault\(\)\);\n","\n",t,flags=re.S)
open(O+'view.js','w').write('(()=>{\n'+v[:i]+t+'\n})();')
sun=open('/home/claude/desk/src/parts/sundefs.svg').read()
open(O+'index.html','w').write(open(O+'page.html').read().replace('<!--SUN-->',sun))
