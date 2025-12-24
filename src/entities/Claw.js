import Matter from 'https://esm.sh/matter-js@0.19.0';
import { CONSTANTS } from '../config/constants.js';
import { PHYSICS_CONFIG } from '../config/physics.js';
import { getClawCollision } from '../utils/CollisionCategories.js';

export class Claw {
  constructor(arm, physicsWorld) {
    this.arm = arm;
    this.physicsWorld = physicsWorld;
    
    this.isClosed = false;
    this.targetAngle = Math.PI * 0.75; // Open angle (135 degrees)
    this.closedAngle = Math.PI * 0.4;  // Closed angle
    
    this.createClaw();
  }
  
  createClaw() {
    const endPos = this.arm.getEndPosition();
    
    // Create two fingers
    this.fingers = [];
    
    // Left finger - two segments
    const leftFinger1 = Matter.Bodies.rectangle(
      endPos.x - 20,
      endPos.y + CONSTANTS.CLAW_FINGER_LENGTH_1/2,
      CONSTANTS.CLAW_WIDTH,
      CONSTANTS.CLAW_FINGER_LENGTH_1,
      {
        collisionFilter: getClawCollision(),
        density: 0.001
      }
    );
    
    const leftFinger2 = Matter.Bodies.rectangle(
      endPos.x - 20 - CONSTANTS.CLAW_FINGER_LENGTH_2 * 0.5,
      endPos.y + CONSTANTS.CLAW_FINGER_LENGTH_1,
      CONSTANTS.CLAW_WIDTH,
      CONSTANTS.CLAW_FINGER_LENGTH_2,
      {
        collisionFilter: getClawCollision(),
        density: 0.001
      }
    );
    
    // Right finger - two segments
    const rightFinger1 = Matter.Bodies.rectangle(
      endPos.x + 20,
      endPos.y + CONSTANTS.CLAW_FINGER_LENGTH_1/2,
      CONSTANTS.CLAW_WIDTH,
      CONSTANTS.CLAW_FINGER_LENGTH_1,
      {
        collisionFilter: getClawCollision(),
        density: 0.001
      }
    );
    
    const rightFinger2 = Matter.Bodies.rectangle(
      endPos.x + 20 + CONSTANTS.CLAW_FINGER_LENGTH_2 * 0.5,
      endPos.y + CONSTANTS.CLAW_FINGER_LENGTH_1,
      CONSTANTS.CLAW_WIDTH,
      CONSTANTS.CLAW_FINGER_LENGTH_2,
      {
        collisionFilter: getClawCollision(),
        density: 0.001
      }
    );
    
    this.fingers = [
      { seg1: leftFinger1, seg2: leftFinger2, side: -1 },
      { seg1: rightFinger1, seg2: rightFinger2, side: 1 }
    ];
    
    this.physicsWorld.add(leftFinger1);
    this.physicsWorld.add(leftFinger2);
    this.physicsWorld.add(rightFinger1);
    this.physicsWorld.add(rightFinger2);
    
    // Create constraints
    this.constraints = [];
    
    const armEnd = this.arm.getEndBody();
    
    // Left finger constraints
    const leftConstraint1 = Matter.Constraint.create({
      bodyA: armEnd,
      pointA: { x: 0, y: CONSTANTS.ARM_SEGMENT_LENGTH/2 },
      bodyB: leftFinger1,
      pointB: { x: 0, y: -CONSTANTS.CLAW_FINGER_LENGTH_1/2 },
      stiffness: PHYSICS_CONFIG.clawStiffness,
      damping: PHYSICS_CONFIG.clawDamping,
      length: 0
    });
    
    const leftConstraint2 = Matter.Constraint.create({
      bodyA: leftFinger1,
      pointA: { x: 0, y: CONSTANTS.CLAW_FINGER_LENGTH_1/2 },
      bodyB: leftFinger2,
      pointB: { x: 0, y: -CONSTANTS.CLAW_FINGER_LENGTH_2/2 },
      stiffness: PHYSICS_CONFIG.clawStiffness,
      damping: PHYSICS_CONFIG.clawDamping,
      length: 0
    });
    
    // Right finger constraints
    const rightConstraint1 = Matter.Constraint.create({
      bodyA: armEnd,
      pointA: { x: 0, y: CONSTANTS.ARM_SEGMENT_LENGTH/2 },
      bodyB: rightFinger1,
      pointB: { x: 0, y: -CONSTANTS.CLAW_FINGER_LENGTH_1/2 },
      stiffness: PHYSICS_CONFIG.clawStiffness,
      damping: PHYSICS_CONFIG.clawDamping,
      length: 0
    });
    
    const rightConstraint2 = Matter.Constraint.create({
      bodyA: rightFinger1,
      pointA: { x: 0, y: CONSTANTS.CLAW_FINGER_LENGTH_1/2 },
      bodyB: rightFinger2,
      pointB: { x: 0, y: -CONSTANTS.CLAW_FINGER_LENGTH_2/2 },
      stiffness: PHYSICS_CONFIG.clawStiffness,
      damping: PHYSICS_CONFIG.clawDamping,
      length: 0
    });
    
    this.constraints.push(leftConstraint1, leftConstraint2, rightConstraint1, rightConstraint2);
    
    for (const constraint of this.constraints) {
      this.physicsWorld.addConstraint(constraint);
    }
  }
  
  update(input) {
    this.isClosed = input.isSpacePressed();
    this.targetAngle = this.isClosed ? this.closedAngle : Math.PI * 0.75;
    
    // Apply torque to close/open fingers
    for (const finger of this.fingers) {
      const desiredAngle1 = this.targetAngle * finger.side;
      const currentAngle1 = finger.seg1.angle;
      const torque1 = (desiredAngle1 - currentAngle1) * 0.0001;
      
      Matter.Body.setAngularVelocity(finger.seg1, torque1);
      
      const desiredAngle2 = -this.targetAngle * finger.side;
      const currentAngle2 = finger.seg2.angle;
      const torque2 = (desiredAngle2 - currentAngle2) * 0.0001;
      
      Matter.Body.setAngularVelocity(finger.seg2, torque2);
    }
  }
  
  render(renderer) {
    for (const finger of this.fingers) {
      renderer.drawBody(finger.seg1, '#ff0000');
      renderer.drawBody(finger.seg2, '#ff0000');
    }
  }
  
  getBodies() {
    const bodies = [];
    for (const finger of this.fingers) {
      bodies.push(finger.seg1, finger.seg2);
    }
    return bodies;
  }
}