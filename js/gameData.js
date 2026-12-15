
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
  // ===== 材料 =====
  wood: {
    name: "原木",
    icon: "🪵",
    type: "resource",
    category: "material"
  },
  food: {
    name: "肉類",
    icon: "🍖",
    type: "resource",
    category: "material"
  },
  stone: {
    name: "石材",
    icon: "🪨",
    type: "resource",
    category: "material"
  },
  iron: {
    name: "鐵礦",
    icon: "⛏️",
    type: "resource",
    category: "material"
  },

  // ===== 消耗品 =====
  health_potion: {
    name: "生命藥水",
    icon: "🧪",
    type: "consumable",
    category: "consumable"
  },
  stamina_potion: {
    name: "體力藥水",
    icon: "⚗️",
    type: "consumable",
    category: "consumable"
  },

  // ===== 裝備 =====
  wooden_sword: {
    name: "木劍",
    icon: "🗡️",
    type: "equipment",
    category: "equipment"
  },
  leather_armor: {
    name: "皮革護甲",
    icon: "🛡️",
    type: "equipment",
    category: "equipment"
  },

  // ===== 稀有物品 =====
  ancient_relic: {
    name: "遠古遺物",
    icon: "🏺",
    type: "rare",
    category: "rare"
  },
  gemstone: {
    name: "稀有寶石",
    icon: "💎",
    type: "rare",
    category: "rare"
  }
};


export const GAME_SETTINGS = {
  offlineLimitHours: 8,
  saveInterval: 10000,
  startingResources: {
    wood: 100,
    food: 100,
    stone: 100
  }
};
// ===== 道具製作配方 =====
export const CRAFTING_RECIPES = {
  health_potion: {
    name: "生命藥水",
    icon: "🧪",
    result: "health_potion",
    amount: 1,
    cost: {
      food: 10
    },
    building: "blacksmith",
    description: "製作一瓶生命藥水"
  },

  stamina_potion: {
    name: "體力藥水",
    icon: "⚗️",
    result: "stamina_potion",
    amount: 1,
    cost: {
      food: 15,
      wood: 5
    },
    building: "blacksmith",
    description: "製作一瓶體力藥水"
  },

  wooden_sword: {
    name: "木劍",
    icon: "🗡️",
    result: "wooden_sword",
    amount: 1,
    cost: {
      wood: 30
    },
    building: "blacksmith",
    description: "製作一把木劍"
  }
};
