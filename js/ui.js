
import { ERAS, ITEMS } from "./gameData.js";

import {
  getInventory
} from "./inventory.js";
import {
  getCraftingRecipes
} from "./crafting.js";
import {
  getPopulation,
  setWorkers,
  setSoldiers
} from "./population.js";
import {
  getResources,
  formatResource
} from "./resources.js";

import {
  BUILDING_DATA,
  BUILDING_CATALOG,
  getBuilding,
  getUpgradeCost,
  getProduction,
  getBuildingLevels,
  getOwnedBuildings,
  getAllBuildings,
  buildBuilding
} from "./buildings.js";

let selectedBuilding = null;
let selectedInventoryCategory = "material";

const inventoryCategories = {
  material: "🪵 材料",
  consumable: "🧪 消耗品",
  equipment: "🛡️ 裝備",
  rare: "💎 稀有物品"
};

let uiActions = {
  onUpgrade: null,
  onBuild: null,
  onCraft: null
};

const resourceNames = {
  wood: "木材",
  food: "食物",
  stone: "石頭"
};

const resourceIcons = {
  wood: "🪵",
  food: "🍎",
  stone: "🪨"
};

function getBuildingInfo(id) {
  const data = BUILDING_DATA[id] || {};
  const building = getBuilding(id) || {};

  return {
    ...data,
    ...building
  };
}

function formatNumber(value) {
  if (typeof formatResource === "function") {
    return formatResource(value || 0);
  }

  return Math.floor(value || 0).toLocaleString("zh-TW");
}

function formatCost(cost) {
  if (!cost) return "資料載入中";

  if (typeof cost === "number") {
    return formatNumber(cost);
  }

  return Object.entries(cost)
    .map(([resource, amount]) => {
      const name = resourceNames[resource] || resource;
      const icon = resourceIcons[resource] || "";
      return `${icon}${name} ${formatNumber(amount)}`;
    })
    .join("、");
}

function formatProduction(production) {
  if (typeof production === "number") {
    return `${formatNumber(production)} / 秒`;
  }

  if (!production || typeof production !== "object") {
    return "0 / 秒";
  }

  return Object.entries(production)
    .map(([resource, amount]) => {
      const icon = resourceIcons[resource] || "";
      const name = resourceNames[resource] || resource;

      return `${icon}${name} +${formatNumber(amount)}/秒`;
    })
    .join("、");
}

// 更新資源顯示
export function updateResourceUI() {
  const panel = document.getElementById("resourcePanel");
  if (!panel) return;

  const resources = getResources() || {};

  panel.innerHTML = `
    <div class="resource-card">
      <span>🪵 木材</span>
      <strong>${formatNumber(resources.wood)}</strong>
    </div>

    <div class="resource-card">
      <span>🍎 食物</span>
      <strong>${formatNumber(resources.food)}</strong>
    </div>

    <div class="resource-card">
      <span>🪨 石頭</span>
      <strong>${formatNumber(resources.stone)}</strong>
    </div>
  `;
}

