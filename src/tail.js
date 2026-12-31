// ================== 每一帧给各块屏幕的画面 ==================
const g2=(x,y,h)=>h?`<g transform="translate(${x} ${y})">${h}</g>`:'';
let shot={},natT=0,nat={};const NAT=1000/20;
function seedData(i){const o=[];for(const s of seeds){if(s.gone||s.sc!==i)continue;o.push([+s.x.toFixed(1),+s.y.toFixed(1),(s.l?1:0)|(s.dark?2:0)|(s.stuck?4:0),s.wall||0,s.stuck?(s.ph>3?1:-1):+(s.r||0).toFixed(2),s.end=='fade'?+Math.max(0,1-s.age/3).toFixed(2):1,+(s.k??1).toFixed(2),+(s.q||0).toFixed(2)])}
 for(const t of PM.tosses)if(t.p.sc===i){const k=t.k,l=t.p.kind=='lettuce',e=l?k:k*k*.7+k*.3;o.push([+(t.a+(t.u-t.a)*e+(l?sin(k*9)*14*(1-k):0)).toFixed(1),+(t.b+(t.v-t.b)*e-sin(k*PI)*(l?18:30)).toFixed(1),l?1:0,0,l?+(sin(k*9+1)*.3*(1-k)).toFixed(2):0,1,1,0])}return o}
