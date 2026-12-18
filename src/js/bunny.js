import * as THREE from "three";
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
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
let controls;
let objToRender = "yarn";
let modelGroup = new THREE.Group();
scene.add(modelGroup);

const loader = new GLTFLoader();

new EXRLoader().load("/assets/studio_black_soft_light.exr", (texture) => {
  texture.mapping = THREE.EquirectangularReflectionMapping;

  scene.environment = texture; // lights and reflections
  // scene.background = texture; // uncomment only to show the studio behind it
});

loader.load(`/assets/${objToRender}.glb`, function (gltf) {
  object = gltf.scene;

  const box = new THREE.Box3().setFromObject(object);
  const center = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());

  // Center the model
  object.position.sub(center);
  modelGroup.add(object);

  // Automatically position camera to fit this model's scale
  const maxDimension = Math.max(size.x, size.y, size.z);
  const distance =
    (maxDimension / 2) /
    Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));

  camera.position.set(0, 0, distance * 1.8);
  camera.near = maxDimension / 100;
  camera.far = maxDimension * 100;
  camera.updateProjectionMatrix();

  console.log("Loaded yarn model:", size);
}, undefined, function (error) {
  console.error(error);
});

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  alpha: true,
});
renderer.setSize(window.innerWidth, window.innerHeight);

// add renderer to dom
renderer.domElement.classList.add("obj-layer");
document.body.appendChild(renderer.domElement);

// cam position
// camera.position.set(0, 0, 200);

// lighting
const topLight = new THREE.DirectionalLight(0xffffff, 1);
topLight.position.set(500, 500, 500);
topLight.castShadow = true;
scene.add(topLight);

const ambientLight = new THREE.AmbientLight(0x333333, 2);
scene.add(ambientLight);

if (objToRender == "yarn") {
  controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 0, 0);
  controls.update();
}

function animate() {
  requestAnimationFrame(animate);

  if (hands.length > 0 && isPinching && object) {
    // console.log(pinchX);
    // console.log(pinchY);
    modelGroup.rotation.y = -3 + pinchX / window.innerWidth * 3;
    modelGroup.rotation.x = -1.2 + pinchY * 2.5 / window.innerHeight;
  }

  renderer.render(scene, camera);
}

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();