import { Arm } from "./arm.js";

/*
----- Coding Tutorial by Patt Vira ----- 
Name: Springy Chain with matter.js (p5.js)
Video Tutorial: https://youtu.be/sWUxWiJqocM

Connect with Patt: @pattvira
https://www.pattvira.com/
----------------------------------------
*/

// super global
let pinchX = 0;
let pinchY = 0;
let isPinching = false;

// ml5.js
let handPose;
let video;
let hands = [];
const assetUrl = (filename) => `${import.meta.env.BASE_URL}assets/${filename}`;
let backgroundImage;

const THUMB_TIP = 4;
const INDEX_TIP = 8;

// matter.js
const { Engine } = window.Matter;
let engine;
let rightArm;
let leftArm;
let num = 8;
let radius = 8;
let length = 40;

// CANVAS SIZE
let videoWidth = 800;
let videoHeight = 600;

let scaleFactor;
let scaledWidth;
let scaledHeight;
let offsetX;
let offsetY;

// AUDIO
let osc;
let audioStarted = false;

const scaleNotes = [
  65.41, 73.42, 77.78, 98.00, 116.54,   // C2
  130.81, 146.83, 155.56, 196.00, 233.08, // C3
  261.63, 293.66, 311.13, 392.00, 466.16, // C4
  523.25, 587.33, 622.25, 783.99          // C5
];

let currentPitch = 196;

// HELPER FUNCTIONS
function calculateVideoScale() {
  scaleFactor = max(
    width / videoWidth,
    height / videoHeight
  );

  scaledWidth = videoWidth * scaleFactor;
  scaledHeight = videoHeight * scaleFactor;

  offsetX = (width - scaledWidth) / 2;
  offsetY = (height - scaledHeight) / 2;
}

function mapHandPoint(point) {
  return {
    x: point.x * scaleFactor + offsetX,
    y: point.y * scaleFactor + offsetY
  };
}

function startAudio() {
  if (audioStarted || !osc) return;

  userStartAudio();
  osc.start();
  audioStarted = true;
}

// Browser audio must begin from a click or tap
// what happens if i take this out
// if needed how can i make the user know they must click the page
window.addEventListener("pointerdown", startAudio);

async function setup() {
  createCanvas(windowWidth, windowHeight);
  backgroundImage = await loadImage(assetUrl('desk-Camera.png'));

  // AUDIO
  osc = new p5.Oscillator("triangle");
  osc.freq(196);
  osc.amp(0);

  engine = Engine.create();
  // num , radius, length, anchorX, anchorY, offset
  leftArm = new Arm(engine, num, radius, length, (window.innerWidth / 2) - 210, 500, -50);
  rightArm = new Arm(engine, num, radius, length, (window.innerWidth / 2) + 230, 500, 50);

  // load model  
  handPose = await ml5.handPose({ flipped: true });

  video = createCapture(VIDEO, { flipped: true });
  video.size(800, 600);
  video.hide();

  handPose.detectStart(video, gotHands);
  calculateVideoScale();
}

function draw() {

  background(backgroundImage);
  Engine.update(engine);

  let leftPinch = null;
  let rightPinch = null;

  let leftArmEnd = null;
  let rightArmEnd = null;
  isPinching = false;

  for (const hand of hands) {
    const thumb = hand.keypoints[THUMB_TIP];
    const index = hand.keypoints[INDEX_TIP];

    if (!thumb || !index) continue;

    const thumbScaled = mapHandPoint(thumb);
    const indexScaled = mapHandPoint(index);

    noStroke();
    circle(thumbScaled.x, thumbScaled.y, 10);
    circle(indexScaled.x, indexScaled.y, 10);

    pinchX = (indexScaled.x + thumbScaled.x) / 2;
    pinchY = (indexScaled.y + thumbScaled.y) / 2;

    const d = dist(index.x, index.y, thumb.x, thumb.y);
    const arm = hand.handedness === "Left" ? leftArm : rightArm;

    if (d < 30) {
      arm.follow(pinchX, pinchY);
      isPinching = true;

      const armEnd = arm.bodies[arm.bodies.length - 1].position;

      if (hand.handedness === "Left") {
        leftArmEnd = armEnd;
        leftPinch = { x: pinchX, y: pinchY };
      }

      if (hand.handedness === "Right") {
        rightArmEnd = armEnd;
        rightPinch = { x: pinchX, y: pinchY };
      }
    }
  }

  if (audioStarted) {
    // pitch height
    if (rightArmEnd) {
      const noteIndex = round(
        map(
          rightArmEnd.y,
          height,
          0,
          0,
          scaleNotes.length - 1,
          true
        )
      );
      currentPitch = scaleNotes[noteIndex];
    }

    // volume distance from shoulder
    if (leftArmEnd) {
      const maxReach = (num - 1) * length;

      const leftDistance = dist(leftArmEnd.x,
        leftArmEnd.y,
        leftArm.anchorX,
        leftArm.anchorY
      );

      const volume = map(
        leftDistance,
        0,
        maxReach,
        0.02,
        0.25,
        true
      );

      osc.freq(currentPitch, 0.04);
      osc.amp(volume, 0.08);
    } else {
      osc.amp(0, 0.15);
    }
  }

  rightArm.display();
  leftArm.display();

  if (!audioStarted) {
    push();
    fill(255);
    noStroke();
    textAlign(CENTER, CENTER);
    textSize(24);
    text("Click anywhere to start sound", width / 2, 50);
    pop();
  }

  window.pinches = { left: leftPinch, right: rightPinch };
}

function gotHands(results) {
  hands = results;
}

// p5's global mode looks for these callbacks on window. Explicit assignment
// lets Vite bundle this file as a module for production deployment.
window.setup = setup;
window.draw = draw;