function bitData(i){const o=[];for(const b of PM.bits)if(b.sc===i)o.push([0,+b.x.toFixed(1),+b.y.toFixed(1),+Math.max(0,1-b.t/.9).toFixed(2)]);if(LP===i)for(const p of Lay.bits)o.push([p.st?1:2,+p.x.toFixed(1),+p.y.toFixed(1),+Math.min(1,(1.8-p.t)*2).toFixed(2),+p.r.toFixed(2),+(p.st||0).toFixed(1)]);return o}
// 壳心在哪（给画面挂水珠）：[x,y,半径,身子伸出来多少,在哪条边]
function shellAt(){const s=sn,z=scr[s.sc],e=ease(cl(s.e)),K=s.k,a=9*e*K,b=mix(31,42.4,e)*K,f=s.fl||1;const P=s.surf===1?[z.x0+b,z.y0+s.y+a*0]:s.surf===-1?[z.x1-b,z.y0+s.y]:s.surf===2?null:[z.x0+s.x-f*a,z.y0+z.h-b];return P&&{x:+P[0].toFixed(1),y:+P[1].toFixed(1),r:+(31*K).toFixed(1),e:+s.e.toFixed(2)}}
function frame(){const f0=F,P=plants.filter(p=>!p.fz).map(p=>PM.data(p));let sg='',sp=null,fx='',ss='';const hold=sn.st=='held'&&!sn.big;
 if(sn.st!='gone'){if(sn.br){if(snShot){sg=`<g transform="${snShot.tf}">${Gn.shell(snShot.h)}</g>`;ss=snShot.sh;sp=[snShot.x,snShot.y]}}else{use(sn.sc);sg=Gn.shell(g2(OX,OY,snailSvg()));sp=[OX+sn.x,OY+sn.y]}const a=sg?litS():0;if(a>.05){const g=Nt.glow(a);sg=`<g style="filter:brightness(${(1+.13*a).toFixed(2)}) drop-shadow(${g[1]}px ${g[2]}px 0 rgba(255,215,120,${(.8*a).toFixed(2)}))">${sg}</g>`}sg+=Nt.sweat()}
 use(me.sc??0);if(hold){fx+=sg;sg=''}fx+=g2(OX,OY,Peck.draw());
 for(const p of shards){use(p.sc);fx+=`<path transform="translate(${(p.x+OX).toFixed(1)} ${(p.y+OY).toFixed(1)}) rotate(${p.a.toFixed(0)}) scale(${p.s.toFixed(2)})" d="${FR[p.k]}" fill="${p.k?'#B8743C':'#E3AE6C'}" stroke="#6E3E21" stroke-width="2" stroke-linejoin="round" opacity="${cl((Math.max(4,RM.shell)-p.t)/1.2).toFixed(2)}"/>`}
 for(const c of dust){use(c.sc);fx+=`<circle cx="${(c.x+OX).toFixed(1)}" cy="${(c.y+OY).toFixed(1)}" r="1.2" fill="#a08a63" opacity="${(1-c.t*2).toFixed(2)}"/>`}
 fx+=ss+Bath.draw()+Preen.draw()+Fe.draw();{const h=Hide.draw();fx+=h[1];var cu=h[0]+Worm.draw()}const fresh=T-natT>=NAT||T<natT||!SpA.calm;if(fresh){natT=T;nat={}}use(LP);const over=g2(OX,OY,Poop.over()),under=Poop.under(),pu=Poop.list;
 const c=snapG,cx=c?(c.p?c.p[0]:c.x):0,cy=c?(c.p?c.p[1]:c.y):0,rit=Rite.on?{id:rid,at:RITE0,al:rf,txt:TXT,d:Rite.dump()}:null,out={};
 const fg=Frog1.draw(),snd=Frog1.snd,sv1=T/1000;
 if(Wt.sh&&sg)sg+=`<g transform="translate(${(scr[Wt.sh.i].x0+Wt.sh.x).toFixed(1)} ${(scr[Wt.sh.i].y0+scr[Wt.sh.i].h-Wt.sh.R).toFixed(1)})">${Wt.coat()}</g>`;
 scr.forEach((s,i)=>{const inn=(x,y,m)=>x>s.b.x-m&&x<s.b.x+s.b.width+m&&y>s.b.y-m&&y<s.b.y+s.b.height+m,v={};
  const nt=nat[i]||(nat[i]={bk:Nt.back(i),fr:Nt.front(i),tr:Nt.trails(i)});v.bk=nt.bk;v.fr=nt.fr;v.tr=nt.tr;v.wo=Cr.draw(i);[v.hv,v.ht,v.be,v.hg,v.hf]=Bz.draw(i);v.cu=cu&&(Hide.Hl.sc===i||me.sc===i)?cu:'';
  v.pl=P.filter(p=>inn(p.x,p.y-(p.o.b?90:0),p.o.b||p.o.w?300:150));v.sd=seedData(i);v.bt=bitData(i);v.un=under.filter((_,k)=>pu[k].sc===i).join('');v.sn=sg&&sp&&inn(sp[0],sp[1],110)?sg:'';v.ov=LP===i?over:'';v.fx=fx&&(inn(cx,cy,260)||sp&&inn(sp[0],sp[1],260)||Fe.FE.some(p=>p.sc===i)||shards.some(p=>p.sc===i))?fx:'';v.cr=c&&inn(cx,cy,190)?c:null;v.ri=rit&&RS===i?rit:null;
  use(i);[v.wb,v.wf]=Wt.draw(i);v.fg=fg&&inn(fg.x,fg.y,70)?fg:null;v.so=snd.n&&snd.s===i?snd:null;v.pw=Wx.pw;v.jg=jg;v.dm=Math.round(RD*25)/25;
  const rn=Rn.data(i),Pw=Nt.Pd;v.rn=rn?{...rn,x0:s.x0,gy:s.y0+s.h,w:s.w}:null;v.sea=Pw.st&&Pw.sc===i&&(rn||Rn.dry<60&&Rn.sc===i)?{x:Pw.x,rx:+Nt.RX().toFixed(1),h:+Nt.HT().toFixed(1),a:Pw.a}:null;
  v.sb=rn&&sn.st!='gone'&&sn.sc===i&&sn.g>.99&&!sn.b?shellAt():null;v.tp=PM.tops.filter(b=>b.sc===i).map(b=>({id:b.id,o:b.o,P0:b.P0,G0:b.G0,x:+(b.x+s.x0).toFixed(1),y:+(b.y-s.h).toFixed(1),gy:s.y0+s.h,a:+b.a.toFixed(3),lo:+(b.lo||0).toFixed(1),al:+(b.al??1).toFixed(2)}));
  Wn.data(i,v);use(i);Gn.data(i,v);use(i);
  const old=shot[s.id]||(shot[s.id]={}),d={};let any=0;for(const k in v){const t=typeof v[k]=='string'?v[k]:JSON.stringify(v[k]);if(old[k]!==t){old[k]=t;d[k]=v[k];any=1}}
  if(any)out[s.id]=d});use(f0);return out}
