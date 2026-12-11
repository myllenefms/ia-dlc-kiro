import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createInitialState, startGame, update } from '../src/game/game.js';
import {
  GAP_SIZE, WALL_WIDTH, GHOST_START_Y, FIRST_WALL_X, RESTART_LOCK, MOVE_TRIGGER_SCORE,
} from '../src/game/config.js';

// rng 0.5 gives gapTop = 40 + floor(0.5 * 361) = 220 and gapBottom = 380 for new pairs.
const rng = () => 0.5;
const NO_FLAP = { flap: false };
const FLAP = { flap: true };

const wallAt = (x, gapTop = 220, extra = {}) => ({
  x, width: WALL_WIDTH, gapTop, gapBottom: gapTop + GAP_SIZE, scored: false, ...extra,
});
const movingWall = (x, baseTop, dir, moveT, extra = {}) => wallAt(x, baseTop, {
  decided: true, moving: true, baseTop, dir, moveT, ...extra,
});
const playing = (over = {}) => ({ ...startGame(createInitialState(0), rng), ...over });
/** rng that returns the given values in order (and repeats them) and counts the calls. */
function sequence(values) {
  const calls = { n: 0 };
  const fn = () => { const v = values[calls.n % values.length]; calls.n += 1; return v; };
  return { rng: fn, calls };
}

function deepFreeze(value) {
  if (value && typeof value === 'object') {
    Object.values(value).forEach(deepFreeze);
    Object.freeze(value);
  }
  return value;
}

// ---------- BR-30: trigger ----------

test('below 15 points nothing is decided and the rng is not used when no pair is spawned', () => {
  const { rng: counting, calls } = sequence([0.1]);
  const state = playing({ score: MOVE_TRIGGER_SCORE - 1, walls: [wallAt(700)] });
  const { state: next } = update(state, 0.016, NO_FLAP, counting);
  assert.equal(calls.n, 0);
  assert.equal(next.walls[0].decided, undefined);
  assert.equal(next.walls[0].moving, undefined);
});

test('at 15 points the pairs already on screen are decided in the same frame', () => {
  const { rng: counting, calls } = sequence([0.1, 0.25]); // always moving, always dir 1
  const state = playing({ score: 15, walls: [wallAt(400), wallAt(660)] });
  const { state: next } = update(state, 0.016, NO_FLAP, counting);
  assert.equal(calls.n, 4); // one value per pair plus one per moving pair
  for (const w of next.walls) {
    assert.equal(w.decided, true);
    assert.equal(w.moving, true);
    assert.equal(w.baseTop, 220);
    assert.equal(w.dir, 1);
  }
});

test('the frame that scores the 15th point does not decide yet; the next frame does', () => {
  // A pair about to be passed, and one ahead. Score is 14 at the start of the frame.
  const state = playing({ score: 14, walls: [wallAt(128.2), wallAt(400)] });
  const first = update(state, 0.05, NO_FLAP, sequence([0.1, 0.25]).rng).state;
  assert.equal(first.score, 15);
  assert.equal(first.walls[1].decided, undefined);
  const second = update(first, 0.016, NO_FLAP, sequence([0.1, 0.25]).rng).state;
  assert.equal(second.walls[1].decided, true);
  assert.equal(second.walls[1].moving, true);
});

test('a pair that was already passed is never decided', () => {
  const state = playing({ score: 15, walls: [wallAt(0, 220, { scored: true }), wallAt(400)] });
  const { state: next } = update(state, 0.016, NO_FLAP, sequence([0.1, 0.25]).rng);
  assert.equal(next.walls[0].decided, undefined);
  assert.equal(next.walls[1].decided, true);
});

test('pairs spawned after 15 points are decided in the frame they are born', () => {
  // Order of rng use in one frame: the new pair gap (0.5), then decisions left to right.
  const { rng: seq } = sequence([0.5, 0.1, 0.25, 0.9]);
  const state = playing({ score: 20, walls: [wallAt(540.05)] });
  const { state: next } = update(state, 0.05, NO_FLAP, seq);
  assert.equal(next.walls.length, 2);
  assert.equal(next.walls[0].moving, true);
  assert.equal(next.walls[0].dir, 1);
  assert.equal(next.walls[1].decided, true);
  assert.equal(next.walls[1].moving, false);
});

test('a decided pair is not decided again on later frames', () => {
  const { rng: counting, calls } = sequence([0.9]);
  // x = 700: no new pair is spawned in this frame, so any rng call would come from a new decision
  const state = playing({ score: 20, walls: [wallAt(700, 220, { decided: true, moving: false })] });
  update(state, 0.016, NO_FLAP, counting);
  assert.equal(calls.n, 0);
});

// ---------- BR-32 / BR-35 through update ----------

test('a moving pair moves its gap frame after frame and keeps the gap size', () => {
  let state = playing({ score: 20, walls: [movingWall(700, 220, 1, 0)] });
  const tops = [];
  for (let i = 0; i < 30; i += 1) {
    state = update(state, 0.016, NO_FLAP, rng).state;
    assert.equal(state.phase, 'playing');
    tops.push(state.walls[0].gapTop);
    assert.equal(state.walls[0].gapBottom - state.walls[0].gapTop, GAP_SIZE);
  }
  assert.ok(tops[29] > tops[0], 'the gap goes down first for dir 1');
  assert.ok(tops[29] > 220);
});