// 更新文明時代
export function updateCivilizationUI() {
  const panel = document.getElementById("civilizationPanel");
  if (!panel) return;

  const levels = getBuildingLevels() || {};
  const hallLevel = levels.hall || 0;

  const eraIndex = Math.min(
    Math.max(0, Math.floor((Math.max(1, hallLevel) - 1) / 5)),
    ERAS.length - 1
  );

  const era = ERAS[eraIndex] || {};

  const eraName =
    typeof era === "string"
      ? era
      : era.name || "史前時代";

  panel.innerHTML = `
    <div class="civilization-info">
      <span>🏛️ 文明時代</span>
      <strong>${eraName}</strong>
      <span>${hallLevel > 0 ? `族長大廳 Lv.${hallLevel}` : "族長大廳尚未建造"}</span>
    </div>
  `;
}
// 顯示背包
export function renderInventory() {
  const panel = document.getElementById("inventoryPanel");
  if (!panel) return;

  const inventory = getInventory();

  const items = Object.entries(ITEMS)
    .filter(([id, item]) => {
      return (
        item.category === selectedInventoryCategory &&
        (inventory[id] || 0) > 0
      );
    });

  panel.innerHTML = `
    <div class="inventory-container">
      <h2>🎒 我的背包</h2>

      <div class="inventory-tabs">
        ${Object.entries(inventoryCategories)
          .map(([id, name]) => `
            <button
              class="inventory-tab ${
                selectedInventoryCategory === id ? "active" : ""
              }"
              data-category="${id}"
            >
              ${name}
            </button>
          `).join("")}
      </div>

      <div class="inventory-list">
        ${
          items.length > 0
            ? items.map(([id, item]) => `
                <div class="inventory-item">
                  <span class="inventory-item-icon">${item.icon}</span>
                  <span class="inventory-item-name">${item.name}</span>
                  <strong>×${formatNumber(inventory[id])}</strong>
                </div>
              `).join("")
            : "<p class='inventory-empty'>目前沒有物品</p>"
        }
      </div>
    </div>
  `;

  panel.querySelectorAll("[data-category]").forEach(button => {
    button.addEventListener("click", () => {
      selectedInventoryCategory = button.dataset.category;
      renderInventory();
    });
  });
}
// 顯示道具製作清單
export function renderCrafting() {
  const panel = document.getElementById("craftingPanel");
  if (!panel) return;

  const recipes = getCraftingRecipes();

  panel.innerHTML = `
    <div class="crafting-container">
      <h2>⚒️ 道具製作</h2>

      <div class="crafting-list">
        ${Object.entries(recipes).map(([id, recipe]) => `
          <div class="crafting-item">
            <div class="crafting-item-info">
              <span class="crafting-icon">${recipe.icon}</span>
              <div>
                <strong>${recipe.name}</strong>
                <p>${recipe.description}</p>
                <small>材料：${formatCost(recipe.cost)}</small>
              </div>
            </div>

            <button
              class="craft-button"
              data-craft="${id}"
            >
              製作
            </button>
          </div>
        `).join("")}
      </div>
    </div>
  `;

  panel.querySelectorAll("[data-craft]").forEach(button => {
    button.addEventListener("click", () => {
      const id = button.dataset.craft;

      if (typeof uiActions.onCraft === "function") {
        uiActions.onCraft(id);
      }
    });
  });
}
// ===== 顯示居民資訊 =====
export function renderPopulation() {
  const panel = document.getElementById("populationPanel");
  if (!panel) return;

  const population = getPopulation();

  panel.innerHTML = `
    <div class="population-container">
      <h2>👥 部落人口</h2>

      <div class="population-total">
        <strong>${population.total}</strong>
        <span> / ${population.capacity}</span>
      </div>

      <div class="population-list">
        <div class="population-item">
          <span>👷 工人</span>
          <strong>${population.workers}</strong>
          <button data-worker="-1">−</button>
          <button data-worker="1">＋</button>
        </div>

        <div class="population-item">
          <span>🧑 閒置居民</span>
          <strong>${population.idle}</strong>
        </div>

        <div class="population-item">
          <span>⚔️ 士兵</span>
          <strong>${population.soldiers}</strong>
          <button data-soldier="-1">−</button>
          <button data-soldier="1">＋</button>
        </div>
      </div>
    </div>
  `;

  panel.querySelectorAll("[data-worker]").forEach(button => {
    button.addEventListener("click", () => {
      const amount = Number(button.dataset.worker);
      setWorkers(population.workers + amount);
      updateUI();
      saveGame();
    });
  });

  panel.querySelectorAll("[data-soldier]").forEach(button => {
    button.addEventListener("click", () => {
      const amount = Number(button.dataset.soldier);
      setSoldiers(population.soldiers + amount);
      updateUI();
      saveGame();
    });
  });
}
// 顯示所有建築
export function renderBuildingList() {
  const panel = document.getElementById("buildingPanel");
  if (!panel) return;

  const buildings = getAllBuildings();

  panel.innerHTML = `
    <h2>🏘️ 我的文明建築</h2>
    <div class="building-list">
      ${
        buildings.length > 0
          ? buildings.map(building => `
              <button
                class="building-card ${selectedBuilding === building.id ? "selected" : ""}"
                data-building="${building.id}"
              >
                <span class="building-icon">${building.icon || "🏠"}</span>
                <span class="building-name">${building.name}</span>
                <span class="building-level">Lv.${building.level}</span>
              </button>
            `).join("")
          : "<p>目前還沒有建築，先收集資源再開始建造吧！</p>"
      }
    </div>
  `;

  panel.querySelectorAll("[data-building]").forEach(button => {
    button.addEventListener("click", () => {
      showBuildingDetails(button.dataset.building);
    });
  });
}
// 顯示可建造建築
export function renderBuildList() {
  const panel = document.getElementById("actionPanel");
  if (!panel) return;

  const owned = getOwnedBuildings();
  const catalog = {
    ...BUILDING_DATA,
    ...BUILDING_CATALOG
  };

  const available = Object.entries(catalog)
    .filter(([id]) => !owned[id]);

  panel.innerHTML = `
    <h2>🔨 可建造建築</h2>
    <div class="building-list">
      ${
        available.length > 0
          ? available.map(([id, building]) => `
              <button
                class="building-card"
                data-build="${id}"
              >
                <span class="building-icon">${building.icon || "🏠"}</span>
                <span class="building-name">${building.name}</span>
                <span class="building-level">建造</span>
              </button>
            `).join("")
          : "<p>所有建築都已建造！</p>"
      }
    </div>
  `;

  panel.querySelectorAll("[data-build]").forEach(button => {
    button.addEventListener("click", () => {
      const id = button.dataset.build;

      if (typeof uiActions.onBuild === "function") {
        uiActions.onBuild(id);
      }
    });
  });
}

