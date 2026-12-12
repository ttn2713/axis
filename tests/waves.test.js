import test from "node:test";
import assert from "node:assert/strict";
import { buildSpawnPlan } from "../src/systems/waves.js";

test("both portals spawn the requested number of enemies", () => {
  const { plan } = buildSpawnPlan({
    groups: [["circle", 2, 1]],
    boss: false,
  });
  assert.equal(plan.length, 4);
  assert.equal(plan.filter((entry) => entry.side === -1).length, 2);
  assert.equal(plan.filter((entry) => entry.side === 1).length, 2);
  assert.ok(plan.every((entry) => entry.kind === "circle"));
});

test("boss is the last spawn and only appears when requested", () => {
  const withBoss = buildSpawnPlan({
    groups: [["circle", 2, 3], ["triangle", 1, 1]],
    boss: true,
  });
  assert.equal(withBoss.plan.at(-1).kind, "boss");
  assert.ok(withBoss.plan.at(-1).at > withBoss.plan.at(-2).at);

  const withoutBoss = buildSpawnPlan({
    groups: [["circle", 2, 1]],
    boss: false,
  });
  assert.equal(withoutBoss.plan.some((entry) => entry.kind === "boss"), false);
});

test("spawn plan is sorted and portal stays open after the last spawn", () => {
  const result = buildSpawnPlan({
    groups: [["crescent", 2, 1], ["circle", 3, 3]],
    boss: true,
  });
  for (let i = 1; i < result.plan.length; i += 1) {
    assert.ok(result.plan[i].at >= result.plan[i - 1].at);
  }
  assert.ok(result.portalOpenT > result.lastAt);
});
