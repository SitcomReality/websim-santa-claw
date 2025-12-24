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
    
    // Control state
    this.currentAperture = 0; // 0 = open, 1 = closed
    this.closeSpeed = 0.05;
    
    // Configuration for the lozenge shape
    this.palmWidth = 50;
    this.fingerSegmentLength = 50;
    this.angleOffset = Math.PI * 0.25; // 45 degrees
    
    this.createClaw();
  }
  
  createClaw() {
    const armEnd = this.arm.getEndBody();
    const startX = armEnd.position.x;
    const startY = armEnd.position.y + CONSTANTS.ARM_SEGMENT_LENGTH / 2;
    
    // 1. Create Palm (the base of the claw)
    this.palm = Matter.Bodies.rectangle(startX, startY, this.palmWidth, 15, {
      collisionFilter: getClawCollision(),
      density: 0.1,
      frictionAir: 0.1
    });
    
    // Securely attach palm to arm end
    this.palmConstraint = Matter.Constraint.create({
      bodyA: armEnd,
      pointA: { x: 0, y: CONSTANTS.ARM_SEGMENT_LENGTH / 2 },
      bodyB: this.palm,
      pointB: { x: 0, y: -5 },
      stiffness: 1,
      length: 0
    });
    
    // 2. Create L-Shaped Fingers
    // Each finger is a compound body of two segments at 135 degrees (obtuse)
    const createFinger = (isLeft) => {
      const dir = isLeft ? -1 : 1;
      const thickness = 10;
      const len = this.fingerSegmentLength;
      
      // Upper part (pointing outwards/down)
      const part1 = Matter.Bodies.rectangle(
        dir * (len / 2 * Math.sin(this.angleOffset)),
        len / 2 * Math.cos(this.angleOffset),
        thickness,
        len,
        { angle: -dir * this.angleOffset }
      );
      
      // Lower part (pointing inwards/down to form lozenge)
      const part2 = Matter.Bodies.rectangle(
        dir * (len * Math.sin(this.angleOffset) - len / 2 * Math.sin(this.angleOffset)),
        len * Math.cos(this.angleOffset) + len / 2 * Math.cos(this.angleOffset),
        thickness,
        len,
        { angle: dir * this.angleOffset }
      );
      
      return Matter.Body.create({
        parts: [part1, part2],
        collisionFilter: getClawCollision(),
        density: 0.05,
        friction: 0.5
      });
    };

    this.leftFinger = createFinger(true);
    this.rightFinger = createFinger(false);
    
    // Connect fingers to the edges of the palm with stiff hinges
    this.leftHinge = Matter.Constraint.create({
      bodyA: this.palm,
      pointA: { x: -this.palmWidth / 2, y: 0 },
      bodyB: this.leftFinger,
      pointB: { x: 0, y: 0 },
      stiffness: 1,
      length: 0
    });
    
    this.rightHinge = Matter.Constraint.create({
      bodyA: this.palm,
      pointA: { x: this.palmWidth / 2, y: 0 },
      bodyB: this.rightFinger,
      pointB: { x: 0, y: 0 },
      stiffness: 1,
      length: 0
    });
    
    this.physicsWorld.add(this.palm);
    this.physicsWorld.add(this.leftFinger);
    this.physicsWorld.add(this.rightFinger);
    this.physicsWorld.addConstraint(this.palmConstraint);
    this.physicsWorld.addConstraint(this.leftHinge);
    this.physicsWorld.addConstraint(this.rightHinge);
  }
  
  update(input, candidates) {
    const closing = input.isSpacePressed();
    
    // Update aperture value
    if (closing) {
      this.currentAperture = Math.min(1, this.currentAperture + this.closeSpeed);
      this.tryGrab(candidates);
    } else {
      this.currentAperture = Math.max(0, this.currentAperture - this.closeSpeed * 0.5);
      this.release();
    }
    
    // Calculate and set finger angles relative to palm
    // Open: fingers are spread (negative for left, positive for right)
    // Closed: fingers meet (close to 0 or slightly inward)
    const maxSweep = 1.2; // Radians to sweep
    const leftTargetRel = (1 - this.currentAperture) * -maxSweep;
    const rightTargetRel = (1 - this.currentAperture) * maxSweep;
    
    Matter.Body.setAngle(this.leftFinger, this.palm.angle + leftTargetRel);
    Matter.Body.setAngle(this.rightFinger, this.palm.angle + rightTargetRel);
    
    // Stop them from drifting away due to collision impulses
    // Setting angular velocity to 0 helps them feel "locked" to the target angle
    Matter.Body.setAngularVelocity(this.leftFinger, 0);
    Matter.Body.setAngularVelocity(this.rightFinger, 0);
  }
  
  tryGrab(candidates) {
    if (this.grabConstraint) return;
    if (!candidates) return;
    
    const palmPos = this.palm.position;
    
    for (const person of candidates) {
      if (person.inSack || person.grabbed) continue;
      
      const d = Matter.Vector.magnitude(Matter.Vector.sub(palmPos, person.body.position));
      
      // Grab if near the "lozenge" center
      if (d < 70) {
        this.grabbedBody = person.body;
        person.grabbed = true;
        
        this.grabConstraint = Matter.Constraint.create({
          bodyA: this.palm,
          bodyB: person.body,
          stiffness: 0.2, // Some slack for physics humor
          length: 40, 
          damping: 0.1
        });
        
        this.physicsWorld.addConstraint(this.grabConstraint);
        break;
      }
    }
  }
  
  release() {
    if (this.grabConstraint) {
      const personObj = Array.from(this.physicsWorld.world.bodies)
        .find(b => b === this.grabbedBody);
      // Logic for releasing is handled by checking the flag if needed, 
      // but the physics constraint is the main thing.
      this.physicsWorld.removeConstraint(this.grabConstraint);
      this.grabConstraint = null;
      this.grabbedBody = null;
    }
  }

  render(renderer) {
    // Render the palm
    renderer.drawBody(this.palm, '#555');
    
    // Render finger parts
    const drawFinger = (finger) => {
      for (let i = 1; i < finger.parts.length; i++) {
        renderer.drawBody(finger.parts[i], '#999');
      }
    };
    
    drawFinger(this.leftFinger);
    drawFinger(this.rightFinger);
    
    // Draw grab line
    if (this.grabConstraint) {
      const a = this.grabConstraint.bodyA.position;
      const b = this.grabConstraint.bodyB.position;
      renderer.drawLine(a.x, a.y, b.x, b.y, '#fff', 2);
    }
  }
  
  getBodies() {
    return [this.palm, this.leftFinger, this.rightFinger];
  }
}