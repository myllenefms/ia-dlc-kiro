// Pure domain logic: no DOM, no canvas, no Math.random. Units: px and seconds.
export const GRAVITY = 1400;          // px/s²
export const FLAP_VELOCITY = -420;    // px/s (negative = up)
export const MAX_FALL_SPEED = 700;    // px/s

/** Advances Ghosty by dt seconds. Returns a new object; never mutates the input. */
export function stepGhost(ghost, dt, flapRequested) {
  const vy = flapRequested
    ? FLAP_VELOCITY
    : Math.min(ghost.vy + GRAVITY * dt, MAX_FALL_SPEED);
  return { ...ghost, vy, y: ghost.y + vy * dt };
}

/** Axis-aligned bounding-box overlap. Boxes are { x, y, w, h }. */
export function intersects(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

/** Creates a wall pair at x with a gap of fixed size at a random height.
 *  rng is injected (returns [0, 1)) so tests are deterministic. */
export function createWallPair(x, rng, { gapSize, minMargin, playfieldHeight, width }) {
  const range = playfieldHeight - 2 * minMargin - gapSize;
  const gapTop = minMargin + Math.floor(rng() * (range + 1));
  return {
    x, width, gapTop, gapBottom: gapTop + gapSize, scored: false,
  };
}
