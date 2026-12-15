
import * as THREE from
  "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

import { BUILDING_DATA } from "./buildings.js";

let scene;
let camera;
let renderer;
let world;
let animationId;
let buildingModels = {};
let resourceModels = [];
// 資源重生設定
const RESOURCE_RESPAWN_TIME = 10;

// 正在等待重生的資源
let respawningResources = [];
let onBuildingClick = null;
let onResourceClick = null;

let resizeHandler = null;
let controlCleanup = null;

const cameraTarget = new THREE.Vector3(0, 0, 0);

let cameraRadius = 17;
let cameraAzimuth = Math.PI / 4;
let cameraPolar = Math.PI / 3;

const MIN_RADIUS = 8;
const MAX_RADIUS = 28;

function updateCamera() {
  cameraPolar = THREE.MathUtils.clamp(
    cameraPolar,
    0.12,
    Math.PI / 2.05
  );

  cameraRadius = THREE.MathUtils.clamp(
    cameraRadius,
    MIN_RADIUS,
    MAX_RADIUS
  );

  camera.position.set(
    cameraTarget.x +
      cameraRadius * Math.sin(cameraPolar) *
      Math.sin(cameraAzimuth),
    cameraTarget.y +
      cameraRadius * Math.cos(cameraPolar),
    cameraTarget.z +
      cameraRadius * Math.sin(cameraPolar) *
      Math.cos(cameraAzimuth)
  );

  camera.lookAt(cameraTarget);
}

// 材質工具
function createMaterial(color, roughness = 0.85) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness
  });
}

// 方形模型
function createBox(
  parent,
  x, y, z,
  width, height, depth,
  color
) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth),
    createMaterial(color)
  );

  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;

  parent.add(mesh);
  return mesh;
}

// 球形模型
function createBall(
  parent, x, y, z,
  radius, color
) {
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 24, 16),
    createMaterial(color)
  );

  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;

  parent.add(mesh);
  return mesh;
}

// 圓柱模型
function createCylinder(
  parent,
  x, y, z,
  radiusTop, radiusBottom,
  height, color,
  segments = 12
) {
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(
      radiusTop,
      radiusBottom,
      height,
      segments
    ),
    createMaterial(color)
  );

  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;

  parent.add(mesh);
  return mesh;
}

// 木樑
function createBeam(
  parent,
  start,
  end,
  thickness,
  color
) {
  const direction = new THREE.Vector3()
    .subVectors(end, start);

  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(
      thickness,
      thickness,
      direction.length(),
      8
    ),
    createMaterial(color)
  );

  mesh.position.copy(start)
    .add(end)
    .multiplyScalar(0.5);

  mesh.quaternion.setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    direction.normalize()
  );

  mesh.castShadow = true;
  parent.add(mesh);

  return mesh;
}

// 地面
function createGround() {
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 24),
    createMaterial(0x668b45)
  );

  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.06;
  ground.receiveShadow = true;
  world.add(ground);

  // 草地細節
  for (let i = 0; i < 90; i++) {
    const x = (Math.random() - 0.5) * 22;
    const z = (Math.random() - 0.5) * 22;

    createBall(
      world, x, 0, z,
      0.035 + Math.random() * 0.035,
      0x8cae58
    );
  }
}

// 河流
function createRiver() {
  const river = new THREE.Mesh(
    new THREE.PlaneGeometry(22, 1.5),
    new THREE.MeshStandardMaterial({
      color: 0x398eb4,
      roughness: 0.25,
      metalness: 0.1
    })
  );

  river.rotation.x = -Math.PI / 2;
  river.position.set(0, 0.015, 5);
  world.add(river);

  // 河岸
  for (let i = 0; i < 2; i++) {
    const bank = createBox(
      world, 0, 0.015, i === 0 ? 4.15 : 5.85,
      22, 0.06, 0.16,
      0x9a865c
    );
  }
}

