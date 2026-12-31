import re
P='/home/claude/desk/src/parts/';s=open(P+'made/before-sim.js').read();c=open(P+'crow.js').read()
ln=lambda t,a:next(l for l in t.split('\n') if l.startswith(a))
fr=s[s.index("const FR=(()=>{"):]
wf=fr[fr.index("const WF="):fr.index("const WL=")]
wl=next(l for l in fr.split('\n') if l.startswith("const wl="))
wg=fr[fr.index("function wing(w)"):fr.index("// ---------- 正面的乌鸦")]
wg=wg.replace("mix(v,B1[i],w.ds)","mix(v,B1[i],w.tp??w.ds)").replace("(1-w.ds);if(web>.05)","(w.tp?1:1-w.ds);if(web>.05)")
i=s.index("function fe(");d=0;j=i
j=s.index("\n",i)
while s[i:j].count("{")-s[i:j].count("}")!=0:j=s.index("\n",j+1)
fe=s[i:j]
F=re.search(r"\bF=v=>[^,;]*",s)
print(F and F.group(0))
js="const Crow2=(()=>{const D='#2F364B',W='#434D6B',R='#66729A',B='#23262F',L='#A08A78',{sin,cos,PI}=Math,DEG=180/PI,cl=u=>Math.max(0,Math.min(1,u)),ease=u=>{u=cl(u);return u*u*(3-2*u)},mix=(a,b,u)=>a+(b-a)*u,F=v=>(+v).toFixed(1);\n"+ln(c,"const PAL=")+"\nconst lp=(p,z,u)=>[mix(p[0],z[0],u),mix(p[1],z[1],u)],at=(p,a,l)=>[p[0]+cos(a/DEG)*l,p[1]-sin(a/DEG)*l];\n"+fe+"\n"+wf+"\n"+wl+"\n"+wg+"\n"+open('back_src.js').read()+"\nreturn{crowB,WB,wl,WO}})();\n"
open('back.js','w').write(js);open('bee.js','w').write(open(P+'bee.js').read())
