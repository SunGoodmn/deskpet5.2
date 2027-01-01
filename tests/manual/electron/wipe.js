// 真窗口：紫芽几率换一次、备份、坏存档、清空存档
const fs=require('fs'),{dialog}=require('electron');module.exports=async T=>{const{sim,wait}=T,U=process.env.UD||'/tmp/deskud',ls=()=>fs.readdirSync(U).filter(f=>/^world|^settings|error/.test(f)).join(' ');
 while(await sim('__w.get().clk')<1)await wait(300);
 console.log('字',await sim('__w.text'));console.log('紫芽',await sim('__w.RULE.purple'),'菜',await sim('__w.get().plants.length'),'文件',ls());
 const pet=T.desk.pet,find=(m,...p)=>{let it;for(const l of p){it=m.items.find(i=>i.label===l);if(!it)throw Error('没有 '+l);m=it.submenu}return it},M=()=>pet.menu();
 console.log('菜单',M().items.map(i=>i.label||'—').join(' '));
 await pet.flush();const before=fs.readFileSync(U+'/world.json','utf8').length;
 dialog.showMessageBox=async()=>({response:0});find(M(),'清空存档…').click();await wait(500);console.log('取消后',before>100&&fs.existsSync(U+'/world.json'));
 dialog.showMessageBox=async o=>{console.log('问',o.message,o.detail);return{response:1}};const E0=await sim('JSON.stringify(__w.E)');find(M(),'清空存档…').click();await wait(1200);
 const o=JSON.parse(fs.readFileSync(U+'/world.json'));console.log('清空后',ls(),'季节',JSON.stringify(o.se),'勾选不变',E0===await sim('JSON.stringify(__w.E)'),'菜',o.plants.length);
 const st=JSON.parse(fs.readFileSync(U+'/settings.json'));console.log('设置',st.world.rule.purple,st.world.v5,st.world.text,st.world.size);
 await sim('(()=>{__w.Se.ready.add("winter");return 1})()');await wait(1300);const w=M().items.find(i=>/^季节/.test(i.label));console.log('季节菜单',w.submenu.items.map(i=>i.label||'—').join(' | '));w.submenu.items.find(i=>/肃霜/.test(i.label)).click();await wait(1300);console.log('点名',await sim('__w.Se.k+__w.Se.ph'),M().items.find(i=>/^季节/.test(i.label)).label);
 console.log('错误日志',fs.existsSync(U+'/error.log')?fs.readFileSync(U+'/error.log','utf8').slice(0,300):'无')};