// 樹木
function createTree(x, z, size = 1) {
  const tree = new THREE.Group();

  tree.position.set(x, 0, z);
  tree.scale.setScalar(size);

  // 設定為可採集木材的資源
  tree.userData.resourceId = "wood";
  tree.userData.resourceAmount = 1;

  world.add(tree);

  createCylinder(
    tree, 0, 0.75, 0,
    0.16, 0.23, 1.5,
    0x60402b
  );

  createBall(tree, 0, 1.8, 0, 0.85, 0x315e32);
  createBall(tree, -0.4, 2.05, 0.1, 0.58, 0x47783a);
  createBall(tree, 0.4, 2.1, -0.1, 0.55, 0x3d7137);
  createBall(tree, 0, 2.45, 0, 0.48, 0x578a43);

    // 建立隱形點擊範圍
  const hitArea = new THREE.Mesh(
    new THREE.SphereGeometry(1.3, 16, 12),
    new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      depthWrite: false
    })
  );

  hitArea.position.set(0, 1.8, 0);
  tree.add(hitArea);
  
  resourceModels.push(tree);
}

function createTrees() {
  createTree(-7, -5, 1.2);
  createTree(-7, 1, 0.9);
  createTree(7, -5, 1.1);
  createTree(7, 2, 1.2);
  createTree(-5, 6, 0.8);
  createTree(5, 6, 0.9);
}
// 食物採集點
function createFoodNode(x, z) {
  const node = new THREE.Group();

  node.position.set(x, 0, z);
  node.userData.resourceId = "food";
  node.userData.resourceAmount = 1;

  world.add(node);

  // 綠色灌木
  createBall(node, 0, 0.55, 0, 0.65, 0x47783a);
  createBall(node, -0.35, 0.7, 0.1, 0.4, 0x568c42);
  createBall(node, 0.35, 0.7, -0.1, 0.4, 0x568c42);

  // 紅色果實
  createBall(node, -0.25, 0.9, 0.3, 0.12, 0xc83232);
  createBall(node, 0.2, 0.95, 0.25, 0.12, 0xc83232);
  createBall(node, 0, 0.75, -0.3, 0.12, 0xc83232);

  resourceModels.push(node);
}

// 石頭採集點
function createStoneNode(x, z) {
  const node = new THREE.Group();

  node.position.set(x, 0, z);
  node.userData.resourceId = "stone";
  node.userData.resourceAmount = 1;

  world.add(node);

  createBall(node, 0, 0.45, 0, 0.65, 0x777777);
  createBall(node, -0.4, 0.35, 0.1, 0.4, 0x929292);
  createBall(node, 0.35, 0.35, -0.15, 0.42, 0x686868);

  resourceModels.push(node);
}

// 建立食物與石頭資源
function createResourceNodes() {
  // 食物
  createFoodNode(-9, -3);
  createFoodNode(9, -3);

  // 石頭
  createStoneNode(-9, 1);
  createStoneNode(9, 1);
}
// 移除已採集的資源
export function removeResourceModel(object) {
  if (!object) return;

  // 暫時隱藏資源
  object.visible = false;

  // 從可採集清單移除
  const index = resourceModels.indexOf(object);

  if (index !== -1) {
    resourceModels.splice(index, 1);
  }

  // 記錄這個資源自己的重生時間
  respawningResources.push({
    object,
    respawnAt: Date.now() + RESOURCE_RESPAWN_TIME * 1000
  });
}

// 房屋斜屋頂
function createRoof(parent, width, depth, height, color) {
  const roof = new THREE.Group();
  parent.add(roof);

  const left = createBox(
    roof, -width / 4, height / 2, 0,
    width / 2 + 0.15, 0.16, depth + 0.35,
    color
  );

  left.rotation.z = -0.48;

  const right = createBox(
    roof, width / 4, height / 2, 0,
    width / 2 + 0.15, 0.16, depth + 0.35,
    color
  );

  right.rotation.z = 0.48;

  return roof;
}

// 房屋門窗
function createDoor(parent, x, y, z) {
  createBox(
    parent, x, y, z,
    0.42, 0.85, 0.09,
    0x493020
  );

  createBall(
    parent, x + 0.13, y, z + 0.055,
    0.035, 0xe2b45c
  );
}

function createWindow(parent, x, y, z) {
  createBox(
    parent, x, y, z,
    0.38, 0.38, 0.08,
    0x473c2c
  );

  createBox(
    parent, x, y, z + 0.05,
    0.27, 0.27, 0.025,
    0x78a9a9
  );

  createBox(
    parent, x, y, z + 0.07,
    0.045, 0.32, 0.025,
    0x49301f
  );

  createBox(
    parent, x, y, z + 0.07,
    0.32, 0.045, 0.025,
    0x49301f
  );
}

