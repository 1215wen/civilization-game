
import { ITEMS } from "./gameData.js";
import {
  getResources,
  addResource,
  spendResources
} from "./resources.js";

// 非資源類物品
const inventory = {};

// 取得背包全部物品
export function getInventory() {
  return {
    ...getResources(),
    ...inventory
  };
}

// 取得指定物品數量
export function getItemCount(itemId) {
  const resources = getResources();

  if (itemId in resources) {
    return resources[itemId];
  }

  return inventory[itemId] || 0;
}

// 新增物品
export function addItem(itemId, amount = 1) {
  if (!ITEMS[itemId]) return false;

  amount = Number(amount);

  if (!Number.isFinite(amount) || amount <= 0) {
    return false;
  }

  if (ITEMS[itemId].type === "resource") {
    return addResource(itemId, amount);
  }

  inventory[itemId] =
    (inventory[itemId] || 0) + Math.floor(amount);

  return true;
}

// 移除物品
export function removeItem(itemId, amount = 1) {
  if (!ITEMS[itemId]) return false;

  amount = Math.floor(Number(amount));

  if (!Number.isFinite(amount) || amount <= 0) {
    return false;
  }

  if (ITEMS[itemId].type === "resource") {
    return spendResources({
      [itemId]: amount
    });
  }

  if (!inventory[itemId] || inventory[itemId] < amount) {
    return false;
  }

  inventory[itemId] -= amount;

  if (inventory[itemId] <= 0) {
    delete inventory[itemId];
  }

  return true;
}

// 設定背包資料
export function setInventory(data) {
  for (const key of Object.keys(inventory)) {
    delete inventory[key];
  }

  for (const [id, amount] of Object.entries(data || {})) {
    if (!ITEMS[id] || ITEMS[id].type === "resource") {
      continue;
    }

    const count = Math.floor(Number(amount));

    if (Number.isFinite(count) && count > 0) {
      inventory[id] = count;
    }
  }
}

// 清空非資源物品
export function clearInventory() {
  for (const key of Object.keys(inventory)) {
    delete inventory[key];
  }
}
