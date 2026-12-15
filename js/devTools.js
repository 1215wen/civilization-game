
import { ITEMS } from "./gameData.js";

import {
  getResources,
  setResources
} from "./resources.js";

import {
  addItem
} from "./inventory.js";

import {
  getPopulation,
  setPopulation
} from "./population.js";

import {
  getBuildingLevels,
  setBuildingLevels,
  getOwnedBuildings,
  setOwnedBuildings
} from "./buildings.js";

const BUILDINGS = {
  lumber: "木材工坊",
  farm: "食物農場",
  quarry: "採石場",
  hall: "族長大廳",
  warehouse: "倉庫",
  barracks: "兵營",
  blacksmith: "鐵匠鋪",
  research: "研究所"
};

let callbacks = {
  onRefresh: null,
  onSave: null
};

function createInput(label, value, id) {
  return `
    <label style="display:block;margin:10px 0;">
      ${label}
      <input
        id="${id}"
        type="number"
        min="0"
        value="${value}"
        style="width:100%;padding:9px;margin-top:5px;
        box-sizing:border-box;"
      >
    </label>
  `;
}

function createDevPanel() {
  if (document.getElementById("devToolsPanel")) return;

  const button = document.createElement("button");
  button.textContent = "🛠 開發者";
  button.style.cssText = `
    position:fixed;
    right:12px;
    bottom:15px;
    z-index:9999;
    padding:10px 14px;
    border-radius:10px;
    border:1px solid #777;
    background:#263b2b;
    color:white;
    font-weight:bold;
  `;

  const panel = document.createElement("div");
  panel.id = "devToolsPanel";

  panel.style.cssText = `
    display:none;
    position:fixed;
    inset:5%;
    z-index:10000;
    overflow-y:auto;
    padding:18px;
    border-radius:14px;
    background:#202b24;
    color:white;
    box-shadow:0 0 0 9999px #0009;
    font-size:14px;
  `;

  panel.innerHTML = `
    <div style="display:flex;justify-content:space-between;">
      <h2>🛠 開發者控制台</h2>
      <button id="devClose">✕ 關閉</button>
    </div>

    <hr>

    <h3>📦 修改資源</h3>
    ${createInput("木材", 0, "devWood")}
    ${createInput("食物", 0, "devFood")}
    ${createInput("石材", 0, "devStone")}
    <button id="devSetResources">套用資源數量</button>
    <button id="devAddResources">全部增加 100,000</button>

    <hr>

    <h3>🎒 增加道具</h3>
    <select id="devItem" style="width:100%;padding:9px;">
      ${Object.entries(ITEMS)
        .filter(([id, item]) => item.type !== "resource")
        .map(([id, item]) =>
          `<option value="${id}">${item.icon} ${item.name}</option>`
        ).join("")}
    </select>
    ${createInput("增加數量", 100, "devItemAmount")}
    <button id="devAddItem">增加道具</button>

    <hr>

    <h3>👥 修改人口</h3>
    ${createInput("總人口", 5, "devTotal")}
    ${createInput("工人", 3, "devWorkers")}
    ${createInput("士兵", 0, "devSoldiers")}
    ${createInput("人口容量", 10, "devCapacity")}
    <button id="devSetPopulation">套用人口</button>

    <hr>

    <h3>🏠 修改建築等級</h3>
    <div id="devBuildings"></div>
    <button id="devSetBuildings">套用建築等級</button>

    <hr>

    <button id="devSave" style="padding:12px;">
      💾 儲存所有修改
    </button>

    <p style="color:#ffd27a;">
      注意：這是測試工具，修改會直接影響目前遊戲存檔。
    </p>
  `;

  document.body.append(button, panel);

  button.addEventListener("click", () => {
    refreshDevPanel();
    panel.style.display = "block";
  });

  panel.querySelector("#devClose").onclick = () => {
    panel.style.display = "none";
  };

  panel.querySelector("#devSetResources").onclick = () => {
    setResources({
      wood: numberValue("devWood"),
      food: numberValue("devFood"),
      stone: numberValue("devStone")
    });

    refreshGame();
  };

  panel.querySelector("#devAddResources").onclick = () => {
    const resources = getResources();

    setResources({
      wood: resources.wood + 100000,
      food: resources.food + 100000,
      stone: resources.stone + 100000
    });

    refreshGame();
  };

  panel.querySelector("#devAddItem").onclick = () => {
    const id = panel.querySelector("#devItem").value;
    const amount = numberValue("devItemAmount");

    if (amount > 0) {
      addItem(id, amount);
      refreshGame();
    }
  };

  panel.querySelector("#devSetPopulation").onclick = () => {
    const total = numberValue("devTotal");
    const workers = numberValue("devWorkers");
    const soldiers = numberValue("devSoldiers");
    const capacity = numberValue("devCapacity");

    if (workers + soldiers > total) {
      alert("工人與士兵總數不能超過總人口。");
      return;
    }

    setPopulation({
      total,
      workers,
      soldiers,
      capacity
    });

    refreshGame();
  };

  panel.querySelector("#devSetBuildings").onclick = () => {
    const levels = getBuildingLevels();
    const owned = getOwnedBuildings();

    for (const id of Object.keys(BUILDINGS)) {
      const level = numberValue("devBuilding_" + id);

      levels[id] = level;
      owned[id] = level > 0;
    }

    setBuildingLevels(levels);
    setOwnedBuildings(owned);

    refreshGame();
  };

  panel.querySelector("#devSave").onclick = () => {
    refreshGame();
    callbacks.onSave?.();
    alert("測試資料已儲存！");
  };
}

function numberValue(id) {
  const input = document.getElementById(id);
  return Math.max(0, Math.floor(Number(input?.value) || 0));
}

function refreshDevPanel() {
  const resources = getResources();
  const population = getPopulation();
  const levels = getBuildingLevels();

  document.getElementById("devWood").value = resources.wood;
  document.getElementById("devFood").value = resources.food;
  document.getElementById("devStone").value = resources.stone;

  document.getElementById("devTotal").value = population.total;
  document.getElementById("devWorkers").value = population.workers;
  document.getElementById("devSoldiers").value = population.soldiers;
  document.getElementById("devCapacity").value = population.capacity;

  const buildingPanel = document.getElementById("devBuildings");

  buildingPanel.innerHTML = Object.entries(BUILDINGS)
    .map(([id, name]) =>
      createInput(name, levels[id] || 0, "devBuilding_" + id)
    ).join("");
}

function refreshGame() {
  callbacks.onRefresh?.();
}

export function initDevTools(options = {}) {
  callbacks = {
    ...callbacks,
    ...options
  };

  createDevPanel();
}