// 木材工坊
function createLumberWorkshop(group) {
  createBox(
    group, 0, 0.1, 0,
    2.5, 0.2, 2.3,
    0x66503a
  );

  createBox(
    group, 0, 0.85, 0,
    2.1, 1.35, 1.9,
    0x9a6339
  );

  // 木造橫樑
  for (let y of [0.35, 0.75, 1.15, 1.5]) {
    createBox(
      group, 0, y, 0.98,
      2.15, 0.09, 0.09,
      0x573923
    );
  }

  createDoor(group, 0, 0.53, 1.0);
  createWindow(group, -0.7, 1.0, 1.0);
  createWindow(group, 0.7, 1.0, 1.0);

  createRoof(group, 2.8, 2.5, 1.05, 0x563b28);

  // 煙囪
  createBox(
    group, 0.75, 2.25, -0.45,
    0.35, 1.15, 0.35,
    0x77675b
  );

  // 原木堆
  for (let i = 0; i < 5; i++) {
    const log = createCylinder(
      group,
      -1.55 + (i % 2) * 0.15,
      0.22 + Math.floor(i / 2) * 0.2,
      -0.4 + (i % 3) * 0.25,
      0.12, 0.12, 1.1,
      0x86532e
    );

    log.rotation.z = Math.PI / 2;
  }
}

// 食物農場
function createFarm(group) {
  createBox(
    group, 0, 0.1, 0,
    2.5, 0.2, 2.3,
    0x66503a
  );

  createBox(
    group, 0, 0.75, 0,
    1.9, 1.15, 1.7,
    0xc3a06c
  );

  createRoof(group, 2.6, 2.3, 1.0, 0x80603a);

  createDoor(group, 0, 0.52, 0.9);
  createWindow(group, -0.62, 0.95, 0.9);
  createWindow(group, 0.62, 0.95, 0.9);

  // 農田
  createBox(
    group, 2.0, 0.06, -0.6,
    1.35, 0.12, 2.3,
    0x70502e
  );

  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 5; col++) {
      const crop = createCylinder(
        group,
        1.55 + col * 0.22,
        0.25,
        -1.45 + row * 0.45,
        0.035, 0.025, 0.45,
        0x8da947,
        6
      );

      crop.rotation.z = -0.15;
    }
  }

  // 圍欄
  for (let i = 0; i < 5; i++) {
    createBox(
      group, 2.8, 0.35, -1.5 + i * 0.55,
      0.1, 0.7, 0.1,
      0x68472b
    );
  }

  createBox(
    group, 2.8, 0.45, -0.4,
    0.1, 0.1, 2.2,
    0x68472b
  );
}

// 岩石
function createRock(parent, x, y, z, size, color) {
  const rock = new THREE.Mesh(
    new THREE.DodecahedronGeometry(size, 1),
    createMaterial(color)
  );

  rock.position.set(x, y, z);
  rock.scale.set(1.1, 0.8, 0.9);
  rock.rotation.set(
    Math.random(),
    Math.random(),
    Math.random()
  );

  rock.castShadow = true;
  rock.receiveShadow = true;
  parent.add(rock);

  return rock;
}

// 採石場
function createQuarry(group) {
  createBox(
    group, 0, 0.08, 0,
    2.6, 0.16, 2.4,
    0x77766e
  );

  // 大型岩石
  createRock(group, -0.7, 0.7, -0.5, 0.85, 0x777d80);
  createRock(group, 0.1, 0.5, -0.65, 0.65, 0x969b9d);
  createRock(group, 0.75, 0.65, -0.45, 0.75, 0x656d71);

  // 石材堆
  for (let i = 0; i < 8; i++) {
    createRock(
      group,
      -1.1 + (i % 3) * 0.35,
      0.18 + Math.floor(i / 3) * 0.2,
      1.0 + (i % 2) * 0.25,
      0.2,
      0x9a9d9c
    );
  }

  // 木製吊架
  createBeam(
    group,
    new THREE.Vector3(-1.2, 0.15, 1.1),
    new THREE.Vector3(-1.2, 2.2, 1.1),
    0.09, 0x68452c
  );

  createBeam(
    group,
    new THREE.Vector3(0.8, 0.15, 1.1),
    new THREE.Vector3(0.8, 2.2, 1.1),
    0.09, 0x68452c
  );

  createBeam(
    group,
    new THREE.Vector3(-1.2, 2.2, 1.1),
    new THREE.Vector3(0.8, 2.2, 1.1),
    0.09, 0x68452c
  );
}

