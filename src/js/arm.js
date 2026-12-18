const { Bodies, Composite, Composites } = window.Matter;

export class Arm {
  constructor(engine, num, radius, length, anchorX, anchorY, offset) {
    this.engine = engine;
    this.bodies = [];
    this.num = num;
    this.radius = radius;
    this.length = length;
    this.anchorX = anchorX;
    this.anchorY = anchorY;
    this.offset = offset;

    this.initialize();
  }
  initialize() {
    let y = random((windowHeight / 2) - 60, (windowHeight / 2))

    // for loop for circles
    for (let i = 0; i < this.num; i++) {
      let x = (windowWidth / 2) + 50 + i * 10;
      this.bodies[i] = Bodies.circle(x, y, this.radius);
    }

    this.chains = Composite.create();
    Composite.add(this.chains, this.bodies);
    let options = {
      length: this.length,
      stiffness: 0.5,
    }
    Composites.chain(this.chains, 0, 0, 0, 0, options);
    Composite.add(this.engine.world, this.chains);
  }

  display() {
    push();
    // styles
    let ropeColor = color(205, 230, 245);
    let shadowColor = color(20, 10, 35, 70);
    let highlightColor = color(141, 167, 190);
    const ropeWidth = this.radius * 4;

    // shoulder
    this.bodies[0].position.x = this.anchorX;
    this.bodies[0].position.y = this.anchorY;
    this.bodies[1].position.x = this.anchorX + this.offset;
    this.bodies[1].position.y = this.anchorY;

    // shadow
    stroke(shadowColor);
    strokeWeight(ropeWidth + 5);
    strokeCap(ROUND);
    strokeJoin(ROUND);
    noFill();

    beginShape();
    for (let i = 0; i < this.bodies.length; i++) {
      const pos = this.bodies[i].position;
      vertex(pos.x + 3, pos.y + 5);
    }
    endShape();

    for (let i = 0; i < this.bodies.length; i++) {
      let x1 = this.bodies[i].position.x;
      let y1 = this.bodies[i].position.y;

      if (i < this.bodies.length - 1) {
        let x2 = this.bodies[i + 1].position.x;
        let y2 = this.bodies[i + 1].position.y;

        // main rope
        drawingContext.lineCap = "round";
        strokeWeight(ropeWidth);
        stroke(ropeColor);
        line(x1, y1, x2, y2);

        // thread in middle
        stroke(highlightColor);
        strokeWeight(ropeWidth * 0.22);
        line(x1 - 2, y1 - 2, x2 - 2, y2 - 2);
      }
    }
    pop();
  }

  follow(x, y) {
    const lastBodyPos = this.bodies[this.bodies.length - 1].position;
    lastBodyPos.x = x;
    lastBodyPos.y = y;
  }
}