// ================== 鼠标 ==================
let mouse=[0,0],grab=null,busyC=()=>Rite.on&&!Rite.left();
function snailHit(){if(sn.st=='gone')return false;if(sn.br)return SB.hit();if(C.mt||sn.pin||['hide','out','sinkS','held','air'].includes(sn.st))return false;const s=scr[sn.sc],k=sn.k,c=sn.surf===1?[s.x0+31*k,s.y0+sn.y]:sn.surf===-1?[s.x1-31*k,s.y0+sn.y]:[s.x0+sn.x,s.y0+sn.y-(sn.surf===2?-31:31)*k];return Math.hypot(mouse[0]-c[0],mouse[1]-c[1])<46*k+4}
const crowHit=()=>!!snapG&&!busyC()&&(C.m=='b'?0:(OC.setSnap(snapG),0),OC.hit());
const under=()=>Gn.under(under0());
function under0(){if(Frog1.hit())return'frog';if(crowHit())return'crow';if(snailHit())return'snail';if(hwin=Wn.hit())return'win';if(Hide.hit(mouse[0],mouse[1]))return'mound';if(Cr.hit(mouse[0],mouse[1]))return'worm';if(Bz.hit(mouse[0],mouse[1]))return'hive';if(Wx.comb(mouse[0],mouse[1]))return'comb';const f=F,p=PM.hit(mouse[0],mouse[1]);use(f);if(p)return hp=p,'veg';if(hf=featherAt())return'fe';return waterAt()?'water':null}
let hf=null,hw=null,hwin=null;const inS=()=>{const i=scrAt(mouse[0],mouse[1]);return[i,mouse[0]-scr[i].x0,mouse[1]-scr[i].y0]};
function featherAt(){const f=F,[i,x,y]=inS();use(i);const q=Fe.hitF(x,y);use(f);return q}
function waterAt(){const[i,x,y]=inS(),h=scr[i].h-y,s=Wt.of(i,x);hw=s&&h>=-2&&h<Math.max(6,s.surf(x)+2)?[i,x]:null;return hw}
let hp=null,overT='',jg={n:0};const jog=id=>{if(Rn.on||Rn.dry<90)jg={n:jg.n+1,id}};
function cursor(x,y){if(x!==mouse[0]||y!==mouse[1])idleT=0;mouse=[x,y];PM.ptr.x=x;PM.ptr.y=y;OC.cursor(x,y);SB.cursor(x,y);if(PM.held){PM.trail.push([performance.now(),x,y]);if(PM.trail.length>40)PM.trail.shift()}}
function down(b){if(grab)return;const t=under();if(!t)return;grab={t,b};
 if(t=='frog'){if(b=='L')Frog1.down()}
 else if(t=='win')Wn.down(hwin,b);
 else if(t=='comb'){if(b=='R'){const e=Wx.comb(mouse[0],mouse[1]);if(e){Wx.crush(e);grab.used=1}}}
 else if(t=='fe'){if(b=='L'){grab.f=hf;grab.t0=performance.now()}}
 else if(t=='gn'){grab.w=Gn.what()}
 else if(t=='water'){if(b=='L')Wt.hit(hw[0],hw[1],1)}
 else if(t=='crow'){if(b=='L')OC.down()}
 else if(t=='mound'){if(b=='L')Hide.poke()}
 else if(t=='hive'){if(b=='L')Bz.poke()}
 else if(t=='worm'){if(b=='L')Cr.poke(mouse[0],mouse[1])}
 else if(t=='snail'){jog('sn');if(!sn.br&&!C.mt&&['sunIn','sunOut','turnW','wetOut','lick','graze'].includes(sn.st)){const sh=sn.e<.3;sn.shake=sn.snf=sn.sw=sn.sv0=sn.out0=0;if(sh)to('shell',{ws:8,settle:1,rot:0});else{sn.e=1;to('crawl')}give();SB.step(1)}
 else if(!sn.br&&!C.mt&&['eat','sniff','done','crawl','come','shell','ball'].includes(sn.st)){if(sn.st=='eat'||sn.st=='sniff'||sn.st=='done')sn.st='crawl';const g=sn.goal;give();sn.goal=g;SB.step(1)}if(sn.br)SB.down(b)}
 else{jog(hp.id);const dry=PM.dryP(hp)&&(b=='L'||PM.canSnap(hp))?b:0;if(b=='L'||dry)PM.press={p:hp,t:performance.now(),ok:!dry&&PM.canPull(hp),dry,dir:Math.random()<.5?-1:1,mx:mouse[0]}}}
