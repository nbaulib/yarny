import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { EXRLoader } from "three/addons/loaders/EXRLoader.js";

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);

let object;
const objToRender = "yarn";
const assetUrl = (filename) => `${import.meta.env.BASE_URL}assets/${filename}`;

const modelGroup = new THREE.Group();
scene.add(modelGroup);

const MAX_LR = 1.2;
const MAX_UD = 0.5;
const ROTATION_SMOOTHING = 1.2;
const timer = new THREE.Timer();
timer.connect(document);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  alpha: true
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.domElement.classList.add("obj-layer");
document.body.appendChild(renderer.domElement);

// Mouse / trackpad controls
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 0, 0);
controls.enableDamping = true;
controls.dampingFactor = 0.06;

// env lighting from stager
new EXRLoader().load(assetUrl("studio_black_soft_light.exr"), (texture) => {
  texture.mapping = THREE.EquirectangularReflectionMapping;
  scene.environment = texture;
});

// Extra lighting
const topLight = new THREE.DirectionalLight(0xffffff, 1);
topLight.position.set(500, 500, 500);
scene.add(topLight);

const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
scene.add(ambientLight);

// Load model
const loader = new GLTFLoader();

loader.load(
  assetUrl(`${objToRender}.glb`),
  (gltf) => {
    object = gltf.scene;

    const box = new THREE.Box3().setFromObject(object);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());

    // Center model on the scene origin
    object.position.sub(center);
    modelGroup.add(object);

    // Fit camera automatically, then move it farther back
    const maxDimension = Math.max(size.x, size.y, size.z);
    const distance =
      (maxDimension / 2) /
      Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));

    camera.position.set(0, 0, distance * 1.8);
    camera.near = maxDimension / 100;
    camera.far = maxDimension * 100;
    camera.updateProjectionMatrix();

    controls.update();

    console.log("Loaded yarn model:", size);
  },
  undefined,
  (error) => {
    console.error("Could not load model:", error);
  }
);

let lookYaw = 0;
let lookPitch = 0;

function getTargetLook() {
  const pinches = window.pinches;

  // no hands return to center
  if (!pinches || !pinches.left || !pinches.right) {
    return { yaw: 0, pitch: 0 };   
  }

  const leftPinch = pinches.left;
  const rightPinch = pinches.right;

  const W = window.innerWidth;
  const H = window.innerHeight;

  // midpoint of both pinches
  const avgX = (leftPinch.x + rightPinch.x) / 2;
  const avgY = (leftPinch.y + rightPinch.y) / 2;

  // normalize to |x| < 1
  let nx = THREE.MathUtils.clamp((avgX - W / 2) / (W / 2), -1, 1);
  let ny = THREE.MathUtils.clamp((avgY - H / 2) / (H / 2), -1, 1);

  return {
    yaw: nx * MAX_LR,
    pitch: ny * MAX_UD
  };
}

function animate(timestamp) {
  requestAnimationFrame(animate);

  timer.update(timestamp);
  const deltaTime = timer.getDelta();

  const target = getTargetLook();

  // frame-rate smoothing
  const t = 1 - Math.exp(-ROTATION_SMOOTHING * deltaTime);
  lookYaw = THREE.MathUtils.lerp(lookYaw, target.yaw, t);
  lookPitch = THREE.MathUtils.lerp(lookPitch, target.pitch, t);

  // pivot centered model
  modelGroup.rotation.set(lookPitch, lookYaw, 0);

  controls.update();
  renderer.render(scene, camera);
}

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();
