// Ghosty: the sprite from assets/ghosty.png, with a simple fallback while it loads.
import { GHOST_X, GHOST_WIDTH, GHOST_HEIGHT } from '../game/config.js';

function drawFallback(ctx, cx, cy) {
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(cx, cy, GHOST_WIDTH / 2, GHOST_HEIGHT / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#111111';
  ctx.beginPath();
  ctx.arc(cx - 5, cy - 4, 2, 0, Math.PI * 2);
  ctx.arc(cx + 5, cy - 4, 2, 0, Math.PI * 2);
  ctx.fill();
}

/** Draws Ghosty centered at (GHOST_X, ghost.y). */
export function drawGhost(ctx, ghost, image) {
  const ready = image && image.complete && image.naturalWidth > 0;
  if (!ready) {
    drawFallback(ctx, GHOST_X, ghost.y);
    return;
  }
  ctx.drawImage(
    image, GHOST_X - GHOST_WIDTH / 2, ghost.y - GHOST_HEIGHT / 2, GHOST_WIDTH, GHOST_HEIGHT,
  );
}
