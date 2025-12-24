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
    const startX = this.sleigh.body.position.x;
    const startY = this.sleigh.body.position.y + CONSTANTS.SLEIGH_HEIGHT/2;
    
    // Create segments
    for (let i = 0; i < CONSTANTS.ARM_SEGMENTS; i++) {
      const segment = Matter.Bodies.rectangle(
        startX,
        startY + (i + 1) * CONSTANTS.ARM_SEGMENT_LENGTH,
        CONSTANTS.ARM_SEGMENT_WIDTH,
        CONSTANTS.ARM_SEGMENT_LENGTH,
        {
          collisionFilter: getArmCollision(),
          density: 0.01, // Heavier
          frictionAir: 0.05
        }
      );
      
      this.segments.push(segment);
      this.physicsWorld.add(segment);
      
      // Connect segment
      if (i === 0) {
        // First segment connects to Sleigh body
        const constraint = Matter.Constraint.create({
          bodyA: this.sleigh.body,
          pointA: { x: 0, y: CONSTANTS.SLEIGH_HEIGHT/2 },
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
    // Swing force
    let force = 0;
    if (input.isLeftPressed()) {
      force = -0.05;
    }
    if (input.isRightPressed()) {
      force = 0.05;
    }
    
    if (force !== 0) {
      Matter.Body.applyForce(
        this.segments[0],
        { x: this.segments[0].position.x, y: this.segments[0].position.y + CONSTANTS.ARM_SEGMENT_LENGTH/2 },
        { x: force, y: 0 }
      );
    }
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
    
    // Helper to compute a constraint endpoint in world coordinates
    const worldPoint = (body, point) => {
      if (!body) return point || { x: 0, y: 0 };
      if (!point) return { x: body.position.x, y: body.position.y };
      // rotate the local point by body angle and add position
      const rotated = Matter.Vector.rotate(point, body.angle || 0);
      return Matter.Vector.add(body.position, rotated);
    };
    
    // Draw constraints with proper world-space endpoints
    for (const constraint of this.constraints) {
      const a = worldPoint(constraint.bodyA, constraint.pointA);
      const b = worldPoint(constraint.bodyB, constraint.pointB);
      
      renderer.drawLine(
        a.x,
        a.y,
        b.x,
        b.y,
        '#666',
        2
      );
    }
  }
}