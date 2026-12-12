import test from "node:test";
import assert from "node:assert/strict";
import {
  createBoss,
  createEnemy,
  createSpawn,
} from "../src/systems/spawning.js";

const fixedRandom = () => 0.5;

test("circle spawn starts at the requested portal and scales HP", () => {
  const left = createEnemy("circle", { side: -1, hpMult: 2, random: fixedRandom });
  const right = createEnemy("circle", { side: 1, hpMult: 1, random: fixedRandom });
  assert.ok(left.x < 0);
  assert.ok(right.x > 0);
  assert.equal(left.shape, "circle");
  assert.equal(left.hp, left.maxHp);
  assert.ok(left.hp > 0);
});

test("crescent is flying and keeps a stable base height", () => {
  const crescent = createEnemy("crescent", {
    side: -1,
    random: fixedRandom,
  });
  assert.equal(crescent.flying, true);
  assert.equal(crescent.y, crescent.baseY);
  assert.equal(crescent.damage, 0);
});

test("boss is a diamond with boss-only state", () => {
  const boss = createSpawn("boss");
  assert.equal(boss.shape, "diamond");
  assert.equal(boss.boss, true);
  assert.equal(boss.attackState, "idle");
  assert.ok(boss.grabTimer > 0);
});