function up(){const g=grab;grab=null;if(!g){if(PM.held)PM.drop();return}
 if(g.t=='frog'){if(g.b=='R')return menuAt(g.t);return Frog1.up()}
 if(g.t=='win'){if(g.b=='R')return menuAt(g.t);return Wn.up()}
 if(g.t=='comb'){if(!g.used&&g.b=='R')menuAt('hive');return}
 if(g.t=='gn'){if(g.b=='R')menuAt(g.w);return}
 if(g.t=='fe'){if(g.on)Fe.freeF(g.f);else if(g.b=='R')menuAt('crow');return}
 if(g.t=='water'){if(g.b=='R')menuAt('water');return}
 if(g.t=='crow'){if(g.b=='R')return menuAt(g.t);if(OC.pressed){const h=OC.held;if(h)OC.up();else{OC.cancel();if(C.m=='b')OC.caw();caught()}if(h)C.fun=clk+30}}
 else if(g.t=='mound'||g.t=='worm'||g.t=='hive'){if(g.b=='R')menuAt(g.t)}
 else if(g.t=='snail'){if(SB.pressed)SB.up();else if(g.b=='R')menuAt('snail')}
 else{const q0=PM.press;PM.press=null;if(g.done)return;if(g.b=='R'){if(q0&&performance.now()-q0.t>450){q0.p.wob=.6;return}return menuAt(g.t)}if(PM.held)return PM.drop();if(q0){const p=q0.p;p.wob=1;if(p.w>=.45&&p.mode=='grow'&&!(p.rv>0)&&EP!==p)p.rv=.01}}}
function cancel(){Wn.up();if(grab&&grab.t=='frog')Frog1.up();if(grab&&grab.t=='fe'&&grab.on)Fe.freeF(grab.f);if(grab&&grab.t=='crow'&&OC.pressed)OC.cancel();if(SB.pressed)SB.cancel();PM.press=null;grab=null;if(PM.held)PM.drop()}
let menuAt=()=>{};const what=t=>t=='gn'?Gn.what():t;SB.set({onMenu:()=>menuAt('snail')});
// 每一帧：真实时间 dt（秒）
let ut=0;function run(dt,paused){const q0=PM.press;setRest(!!paused);if(q0&&q0.ok&&performance.now()-q0.t>=2000){PM.press=null;PM.pull(q0.p)}
 if(q0&&q0.dry){const e=performance.now()-q0.t,x=mouse[0]-q0.mx;if(Math.abs(x)>5&&e<1300)q0.dir=x>0?1:-1;if(!plants.includes(q0.p)||!PM.dryP(q0.p))PM.press=null;else if(e>=PM.HOLD){PM.press=null;if(grab)grab.done=1;q0.dry=='R'?PM.snapTop(q0.p,q0.dir):PM.topple(q0.p,q0.dir)}}
 if(grab&&grab.t=='fe'&&grab.b=='L'){const f=grab.f,[i,x,y]=inS();if(!grab.on){if(performance.now()-grab.t0>220){if(paused||!Fe.FE.includes(f)||f.st==9)grab=null;else{const g0=F;use(f.sc);const s=scr[f.sc];grab.on=Fe.grabF(f,mouse[0]-s.x0,mouse[1]-s.y0)?1:0;use(g0);cnt('拾羽毛')}}}else if(paused||!Fe.FE.includes(f)){Fe.freeF(f);grab=null}else{if(i!==f.sc){const a=scr[f.sc],b=scr[i];f.hx+=a.x0-b.x0;f.hy+=a.y0-b.y0;f.x+=a.x0-b.x0;f.y+=a.y0-b.y0;f.sc=i}f.mx=x;f.my=y}}
 PM.real(dt);{let d=dt;while(d>0){const e=Math.min(.012,d);tick(e);d-=e}}
 ut+=dt;if(ut>.03||grab){ut=0;overT=grab||PM.held?'grab':paused&&0?'':under()||''}return!!overT}
