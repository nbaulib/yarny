import * as THREE from "three";
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);

let object;
let controls;
let objToRender = "bunny2";

const loader = new GLTFLoader();

loader.load(`/assets/${objToRender}.glb`, function (gltf) {

  object = gltf.scene;
  // scene.add( gltf.scene );
  scene.add(object);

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
camera.position.set(0, 0, 200);

// lighting
const topLight = new THREE.DirectionalLight(0xffffff, 1);
topLight.position.set(500, 500, 500);
topLight.castShadow = true;
scene.add(topLight);

const ambientLight = new THREE.AmbientLight(0x333333, 1);
scene.add(ambientLight);

// 
if (objToRender == "bunny2") {
  // controls.enabled = false;		//stop current orbit
  // controls.reset();				//clear values and ongoing process
  // camera.position.set(-1, 2, 5);	//apply any changes
  // camera.lookAt(0, 0, 0);
  // controls.target = vect3;
  // controls.enabled = true;		//start new orbit
  controls = new OrbitControls(camera, renderer.domElement);
}

function animate() {
  requestAnimationFrame(animate);

  if (hands.length > 0 && isPinching && object && objToRender === "bunny2") {
    // console.log(pinchX);
    // console.log(pinchY);
    object.rotation.y = -3 + pinchX / window.innerWidth * 3;
    object.rotation.x = -1.2 + pinchY * 2.5 / window.innerHeight;
  }

  renderer.render(scene, camera);
}

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();