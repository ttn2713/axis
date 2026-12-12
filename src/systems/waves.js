import { PORTAL_OPEN_TIME } from "../config/constants.js";

const SIDE_OFFSET = 0.08;

export function buildSpawnPlan(waveDef) {
  const plan = [];
  let lastAt = 0;

  for (const side of [-1, 1]) {
    let at = 0.24 + (side > 0 ? SIDE_OFFSET : 0);
    for (const [kind, count, hpMult] of waveDef.groups) {
      for (let i = 0; i < count; i += 1) {
        plan.push({ at, side, kind, hpMult });
        lastAt = Math.max(lastAt, at);
        at += kind === "triangle" ? 0.28 : kind === "crescent" ? 0.3 : 0.22;
      }
    }
  }

  if (waveDef.boss) {
    const bossAt = lastAt + 0.45;
    plan.push({ at: bossAt, side: -1, kind: "boss", hpMult: 1 });
    lastAt = Math.max(lastAt, bossAt);
  }

  plan.sort((a, b) => a.at - b.at);
  return {
    plan,
    lastAt,
    portalOpenT: Math.max(PORTAL_OPEN_TIME, lastAt + 0.85),
  };
}
