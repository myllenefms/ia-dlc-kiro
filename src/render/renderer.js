// Draws one frame from the game state. Reads the state and never changes it.
import { PLAYFIELD_WIDTH, PLAYFIELD_HEIGHT, HUD_HEIGHT } from '../game/config.js';
import { drawBackground } from './background.js';
import { drawWalls } from './walls.js';
import { drawGhost } from './ghost.js';
import { drawHud, drawOverlay } from './hud.js';

const CLOUD_SPEED = 20; // px/s, only while a match is running

/** Creates the renderer. view is { dt, soundOn } on each render call. */
export function createRenderer(ctx, { ghostImage }) {
  let cloudOffset = 0; // visual-only state

  return {
    render(state, { dt, soundOn, dayCounts }) {
      if (state.phase === 'playing') {
        cloudOffset = (cloudOffset + CLOUD_SPEED * dt) % PLAYFIELD_WIDTH;
      }
      ctx.clearRect(0, 0, PLAYFIELD_WIDTH, PLAYFIELD_HEIGHT + HUD_HEIGHT);
      const onStartScreen = state.phase === 'ready';
      drawBackground(ctx, cloudOffset);
      drawWalls(ctx, state.walls);
      if (!onStartScreen) drawGhost(ctx, state.ghost, ghostImage);
      drawHud(ctx, state, soundOn);
      drawOverlay(ctx, state, dayCounts);
      // On the start screen the panel would cover Ghosty, so he is drawn on top of it.
      if (onStartScreen) drawGhost(ctx, state.ghost, ghostImage);
    },
  };
}
