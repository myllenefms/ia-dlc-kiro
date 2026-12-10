// Wall pairs: a green body with a darker cap on the end facing the gap.
import { PLAYFIELD_HEIGHT } from '../game/config.js';

const CAP_HEIGHT = 24;
const BODY_INSET = 4;
const BODY_COLOR = '#2e8b2e';
const BODY_BORDER = '#1f6b1f';
const CAP_COLOR = '#1b6b1b';
const CAP_BORDER = '#124d12';

function box(ctx, x, y, w, h, fill, border) {
  if (h <= 0) return;
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = border;
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
}

/** Draws every wall pair. The collision box is the full wall width (the cap width). */
export function drawWalls(ctx, walls) {
  for (const wall of walls) {
    const bodyX = wall.x + BODY_INSET;
    const bodyW = wall.width - 2 * BODY_INSET;

    // Top wall: body from the top edge, cap at the bottom end.
    box(ctx, bodyX, 0, bodyW, wall.gapTop - CAP_HEIGHT, BODY_COLOR, BODY_BORDER);
    box(ctx, wall.x, wall.gapTop - CAP_HEIGHT, wall.width, CAP_HEIGHT, CAP_COLOR, CAP_BORDER);

    // Bottom wall: cap at the top end, body down to the floor.
    box(ctx, wall.x, wall.gapBottom, wall.width, CAP_HEIGHT, CAP_COLOR, CAP_BORDER);
    box(
      ctx, bodyX, wall.gapBottom + CAP_HEIGHT, bodyW,
      PLAYFIELD_HEIGHT - wall.gapBottom - CAP_HEIGHT, BODY_COLOR, BODY_BORDER,
    );
  }
}
