
export const GAME_INFO = {
  name: "文明大進化",
  subtitle: "從史前部落開始，建立你的文明",
  version: "1.0.0"
};

export const ERAS = [
  {
    id: "prehistoric",
    name: "史前時代",
    icon: "🦴",
    requiredHallLevel: 1
  },
  {
    id: "ancient",
    name: "古代文明",
    icon: "🏺",
    requiredHallLevel: 5
  },
  {
    id: "medieval",
    name: "中世紀",
    icon: "⚔️",
    requiredHallLevel: 10
  },
  {
    id: "industrial",
    name: "工業時代",
    icon: "🏭",
    requiredHallLevel: 15
  },
  {
    id: "modern",
    name: "現代文明",
    icon: "🏙️",
    requiredHallLevel: 20
  },
  {
    id: "future",
    name: "未來文明",
    icon: "🚀",
    requiredHallLevel: 25
  }
];

export const RESOURCES = {
  wood: {
    id: "wood",
    name: "木材",
    icon: "🪵",
    description: "建築與生產的重要材料"
  },
  food: {
    id: "food",
    name: "食物",
    icon: "🍖",
    description: "維持部落運作的基本資源"
  },
  stone: {
    id: "stone",
    name: "石頭",
    icon: "🪨",
    description: "用於建築與文明發展"
  }
};

export const ITEMS = {
  wood: {
    name: "原木",
    icon: "🪵",
    type: "resource"
  },
  food: {
    name: "肉類",
    icon: "🍖",
    type: "resource"
  },
  stone: {
    name: "石材",
    icon: "🪨",
    type: "resource"
  }
};

export const GAME_SETTINGS = {
  offlineLimitHours: 8,
  saveIntervalSeconds: 10,
  startingResources: {
    wood: 100,
    food: 100,
    stone: 100
  }
};
