import re,os
src=open('/home/claude/sun/gen.py').read()
exec(src[:src.index("main=open('sun.js')")]);os.chdir('/home/claude/worm')
main=open('worm.js').read().replace('/*POSE*/',pose).replace('/*WALK*/',walk).replace('/*MOVE*/',move).replace('/*BLEND*/',tail)
h=open('/home/claude/feather/page.html').read().replace('乌鸦掉羽毛','乌鸦拽蚯蚓')
h=re.sub(r'content="桌面宠物[^"]*"','content="桌面宠物的动作预览：卡通乌鸦咬住地面往后拽，有时拽出一条扭动的蚯蚓，甩几下，仰头吃掉。"',h)
h=h.replace('<g id="a1"></g><g id="fe"></g>','<g id="wo"></g><g id="a1"></g>')
h=re.sub(r'<p>深色.*?</p>','<p>深色那条线是屏幕底边。</p>',h)
h=re.sub(r'<button id="again">.*?<button id="slow">','<button data-m="">按几率随机</button><button data-m="head">咬住头</button><button data-m="tail">咬住尾巴</button><button data-m="stomp">踩住撕开</button><button data-m="snap">拽断了</button><button data-m="dead">拽出来就耷拉</button><button data-m="none">什么都没有</button><button id="slow">',h)
assert 'id="wo"' in h and 'data-m="stomp"' in h
for k,t in [('CROW',crow),('FLY',f),('MAIN',main)]:h=h.replace('/*%s*/'%k,t)
open('index.html','w').write(h)
