import { test } from 'node:test';
import assert from 'node:assert/strict';
import { stepGhost, intersects } from '../src/game/physics.js';
import { advanceMotion, wallRects } from '../src/game/walls.js';
import {
  GAP_SIZE, WALL_WIDTH, GHOST_X, HITBOX_WIDTH, HITBOX_HEIGHT, PLAYFIELD_HEIGHT, GAP_TOP_MIN, GAP_TOP_MAX,
} from '../src/game/config.js';

// A moving pair must be passable: there is a sequence of flaps that gets Ghosty through.
// Depth-first search over the decision "flap now or not", one decision every 3 frames (50 ms).

const DT = 1 / 60;
const HOLD = 3;
const MAX_DEPTH = 110;
const HALF_W = HITBOX_WIDTH / 2;
const HALF_H = HITBOX_HEIGHT / 2;

function frame(state, flap, speed) {
  const wall = advanceMotion([{ ...state.wall, x: state.wall.x - speed * DT }], DT)[0];
  const ghost = stepGhost(state.ghost, DT, flap);
  const box = {
    x: GHOST_X - HALF_W, y: ghost.y - HALF_H, w: HITBOX_WIDTH, h: HITBOX_HEIGHT,
  };
  let status = 'ok';
  if (box.y < 0 || box.y + box.h > PLAYFIELD_HEIGHT) status = 'dead';
  else if (wallRects(wall).some((rect) => intersects(box, rect))) status = 'dead';
  else if (wall.x + wall.width < box.x) status = 'pass';
  return { wall, ghost, status };
}

function canPass(wall, speed, ghost) {
  const seen = new Set();
  function search(state, depth) {
    if (depth > MAX_DEPTH) return false;
    const key = `${depth}|${Math.round(state.ghost.y / 3)}|${Math.round(state.ghost.vy / 25)}`;
    if (seen.has(key)) return false;
    seen.add(key);
    for (const first of [false, true]) {
      let current = state;
      let dead = false;
      for (let k = 0; k < HOLD; k += 1) {
        const next = frame(current, k === 0 ? first : false, speed);
        if (next.status === 'dead') { dead = true; break; }
        if (next.status === 'pass') return true;
        current = next;
      }
      if (!dead && search(current, depth + 1)) return true;
    }
    return false;
  }
  return search({ wall, ghost }, 0);
}

const movingPair = (baseTop, dir) => ({
  x: 388, width: WALL_WIDTH, gapTop: baseTop, gapBottom: baseTop + GAP_SIZE, scored: false,
  decided: true, moving: true, baseTop, dir, moveT: 0,
});
// Ghosty starts in the middle of a previous gap, falling slowly (a normal situation).
const START = { y: 300, vy: 0 };

test('a moving pair can be passed at 170 px/s, in the middle and near both edges, in both directions', () => {
  for (const base of [GAP_TOP_MIN + 20, 140, 220, 300, GAP_TOP_MAX - 20]) {
    for (const dir of [1, -1]) {
      assert.ok(canPass(movingPair(base, dir), 170, START), `base ${base} dir ${dir}`);
    }
  }
});

test('a moving pair can be passed at the highest scroll speed, 220 px/s, in both directions', () => {
  for (const base of [GAP_TOP_MIN + 20, 140, 220, 300, GAP_TOP_MAX - 20]) {
    for (const dir of [1, -1]) {
      assert.ok(canPass(movingPair(base, dir), 220, START), `base ${base} dir ${dir}`);
    }
  }
});

test('the search is able to say "no": a wall that blocks the whole height cannot be passed', () => {
  const blocked = {
    x: 388, width: WALL_WIDTH, gapTop: -1000, gapBottom: -1000 + GAP_SIZE, scored: false,
  };
  assert.equal(canPass(blocked, 170, START), false);
});
