import test from "node:test";
import assert from "node:assert/strict";
import { createRunState } from "../src/core/state.js";

const level = {
  id: "test",
  startGold: 5,
  coreHp: 20,
  waves: [],
};

test("run state uses the level start gold and core HP", () => {
  const { game } = createRunState({
    level,
    levelIndex: 0,
    character: "mouse",
    playerLevel: 1,
    playerXp: 0,
  });
  assert.equal(game.points, 500);
  assert.equal(game.core.hp, 20);
  assert.equal(game.core.maxHp, 20);
  assert.equal(game.levelIndex, 0);
  assert.deepEqual(game.buildings, []);
});

test("player level two raises max HP and carries XP", () => {
  const { game, player } = createRunState({
    level,
    levelIndex: 1,
    character: "mouse",
    playerLevel: 2,
    playerXp: 50,
  });
  assert.equal(game.maxHp, 12);
  assert.equal(game.hp, 12);
  assert.equal(player.level, 2);
  assert.equal(player.xp, 50);
  assert.equal(player.down, false);
});
