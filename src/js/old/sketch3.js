/*
----- Coding Tutorial by Patt Vira ----- 
Name: Springy Chain with matter.js (p5.js)
Video Tutorial: https://youtu.be/sWUxWiJqocM

Connect with Patt: @pattvira
https://www.pattvira.com/
----------------------------------------
*/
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

function findClosestBody(x, y) {
  let closest = null;
  let minDistance = Infinity;

  for (let body of arm.bodies) {
    let d = dist(x, y, body.position.x, body.position.y);

    if (d < minDistance) {
      minDistance = d;
      closest = body;
    }
  }

  return minDistance < 30 ? closest : null;
}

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

  arm.bodies[0].position.x = 400;
  arm.bodies[0].position.y = 300;
  arm.bodies[1].position.x = 420;
  arm.bodies[1].position.y = 305;

  if (hands.length > 0) {
    let thumb = hands[0].keypoints[THUMB_TIP];
    let index = hands[0].keypoints[INDEX_TIP];

    let thumbScaled = mapHandPoint(thumb);
    let indexScaled = mapHandPoint(index);

    noStroke();

    // finger track point
    circle(thumbScaled.x, thumbScaled.y, 10);
    circle(indexScaled.x, indexScaled.y, 10);

    // Midpoint btwn fingers
    let x = (indexScaled.x + thumbScaled.x) / 2;
    let y = (indexScaled.y + thumbScaled.y) / 2;

    let d = dist(index.x, index.y, thumb.x, thumb.y);
    let lastBodyPos = arm.bodies[arm.bodies.length - 1].position;

    let pinch = d < 30;

    let nearBody = dist(x, y, lastBodyPos.x, lastBodyPos.y) < 30;

    if (!isGrabbing && pinch) {
      grabbedBody = findClosestBody(x, y);
      isGrabbing = true;
    }

    if (d > 30 + 10) {
      grabbedBody = null;
      isGrabbing = false;
    }

    // pinch time
    if (isGrabbing && pinch) {
      lastPinchTime = millis();
    }

    // release after delay
    if (isGrabbing && millis() - lastPinchTime > RELEASE_DELAY) {
      isGrabbing = false;
    }

    // move last body while grabbing
    if (isGrabbing) {
      lastBodyPos.x = x;
      lastBodyPos.y = y;
    }

  } else {
    // release if no hand on screens
    if (millis() - lastPinchTime > RELEASE_DELAY) {
      isGrabbing = false;
    }
  }

  arm.display();

}

// Callback function for when handPose outputs data
function gotHands(results) {
  // Save the output to the hands variable
  hands = results;
}

function mouseClicked() {
  // console.log(mouse.position.x, mouse.position.y);
  console.log(windowWidth, windowHeight);
}