# 把各预览页对乌鸦画法的补丁合成一份 crow.js（只在改画法时需要重跑，依赖 /home/claude 下的预览源码）
import re
G={};A=open('/home/claude/sun/gen.py').read();F0=open('/home/claude/feather/gen.py').read()
exec(open('/home/claude/preen/gen.py').read(),G)
exec(F0[F0.index("# 飞行时少一根"):F0.index("main=open('feather.js')")],G)
i=A.index("os.chdir('/home/claude/sun')");exec(A[i:A.index("main=open('sun.js')")],G);c=G['crow']
def r(a,b,n=1):
    global c
    assert c.count(a)==n,(c.count(a),a[:90]);c=c.replace(a,b)
cut=G['cut']
# 羽毛画法给画面和计算两边共用
F=open('/home/claude/feather/feather.js').read()
pl=F[F.index("function plume("):F.index("function feathers(")]
r("function make(el){",pl+"\nwindow.plume=plume;\nfunction make(el){")
# 羽管平时没有
r("PIN[k]={p:0,lo:0,","PIN[k]={p:1,gl:1,lo:0,")
# 嘴：叫的时候用另一种张法
r("U=hg(-17*gp),Lo=hg(24*gp)","M=s.mm||0,U=hg(-(M?2:17)*gp),Lo=hg((M?32:24)*gp)")
v=open('/home/claude/desk/old/app/crow-view.js').read();a=v[v.index(",cap=gp>.03?(M?")+1:];a=a[:a.index(';\nconst beak=')].replace('V.mr','15')
i=c.index("cap=gp>.03?`");j=c.index(";\nconst beak=",i);c=c[:i]+a+c[j:]
# 啄地的小短线、贴墙的转角、被抓着的坐标
r('<g class="fx"></g>','<g class="fx" stroke="#8A7656" stroke-width="3" stroke-linecap="round"></g>')
r("const tr=TB([-34,-41])","{let fx='';if(s.hit){const[u,tx]=s.hit,r=8+16*u,e=5*(1-u),gy=s.gl;for(const a of[-150,-95,-35]){const x=cos(a/DEG),y=sin(a/DEG);fx+=`M${n(tx+x*r)} ${n(gy+y*r)}l${n(x*e)} ${n(y*e)}`}fx=`<path d=\"${fx}\"/>`}o.fx.innerHTML=fx}\nconst tr=TB([-34,-41])")
i=c.rindex("c.el.setAttribute('transform',`translate(${s.p[0]")
c=c[:i]+"const sc=`rotate(${n(s.phi||0)}) scale(${(S*s.sx).toFixed(3)} ${S})`;c.el.setAttribute('transform',s.p?`translate(${s.p[0].toFixed(2)} ${s.p[1].toFixed(2)}) ${sc} translate(-6.5 ${n(-s.gl)})`:`translate(${s.x.toFixed(2)} ${s.y.toFixed(2)}) ${sc} translate(2 92)`)}"
# 伸懒腰：用连续打开的翅膀，竖直垂下、全部伸开
r("function swing(k,fl,far,br){","function swing(k,fl,far,br,st=0,tr=0){")
r("op=far?WK.far:null","op=far?WK.far:st?WK.st:null")
r("g=(b,i)=>far?op[b][i]:","g=(b,i)=>op?op[b][i]+(st&&!i?tr:0):")
r("far:{h:[-112,14]","st:{h:[-17,36],f:[13,46],m:[-3,44]},far:{h:[-112,14]")
r("(ov*40+br*.9)*(A+93)/12*(far?-1:1)","(st?tr:(ov*40+br*.9)*(A+93)/12*(far?-1:1))")
r("pr=far?[-103,-95]:","pr=far?[-103,-95]:st?[-2,-17]:")
r("se=far?[-95,-88]:","se=far?[-95,-88]:st?[-21,-41]:")
r("far?-90:-103-i*2","far?-90:st?-46-i*4:-103-i*2")
r("swing(k,s.of||0,0,s.wbr||0)","swing(k,s.of||0,0,s.wbr||0,s.ost||0,s.osw||0)")
open('/home/claude/desk/src/parts/crow.js','w').write(c);print(len(c))
