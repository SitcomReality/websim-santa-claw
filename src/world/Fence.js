import Matter from 'https://esm.sh/matter-js@0.19.0';
import { getStructureCollision } from '../utils/CollisionCategories.js';
import { CONSTANTS } from '../config/constants.js';

export class Fence {
  constructor(x, height, color) {
    this.x = x;
    this.height = height;
    this.color = color;
    this.width = 4;
    
    this.body = Matter.Bodies.rectangle(
      x,
      CONSTANTS.GROUND_Y - height/2,
      this.width,
      height,
      {
        isStatic: true,
        collisionFilter: getStructureCollision()
      }
    );
  }
  
  render(renderer) {
    renderer.drawBody(this.body, this.color);
  }
}