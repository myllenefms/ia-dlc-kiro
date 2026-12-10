import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseHighScore, parseSoundSetting } from '../src/game/settings.js';

test('valid stored scores are returned as integers', () => {
  assert.equal(parseHighScore('0'), 0);
  assert.equal(parseHighScore('12'), 12);
  assert.equal(parseHighScore('007'), 7);
  assert.equal(parseHighScore('999999'), 999999);
});

test('invalid stored scores become 0', () => {
  const bad = [
    '1000000', '', null, undefined, '-5', '3.5', '1e3', '0x10', ' 7', '7 ', 'abc',
    'NaN', 'Infinity', '9'.repeat(400), 12, {}, [],
  ];
  for (const value of bad) {
    assert.equal(parseHighScore(value), 0, `value ${String(value).slice(0, 20)}`);
  }
});

test('sound is off only when the stored value is exactly 0', () => {
  assert.equal(parseSoundSetting('0'), false);
  assert.equal(parseSoundSetting('1'), true);
});

test('missing or invalid sound values mean sound on', () => {
  for (const value of [null, undefined, '', 'x', 'false', 0]) {
    assert.equal(parseSoundSetting(value), true, `value ${String(value)}`);
  }
});
