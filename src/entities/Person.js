import Matter from 'https://esm.sh/matter-js@0.19.0';
import { getPersonCollision } from '../utils/CollisionCategories.js';

export class Person {
  constructor(x, y, width, height, isChild = false) {
    this.isChild = isChild;
    this.width = width;
    this.height = height;
    
    this.body = Matter.Bodies.rectangle(
      x, y,
      width, height,
      {
        collisionFilter: getPersonCollision(),
        density: 0.001,
        friction: 0.3
      }
    );
    
    this.grabbed = false;
    this.inSack = false;
  }
  
  update() {
    // Simple AI could go here
  }
  
  render(renderer) {
    const color = this.isChild ? '#4CAF50' : '#2196F3';
    renderer.drawBody(this.body, color);
    
    // Draw face
    const pos = this.body.position;
    const headY = pos.y - this.height/3;
    
    // Eyes
    renderer.drawCircle(pos.x - this.width/4, headY, 2, '#000');
    renderer.drawCircle(pos.x + this.width/4, headY, 2, '#000');
  }
}