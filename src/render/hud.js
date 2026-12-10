// Score bar below the playfield and the start / game over screens.
import { PLAYFIELD_WIDTH, PLAYFIELD_HEIGHT, HUD_HEIGHT } from '../game/config.js';
import { canRestart } from '../game/game.js';
import { roundedRect } from './background.js';

const FONT = 'system-ui, "Segoe UI", Arial, sans-serif';
const CENTER_X = PLAYFIELD_WIDTH / 2;

/** Score bar: "Pontos: N | Recorde: M" in the center and the sound state on the right. */
export function drawHud(ctx, state, soundOn) {
  ctx.fillStyle = '#34495e';
  ctx.fillRect(0, PLAYFIELD_HEIGHT, PLAYFIELD_WIDTH, HUD_HEIGHT);

  const middle = PLAYFIELD_HEIGHT + HUD_HEIGHT / 2;
  ctx.fillStyle = '#ffffff';
  ctx.textBaseline = 'middle';

  ctx.textAlign = 'center';
  ctx.font = `bold 22px ${FONT}`;
  ctx.fillText(`Pontos: ${state.score} | Recorde: ${state.highScore}`, CENTER_X, middle);

  ctx.textAlign = 'right';
  ctx.font = `14px ${FONT}`;
  ctx.fillText(`Som: ${soundOn ? 'ligado' : 'desligado'} (M)`, PLAYFIELD_WIDTH - 12, middle);
}

function drawPanel(ctx, y, height) {
  roundedRect(ctx, CENTER_X - 250, y, 500, height, 18);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(52, 73, 94, 0.8)';
  ctx.lineWidth = 3;
  ctx.stroke();
}

function line(ctx, text, y, font, color = '#1f2d3a') {
  ctx.fillStyle = color;
  ctx.font = font;
  ctx.fillText(text, CENTER_X, y);
}

function drawStartScreen(ctx) {
  drawPanel(ctx, 220, 160);
  line(ctx, 'Flappy Kiro', 272, `bold 48px ${FONT}`);
  line(ctx, 'Pressione ESPAÇO para começar', 335, `22px ${FONT}`);
}

function drawGameOverScreen(ctx, state) {
  drawPanel(ctx, 190, 250);
  line(ctx, 'Fim de jogo', 235, `bold 40px ${FONT}`);
  line(ctx, `Pontos: ${state.score}`, 290, `24px ${FONT}`);
  line(ctx, `Recorde: ${state.highScore}`, 325, `24px ${FONT}`);
  if (state.newRecord) line(ctx, 'Novo recorde!', 362, `bold 22px ${FONT}`, '#c0392b');
  if (canRestart(state)) {
    line(ctx, 'Pressione ESPAÇO para jogar de novo', 405, `20px ${FONT}`);
  }
}

/** Draws the screen for the current phase. The playing and dying phases have no overlay. */
export function drawOverlay(ctx, state) {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (state.phase === 'ready') drawStartScreen(ctx);
  else if (state.phase === 'gameover') drawGameOverScreen(ctx, state);
}
