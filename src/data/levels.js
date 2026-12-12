// Campaign content. One chapter, three levels.
// Each wave is per-portal. A wave may mark `boss` to spawn the boss last.

const wave = (groups, boss = false) => ({ groups, boss });

export const LEVELS = [
  {
    id: "axis",
    name: "AXIS",
    subtitle: "基础防线",
    description: "用直线箭塔守住原点。",
    coreHp: 20,
    startGold: 5,
    waves: [
      wave([["circle", 2, 1]]),
      wave([["circle", 2, 2]]),
      wave([["circle", 3, 2]]),
      wave([["circle", 4, 2]]),
    ],
  },
  {
    id: "crescent",
    name: "CRESCENT",
    subtitle: "月牙来袭",
    description: "月牙飞行怪会越过前排，注意核心上方的投弹。",
    coreHp: 20,
    startGold: 6,
    waves: [
      wave([["circle", 3, 2]]),
      wave([["circle", 3, 3], ["crescent", 1, 1]]),
      wave([["circle", 4, 3], ["triangle", 1, 1], ["crescent", 1, 1]]),
      wave([["circle", 4, 3], ["triangle", 2, 1], ["crescent", 1, 1]]),
      wave([["circle", 4, 3], ["triangle", 2, 1], ["crescent", 2, 1]]),
    ],
  },
  {
    id: "warden",
    name: "WARDEN",
    subtitle: "核心守卫",
    description: "混合波次与最终小头目。",
    coreHp: 25,
    startGold: 8,
    waves: [
      wave([["circle", 4, 3], ["triangle", 1, 1], ["crescent", 1, 1]]),
      wave([["circle", 4, 3], ["triangle", 2, 1], ["crescent", 1, 1]]),
      wave([["circle", 4, 3], ["triangle", 2, 1], ["crescent", 1, 1]]),
      wave([["circle", 4, 3], ["triangle", 3, 2], ["crescent", 2, 1]]),
      wave([["circle", 4, 3], ["triangle", 3, 2], ["crescent", 2, 1]]),
      wave([["circle", 4, 3], ["triangle", 3, 2], ["crescent", 2, 1]], true),
    ],
  },
];

export const CHAPTER_NAME = "第一章 · 原点";
