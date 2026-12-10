import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import {
  createInitialState, startGame, update, ghostHitbox, canRestart,
} from '../src/game/game.js';
import { FLAP_VELOCITY } from '../src/game/physics.js';
import {
  GHOST_X, GHOST_START_Y, HITBOX_WIDTH, HITBOX_HEIGHT, PLAYFIELD_HEIGHT, WALL_WIDTH, GAP_SIZE,
  FIRST_WALL_X, RESTART_LOCK, MAX_DT,
} from '../src/game/config.js';

// rng 0.5 gives gapTop = 40 + floor(0.5 * 361) = 220 and gapBottom = 380.
const rng = () => 0.5;
const FLOOR_Y = PLAYFIELD_HEIGHT - HITBOX_HEIGHT / 2;
const CEILING_Y = HITBOX_HEIGHT / 2;
const NO_FLAP = { flap: false };
const FLAP = { flap: true };

const wallAt = (x, gapTop = 220) => ({
  x, width: WALL_WIDTH, gapTop, gapBottom: gapTop + GAP_SIZE, scored: false,
});
const playing = (over = {}) => ({ ...startGame(createInitialState(0), rng), ...over });
const closeTo = (actual, expected, eps = 1e-9) => assert.ok(
  Math.abs(actual - expected) < eps, `${actual} is not close to ${expected}`,
);
// A wall whose right edge passes the hitbox during one 0.05 s step at 140 px/s.
const aboutToScore = () => wallAt(128.2);

function deepFreeze(value) {
  if (value && typeof value === 'object') {
    Object.values(value).forEach(deepFreeze);
    Object.freeze(value);
  }
  return value;
}

// ---------- initial state and start (BR-17, BR-22) ----------

test('the initial state is the start screen with the given high score', () => {
  const state = createInitialState(7);
  assert.equal(state.phase, 'ready');
  assert.equal(state.score, 0);
  assert.equal(state.highScore, 7);
  assert.equal(state.newRecord, false);
  assert.deepEqual(state.walls, []);
  assert.deepEqual(state.ghost, { y: GHOST_START_Y, vy: 0 });
});

test('nothing moves on the start screen without a key press', () => {
  const state = createInitialState(0);
  const { state: next, events } = update(state, 0.016, NO_FLAP, rng);
  assert.deepEqual(next, state);
  assert.deepEqual(events, []);
});

test('the first SPACE only starts the match: no flap, no jump sound', () => {
  const { state, events } = update(createInitialState(3), 0.016, FLAP, rng);
  assert.equal(state.phase, 'playing');
  assert.equal(state.ghost.vy, 0);
  assert.equal(state.ghost.y, GHOST_START_Y);
  assert.equal(state.walls.length, 1);
  assert.equal(state.walls[0].x, FIRST_WALL_X);
  assert.equal(state.highScore, 3);
  assert.deepEqual(events, []);
});

// ---------- scrolling and physics (BR-01, BR-03, BR-18) ----------

test('walls scroll left while Ghosty keeps its horizontal position', () => {
  const state = playing();
  const before = ghostHitbox(state.ghost).x;
  const { state: next } = update(state, 0.016, NO_FLAP, rng);
  closeTo(next.walls[0].x, FIRST_WALL_X - 140 * 0.016);
  assert.equal(ghostHitbox(next.ghost).x, before);
  assert.equal(before, GHOST_X - HITBOX_WIDTH / 2);
});

test('gravity pulls Ghosty down while playing without a flap', () => {
  const { state } = update(playing(), 0.05, NO_FLAP, rng);
  assert.ok(state.ghost.vy > 0);
  assert.ok(state.ghost.y > GHOST_START_Y);
});

test('a flap while playing sets an upward velocity and emits a flap event', () => {
  const { state, events } = update(playing(), 0.016, FLAP, rng);
  assert.equal(state.ghost.vy, FLAP_VELOCITY);
  assert.ok(state.ghost.y < GHOST_START_Y);
  assert.deepEqual(events, ['flap']);
});

test('no flap event without a flap', () => {
  assert.deepEqual(update(playing(), 0.016, NO_FLAP, rng).events, []);
});

// ---------- time step (BR-08) ----------

test('a huge dt is capped at MAX_DT', () => {
  const state = playing();
  const capped = update(state, 10, NO_FLAP, rng).state;
  const reference = update(state, MAX_DT, NO_FLAP, rng).state;
  assert.deepEqual(capped, reference);
});

