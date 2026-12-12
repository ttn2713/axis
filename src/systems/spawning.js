import {
  BOSS_DAMAGE,
  BOSS_GRAB_INTERVAL,
  BOSS_HH,
  BOSS_HP,
  BOSS_HW,
  BOSS_REWARD,
  BOSS_SPEED,
  CRESCENT_HP,
  CRESCENT_RADIUS,
  CRESCENT_REWARD,
  MONSTER_HP,
  MONSTER_R,
  MONSTER_REWARD,
  PORTAL_VISIBLE_WIDTH,
  PORTAL_X,
  TRIANGLE_HH,
  TRIANGLE_HP,
  TRIANGLE_HW,
  TRIANGLE_REWARD,
  XP_BOSS,
  XP_CIRCLE,
  XP_CRESCENT,
  XP_TRIANGLE,
} from "../config/constants.js";

function spawnX(side, radius) {
  return side * (PORTAL_X - PORTAL_VISIBLE_WIDTH / 2 - radius + 0.15);
}

export function createEnemy(kind, { side, hpMult = 1, random = Math.random } = {}) {
  if (kind === "crescent") {
    const y = 3.2 + random() * 0.8;
    return {
      x: spawnX(side, CRESCENT_RADIUS),
      y,
      vx: 0,
      vy: 0,
      kb: 0,
      shape: "crescent",
      r: CRESCENT_RADIUS,
      halfW: CRESCENT_RADIUS,
      halfH: CRESCENT_RADIUS,
      collisionR: CRESCENT_RADIUS,
      hp: CRESCENT_HP * hpMult,
      maxHp: CRESCENT_HP * hpMult,
      reward: CRESCENT_REWARD,
      xp: XP_CRESCENT,
      damage: 0,
      flying: true,
      baseY: y,
      phase: random() * Math.PI * 2,
      bombTimer: 0,
      grounded: false,
      jumpCd: 99,
      flash: 0,
      age: 0,
      spawnT: 0,
      dead: false,
    };
  }

  const triangle = kind === "triangle";
  const baseHp = triangle ? TRIANGLE_HP : MONSTER_HP;
  return {
    x: spawnX(side, triangle ? TRIANGLE_HW : MONSTER_R),
    y: triangle ? 1.5 : 1.2,
    vx: 0,
    vy: -0.3,
    kb: 0,
    shape: triangle ? "triangle" : "circle",
    r: triangle ? 0 : MONSTER_R,
    halfW: triangle ? TRIANGLE_HW : MONSTER_R,
    halfH: triangle ? TRIANGLE_HH : MONSTER_R,
    collisionR: triangle ? TRIANGLE_HW : MONSTER_R,
    hp: baseHp * hpMult,
    maxHp: baseHp * hpMult,
    reward: triangle ? TRIANGLE_REWARD : MONSTER_REWARD,
    xp: triangle ? XP_TRIANGLE : XP_CIRCLE,
    damage: 1,
    grounded: false,
    jumpCd: 0.8 + random() * 0.8,
    flash: 0,
    age: 0,
    spawnT: 0,
    dead: false,
  };
}

export function createBoss() {
  return {
    x: -PORTAL_X + 0.25,
    y: BOSS_HH + 0.2,
    vx: 0,
    vy: -0.2,
    kb: 0,
    shape: "diamond",
    r: 0,
    halfW: BOSS_HW,
    halfH: BOSS_HH,
    collisionR: BOSS_HW,
    hp: BOSS_HP,
    maxHp: BOSS_HP,
    reward: BOSS_REWARD,
    xp: XP_BOSS,
    damage: BOSS_DAMAGE,
    speed: BOSS_SPEED,
    grounded: false,
    jumpCd: 99,
    flash: 0,
    age: 0,
    spawnT: 0,
    dead: false,
    boss: true,
    attackState: "idle",
    attackTimer: 2,
    warningTimer: 0,
    warnEquation: null,
    warnLine: null,
    lockedLine: null,
    beam: null,
    attacking: false,
    grabTimer: BOSS_GRAB_INTERVAL,
    grab: null,
    mouthTimer: 0,
  };
}

export function createSpawn(kind, options) {
  return kind === "boss" ? createBoss() : createEnemy(kind, options);
}
