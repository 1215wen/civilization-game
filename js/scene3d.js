
import * as THREE from
"https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

import { BUILDING_DATA } from "./buildings.js";

let scene;
let camera;
let renderer;
let world;
let animationId;
let buildingModels = {};
let onBuildingClick = null;

let resizeHandler = null;
let controlCleanup = null;

// 相機控制參數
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
      cameraRadius *
      Math.sin(cameraPolar) *
      Math.sin(cameraAzimuth),

    cameraTarget.y +
      cameraRadius *
      Math.cos(cameraPolar),

    cameraTarget.z +
      cameraRadius *
      Math.sin(cameraPolar) *
      Math.cos(cameraAzimuth)
  );

  camera.lookAt(cameraTarget);
}

export function initScene3D(callback) {
  const container = document.getElementById("scene3d");

  if (!container) {
    throw new Error("找不到 3D 主城容器");
  }

  onBuildingClick = callback;

  scene = new THREE.Scene();
  scene.background = new THREE.Color(0xa8def2);

  scene.fog = new THREE.Fog(
    0xa8def2,
    24,
    48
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

  scene.add(
    new THREE.HemisphereLight(
      0xffffff,
      0x718c52,
      2
    )
  );

  const sunlight = new THREE.DirectionalLight(
    0xffffff,
    2
  );

  sunlight.position.set(5, 12, 8);
  sunlight.castShadow = true;
  sunlight.shadow.mapSize.set(2048, 2048);

  scene.add(sunlight);

  world = new THREE.Group();
  scene.add(world);

  createGround();
  createRiver();
  createTrees();
  createVillagers();

  for (const id of Object.keys(BUILDING_DATA)) {
    createBuilding(id);
  }

  updateBuildingModels({
    lumber: 1,
    farm: 1,
    quarry: 1,
    hall: 1
  });

  setupControls();

  resizeHandler = resize;
  window.addEventListener("resize", resizeHandler);

  animate();
}

function material(color) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: 0.85
  });
}

function createBox(
  parent,
  x, y, z,
  width, height, depth,
  color
) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth),
    material(color)
  );

  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;

  parent.add(mesh);
  return mesh;
}

function createBall(parent, x, y, z, radius, color) {
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 16, 12),
    material(color)
  );

  mesh.position.set(x, y, z);
  mesh.castShadow = true;

  parent.add(mesh);
  return mesh;
}

function createGround() {
  createBox(
    world,
    0, -0.3, 0,
    12, 0.5, 12,
    0x79bb50
  );
}

function createRiver() {
  createBox(
    world,
    0, -0.02, 4,
    12, 0.08, 1.2,
    0x55c9e8
  );
}

function createTree(x, z) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  world.add(group);

  createBox(
    group, 0, 0.4, 0,
    0.3, 0.9, 0.3,
    0x79502e
  );

  createBall(group, 0, 1.2, 0, 0.75, 0x399b48);
  createBall(group, -0.35, 1.45, 0, 0.48, 0x54b95c);
  createBall(group, 0.35, 1.45, 0, 0.48, 0x54b95c);
}

function createTrees() {
  createTree(-5, -4);
  createTree(-5, 2);
  createTree(5, -4);
  createTree(5, 2);
}

function createBuilding(id) {
  const data = BUILDING_DATA[id];

  const group = new THREE.Group();

  group.position.set(...data.position);
  group.userData.buildingId = id;

  if (id === "hall") {
    createBox(
      group, 0, 0.7, 0,
      2, 1.4, 2,
      0xb78b58
    );

    createBox(
      group, 0, 1.65, 0,
      2.4, 0.25, 2.4,
      0xd5b16b
    );

    createBall(
      group, 0, 2.15, 0,
      0.55, 0xf2c85d
    );
  } else {
    createBox(
      group, 0, 0.6, 0,
      1.8, 1.2, 1.8,
      data.color
    );

    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(1.45, 1.25, 4),
      material(
        id === "farm" ? 0xb77c39 :
        id === "quarry" ? 0x777e83 :
        0x85512f
      )
    );

    roof.position.y = 1.8;
    roof.rotation.y = Math.PI / 4;
    roof.castShadow = true;

    group.add(roof);

    createBox(
      group, 0, 0.4, 0.93,
      0.5, 0.8, 0.12,
      0x493225
    );
  }

  const hitArea = new THREE.Mesh(
    new THREE.BoxGeometry(2.8, 3.2, 2.8),
    new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      depthWrite: false
    })
  );

  hitArea.position.y = 1.2;
  hitArea.userData.buildingId = id;

  group.add(hitArea);
  world.add(group);

  buildingModels[id] = group;
}

function createVillager(x, z, color) {
  const group = new THREE.Group();

  group.position.set(x, 0, z);
  world.add(group);

  createBall(group, 0, 0.55, 0, 0.32, color);
  createBall(group, 0, 1.05, 0, 0.27, 0xf0bd87);

  createBall(group, -0.1, 1.1, 0.23, 0.04, 0x30251c);
  createBall(group, 0.1, 1.1, 0.23, 0.04, 0x30251c);
}

function createVillagers() {
  createVillager(-2, 4, 0xe8a34e);
  createVillager(0, 4, 0x5798d0);
  createVillager(2, 4, 0xd87878);
}

export function updateBuildingModels(levels = {}) {
  for (const id of Object.keys(buildingModels)) {
    const level = Math.max(1, Number(levels[id]) || 1);
    const group = buildingModels[id];

    const scale = 1 + Math.min(level - 1, 15) * 0.04;
    group.scale.setScalar(scale);
  }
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
      if (Math.abs(event.clientX - startX) +
          Math.abs(event.clientY - startY) > 5) {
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

      if (lastDistance > 0) {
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

      const hits = raycaster.intersectObjects(
        Object.values(buildingModels),
        true
      );

      for (const hit of hits) {
        let object = hit.object;

        while (object && !object.userData.buildingId) {
          object = object.parent;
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

function animate() {
  animationId = requestAnimationFrame(animate);

  renderer.render(scene, camera);
}

export function stopScene3D() {
  if (animationId) {
    cancelAnimationFrame(animationId);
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
