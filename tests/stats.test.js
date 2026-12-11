import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  isValidDate, parseStats, recordMatch, statsForDay, serializeStats,
} from '../src/game/stats.js';
import { STATS_KEEP_DAYS, MAX_STORED_COUNT } from '../src/game/config.js';

const D1 = '2026-12-11';
const day = (plays, reached20) => ({ plays, reached20 });

// ---------- isValidDate (BR-43) ----------

test('isValidDate accepts YYYY-MM-DD with month 01-12 and day 01-31', () => {
  for (const ok of ['2026-12-11', '2026-01-01', '2026-12-31', '1999-06-15', '2026-02-31']) {
    assert.equal(isValidDate(ok), true, ok);
  }
});

test('isValidDate rejects everything else', () => {
  const bad = [
    '2026-13-01', '2026-00-10', '2026-12-00', '2026-12-32', '2026-1-1', '26-12-11', '2026/12/11',
    '2026-12-11T10:00', ' 2026-12-11', '2026-12-11 ', '', 'hoje', null, undefined, 20261211, {}, [],
  ];
  for (const value of bad) assert.equal(isValidDate(value), false, String(value));
});

// ---------- recordMatch (BR-41, BR-42, BR-43, BR-46) ----------

test('the first match of a day creates the day with one play', () => {
  assert.deepEqual(recordMatch({}, D1, 5), { [D1]: day(1, 0) });
});

test('a final score of 19 does not count as reaching 20, 20 does', () => {
  assert.deepEqual(recordMatch({}, D1, 19), { [D1]: day(1, 0) });
  assert.deepEqual(recordMatch({}, D1, 20), { [D1]: day(1, 1) });
  assert.deepEqual(recordMatch({}, D1, 87), { [D1]: day(1, 1) });
});

test('a score of 0 still counts as one play', () => {
  assert.deepEqual(recordMatch({}, D1, 0), { [D1]: day(1, 0) });
});

test('matches of the same day add up, and other days are kept', () => {
  let stats = { '2026-12-10': day(4, 2) };
  stats = recordMatch(stats, D1, 3);
  stats = recordMatch(stats, D1, 25);
  stats = recordMatch(stats, D1, 20);
  assert.deepEqual(stats, { '2026-12-10': day(4, 2), [D1]: day(3, 2) });
});

test('an invalid date or an invalid score leaves the stats unchanged', () => {
  const stats = { [D1]: day(2, 1) };
  for (const date of ['2026-13-01', 'hoje', '', null, undefined]) {
    assert.equal(recordMatch(stats, date, 10), stats, String(date));
  }
  for (const score of [NaN, Infinity, -Infinity, '25', null, undefined, {}]) {
    assert.equal(recordMatch(stats, D1, score), stats, String(score));
  }
});

test('counts stop at the maximum and reached20 never exceeds plays', () => {
  const full = { [D1]: day(MAX_STORED_COUNT, MAX_STORED_COUNT - 1) };
  const once = recordMatch(full, D1, 30);
  assert.deepEqual(once, { [D1]: day(MAX_STORED_COUNT, MAX_STORED_COUNT) });
  const twice = recordMatch(once, D1, 30);
  assert.deepEqual(twice, { [D1]: day(MAX_STORED_COUNT, MAX_STORED_COUNT) });
});

test('only the 8 most recent dates are kept', () => {
  let stats = {};
  for (let d = 1; d <= 9; d += 1) stats = recordMatch(stats, `2026-12-${String(d).padStart(2, '0')}`, 5);
  const dates = Object.keys(stats);
  assert.equal(dates.length, STATS_KEEP_DAYS);
  assert.equal(dates[0], '2026-12-02');
  assert.equal(dates[dates.length - 1], '2026-12-09');
  assert.equal(stats['2026-12-01'], undefined);
});

test('recording a date older than the 8 newest does not keep it', () => {
  let stats = {};
  for (let d = 10; d <= 17; d += 1) stats = recordMatch(stats, `2026-12-${d}`, 5);
  const out = recordMatch(stats, '2026-11-30', 5);
  assert.equal(Object.keys(out).length, STATS_KEEP_DAYS);
  assert.equal(out['2026-11-30'], undefined);
});

test('the month and year change in the right order when pruning', () => {
  const stats = {
    '2026-12-30': day(1, 0), '2026-12-31': day(1, 0), '2027-01-01': day(1, 0), '2027-01-02': day(1, 0),
    '2027-01-03': day(1, 0), '2027-01-04': day(1, 0), '2027-01-05': day(1, 0), '2027-01-06': day(1, 0),
  };
  const out = recordMatch(stats, '2027-01-07', 5);
  assert.equal(out['2026-12-30'], undefined);
  assert.ok(out['2026-12-31']);
  assert.ok(out['2027-01-07']);
});

