import { test } from 'node:test';
import assert from 'node:assert/strict';
import { decideMotion, gapOffset, advanceMotion } from '../src/game/walls.js';
import {
  GAP_SIZE, WALL_WIDTH, MOVE_AMPLITUDE, MOVE_PERIOD, GAP_TOP_MIN, GAP_TOP_MAX,
} from '../src/game/config.js';

const wall = (x, extra = {}) => ({
  x, width: WALL_WIDTH, gapTop: 200, gapBottom: 200 + GAP_SIZE, scored: false, ...extra,
});
const closeTo = (actual, expected, eps = 1e-9) => assert.ok(
  Math.abs(actual - expected) < eps, `${actual} is not close to ${expected}`,
);
/** rng that returns the given values in order and records how many calls were made. */
function sequence(values) {
  const calls = { n: 0 };
  const rng = () => { const v = values[calls.n % values.length]; calls.n += 1; return v; };
  return { rng, calls };
}

// ---------- decideMotion (BR-30, BR-31) ----------

test('a pair below the move chance becomes a moving pair with its drawn position as the base', () => {
  const [w] = decideMotion([wall(400, { gapTop: 250, gapBottom: 250 + GAP_SIZE })], () => 0.1);
  assert.equal(w.decided, true);
  assert.equal(w.moving, true);
  assert.equal(w.baseTop, 250);
  assert.equal(w.moveT, 0);
  assert.ok(w.dir === 1 || w.dir === -1);
});

test('a pair at or above the move chance stays fixed and is marked as decided', () => {
  for (const r of [0.4, 0.5, 0.9, 0.999999]) {
    const [w] = decideMotion([wall(400)], () => r);
    assert.equal(w.decided, true, `rng ${r}`);
    assert.equal(w.moving, false, `rng ${r}`);
    assert.equal(w.baseTop, undefined);
  }
});

test('the first direction follows the second rng value', () => {
  // first value 0.1 -> moving, second value picks the direction
  assert.equal(decideMotion([wall(400)], sequence([0.1, 0.25]).rng)[0].dir, 1);
  assert.equal(decideMotion([wall(400)], sequence([0.1, 0.75]).rng)[0].dir, -1);
});

test('rng is consumed in a fixed order: one value per pair plus one per moving pair, left to right', () => {
  const { rng, calls } = sequence([0.1, 0.25, 0.9, 0.2, 0.75]);
  const out = decideMotion([wall(300), wall(560), wall(820)], rng);
  assert.equal(calls.n, 5);
  assert.deepEqual(out.map((w) => w.moving), [true, false, true]);
  assert.deepEqual([out[0].dir, out[2].dir], [1, -1]);
});

test('a pair is decided only once', () => {
  const first = decideMotion([wall(400)], () => 0.9);
  const { rng, calls } = sequence([0.1, 0.1]);
  const again = decideMotion(first, rng);
  assert.equal(calls.n, 0);
  assert.equal(again[0].moving, false);
});

test('a moving pair keeps its decision on later calls', () => {
  const first = decideMotion([wall(400)], sequence([0.1, 0.25]).rng);
  const { rng, calls } = sequence([0.9]);
  const again = decideMotion(first, rng);
  assert.equal(calls.n, 0);
  assert.equal(again[0].moving, true);
  assert.equal(again[0].dir, first[0].dir);
});

test('a pair that was already passed is never decided', () => {
  const { rng, calls } = sequence([0.1, 0.1]);
  const [w] = decideMotion([wall(0, { scored: true })], rng);
  assert.equal(calls.n, 0);
  assert.equal(w.decided, undefined);
  assert.equal(w.moving, undefined);
});

test('the same rng always gives the same decisions', () => {
  const walls = [wall(300), wall(560), wall(820)];
  const a = decideMotion(walls, sequence([0.3, 0.6, 0.8, 0.1, 0.2]).rng);
  const b = decideMotion(walls, sequence([0.3, 0.6, 0.8, 0.1, 0.2]).rng);
  assert.deepEqual(a, b);
});

test('decideMotion and advanceMotion do not mutate their input', () => {
  const input = Object.freeze([Object.freeze(wall(400))]);
  assert.doesNotThrow(() => decideMotion(input, () => 0.1));
  const moving = Object.freeze([Object.freeze({
    ...wall(400), decided: true, moving: true, baseTop: 200, dir: 1, moveT: 0,
  })]);
  assert.doesNotThrow(() => advanceMotion(moving, 0.016));
  assert.equal(moving[0].moveT, 0);
});

// ---------- gapOffset (BR-32, BR-33) ----------

test('the offset is 0 at the start of the cycle and after a full cycle', () => {
  // closeTo, not strictEqual: dir -1 gives -0, which is the same position as 0
  closeTo(gapOffset(200, 1, 0), 0);
  closeTo(gapOffset(200, -1, 0), 0);
  closeTo(gapOffset(200, 1, MOVE_PERIOD), 0, 1e-9);
});

test('the offset peaks at 90 px, in the direction chosen, a quarter and three quarters into the cycle', () => {
  closeTo(gapOffset(200, 1, MOVE_PERIOD * 0.25), MOVE_AMPLITUDE);
  closeTo(gapOffset(200, 1, MOVE_PERIOD * 0.75), -MOVE_AMPLITUDE);
  closeTo(gapOffset(200, -1, MOVE_PERIOD * 0.25), -MOVE_AMPLITUDE);
  closeTo(gapOffset(200, -1, MOVE_PERIOD * 0.75), MOVE_AMPLITUDE);
});