// 族長大廳
function createHall(group) {
  createBox(
    group, 0, 0.2, 0,
    3.3, 0.4, 3.0,
    0x77736a
  );

  createBox(
    group, 0, 1.15, 0,
    2.8, 1.6, 2.5,
    0x94704c
  );

  // 石材底部
  createBox(
    group, 0, 0.55, 0,
    2.95, 0.35, 2.65,
    0x77736a
  );

  // 木柱
  for (const x of [-1.15, 1.15]) {
    for (const z of [-1.0, 1.0]) {
      createCylinder(
        group, x, 1.55, z,
        0.11, 0.13, 2.2,
        0x573923
      );
    }
  }

  createDoor(group, 0, 0.9, 1.28);
  createWindow(group, -0.95, 1.45, 1.28);
  createWindow(group, 0.95, 1.45, 1.28);

  createRoof(group, 3.4, 3.0, 1.35, 0x493328);

  // 旗桿
  createCylinder(
    group, 0, 3.0, -1.1,
    0.045, 0.045, 1.7,
    0x573923
  );

  const flag = createBox(
    group, 0.28, 3.55, -1.1,
    0.55, 0.4, 0.04,
    0x9c342b
  );

  flag.rotation.z = -0.12;

  // 階梯
  for (let i = 0; i < 3; i++) {
    createBox(
      group, 0, 0.12 + i * 0.12, 1.55 + i * 0.3,
      1.6 - i * 0.2, 0.15, 0.35,
      0x77736a
    );
  }
}

// 建立建築
function createBuilding(id) {
  const data = BUILDING_DATA[id];

  const group = new THREE.Group();
  group.position.set(...data.position);
  group.userData.buildingId = id;

  if (id === "lumber") createLumberWorkshop(group);
  if (id === "farm") createFarm(group);
  if (id === "quarry") createQuarry(group);
  if (id === "hall") createHall(group);

  // 升級裝飾層
  const upgradeDetails = [];

  for (let stage = 1; stage <= 5; stage++) {
    const details = new THREE.Group();

    if (id === "lumber") {
      createBox(
        details, 0, 2.55 + stage * 0.08, -0.9,
        0.7 + stage * 0.12, 0.12, 0.12,
        0x68452c
      );
    }

    if (id === "farm") {
      createBox(
        details, 2.0, 0.12, -0.6,
        0.25 + stage * 0.1, 0.08, 0.25,
        0x9aaf48
      );
    }

    if (id === "quarry") {
      createRock(
        details, 1.25, 0.2 + stage * 0.1, -0.9,
        0.18 + stage * 0.025, 0x858b8e
      );
    }

    if (id === "hall") {
      createBox(
        details, 0, 3.7 + stage * 0.08, -1.1,
        0.2 + stage * 0.1, 0.3, 0.05,
        0xb88c43
      );
    }

    details.visible = false;
    group.add(details);
    upgradeDetails.push(details);
  }

  group.userData.upgradeDetails = upgradeDetails;

  // 不可見的點擊範圍
  const hitArea = new THREE.Mesh(
    new THREE.BoxGeometry(4.5, 5.5, 4.5),
    new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      depthWrite: false
    })
  );

  hitArea.position.y = 1.5;
  hitArea.userData.buildingId = id;
  group.add(hitArea);

  world.add(group);
  buildingModels[id] = group;
}

// 更新建築等級外觀

export function updateBuildingModels(levels = {}, owned = {}) {
  for (const id of Object.keys(buildingModels)) {
    const group = buildingModels[id];

    // 判斷玩家是否已經建造這棟建築
    const isOwned = owned[id] === true;

    // 未建造的建築不顯示
    group.visible = isOwned;

    if (!isOwned) continue;

    const level = Math.max(
      1,
      Number(levels[id]) || 1
    );

    const stage = Math.min(
      5,
      Math.floor(level / 5)
    );

    const details = group.userData.upgradeDetails || [];

    details.forEach((item, index) => {
      item.visible = index < stage;
    });

    // 每五級略微增加建築規模
    const scale = 1 + Math.min(level - 1, 24) * 0.008;
    group.scale.setScalar(scale);
  }
}