// ================== 屏幕、存档 ==================
OC.set({size:S});
function screens(list){if(!list.length)return;const wo=Wn.on?Wn.save():null,wp=wo&&plants.filter(q=>!q.cut&&!['hand','air','sink'].includes(q.mode));if(wo)Wn.drop();WS=[];const ids=scr.map(s=>s.id),old=scr;scr=list.map(s=>({...s,w:s.x1-s.x0,h:s.fl-s.top}));shot={};const map=ids.map(id=>scr.findIndex(s=>s.id===id));
 const fixP=o=>{const j=map[o.sc??0]??-1;return j};
 if(ids.length){Rn.screens(map);Wt.reset();Frog1.screens(map,old);PM.clearTops();Cr.reset();Bz.screens(map,old);Nt.screens(map);if(me.wl||C.goB){me.wl=0;C.goB=0;me.y=GY}Bath.reset();Fe.reset();Worm.reset();{const h=Hide.Hl;if(Hide.busy&&h.sc!=null){const j=map[h.sc]??-1,H={...Hide.H},l=Hide.Sd.l,ok=H.on&&!h.fade,x=h.x/old[h.sc].w,n0=h.n;Hide.clear();if(ok){const t=j>=0?j:-1;if(t>=0)Hide.put(t,Math.max(60,Math.min(scr[t].w-60,x*scr[t].w)),l,{...H,n:n0})}}}for(const t of PM.tosses){const j=map[t.p.sc]??-1;t.p.sc=Math.max(0,j)}if(PM.held)PM.held.sc=Math.max(0,map[PM.held.sc]??-1);const lost=[];for(const p of plants){if(p===PM.held)continue;const j=fixP(p);if(j<0){lost.push(p);p.sc=-1}else p.sc=j}for(const p of lost){const t=scr.findIndex((_,i)=>PM.alive(i)<2);if(t<0||p.mode!='grow'||p.cut)p.dead1=1;else{p.sc=t;p.L=null;p.wt=0;if(p.wall){p.wall=0}p.f=Math.random()*.8+.1;p.sd=p.f<.5?1:-1}}plants=plants.filter(p=>!p.dead1);if(sn.goal)sn.goal=null;seeds=seeds.filter(s=>{const j=fixP(s);if(j<0)return false;const a=old[s.sc],b=scr[j];s.sc=j;if(s.stuck){if(s.wall)s.x=s.wall>0?0:b.w;else{s.y=b.h;s.x=Math.min(b.w-2,s.x*b.w/a.w)}}return true});
  for(const p of plants)if(p.wall&&(use(p.sc),!PM.solid(p.wall,GY-60))&&p.f>=1){p.wall=0;p.f=p.f>=1?.03:p.f}
  Poop.reset();shards=[];dust=[];LP=0;if(Rite.on){const j=map[RS]??-1;if(j<0){Rite.end()}else{RS=j;use(j);RITE0=[OX+ww/2,OY+GY]}}
  const mj=map[me.sc??0]??-1;if(!me.out){if(C.m!='b'){dropCrow(1);C.m='b';if(EP)EP=null}}me.sc=Math.max(0,mj);
  if(sn.st!='gone'&&!sn.br){const j=map[sn.sc]??-1;C.mt=0;sn.pin=sn.stay=0;if(j<0){sn.sc=0;use(0);sn.surf=0;sn.x=ww/2}else sn.sc=j;use(sn.sc);sn.y=GY;sn.x=inW(sn.x);sn.goal=null;if(!sn.surf)sn.y=GY;sn.st='crawl';if(sn.e<1||sn.b)sn.e=1,sn.b=0}}
 use(Math.max(0,Math.min(F||0,scr.length-1)));const f=me.out||C.m!='b';OC.screens(scr,scr.length>1);SB.screens(scr);if(!me.out&&C.m=='b'&&!OC.held){if(!f){const g=OC.ground();me.sc=g.i;use(g.i);me.x=g.x-OX}else use(me.sc);OC.place(me.sc,OX+inW(me.x),face)}if(sn.st!='gone'&&!sn.br)give();if(EP&&!plants.includes(EP))EP=null;if(wo){Wn.load(wo,wp);use(Math.min(me.sc||0,scr.length-1))}}
