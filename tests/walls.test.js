import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  scrollWalls, spawnWalls, removeOffscreen, wallRects, markScored,
} from '../src/game/walls.js';
import {
  PLAYFIELD_HEIGHT, WALL_SPACING, FIRST_WALL_X, GAP_SIZE, WALL_WIDTH,
} from '../src/game/config.js';

const mid = () => 0.5;
const wall = (x, extra = {}) => ({
  x, width: WALL_WIDTH, gapTop: 200, gapBottom: 200 + GAP_SIZE, scored: false, ...extra,
});

test('an empty list starts with a pair at FIRST_WALL_X', () => {
  const walls = spawnWalls([], mid);
  assert.equal(walls.length, 1);
  assert.equal(walls[0].x, FIRST_WALL_X);
});

test('no new pair is spawned until the last one reaches x <= 800 - spacing', () => {
  const walls = [wall(FIRST_WALL_X - WALL_SPACING + 1)];
  assert.equal(spawnWalls(walls, mid).length, 1);
});

test('a new pair is spawned exactly WALL_SPACING after the last one', () => {
  const walls = spawnWalls([wall(FIRST_WALL_X - WALL_SPACING)], mid);
  assert.equal(walls.length, 2);
  assert.equal(walls[1].x - walls[0].x, WALL_SPACING);
});

test('spacing stays exact even when the last pair moved past the spawn line', () => {
  const walls = spawnWalls([wall(FIRST_WALL_X - WALL_SPACING - 7.5)], mid);
  assert.equal(walls[1].x - walls[0].x, WALL_SPACING);
});

test('every spawned pair has the same gap size', () => {
  let walls = [wall(FIRST_WALL_X - WALL_SPACING)];
  let n = 0;
  const rng = () => [0, 0.5, 0.999999][n++ % 3];
  for (let i = 0; i < 6; i += 1) {
    walls = spawnWalls(scrollWalls(walls, WALL_SPACING), rng);
  }
  for (const w of walls) assert.equal(w.gapBottom - w.gapTop, GAP_SIZE);
});

test('scrollWalls moves pairs to the left without mutating the input', () => {
  const input = Object.freeze([Object.freeze(wall(100))]);
  const out = scrollWalls(input, 12);
  assert.equal(out[0].x, 88);
  assert.equal(input[0].x, 100);
});

test('removeOffscreen drops pairs only when fully outside on the left', () => {
  const walls = [wall(-WALL_WIDTH - 1), wall(-WALL_WIDTH), wall(50)];
  const out = removeOffscreen(walls);
  assert.equal(out.length, 2);
  assert.equal(out[0].x, -WALL_WIDTH);
});

test('wallRects returns the top and bottom walls around the gap', () => {
  const [top, bottom] = wallRects(wall(300));
  assert.deepEqual(top, { x: 300, y: 0, w: WALL_WIDTH, h: 200 });
  assert.deepEqual(bottom, {
    x: 300, y: 200 + GAP_SIZE, w: WALL_WIDTH, h: PLAYFIELD_HEIGHT - 200 - GAP_SIZE,
  });
});

test('a pair scores when its right edge is behind the hitbox, and only once', () => {
  const before = markScored([wall(100)], 200);          // right edge 160 < 200
  assert.equal(before.gained, 1);
  assert.equal(before.walls[0].scored, true);
  const again = markScored(before.walls, 200);
  assert.equal(again.gained, 0);
});

test('a pair does not score while the right edge is at or ahead of the hitbox', () => {
  assert.equal(markScored([wall(140)], 200).gained, 0);  // right edge 200, not behind
  assert.equal(markScored([wall(300)], 200).gained, 0);
});

test('two pairs passed in the same step give two points', () => {
  assert.equal(markScored([wall(0), wall(50)], 300).gained, 2);
});

test('markScored does not mutate its input', () => {
  const input = Object.freeze([Object.freeze(wall(0))]);
  assert.doesNotThrow(() => markScored(input, 300));
  assert.equal(input[0].scored, false);
});
