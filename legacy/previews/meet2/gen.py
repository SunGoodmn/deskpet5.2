def cut(s,a,b): i=s.index(a); return s[i:s.index(b,i)]
o=open('/home/claude/peck2/seed.js').read()
def rp(s,a,b,n=1):
    assert s.count(a)==n,(s.count(a),a); return s.replace(a,b)
pose=cut(o,"const BK=","let aim=null")
pose=rp(pose,"s.p=[me.x,GY];return f(","s.p=[me.x,me.y];return f(")
pose=rp(pose,"function reach(lx,y=H-3,jit=0){","function reach(lx,y=H-3,jit=0,RP=null){")
pose=rp(pose,"rp=mix(104,34,cl(f))+jit;","rp=(RP??mix(104,34,cl(f)))+jit;")
move=cut(o,"const flip=d=>","const goTo=").replace("GY","me.y")
old=open('/home/claude/peckseed/seed.js').read()
walk=cut(old,"function wfoot(p)","const flip=")+cut(old,"const walk=x1=>","const REACH=")
walk=rp(walk,"s.p=[x0+dir*S*d,GY];","body(s,UP);s.p=[x0+dir*S*d,GY];").replace("msg='走到种子跟前'","msg=wm")
i=move.index("function flutter(x1){");j=move.index("// both",i);ft=move[i:j]
ft=rp(ft,"function flutter(x1){","function flutterTo(x1,y1,tx){const y0=me.y;");ft=rp(ft,"msg='小飞一步，赶紧吃那边的';","msg=tx;")
ft=rp(ft,"me.y-h*a","mix(y0,y1,ease(v))-h*a");ft=rp(ft,"s.p=[x1,me.y];","s.p=[x1,y1];");ft=rp(ft,"()=>{me.x=x1;","()=>{me.x=x1;me.y=y1;")
move=move[:move.index("function flutter(x1){")]+ft
move=rp(move,"s.p=[me.x,me.y-8*a];body(s,UP);s.feet=BX.map(b=>[b,H+6*a,16*a]);wag(s)","s.p=[me.x,me.y];body(s,UP);s.feet=BX.map((b,i)=>{const e=i?cl(u/.6):cl((u-.4)/.6);return[b,H-9*sin(PI*e),10*sin(PI*e)]})").replace("return J(.2,(u,t,s)=>{msg='一蹦转个身'","return J(.3,(u,t,s)=>{msg='倒两脚转个身'")
tail=cut(o," // 换动作时 0.09 秒接过去"," snap=s}")
sn=open('/home/claude/eat2/snail.js').read()
sn=rp(sn,"shake=0}=s,eT","shake=0,b=0,g=1,cr=0,tl:ti=0,tp=null}=s,eT")
sn=rp(sn,"eS=ease((e-.55)/.45),C=cen(e)","eS=ease((e-.55)/.45)*(1-b),C=cen(e)")
sn=rp(sn,"let o='';const hd=","if(tp)pts.forEach((p,i)=>{const w=PT[i][0]<-8?ease((-PT[i][0]-8)/50):0;p[0]+=tp[0]*w;p[1]+=tp[1]*w*(.55+.45*w);});\nif(b>0)pts.forEach((p,i)=>{const a=PI+i/pts.length*2*PI;p[0]=mix(p[0],cos(a)*18+shake,b);p[1]=mix(p[1],Math.min(0,-13+sin(a)*13*(1+.03*sin(ph*3))),b);});\nlet o='';const hd=")
sn=rp(sn,"if(e>.4){const op=((e-.4)/.6).toFixed(2);","if(e>.4&&b<.5){const op=((e-.4)/.6*(1-2*b)).toFixed(2);")
i=sn.index("return o+`<g transform=");j=sn.index("}\nreturn{svg",i)
sn=sn[:i]+r'''if(b>.4){const op=((b-.4)/.6).toFixed(2);o+=`<g opacity="${op}"><circle cx="${n(3+shake+lx*2)}" cy="-19" r="2.6" fill="#33241D"/><circle cx="${n(12+shake+lx*2)}" cy="-18" r="2.6" fill="#33241D"/><path d="M${n(5+shake)} -11q3 -2.5 6 0" fill="none" stroke="${LINE}" stroke-width="1.7" stroke-linecap="round"/><path d="M${n(-11+shake)} -20q3 -3 6 -3.4" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".6"/></g>`;}
if(g<.015)return o;const sy=g>.995?C[1]:-17-R*g*.8;if(ti>1)return o+`<g transform="translate(${n((g>.995?C[0]:-9)+shake)} ${n(sy)}) rotate(${n(rot)})">${flat(ti)}</g>`;const ck=CR.slice(0,Math.round(cr)).map(d=>`<path d="${d}" fill="none" stroke="#2f170b" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" transform="translate(1.1 1)" fill="none" stroke="#f0c48f" stroke-width=".8" opacity=".7"/>`).join('');
return o+`<g transform="translate(${n((g>.995?C[0]:-9)+shake)} ${n(sy)}) rotate(${n(rot)}) scale(${n(g)})">${e<.35?HOLE:''}${SHELL}${LIP}${ck}</g>`;'''+sn[j:]
FLAT=r"""// 壳横过来：当成一个扁圆的实心壳，绕横轴转 f 度；螺线按真实位置投影，背面的不画
const CZ=.56;function flat(f){const a=f*PI/180,c=cos(a),s=sin(a),RY=hypot(R*c,R*CZ*s);
const pr=(x,z)=>{const q=1-(x*x+z*z)/(R*R),h=q>0?R*CZ*Math.sqrt(q):0;return[x,z*c-h*s,h/(CZ*CZ)*c+z*s*1>-.5];};
const cv=(N,fn)=>{let d='',on=0;for(let i=0;i<=N;i++){const[x,z]=fn(i/N),p=pr(x,z);if(p[2]){d+=(on?'L':'M')+n(p[0])+' '+n(p[1]);on=1;}else on=0;}return d;};
const sp=cv(150,u=>{const b=.62+u*2.55*2*PI,r=R*.985*Math.pow(1-u,.92);return[cos(b)*r,sin(b)*r];}),bd=cv(110,u=>{const b=1+u*1.75*2*PI,r=R*.985*Math.pow(1-(u*1.75+.06)/2.55,.92)*.83;return[cos(b)*r,sin(b)*r];});
let rb='';for(let i=0;i<15;i++){const t=PI*(i+.5)/15,x=cos(t)*R*.98;rb+=`M${n(x)} ${n(sin(t)*R*.98*c)}Q${n(x*.99)} ${n(mix(sin(t)*R*c,RY,.5))} ${n(x*.86)} ${n(RY*Math.sqrt(Math.max(0,1-(x*.86/R)**2)))}`;}
const lx=R*.86,ly=mix(R*.62,R*.2,s);
return`<ellipse rx="${R}" ry="${n(RY)}" fill="${SH}"/><path d="${rb}" fill="none" stroke="${SD}" stroke-width="1" opacity=".4"/><path d="M${-R*.93} ${n(RY*.36)}Q0 ${n(RY*1.18)} ${R*.93} ${n(RY*.36)}" fill="none" stroke="${SL}" stroke-width="4" opacity="${n(.6*s)}"/><path d="${bd}" fill="none" stroke="${SL}" stroke-width="${n(mix(5,3,s))}" stroke-linecap="round" stroke-linejoin="round" opacity=".75"/><path d="${sp}" fill="none" stroke="${SD}" stroke-width="${n(mix(2.6,2,s))}" stroke-linecap="round" stroke-linejoin="round"/><ellipse rx="${R}" ry="${n(RY)}" fill="none" stroke="${SD}" stroke-width="2.2"/><path d="M-20 ${n(-RY*.6)}A26 ${n(RY*.84)} 0 0 1 -4 ${n(-RY*.86)}" fill="none" stroke="#FFF1DC" stroke-width="3" stroke-linecap="round" opacity=".7"/><ellipse cx="${n(lx)}" cy="${n(ly)}" rx="${n(mix(6,7.5,s))}" ry="${n(mix(12,9.5,s))}" transform="rotate(${n(mix(38,14,s))} ${n(lx)} ${n(ly)})" fill="${SL}" stroke="${SD}" stroke-width="1.8"/><ellipse cx="${n(lx+1.2)}" cy="${n(ly)}" rx="${n(mix(3,4.4,s))}" ry="${n(mix(8.5,6.4,s))}" transform="rotate(${n(mix(38,14,s))} ${n(lx)} ${n(ly)})" fill="#4A2A18"/>`;}
"""
sn=rp(sn,"function svg(s){",FLAT+"const CR=['M-24 -18L-15 -13L-17 -5L-8 -2','M-15 -13L-9 -19L-2 -15','M-17 -5L-24 1L-20 9','M-8 -2L-4 7L5 6L9 13','M-2 -15L6 -9L14 -13L20 -7'];\nfunction svg(s){")
h=open('page.html').read()
f=open('/home/claude/peck2/build.py').read()
main=open('head.js').read()+open('body.js').read().replace('/*POSE*/',pose).replace('/*WALK*/',walk).replace('/*MOVE*/',move).replace('/*BLEND*/',tail)
open('meet.js','w').write(main);open('snail.js','w').write(sn)
b=f.replace("open('seed.js')","open('meet.js')").replace("[('CROW',","[('SNAIL',open('snail.js').read()),('CROW',")
assert 'SNAIL' in b
exec(b)
