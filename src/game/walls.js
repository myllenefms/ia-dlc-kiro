// Wall lifecycle: scrolling, spawning, removal, collision rectangles and scoring.
// Pure functions: every function returns new objects and never mutates its input.
import {
  PLAYFIELD_WIDTH, PLAYFIELD_HEIGHT, WALL_SPACING, FIRST_WALL_X, WALL_CONFIG, GAP_SIZE,
  MOVE_CHANCE, MOVE_AMPLITUDE, MOVE_PERIOD, GAP_TOP_MIN, GAP_TOP_MAX, GAP_SNAP,
} from './config.js';
import { createWallPair } from './physics.js';

/** Moves every wall pair dx pixels to the left. */
export function scrollWalls(walls, dx) {
  return walls.map((wall) => ({ ...wall, x: wall.x - dx }));
}

/** Adds pairs on the right edge so the spacing between pairs is always WALL_SPACING.
 *  An empty list starts with a pair at FIRST_WALL_X. rng is injected. */
export function spawnWalls(walls, rng) {
  const result = [...walls];
  if (result.length === 0) result.push(createWallPair(FIRST_WALL_X, rng, WALL_CONFIG));
  while (result[result.length - 1].x <= PLAYFIELD_WIDTH - WALL_SPACING) {
    const last = result[result.length - 1];
    result.push(createWallPair(last.x + WALL_SPACING, rng, WALL_CONFIG));
  }
  return result;
}

/** Drops pairs that are completely outside the playfield on the left. */
export function removeOffscreen(walls) {
  return walls.filter((wall) => wall.x + wall.width >= 0);
}

/** Returns the two collision boxes of a pair: the top wall and the bottom wall. */
export function wallRects(wall) {
  return [
    { x: wall.x, y: 0, w: wall.width, h: wall.gapTop },
    { x: wall.x, y: wall.gapBottom, w: wall.width, h: PLAYFIELD_HEIGHT - wall.gapBottom },
  ];
}

/** Marks pairs whose right edge is behind hitboxLeft as scored.
 *  Returns the new list and how many points were gained (each pair scores once). */
export function markScored(walls, hitboxLeft) {
  let gained = 0;
  const result = walls.map((wall) => {
    if (!wall.scored && wall.x + wall.width < hitboxLeft) {
      gained += 1;
      return { ...wall, scored: true };
    }
    return wall;
  });
  return { walls: result, gained };
}

/** Decides, once per pair, whether it becomes a moving pair. Pairs that were already
 *  decided or already passed are left alone. Uses one rng() per pair, plus one more
 *  for each pair that turns out to move (to pick the first direction), left to right. */
export function decideMotion(walls, rng) {
  return walls.map((wall) => {
    if (wall.decided || wall.scored) return wall;
    if (!(rng() < MOVE_CHANCE)) return { ...wall, decided: true, moving: false };
    const dir = rng() < 0.5 ? 1 : -1; // 1 = moves down first, -1 = moves up first
    return {
      ...wall, decided: true, moving: true, baseTop: wall.gapTop, dir, moveT: 0,
    };
  });
}

/** Vertical offset (px) of the gap for a moving pair: a sine wave around baseTop.
 *  The amplitude shrinks on the side that has less than MOVE_AMPLITUDE of room, so
 *  gapTop never leaves [GAP_TOP_MIN, GAP_TOP_MAX]. moveT is in seconds. */
export function gapOffset(baseTop, dir, moveT) {
  const s = Math.sin((2 * Math.PI * moveT) / MOVE_PERIOD);
  const roomDir = dir === 1 ? GAP_TOP_MAX - baseTop : baseTop - GAP_TOP_MIN;
  const roomOpposite = dir === 1 ? baseTop - GAP_TOP_MIN : GAP_TOP_MAX - baseTop;
  const amplitude = Math.min(MOVE_AMPLITUDE, Math.max(0, s >= 0 ? roomDir : roomOpposite));
  return dir * s * amplitude;
}

/** Advances the motion clock of every moving pair by dt seconds and recomputes its gap.
 *  gapTop is a multiple of 1/GAP_SNAP px, so gapBottom - gapTop is exactly GAP_SIZE. */
export function advanceMotion(walls, dt) {
  return walls.map((wall) => {
    if (!wall.moving) return wall;
    const moveT = (wall.moveT + dt) % MOVE_PERIOD;
    const snapped = Math.round((wall.baseTop + gapOffset(wall.baseTop, wall.dir, moveT)) * GAP_SNAP) / GAP_SNAP;
    const gapTop = Math.min(GAP_TOP_MAX, Math.max(GAP_TOP_MIN, snapped));
    return {
      ...wall, moveT, gapTop, gapBottom: gapTop + GAP_SIZE,
    };
  });
}
