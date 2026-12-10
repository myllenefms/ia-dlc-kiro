import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  stepGhost, intersects, createWallPair, FLAP_VELOCITY, MAX_FALL_SPEED,
} from '../src/game/physics.js';

const CFG = { gapSize: 160, minMargin: 40, playfieldHeight: 600, width: 60 };

test('gravity pulls Ghosty down when there is no flap', () => {
  const next = stepGhost({ y: 100, vy: 0 }, 0.1, false);
  assert.ok(next.vy > 0);
  assert.ok(next.y > 100);
});

test('a flap sets an upward velocity', () => {
  const next = stepGhost({ y: 100, vy: 300 }, 0.016, true);
  assert.equal(next.vy, FLAP_VELOCITY);
  assert.ok(next.y < 100);
});

test('fall speed is capped', () => {
  const next = stepGhost({ y: 0, vy: MAX_FALL_SPEED }, 1, false);
  assert.equal(next.vy, MAX_FALL_SPEED);
});

test('stepGhost does not mutate its input', () => {
  const ghost = Object.freeze({ y: 10, vy: 0 });
  assert.doesNotThrow(() => stepGhost(ghost, 0.1, false));
});

test('touching edges do not count as a collision', () => {
  const a = { x: 0, y: 0, w: 10, h: 10 };
  assert.equal(intersects(a, { x: 10, y: 0, w: 10, h: 10 }), false);
  assert.equal(intersects(a, { x: 9, y: 9, w: 10, h: 10 }), true);
});

test('every wall gap has the same size and stays inside the margins', () => {
  for (const r of [0, 0.5, 0.999999]) {
    const wall = createWallPair(400, () => r, CFG);
    assert.equal(wall.gapBottom - wall.gapTop, CFG.gapSize);
    assert.ok(wall.gapTop >= CFG.minMargin);
    assert.ok(wall.gapBottom <= CFG.playfieldHeight - CFG.minMargin);
  }
});

test('the same rng value always produces the same gap height', () => {
  const a = createWallPair(400, () => 0.37, CFG);
  const b = createWallPair(900, () => 0.37, CFG);
  assert.equal(a.gapTop, b.gapTop);
  assert.equal(a.gapBottom, b.gapBottom);
});

test('different rng values produce different gap heights', () => {
  const low = createWallPair(400, () => 0, CFG);
  const high = createWallPair(400, () => 0.999999, CFG);
  assert.equal(low.gapTop, CFG.minMargin);
  assert.equal(high.gapTop, CFG.playfieldHeight - CFG.minMargin - CFG.gapSize);
});

test('a new wall pair starts unscored at the requested x', () => {
  const wall = createWallPair(123, () => 0.5, CFG);
  assert.equal(wall.x, 123);
  assert.equal(wall.width, CFG.width);
  assert.equal(wall.scored, false);
});