const PK=['t','h','b','w','re','e','fix','kind','seed','wall','f','mode','mat','blo','rip','die','ns','rv','side','sd','rel','bz','bzd','bzr','bites','sco','scg','sok','lost','rm','fz','fa','w0'];
function save(){const ob=plants.filter(p=>!p.cut&&!['hand','air','sink'].includes(p.mode)).map(p=>{const o={id:scr[p.sc].id};for(const k of PK)if(p[k]!=null)o[k]=p[k];if(p.L&&p.L.broke&&!p.L.ripe||p.L&&p.L.st=='re')o.b=p.L.st=='re'?p.L.sb:0,o.blo=0;if(p.dry1)o.mode='dead';return o});
 const HH=Hide.H,HL=Hide.Hl;return{v:1,E:{...E},se:Se.save(),gn:Gn.save(),win:Wn.save(),hive:Bz.save(),hid:HH.on&&!HL.fade?{id:scr[HL.sc].id,x:HL.x/scr[HL.sc].w,l:Hide.Sd.l,r:HH.r,w:HH.w,s:HH.s,keep:HH.keep,n:HL.n}:null,fe:Fe.save(),bath:Math.max(-1e6,C.bathAt-clk),plants:ob,seeds:seeds.filter(s=>s.stuck&&!s.end&&!s.gone).map(s=>({id:scr[s.sc].id,x:s.x/scr[s.sc].w,y:s.y/scr[s.sc].h,l:s.l,dark:s.dark,wall:s.wall,wt:s.wt,su:s.su})),snail:sn.st=='gone'||sn.off?null:{id:scr[sn.sc].id,k:sn.k,kk:sn.kk,g:sn.g,naked:sn.naked},crow:!me.out||busyC()||seq.length>0,rite:Rite.on&&Rite.left()?{id:scr[RS].id,d:Rite.dump()}:null,batch}}
function load(o){if(!o||o.v!==1)return false;const at=id=>{const j=scr.findIndex(s=>s.id===id);return j<0?0:j};reset('none');Object.assign(E,o.E);Se.load(o.se);Gn.load(o.gn);const P0=[];
 for(const q0 of o.plants||[]){const j=at(q0.id);use(j);if(PM.alive(j)>=2){P0.push(null);continue}const{id,rel,...r}=q0,p=PM.mk(r);if(p.mode!='dead')p.mode='grow';if(p.wall&&!PM.solid(p.wall,GY*p.f-60)){p.wall=0;p.f=Math.random()*.8+.1}if(p.w>.47)p.w=Math.max(.47,p.w);plants.push(p);P0.push(p)}
 for(const s of o.seeds||[]){const j=at(s.id);use(j);seeds.push({sc:j,x:s.x*ww,y:s.wall?s.y*GY:GY,l:s.l,dark:s.dark,wall:s.wall,wt:s.wt,su:s.su,stuck:1,ph:rnd(0,6),age:0,r:0})}
 if(seeds.length)batch++;if(o.rite&&E.veg){RS=at(o.rite.id);use(RS);Rite.begin(640,TXT);Rite.load(o.rite.d);RITE0=[OX+ww/2,OY+GY];rid++}
 if(o.snail&&E.snail){spawnS();Object.assign(sn,{sc:at(o.snail.id),k:o.snail.k,kk:o.snail.kk});use(sn.sc);sn.x=rnd(90,ww-90)}
 if(o.hive&&E.bee)Bz.load(o.hive,at(o.hive.id));Fe.load(o.fe);if(o.bath)C.bathAt=clk+o.bath;if(o.hid&&E.veg&&PM.alive(at(o.hid.id))<2){const j=at(o.hid.id);Hide.put(j,Math.max(60,Math.min(scr[j].w-60,o.hid.x*scr[j].w)),o.hid.l,o.hid)}
 Wn.load(o.win,P0);if(!Wn.on)for(const p of plants)if(p.fz){p.fz=0;p.list=[]}
 if(o.crow&&E.crow)start('crow');if(!plants.length&&!seeds.length&&!o.hid&&!o.snail&&!o.crow&&!o.rite)start(['veg','snail','crow'].filter(k=>E[k])[0]);return true}
