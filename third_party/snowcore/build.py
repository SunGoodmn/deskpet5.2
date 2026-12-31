# 从 powder-snow（MIT）打出 src/parts/made/snowcore.js。用法：python3 build.py 仓库目录 esbuild
# 改了几处，都围着一件事：雪球里可以裹着一只蜗牛壳（ball.core = 壳占的面积）
import sys,os,shutil,subprocess,tempfile
here=os.path.dirname(os.path.abspath(__file__));repo,esb=sys.argv[1:3];t=tempfile.mkdtemp();src=t+'/src'
shutil.copytree(repo+'/packages/powder-snow/src',src)
def sub(f,*prs):
    p=src+'/'+f;s=open(p).read()
    for a,b in prs:
        assert s.count(a)==1,(f,a,s.count(a));s=s.replace(a,b)
    open(p,'w').write(s)
# 球里的壳：记在球上
sub('model.ts',("  seed: number; // outline irregularity","  core?: number; // 壳占的面积，0 或没有 = 普通雪球\n  tag?: unknown;\n  seed: number; // outline irregularity"),
 ("{ type: 'break'; x: number; y: number; radius: number; reason: BreakReason }","{ type: 'break'; x: number; y: number; radius: number; reason: BreakReason; ball: Ball }"))
# 碎的时候只有雪散开，壳不算雪
sub('physics/burst.ts',("  let left = ball.area;","  let left = Math.max(0, ball.area - (ball.core ?? 0));\n  if (left <= 0) return;"),
 ("  const area = ball.area * share;","  const area = (ball.area - (ball.core ?? 0)) * share;"))
sub('physics/balls.ts',("radius: ball.radius, reason });","radius: ball.radius, reason, ball });"))
# 光壳、只沾了薄薄一层的壳撞不碎
sub('physics/breaking.ts',("  return BREAK_SPEED *","  if (ball.core && ball.area < ball.core * 1.35) return Infinity;\n  return BREAK_SPEED *"))
# 光壳不跟雪球冻在一起
sub('physics/joints.ts',("      if (!b || gap > TOUCHING || a.held || b.held) continue;","      if (!b || gap > TOUCHING || a.held || b.held) continue;\n      if ((a.core && a.area < a.core * 1.35) || (b.core && b.area < b.core * 1.35)) continue;"))
# 拎着壳不动，雪不会自己往上爬
sub('interaction/snow-grab.ts',("  // Holding still must never","  if (ball.core) return;\n  // Holding still must never"))
# 滚动换成自己的算法（glide.ts）
shutil.copy(here+'/glide.ts',src+'/physics/glide.ts')
sub('model.ts',("  tag?: unknown;","  glides?: boolean; // 正在雪上滚（glide.ts）"))
sub('physics/balls.ts',
 ("import { Joints } from './joints';","import { Joints } from './joints';\nimport { chooseGliders, pullGliders, settleGliders, forgetGlide } from './glide';"),
 ("    // When nothing moves one substep will do","    chooseGliders(this.list, (ball) => this.isJoined(ball), this.ground(), settings);\n    // When nothing moves one substep will do"),
 ("    this.rememberPusher();\n    rollUp","    settleGliders(this.list, this.ground(), dt);\n    this.rememberPusher();\n    rollUp"),
 ("  private isStill(): boolean {","  private ground(): Surface | undefined {\n    return this.around.scene.surfaces.find((surface) => surface.kind === 'ground');\n  }\n\n  private isStill(): boolean {"),
 ("      if (!ball.asleep && !ball.held) applyGravityAndAir","      if (!ball.asleep && !ball.held && !ball.glides) applyGravityAndAir"),
 ("    if (this.grip && this.load) carryStack","    pullGliders(this.list, this.ground(), settings, h);\n    if (this.grip && this.load) carryStack"),
 ("    this.grip = { ball, goalX","    forgetGlide(ball);\n    this.grip = { ball, goalX"))
