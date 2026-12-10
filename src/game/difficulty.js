// Difficulty: the scroll speed grows in steps with the score, up to a maximum.
// The gap size and the wall spacing never change.
import {
  BASE_SPEED, SPEED_STEP, SPEED_STEP_EVERY, MAX_SPEED,
} from './config.js';

/** Scroll speed in px/s for a given score. Invalid scores use the base speed. */
export function scrollSpeed(score) {
  const safe = Number.isFinite(score) && score > 0 ? Math.floor(score) : 0;
  return Math.min(MAX_SPEED, BASE_SPEED + SPEED_STEP * Math.floor(safe / SPEED_STEP_EVERY));
}
