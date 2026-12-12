import test from "node:test";
import assert from "node:assert/strict";

const store = new Map();
globalThis.window = {
  localStorage: {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, value) => store.set(key, String(value)),
  },
};

const {
  loadProgress,
  saveProgress,
  recordLevelClear,
} = await import("../src/core/progress.js");

test("default progress starts at level 1 with one unlocked level", () => {
  store.clear();
  const progress = loadProgress();
  assert.equal(progress.playerLevel, 1);
  assert.equal(progress.unlocked, 1);
  assert.deepEqual(progress.cleared, []);
});

test("level clear unlocks the next level and is idempotent", () => {
  store.clear();
  let progress = loadProgress();
  progress = recordLevelClear(progress, 0, 3);
  assert.equal(progress.unlocked, 2);
  assert.deepEqual(progress.cleared, [0]);
  progress = recordLevelClear(progress, 0, 3);
  assert.equal(progress.unlocked, 2);
  assert.deepEqual(progress.cleared, [0]);
});

test("player progress survives a save/load cycle", () => {
  store.clear();
  const progress = {
    playerLevel: 2,
    playerXp: 50,
    unlocked: 3,
    cleared: [0, 1],
  };
  saveProgress(progress);
  assert.deepEqual(loadProgress(), progress);
});
