// 头一次打开：把 4.2 的设置和世界抄过来（先在 ~/.config/DeskPet 放一份旧的）
module.exports=async T=>{await T.wait(1500);console.log('抄过来了吗',T.desk.cfg.world.size,T.desk.cfg.world.rule.hive,await T.sim('JSON.stringify([__w.get().plants.length,__w.Se.k])'))};
