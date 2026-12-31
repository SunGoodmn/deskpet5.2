// 乌鸦的舞台原来是冬天用的，这里把雪、冰、雪人换成空的，只留它站、走、飞、拉屎要的几样
const Snow={view:null,W:0,H:0,inten:()=>0,hAt:()=>0,w:{balls:{shells:[],under:()=>null}},layer:{}};
const Ice={list:[],HT:()=>0,RX:()=>0,at:()=>null,ice:()=>0,chip(){},ripple(){},up:()=>0,wet:()=>false,wipe(){}};
const Man={m:null,crown:()=>null,K:{}};
const Win={list:[],hook:null,avg:()=>0,own:()=>0,bare:()=>false,fling(){},live:()=>[],peck(){},powder(){},press(){},puff(){},shake(){},shells:()=>[],sprout:null,foot(x,dir){Win.step1&&Win.step1(x,dir)},get poops(){return Win.list},drop(x,art){Win.list.push({x,art,t:0,al:1,h:0,st:'thin'});Win.hook&&Win.hook(x)},step(d,pace){for(const p of Win.list){p.t+=d*pace;p.al=Math.max(0,Math.min(1,(90-p.t)/20))}Win.list=Win.list.filter(p=>p.al>0)}};
