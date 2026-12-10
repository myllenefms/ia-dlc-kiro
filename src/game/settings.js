// Validation of values read from localStorage. The stored text is untrusted input.
// These functions only receive text; the storage access itself lives in main.js.
import { MAX_STORED_SCORE } from './config.js';

/** Returns a non-negative integer. Anything that is not plain decimal digits,
 *  or is above MAX_STORED_SCORE, becomes 0. */
export function parseHighScore(text) {
  if (typeof text !== 'string' || !/^\d+$/.test(text)) return 0;
  const value = Number(text);
  return value <= MAX_STORED_SCORE ? value : 0;
}

/** Sound is on unless the stored value is exactly '0'. */
export function parseSoundSetting(text) {
  return text !== '0';
}
