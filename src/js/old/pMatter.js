/*
----- Coding Tutorial by Patt Vira ----- 
Name: Springy Chain with matter.js (p5.js)
Video Tutorial: https://youtu.be/sWUxWiJqocM

Connect with Patt: @pattvira
https://www.pattvira.com/
----------------------------------------
*/

const { Engine, Bodies, Composite, Composites, Constraint, Mouse, MouseConstraint } = Matter;

let engine;
let bodies = []; 
let num = 10; 
let radius = 10;
let chains, mouse, mouseConstriant;

async function setup() {
  createCanvas(windowWidth, windowHeight);
  engine = Engine.create();

  mouse = Mouse.create(document.body);
  mouseConstraint = MouseConstraint.create(engine, mouse);

  // let x = (windowWidth / 2) + 50;
  let y = random((windowHeight / 2)-60, (windowHeight / 2))

  // for loop for circles
  for (let i = 0; i < num; i++) {
    let x = (windowWidth / 2) + 50 + i * 20;
    // let y = random((windowHeight / 2) - 60, (windowHeight / 2))

    // 1st and 2nd circle is fixed
    let fixed;
    if (i == 0 || i == 1 || i == 2) {
      fixed = true;
    } else {
      fixed = false;
    }

    bodies[i] = Bodies.circle(x, y, radius, { isStatic: fixed });
  }

  chains = Composite.create();
  Composite.add(chains, bodies);

  Composite.add(engine.world, [chains, mouseConstraint]);
  let options = {
    length: 30,
    stiffness: 0.5,
    // damping: 0.5,
  }
  Composites.chain(chains, 0, 0, 0, 0, options);
}

function draw() {
  background(220);
  Engine.update(engine);
  for (let i = 0; i<bodies.length; i++) {
    let x1 = bodies[i].position.x;
    let y1 = bodies[i].position.y;
    
    let x2, y2;
    
    ellipse(x1, y1, radius * 2, radius * 2);

    if (i < bodies.length - 1){
      x2 = bodies[i+1].position.x;
      y2 = bodies[i+1].position.y;
      line(x1,y1,x2,y2);
    }
  }
}

function mouseClicked() {
  console.log(mouse.position.x, mouse.position.y);
}