
import { ERAS } from "./gameData.js";
import {
  getResources,
  formatResource
} from "./resources.js";

import {
  BUILDING_DATA,
  getBuilding,
  getUpgradeCost,
  getProduction,
  getBuildingLevels
} from "./buildings.js";

let selectedBuilding = "hall";

let uiActions = {
  onUpgrade: null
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
  const hallLevel = levels.hall || 1;

  const eraIndex = Math.min(
    Math.floor((hallLevel - 1) / 5),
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
      <span>族長大廳 Lv.${hallLevel}</span>
    </div>
  `;
}

// 顯示所有建築
export function renderBuildingList() {
  const panel = document.getElementById("buildingPanel");
  if (!panel) return;

  panel.innerHTML = `
    <h2>🏘️ 我的文明建築</h2>
    <div class="building-list">
      ${Object.entries(BUILDING_DATA).map(([id, data]) => {
        const building = getBuildingInfo(id);
        const levels = getBuildingLevels() || {};
        const level = levels[id] || 1;

        const name = building.name || data.name || id;
        const icon = building.icon || data.icon || "🏠";

        return `
          <button
            class="building-card ${selectedBuilding === id ? "selected" : ""}"
            data-building="${id}"
          >
            <span class="building-icon">${icon}</span>
            <span class="building-name">${name}</span>
            <span class="building-level">Lv.${level}</span>
          </button>
        `;
      }).join("")}
    </div>
  `;

  panel.querySelectorAll("[data-building]").forEach(button => {
    button.addEventListener("click", () => {
      showBuildingDetails(button.dataset.building);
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

  if (selectedBuilding) {
    showBuildingDetails(selectedBuilding);
  }
}
