h=open('page.html').read()
for a,f in [('CAB','cabbage.js'),('SN','snail.js'),('EAT','eat.js')]: h=h.replace('/*%s*/'%a,open(f).read())
open('index.html','w').write(h)
