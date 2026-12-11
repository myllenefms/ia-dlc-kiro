// Game state machine and per-frame simulation step.
// Pure logic: no DOM, no storage, no audio, no Math.random. The rng is injected.
//
// Phases: 'ready' -> 'playing' -> 'dying' -> 'gameover' -> 'playing' (restart).
// update() returns { state, events }; events tell main.js what to play or save.
import {
  GHOST_X, GHOST_START_Y, HITBOX_WIDTH, HITBOX_HEIGHT, PLAYFIELD_HEIGHT, MAX_DT, RESTART_LOCK,
  MOVE_TRIGGER_SCORE,
} from './config.js';
import { stepGhost, intersects } from './physics.js';
import {
  scrollWalls, spawnWalls, removeOffscreen, wallRects, markScored, decideMotion, advanceMotion,
} from './walls.js';
import { scrollSpeed } from './difficulty.js';

const FLOOR_Y = PLAYFIELD_HEIGHT - HITBOX_HEIGHT / 2; // lowest Ghosty center (box on the floor)
const CEILING_Y = HITBOX_HEIGHT / 2;                  // highest Ghosty center (box on the top)

/** Ghosty's collision box. The horizontal position is fixed. */
export function ghostHitbox(ghost) {
  return {
    x: GHOST_X - HITBOX_WIDTH / 2,
    y: ghost.y - HITBOX_HEIGHT / 2,
    w: HITBOX_WIDTH,
    h: HITBOX_HEIGHT,
  };
}

/** State shown on the start screen. highScore must already be validated. */
export function createInitialState(highScore = 0) {
  return {
    phase: 'ready',
    ghost: { y: GHOST_START_Y, vy: 0 },
    walls: [],
    score: 0,
    highScore,
    newRecord: false,
    sinceCrash: 0,
  };
}

/** Starts (or restarts) a match. The high score is kept. */
export function startGame(state, rng) {
  return {
    ...state,
    phase: 'playing',
    ghost: { y: GHOST_START_Y, vy: 0 },
    walls: spawnWalls([], rng),
    score: 0,
    newRecord: false,
    sinceCrash: 0,
  };
}

/** True when the game over screen may accept a restart. */
export function canRestart(state) {
  return state.phase === 'gameover' && state.sinceCrash >= RESTART_LOCK;
}

/** Non-finite or non-positive dt becomes 0; large dt is capped at MAX_DT. */
function safeDt(dt) {
  return Number.isFinite(dt) && dt > 0 ? Math.min(dt, MAX_DT) : 0;
}

function hasCrashed(box, walls) {
  if (box.y < 0) return true;                              // top
  if (box.y + box.h > PLAYFIELD_HEIGHT) return true;       // floor
  return walls.some((wall) => wallRects(wall).some((rect) => intersects(box, rect)));
}

function updatePlaying(state, dt, flap, rng) {
  const events = [];

  let walls = scrollWalls(state.walls, scrollSpeed(state.score) * dt);
  walls = spawnWalls(walls, rng);
  // From MOVE_TRIGGER_SCORE on (score at the start of the frame), some pairs move their gap.
  if (state.score >= MOVE_TRIGGER_SCORE) walls = advanceMotion(decideMotion(walls, rng), dt);
  walls = removeOffscreen(walls);

  const ghost = stepGhost(state.ghost, dt, flap);
  if (flap) events.push('flap');

  const box = ghostHitbox(ghost);
  const scored = markScored(walls, box.x);
  const score = state.score + scored.gained;
  const beatRecord = score > state.highScore;

  const next = {
    ...state,
    walls: scored.walls,
    ghost,
    score,
    highScore: beatRecord ? score : state.highScore,
    newRecord: state.newRecord || beatRecord,
  };

  if (!hasCrashed(box, scored.walls)) return { state: next, events };

  events.push('gameOver');
  return {
    state: {
      ...next,
      phase: 'dying',
      sinceCrash: 0,
      ghost: { y: Math.min(Math.max(ghost.y, CEILING_Y), FLOOR_Y), vy: 0 },
    },
    events,
  };
}

function updateDying(state, dt) {
  const ghost = stepGhost(state.ghost, dt, false);
  const sinceCrash = state.sinceCrash + dt;
  if (ghost.y >= FLOOR_Y) {
    return { ...state, phase: 'gameover', ghost: { y: FLOOR_Y, vy: 0 }, sinceCrash };
  }
  return { ...state, ghost, sinceCrash };
}

function updateGameOver(state, dt, flap, rng) {
  const sinceCrash = state.sinceCrash + dt;
  if (flap && sinceCrash >= RESTART_LOCK) return startGame(state, rng);
  return { ...state, sinceCrash };
}

/** Advances the game by dt seconds. input is { flap: boolean }. Never mutates state. */
export function update(state, dt, input, rng) {
  const step = safeDt(dt);
  const flap = Boolean(input && input.flap);
  switch (state.phase) {
    case 'ready':
      return { state: flap ? startGame(state, rng) : state, events: [] };
    case 'playing':
      return updatePlaying(state, step, flap, rng);
    case 'dying':
      return { state: updateDying(state, step), events: [] };
    case 'gameover':
      return { state: updateGameOver(state, step, flap, rng), events: [] };
    default:
      return { state, events: [] };
  }
}
