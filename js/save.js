
import {
  getResources,
  setResources,
  addProduction
} from "./resources.js";

import {
  getTechnologyData,
  setTechnologyData
} from "./technology.js";

import {
  getBuildingLevels,
  setBuildingLevels,
  getProduction,
  getOwnedBuildings,
  setOwnedBuildings
} from "./buildings.js";

import { GAME_SETTINGS } from "./gameData.js";
import {
  getPopulation,
  setPopulation
} from "./population.js";
import {
  getInventory,
  setInventory
} from "./inventory.js";

const SAVE_KEY = "civilizationSave";

export function saveGame() {
  const resources = getResources();
  const buildings = getBuildingLevels();
  const ownedBuildings = getOwnedBuildings();

  const data = {
    version: 4,
    resources,
    inventory: getInventory(),
    population: getPopulation(),
    technologies: getTechnologyData(),
    wood: resources.wood,
    food: resources.food,
    stone: resources.stone,
    buildings,
    ownedBuildings,
    level: buildings.hall,
    lastSave: Date.now()
  };

  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    return true;
  } catch (error) {
    console.error("存檔失敗：", error);
    return false;
  }
}

export function loadGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);

    if (!raw) {
      return {
        loaded: false,
        offlineSeconds: 0
      };
    }

    const data = JSON.parse(raw);

    // 載入資源
    const savedResources = data.resources || data;

    setResources({
      wood: savedResources.wood ?? 0,
      food: savedResources.food ?? 0,
      stone: savedResources.stone ?? 0
    });
    // 讀取背包物品（舊存檔沒有 inventory 也不會出錯）
    setInventory(data.inventory || {});
    // 讀取居民資料
    if (data.population) {
      setPopulation(data.population);
    }
    // 讀取科技資料
    if (data.technologies) {
      setTechnologyData(data.technologies);
    }

    // 載入建築等級
    const levels = {
      ...(data.buildings || {})
    };

    if (levels.hall == null && data.level != null) {
      levels.hall = data.level;
    }

    setBuildingLevels(levels);

    // 載入建築擁有狀態
    if (data.ownedBuildings) {
      setOwnedBuildings(data.ownedBuildings);
    } else {
      // 舊版存檔：依照原本建築等級恢復擁有狀態
      const oldOwnedBuildings = {};

      for (const [id, level] of Object.entries(levels)) {
        oldOwnedBuildings[id] = Number(level) > 0;
      }

      setOwnedBuildings(oldOwnedBuildings);
    }

    // 計算離線時間
    const lastSave = Number(data.lastSave) || Date.now();

    const elapsed = Math.max(
      0,
      (Date.now() - lastSave) / 1000
    );

    const maxSeconds =
      GAME_SETTINGS.offlineLimitHours * 60 * 60;

    const offlineSeconds = Math.min(
      elapsed,
      maxSeconds
    );

    // 發放離線收益
    if (offlineSeconds > 0) {
      addProduction(
        getProduction(),
        offlineSeconds
      );
    }

    return {
      loaded: true,
      offlineSeconds
    };

  } catch (error) {
    console.error("讀取存檔失敗：", error);

    return {
      loaded: false,
      offlineSeconds: 0,
      error: true
    };
  }
}

export function resetGame() {
  localStorage.removeItem(SAVE_KEY);
  location.reload();
}
