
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

export function initScene3D(callback) {
  const container = document.getElementById("scene3d");

  if (!container) {
    throw new Error("找不到 3D 主城容器");
  }

  onBuildingClick = callback;

  scene = new THREE.Scene();
  scene.background = new THREE.Color(0xa8def2);

  camera = new THREE.PerspectiveCamera(
    45,
    container.clientWidth / container.clientHeight,
    0.1,
    100
  );

  camera.position.set(10, 10, 12);
  camera.lookAt(0, 0, 0);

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

  window.addEventListener("resize", resize);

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

  // 建築點擊範圍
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

function setupControls() {
  const element = renderer.domElement;

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  let dragging = false;
  let moved = false;
  let lastX = 0;
  let lastY = 0;

  element.style.touchAction = "none";

  element.addEventListener("pointerdown", event => {
    dragging = true;
    moved = false;

    lastX = event.clientX;
    lastY = event.clientY;

    element.setPointerCapture(event.pointerId);
  });

  element.addEventListener("pointermove", event => {
    if (!dragging) return;

    const dx = event.clientX - lastX;
    const dy = event.clientY - lastY;

    if (Math.abs(dx) + Math.abs(dy) > 5) {
      moved = true;
    }

    if (moved) {
      world.rotation.y += dx * 0.008;
      world.rotation.x += dy * 0.002;
      world.rotation.x = THREE.MathUtils.clamp(
        world.rotation.x,
        -0.15,
        0.15
      );
    }

    lastX = event.clientX;
    lastY = event.clientY;
  });

  element.addEventListener("pointerup", event => {
    if (!dragging) return;

    dragging = false;

    if (element.hasPointerCapture(event.pointerId)) {
      element.releasePointerCapture(event.pointerId);
    }

    if (moved) return;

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

      while (
        object &&
        !object.userData.buildingId
      ) {
        object = object.parent;
      }

      if (object && object.userData.buildingId) {
        onBuildingClick?.(object.userData.buildingId);
        break;
      }
    }
  });

  element.addEventListener("pointercancel", () => {
    dragging = false;
    moved = true;
  });

  element.addEventListener("wheel", event => {
    event.preventDefault();

    camera.position.multiplyScalar(
      event.deltaY > 0 ? 1.08 : 0.92
    );

    camera.position.clampLength(8, 23);
  }, { passive: false });
}

function resize() {
  if (!renderer || !camera) return;

  const container = document.getElementById("scene3d");
  if (!container) return;

  camera.aspect =
    container.clientWidth / container.clientHeight;

  camera.updateProjectionMatrix();

  renderer.setSize(
    container.clientWidth,
    container.clientHeight
  );
}

function animate() {
  animationId = requestAnimationFrame(animate);
  renderer.render(scene, camera);
}

export function stopScene3D() {
  if (animationId) {
    cancelAnimationFrame(animationId);
  }

  window.removeEventListener("resize", resize);

  if (renderer) {
    renderer.dispose();
    renderer.domElement.remove();
  }

  buildingModels = {};
}
