import { test } from 'node:test';
import assert from 'node:assert/strict';
import { scrollSpeed } from '../src/game/difficulty.js';

test('speed starts at the base value', () => {
  assert.equal(scrollSpeed(0), 140);
  assert.equal(scrollSpeed(4), 140);
});

test('speed grows by 10 px/s every 5 points', () => {
  assert.equal(scrollSpeed(5), 150);
  assert.equal(scrollSpeed(9), 150);
  assert.equal(scrollSpeed(10), 160);
  assert.equal(scrollSpeed(39), 210);
});

test('speed is capped at 220 px/s', () => {
  assert.equal(scrollSpeed(40), 220);
  assert.equal(scrollSpeed(1000), 220);
});

test('invalid scores use the base speed', () => {
  for (const bad of [-1, -100, NaN, undefined, null, Infinity, 'x']) {
    assert.equal(scrollSpeed(bad), 140, `score ${String(bad)}`);
  }
});

test('speed never decreases as the score grows', () => {
  let previous = 0;
  for (let score = 0; score <= 100; score += 1) {
    const speed = scrollSpeed(score);
    assert.ok(speed >= previous);
    previous = speed;
  }
});
