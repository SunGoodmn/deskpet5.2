import re,base64,glob,os
g=open('/home/claude/life/gen.py').read()
g=g.replace("open('life.js')","open('rite.js')").replace("open('index.html','w').write(h)","")
def gr(a,b):
    global g
    assert g.count(a)==1,(g.count(a),a); g=g.replace(a,b)
gr("'紫芽：从冒芽到落种子'","'紫芽退场：全程'")
gr("<h1>从冒芽到落种子</h1><p>三段连成一条，中间不断。</p>","<h1>紫芽退场</h1><p>从乌鸦走来，到种子落定，一次放完。</p>")
gr('<canvas id="pl" style="position:absolute;inset:0;width:100%;height:100%"></canvas></div>','<canvas id="pl" style="position:absolute;inset:0;width:100%;height:100%"></canvas><svg id="sw" style="position:absolute;inset:0;width:100%;height:100%"><g id="cw"></g></svg><canvas id="tw" style="position:absolute;inset:0;width:100%;height:100%"></canvas></div>')
gr('<button data-p="1">从开花放</button><button data-p="2">从落种子放</button>','<button data-p="1">从展翅放</button><button data-p="2">从打坐放</button><button data-p="3">从没入放</button><button data-p="4">从冒芽放</button><button data-p="5">从开花放</button><button data-p="6">从落种子放</button>')
gr("'+h[j:].replace('<button id=\"cb\">'","<div class=\"row\"><label for=\"tx\" style=\"display:flex;gap:10px;align-items:center;flex:1 1 320px\"><span style=\"flex:none\">浮出来的字</span><input id=\"tx\" type=\"text\" maxlength=\"45\" value=\"愿你取得神明的注视\" style=\"grid-column:auto;flex:1;min-width:0;height:44px;padding:0 12px;font:inherit;font-family:KuaiLe,inherit;font-size:18px;color:var(--ink);background:transparent;border:1px solid var(--line);border-radius:8px\"></label></div>\n'+h[j:].replace('<button id=\"cb\">'") if 0 else None
exec(g)          # 得到 h：把芽到种子那一整段的页面
os.chdir('/home/claude/meet2');G={};exec(open('gen.py').read(),G);os.chdir('/home/claude/rite')
sit=open('/home/claude/sit/main.js').read();S=sit
def cut(s,a,b): i=s.index(a);return s[i:s.index(b,i)]
p=open('pre.js').read()
SITP="const Q={up:0,elb:15,fing:100,slv:97,knee:30,lid:0,lift:26,wid:100,pur:0,tail:96};\n"+cut(S,"const lid=k=>","// ---------- 正脸")+cut(S,"// ---------- 正脸","const mc=")+cut(S,"function armS(){","function crowS(){")
SITP=SITP.replace("function face(y){","function face(y,mo=0){")
a="o+=G(`M-9 ${Y(13)}";assert SITP.count(a)==1
SITP=SITP.replace(a,"o+=G(`M-9 ${Y(13+mo*.3)}").replace("C-8 ${Y(24)} -3.6 ${Y(31)} 0 ${Y(32.5)}C3.6 ${Y(31)} 8 ${Y(24)} 9 ${Y(13)}Z","C-8 ${Y(24+mo)} -3.6 ${Y(31+mo*1.7)} 0 ${Y(32.5+mo*1.8)}C3.6 ${Y(31+mo*1.7)} 8 ${Y(24+mo)} 9 ${Y(13+mo*.3)}Z")
p=p.replace('/*FLY*/',G['f']).replace('/*POSE*/',G['pose'].replace('Q.neck','64')).replace('/*WALK*/',G['walk'].replace('GY','me.y')).replace('/*SIT*/',SITP)
p=p.replace('/*TORSO*/',cut(S," o+=`<path d=\"M0 -100C18","\n\n o+=`<g transform=\"translate(0 -5)")).replace('/*NECK*/',cut(S," const HY=-116"," return o+(Q.up"))
p=p.replace('function wfoot','function wfoot')
assert '/*' not in re.sub(r'/\*[^A-Z].*?\*/','',p) or True
h=h.replace("<script>\n\nconst FL=","<script>\nconst FL=")
i=h.index("const FL={");h=h[:i]+p+"\n"+h[i:]
css=''
base='/home/claude/rite/font/package/'
src=open(base+'chinese-simplified-400.css').read()+open(base+'latin-400.css').read()
for m in re.finditer(r"@font-face\s*{(.*?)}",src,re.S):
    b=m.group(1);u=re.search(r"url\(\./files/([^)]+\.woff2)\)",b);r=re.search(r"unicode-range:\s*([^;]+);",b)
    if not u: continue
    css+="@font-face{font-family:KuaiLe;src:url(data:font/woff2;base64,%s) format('woff2');%s}\n"%(base64.b64encode(open(base+'files/'+u.group(1),'rb').read()).decode(),'unicode-range:'+r.group(1) if r else '')
print('fonts',css.count('@font-face'),len(css)//1024,'KB')
h=h.replace('<div class="g" id="sl">','<div class="row"><label for="tx" style="display:flex;gap:10px;align-items:center;flex:1 1 320px"><span style="flex:none">浮出来的字</span><input id="tx" type="text" maxlength="45" value="愿你取得神明的注视" style="flex:1;min-width:0;height:44px;padding:0 12px;font-family:KuaiLe,sans-serif;font-size:19px;color:var(--ink);background:transparent;border:1px solid var(--line);border-radius:8px"></label></div><div class="g" id="sl">',1)
h=h.replace("q('sv').setAttribute('viewBox',`${F(-w/2)} 0 ${F(w)} ${F(h)}`);","for(const v of['sv','sw'])q(v).setAttribute('viewBox',`${F(-w/2)} 0 ${F(w)} ${F(h)}`);",1)
h=h.replace('<style>','<style>\n/* 站酷快乐体，SIL Open Font License 1.1 */\n'+css,1)
open('index.html','w').write(h)