const info=()=>{const can={};for(const k in CAN){try{can[k]=!!CAN[k]()}catch{can[k]=false}}return{E:{...E},se:{on:[...Se.ready],k:Se.k,ph:Se.ph,w:Wn.on?1:0,left:Math.round(Se.left),len:Math.round(Se.len)},can,room:scr.some((_,i)=>PM.alive(i)<2),scr:scr.length,now:nowTxt()}};
// 台上现在有谁、在干什么（给控制界面看）
const nowTxt=()=>{const L=[],m=v=>Math.max(1,Math.round(v/60)),V=plants.filter(p=>!PM.doomed(p)),g=Gn.count();if(!me.out)L.push(['crow','乌鸦',(msg||'站着')+(C.stay>0?`，还待 ${m(C.stay)} 分钟`:'，快走了')]);if(V.length){const c=V.filter(p=>p.kind=='cabbage').length,l=V.length-c,p=V[0];L.push(['veg',[c?`白菜 ${c} 棵`:'',l?`生菜 ${l} 棵`:''].filter(Boolean).join('、'),p.w>.45?'枯了，结着籽':p.b>=1?'在开花':p.b>0?'在抽花茎':p.t>=1?'长成了':'在长'])}if(sn.st!='gone')L.push(['snail','蜗牛',snTx()||'到处爬']);if(Bz.N&&['live','new'].includes(Bz.N.st))L.push(['bee','蜂巢',Bz.N.st=='new'?'刚开始筑':'住着一窝蜜蜂']);if(Frog1.here())L.push(['frog','青蛙','在屏幕上']);if(g.hop)L.push(['hop',`蚂蚱 ${g.hop} 只`,Se.k=='autumn'?'变黄褐色了':'在草里']);if(g.hay||g.fire)L.push(['hay',g.hay?`草垛 ${g.hay} 捆`:'草地',g.fire?'烧着呢':'还没着火']);if(Rn.on)L.push(['rain','下雨','正下着']);if(Rite.on)L.push(['veg','紫芽','开着']);return L};
return{E,RULE,C,DO:{},CAN,PM,Rite,OC,SB,tick,run,frame,cursor,down,up,cancel,screens,reset,setE,start,plantOne,doIt,info,save,load,vis,snTx,use,
 Se,Wn,Gn,WinAct,IceAct,get WS(){return WS},mkRow,Nt,Cr,Bz,Rn,Wt,Wx,Rk,Frog1,Fg,FVg,RM,get rc(){return[RC,RD]},Rain,SpA,Zz,Bath,Preen,Fe,Bask,Worm,Hide,rest:setRest,caught,set lively(v){LV=v},get resting(){return resting},draws(o,w){QD=o||{};QW=w||{};window.__leg=QD.walk?()=>dz('walk',2,5):null;Gn.redraw()},setRM(o){Object.assign(RM,o);for(const k in RM)if(RM[k]<0||RM[k]==null)RM[k]=1e9},set idle(v){idleT=v},set pace(v){pace=v},get pace(){return pace},get text(){return TXT},set text(v){TXT=v||'我们比宗教恢弘得多，我们有一个世界'},set onMenu(f){menuAt=f},set onLog(f){log.on=f},odds(o){OC.set(o)},redraw(){shot={};Gn.redraw()},cntOf:()=>C.cnt,due,free1,arrive,
 get:()=>({plants,seeds,sn,me,job,seq,snap,snapG,clk,logs,scr,F,EP,msg,face,cur,poops:Poop.list,shards,grab,mouse,RS})}})();
