// Daily counters. Pure functions: no DOM, no storage and no clock. The date comes in as text
// (YYYY-MM-DD, the local date, built by main.js) and the stored text is untrusted input.
//
// Shape: { "2026-12-11": { plays: 3, reached20: 1 }, ... } with at most STATS_KEEP_DAYS dates.
import { STATS_REACH_SCORE, STATS_KEEP_DAYS, MAX_STORED_COUNT } from './config.js';

const DATE_PATTERN = /^\d{4}-(\d{2})-(\d{2})$/;

/** True for YYYY-MM-DD with a month from 01 to 12 and a day from 01 to 31. */
export function isValidDate(text) {
  if (typeof text !== 'string') return false;
  const match = DATE_PATTERN.exec(text);
  if (!match) return false;
  const month = Number(match[1]);
  const day = Number(match[2]);
  return month >= 1 && month <= 12 && day >= 1 && day <= 31;
}

function isCount(value) {
  return Number.isInteger(value) && value >= 0 && value <= MAX_STORED_COUNT;
}

/** Keeps only the STATS_KEEP_DAYS most recent dates (YYYY-MM-DD sorts like a calendar). */
function prune(stats) {
  const result = {};
  for (const date of Object.keys(stats).sort().slice(-STATS_KEEP_DAYS)) result[date] = stats[date];
  return result;
}

/** Reads the stored text. Anything unexpected is dropped: bad JSON gives {}, and a bad entry
 *  never removes the good ones next to it. Returns a new object. */
export function parseStats(text) {
  if (typeof text !== 'string') return {};
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    return {};
  }
  if (data === null || typeof data !== 'object' || Array.isArray(data)) return {};
  const clean = {};
  for (const [date, entry] of Object.entries(data)) {
    if (!isValidDate(date) || entry === null || typeof entry !== 'object' || Array.isArray(entry)) continue;
    const { plays, reached20 } = entry;
    if (isCount(plays) && isCount(reached20) && reached20 <= plays) clean[date] = { plays, reached20 };
  }
  return prune(clean);
}

/** Adds one finished match to the day. A score of STATS_REACH_SCORE or more also counts as
 *  "reached 20". Invalid date or score returns stats unchanged. Returns a new object otherwise. */
export function recordMatch(stats, date, finalScore) {
  if (!isValidDate(date) || typeof finalScore !== 'number' || !Number.isFinite(finalScore)) return stats;
  const day = stats[date] ?? { plays: 0, reached20: 0 };
  const plays = Math.min(MAX_STORED_COUNT, day.plays + 1);
  const reached = Math.min(plays, day.reached20 + (finalScore >= STATS_REACH_SCORE ? 1 : 0));
  return prune({ ...stats, [date]: { plays, reached20: reached } });
}

/** The two numbers shown on screen for one day (zeros when the day has no matches). */
export function statsForDay(stats, date) {
  const day = isValidDate(date) ? stats[date] : undefined;
  return day ? { plays: day.plays, reached20: day.reached20 } : { plays: 0, reached20: 0 };
}

/** The text main.js stores. */
export function serializeStats(stats) {
  return JSON.stringify(prune(stats));
}
