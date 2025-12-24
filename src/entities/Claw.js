import Matter from 'https://esm.sh/matter-js@0.19.0';
import { CONSTANTS } from '../config/constants.js';
import { PHYSICS_CONFIG } from '../config/physics.js';
import { getClawCollision } from '../utils/CollisionCategories.js';

export class Claw {
  constructor(arm, physicsWorld) {
    this.arm = arm;
    this.physicsWorld = physicsWorld;
    this.grabbedBody = null;
    this.grabConstraint = null;
    
    this.createClaw();
  }
  
  createClaw() {
    const armEnd = this.arm.getEndBody();
    const startX = armEnd.position.x;
    const startY = armEnd.position.y + CONSTANTS.ARM_SEGMENT_LENGTH/2;
    
    // 1. Create Palm (small attachment point)
    this.palm = Matter.Bodies.rectangle(startX, startY, 40, 20, {
      collisionFilter: getClawCollision(),
      density: 0.1
    });
    
    // Attach palm to arm
    this.palmConstraint = Matter.Constraint.create({
      bodyA: armEnd,
      pointA: { x: 0, y: CONSTANTS.ARM_SEGMENT_LENGTH/2 },
      bodyB: this.palm,
      pointB: { x: 0, y: 0 },
      stiffness: 0.9,
      length: 0
    });
    
    // 2. Create L-Shaped Fingers using Multi-part bodies
    // Left Finger
    // Vertical part
    const lf1 = Matter.Bodies.rectangle(0, 0, 12, 60); 
    // Horizontal tip (angled inwards)
    const lf2 = Matter.Bodies.rectangle(15, 30, 40, 12);
    
    this.leftFinger = Matter.Body.create({
      parts: [lf1, lf2],
      collisionFilter: getClawCollision(),
      density: 0.05
    });
    
    // Right Finger
    const rf1 = Matter.Bodies.rectangle(0, 0, 12, 60);
    const rf2 = Matter.Bodies.rectangle(-15, 30, 40, 12);
    
    this.rightFinger = Matter.Body.create({
      parts: [rf1, rf2],
      collisionFilter: getClawCollision(),
      density: 0.05
    });
    
    // Initial positions relative to palm
    Matter.Body.setPosition(this.leftFinger, { x: startX - 30, y: startY + 40 });
    Matter.Body.setPosition(this.rightFinger, { x: startX + 30, y: startY + 40 });
    
    // 3. Hinges connecting fingers to palm
    this.leftHinge = Matter.Constraint.create({
      bodyA: this.palm,
      pointA: { x: -20, y: 0 },
      bodyB: this.leftFinger,
      pointB: { x: 0, y: -30 }, // Connect near top of vertical part
      stiffness: 1,
      length: 0,
      damping: 0.1
    });
    
    this.rightHinge = Matter.Constraint.create({
      bodyA: this.palm,
      pointA: { x: 20, y: 0 },
      bodyB: this.rightFinger,
      pointB: { x: 0, y: -30 },
      stiffness: 1,
      length: 0,
      damping: 0.1
    });
    
    this.physicsWorld.add(this.palm);
    this.physicsWorld.add(this.leftFinger);
    this.physicsWorld.add(this.rightFinger);
    this.physicsWorld.addConstraint(this.palmConstraint);
    this.physicsWorld.addConstraint(this.leftHinge);
    this.physicsWorld.addConstraint(this.rightHinge);
  }
  
  update(input, candidates) {
    const close = input.isSpacePressed();
    
    // Apply torque to open/close
    // To close: Left finger rotates CCW, Right finger rotates CW
    const closeSpeed = 0.5;
    
    if (close) {
      Matter.Body.setAngularVelocity(this.leftFinger, -closeSpeed);
      Matter.Body.setAngularVelocity(this.rightFinger, closeSpeed);
      
      this.tryGrab(candidates);
    } else {
      Matter.Body.setAngularVelocity(this.leftFinger, closeSpeed * 0.5);  // Open slower
      Matter.Body.setAngularVelocity(this.rightFinger, -closeSpeed * 0.5);
      
      this.release();
    }
  }
  
  tryGrab(candidates) {
    if (this.grabConstraint) return; // Already grabbing
    if (!candidates) return;
    
    const palmPos = this.palm.position;
    
    for (const person of candidates) {
      if (person.inSack) continue;
      
      // Simple distance check from palm center
      const d = Matter.Vector.magnitude(Matter.Vector.sub(palmPos, person.body.position));
      
      // If person is close enough to be grabbed
      if (d < 80) {
        this.grabbedBody = person.body;
        person.grabbed = true;
        
        // Create a constraint to hold them
        this.grabConstraint = Matter.Constraint.create({
          bodyA: this.palm,
          bodyB: person.body,
          stiffness: PHYSICS_CONFIG.grabStiffness,
          length: 30, 
          damping: 0.5
        });
        
        this.physicsWorld.addConstraint(this.grabConstraint);
        break; // Only grab one at a time
      }
    }
  }
  
  release() {
    if (this.grabConstraint) {
      this.physicsWorld.removeConstraint(this.grabConstraint);
      // We don't have direct access to the Person instance to set grabbed=false, 
      // but that flag was mostly for AI/State anyway.
      this.grabConstraint = null;
      this.grabbedBody = null;
    }
  }

  render(renderer) {
    renderer.drawBody(this.palm, '#555');
    
    // Draw Left Finger Parts (skipping part 0 which is self)
    if (this.leftFinger.parts.length > 1) {
      for (let i = 1; i < this.leftFinger.parts.length; i++) {
        renderer.drawBody(this.leftFinger.parts[i], '#999');
      }
    } else {
      renderer.drawBody(this.leftFinger, '#999');
    }

    // Draw Right Finger Parts
    if (this.rightFinger.parts.length > 1) {
      for (let i = 1; i < this.rightFinger.parts.length; i++) {
        renderer.drawBody(this.rightFinger.parts[i], '#999');
      }
    } else {
      renderer.drawBody(this.rightFinger, '#999');
    }
    
    // Draw grab constraint tether
    if (this.grabConstraint) {
      renderer.drawLine(
        this.grabConstraint.bodyA.position.x,
        this.grabConstraint.bodyA.position.y,
        this.grabConstraint.bodyB.position.x,
        this.grabConstraint.bodyB.position.y,
        '#fff', 2
      );
    }
  }
  
  getBodies() {
    return [this.palm, this.leftFinger, this.rightFinger];
  }
}