
import { spendResources } from "./resources.js";
import { getPopulation } from "./population.js";
import {
  getTechnologyBonuses
} from "./technology.js";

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

// 可建造建築目錄（尚未建造的建築）
export const BUILDING_CATALOG = {
  warehouse: {
    id: "warehouse",
    name: "倉庫",
    icon: "📦",
    description: "擴大木材、食物和石頭的儲存上限",
    buildCost: {
      wood: 100,
      food: 80,
      stone: 50
    },
    unlockHallLevel: 2,
    effect: {
      storageBonus: 1000
    },
    color: 0x98734c
  },

  barracks: {
    id: "barracks",
    name: "兵營",
    icon: "⚔️",
    description: "訓練士兵，建立部落軍隊",
    buildCost: {
      wood: 150,
      food: 120,
      stone: 80
    },
    unlockHallLevel: 3,
    effect: {
      troopTraining: true
    },
    color: 0x8b6548
  },

  blacksmith: {
    id: "blacksmith",
    name: "鐵匠鋪",
    icon: "🔨",
    description: "製作武器、盔甲和裝備",
    buildCost: {
      wood: 180,
      food: 100,
      stone: 150
    },
    unlockHallLevel: 4,
    effect: {
      equipmentCrafting: true
    },
    color: 0x777777
  },

  research: {
    id: "research",
    name: "研究所",
    icon: "🔬",
    description: "研究科技，解鎖文明新能力",
    buildCost: {
      wood: 200,
      food: 150,
      stone: 200
    },
    unlockHallLevel: 5,
    effect: {
      technologyResearch: true
    },
    color: 0x668899
  }
};

let buildingLevels = {
  lumber: 0,
  farm: 0,
  quarry: 0,
  hall: 0,

  warehouse: 0,
  barracks: 0,
  blacksmith: 0,
  research: 0
};

let ownedBuildings = {
  lumber: false,
  farm: false,
  quarry: false,
  hall: false,

  warehouse: false,
  barracks: false,
  blacksmith: false,
  research: false
};



export function getBuilding(id) {
  const data = BUILDING_DATA[id] || BUILDING_CATALOG[id];

  if (!data || !ownedBuildings[id]) return null;

  const level = buildingLevels[id] || 1;

  return {
    ...data,
    level,
    production: (data.baseProduction || 0) * level,
    nextCost: getUpgradeCost(id)
  };
}



export function getAllBuildings() {
  const allIds = [
    ...Object.keys(BUILDING_DATA),
    ...Object.keys(BUILDING_CATALOG)
  ];

  return allIds
    .filter(id => ownedBuildings[id])
    .map(id => getBuilding(id));
}



export function getUpgradeCost(id) {
  const data = BUILDING_DATA[id] || BUILDING_CATALOG[id];

  if (!data) return null;

  const baseCost = data.baseCost || data.buildCost;
  if (!baseCost) return null;

  const level = buildingLevels[id] || 1;
  const multiplier = Math.pow(level, 1.65);

  return {
    wood: Math.floor(baseCost.wood * multiplier),
    food: Math.floor(baseCost.food * multiplier),
    stone: Math.floor(baseCost.stone * multiplier)
  };
}



export function upgradeBuilding(id) {
  const data = BUILDING_DATA[id] || BUILDING_CATALOG[id];

  if (!data) {
    return { success: false, message: "找不到這棟建築" };
  }

  if (!ownedBuildings[id]) {
    return { success: false, message: "請先建造這棟建築" };
  }

  const cost = getUpgradeCost(id);

  if (!cost || !spendResources(cost)) {
    return { success: false, message: "資源不足" };
  }

  buildingLevels[id]++;

  return {
    success: true,
    message: data.name + " 升級成功！",
    building: getBuilding(id)
  };
}



export function getProduction() {
  const result = {
    wood: 0,
    food: 0,
    stone: 0
  };

  const population = getPopulation();
  const workers = population.workers;

  if (workers <= 0) {
    return result;
  }

  const bonuses = getTechnologyBonuses();

  const productionBuildings = Object.keys(BUILDING_DATA)
    .filter(id => {
      return ownedBuildings[id] &&
        BUILDING_DATA[id].resource;
    });

  if (productionBuildings.length === 0) {
    return result;
  }

  const basicWorkers = Math.min(
    workers,
    productionBuildings.length
  );

  const extraWorkers = workers - basicWorkers;

  for (let i = 0; i < productionBuildings.length; i++) {
    const id = productionBuildings[i];
    const building = BUILDING_DATA[id];

    const assignedWorkers =
      (i < basicWorkers ? 1 : 0) +
      Math.floor(extraWorkers / productionBuildings.length) +
      (i < extraWorkers % productionBuildings.length ? 1 : 0);

    if (assignedWorkers <= 0) continue;

    const bonus = bonuses[building.resource] || 0;

    result[building.resource] +=
      building.baseProduction *
      buildingLevels[id] *
      assignedWorkers *
      (1 + bonus);
  }

  return result;
}


export function getBuildingLevels() {
  return { ...buildingLevels };
}


export function setBuildingLevels(data) {
  for (const id of Object.keys(buildingLevels)) {
    const level = Number(data[id]);

    if (Number.isFinite(level) && level >= 0) {
      buildingLevels[id] = Math.floor(level);
    }
  }
}


export function setOwnedBuildings(data) {
  for (const id of Object.keys(ownedBuildings)) {
    if (typeof data[id] === "boolean") {
      ownedBuildings[id] = data[id];
    }
  }
}


export function getOwnedBuildings() {
  return { ...ownedBuildings };
}

export function getBuildingCatalog() {
  return { ...BUILDING_CATALOG };
}

export function buildBuilding(id) {
  const data = BUILDING_CATALOG[id] || BUILDING_DATA[id];

  if (!data) {
    return { success: false, message: "找不到這棟建築" };
  }

  if (ownedBuildings[id]) {
    return { success: false, message: "這棟建築已經建造" };
  }

  if (
    data.unlockHallLevel &&
    (buildingLevels.hall || 0) < data.unlockHallLevel
  ) {
    return {
      success: false,
      message: "族長大廳等級不足，尚未解鎖"
    };
  }

  if (!spendResources(data.buildCost || data.baseCost)) {
    return { success: false, message: "資源不足，無法建造" };
  }

  ownedBuildings[id] = true;
  buildingLevels[id] = 1;

  return {
    success: true,
    message: data.name + " 建造成功！",
    building: getBuilding(id)
  };
}

