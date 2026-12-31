/**
 * 雪球在雪上滚（自己写的，替掉原来逐格碰撞的做法）。
 * 原来：雪面是一格一格的，球同时碰左、中、右三个点，谁托着它一直在换，就会抖；上坡时前面的雪一格格塌掉，球一路挖坑，最后卡住。
 * 现在：像车轮压软地那样，看球底下一整片（约球宽的七成五）雪的平均高低和坡度。高低决定球心在哪，坡度决定加速还是减速。
 * 球压过的地方照样往下陷、照样留印子，但坡度按“压之前”的雪面算，不会被自己压出来的坑绊住。
 */
import { ownHeight } from '../geometry';
import { CELL, GRAVITY, type Ball, type Settings, type Surface } from '../model';
import { addSnow, cutAbove } from '../snow/add-and-take';
import { columnTop, columnX, firstColumn, lastColumn, markChanged } from '../snow/field';
import { dragOf, type SettledBall } from './ball';
import { soleOf } from './shape';

const BED = 0.75; // 半宽，按半径算：多宽的一片雪托着球
const FAR = 1.25; // 记住“压之前的样子”记到多远
const NEAR = 2.5; // 离雪面多近才算在滚
const SOFTEST = 420; // 落得比这快就算摔，走原来的碰撞；慢的软软陷一下，照样能滚
const DENT = 5; // 轻轻落下时多陷进去多少
const ROLL = 0.26; // 滚动阻力，乘上设置里的 rollingDrag
const STILL = 0.4; // 停着时的阻力倍数，再大也按这个算
const FULL = 90; // 快过这个，阻力才全算上
const STEEPEST = 1; // 再陡也按 45 度算
const FOLLOW = 24; // 每秒：球心跟上雪面的快慢
const DROP = 5; // 雪面突然低这么多，球就飞出去

interface Trail { surface: number; dent: number; was: Map<number, number>; seen: Map<number, number> }
const trails = new WeakMap<Ball, Trail>();

export function forgetGlide(ball: Ball): void {
  ball.glides = false;
  trails.delete(ball);
}

/** 记下球附近每一格被它压之前有多高。外面来的变化（下雪、挖雪）照实加进去。 */
function recall(ball: Ball, surface: Surface): Trail {
  const field = surface.field!;
  let trail = trails.get(ball);
  if (!trail) trails.set(ball, (trail = { surface: surface.id, dent: 0, was: new Map(), seen: new Map() }));
  const first = firstColumn(surface, ball.x - FAR * ball.radius);
  const last = lastColumn(surface, ball.x + FAR * ball.radius);
  for (const column of [...trail.was.keys()]) if (column < first || column > last) (trail.was.delete(column), trail.seen.delete(column));
  for (let column = first; column <= last; column++) {
    const now = Math.min(ownHeight(field, column), field.ceiling[column]! < Infinity ? Math.max(field.ceiling[column]!, trail.seen.get(column) ?? 0) : Infinity);
    const seen = trail.seen.get(column);
    trail.was.set(column, seen === undefined ? now : Math.max(0, trail.was.get(column)! + now - seen));
    trail.seen.set(column, now);
  }
  return trail;
}

/** 球底下那片雪的平均高度和坡度（往右升为正）。 */
function bedAt(ball: Ball, surface: Surface, trail: Trail): { height: number; slope: number } {
  const field = surface.field!;
  const half = Math.max(BED * ball.radius, 3 * CELL);
  let weights = 0, height = 0, xx = 0, xh = 0, x1 = 0;
  const first = Math.floor((ball.x - half - surface.x - field.start) / CELL);
  const last = Math.ceil((ball.x + half - surface.x - field.start) / CELL);
  const ends = [0, field.columns - 1] as const;
  for (let column = first; column <= last; column++) {
    const across = columnX(surface, column) - ball.x;
    if (Math.abs(across) >= half) continue;
    const at = Math.min(ends[1], Math.max(ends[0], column));
    const h = trail.was.get(at) ?? ownHeight(field, at);
    const w = 0.5 + 0.5 * Math.cos((Math.PI * across) / half); // 两边渐渐轻，进出一格时没有台阶
    weights += w; height += w * h; x1 += w * across; xx += w * across * across; xh += w * across * h;
  }
  const middle = height / weights, mean = x1 / weights;
  const slope = (xh / weights - mean * middle) / Math.max(1e-6, xx / weights - mean * mean);
  return { height: middle - mean * slope, slope: Math.min(STEEPEST, Math.max(-STEEPEST, slope)) };
}

const sinkIn = (ball: Ball, surface: Surface, height: number) =>
  Math.min(0.45 * height, 2 * surface.field!.yields * (0.7 + 0.06 * ball.radius));

/** 底下垫着别的球，就不是在雪上。 */
const onAnother = (ball: Ball, balls: readonly Ball[]) =>
  balls.some((other) => other !== ball && other.y > ball.y + 0.3 * ball.radius && Math.hypot(other.x - ball.x, other.y - ball.y) < other.radius + ball.radius + 3);

