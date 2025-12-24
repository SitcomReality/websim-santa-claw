import Matter from 'https://esm.sh/matter-js@0.19.0';
import { CONSTANTS } from '../config/constants.js';
import { getSleighCollision } from '../utils/CollisionCategories.js';

export class Sleigh {
  constructor(x, y) {
    this.body = Matter.Bodies.rectangle(
      x, y,
      CONSTANTS.SLEIGH_WIDTH,
      CONSTANTS.SLEIGH_HEIGHT,
      {
        isStatic: true,
        collisionFilter: getSleighCollision()
      }
    );
    
    this.speed = CONSTANTS.SLEIGH_SPEED;
  }
  
  update() {
    Matter.Body.setPosition(this.body, {
      x: this.body.position.x + this.speed,
      y: this.body.position.y
    });
  }
  
  render(renderer) {
    // Sleigh body
    renderer.drawBody(this.body, '#8B0000');
    
    // Runners (skis)
    const pos = this.body.position;
    renderer.drawRect(
      pos.x - CONSTANTS.SLEIGH_WIDTH/2 - 20,
      pos.y + CONSTANTS.SLEIGH_HEIGHT/2,
      CONSTANTS.SLEIGH_WIDTH + 40,
      8,
      '#666',
      true
    );
  }
}