test('dt of zero, negative, NaN, Infinity or undefined moves nothing', () => {
  const state = playing();
  for (const dt of [0, -1, NaN, Infinity, undefined]) {
    assert.deepEqual(update(state, dt, NO_FLAP, rng).state, state, `dt ${String(dt)}`);
  }
});

test('a missing input object is treated as no flap', () => {
  assert.doesNotThrow(() => update(playing(), 0.016, undefined, rng));
  assert.deepEqual(update(playing(), 0.016, undefined, rng).events, []);
});

// ---------- scoring (BR-04) ----------

test('passing a wall pair gives 1 point', () => {
  const { state } = update(playing({ walls: [aboutToScore()] }), 0.05, NO_FLAP, rng);
  assert.equal(state.score, 1);
  assert.equal(state.walls[0].scored, true);
  assert.equal(state.phase, 'playing');
});

test('a pair gives points only once', () => {
  const first = update(playing({ walls: [aboutToScore()] }), 0.05, NO_FLAP, rng).state;
  const second = update(first, 0.016, NO_FLAP, rng).state;
  assert.equal(second.score, 1);
});

test('passing two pairs gives 2 points', () => {
  const walls = [aboutToScore(), wallAt(128.2 + 260)];
  let state = playing({ walls });
  state = update(state, 0.05, NO_FLAP, rng).state;
  assert.equal(state.score, 1);
  state = update({ ...state, walls: state.walls.map((w, i) => (i === 1 ? wallAt(128.2) : w)) },
    0.05, NO_FLAP, rng).state;
  assert.equal(state.score, 2);
});

test('the score does not change while a wall is still ahead', () => {
  const { state } = update(playing({ walls: [wallAt(400)] }), 0.016, NO_FLAP, rng);
  assert.equal(state.score, 0);
});

// ---------- collisions (BR-05, BR-06, BR-07) ----------

test('overlapping a wall ends the match with one gameOver event', () => {
  const state = playing({ walls: [wallAt(190, 400)] });
  const { state: next, events } = update(state, 0.016, NO_FLAP, rng);
  assert.equal(next.phase, 'dying');
  assert.deepEqual(events, ['gameOver']);
  assert.equal(next.sinceCrash, 0);
});

test('hitting the bottom wall also ends the match', () => {
  const state = playing({ walls: [wallAt(190, 40)] }); // gap 40..200, ghost at y 300
  assert.equal(update(state, 0.016, NO_FLAP, rng).state.phase, 'dying');
});

test('touching a wall edge without overlap is not a collision', () => {
  const ghost = { y: 300, vy: 0 };
  const box = ghostHitbox(ghost);
  const touching = playing({ ghost, walls: [wallAt(box.x + box.w, 400)] });
  assert.equal(update(touching, 0, NO_FLAP, rng).state.phase, 'playing');
  const overlapping = playing({ ghost, walls: [wallAt(box.x + box.w - 0.5, 400)] });
  assert.equal(update(overlapping, 0, NO_FLAP, rng).state.phase, 'dying');
});

test('passing through the gap is safe', () => {
  const state = playing({ walls: [wallAt(190, 220)] }); // gap 220..380, ghost box 285..315
  assert.equal(update(state, 0.016, NO_FLAP, rng).state.phase, 'playing');
});

test('the floor ends the match and Ghosty stays inside the playfield', () => {
  const above = playing({ ghost: { y: FLOOR_Y - 1, vy: 0 } });
  assert.equal(update(above, 0, NO_FLAP, rng).state.phase, 'playing');
  const below = playing({ ghost: { y: FLOOR_Y + 1, vy: 0 } });
  const { state, events } = update(below, 0, NO_FLAP, rng);
  assert.equal(state.phase, 'dying');
  assert.deepEqual(events, ['gameOver']);
  assert.equal(state.ghost.y, FLOOR_Y);
  assert.equal(state.ghost.vy, 0);
});

test('the top of the screen ends the match', () => {
  const inside = playing({ ghost: { y: CEILING_Y + 1, vy: 0 } });
  assert.equal(update(inside, 0, NO_FLAP, rng).state.phase, 'playing');
  const outside = playing({ ghost: { y: CEILING_Y - 1, vy: 0 } });
  const { state, events } = update(outside, 0, NO_FLAP, rng);
  assert.equal(state.phase, 'dying');
  assert.deepEqual(events, ['gameOver']);
  assert.equal(state.ghost.y, CEILING_Y);
});