test('the offset is 0 half way through the cycle', () => {
  closeTo(gapOffset(200, 1, MOVE_PERIOD / 2), 0, 1e-9);
});

test('near the top edge the upward swing shrinks to the room that is left', () => {
  // base 60: only 20 px of room above. dir 1 moves down first, then up.
  closeTo(gapOffset(60, 1, MOVE_PERIOD * 0.25), MOVE_AMPLITUDE);
  closeTo(gapOffset(60, 1, MOVE_PERIOD * 0.75), -(60 - GAP_TOP_MIN));
  // dir -1 moves up first: limited right away
  closeTo(gapOffset(60, -1, MOVE_PERIOD * 0.25), -(60 - GAP_TOP_MIN));
});

test('near the bottom edge the downward swing shrinks to the room that is left', () => {
  closeTo(gapOffset(380, 1, MOVE_PERIOD * 0.25), GAP_TOP_MAX - 380);
  closeTo(gapOffset(380, 1, MOVE_PERIOD * 0.75), -MOVE_AMPLITUDE);
});

test('a base exactly on a limit does not move toward that limit', () => {
  closeTo(gapOffset(GAP_TOP_MIN, -1, MOVE_PERIOD * 0.25), 0);
  closeTo(gapOffset(GAP_TOP_MAX, 1, MOVE_PERIOD * 0.25), 0);
});

// ---------- advanceMotion (BR-32 to BR-35) ----------

const movingWall = (baseTop, dir, moveT = 0, x = 400) => ({
  ...wall(x, { gapTop: baseTop, gapBottom: baseTop + GAP_SIZE }),
  decided: true, moving: true, baseTop, dir, moveT,
});

test('advanceMotion leaves fixed pairs and undecided pairs untouched', () => {
  const fixed = { ...wall(400), decided: true, moving: false };
  const undecided = wall(660);
  const out = advanceMotion([fixed, undecided], 0.5);
  assert.deepEqual(out[0], fixed);
  assert.deepEqual(out[1], undecided);
});

test('advanceMotion advances the clock and wraps it at the period', () => {
  let walls = [movingWall(200, 1)];
  walls = advanceMotion(walls, 1);
  closeTo(walls[0].moveT, 1);
  walls = advanceMotion(walls, 1.5);
  closeTo(walls[0].moveT, 2.5);
  walls = advanceMotion(walls, 1);
  closeTo(walls[0].moveT, 0.5);
});

test('a moving pair starts without a jump: the gap is at the drawn position when dt is 0', () => {
  const out = advanceMotion([movingWall(250, 1)], 0);
  assert.equal(out[0].gapTop, 250);
  assert.equal(out[0].gapBottom, 250 + GAP_SIZE);
});

test('the gap moves down first for dir 1 and up first for dir -1', () => {
  assert.ok(advanceMotion([movingWall(200, 1)], 0.3)[0].gapTop > 200);
  assert.ok(advanceMotion([movingWall(200, -1)], 0.3)[0].gapTop < 200);
});

test('the gap size stays exactly 160 at every sample, for every base and both directions', () => {
  for (let base = GAP_TOP_MIN; base <= GAP_TOP_MAX; base += 7) {
    for (const dir of [1, -1]) {
      let walls = [movingWall(base, dir)];
      for (let i = 0; i < 400; i += 1) {
        walls = advanceMotion(walls, 0.0173);
        assert.equal(walls[0].gapBottom - walls[0].gapTop, GAP_SIZE);
      }
    }
  }
});

test('gapTop never leaves [40, 400], for every base and both directions', () => {
  for (let base = GAP_TOP_MIN; base <= GAP_TOP_MAX; base += 3) {
    for (const dir of [1, -1]) {
      let walls = [movingWall(base, dir)];
      for (let i = 0; i < 300; i += 1) {
        walls = advanceMotion(walls, 0.0239);
        assert.ok(walls[0].gapTop >= GAP_TOP_MIN && walls[0].gapTop <= GAP_TOP_MAX,
          `base ${base} dir ${dir} step ${i}: ${walls[0].gapTop}`);
      }
    }
  }
});

test('the gap never moves more than 10 px between frames, even with the largest dt', () => {
  for (let base = GAP_TOP_MIN; base <= GAP_TOP_MAX; base += 5) {
    for (const dir of [1, -1]) {
      let walls = [movingWall(base, dir)];
      let previous = walls[0].gapTop;
      for (let i = 0; i < 200; i += 1) {
        walls = advanceMotion(walls, 0.05);
        assert.ok(Math.abs(walls[0].gapTop - previous) <= 10,
          `base ${base} dir ${dir}: ${Math.abs(walls[0].gapTop - previous)}`);
        previous = walls[0].gapTop;
      }
    }
  }
});

test('the gap is back at the drawn position after a full cycle', () => {
  let walls = [movingWall(250, 1)];
  for (let i = 0; i < 6; i += 1) walls = advanceMotion(walls, 0.5); // 3 s
  closeTo(walls[0].gapTop, 250, 0.1);
});

test('the gap position is a multiple of 1/16 px', () => {
  let walls = [movingWall(222, 1)];
  for (let i = 0; i < 100; i += 1) {
    walls = advanceMotion(walls, 0.0311);
    assert.equal(walls[0].gapTop * 16, Math.round(walls[0].gapTop * 16));
  }
});
