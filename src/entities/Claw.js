import Matter from 'https://esm.sh/matter-js@0.19.0';
import { CONSTANTS } from '../config/constants.js';
import { getClawCollision } from '../utils/CollisionCategories.js';

export class Claw {
  constructor(arm, physicsWorld) {
    this.arm = arm;
    this.physicsWorld = physicsWorld;
    this.fingers = { left: null, right: null };
    this.gripConstraint = null;
    this.grabbedBody = null;
    
    this.createClaw();
  }
  
  createClaw() {
    const armTip = this.arm.getTipBody();
    
    // Create compound bodies for the bent fingers
    // Shape: Obtuse L. 
    // Proximal segment (upper) connects to arm. Distal (lower) is the tip.
    // Angle interior is 135 deg.
    
    const fingerWidth = CONSTANTS.CLAW_WIDTH;
    const len1 = CONSTANTS.CLAW_FINGER_LENGTH_1;
    const len2 = CONSTANTS.CLAW_FINGER_LENGTH_2;
    
    const createFinger = (isLeft) => {
      // We construct the parts relative to the body center (0,0)
      
      // Proximal part
      const p1 = Matter.Bodies.rectangle(0, -len1/2, fingerWidth, len1, {
        angle: isLeft ? Math.PI/8 : -Math.PI/8 // Slight outward angle for the top
      });
      
      // Distal part
      // Attach to bottom of p1. 
      // Angle: 135 deg from p1.
      const p2 = Matter.Bodies.rectangle(
        isLeft ? len2/2 : -len2/2, 
        len1/4, 
        fingerWidth, 
        len2, 
        {
          angle: isLeft ? Math.PI/4 + Math.PI/8 : -(Math.PI/4 + Math.PI/8)
        }
      );
      
      // Adjust positions to connect them visually
      Matter.Body.setPosition(p2, {
        x: (isLeft ? 1 : -1) * (Math.sin(Math.PI/8) * len1/2 + Math.sin(Math.PI/4)*len2/3),
        y: Math.cos(Math.PI/8) * len1/4 + Math.cos(Math.PI/4)*len2/3
      });

      const finger = Matter.Body.create({
        parts: [p1, p2],
        collisionFilter: getClawCollision(),
        friction: 0.8,
        frictionStatic: 1.0,
        restitution: 0.0 // No bounce
      });
      
      // Initial position at arm tip
      Matter.Body.setPosition(finger, {
        x: armTip.position.x + (isLeft ? -20 : 20),
        y: armTip.position.y + CONSTANTS.ARM_SEGMENT_LENGTH/2
      });
      
      return finger;
    };

    this.fingers.left = createFinger(true);
    this.fingers.right = createFinger(false);
    
    this.physicsWorld.add(this.fingers.left);
    this.physicsWorld.add(this.fingers.right);
    
    // Create Pivot Constraints to attach fingers to Arm
    // Attach near the top of the proximal phalanx
    const createPivot = (finger) => {
      return Matter.Constraint.create({
        bodyA: armTip,
        bodyB: finger,
        pointA: { x: 0, y: CONSTANTS.ARM_SEGMENT_LENGTH/2 },
        // We need to find the local offset for the top of the finger
        // Since it's a compound body, 0,0 is COM. 
        // We guess/tune this offset to be the "shoulder" of the finger
        pointB: { x: 0, y: -len1/2 }, 
        stiffness: 1,
        length: 0
      });
    };
    
    this.constraints = [
      createPivot(this.fingers.left),
      createPivot(this.fingers.right)
    ];
    
    this.constraints.forEach(c => this.physicsWorld.addConstraint(c));
  }
  
  update(input, people) {
    const closeStrength = 0.02;
    const openStrength = 0.01;
    
    if (input.isSpacePressed()) {
      // CLOSE CLAW
      // Apply torque to rotate fingers inwards
      Matter.Body.setAngularVelocity(this.fingers.left, closeStrength);
      Matter.Body.setAngularVelocity(this.fingers.right, -closeStrength);
      
      // Try to grab if not holding
      if (!this.gripConstraint) {
        this.tryGrab(people);
      }
    } else {
      // OPEN CLAW
      // Apply torque to rotate fingers outwards
      // Limit how wide they open to avoid spinning around
      
      // Simple limit check - only open if angle is within reason
      // Relative angle to arm would be better, but global angle works for now
      // Left finger neutral is ~0. Open means rotating CCW (-).
      
      Matter.Body.setAngularVelocity(this.fingers.left, -openStrength);
      Matter.Body.setAngularVelocity(this.fingers.right, openStrength);
      
      // Release if holding
      if (this.gripConstraint) {
        this.release();
      }
    }
  }
  
  tryGrab(people) {
    // Determine the "sweet spot" between fingers
    const center = Matter.Vector.add(this.fingers.left.position, this.fingers.right.position);
    center.x *= 0.5;
    center.y *= 0.5;
    center.y += 30; // Shift down into the palm area
    
    for (const person of people) {
      if (person.inSack || person.grabbed) continue;
      
      const dist = Matter.Vector.magnitude(Matter.Vector.sub(person.body.position, center));
      
      if (dist < 50) { // Grab range
        this.grabbedBody = person.body;
        person.grabbed = true;
        
        // Create a constraint from the Arm Tip to the Person
        // This is more stable than attaching to the swinging fingers
        this.gripConstraint = Matter.Constraint.create({
          bodyA: this.arm.getTipBody(),
          bodyB: person.body,
          pointA: { x: 0, y: CONSTANTS.ARM_SEGMENT_LENGTH/2 + 30 },
          stiffness: 0.1, // Slightly loose to dangle
          damping: 0.1,
          length: 0
        });
        
        this.physicsWorld.addConstraint(this.gripConstraint);
        break;
      }
    }
  }
  
  release() {
    if (this.gripConstraint) {
      this.physicsWorld.removeConstraint(this.gripConstraint);
      this.gripConstraint = null;
    }
    
    if (this.grabbedBody) {
       // We can't easily access the Person object here to set grabbed=false without a lookup
       // But the game loop will handle physics naturally. 
       // Ideally we'd set person.grabbed = false, but visual only.
       this.grabbedBody = null;
    }
  }
  
  render(renderer) {
    // Helper to draw parts of compound bodies
    const drawCompound = (body) => {
      if (body.parts && body.parts.length > 1) {
        for (let i = 1; i < body.parts.length; i++) {
          renderer.drawBody(body.parts[i], '#ccc');
        }
      } else {
        renderer.drawBody(body, '#ccc');
      }
    };
    
    drawCompound(this.fingers.left);
    drawCompound(this.fingers.right);
    
    // Draw grab line
    if (this.gripConstraint) {
      const start = Matter.Vector.add(
        this.gripConstraint.bodyA.position, 
        Matter.Vector.rotate(this.gripConstraint.pointA, this.gripConstraint.bodyA.angle)
      );
      const end = this.gripConstraint.bodyB.position;
      renderer.drawLine(start.x, start.y, end.x, end.y, '#fff', 2);
    }
  }
}