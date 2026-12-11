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

// Moving obstacles: from MOVE_TRIGGER_SCORE on, some wall pairs move their gap up and down.
// The gap keeps its size (GAP_SIZE) and gapTop always stays inside [GAP_TOP_MIN, GAP_TOP_MAX].
export const MOVE_TRIGGER_SCORE = 2;
export const MOVE_CHANCE = 0.4;                 // chance that a pair becomes a moving pair
export const MOVE_AMPLITUDE = 90;               // px, for each side of the drawn position
export const MOVE_PERIOD = 3;                   // s, one full up-and-down cycle
export const GAP_TOP_MIN = MIN_MARGIN;
export const GAP_TOP_MAX = PLAYFIELD_HEIGHT - MIN_MARGIN - GAP_SIZE;
export const GAP_SNAP = 16;                     // gapTop is a multiple of 1/16 px (keeps the gap size exact)

// Timing.
export const MAX_DT = 0.05;
export const RESTART_LOCK = 1.0;

// Persistence (the storage access itself lives in main.js).
export const MAX_STORED_SCORE = 999999;
export const HIGH_SCORE_KEY = 'flappyKiro.highScore';
export const SOUND_KEY = 'flappyKiro.soundOn';

// Daily counters: plays and matches that reach STATS_REACH_SCORE, kept per local date for
// STATS_KEEP_DAYS days. Stored by main.js under STATS_KEY; src/game/stats.js only validates and sums.
export const STATS_REACH_SCORE = 20;
export const STATS_KEEP_DAYS = 8;
export const MAX_STORED_COUNT = 99999;
export const STATS_KEY = 'flappyKiro.dailyStats';
