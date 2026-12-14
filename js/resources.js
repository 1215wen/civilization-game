
import { RESOURCES } from "./gameData.js";

let resources = {
  wood: 100,
  food: 100,
  stone: 100
};

export function getResources() {
  return { ...resources };
}

export function setResources(data) {
  resources = {
    wood: Math.max(0, Number(data.wood) || 0),
    food: Math.max(0, Number(data.food) || 0),
    stone: Math.max(0, Number(data.stone) || 0)
  };
}

export function addResource(id, amount) {
  if (!(id in resources)) return false;

  amount = Number(amount);
  if (!Number.isFinite(amount)) return false;

  resources[id] = Math.max(0, resources[id] + amount);
  return true;
}

export function spendResources(cost) {
  for (const id of Object.keys(cost)) {
    if (!(id in resources)) return false;

    if (resources[id] < cost[id]) {
      return false;
    }
  }

  for (const id of Object.keys(cost)) {
    resources[id] -= cost[id];
  }

  return true;
}

export function canAfford(cost) {
  return Object.entries(cost).every(([id, amount]) => {
    return id in resources && resources[id] >= amount;
  });
}

export function collectAll() {
  addResource("wood", 1);
  addResource("food", 1);
  addResource("stone", 1);
}

export function addProduction(production, seconds = 1) {
  for (const id of Object.keys(RESOURCES)) {
    const rate = Number(production[id]) || 0;
    addResource(id, rate * seconds);
  }
}

export function formatResource(amount) {
  return Math.floor(amount).toLocaleString("zh-TW");
}