test('a fixed pair never moves, even above 15 points', () => {
  let state = playing({ score: 20, walls: [wallAt(700, 220, { decided: true, moving: false })] });
  for (let i = 0; i < 20; i += 1) state = update(state, 0.016, NO_FLAP, rng).state;
  assert.equal(state.walls[0].gapTop, 220);
  assert.equal(state.walls[0].gapBottom, 380);
});

// ---------- BR-36: collision and scoring use the position after the movement ----------

test('the collision uses the gap position after this frame\'s movement', () => {
  // Stale gap (220..380) holds the ghost box (about 285..315). After 0.01 s the moving gap
  // has gone down to about 309 and the ghost hits the top wall.
  const moving = playing({ score: 20, walls: [movingWall(190, 220, 1, 0.69)] });
  const fixed = playing({ score: 20, walls: [wallAt(190, 220, { decided: true, moving: false })] });
  assert.equal(update(fixed, 0.01, NO_FLAP, rng).state.phase, 'playing');
  const result = update(moving, 0.01, NO_FLAP, rng);
  assert.equal(result.state.phase, 'dying');
  assert.deepEqual(result.events, ['gameOver']);
});

test('passing a moving pair gives one point, and the pair keeps moving afterwards', () => {
  const state = playing({ score: 15, walls: [movingWall(128.2, 220, 1, 0)] });
  const first = update(state, 0.05, NO_FLAP, rng).state;
  assert.equal(first.score, 16);
  assert.equal(first.walls[0].scored, true);
  const second = update(first, 0.05, NO_FLAP, rng).state;
  assert.equal(second.score, 16);
  assert.ok(second.walls[0].moveT > first.walls[0].moveT);
});

// ---------- BR-37: frozen phases ----------

function crashedWithMovingPairs() {
  const state = playing({
    score: 20, walls: [movingWall(190, 400, 1, 0.1), movingWall(450, 220, -1, 1.2)],
  });
  const { state: next } = update(state, 0.016, NO_FLAP, rng);
  assert.equal(next.phase, 'dying');
  return next;
}

test('after the crash the moving pairs stay frozen while Ghosty falls and on the game over screen', () => {
  let state = crashedWithMovingPairs();
  const frozen = JSON.stringify(state.walls);
  for (let i = 0; i < 400 && state.phase !== 'gameover'; i += 1) {
    state = update(state, 0.016, FLAP, rng).state;
    assert.equal(JSON.stringify(state.walls), frozen);
  }
  assert.equal(state.phase, 'gameover');
  state = update(state, 0.5, NO_FLAP, rng).state;
  assert.equal(JSON.stringify(state.walls), frozen);
});

// ---------- BR-38: restart ----------

test('a new match starts without any leftover movement', () => {
  const over = {
    ...createInitialState(9), phase: 'gameover', score: 22, sinceCrash: RESTART_LOCK,
    walls: [movingWall(300, 220, 1, 1.5), movingWall(560, 100, -1, 0.5)],
  };
  const { state } = update(over, 0, FLAP, rng);
  assert.equal(state.phase, 'playing');
  assert.equal(state.walls.length, 1);
  assert.equal(state.walls[0].x, FIRST_WALL_X);
  assert.equal(state.walls[0].decided, undefined);
  assert.equal(state.walls[0].moving, undefined);
  assert.equal(state.ghost.y, GHOST_START_Y);
  // and below 15 points the new match still does not decide anything
  const next = update(state, 0.016, NO_FLAP, sequence([0.1, 0.25]).rng).state;
  assert.equal(next.walls[0].decided, undefined);
});

// ---------- BR-39: compatibility and purity ----------

test('update does not mutate frozen states that contain moving pairs', () => {
  const state = deepFreeze(playing({ score: 20, walls: [movingWall(500, 220, 1, 0.4), wallAt(760)] }));
  assert.doesNotThrow(() => update(state, 0.016, NO_FLAP, rng));
  assert.doesNotThrow(() => update(state, 0.016, FLAP, rng));
});

test('the same rng and inputs always give the same match, moving pairs included', () => {
  function run() {
    const seq = sequence([0.5, 0.1, 0.25, 0.7, 0.35, 0.9, 0.2, 0.6]);
    let state = playing({ score: 15, walls: [wallAt(400), wallAt(660)] });
    const tops = [];
    for (let i = 0; i < 25; i += 1) {
      state = update(state, 0.016, { flap: i % 9 === 0 }, seq.rng).state;
      tops.push(state.walls.map((w) => w.gapTop));
    }
    return tops;
  }
  assert.deepEqual(run(), run());
});

test('a long pseudo-random match keeps every invariant, with moving pairs', () => {
  let seed = 987654;
  const next = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
  let state = playing({ score: 15, walls: [wallAt(400), wallAt(660)] });
  let moving = 0;
  for (let i = 0; i < 20000; i += 1) {
    const before = state.phase;
    state = update(state, 0.016, { flap: next() < 0.08 }, next).state;
    if (before === 'gameover' && state.phase === 'playing') state = { ...state, score: 15 };
    for (const w of state.walls) {
      assert.equal(w.gapBottom - w.gapTop, GAP_SIZE);
      assert.ok(w.gapTop >= 40 && w.gapTop <= 400);
      if (w.moving) moving += 1;
    }
  }
  assert.ok(moving > 100, 'the run should include moving pairs');
});
