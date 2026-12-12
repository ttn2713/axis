import test from "node:test";
import assert from "node:assert/strict";
import {
  formatEquationExponents,
  formatNumber,
  parseEquationSource,
  polynomialDegree,
} from "../src/math/equation.js";

test("formats multiplication and exponents without raw * or ^", () => {
  const formatted = formatEquationExponents("y = 2*x^2");
  assert.equal(formatted.value, "y = 2·x²");
  assert.equal(formatted.value.includes("*"), false);
  assert.equal(formatted.value.includes("^"), false);
});

test("parses a linear equation and evaluates it", () => {
  const result = parseEquationSource("y = 2x + 1", "tower");
  assert.equal(polynomialDegree(result.coefficients), 1);
  assert.equal(result.fn(3), 7);
});

test("parses the fireball default entirely in local coordinates", () => {
  const result = parseEquationSource("y = -(x - 1)² + 3", "fireball");
  assert.equal(polynomialDegree(result.coefficients), 2);
  assert.equal(result.fn(0), 2);
  assert.equal(result.fn(1), 3);
  assert.equal(result.fn(2), 2);
});

test("accepts middle-dot multiplication", () => {
  const result = parseEquationSource("y = 2·x²", "fireball");
  assert.equal(result.fn(2), 8);
});

test("formats numbers without unnecessary decimals", () => {
  assert.equal(formatNumber(1.5), "1.5");
  assert.equal(formatNumber(2), "2");
  assert.equal(formatNumber(2.004), "2");
});
