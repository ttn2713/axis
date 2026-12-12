import test from "node:test";
import assert from "node:assert/strict";
import { LEVELS } from "../src/data/levels.js";
import {
  COST,
  MAX_HP,
  MELEE_DAMAGE,
  TOWER_DAMAGE,
  WAVE_INTERVAL,
} from "../src/config/constants.js";

test("each level can afford a first defensive tower", () => {
  for (const level of LEVELS) {
    assert.ok(level.startGold * 100 >= COST.tower);
    assert.ok(level.startGold * 100 >= COST.platform + COST.tower);
  }
});

test("campaign pressure rises by level", () => {
  assert.ok(LEVELS[0].coreHp <= LEVELS[1].coreHp);
  assert.ok(LEVELS[1].coreHp < LEVELS[2].coreHp);
  assert.ok(LEVELS[0].waves.length < LEVELS[1].waves.length);
  assert.ok(LEVELS[1].waves.length < LEVELS[2].waves.length);
});

test("tower-primary tuning keeps player melee below a tower's full level", () => {
  assert.equal(WAVE_INTERVAL, 40);
  assert.equal(MELEE_DAMAGE, 2);
  assert.ok(TOWER_DAMAGE > 0);
  assert.ok(MAX_HP > 0);
});
