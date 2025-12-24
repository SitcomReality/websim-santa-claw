import Matter from 'https://esm.sh/matter-js@0.19.0';
import { PHYSICS_CONFIG } from '../config/physics.js';

export class PhysicsWorld {
  constructor() {
    this.engine = Matter.Engine.create();
    this.engine.gravity.y = PHYSICS_CONFIG.gravity.y;
    this.engine.timing.timeScale = PHYSICS_CONFIG.timeScale;
    
    this.world = this.engine.world;
  }
  
  update(delta) {
    Matter.Engine.update(this.engine, delta);
  }
  
  add(body) {
    Matter.World.add(this.world, body);
  }
  
  remove(body) {
    Matter.World.remove(this.world, body);
  }
  
  removeConstraint(constraint) {
    Matter.World.remove(this.world, constraint);
  }

  addConstraint(constraint) {
    Matter.World.add(this.world, constraint);
  }
}