// 村民
function createVillager(x, z, color) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  world.add(group);

  // 身體
  createCylinder(
    group, 0, 0.48, 0,
    0.22, 0.28, 0.65,
    color
  );

  // 頭部
  createBall(
    group, 0, 0.98, 0,
    0.25, 0xe5b58b
  );

  // 頭髮
  createBall(
    group, 0, 1.13, -0.04,
    0.25, 0x493020
  );

  // 眼睛
  createBall(
    group, -0.09, 1.0, 0.22,
    0.035, 0x30251c
  );

  createBall(
    group, 0.09, 1.0, 0.22,
    0.035, 0x30251c
  );

  // 腿部
  createCylinder(
    group, -0.12, 0.12, 0,
    0.07, 0.08, 0.3,
    0x493c32
  );

  createCylinder(
    group, 0.12, 0.12, 0,
    0.07, 0.08, 0.3,
    0x493c32
  );
}

function createVillagers() {
  createVillager(-1.5, 4, 0x9b633d);
  createVillager(0, 3.5, 0x526f91);
  createVillager(1.5, 4, 0x8c514b);
}

// 場景初始化
export function initScene3D(callback, resourceCallback) {
  const container = document.getElementById("scene3d");

  if (!container) {
    throw new Error("找不到 3D 主城容器");
  }

  onBuildingClick = callback;
  onResourceClick = resourceCallback;

  scene = new THREE.Scene();
  scene.background = new THREE.Color(0xa8c9d4);

  scene.fog = new THREE.Fog(
    0xa8c9d4,
    28,
    55
  );

  camera = new THREE.PerspectiveCamera(
    45,
    container.clientWidth / container.clientHeight,
    0.1,
    100
  );

  updateCamera();

  renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false
  });

  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio || 1, 2)
  );

  renderer.setSize(
    container.clientWidth,
    container.clientHeight
  );

  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  container.innerHTML = "";
  container.appendChild(renderer.domElement);

  // 環境光
  scene.add(
    new THREE.HemisphereLight(
      0xffffff,
      0x65734b,
      2
    )
  );

  // 太陽光
  const sunlight = new THREE.DirectionalLight(
    0xfff0d5,
    2.5
  );

  sunlight.position.set(8, 15, 10);
  sunlight.castShadow = true;

  sunlight.shadow.mapSize.set(2048, 2048);
  sunlight.shadow.camera.left = -18;
  sunlight.shadow.camera.right = 18;
  sunlight.shadow.camera.top = 18;
  sunlight.shadow.camera.bottom = -18;

  scene.add(sunlight);

  world = new THREE.Group();
  scene.add(world);

  // 建立世界
  createGround();
  createRiver();
  createTrees();
  createResourceNodes();
  createVillagers();

  // 建立四棟建築
  for (const id of Object.keys(BUILDING_DATA)) {
    createBuilding(id);
  }

  setupControls();

  resizeHandler = resize;
  window.addEventListener("resize", resizeHandler);

  animate();
}

