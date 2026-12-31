f=open('/home/claude/fly/fly.js').read()
f=f[:f.index("function turnThen(")]
def r(a,b,n=1):
    global f
    assert f.count(a)==n,(f.count(a),a); f=f.replace(a,b)
r("const GY=470,PER={x0:700,x1:860,y:250};            // 地面；右边一截高台\nconst yAt=x=>x>PER.x0&&x<PER.x1?PER.y:GY;","let GY=470;")
# fall：从半空受惊扑下去
r("const g0=mode==='in'?.04:.34","const g0=mode==='fall'?9:mode==='in'?.04:.34")
r("if(mode==='in'){const v=ease(u);","if(mode==='fall'){return mix(y0,y1,u<.12?-.03*sin(PI*u/.12):Math.pow(ease((u-.12)/.88),1.1));}\n  if(mode==='in'){const v=ease(u);")
r("freq=u=>P.fq*(mode==='in'","freq=u=>P.fq*(mode==='fall'?mix(2.1,1.5,u):mode==='in'")
r("(mode==='stand'?.62:.32)","(mode==='stand'?.62:mode==='fall'?.5:.32)")
r("const to=mode==='in'?0:1-sg(.05,.36,u)","const to=mode==='in'?0:mode==='fall'?1-sg(.0,.5,u):1-sg(.05,.36,u)")
r("const z=mode==='in'?1:tuck;","const z=mode==='in'?1:tuck;")
r("if(mode==='out')label=to>.5?'起飞':'飞走了';","if(mode==='out')label=to>.5?'起飞':'飞走了';if(mode==='fall')label='吓一跳，扑着翅膀落下来';")
j=open('/home/claude/fly/fly.js').read();a=j.index("// 换动作时把身体");f+=j[a:j.index("function tick(dt){")]
h=open('page.html').read()
for k,t in [('CROW',open('crow.js').read()),('FLY',f),('CAB',open('cabbage.js').read()),('MAIN',open('perch.js').read())]: h=h.replace('/*%s*/'%k,t)
open('index.html','w').write(h)
