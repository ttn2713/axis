import {
  FIREBALL_RANGE_AREA,
  FIREBALL_RANGE_SCAN,
  FIREBALL_TOWER_H,
  FIREBALL_TOWER_W,
  WORLD_LEFT,
  WORLD_RIGHT,
} from "../config/constants.js";

function analyzeFireballRange(building) {
  if (!building.equationFn) return null;
  const fn = building.equationFn;
  const step = 0.05;
  let left = Infinity;
  let right = -Infinity;
  let maxY = 0;
  for (let x = -FIREBALL_RANGE_SCAN; x <= FIREBALL_RANGE_SCAN; x += step) {
    const y = fn(x);
    if (!Number.isFinite(y) || y <= 0.02) continue;
    left = Math.min(left, x);
    right = Math.max(right, x);
    maxY = Math.max(maxY, y);
  }
  if (!Number.isFinite(left) || !Number.isFinite(right)) return null;
  if (maxY <= 0.02 || right <= left) return null;

  const width = right - left;
  const height = maxY;
  const area = width * height;
  const atTower = fn(0);
  const towerInside =
    Number.isFinite(atTower) &&
    atTower >= FIREBALL_TOWER_H - 0.02 &&
    left <= 0 &&
    right >= 0;
  return {
    left,
    right,
    maxY,
    width,
    height,
    area,
    towerInside,
    valid: towerInside && area <= FIREBALL_RANGE_AREA,
  };
}

function fireballBoundary(fn, x) {
  const y = fn(x);
  if (!Number.isFinite(y)) return 0;
  return Math.max(0, y);
}

function fireballRangeHasArea(fn, building) {
  const probe = { ...building, equationFn: fn };
  return Boolean(analyzeFireballRange(probe)?.valid);
}

function pointInFireballRange(building, fn, x, y, range = null) {
  const area = range || analyzeFireballRange({ ...building, equationFn: fn });
  if (!area || !area.valid) return false;
  const localX = x - building.x;
  const localY = y - building.y;
  if (localX < area.left || localX > area.right) return false;
  if (localY <= 0 || localY > area.maxY) return false;
  const limit = fn(localX);
  return Number.isFinite(limit) && localY <= limit;
}

function defenseVolume(building) {
  const halfWidth = building.type === "fireball" ? FIREBALL_TOWER_W / 2 : 0.5;
  return {
    left: building.x - halfWidth,
    right: building.x + halfWidth,
    bottom: building.y,
    top: building.y + 1,
  };
}

function findPathIntersection(fn, volume, direction) {
  let best = null;
  const samples = 240;
  for (let i = 0; i <= samples; i += 1) {
    const x = volume.left + ((volume.right - volume.left) * i) / samples;
    const y = fn(x);
    if (!Number.isFinite(y) || y < volume.bottom - 0.015 || y > volume.top + 0.015) continue;
    if (!best || (direction > 0 ? x > best.x : x < best.x)) {
      best = { x, y };
    }
  }
  return best;
}

export {
  analyzeFireballRange,
  fireballBoundary,
  fireballRangeHasArea,
  pointInFireballRange,
  defenseVolume,
  findPathIntersection,
};
