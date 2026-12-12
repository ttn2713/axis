import test from "node:test";
import assert from "node:assert/strict";
import { CHAPTER_NAME, LEVELS } from "../src/data/levels.js";

test("chapter contains three levels", () => {
  assert.ok(CHAPTER_NAME.length > 0);
  assert.equal(LEVELS.length, 3);
});

test("levels expose finite waves and core values", () => {
  assert.deepEqual(
    LEVELS.map((level) => level.waves.length),
    [4, 5, 6]
  );
  for (const level of LEVELS) {
    assert.ok(level.coreHp > 0);
    assert.ok(level.startGold > 0);
    assert.ok(level.waves.every((wave) => wave.groups.length > 0));
  }
});

test("boss appears only on the final wave of the final level", () => {
  const bossWaves = [];
  LEVELS.forEach((level, levelIndex) => {
    level.waves.forEach((wave, waveIndex) => {
      if (wave.boss) bossWaves.push([levelIndex, waveIndex]);
    });
  });
  assert.deepEqual(bossWaves, [[2, 5]]);
});