// 顯示單棟建築詳細資料
export function showBuildingDetails(id) {
  if (!BUILDING_DATA[id]) return;

  selectedBuilding = id;

  const panel = document.getElementById("detailPanel");
  if (!panel) return;

  const building = getBuildingInfo(id);
  const levels = getBuildingLevels() || {};
  const level = levels[id] || 1;

  const name = building.name || id;
  const icon = building.icon || "🏠";
  const description = building.description || "持續發展這座建築，提升文明的生產能力。";

  const cost = getUpgradeCost(id);
  const production = building.resource
  ? {
      [building.resource]: building.production
    }
  : 0;

  panel.innerHTML = `
    <div class="building-detail">
      <div class="building-detail-title">
        <span class="building-detail-icon">${icon}</span>
        <div>
          <h2>${name}</h2>
          <p>目前等級：Lv.${level}</p>
        </div>
      </div>

      <p>${description}</p>

      <div class="building-detail-info">
        <div>
          <span>目前產量</span>
          <strong>${formatProduction(production)}</strong>
        </div>

        <div>
          <span>下一級花費</span>
          <strong>${formatCost(cost)}</strong>
        </div>
      </div>

      <button id="upgradeBuildingButton" class="upgrade-button">
        ⬆️ 升級 ${name}
      </button>
    </div>
  `;

  const upgradeButton = document.getElementById("upgradeBuildingButton");

  if (upgradeButton) {
    upgradeButton.addEventListener("click", () => {
      if (typeof uiActions.onUpgrade === "function") {
        uiActions.onUpgrade(id);
      }
    });
  }

  renderBuildingList();
}

// 顯示遊戲訊息
export function showMessage(message) {
  const panel = document.getElementById("messagePanel");
  if (!panel) return;

  panel.textContent = message;
}

// 設定介面按鈕動作
export function setUIActions(actions = {}) {
  uiActions = {
    ...uiActions,
    ...actions
  };
}

// 更新整個遊戲介面
export function updateUI() {
  updateResourceUI();
  updateCivilizationUI();
  renderBuildingList();
  renderBuildList();
  renderInventory();
  renderCrafting();
  renderPopulation();

  if (selectedBuilding) {
    showBuildingDetails(selectedBuilding);
  }
}
