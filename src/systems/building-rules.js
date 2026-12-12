import {
  FIREBALL_L2_COST,
  HEALER_L2_COST,
  MAX_LEVEL,
  REFUND_RATE,
  TOWER_L2_COST,
} from "../config/constants.js";

export function upgradeCostFor(type) {
  if (type === "fireball") return FIREBALL_L2_COST;
  if (type === "healer") return HEALER_L2_COST;
  return TOWER_L2_COST;
}

export function canUpgrade(building, playerLevel, points) {
  if (!building || building.level >= 2) return false;
  if (!["tower", "fireball", "healer"].includes(building.type)) return false;
  return playerLevel >= MAX_LEVEL && points >= upgradeCostFor(building.type);
}

export function demolitionTargets(buildings, target) {
  const removed = [target];
  if (target.type === "platform") {
    for (const building of buildings) {
      if (building.supportId === target.id) removed.push(building);
    }
  }
  return removed;
}

export function demolitionRefund(removed) {
  let refund = 0;
  for (const building of removed) {
    const coinCost = Math.max(0, Math.round(building.cost / 100));
    const refundCoins = Math.max(0, Math.round(coinCost * REFUND_RATE));
    refund += refundCoins * 100;
  }
  return refund;
}
