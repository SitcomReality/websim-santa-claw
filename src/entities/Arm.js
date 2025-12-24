import Matter from 'https://esm.sh/matter-js@0.19.0';
import { CONSTANTS } from '../config/constants.js';
import { getArmCollision } from '../utils/CollisionCategories.js';

export class Arm {
  constructor(sleigh, physicsWorld) {
    this.sleigh = sleigh;
    this.physicsWorld = physicsWorld;
    this.segments = [];
    this.constraints = [];
    
    this.createArm();
  }
  
  createArm() {
    const startBody = this.sleigh.body;
    let prevBody = startBody;
    
    const segmentWidth = CONSTANTS.ARM_SEGMENT_WIDTH;
    const segmentLength = CONSTANTS.ARM_SEGMENT_LENGTH;
    
    for (let i = 0; i < CONSTANTS.ARM_SEGMENTS; i++) {
      const x = prevBody.position.x;
      const y = prevBody.position.y + segmentLength;
      
      const segment = Matter.Bodies.rectangle(
        x, y,
        segmentWidth,
        segmentLength,
        {
          collisionFilter: getArmCollision(),
          density: 0.05, // Decent weight for swinging momentum
          frictionAir: 0.05, // Some resistance
          chamfer: { radius: 2 } // Rounded corners
        }
      );
      
      this.segments.push(segment);
      this.physicsWorld.add(segment);
      
      // Pivot constraint
      const constraint = Matter.Constraint.create({
        bodyA: prevBody,
        bodyB: segment,
        pointA: i === 0 ? { x: 0, y: CONSTANTS.SLEIGH_HEIGHT/2 } : { x: 0, y: segmentLength/2 - 5 },
        pointB: { x: 0, y: -segmentLength/2 + 5 }, // Overlap slightly for a better joint look
        stiffness: 0.9,
        length: 0,
        render: {
          visible: true,
          lineWidth: 5,
          strokeStyle: '#444'
        }
      });
      
      this.constraints.push(constraint);
      this.physicsWorld.addConstraint(constraint);
      
      prevBody = segment;
    }
  }
  
  getTipBody() {
    return this.segments[this.segments.length - 1];
  }
  
  update(input) {
    // Swing control - Apply torque/force to the top segment to swing the whole chain
    // Because timeScale is 0.1, we need significant force to feel responsive
    const swingForce = 0.5; 
    
    if (input.isLeftPressed()) {
      Matter.Body.applyForce(this.segments[0], this.segments[0].position, { x: -swingForce, y: 0 });
    }
    
    if (input.isRightPressed()) {
      Matter.Body.applyForce(this.segments[0], this.segments[0].position, { x: swingForce, y: 0 });
    }
  }
  
  render(renderer) {
    // Draw segments
    for (const segment of this.segments) {
      renderer.drawBody(segment, '#aaa');
      
      // Draw joint bolts
      const pos = segment.position;
      const length = CONSTANTS.ARM_SEGMENT_LENGTH;
      
      // Top joint
      const topPos = Matter.Vector.add(pos, Matter.Vector.rotate({ x: 0, y: -length/2 + 5 }, segment.angle));
      renderer.drawCircle(topPos.x, topPos.y, 4, '#555');
    }
  }
}