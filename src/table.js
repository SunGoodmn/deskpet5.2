// 控制界面和右键菜单共用的一张表：谁、能做什么、叫什么。[动作, 名字, 1=收进“更多”]
const SE = { spring: ['二月载阳', '春'], summer: ['五月鸣蜩', '夏'], autumn: ['七月流火', '秋'], winter: ['九月肃霜', '冬'], '': ['平常日子', ''] };
const ACT = {
  crow: ['乌鸦', [['crow', '叫它来'], ['bath', '洗澡'], ['bask', '晒太阳'], ['preen', '理毛'], ['feather', '掉根羽毛'], ['sleep', '睡觉'], ['stretch', '伸懒腰'], ['poop', '拉屎'], ['seeds', '吃种子'], ['hide', '藏种子'], ['worm', '拽蚯蚓'], ['meet', '惹蜗牛'], ['g_chop', '抓蚂蚱'], ['flower', '弄花'], ['shake', '摇种子'], ['leave', '走出屏幕'], ['purple', '紫芽退场'], ['peck', '啄地板', 1], ['back', '回头看', 1], ['tilt', '歪头', 1], ['climb', '爬侧边', 1], ['jump', '跨屏幕跳', 1]]],
  veg: ['菜', [['sow:cabbage', '种白菜'], ['sow:lettuce', '种生菜'], ['sow:', '随便种一棵'], ['grow', '马上长成'], ['bloom', '马上开花'], ['seed', '马上结籽']]],
  snail: ['蜗牛', [['snail', '叫它来'], ['eat', '去啃菜']]],
  worm: ['蚯蚓', [['wpeek', '探个头'], ['wcrawl', '出来爬一段'], ['wleaf', '拖菜叶'], ['wfall', '从顶上掉下来'], ['whunt', '让乌鸦去抓']]],
  bee: ['蜜蜂', [['bhive', '来筑个巢'], ['bfor', '去采蜜'], ['bdrink', '去水坑喝水'], ['bleave', '搬家'], ['bpat', '绕巢飞飞', 1], ['bgrow', '蜂巢长大一点', 1], ['bhang', '叫乌鸦去空巢上', 1]]],
  frog: ['青蛙', [['fcome', '叫它来'], ['fcall', '叫两声'], ['fwall', '爬墙'], ['fveg', '爬到菜上'], ['fshell', '跳到蜗牛壳上'], ['fpool', '跳进水坑'], ['g_fhop', '抓蚂蚱'], ['fgo', '让它走'], ['fbee', '去偷蜂', 1], ['fworm', '去试大蚯蚓', 1], ['fcrow', '让乌鸦去抓', 1]]],
  rain: ['天气', [['rain', '来场雨'], ['rainx', '让雨停'], ['sun', '来片阳光'], ['pool', '来个水坑']]] };
