import re
o=open('/home/claude/front/front.js').read();t=open('/home/claude/sit/sit.js').read()
def cut(s,a,b): i=s.index(a);return s[i:s.index(b,i)]
s=open('bud.js').read().replace('/*FE*/',cut(o,"const F=v=>","// ---------- 一只翅膀")).replace('/*STUMP*/',cut(t,"const mc=","// ---------- 盘起来的腿")).replace('/*PETAL*/',open('petal.js').read())
h=open('/home/claude/exit/page.html').read().replace('乌鸦走出屏幕：动作预览','紫芽：静止图')
h=re.sub(r'(claude:search" content=")[^"]*',r'\1桌面宠物的一张图：紫色菜梗上冒出紫芽，两片小叶，中间顶一颗深紫色的球，球能一直长成紧紧抱着的大菜球。可以调大小和颜色。',h)
i=h.index('<h1>');j=h.index('<div class="g"')
h=h[:i]+'''<h1>紫芽</h1><p>紫芽退场的第三张图，不会动，先看样子。</p>
<div id="st" role="img" aria-label="紫色菜梗上冒出的紫芽" style="position:relative;width:100%;height:clamp(320px,56vh,540px);border-radius:10px;overflow:hidden;background:var(--sky);margin-top:12px"><svg id="sv" style="position:absolute;inset:0;width:100%;height:100%"><g id="cr"></g></svg><canvas id="pl" style="position:absolute;inset:0;width:100%;height:100%"></canvas></div>
<div class="row"><button data-g="0">刚冒芽</button><button data-g="35">叶子往上抱</button><button data-g="65">长一半</button><button data-g="100">长成</button></div>
'''+h[j:].replace('<button id="cb">','<button id="rs">恢复默认</button><button id="cb">')
h=h.replace('/*CROW*/',open('crow.js').read()).replace('/*FLY*/','').replace('/*MAIN*/',s)
open('index.html','w').write(h)
