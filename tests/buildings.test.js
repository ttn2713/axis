import test from "node:test";
import assert from "node:assert/strict";
import {
  createBuilding,
  createFireball,
  createPlatform,
  createTower,
} from "../src/systems/buildings.js";

test("platforms start unbuilt and have no support", () => {
  const platform = createPlatform({ id: 1, x: 2, y: 1.5, now: 10 });
  assert.equal(platform.type, "platform");
  assert.equal(platform.built, false);
  assert.equal(platform.progress, 0);
  assert.equal(platform.supportId, null);
  assert.equal(platform.startedAt, 10);
});

test("turrets start unconfigured, fireball starts on its default angle", () => {
  const tower = createTower({ id: 2, x: 3, y: 0, supportId: 1, now: 0 });
  const fireball = createFireball({ id: 3, x: 4, y: 0, supportId: 1, now: 0 });
  assert.equal(tower.configured, false);
  assert.equal(tower.level, 1);
  assert.equal(fireball.configured, false);
  assert.equal(fireball.angle, Math.PI);
});

test("generic factory dispatches by type and rejects unknown types", () => {
  const healer = createBuilding({
    id: 4,
    type: "healer",
    x: 1,
    y: 2,
    supportId: 9,
    now: 0,
  });
  assert.equal(healer.type, "healer");
  assert.equal(healer.configured, true);
  assert.throws(() => createBuilding({ type: "unknown" }));
});
