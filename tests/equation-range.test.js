import test from "node:test";
import assert from "node:assert/strict";
import { parseEquationSource } from "../src/math/equation.js";
import {
  analyzeFireballRange,
  fireballBoundary,
  pointInFireballRange,
} from "../src/systems/equation-range.js";

function fireballAt(x = 0) {
  const parsed = parseEquationSource("y = -(x - 1)² + 3", "fireball");
  return {
    type: "fireball",
    x,
    y: 0,
    equationFn: parsed.fn,
  };
}

test("default fireball range includes its tower and stays under the area cap", () => {
  const range = analyzeFireballRange(fireballAt());
  assert.ok(range);
  assert.equal(range.towerInside, true);
  assert.ok(range.valid);
  assert.ok(range.area <= 40);
});

test("range membership uses local coordinates and respects the curve", () => {
  const building = fireballAt(3);
  const range = analyzeFireballRange(building);
  assert.equal(
    pointInFireballRange(building, building.equationFn, 3.2, 0.5, range),
    true
  );
  assert.equal(
    pointInFireballRange(building, building.equationFn, 3.2, 4.5, range),
    false
  );
});

test("boundary never returns negative height", () => {
  assert.equal(fireballBoundary(() => -3, 0), 0);
});
