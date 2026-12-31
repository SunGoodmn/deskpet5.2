const P = [0, 100, 5, '%'];
const GR = [['乌鸦闲着时，走一段停下来做什么', [['wP', '啄地板'], ['wT', '咬住拽'], ['wB', '回头看'], ['wO', '歪头'], ['wS', '只站着']]],
  ['菜和蜗牛', [['come', '菜长成，引来新蜗牛', ...P], ['smell', '菜长成，蜗牛闻到', ...P], ['half', '只啃一半就走', ...P], ['re', '啃光后残根能活', ...P]]],
  ['天气（到点了来不来）', [['pool', '水坑，每 3 分钟', ...P], ['sun', '阳光，每 5 分钟', ...P]]],
  ['蚯蚓', [['dig', '自己钻出来，每 3 分钟', ...P], ['small', '钻出来的是小蚯蚓', ...P], ['hunt', '乌鸦看见了就去抓', ...P], ['grab', '乌鸦抓得到', ...P]]],
  ['蜜蜂', [['hive', '开花时来筑巢', ...P], ['corner', '筑在屏幕角上', ...P], ['sturn', '蜗牛看见蜂巢就掉头', ...P], ['hang', '乌鸦落到空巢上', ...P], ['fwd', '碰碎干巢后往前飞', ...P], ['wax', '乌鸦来啄掉下的碎块', ...P], ['lick', '蜗牛路过舔地上的蜜', ...P]]],
  ['乌鸦来和走', [['cb', '开花时飞来', ...P], ['cs', '结籽时飞来', ...P], ['visit', '被水坑或阳光引来', ...P], ['purple', '走时变成紫芽', ...P]]],
  ['乌鸦对菜和种子', [['snap', '弄断花', ...P], ['shake', '把种子摇下来', ...P], ['eats', '去吃种子', ...P], ['all', '吃的时候吃个精光', ...P]]],
  ['乌鸦的日常', [['worm', '拽地面，拽出蚯蚓', ...P], ['hide', '吃种子前先藏一颗', ...P], ['preen', '闲下来就理毛', ...P], ['fall', '掉羽毛，每 3 分钟', ...P]]],
  ['乌鸦对蜗牛', [['ignore', '看见了装没看见', ...P]]],
  ['乌鸦走到边上和松手后', [['pj', '跨屏幕跳', ...P], ['pc', '爬侧边', ...P], ['pt', '中途掉头', ...P], ['pb', '松手后并脚跳', ...P], ['pm', '认真观察', ...P]]],
  ['季节（平常 2–4 小时抽一次）', [['winter', '肃霜 · 冬', ...P]]],
  ['其他', [['wk', '乌鸦每段走多久', 0.5, 20, 0.5, '秒'], ['ch', '乌鸦最高爬到', 10, 100, 5, '%']]]];
const q = i => document.getElementById(i), five = GR[0][1].map(d => d[0]);
q('m').innerHTML = GR.map(([t, l]) => `<h2>${t}</h2>` + l.map(([k, n, a = 0, b = 100, s = 1]) => `<div><label for="${k}">${n}</label><input type="range" id="${k}" min="${a}" max="${b}" step="${s}"><output id="o${k}"></output></div>`).join('')).join('');
const show = () => { const sum = five.reduce((a, k) => a + +q(k).value, 0); for (const [, l] of GR) for (const [k, , , , , u] of l) q('o' + k).textContent = five.includes(k) ? (sum ? Math.round(q(k).value / sum * 100) : 0) + '%' : q(k).value + u; };
const fill = v => { for (const [, l] of GR) for (const [k] of l) q(k).value = v[k]; show(); };
cfg.get().then(fill);
document.addEventListener('input', e => { show(); cfg.set(e.target.id, +e.target.value); });
q('r').addEventListener('click', () => cfg.reset().then(fill));
