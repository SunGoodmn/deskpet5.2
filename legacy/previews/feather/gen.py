import os
exec(open('/home/claude/preen/gen.py').read());os.chdir('/home/claude/feather')
# 飞行时少一根：近侧翅膀的初级飞羽 / 尾羽
crow=one(crow,"function wing(w,m,far,root){","const DROP=window.DROP={w:[],t:[],rw:-1,rt:-1,gw:0,gt:0,geoW:null,geoT:null};\nfunction wing(w,m,far,root){")
crow=one(crow,"P.push(ord(10,i=>blade(","P.push(ord(10,i=>{if(!far){if(DROP.w.includes(i))return'';if(i===DROP.rw){const b=at(2,i/9*.95,4-2*i/9),F=hF(i),th=fan(i),dr=add(add([0,0,0],F.c,cos(th)),F.d,sin(th)),g=v=>pr(v).split(' ').map(Number);DROP.geoW=[g(b),g(add(b,dr,i<8?PP[i]:PL[i]*pz))]}}return blade(")
crow=one(crow,"bend*mix(.12,.42,i/9),1)));","bend*mix(.12,.42,i/9),1)}));")
crow=one(crow,"if(i==PIN.geo.t.i&&PIN.t.p<1)continue;","if(i==PIN.geo.t.i&&PIN.t.p<1||DROP.t.includes(i))continue;if(i===DROP.rt){const u0=(i-4)/4,a0=ta+u0*sd/2,x0=tr[0]-sin(ta)*u0*7,y0=tr[1]+cos(ta)*u0*7;DROP.geoT=[[x0,y0],[x0+cos(a0)*80,y0+sin(a0)*80]]}")
# 收着翅膀时那个位置空出来一条缝
crow=one(crow,"o.pw.innerHTML=h}","if(DROP.gw){const G=PIN.geo.w;const V=(l,t)=>n(G.b[0]+sin(G.th)*l+cos(G.th)*t)+' '+n(G.b[1]+cos(G.th)*l-sin(G.th)*t);h+=`<path d=\"M${V(12,0)}Q${V(24,-2.1)} ${V(40,-.4)}Q${V(26,2)} ${V(12,0)}Z\" fill=\"#222A3E\" opacity=\".85\"/>`}o.pw.innerHTML=h}")
# 羽管从短长到长
crow=one(crow,"function pinF(C0,w,P){","function pinF(C0,w,P){if(P.gl!=null&&P.gl<1){const g=Math.max(.04,P.gl);C0=C0.map(p=>[mix(C0[0][0],p[0],g),mix(C0[0][1],p[1],g)])}")
# 叼着的羽毛画在头后面
crow=one(crow,"o.cvf.innerHTML=(","o.cvf.innerHTML=(s.hfp?window.plume(s.hfp.C,s.hfp.w,s.hfp.r,s.hfp.k,2.2):'')+(")
crow=one(crow,'<g class="fold">','<g class="lw"></g><g class="fold">')
crow=one(crow,"'tb2','cvf']","'tb2','cvf','lw']")
crow=one(crow,"o.cvf.innerHTML=(","o.lw.innerHTML=s.lo&&s.lo.k=='w'?plume(s.lo.C,s.lo.w,s.lo.r,'w',2.2):'';o.cvf.innerHTML=(")
crow=one(crow,"o.tail.innerHTML=tl;","if(s.lo&&s.lo.k=='t')tl+=plume(s.lo.C,s.lo.w,s.lo.r,'t',2.2);o.tail.innerHTML=tl;")
main=open('feather.js').read().replace('/*POSE*/',pose).replace('/*WALK*/',walk).replace('/*MOVE*/',move).replace('/*BLEND*/',tail)
h=open('page.html').read()
for k,t in [('CROW',crow),('FLY',f),('MAIN',main)]:h=h.replace('/*%s*/'%k,t)
open('index.html','w').write(h)
