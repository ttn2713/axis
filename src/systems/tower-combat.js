import {
  TOWER_DAMAGE,
  TOWER_FIRE_INTERVAL,
  TOWER_L2_DAMAGE,
  TOWER_L2_FIRE_INTERVAL,
  WORLD_TOP,
} from "../config/constants.js";

export function towerDamage(level) {
  return level >= 2 ? TOWER_L2_DAMAGE : TOWER_DAMAGE;
}

export function towerFireInterval(level) {
  return level >= 2 ? TOWER_L2_FIRE_INTERVAL : TOWER_FIRE_INTERVAL;
}

export function selectTowerTarget(building, monsters) {
  if (!building.equationFn) return null;
  const anchorY = building.y + 0.5;
  let best = null;
  let bestDistance = Infinity;
  for (const monster of monsters) {
    if (monster.dead || monster.spawnT < 0.18) continue;
    const pathY = building.equationFn(monster.x);
    if (!Number.isFinite(pathY) || pathY < 0 || pathY > WORLD_TOP) continue;
    const tolerance = monster.shape === "triangle" ? 0.9 : 0.58;
    if (Math.abs(monster.y - pathY) > tolerance) continue;
    const distance = Math.hypot(monster.x - building.x, monster.y - anchorY);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = monster;
    }
  }
  return best;
}
