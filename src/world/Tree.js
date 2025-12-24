import Matter from 'https://esm.sh/matter-js@0.19.0';
import { getStructureCollision } from '../utils/CollisionCategories.js';
import { CONSTANTS } from '../config/constants.js';

export class Tree {
  constructor(x) {
    this.x = x;
    
    // Trunk
    this.trunk = Matter.Bodies.rectangle(
      x,
      CONSTANTS.GROUND_Y - CONSTANTS.TREE_TRUNK_HEIGHT/2,
      CONSTANTS.TREE_TRUNK_WIDTH,
      CONSTANTS.TREE_TRUNK_HEIGHT,
      {
        isStatic: true,
        collisionFilter: getStructureCollision()
      }
    );
    
    // Foliage (simple circle for now)
    this.foliage = {
      x: x,
      y: CONSTANTS.GROUND_Y - CONSTANTS.TREE_TRUNK_HEIGHT - 30,
      radius: 40
    };
  }
  
  render(renderer) {
    renderer.drawBody(this.trunk, '#654321');
    renderer.drawCircle(this.foliage.x, this.foliage.y, this.foliage.radius, '#228B22');
  }
}