test('wall and floor in the same frame give a single gameOver event', () => {
  const state = playing({ ghost: { y: FLOOR_Y + 1, vy: 0 }, walls: [wallAt(190, 40)] });
  assert.deepEqual(update(state, 0, NO_FLAP, rng).events, ['gameOver']);
});

// ---------- dying and game over (BR-14, BR-19, BR-20, BR-21, BR-22) ----------

function crash() {
  const state = playing({ score: 4, highScore: 4, walls: [wallAt(190, 400)] });
  return update(state, 0.016, NO_FLAP, rng).state;
}

test('after the crash the walls stop and Ghosty falls to the floor', () => {
  let state = crash();
  const wallsAtCrash = state.walls.map((w) => w.x);
  let steps = 0;
  while (state.phase === 'dying' && steps < 300) {
    const result = update(state, 0.016, FLAP, rng); // flaps are ignored while dying
    assert.deepEqual(result.events, []);
    state = result.state;
    assert.deepEqual(state.walls.map((w) => w.x), wallsAtCrash);
    steps += 1;
  }
  assert.equal(state.phase, 'gameover');
  assert.equal(state.ghost.y, FLOOR_Y);
  assert.equal(state.ghost.vy, 0);
  assert.ok(steps > 1 && steps < 150);
  assert.ok(state.sinceCrash > 0);
});

test('a flap while dying does not make Ghosty rise', () => {
  const dying = crash();
  const next = update(dying, 0.016, FLAP, rng).state;
  assert.equal(next.phase, 'dying');
  assert.ok(next.ghost.vy >= 0);
});

const gameOver = (sinceCrash) => ({
  ...createInitialState(9), phase: 'gameover', score: 4, newRecord: true, sinceCrash,
  ghost: { y: FLOOR_Y, vy: 0 }, walls: [wallAt(300)],
});

test('restart is blocked during the first second after the crash', () => {
  const { state } = update(gameOver(0.5), 0.016, FLAP, rng);
  assert.equal(state.phase, 'gameover');
  assert.ok(state.sinceCrash > 0.5);
});

test('the blocked key press is not remembered', () => {
  const blocked = update(gameOver(0.5), 0.016, FLAP, rng).state;
  const later = update({ ...blocked, sinceCrash: RESTART_LOCK + 1 }, 0.016, NO_FLAP, rng).state;
  assert.equal(later.phase, 'gameover');
});

test('restart works once the lock time has passed and starts a clean match', () => {
  const { state, events } = update(gameOver(RESTART_LOCK), 0, FLAP, rng);
  assert.equal(state.phase, 'playing');
  assert.equal(state.score, 0);
  assert.equal(state.newRecord, false);
  assert.equal(state.sinceCrash, 0);
  assert.equal(state.highScore, 9);
  assert.deepEqual(state.ghost, { y: GHOST_START_Y, vy: 0 });
  assert.equal(state.walls.length, 1);
  assert.equal(state.walls[0].x, FIRST_WALL_X);
  assert.deepEqual(events, []);
});

test('canRestart follows the phase and the lock time', () => {
  assert.equal(canRestart(gameOver(0.99)), false);
  assert.equal(canRestart(gameOver(RESTART_LOCK)), true);
  assert.equal(canRestart({ ...gameOver(5), phase: 'dying' }), false);
  assert.equal(canRestart(playing()), false);
});

// ---------- high score (BR-24, BR-25) ----------

test('the high score rises live and flags a new record', () => {
  const state = playing({ highScore: 2, score: 2, walls: [aboutToScore()] });
  const next = update(state, 0.05, NO_FLAP, rng).state;
  assert.equal(next.score, 3);
  assert.equal(next.highScore, 3);
  assert.equal(next.newRecord, true);
});

test('scoring below the high score is not a new record', () => {
  const state = playing({ highScore: 5, score: 1, walls: [aboutToScore()] });
  const next = update(state, 0.05, NO_FLAP, rng).state;
  assert.equal(next.score, 2);
  assert.equal(next.highScore, 5);
  assert.equal(next.newRecord, false);
});

test('tying the high score is not a new record', () => {
  const state = playing({ highScore: 2, score: 1, walls: [aboutToScore()] });
  const next = update(state, 0.05, NO_FLAP, rng).state;
  assert.equal(next.score, 2);
  assert.equal(next.newRecord, false);
});

