// ===== 居民系統 =====

let population = {
  total: 5,
  workers: 3,
  idle: 2,
  soldiers: 0,
  capacity: 10
};

// 取得人口資料
export function getPopulation() {
  return { ...population };
}

// 增加人口
export function addPopulation(amount = 1) {
  amount = Math.floor(Number(amount));

  if (!Number.isFinite(amount) || amount <= 0) {
    return false;
  }

  if (population.total + amount > population.capacity) {
    return false;
  }

  population.total += amount;
  population.idle += amount;

  return true;
}

// 減少人口
export function removePopulation(amount = 1) {
  amount = Math.floor(Number(amount));

  if (!Number.isFinite(amount) || amount <= 0) {
    return false;
  }

  if (population.total < amount) {
    return false;
  }

  population.total -= amount;
  population.idle = Math.min(
    population.idle,
    population.total
  );

  return true;
}

// 設定人口容量
export function setPopulationCapacity(amount) {
  population.capacity = Math.max(
    population.total,
    Math.floor(Number(amount) || 0)
  );
}

// 設定人口資料
export function setPopulation(data = {}) {
  const total = Math.max(0, Math.floor(Number(data.total) || 0));
  const workers = Math.max(0, Math.floor(Number(data.workers) || 0));
  const soldiers = Math.max(0, Math.floor(Number(data.soldiers) || 0));

  population = {
    total,
    workers: Math.min(workers, total),
    soldiers: Math.min(soldiers, total - Math.min(workers, total)),
    idle: Math.max(0, total - workers - soldiers),
    capacity: Math.max(total, Math.floor(Number(data.capacity) || 10))
  };
}
// 分配工人
export function setWorkers(amount) {
  amount = Math.floor(Number(amount));

  if (!Number.isFinite(amount) || amount < 0) {
    return false;
  }

  if (amount > population.total - population.soldiers) {
    return false;
  }

  population.workers = amount;

  population.idle =
    population.total -
    population.workers -
    population.soldiers;

  return true;
}

// 分配士兵
export function setSoldiers(amount) {
  amount = Math.floor(Number(amount));

  if (!Number.isFinite(amount) || amount < 0) {
    return false;
  }

  if (amount > population.total - population.workers) {
    return false;
  }

  population.soldiers = amount;

  population.idle =
    population.total -
    population.workers -
    population.soldiers;

  return true;
}