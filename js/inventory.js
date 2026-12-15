
// 背包系統

// 背包物品資料
const inventory = {};

// 取得背包全部物品
export function getInventory() {
  return { ...inventory };
}

// 取得指定物品數量
export function getItemCount(itemId) {
  return inventory[itemId] || 0;
}

// 新增物品
export function addItem(itemId, amount = 1) {
  if (!itemId || amount <= 0) return false;

  inventory[itemId] =
    (inventory[itemId] || 0) + amount;

  return true;
}

// 移除物品
export function removeItem(itemId, amount = 1) {
  if (!inventory[itemId]) return false;
  if (amount <= 0) return false;
  if (inventory[itemId] < amount) return false;

  inventory[itemId] -= amount;

  if (inventory[itemId] <= 0) {
    delete inventory[itemId];
  }

  return true;
}

// 設定背包資料（讀取存檔使用）
export function setInventory(data) {
  for (const key of Object.keys(inventory)) {
    delete inventory[key];
  }

  for (const [id, amount] of Object.entries(data || {})) {
    const count = Number(amount);

    if (Number.isFinite(count) && count > 0) {
      inventory[id] = Math.floor(count);
    }
  }
}

// 清空背包
export function clearInventory() {
  for (const key of Object.keys(inventory)) {
    delete inventory[key];
  }
}
