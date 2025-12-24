import Matter from 'https://esm.sh/matter-js@0.19.0';
import { CONSTANTS } from '../config/constants.js';
import { PHYSICS_CONFIG } from '../config/physics.js';
import { getArmCollision } from '../utils/CollisionCategories.js';

export class Arm {
  constructor(sleigh, physicsWorld) {
    this.sleigh = sleigh;
    this.physicsWorld = physicsWorld;
    this.segments = [];
    this.constraints = [];
    
    this.pivotAngle = 0;
    this.rotationSpeed = 0.5;
    
    this.createArm();
  }
  
  createArm() {
    const startX = this.sleigh.body.position.x + CONSTANTS.SLEIGH_WIDTH/2;
    const startY = this.sleigh.body.position.y;
    
    // Create segments
    for (let i = 0; i < CONSTANTS.ARM_SEGMENTS; i++) {
      const segment = Matter.Bodies.rectangle(
        startX,
        startY + (i + 1) * CONSTANTS.ARM_SEGMENT_LENGTH,
        CONSTANTS.ARM_SEGMENT_WIDTH,
        CONSTANTS.ARM_SEGMENT_LENGTH,
        {
          collisionFilter: getArmCollision(),
          density: 0.001
        }
      );
      
      this.segments.push(segment);
      this.physicsWorld.add(segment);
      
      // Connect segment
      if (i === 0) {
        // First segment connects to pivot point
        const constraint = Matter.Constraint.create({
          pointA: { x: startX, y: startY },
          bodyB: segment,
          pointB: { x: 0, y: -CONSTANTS.ARM_SEGMENT_LENGTH/2 },
          stiffness: PHYSICS_CONFIG.armStiffness,
          damping: PHYSICS_CONFIG.armDamping,
          length: 0
        });
        this.constraints.push(constraint);
        this.physicsWorld.addConstraint(constraint);
      } else {
        // Connect to previous segment
        const constraint = Matter.Constraint.create({
          bodyA: this.segments[i - 1],
          pointA: { x: 0, y: CONSTANTS.ARM_SEGMENT_LENGTH/2 },
          bodyB: segment,
          pointB: { x: 0, y: -CONSTANTS.ARM_SEGMENT_LENGTH/2 },
          stiffness: PHYSICS_CONFIG.armStiffness,
          damping: PHYSICS_CONFIG.armDamping,
          length: 0
        });
        this.constraints.push(constraint);
        this.physicsWorld.addConstraint(constraint);
      }
    }
  }
  
  update(input) {
    // Update pivot point position to follow sleigh
    const startX = this.sleigh.body.position.x + CONSTANTS.SLEIGH_WIDTH/2;
    const startY = this.sleigh.body.position.y;
    
    // Handle rotation input
    if (input.isLeftPressed()) {
      this.pivotAngle -= this.rotationSpeed;
    }
    if (input.isRightPressed()) {
      this.pivotAngle += this.rotationSpeed;
    }
    
    // Clamp pivot angle
    this.pivotAngle = Math.max(-Math.PI/3, Math.min(Math.PI/3, this.pivotAngle));
    
    // Apply force to first segment to swing it
    const force = 0.001;
    const forceX = Math.sin(this.pivotAngle) * force;
    
    Matter.Body.applyForce(
      this.segments[0],
      this.segments[0].position,
      { x: forceX, y: 0 }
    );
    
    // Update pivot constraint position
    this.constraints[0].pointA = { x: startX, y: startY };
  }
  
  getEndPosition() {
    const lastSegment = this.segments[this.segments.length - 1];
    return {
      x: lastSegment.position.x,
      y: lastSegment.position.y + CONSTANTS.ARM_SEGMENT_LENGTH/2
    };
  }
  
  getEndBody() {
    return this.segments[this.segments.length - 1];
  }
  
  render(renderer) {
    // Draw segments
    for (const segment of this.segments) {
      renderer.drawBody(segment, '#444');
    }
    
    // Draw constraints
    for (const constraint of this.constraints) {
      if (constraint.pointA && constraint.bodyB) {
        renderer.drawLine(
          constraint.pointA.x,
          constraint.pointA.y,
          constraint.bodyB.position.x,
          constraint.bodyB.position.y,
          '#666',
          2
        );
      } else if (constraint.bodyA && constraint.bodyB) {
        renderer.drawLine(
          constraint.bodyA.position.x,
          constraint.bodyA.position.y,
          constraint.bodyB.position.x,
          constraint.bodyB.position.y,
          '#666',
          2
        );
      }
    }
  }
}