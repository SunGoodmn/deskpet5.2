import os
os.chdir('/home/claude/meet2');exec(open('gen.py').read());os.chdir('/home/claude/exit')
crow=open('/home/claude/meet2/crow.js').read()
main=open('exit.js').read().replace('/*POSE*/',pose).replace('/*WALK*/',walk).replace('/*MOVE*/',move).replace('/*BLEND*/',tail)
h=open('page.html').read()
for k,t in [('CROW',crow),('FLY',f),('MAIN',main)]:h=h.replace('/*%s*/'%k,t)
open('index.html','w').write(h)