sub('physics/crush.ts',("ball.asleep || ball.held)","ball.asleep || ball.held || ball.glides)"))
sub('physics/footprint.ts',("    if (ball.asleep) continue;\n    for (const surface of scene.surfaces)","    if (ball.asleep || ball.glides) continue;\n    for (const surface of scene.surfaces)"))
sub('physics/touching.ts',("      contact.spare = !contact.b && contact.normalY","      if (!contact.b && contact.a.glides && contact.surfaceId >= 0) { contact.spare = true; contact.closing = -1; continue; }\n      contact.spare = !contact.b && contact.normalY"))
sub('physics/rest.ts',("ball.support = footingOf(ball) ?? ball.support;","ball.support = ball.glides ? 0 : footingOf(ball) ?? ball.support;"))
# 按大小变：滚动阻力、裹雪（settings 里多带的几项由 snow.js 给）
sub('physics/ball.ts',("const EASING = 2.5;","const EASING = 7;"),
 ("/** The share of the snow it meets","""/** 越大裹走的雪越多：和球碰到的雪面宽度（约半径的平方根）成正比。settings.pickup 是直径 0.7 厘米（35）的球。 */
export function pickOf(ball: Ball, settings: Settings): number {
  const by = (settings as Settings & { pickBy?: number }).pickBy ?? 0;
  return clamp(settings.pickup * (ball.radius / 17.5) ** by, 0, 1);
}

/** 滚动阻力的倍数：直径 0.5 厘米以下是 dragS，1 厘米是 dragB，中间和往上照同一条幂曲线走。 */
export function dragOf(ball: Ball, settings: Settings): number {
  const { dragS, dragB } = settings as Settings & { dragS?: number; dragB?: number };
  if (dragS === undefined || dragB === undefined) return settings.rollingDrag;
  const wide = ball.radius / 12.5; // 1 = 直径 0.5 厘米
  return wide <= 1 ? dragS : Math.min(dragS * wide ** Math.log2(Math.max(0.05, dragB) / Math.max(0.05, dragS)), 2 * Math.max(dragS, dragB));
}

/** The share of the snow it meets"""))
sub('physics/track.ts',("* settings.pickup, settings","* pickOf(ball, settings), settings"),("import { growInPlace, growthOf,","import { growInPlace, growthOf, pickOf,"))
sub('physics/footprint.ts',("settings.pickup / KEEPS_ALL) : SHOVED * settings.pickup","pickOf(ball, settings) / KEEPS_ALL) : SHOVED * pickOf(ball, settings)"),("import { growInPlace, growthOf }","import { growInPlace, growthOf, pickOf }"))
sub('physics/ride.ts',("SHOVED * settings.pickup *","SHOVED * pickOf(ball, settings) *"),("import { appetiteOf }","import { appetiteOf, pickOf }"))
# 大球在手里更沉，跟得更慢
sub('physics/hand-forces.ts',("const HEAVIEST = 20;","const HEAVIEST = 32;"))
# 推散的球：碎成好几块，上半截往前扑，下半截留在原地
sub('physics/burst.ts',("const force = hit ? hit.speed / hit.strength : 1;","const force = hit ? hit.speed / hit.strength : 2.6;"),
 ("  const vx = ball.vx * KEPT_ALONG + fromX * out;\n  const vy = ball.vy * KEPT_ALONG + fromY * out;","  const high = -fromY / ball.radius;\n  const vx = ball.vx * (0.28 + 0.3 * high) + fromX * out;\n  const vy = ball.vy * KEPT_ALONG + fromY * out - 0.14 * Math.abs(ball.vx) * (1 + high);"))
open(t+'/entry.ts','w').write(open(here+'/entry.ts').read().replace('__SRC__','./src'))
out=here+'/../../src/parts/made/snowcore.js'
subprocess.check_call([esb,t+'/entry.ts','--bundle','--format=iife','--global-name=SnowCore','--target=es2022','--legal-comments=none','--charset=utf8','--minify-syntax','--minify-whitespace','--outfile='+out])
s=open(out).read();lic=open(here+'/LICENSE').read().strip()
open(out,'w').write('/* powder-snow，雪和雪球的计算，有改动（见 ref/snowcore/build.py）\n'+lic+'\n*/\n'+s)
print(os.path.getsize(out)//1024,'KB');shutil.rmtree(t)