const HOP = ['hop', '蚂蚱', [['g_hop', '来几只'], ['g_hopeat', '去啃菜'], ['g_hopgo', '都走开']]];
const SEACT = {
  autumn: [['hay', '草垛', [['g_hay', '扔一捆'], ['g_all', '一次来齐'], ['g_many', '连扔 10 捆'], ['g_sheaf', '稻草把', 1], ['g_round', '圆草捆', 1], ['g_square', '方草捆', 1], ['g_burst', '扔一捆，摔散', 1], ['g_half', '扔一捆，散一半', 1], ['g_roll', '扔一捆，不散', 1]]],
    ['butt', '烟头', [['g_butt', '随手扔一个'], ['g_bhay', '扔到草垛上'], ['g_bcrow', '朝乌鸦扔'], ['g_bhop', '朝蚂蚱扔'], ['g_bsnail', '朝蜗牛扔']]],
    ['fire', '火', [['g_fire', '点火'], ['g_douse', '让火灭']]],
    ['leaf', '风和枫叶', [['g_gust', '起一阵风'], ['g_leaf', '吹来几片枫叶'], ['g_left', '往左吹', 1], ['g_right', '往右吹', 1]]], HOP],
  summer: [['grass', '草和野菜', [['g_grow', '草马上长满'], ['g_deal', '野菜重抽一次'], ['g_puff', '吹散绒球'], ['g_burn', '点火（草立刻枯黄，进秋天）']]], ['leaf', '风', [['g_gust', '起一阵风']]], ['rain', '太阳雨', [['g_srain', '一边晴一边下']]], HOP],
  spring: [['grass', '野菜', [['g_grow', '马上长好'], ['g_deal', '重抽一次']]], ['rain', '彩虹', [['g_srain', '太阳雨，停了出彩虹']]]],
  winter: [['snow', '雪和冰', [['w_snow', '下场雪'], ['w_stop', '让雪停'], ['w_spring', '冒温泉'], ['w_deep', '直接到深冬']]], ['man', '雪人', [['w_man', '来一个'], ['w_sweep', '把雪推到角落']]],
    ['crow', '乌鸦在冬天', [['w_come', '叫它来'], ['w_dig', '刨雪找种子'], ['w_snow1', '雪里洗澡'], ['w_sleep', '睡觉，背上积雪'], ['w_wall', '去墙上睡'], ['w_wman', '站到雪人头上'], ['w_shell', '啄蜗牛壳'], ['w_warm', '去温泉'], ['w_ice', '去冰上'], ['w_poop', '拉屎'], ['w_go', '让它走']]]] };
// 做不了的时候，说一句为什么
const NOCROW = '乌鸦不在，或者正忙', WHY = { crow: '乌鸦已经来了', leave: '乌鸦不在，或者走不开', purple: '现在变不了', seeds: '现在没有种子', hide: '现在没有种子能藏', meet: '没有蜗牛，或者乌鸦不在', flower: '没有开着的花', shake: '没有枯花', g_chop: '没有蚂蚱，或者乌鸦不在', feather: NOCROW, sow: '菜已经种满了', grow: '没有在长的菜', bloom: '没有能开花的菜', seed: '没有开着的花', snail: '已经有蜗牛了', eat: '没有蜗牛，或者菜没长成', whunt: NOCROW, bhive: '已经有蜂巢了', bfor: '没有蜜蜂，或者没花', bdrink: '没有蜜蜂，或者没水坑', bhang: '没有空蜂巢', fcome: '已经有青蛙了', rain: '已经在下，或者紫芽开着', rainx: '没在下雨', sun: '已经有阳光了', pool: '已经有水坑，或者在下雨', g_bhay: '还没有草垛', g_bcrow: '乌鸦不在', g_bhop: '没有蚂蚱', g_bsnail: '底边没有蜗牛', g_fire: '没有能烧的', g_douse: '没着火', g_hopeat: '没有蚂蚱', g_hopgo: '没有蚂蚱', g_hop: '蚂蚱被关掉了', g_srain: '正下着，或者已经有阳光', w_snow: '还没到，或者正下着', w_stop: '没在下雪', w_deep: '已经是深冬了', w_man: '已经有雪人，或者没雪', w_sweep: '没有雪人', w_come: '乌鸦已经来了' };
const can = (k, info) => k.startsWith('sow:') ? !!info.room && !!info.E.veg && !(info.se && info.se.w) : !!info.can[k];
const why = (k, info, rest) => rest ? '都在休息' : info.se && info.se.w && !k.startsWith('w_') ? '冬天做不了' : WHY[k.split(':')[0]] || (/^(b|peck|preen|sleep|stretch|poop|worm|tilt|climb|jump|w_)/.test(k) ? (k[0] === 'b' && !['bath', 'bask', 'back'].includes(k) ? '没有蜂巢' : NOCROW) : k[0] === 'f' || k === 'g_fhop' ? '没有青蛙，或者它正忙' : k[0] === 'w' ? '蚯蚓正在外面' : '现在做不了');
if (typeof module !== 'undefined') module.exports = { SE, ACT, SEACT, can, why };
