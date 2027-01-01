module.exports=async T=>{const{sim,wait}=T;for(let i=0;i<3;i++){console.log(await sim('JSON.stringify([__w.get().plants.length,__w.text,__w.get().clk])'));await wait(1200)}}
