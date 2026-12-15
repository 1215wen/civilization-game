
import { GAME_INFO, GAME_SETTINGS } from "./gameData.js";

import {
  craftItem
} from "./crafting.js";

import {
  initTechnologyUI
} from "./technologyUI.js";

import {
  getProduction,
  getBuildingLevels,
  getOwnedBuildings,
  upgradeBuilding,
  buildBuilding
} from "./buildings.js";

import {
  addProduction,
  addResource
} from "./resources.js";

import {
  saveGame,
  loadGame
} from "./save.js";

import {
  initScene3D,
  updateBuildingModels,
  stopScene3D,
  removeResourceModel
} from "./scene3d.js";

import {
  updateUI,
  updateResourceUI,
  showBuildingDetails,
  showMessage,
  setUIActions
} from "./ui.js";

import {
  initDevTools
} from "./devTools.js";

let productionTimer = null;
let saveTimer = null;
let gameStarted = false;

// 隱藏載入畫面
function hideLoadingScreen() {
  const loading = document.getElementById("loadingScreen");

  if (loading) {
    loading.style.display = "none";
  }
}

// 顯示啟動錯誤
function showStartupError(error) {
  console.error("遊戲啟動失敗：", error);

  const loading = document.getElementById("loadingScreen");

  if (loading) {
    loading.style.display = "none";
  }

  showMessage(
    "遊戲啟動失敗，請確認網路連線並重新整理頁面。錯誤：" +
    (error?.message || "未知錯誤")
  );
}

// 更新 3D 建築外觀

function refreshScene() {
  updateBuildingModels(
    getBuildingLevels(),
    getOwnedBuildings()
  );
}


// 升級單棟建築
function handleUpgrade(buildingId) {
  const result = upgradeBuilding(buildingId);

  if (!result || !result.success) {
    showMessage(result?.message || "升級失敗，請檢查資源是否足夠。");
    return;
  }

  updateUI();
  refreshScene();

  showBuildingDetails(buildingId);

  showMessage(result.message || "建築升級成功！");
}
// 製作道具
function handleCraft(recipeId) {
  const result = craftItem(recipeId);

  if (!result || !result.success) {
    showMessage(result?.message || "製作失敗。");
    return;
  }

  updateUI();
  saveGame();

  showMessage(result.message);
}
// 建造新建築
function handleBuild(buildingId) {
  const result = buildBuilding(buildingId);

  if (!result || !result.success) {
    showMessage(
      result?.message || "建造失敗，請檢查資源是否足夠。"
    );
    return;
  }

  updateUI();
  refreshScene();
  showBuildingDetails(buildingId);

  showMessage(result.message || "建築建造成功！");
}
// 處理資源採集
function handleResourceClick(resourceId, amount, object) {
  if (!resourceId || !amount) return;

  addResource(resourceId, amount);

  // 採集後移除資源物件
  if (object) {
    removeResourceModel(object);
  }

  updateResourceUI();
  saveGame();

  const names = {
    wood: "木材",
    food: "食物",
    stone: "石頭"
  };

  showMessage(
    `成功採集 ${names[resourceId] || resourceId} +${amount}！`
  );
}

// 每秒自動生產資源
function startProduction() {
  if (productionTimer) {
    clearInterval(productionTimer);
  }

  productionTimer = setInterval(() => {
    const production = getProduction();

    if (production) {
      addProduction(production, 1);
    }

      updateResourceUI();
  }, 1000);
}

// 定期自動存檔
function startAutoSave() {
  if (saveTimer) {
    clearInterval(saveTimer);
  }

  const saveInterval =
    GAME_SETTINGS?.saveInterval || 10000;

  saveTimer = setInterval(() => {
    saveGame();
  }, saveInterval);
}

// 離開頁面時存檔
function setupPageSave() {
  window.addEventListener("pagehide", () => {
    saveGame();
  });
}

// 初始化遊戲
async function startGame() {
  if (gameStarted) return;

  try {
    showMessage("正在載入文明世界……");

    // 先讀取存檔及計算離線收益
    const saveResult = loadGame();

    // 設定介面升級按鈕
    setUIActions({
      onUpgrade: handleUpgrade,
      onBuild: handleBuild,
      onCraft: handleCraft
    });

    // 更新遊戲介面
    updateUI();
    // 初始化科技研究介面
    initTechnologyUI({
      onRefresh: () => {
        updateUI();
        refreshScene();
      },
      onSave: () => {
        saveGame();
      }
    });
    // 初始化開發者控制台
    initDevTools({
      onRefresh: () => {
        updateUI();
        refreshScene();
      },
      onSave: () => {
        saveGame();
      }
    });

    // 初始化 3D 場景
    await initScene3D(
      (buildingId) => {
        showBuildingDetails(buildingId);
      },
      (resourceId, amount, object) => {
        handleResourceClick(resourceId, amount, object);
      }
    );

    // 更新建築模型等級
    refreshScene();

    // 啟動自動生產及存檔
    startProduction();
    startAutoSave();
    setupPageSave();

    gameStarted = true;

    hideLoadingScreen();

    if (saveResult?.offlineSeconds > 0) {
      const minutes = Math.floor(
        saveResult.offlineSeconds / 60
      );

      showMessage(
        `歡迎回來！已領取離線收益 ${minutes} 分鐘。`
      );
    } else {
      showMessage("文明世界已準備就緒！");
    }

    updateUI();

    console.log(
      `${GAME_INFO?.title || "文明大進化"} 啟動完成`
    );

  } catch (error) {
    showStartupError(error);
  }
}

// 停止遊戲計時器
function stopGame() {
  if (productionTimer) {
    clearInterval(productionTimer);
    productionTimer = null;
  }

  if (saveTimer) {
    clearInterval(saveTimer);
    saveTimer = null;
  }

  saveGame();
  stopScene3D();
}

// 頁面載入完成後啟動
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", startGame);
} else {
  startGame();
}

// 提供其他模組使用
export {
  startGame,
  stopGame,
  handleUpgrade
};
