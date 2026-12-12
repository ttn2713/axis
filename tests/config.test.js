import test from "node:test";
import assert from "node:assert/strict";
import {
  COST,
  MAX_HP,
  MELEE_DAMAGE,
  PLAYER_REVIVE_TIME,
  WAVE_INTERVAL,
} from "../src/config/constants.js";

test("wave interval is 40 seconds", () => {
  assert.equal(WAVE_INTERVAL, 40);
});

test("building costs are whole coin values in points", () => {
  for (const value of Object.values(COST)) {
    assert.equal(value % 100, 0);
    assert.ok(value > 0);
  }
});

test("player revive and tower-primary melee values are explicit", () => {
  assert.equal(PLAYER_REVIVE_TIME, 3);
  assert.equal(MELEE_DAMAGE, 2);
  assert.equal(MAX_HP, 10);
});
