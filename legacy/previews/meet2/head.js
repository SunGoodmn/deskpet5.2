const DEF={sz:.55,jump:45,up:50,carry:22,brk:40,eat:30,wall:45,back:45,small:15,hit:100,wait:12,gw:30,joy:100,neck:64,speed:1,zoom:1.6},Q={...DEF},pc=v=>v+'%';
const SD=[['jump','使劲啄（一定碎）的几率',0,100,5,pc],['up','使劲啄时，小飞上壳的几率',0,100,5,pc],['carry','叼起来扔的几率',0,100,2,pc],['brk','站旁边啄，能碎的几率',0,100,5,pc],['eat','站旁边啄碎了，会吃的几率',0,100,5,pc],['wall','扔出去，撞碎的几率',0,100,5,pc],['back','撞碎了，飞回来吃的几率',0,100,5,pc],['small','刷出小蜗牛的几率',0,100,5,pc],['hit','啄得多大力',50,160,5,pc],['wait','扔完多久才敢出来',4,30,1,v=>v+' 秒'],['sz','蜗牛大小',.35,.7,.01,v=>v.toFixed(2)],['speed','播放速度',.2,3,.1,v=>'× '+v.toFixed(1)],['zoom','画面放大',1,2.6,.1,v=>v.toFixed(1)+' 倍']];
try{const o=JSON.parse(localStorage.getItem('meet2')||'{}');for(const k in DEF)if(typeof o[k]===typeof DEF[k]&&k!=='speed')Q[k]=o[k]}catch{}
const save=()=>{try{localStorage.setItem('meet2',JSON.stringify(Q))}catch{}};
q('sl').innerHTML=SD.map(d=>`<label for="${d[0]}"><span>${d[1]}</span><output id="${d[0]}o"></output><input id="${d[0]}" type="range" min="${d[2]}" max="${d[3]}" step="${d[4]}"></label>`).join('');
const sync=()=>{for(const d of SD){q(d[0]).value=Q[d[0]];q(d[0]+'o').textContent=d[5](Q[d[0]])}};for(const d of SD)q(d[0]).oninput=e=>{Q[d[0]]=+e.target.value;if(d[0]=='zoom')fit();sync();save()};sync();
let snap=null,ww=400,hh=180,run=!matchMedia('(prefers-reduced-motion: reduce)').matches,msg='',seq=[],scene='',ending='';
const WL=8;                                                     // 两边墙多厚
function fit(){const r=q('sv').getBoundingClientRect(),g0=GY,z=Math.min(Q.zoom,r.width/330);ww=r.width/z;hh=r.height/z;GY=hh-14;q('sv').setAttribute('viewBox',`0 0 ${ww} ${hh}`);q('fl').setAttribute('d',`M0 0H${WL}V${GY}H${ww-WL}V0H${ww}V${hh}H0Z`);me.y+=GY-g0;sn.y+=GY-g0;if(snap)snap.p[1]+=GY-g0}
