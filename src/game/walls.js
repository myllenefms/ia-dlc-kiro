// Wall lifecycle: scrolling, spawning, removal, collision rectangles and scoring.
// Pure functions: every function returns new objects and never mutates its input.
import {
  PLAYFIELD_WIDTH, PLAYFIELD_HEIGHT, WALL_SPACING, FIRST_WALL_X, WALL_CONFIG,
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
