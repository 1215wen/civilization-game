
import {
  getResources,
  setResources,
  addProduction
} from "./resources.js";

import {
  getBuildingLevels,
  setBuildingLevels,
  getProduction
} from "./buildings.js";

import { GAME_SETTINGS } from "./gameData.js";

const SAVE_KEY = "civilizationSave";

export function saveGame() {
  const data = {
    version: 2,
    resources: getResources(),
    wood: getResources().wood,
    food: getResources().food,
    stone: getResources().stone,
    buildings: getBuildingLevels(),
    level: getBuildingLevels().hall,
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

    // 相容舊版資源存檔
    const savedResources = data.resources || data;

    const currentResources = getResources();

    setResources({
      wood: Number(savedResources.wood ?? currentResources.wood),
      food: Number(savedResources.food ?? currentResources.food),
      stone: Number(savedResources.stone ?? currentResources.stone)
    });

    // 相容舊版部落等級
    const levels = {
      ...(data.buildings || {})
    };

    if (!levels.hall && data.level) {
      levels.hall = data.level;
    }

    setBuildingLevels(levels);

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

    // 發放離線生產收益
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