/** 每步开头：哪些球现在是在雪上滚。拎着的、冻在一起的、摔下来的都不算。 */
export function chooseGliders(balls: readonly SettledBall[], joined: (ball: Ball) => boolean, ground: Surface | undefined, settings: Settings): void {
  const softest = Math.min(SOFTEST, 385 * settings.toughness);
  for (const ball of balls) {
    if (ball.asleep) continue;
    if (!ground?.field || !ground.active || ball.held || joined(ball) || ball.level > 1 || ball.vy > softest || ball.vy < -90) {
      if (ball.glides || trails.has(ball)) forgetGlide(ball);
      continue;
    }
    const trail = recall(ball, ground);
    const { height } = bedAt(ball, ground, trail);
    const rest = ground.y - height + sinkIn(ball, ground, height) - soleOf(ball);
    const air = rest - ball.y;
    if (ball.glides) {
      if (air > DROP) forgetGlide(ball);
    } else if (air < NEAR + Math.max(0, ball.vy) / 60 && !onAnother(ball, balls)) {
      ball.glides = true;
      trail.dent = Math.min(DENT, 0.3 * height) * Math.min(1, Math.max(0, ball.vy - 40) / SOFTEST);
    }
    else trails.delete(ball);
  }
}

/** 一步里的力：下坡加速、上坡减速、滚动阻力。推不动就停住，不来回蹭。 */
export function pullGliders(balls: readonly SettledBall[], ground: Surface | undefined, settings: Settings, h: number): void {
  for (const ball of balls) {
    if (!ball.glides || ball.asleep || !ground) continue;
    const { slope } = bedAt(ball, ground, trails.get(ball) ?? recall(ball, ground));
    const gravity = GRAVITY * settings.gravity;
    const pull = -((5 / 7) * gravity * slope) / (1 + slope * slope);
    // 停住时只按小球的阻力算，不然大球放在斜坡上就动不了；滚起来以后，越大的越费劲
    const drag = dragOf(ball, settings), least = Math.min(drag, STILL);
    const hold = ROLL * (least + (drag - least) * Math.min(1, Math.abs(ball.vx) / FULL)) * gravity;
    ball.vx += pull * h;
    const brake = hold * h;
    ball.vx = Math.abs(ball.vx) <= brake ? 0 : ball.vx - Math.sign(ball.vx) * brake;
    ball.vy = 0;
    ball.spin = ball.vx / ball.radius;
  }
}

/** 一步结束：球心平滑地跟上雪面，把身下的雪压实。 */
export function settleGliders(balls: readonly SettledBall[], ground: Surface | undefined, dt: number): void {
  for (const ball of balls) {
    if (!ball.glides || ball.asleep || !ground) continue;
    if (ball.vy < -90) { forgetGlide(ball); continue; }
    const trail = recall(ball, ground);
    const { height } = bedAt(ball, ground, trail);
    const rest = ground.y - height + sinkIn(ball, ground, height) + trail.dent - soleOf(ball);
    trail.dent *= Math.exp(-dt * 3);
    ball.y += (rest - ball.y) * (1 - Math.exp(-dt * FOLLOW));
    ball.y = Math.min(ball.y, ground.y - soleOf(ball));
    ball.vy = 0;
    if (Math.abs(ball.vx) > 0.5) press(ball, ground);
    const field = ground.field!;
    for (const column of trail.was.keys()) trail.seen.set(column, Math.min(ownHeight(field, column), field.ceiling[column]! < Infinity ? Math.max(field.ceiling[column]!, 0) : Infinity));
  }
}

/** 球占着的地方：雪先压实，压不下去的挤到身后去。 */
function press(ball: Ball, surface: Surface): void {
  const field = surface.field!;
  let out = 0, changed = false;
  const reach = 0.96 * ball.radius;
  for (let column = firstColumn(surface, ball.x - reach); column <= lastColumn(surface, ball.x + reach); column++) {
    const across = columnX(surface, column) - ball.x;
    if (Math.abs(across) >= reach) continue;
    const under = surface.y + field.base[column]! - (ball.y + Math.min(Math.sqrt(ball.radius ** 2 - across ** 2), soleOf(ball)));
    let over = ownHeight(field, column) - Math.max(0, under);
    if (over <= 0.02) continue;
    // 正在它身上的积雪不算
    if (field.ceiling[column]! < Infinity && ownHeight(field, column) - field.ceiling[column]! > 0.2) continue;
    const light = field.depth[column]! - field.packed[column]!;
    const pack = Math.min(light, over / field.give);
    field.packed[column]! += pack;
    field.firm[column] = Math.min(field.depth[column]!, Math.max(field.firm[column]!, field.packed[column]!));
    over -= pack * field.give;
    changed = true;
    if (over > 0.05) out += cutAbove(surface, column, columnTop(surface, column) + over);
  }
  if (changed) markChanged(field);
  if (out > 0) {
    const ahead = ball.x - Math.sign(ball.vx || 1) * (ball.radius + 5); // 从两旁挤出来，落在身后
    const inside = ahead > surface.x + 2 && ahead < surface.x + surface.width - 2;
    const left = addSnow(surface, inside ? ahead : 2 * ball.x - ahead, out, 6, true);
    if (left > 0) addSnow(surface, ball.x, left, ball.radius, true);
  }
}
