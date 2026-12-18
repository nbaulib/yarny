/*
----- Coding Tutorial by Patt Vira ----- 
Name: Springy Chain with matter.js (p5.js)
Video Tutorial: https://youtu.be/sWUxWiJqocM

Connect with Patt: @pattvira
https://www.pattvira.com/
----------------------------------------
*/

// super globalll
let thumbPosition = { x: 0, y: 0 };
let indexPosition = { x: 0, y: 0 };

// ml5.js
let handPose;
let video;
let hands = [];

const THUMB_TIP = 4;
const INDEX_TIP = 8;

let isGrabbing = false;
let lastPinchTime = 0;
const RELEASE_DELAY = 210;
let grabbedBody = null;

// matter.js
const { Engine, Bodies, Composite, Composites, Constraint } = Matter;
let engine;
let arm;
let num = 8;
let radius = 8;
let length = 20;

let margin = 50;

let videoWidth = 800;
let videoHeight = 600;

let scaleFactor;
let scaledWidth;
let scaledHeight;
let offsetX;
let offsetY;

// function exportVars(){

// }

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
    y: point.y * scaleFactor + offsetY,
    // z: point.z * scaleFactor,
  };
}

// function getCircleSize(z) {
//   // Convert depth into a circle diameter
//   let size = map(z, -0.5, 0.1, 50, 10);

//   // Keep the size within a predictable range
//   return constrain(size, 10, 50);
// }

async function setup() {
  createCanvas(windowWidth, windowHeight);
  engine = Engine.create();
  arm = new Arm(num, radius, length);

  // load model  
  handPose = await ml5.handPose({ flipped: true });

  video = createCapture(VIDEO, { flipped: true });
  video.size(800, 600);
  video.hide();

  handPose.detectStart(video, gotHands);
  calculateVideoScale();
}

function draw() {
  background(220);
  Engine.update(engine);

  image(
    video,
    offsetX,
    offsetY,
    scaledWidth,
    scaledHeight
  );

  arm.bodies[0].position.x = scaledWidth / 2 + 100;
  arm.bodies[0].position.y = 300;
  arm.bodies[1].position.x = scaledWidth / 2 + 120;
  arm.bodies[1].position.y = 305;

  if (hands.length > 0) {
    let thumb = hands[0].keypoints[THUMB_TIP];
    let index = hands[0].keypoints[INDEX_TIP];

    let thumbDepth = round(hands[0].keypoints3D[THUMB_TIP].z * -200, 2);
    let indexDepth = round(hands[0].keypoints3D[INDEX_TIP].z * -200, 2);

    // let thumbSize = getCircleSize(thumbDepth);
    // let indexSize = getCircleSize(indexDepth);

    let thumbSize = 10;
    let indexSize = 10;

    let thumbScaled = mapHandPoint(thumb);
    let indexScaled = mapHandPoint(index);

    thumbPosition.x = thumbScaled.x;
    thumbPosition.y = thumbScaled.y;

    indexPosition.x = indexScaled.x;
    indexPosition.y = indexScaled.y;

    noStroke();

    // finger track point
    circle(thumbScaled.x, thumbScaled.y, thumbSize);
    circle(indexScaled.x, indexScaled.y, indexSize);

    // Midpoint btwn fingers
    let x = (indexScaled.x + thumbScaled.x) / 2;
    let y = (indexScaled.y + thumbScaled.y) / 2;

    let d = dist(index.x, index.y, thumb.x, thumb.y);
    let lastBodyPos = arm.bodies[arm.bodies.length - 1].position;

    let pinch = d < 30;

    if (mouseIsPressed === true) {
      // console.log(thumbDepth);
      // console.log(hands[0].keypoints3D[THUMB_TIP].z);
    }

    // let nearBody = dist(x, y, lastBodyPos.x, lastBodyPos.y) < 30;

    if (!isGrabbing && pinch) {
      isGrabbing = true;
    }

    if (isGrabbing && !pinch) {
      isGrabbing = false;
    }

    // move last body while grabbing
    if (isGrabbing) {
      lastBodyPos.x = x;
      lastBodyPos.y = y;
    }


  }
  arm.display();
}


// Callback function for when handPose outputs data
function gotHands(results) {
  hands = results;
}