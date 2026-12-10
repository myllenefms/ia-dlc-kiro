// Game constants. Units: px and seconds. The Y axis grows downward.
// Physics constants (GRAVITY, FLAP_VELOCITY, MAX_FALL_SPEED) live in physics.js.

// Canvas layout: the playfield sits above a score bar (HUD).
export const PLAYFIELD_WIDTH = 800;
export const PLAYFIELD_HEIGHT = 600;
export const HUD_HEIGHT = 50;

// Ghosty: fixed horizontal center, drawn size and collision box (70% of the sprite).
export const GHOST_X = 200;
export const GHOST_START_Y = 300;
export const GHOST_WIDTH = 34;
export const GHOST_HEIGHT = 41;
export const HITBOX_SCALE = 0.7;
export const HITBOX_WIDTH = GHOST_WIDTH * HITBOX_SCALE;
export const HITBOX_HEIGHT = GHOST_HEIGHT * HITBOX_SCALE;

// Walls: every gap has the same size; spacing is measured start to start.
export const GAP_SIZE = 160;
export const MIN_MARGIN = 40;
export const WALL_WIDTH = 60;
export const WALL_SPACING = 260;
export const FIRST_WALL_X = 800;

export const WALL_CONFIG = Object.freeze({
  gapSize: GAP_SIZE,
  minMargin: MIN_MARGIN,
  playfieldHeight: PLAYFIELD_HEIGHT,
  width: WALL_WIDTH,
});

// Difficulty: scroll speed grows in steps with the score, up to a maximum.
export const BASE_SPEED = 140;
export const SPEED_STEP = 10;
export const SPEED_STEP_EVERY = 5;
export const MAX_SPEED = 220;

// Timing.
export const MAX_DT = 0.05;
export const RESTART_LOCK = 1.0;

// Persistence (the storage access itself lives in main.js).
export const MAX_STORED_SCORE = 999999;
export const HIGH_SCORE_KEY = 'flappyKiro.highScore';
export const SOUND_KEY = 'flappyKiro.soundOn';