test('recordMatch does not mutate its input', () => {
  const stats = Object.freeze({ [D1]: Object.freeze(day(2, 1)) });
  const out = recordMatch(stats, D1, 30);
  assert.deepEqual(stats, { [D1]: day(2, 1) });
  assert.deepEqual(out, { [D1]: day(3, 2) });
  assert.notEqual(out, stats);
});

// ---------- parseStats (BR-45) ----------

test('parseStats reads a valid stored text', () => {
  const text = JSON.stringify({ '2026-12-10': day(4, 2), [D1]: day(1, 0) });
  assert.deepEqual(parseStats(text), { '2026-12-10': day(4, 2), [D1]: day(1, 0) });
});

test('parseStats returns {} for anything that is not a usable JSON object', () => {
  const bad = [
    null, undefined, 5, {}, [], '', 'not json', '{"a":', '[]', 'null', '5', '"x"', 'true', '[1,2]',
  ];
  for (const text of bad) assert.deepEqual(parseStats(text), {}, String(text));
});

test('parseStats drops invalid entries', () => {
  const entries = {
    'not a date': day(1, 0),
    '2026-13-01': day(1, 0),
    '2026-12-01': 5,
    '2026-12-02': null,
    '2026-12-03': [1, 0],
    '2026-12-04': { plays: -1, reached20: 0 },
    '2026-12-05': { plays: 1.5, reached20: 0 },
    '2026-12-06': { plays: '3', reached20: 0 },
    '2026-12-07': { plays: 3 },
    '2026-12-08': { plays: 100000, reached20: 0 },
    '2026-12-09': { plays: 2, reached20: 3 },
    '2026-12-10': { plays: 2, reached20: -1 },
    '2026-12-11': { plays: null, reached20: null },
  };
  assert.deepEqual(parseStats(JSON.stringify(entries)), {});
});

test('a bad entry does not remove the good ones next to it', () => {
  const text = JSON.stringify({
    '2026-12-10': day(2, 1),
    bad: day(1, 0),
    '2026-12-11': { plays: -3, reached20: 0 },
    '2026-12-12': day(5, 5),
  });
  assert.deepEqual(parseStats(text), { '2026-12-10': day(2, 1), '2026-12-12': day(5, 5) });
});

test('parseStats keeps only the 8 most recent dates', () => {
  const entries = {};
  for (let d = 1; d <= 12; d += 1) entries[`2026-12-${String(d).padStart(2, '0')}`] = day(1, 0);
  const out = parseStats(JSON.stringify(entries));
  assert.equal(Object.keys(out).length, STATS_KEEP_DAYS);
  assert.equal(Object.keys(out)[0], '2026-12-05');
});

test('a __proto__ key in the stored text cannot change anything', () => {
  const out = parseStats('{"__proto__":{"plays":1,"reached20":0},"constructor":{"plays":1,"reached20":0}}');
  assert.deepEqual(out, {});
  assert.equal({}.plays, undefined);
  assert.equal(Object.getPrototypeOf(out), Object.prototype);
});

test('parseStats returns a new object each time', () => {
  const text = JSON.stringify({ [D1]: day(1, 0) });
  assert.notEqual(parseStats(text), parseStats(text));
});

// ---------- statsForDay and serializeStats ----------

test('statsForDay returns the day or zeros', () => {
  const stats = { [D1]: day(3, 1) };
  assert.deepEqual(statsForDay(stats, D1), day(3, 1));
  assert.deepEqual(statsForDay(stats, '2026-12-12'), day(0, 0));
  assert.deepEqual(statsForDay({}, D1), day(0, 0));
  assert.deepEqual(statsForDay(stats, 'hoje'), day(0, 0));
  assert.deepEqual(statsForDay(stats, undefined), day(0, 0));
});

test('statsForDay returns a copy, not the stored object', () => {
  const stats = { [D1]: day(3, 1) };
  const out = statsForDay(stats, D1);
  out.plays = 99;
  assert.equal(stats[D1].plays, 3);
});

test('serializeStats and parseStats round trip', () => {
  let stats = {};
  stats = recordMatch(stats, '2026-12-10', 12);
  stats = recordMatch(stats, D1, 30);
  stats = recordMatch(stats, D1, 4);
  const text = serializeStats(stats);
  assert.equal(typeof text, 'string');
  assert.deepEqual(parseStats(text), stats);
  assert.ok(text.length < 1024);
});

test('serializeStats never writes more than 8 dates', () => {
  const stats = {};
  for (let d = 1; d <= 12; d += 1) stats[`2026-12-${String(d).padStart(2, '0')}`] = day(1, 0);
  assert.equal(Object.keys(JSON.parse(serializeStats(stats))).length, STATS_KEEP_DAYS);
});
