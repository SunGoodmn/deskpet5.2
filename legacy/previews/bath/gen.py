import os,re
src=open('/home/claude/sleep/gen.py').read().replace('/home/claude/sleep','/home/claude/sleep')
exec(src);os.chdir('/home/claude/bath')
# 湿毛：整体变深，背上和肚子上几缕贴在一起的毛，羽冠塌一点
crow=one(crow,"+`</g><path class=\"br\"","+`<g class=\"wt\" fill=\"none\" stroke-linecap=\"round\"><path d=\"M-34 -66L-43 -55M-24 -76L-33 -62M-12 -84L-22 -69M1 -89L-9 -74M34 -52L30 -38M26 -40L20 -27M12 -32L6 -21M-2 -28L-8 -19M-16 -27L-22 -20\" stroke=\"#1B2030\" stroke-width=\"3.4\"/><path d=\"M-31 -64L-38 -55M-8 -84L-16 -72M31 -50L28 -41M9 -31L5 -23\" stroke=\"#8FA3CC\" stroke-width=\"1\" opacity=\".8\"/><path d=\"M30 -36L25 -25L21 -33M14 -27L9 -16L4 -25M-4 -24L-10 -14L-14 -24M-22 -24L-29 -15L-32 -26\" fill=\"${D}\" stroke=\"${R}\" stroke-width=\"1.2\" stroke-linejoin=\"round\"/></g></g><path class=\"br\"") if crow.count("+`</g><path class=\"br\"")==1 else one(crow,'</g><path class="br"','<g class="wt" fill="none" stroke-linecap="round"><path d="M-34 -66L-43 -55M-24 -76L-33 -62M-12 -84L-22 -69M1 -89L-9 -74M34 -52L30 -38M26 -40L20 -27M12 -32L6 -21M-2 -28L-8 -19" stroke="#1B2030" stroke-width="3.2"/><path d="M-31 -64L-38 -55M-8 -84L-16 -72M31 -50L28 -41M9 -31L5 -23" stroke="#8FA3CC" stroke-width="1" opacity=".8"/><path d="M31 -36L26 -24L21 -32M14 -27L9 -15L4 -24M-4 -23L-10 -13L-14 -23M-22 -23L-29 -14L-32 -25" fill="${D}" stroke="${R}" stroke-width="1.2" stroke-linejoin="round"/></g></g><path class="br"')
crow=one(crow,"'scp']","'scp','wt']")
crow=one(crow,"o.brl.setAttribute('opacity',(s.nk??1).toFixed(2));","o.brl.setAttribute('opacity',(s.nk??1).toFixed(2));o.wt.setAttribute('opacity',Math.min(1,(s.wet||0)*1.3).toFixed(2));const wf=s.wet>.02?`brightness(${(1-.2*s.wet).toFixed(2)})`:'';if(o.wf!==wf)c.el.style.filter=o.wf=wf;")
crow=one(crow,"L${X(mix(-26,-13,s.tf||0),mix(-32,-17,s.tf||0),-3)}","L${X(-26-5*(s.wet||0),-32+14*(s.wet||0),-3)}") if 's.tf' in crow else one(crow,"L${X(-26,-32,-3)}L${X(-15,-18,-2)}L${X(-32,-22,3)}","L${X(-26-6*(s.wet||0),-32+15*(s.wet||0),-3)}L${X(-15,-18,-2)}L${X(-32,-22+12*(s.wet||0),3)}")
crow=one(crow,"wing(s.w-.025,s.m,true,","wing(s.w-(s.wd||.025),s.m,true,")
crow=one(crow,"(1-ease((s.F-.5)/.5)))})","(1-ease((s.F-.5)/.5))+(s.lift||0))})")
main=open('bath.js').read().replace('/*POSE*/',pose).replace('/*WALK*/',walk).replace('/*MOVE*/',move).replace('/*BLEND*/',tail)
h=open('page.html').read()
for k,t in [('CROW',crow),('FLY',f),('MAIN',main)]:h=h.replace('/*%s*/'%k,t)
open('index.html','w').write(h)
