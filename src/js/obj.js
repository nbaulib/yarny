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

const modelGroup = new THREE.Group();
scene.add(modelGroup);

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

// Environment lighting from Stager
new EXRLoader().load("/assets/studio_black_soft_light.exr", (texture) => {
  texture.mapping = THREE.EquirectangularReflectionMapping;
  scene.environment = texture;

  // Uncomment if you want the studio image as the background:
  // scene.background = texture;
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
  `/assets/${objToRender}.glb`,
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

function animate() {
  requestAnimationFrame(animate);

  // Rotate model using a hand pinch
  if (hands.length > 0 && isPinching && object) {
    modelGroup.rotation.y =
      -3 + (pinchX / window.innerWidth) * 3;

    modelGroup.rotation.x =
      -1.2 + (pinchY / window.innerHeight) * 2.5;
  }

  controls.update();
  renderer.render(scene, camera);
}

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();