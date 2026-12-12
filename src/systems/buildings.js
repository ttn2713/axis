import { COST, HEAL_INTERVAL } from "../config/constants.js";

export function createPlatform({ id, x, y, now = performance.now() }) {
  return {
    id,
    type: "platform",
    x,
    y,
    cost: COST.platform,
    built: false,
    progress: 0,
    startedAt: now,
    supportId: null,
  };
}

export function createHealer({ id, x, y, supportId, now = performance.now() }) {
  return {
    id,
    type: "healer",
    x,
    y,
    cost: COST.healer,
    built: false,
    progress: 0,
    startedAt: now,
    supportId,
    configured: true,
    healTimer: HEAL_INTERVAL,
    pulse: 0,
  };
}

export function createTower({ id, x, y, supportId, now = performance.now() }) {
  return {
    id,
    type: "tower",
    x,
    y,
    cost: COST.tower,
    built: false,
    progress: 0,
    startedAt: now,
    supportId,
    configured: false,
    equationSource: null,
    equationFn: null,
    direction: 1,
    pathStartX: null,
    pathStartY: null,
    cooldown: 0.25,
    angle: -0.12,
    recoil: 0,
    level: 1,
  };
}

export function createFireball({ id, x, y, supportId, now = performance.now() }) {
  return {
    id,
    type: "fireball",
    x,
    y,
    cost: COST.fireball,
    built: false,
    progress: 0,
    startedAt: now,
    supportId,
    configured: false,
    equationSource: null,
    equationFn: null,
    direction: 1,
    pathStartX: null,
    pathStartY: null,
    impactX: null,
    cooldown: 0.5,
    angle: Math.PI,
    recoil: 0,
    level: 1,
  };
}

export function createBuilding(options) {
  switch (options.type) {
    case "platform":
      return createPlatform(options);
    case "healer":
      return createHealer(options);
    case "fireball":
      return createFireball(options);
    case "tower":
      return createTower(options);
    default:
      throw new Error(`unknown building type: ${options.type}`);
  }
}
