import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolveSafe } from '../scripts/serve.mjs';

test('serves files inside the project', () => {
  assert.match(resolveSafe('/index.html'), /index\.html$/);
  assert.match(resolveSafe('/'), /index\.html$/);
});

test('refuses path traversal, hidden folders and unknown types', () => {
  assert.equal(resolveSafe('/../etc/passwd'), null);
  assert.equal(resolveSafe('/%2e%2e/%2e%2e/etc/passwd'), null);
  assert.equal(resolveSafe('/.git/config'), null);
  assert.equal(resolveSafe('/.kiro/steering/aws-aidlc-rules/core-workflow.md'), null);
  assert.equal(resolveSafe('/README.md'), null);
  assert.equal(resolveSafe('/%E0%A4%A'), null);
});