// 自由 3D 觸控及滑鼠控制
function setupControls() {
  const element = renderer.domElement;

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  const pointers = new Map();

  let startX = 0;
  let startY = 0;
  let moved = false;

  let lastDistance = 0;
  let lastMidX = 0;
  let lastMidY = 0;

  function pointerDown(event) {
    pointers.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY
    });

    element.setPointerCapture(event.pointerId);

    if (pointers.size === 1) {
      startX = event.clientX;
      startY = event.clientY;
      moved = false;
    }

    if (pointers.size === 2) {
      const points = [...pointers.values()];

      lastDistance = Math.hypot(
        points[0].x - points[1].x,
        points[0].y - points[1].y
      );

      lastMidX = (points[0].x + points[1].x) / 2;
      lastMidY = (points[0].y + points[1].y) / 2;

      moved = true;
    }
  }

  function pointerMove(event) {
    if (!pointers.has(event.pointerId)) return;

    const previous = pointers.get(event.pointerId);

    const dx = event.clientX - previous.x;
    const dy = event.clientY - previous.y;

    pointers.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY
    });

    if (pointers.size === 1) {
      if (
        Math.abs(event.clientX - startX) +
        Math.abs(event.clientY - startY) > 5
      ) {
        moved = true;
      }

      cameraAzimuth -= dx * 0.008;
      cameraPolar += dy * 0.008;

      updateCamera();
    }

    if (pointers.size === 2) {
      const points = [...pointers.values()];

      const distance = Math.hypot(
        points[0].x - points[1].x,
        points[0].y - points[1].y
      );

      const midX = (points[0].x + points[1].x) / 2;
      const midY = (points[0].y + points[1].y) / 2;

      if (distance > 0 && lastDistance > 0) {
        cameraRadius *= lastDistance / distance;
      }

      cameraAzimuth -= (midX - lastMidX) * 0.004;
      cameraPolar += (midY - lastMidY) * 0.004;

      lastDistance = distance;
      lastMidX = midX;
      lastMidY = midY;

      updateCamera();
    }
  }

  function pointerUp(event) {
    if (!pointers.has(event.pointerId)) return;

    pointers.delete(event.pointerId);

    if (element.hasPointerCapture(event.pointerId)) {
      element.releasePointerCapture(event.pointerId);
    }

    if (pointers.size === 0 && !moved) {
      const rect = element.getBoundingClientRect();

      pointer.x =
        ((event.clientX - rect.left) / rect.width) * 2 - 1;

      pointer.y =
        -((event.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointer, camera);

      const targets = [
        ...Object.values(buildingModels),
        ...resourceModels
      ];

      const hits = raycaster.intersectObjects(
        targets,
        true
      );

      for (const hit of hits) {
        let object = hit.object;

        while (
          object &&
          !object.userData.buildingId &&
          !object.userData.resourceId
        ) {
          object = object.parent;
        }

        if (object?.userData.resourceId) {
          onResourceClick?.(
            object.userData.resourceId,
            object.userData.resourceAmount,
            object
          );
          break;
        }

        if (object?.userData.buildingId) {
          onBuildingClick?.(object.userData.buildingId);
          break;
        }
      }
    }

    if (pointers.size === 1) {
      const remaining = [...pointers.values()][0];

      startX = remaining.x;
      startY = remaining.y;
      moved = true;
    }
  }

  function pointerCancel(event) {
    pointers.delete(event.pointerId);
    moved = true;
  }

  function wheel(event) {
    event.preventDefault();

    cameraRadius *= event.deltaY > 0 ? 1.08 : 0.92;

    updateCamera();
  }

  element.style.touchAction = "none";

  element.addEventListener("pointerdown", pointerDown);
  element.addEventListener("pointermove", pointerMove);
  element.addEventListener("pointerup", pointerUp);
  element.addEventListener("pointercancel", pointerCancel);

  element.addEventListener("wheel", wheel, {
    passive: false
  });

  controlCleanup = () => {
    element.removeEventListener("pointerdown", pointerDown);
    element.removeEventListener("pointermove", pointerMove);
    element.removeEventListener("pointerup", pointerUp);
    element.removeEventListener("pointercancel", pointerCancel);
    element.removeEventListener("wheel", wheel);
  };
}

// 畫面尺寸調整
function resize() {
  if (!renderer || !camera) return;

  const container = document.getElementById("scene3d");

  if (!container) return;

  const width = container.clientWidth;
  const height = container.clientHeight;

  if (!width || !height) return;

  camera.aspect = width / height;
  camera.updateProjectionMatrix();

  renderer.setSize(width, height);
}

// 動畫
function animate() {
  animationId = requestAnimationFrame(animate);
  // 檢查資源是否到達重生時間
  const now = Date.now();

  for (let i = respawningResources.length - 1; i >= 0; i--) {
    const item = respawningResources[i];

    if (now >= item.respawnAt) {
      // 讓資源重新出現
      item.object.visible = true;

      // 加回可採集清單
      resourceModels.push(item.object);

      // 移除重生紀錄
      respawningResources.splice(i, 1);
    }
  }
  renderer.render(scene, camera);
}

// 停止 3D 場景
export function stopScene3D() {
  if (animationId) {
    cancelAnimationFrame(animationId);
    animationId = null;
  }

  if (resizeHandler) {
    window.removeEventListener("resize", resizeHandler);
    resizeHandler = null;
  }

  if (controlCleanup) {
    controlCleanup();
    controlCleanup = null;
  }

  if (renderer) {
    renderer.dispose();
    renderer.domElement.remove();
    renderer = null;
  }

  buildingModels = {};
}

