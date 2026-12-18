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
camera.position.z = 5;

const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true, // makes the empty scene transparent
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setClearColor(0x000000, 0);

renderer.domElement.classList.add("obj-layer");
document.body.appendChild(renderer.domElement);

const light = new THREE.DirectionalLight(0xffffff, 3);
light.position.set(2, 2, 5);
scene.add(light);

scene.add(new THREE.AmbientLight(0xffffff, 1));

const loader = new GLTFLoader();

loader.load(
    "/assets/bunny2.glb",
    (gltf) => {
        scene.add(gltf.scene);
    },
    undefined,
    (error) => console.error("Could not load GLB:", error)
);

function animate() {
    requestAnimationFrame(animate);
    renderer.render(scene, camera);
}

animate();

window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});


// import * as THREE from 'three';
// import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// const scene = new THREE.Scene();

// const camera = new THREE.PerspectiveCamera(
//     75,
//     window.innerWidth / window.innerHeight,
//     0.1,
//     1000
// );

// const renderer = new THREE.WebGLRenderer({ antialias: true });
// renderer.setSize(window.innerWidth, window.innerHeight);
// document.body.appendChild(renderer.domElement);

// camera.position.z = 5;

// // Add lighting
// const light = new THREE.DirectionalLight(0xffffff, 3);
// light.position.set(2, 2, 5);
// scene.add(light);

// const loader = new GLTFLoader();

// loader.load(
//     'assets/bunny2.glb',
//     function (gltf) {
//         scene.add(gltf.scene);
//         renderer.render(scene, camera);
//     },
//     undefined,
//     function (error) {
//         console.error('Error loading model:', error);
//     }
// );


// import * as THREE from 'three';
// import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// const scene = new THREE.Scene();
// const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);

// const renderer = new THREE.WebGLRenderer();
// renderer.setSize(window.innerWidth, window.innerHeight);
// document.body.appendChild(renderer.domElement);

// // const geometry = new THREE.BoxGeometry(1, 1, 1);
// // const material = new THREE.MeshBasicMaterial({ color: 0x00ff00 });
// // const cube = new THREE.Mesh(geometry, material);
// // scene.add(cube);

// camera.position.z = 5;

// const loader = new GLTFLoader();

// loader.load( '/assets/bunny.gltf', function ( gltf ) {

//   scene.add( gltf.scene );

// }, undefined, function ( error ) {

//   console.error( error );

// } );

// // function animate(time) {
// //     cube.rotation.x = time / 2000;
// //     cube.rotation.y = time / 1000;
// //     renderer.render(scene, camera);
// // }
// // renderer.setAnimationLoop(animate);