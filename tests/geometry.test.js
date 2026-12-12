import test from "node:test";
import assert from "node:assert/strict";
import {
  angleDifference,
  clamp,
  pointInPolygon,
  rectsOverlap,
  segmentCircleT,
  segmentRectT,
} from "../src/math/geometry.js";

test("clamp and angle difference handle boundaries", () => {
  assert.equal(clamp(5, 0, 3), 3);
  assert.ok(Math.abs(angleDifference(0, Math.PI * 1.95)) < 0.2);
});

test("rectangle overlap catches touching interior but not edges", () => {
  const a = { left: 0, right: 2, bottom: 0, top: 2 };
  assert.equal(rectsOverlap(a, { left: 1, right: 3, bottom: 1, top: 3 }), true);
  assert.equal(rectsOverlap(a, { left: 2, right: 3, bottom: 0, top: 1 }), false);
});

test("segment-rectangle and segment-circle return a t value", () => {
  const t1 = segmentRectT(-2, 0.5, 2, 0.5, -1, 1, 0, 1);
  assert.ok(t1 !== null && t1 > 0 && t1 < 1);
  const t2 = segmentCircleT(-2, 0, 2, 0, 0, 0, 0.5);
  assert.ok(t2 !== null && t2 > 0 && t2 < 1);
});

test("point in polygon distinguishes interior and exterior", () => {
  const triangle = [
    { x: 0, y: 1 },
    { x: -1, y: -1 },
    { x: 1, y: -1 },
  ];
  assert.equal(pointInPolygon(0, 0, triangle), true);
  assert.equal(pointInPolygon(2, 0, triangle), false);
});
