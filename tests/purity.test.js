import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';

// src/game must stay pure: the date and the randomness come in as parameters (tech-env.md).
test('src/game never reads the clock or uses Math.random (outside comments)', () => {
  const dir = new URL('../src/game/', import.meta.url);
  const files = readdirSync(dir).filter((name) => name.endsWith('.js'));
  assert.ok(files.length >= 6);
  for (const name of files) {
    const code = readFileSync(new URL(name, dir), 'utf8')
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/\/\/.*$/gm, '');
    assert.doesNotMatch(code, /\bDate\b/, `${name}: Date`);
    assert.doesNotMatch(code, /\bperformance\b/, `${name}: performance`);
    assert.doesNotMatch(code, /\bsetInterval\b|\bsetTimeout\b/, `${name}: timers`);
    assert.doesNotMatch(code, /Math\.random/, `${name}: Math.random`);
  }
});
