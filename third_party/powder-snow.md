# powder-snow（MIT，koren850）
https://github.com/koren850/powder-snow ，没有打进本包，用时 git clone --depth 1。
- 只用 packages/powder-snow/src/world.ts 这一层：不碰浏览器。esbuild 打成 iife 约 110 KB
- 试跑：World(resolveSettings('claude-style',{amount:0,growth:0}),seed)；resize(宽,高,true) 后 scene.surfaces[0].field.depth 就是底边的雪厚，一格 3 个单位
- 我们 50 单位 = 1 厘米。雪厚 12.5（2.5 毫米）滚 18 厘米 → 球直径 1.14 厘米；addSnowman(x,0,2 或 3,1)
- pickup 设 0；画法不用它的
- 发布时附上它的 LICENSE
