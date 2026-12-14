
import { spendResources } from "./resources.js";

export const BUILDING_DATA = {
  lumber: {
    id: "lumber",
    name: "木材工坊",
    icon: "🪵",
    description: "將木材加工成建築材料",
    baseCost: { wood: 30, food: 20, stone: 10 },
    baseProduction: 2,
    resource: "wood",
    position: [-3, 0, -1],
    color: 0xb98249
  },

  farm: {
    id: "farm",
    name: "食物農場",
    icon: "🍖",
    description: "持續生產部落食物",
    baseCost: { wood: 20, food: 30, stone: 10 },
    baseProduction: 2,
    resource: "food",
    position: [3, 0, -1],
    color: 0xd4a04c
  },

  quarry: {
    id: "quarry",
    name: "採石場",
    icon: "🪨",
    description: "開採石頭供文明建設",
    baseCost: { wood: 20, food: 20, stone: 30 },
    baseProduction: 2,
    resource: "stone",
    position: [-3, 0, 2],
    color: 0x92999b
  },

  hall: {
    id: "hall",
    name: "族長大廳",
    icon: "🏛️",
    description: "部落的核心，推動文明進化",
    baseCost: { wood: 50, food: 50, stone: 50 },
    baseProduction: 0,
    resource: null,
    position: [3, 0, 2],
    color: 0xb78b58
  }
};

let buildingLevels = {
  lumber: 1,
  farm: 1,
  quarry: 1,
  hall: 1
};

export function getBuilding(id) {
  const data = BUILDING_DATA[id];

  if (!data) return null;

  const level = buildingLevels[id];

  return {
    ...data,
    level,
    production: data.baseProduction * level,
    nextCost: getUpgradeCost(id)
  };
}

export function getAllBuildings() {
  return Object.keys(BUILDING_DATA).map(id => getBuilding(id));
}

export function getUpgradeCost(id) {
  const data = BUILDING_DATA[id];

  if (!data) return null;

  const level = buildingLevels[id];

  const multiplier = Math.pow(level, 1.65);

  return {
    wood: Math.floor(data.baseCost.wood * multiplier),
    food: Math.floor(data.baseCost.food * multiplier),
    stone: Math.floor(data.baseCost.stone * multiplier)
  };
}

export function upgradeBuilding(id) {
  if (!BUILDING_DATA[id]) {
    return { success: false, message: "找不到這棟建築" };
  }

  const cost = getUpgradeCost(id);

  if (!spendResources(cost)) {
    return { success: false, message: "資源不足" };
  }

  buildingLevels[id]++;

  return {
    success: true,
    message: BUILDING_DATA[id].name + " 升級成功！",
    building: getBuilding(id)
  };
}

export function getProduction() {
  const result = {
    wood: 0,
    food: 0,
    stone: 0
  };

  for (const id of Object.keys(BUILDING_DATA)) {
    const building = BUILDING_DATA[id];

    if (building.resource) {
      result[building.resource] +=
        building.baseProduction * buildingLevels[id];
    }
  }

  return result;
}

export function getBuildingLevels() {
  return { ...buildingLevels };
}

export function setBuildingLevels(data) {
  for (const id of Object.keys(BUILDING_DATA)) {
    const level = Number(data[id]);

    if (Number.isFinite(level) && level >= 1) {
      buildingLevels[id] = Math.floor(level);
    }
  }
}
