
import {
  canAfford,
  spendResources
} from "./resources.js";

import {
  getOwnedBuildings
} from "./buildings.js";

// ===== 科技資料 =====

export const TECHNOLOGY_DATA = {
  forestry: {
    id: "forestry",
    name: "伐木技術",
    icon: "🪓",
    description: "提升木材生產效率",
    cost: {
      wood: 100,
      food: 50
    },
    duration: 60,
    bonus: {
      wood: 0.2
    }
  },

  agriculture: {
    id: "agriculture",
    name: "農業技術",
    icon: "🌾",
    description: "提升食物生產效率",
    cost: {
      wood: 50,
      food: 100
    },
    duration: 120,
    bonus: {
      food: 0.2
    }
  },

  masonry: {
    id: "masonry",
    name: "石材加工技術",
    icon: "🪨",
    description: "提升石材生產效率",
    cost: {
      wood: 80,
      stone: 100
    },
    duration: 180,
    bonus: {
      stone: 0.2
    }
  }
};

// ===== 科技狀態 =====

let researchedTechnologies = [];

let currentResearch = null;

// 取得科技資料
export function getTechnologies() {
  updateResearch();

  return {
    researched: [...researchedTechnologies],
    current: currentResearch
      ? { ...currentResearch }
      : null
  };
}

// 開始研究
export function startResearch(technologyId) {
  updateResearch();

  const technology = TECHNOLOGY_DATA[technologyId];

  if (!technology) {
    return {
      success: false,
      message: "找不到這項科技。"
    };
  }

  if (researchedTechnologies.includes(technologyId)) {
    return {
      success: false,
      message: "這項科技已經研究完成。"
    };
  }

  if (currentResearch) {
    return {
      success: false,
      message: "目前已有科技正在研究。"
    };
  }

  const buildings = getOwnedBuildings();

  if (!buildings.research) {
    return {
      success: false,
      message: "需要先建造研究所。"
    };
  }

  if (!canAfford(technology.cost)) {
    return {
      success: false,
      message: "資源不足，無法開始研究。"
    };
  }

  if (!spendResources(technology.cost)) {
    return {
      success: false,
      message: "扣除資源失敗。"
    };
  }

  currentResearch = {
    id: technologyId,
    startTime: Date.now(),
    endTime: Date.now() + technology.duration * 1000
  };

  return {
    success: true,
    message: `開始研究：${technology.name}！`
  };
}

// 更新研究進度
export function updateResearch() {
  if (!currentResearch) return;

  if (Date.now() >= currentResearch.endTime) {
    researchedTechnologies.push(currentResearch.id);
    currentResearch = null;
  }
}

// 取得科技生產加成
export function getTechnologyBonuses() {
  updateResearch();

  const bonuses = {
    wood: 0,
    food: 0,
    stone: 0
  };

  for (const id of researchedTechnologies) {
    const technology = TECHNOLOGY_DATA[id];

    if (!technology) continue;

    for (const [resource, bonus] of Object.entries(technology.bonus)) {
      bonuses[resource] += bonus;
    }
  }

  return bonuses;
}

// 讀取科技存檔
export function setTechnologyData(data = {}) {
  researchedTechnologies = Array.isArray(data.researched)
    ? data.researched.filter(id => TECHNOLOGY_DATA[id])
    : [];

  currentResearch = data.current &&
    TECHNOLOGY_DATA[data.current.id]
    ? {
        id: data.current.id,
        startTime: Number(data.current.startTime) || Date.now(),
        endTime: Number(data.current.endTime) || Date.now()
      }
    : null;

  updateResearch();
}

// 取得科技存檔資料
export function getTechnologyData() {
  updateResearch();

  return {
    researched: [...researchedTechnologies],
    current: currentResearch
      ? { ...currentResearch }
      : null
  };
}
