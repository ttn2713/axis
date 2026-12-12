import {
  COLORS,
  WORLD_BOTTOM,
  WORLD_LEFT,
  WORLD_RIGHT,
  WORLD_TOP,
} from "../config/constants.js";

export function drawArenaWorld(ctx, view, scale) {
  const px = (value) => value / scale;
  drawGrid(ctx, view, px);
  drawAxes(ctx, view, px);
  drawWorldBoundary(ctx, px);
}

function drawGrid(ctx, view, px) {
  const startX = Math.floor(view.left);
  const endX = Math.ceil(view.right);

  for (let x = startX; x <= endX; x += 1) {
    if (x === 0) continue;
    const major = x % 4 === 0;
    ctx.strokeStyle = major ? COLORS.gridMajor : COLORS.grid;
    ctx.lineWidth = px(major ? 1 : 0.8);
    ctx.beginPath();
    ctx.moveTo(x, view.bottom);
    ctx.lineTo(x, view.top);
    ctx.stroke();
  }

  for (let y = Math.floor(view.bottom); y <= Math.ceil(view.top); y += 1) {
    if (y === 0) continue;
    const major = y % 4 === 0;
    ctx.strokeStyle = major ? COLORS.gridMajor : COLORS.grid;
    ctx.lineWidth = px(major ? 1 : 0.8);
    ctx.beginPath();
    ctx.moveTo(view.left, y);
    ctx.lineTo(view.right, y);
    ctx.stroke();
  }
}

function drawAxes(ctx, view, px) {
  ctx.strokeStyle = COLORS.red;
  ctx.lineWidth = px(2.15);
  ctx.lineCap = "butt";
  ctx.beginPath();
  ctx.moveTo(view.left, 0);
  ctx.lineTo(view.right, 0);
  ctx.stroke();

  ctx.strokeStyle = COLORS.blue;
  ctx.beginPath();
  ctx.moveTo(0, view.bottom);
  ctx.lineTo(0, view.top);
  ctx.stroke();

  ctx.fillStyle = COLORS.red;
  const arrowX = view.right - 0.18;
  ctx.beginPath();
  ctx.moveTo(arrowX + 0.18, 0);
  ctx.lineTo(arrowX - 0.12, 0.16);
  ctx.lineTo(arrowX - 0.12, -0.16);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = COLORS.blue;
  const arrowY = view.top - 0.18;
  ctx.beginPath();
  ctx.moveTo(0, arrowY + 0.18);
  ctx.lineTo(-0.16, arrowY - 0.12);
  ctx.lineTo(0.16, arrowY - 0.12);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "rgba(11,11,11,0.16)";
  ctx.lineWidth = px(1);
  for (let x = Math.floor(view.left); x <= Math.ceil(view.right); x += 1) {
    if (x === 0) continue;
    const size = x % 2 === 0 ? 0.1 : 0.055;
    ctx.beginPath();
    ctx.moveTo(x, -size);
    ctx.lineTo(x, size);
    ctx.stroke();
  }
  for (let y = Math.floor(view.bottom); y <= Math.ceil(view.top); y += 1) {
    if (y === 0) continue;
    const size = y % 2 === 0 ? 0.1 : 0.055;
    ctx.beginPath();
    ctx.moveTo(-size, y);
    ctx.lineTo(size, y);
    ctx.stroke();
  }
}

function drawWorldBoundary(ctx, px) {
  ctx.save();
  ctx.strokeStyle = "rgba(11,11,11,0.11)";
  ctx.lineWidth = px(1);
  ctx.setLineDash([px(4), px(5)]);
  ctx.strokeRect(
    WORLD_LEFT,
    WORLD_BOTTOM,
    WORLD_RIGHT - WORLD_LEFT,
    WORLD_TOP - WORLD_BOTTOM
  );
  ctx.setLineDash([]);
  ctx.restore();
}