test('a score of 0 is never a new record', () => {
  const next = update(playing({ highScore: 0 }), 0.016, NO_FLAP, rng).state;
  assert.equal(next.newRecord, false);
  assert.equal(next.highScore, 0);
});

test('the new record flag stays on for the rest of the match', () => {
  const first = update(playing({ highScore: 0, walls: [aboutToScore()] }), 0.05, NO_FLAP, rng).state;
  assert.equal(first.newRecord, true);
  const later = update(first, 0.016, NO_FLAP, rng).state;
  assert.equal(later.newRecord, true);
  assert.equal(later.highScore, 1);
});

// ---------- difficulty and wall generation inside the loop ----------

test('the scroll speed grows with the score', () => {
  const slow = update(playing({ score: 0, walls: [wallAt(700)] }), 0.05, NO_FLAP, rng).state;
  const fast = update(playing({ score: 5, walls: [wallAt(700)] }), 0.05, NO_FLAP, rng).state;
  closeTo(slow.walls[0].x, 700 - 140 * 0.05);
  closeTo(fast.walls[0].x, 700 - 150 * 0.05);
});

test('new pairs are generated with the injected rng', () => {
  let calls = 0;
  const counting = () => { calls += 1; return 0.25; };
  const state = playing({ walls: [wallAt(541 - 0.1)] });
  const { state: next } = update(state, 0.05, NO_FLAP, counting);
  assert.equal(next.walls.length, 2);
  assert.equal(calls, 1);
});

test('pairs that left the screen are removed', () => {
  const state = playing({ walls: [wallAt(-WALL_WIDTH - 0.01, 220), wallAt(300)] });
  const { state: next } = update(state, 0.016, NO_FLAP, rng);
  assert.ok(next.walls.every((w) => w.x + w.width >= 0));
});

// ---------- purity (BR-10, BR-11) ----------

test('update never mutates a frozen state in any phase', () => {
  const states = [
    createInitialState(1), playing(), crash(), gameOver(0.2), gameOver(2),
  ];
  for (const state of states) {
    deepFreeze(state);
    for (const input of [NO_FLAP, FLAP]) {
      assert.doesNotThrow(() => update(state, 0.016, input, rng), `phase ${state.phase}`);
    }
  }
});

test('src/game has no Math.random, DOM, storage or imports from render or audio', () => {
  const dir = new URL('../src/game/', import.meta.url);
  const files = readdirSync(dir).filter((name) => name.endsWith('.js'));
  assert.ok(files.length >= 6);
  for (const name of files) {
    const code = readFileSync(new URL(name, dir), 'utf8')
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/\/\/.*$/gm, '');
    assert.doesNotMatch(code, /Math\.random/, `${name}: Math.random`);
    assert.doesNotMatch(code, /\b(document|window|localStorage|navigator|Audio)\b/, `${name}: DOM or storage`);
    assert.doesNotMatch(code, /from\s+['"][^'"]*(render|audio|main)[^'"]*['"]/, `${name}: forbidden import`);
  }
});

// ---------- invariants over a long pseudo-random run ----------

test('invariants hold over thousands of pseudo-random frames', () => {
  let seed = 12345;
  const next = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  let state = createInitialState(0);
  let crashes = 0;
  let gameOverEvents = 0;
  let restarts = 0;
  for (let i = 0; i < 20000; i += 1) {
    const before = state.phase;
    const result = update(state, 0.016, { flap: next() < 0.08 }, next);
    state = result.state;
    gameOverEvents += result.events.filter((e) => e === 'gameOver').length;
    if (before === 'playing' && state.phase === 'dying') crashes += 1;
    if (before === 'gameover' && state.phase === 'playing') restarts += 1;

    assert.ok(['ready', 'playing', 'dying', 'gameover'].includes(state.phase));
    assert.ok(Number.isInteger(state.score) && state.score >= 0);
    assert.ok(state.highScore >= state.score);
    assert.ok(Number.isFinite(state.ghost.y) && Number.isFinite(state.ghost.vy));
    assert.ok(state.walls.length <= 6);
    for (const wall of state.walls) assert.equal(wall.gapBottom - wall.gapTop, GAP_SIZE);
    if (state.phase === 'playing') {
      const box = ghostHitbox(state.ghost);
      assert.ok(box.y >= 0 && box.y + box.h <= PLAYFIELD_HEIGHT);
    }
  }
  assert.ok(crashes > 10, 'the run should include many matches');
  assert.equal(gameOverEvents, crashes);
  assert.ok(restarts > 5);
});
