import { CRAFTING_RECIPES } from "./gameData.js";

import {
  canAfford,
  spendResources
} from "./resources.js";

import {
  addItem
} from "./inventory.js";

import {
  getOwnedBuildings
} from "./buildings.js";

// 取得所有製作配方
export function getCraftingRecipes() {
  return CRAFTING_RECIPES;
}

// 製作道具
export function craftItem(recipeId) {
  const recipe = CRAFTING_RECIPES[recipeId];

  if (!recipe) {
    return {
      success: false,
      message: "找不到這個製作配方。"
    };
  }

  const owned = getOwnedBuildings();

  if (!owned[recipe.building]) {
    return {
      success: false,
      message: "需要先建造鐵匠鋪才能製作。"
    };
  }

  if (!canAfford(recipe.cost)) {
    return {
      success: false,
      message: "資源不足，無法製作。"
    };
  }

  if (!spendResources(recipe.cost)) {
    return {
      success: false,
      message: "扣除資源失敗。"
    };
  }

  const added = addItem(
    recipe.result,
    recipe.amount
  );

  if (!added) {
    return {
      success: false,
      message: "道具製作失敗。"
    };
  }

  return {
    success: true,
    message: `成功製作 ${recipe.name} ×${recipe.amount}！`
  };
}