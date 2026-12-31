import re,subprocess
s=open('../../src/parts/made/before-sim.js').read()
i=s.index('const Snail=(()=>{')
j=s.index('\nreturn',s.index('function svg(s){const{e=1',i));m=re.compile(r'\}\)\(\);').search(s,s.index('return{',j) if 'return{' in s[j:j+60000] else j)
sn=s[i:m.end()]
def R(a,b):
    global sn;assert sn.count(a)==1,(sn.count(a),a[:60]);sn=sn.replace(a,b)
R("const stalk=(p,dx,L,bk)=>{const l=","const stalk=(p,dx,L,bk)=>{const eS=(bk?s.tb:s.tf)??eS0;const l=")
R("eS=ease((e-.55)/.45)*(1-b),","eS0=ease((e-.55)/.45)*(1-b),eS=eS0,")
open('snail.js','w').write(sn+'\n');print(len(sn),sn[-120:])
r=open('../rain2/rain.js').read()
a=r.index("const draw=(g,H,mid)=>");b=r.index("return{init,setSize")
r=r[:a]+"const draw=(g,H,mid,g2)=>{if(R)last={x:R.x,w:R.w};fog(g,H,0);if(mid)mid();g2=g2||g;ground(g2,H);splash(g2,H);fog(g2,H,1)};\nconst spit=(x,y,n,k,nx=0,ny=1,floor0)=>{for(let i=0;i<n;i++){const v=rnd(18,58)*sqrt(K.jump)*k;dr.push({x,y,y0:floor0??y-3,v:ny*v+rnd(4,12),u:nx*v*.7+rnd(-12,12),t:0,r:rnd(.6,1.15),c:Math.random()<.3?1:0})}},ring=(x,m)=>rp.push({x,y:deep(x),t:0,l:.55,big:m,w:1});\n"+r[b:].replace("return{init,","return{init,spit,ring,deep,hit,",1)
open('rain.js','w').write(r)
