const KEY = "axis-progress-v2";

const DEFAULT_PROGRESS = {
  playerLevel: 1,
  playerXp: 0,
  unlocked: 1,
  cleared: [],
};

export function loadProgress() {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return { ...DEFAULT_PROGRESS, cleared: [] };
    const parsed = JSON.parse(raw);
    return {
      playerLevel: Math.max(1, Math.min(2, Number(parsed.playerLevel) || 1)),
      playerXp: Math.max(0, Math.min(50, Number(parsed.playerXp) || 0)),
      unlocked: Math.max(1, Number(parsed.unlocked) || 1),
      cleared: Array.isArray(parsed.cleared) ? parsed.cleared : [],
    };
  } catch {
    return { ...DEFAULT_PROGRESS, cleared: [] };
  }
}

export function saveProgress(progress) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(progress));
  } catch {
    // Storage can be unavailable; progress simply stays session-only.
  }
}

export function recordLevelClear(progress, levelIndex, levelCount) {
  const cleared = new Set(progress.cleared);
  cleared.add(levelIndex);
  const next = {
    ...progress,
    cleared: [...cleared],
    unlocked: Math.max(progress.unlocked, Math.min(levelCount, levelIndex + 2)),
  };
  saveProgress(next);
  return next;
}
