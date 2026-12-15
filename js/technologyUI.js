
import {
  TECHNOLOGY_DATA,
  getTechnologies,
  startResearch
} from "./technology.js";

import { formatResource } from "./resources.js";

let refreshCallback = null;
let saveCallback = null;
let timer = null;

function renderTechnology() {
  const panel = document.getElementById("technologyPanel");
  if (!panel) return;

  const state = getTechnologies();

  const current = state.current;

  panel.innerHTML = `
    <div class="crafting-container">
      <h2>🔬 科技研究</h2>

      ${
        current
          ? `
            <div class="crafting-item">
              <strong>
                正在研究：${TECHNOLOGY_DATA[current.id].name}
              </strong>
              <p>
                剩餘時間：
                ${Math.max(
                  0,
                  Math.ceil((current.endTime - Date.now()) / 1000)
                )} 秒
              </p>
            </div>
          `
          : `
            <p>目前沒有進行中的研究。</p>
          `
      }

      <div class="crafting-list">
        ${Object.values(TECHNOLOGY_DATA).map(tech => {
          const researched = state.researched.includes(tech.id);
          const researching = current?.id === tech.id;

          const cost = Object.entries(tech.cost)
            .map(([id, amount]) => {
              const names = {
                wood: "木材",
                food: "食物",
                stone: "石材"
              };

              return `${names[id] || id} ${formatResource(amount)}`;
            })
            .join("、");

          return `
            <div class="crafting-item">
              <strong>
                ${tech.icon} ${tech.name}
              </strong>

              <p>${tech.description}</p>
              <p>研究時間：${tech.duration} 秒</p>
              <p>研究成本：${cost}</p>

              <p>
                研究效果：
                ${Object.entries(tech.bonus)
                  .map(([id, bonus]) => {
                    const names = {
                      wood: "木材",
                      food: "食物",
                      stone: "石材"
                    };

                    return `${names[id]} +${bonus * 100}%`;
                  })
                  .join("、")}
              </p>

              ${
                researched
                  ? `<strong>✅ 已完成研究</strong>`
                  : researching
                    ? `<strong>⏳ 研究中</strong>`
                    : `<button data-research="${tech.id}">
                        開始研究
                      </button>`
              }
            </div>
          `;
        }).join("")}
      </div>
    </div>
  `;

  panel.querySelectorAll("[data-research]").forEach(button => {
    button.addEventListener("click", () => {
      const result = startResearch(button.dataset.research);

      if (!result.success) {
        alert(result.message);
        return;
      }

      saveCallback?.();
      refreshCallback?.();
      renderTechnology();

      alert(result.message);
    });
  });
}

export function initTechnologyUI(options = {}) {
  refreshCallback = options.onRefresh || null;
  saveCallback = options.onSave || null;

  let panel = document.getElementById("technologyPanel");

  if (!panel) {
    panel = document.createElement("section");
    panel.id = "technologyPanel";

    const game = document.getElementById("game");

    if (game) {
      game.appendChild(panel);
    }
  }

  renderTechnology();

  if (timer) {
    clearInterval(timer);
  }

  timer = setInterval(() => {
    const before = getTechnologies();
    renderTechnology();

    if (!before.current) return;

    if (Date.now() >= before.current.endTime) {
      saveCallback?.();
      refreshCallback?.();
    }
  }, 1000);
}
