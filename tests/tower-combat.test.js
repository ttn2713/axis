import test from "node:test";
import assert from "node:assert/strict";
import {
  selectTowerTarget,
  towerDamage,
  towerFireInterval,
} from "../src/systems/tower-combat.js";

const line = (x) => x * 0.25 + 0.5;

function building() {
  return { x: 0, y: 0, equationFn: line };
}

function monster(x, y, extra = {}) {
  return { x, y, shape: "circle", dead: false, spawnT: 1, ...extra };
}

test("tower selects the closest target on its path", () => {
  const near = monster(1, line(1));
  const far = monster(3, line(3));
  assert.equal(selectTowerTarget(building(), [far, near]), near);
});

test("tower ignores off-path, spawning and dead monsters", () => {
  const target = monster(1, line(1));
  const offPath = monster(1, line(1) + 2);
  const spawning = monster(1, line(1), { spawnT: 0 });
  const dead = monster(1, line(1), { dead: true });
  assert.equal(
    selectTowerTarget(building(), [offPath, spawning, dead, target]),
    target
  );
});

test("tower level raises damage and shortens interval", () => {
  assert.ok(towerDamage(2) > towerDamage(1));
  assert.ok(towerFireInterval(2) < towerFireInterval(1));
});
