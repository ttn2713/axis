import test from "node:test";
import assert from "node:assert/strict";
import {
  canUpgrade,
  demolitionRefund,
  demolitionTargets,
  upgradeCostFor,
} from "../src/systems/building-rules.js";

test("upgrade requires player level two and enough points", () => {
  const tower = { type: "tower", level: 1 };
  assert.equal(canUpgrade(tower, 1, 9999), false);
  assert.equal(canUpgrade(tower, 2, 0), false);
  assert.equal(canUpgrade(tower, 2, 9999), true);
  assert.equal(canUpgrade({ type: "platform", level: 1 }, 2, 9999), false);
  assert.equal(canUpgrade({ type: "tower", level: 2 }, 2, 9999), false);
});

test("upgrade costs are distinct for fireball and healer", () => {
  assert.ok(upgradeCostFor("fireball") > upgradeCostFor("tower"));
  assert.ok(upgradeCostFor("healer") > upgradeCostFor("tower"));
});

test("demolishing a platform removes its supported buildings", () => {
  const platform = { id: 1, type: "platform", cost: 100 };
  const supported = { id: 2, type: "tower", cost: 300, supportId: 1 };
  const free = { id: 3, type: "tower", cost: 300, supportId: null };
  const removed = demolitionTargets([platform, supported, free], platform);
  assert.deepEqual(
    removed.map((building) => building.id),
    [1, 2]
  );
  assert.ok(demolitionRefund(removed) >= 0);
});
