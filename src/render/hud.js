// Score bar below the playfield and the start / game over screens.
import {
  PLAYFIELD_WIDTH, PLAYFIELD_HEIGHT, HUD_HEIGHT, STATS_REACH_SCORE,
} from '../game/config.js';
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

// Screens with the daily counters. The panel height is computed from the rows (same margins
// as the screens above: 45 px on top and 35 px at the bottom) and the panel is centered on the
// playfield. A row can be hidden and still keep its space, so the panel never changes size.
function drawStack(ctx, rows, padTop, padBottom) {
  const total = padTop + rows.slice(1).reduce((sum, row) => sum + row.before, 0) + padBottom;
  const top = PLAYFIELD_HEIGHT / 2 - total / 2;
  drawPanel(ctx, top, total);
  let y = top + padTop;
  rows.forEach((row, index) => {
    if (index > 0) y += row.before;
    if (!row.hidden) line(ctx, row.text, y, row.font, row.color);
  });
}

function counterRows(dayCounts) {
  return [
    { text: `Jogadas hoje: ${dayCounts.plays}`, font: `16px ${FONT}`, before: 40 },
    { text: `Chegaram a ${STATS_REACH_SCORE} pontos hoje: ${dayCounts.reached20}`, font: `16px ${FONT}`, before: 25 },
  ];
}

function drawStartScreenWithCounters(ctx, dayCounts) {
  drawStack(ctx, [
    { text: 'Flappy Kiro', font: `bold 48px ${FONT}`, before: 0 },
    { text: 'Pressione ESPAÇO para começar', font: `22px ${FONT}`, before: 63 },
    ...counterRows(dayCounts).map((row, i) => (i === 0 ? { ...row, before: 45 } : row)),
  ], 52, 35);
}

function drawGameOverScreenWithCounters(ctx, state, dayCounts) {
  drawStack(ctx, [
    { text: 'Fim de jogo', font: `bold 40px ${FONT}`, before: 0 },
    { text: `Pontos: ${state.score}`, font: `24px ${FONT}`, before: 55 },
    { text: `Recorde: ${state.highScore}`, font: `24px ${FONT}`, before: 35 },
    ...(state.newRecord
      ? [{ text: 'Novo recorde!', font: `bold 22px ${FONT}`, color: '#c0392b', before: 37 }]
      : []),
    ...counterRows(dayCounts),
    {
      text: 'Pressione ESPAÇO para jogar de novo', font: `20px ${FONT}`, before: 45, hidden: !canRestart(state),
    },
  ], 45, 35);
}

/** Draws the screen for the current phase. The playing and dying phases have no overlay.
 *  dayCounts is { plays, reached20 } for today. Without it the screens look as before. */
export function drawOverlay(ctx, state, dayCounts) {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (state.phase === 'ready') {
    if (dayCounts && dayCounts.plays > 0) drawStartScreenWithCounters(ctx, dayCounts);
    else drawStartScreen(ctx);
  } else if (state.phase === 'gameover') {
    if (dayCounts) drawGameOverScreenWithCounters(ctx, state, dayCounts);
    else drawGameOverScreen(ctx, state);
  }
}
