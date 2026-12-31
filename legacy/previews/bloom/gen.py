import re
o=open('/home/claude/front/front.js').read();t=open('/home/claude/sit/sit.js').read()
def cut(s,a,b): i=s.index(a);return s[i:s.index(b,i)]
s=open('bloom.js').read().replace('/*FE*/',cut(o,"const F=v=>","// ---------- 一只翅膀")).replace('/*STUMP*/',cut(t,"const mc=","// ---------- 盘起来的腿")).replace('/*PETAL*/',open('petal.js').read())
def one(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
one("function stump(g){","function stump(g,only3d){")
one("for(const[k,y,l,h]of[[-1,.62","for(let[k,y,l,h]of[[-1,.62");one("const Y=mix(-10,g,1-y);","const Y=mix(-10,g,1-y);l*=SK;h*=SK;if(SK<.1)continue;")
one(" // 主干："," const keep=o;\n // 主干：");one(" // 拱起来的土"," if(only3d)o=keep;\n // 拱起来的土")
s=s.replace('Q.wid','K.wid').replace('Q.pur','K.pur')
h=open('/home/claude/exit/page.html').read().replace('乌鸦走出屏幕：动作预览','紫花：开花')
h=re.sub(r'(claude:search" content=")[^"]*',r'\1桌面宠物的一张图：紫黑色的菜球像莲花一样旋着打开，里面亮紫色，中间伸出挂着米色种子的花球。可以调花瓣和花球。',h)
i=h.index('<h1>');j=h.index('<div class="g"')
h=h[:i]+'''<h1>紫花</h1><p>接着“紫芽”往下，点“播放开花”看它旋开。</p>
<div id="st" role="img" aria-label="紫黑色的菜球开成一朵莲花" style="position:relative;width:100%;height:clamp(320px,56vh,540px);border-radius:10px;overflow:hidden;background:var(--sky);margin-top:12px"><svg id="sv" style="position:absolute;inset:0;width:100%;height:100%"><g id="cr"></g></svg><canvas id="pl" style="position:absolute;inset:0;width:100%;height:100%"></canvas></div>
<div class="row"><button data-g="0">还是球</button><button data-g="30">外圈松开</button><button data-g="60">开一半</button><button data-g="100">全开</button><button id="pg">播放开花</button></div>
'''+h[j:].replace('<button id="cb">','<button id="rs">恢复默认</button><button id="cb">')
h=h.replace('/*CROW*/',open('crow.js').read()).replace('/*FLY*/','').replace('/*MAIN*/',s)
open('index.html','w').write(h)
