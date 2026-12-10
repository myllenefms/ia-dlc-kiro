// Sky background and slowly drifting clouds, drawn with the native canvas API.
import { PLAYFIELD_WIDTH, PLAYFIELD_HEIGHT } from '../game/config.js';

// Fixed cloud layout (x, y, width, height). Offsets only shift them horizontally.
const CLOUDS = [
  { x: 170, y: 95, w: 72, h: 46 },
  { x: 380, y: 210, w: 98, h: 42 },
  { x: 390, y: 240, w: 62, h: 42 },
  { x: 75, y: 305, w: 70, h: 46 },
  { x: 620, y: 100, w: 82, h: 50 },
  { x: 560, y: 430, w: 76, h: 44 },
  { x: 250, y: 500, w: 66, h: 40 },
  { x: 740, y: 330, w: 70, h: 44 },
];

/** Rounded rectangle path (does not depend on ctx.roundRect). */
export function roundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawCloud(ctx, x, cloud) {
  roundedRect(ctx, x, cloud.y, cloud.w, cloud.h, 14);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(120, 180, 215, 0.7)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

/** Draws the sky and the clouds. cloudOffset is in px and wraps around the playfield. */
export function drawBackground(ctx, cloudOffset) {
  const sky = ctx.createLinearGradient(0, 0, 0, PLAYFIELD_HEIGHT);
  sky.addColorStop(0, '#8fd5f5');
  sky.addColorStop(1, '#78c2e8');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, PLAYFIELD_WIDTH, PLAYFIELD_HEIGHT);

  for (const cloud of CLOUDS) {
    const x = (((cloud.x - cloudOffset) % PLAYFIELD_WIDTH) + PLAYFIELD_WIDTH) % PLAYFIELD_WIDTH;
    drawCloud(ctx, x, cloud);
    if (x + cloud.w > PLAYFIELD_WIDTH) drawCloud(ctx, x - PLAYFIELD_WIDTH, cloud);
  }
}
