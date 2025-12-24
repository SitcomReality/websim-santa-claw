import Matter from 'https://esm.sh/matter-js@0.19.0';
import { CONSTANTS } from '../config/constants.js';
import { CollisionCategories } from '../utils/CollisionCategories.js';

export class Sack {
  constructor(sleigh) {
    this.sleigh = sleigh;
    
    this.sensor = Matter.Bodies.rectangle(
      0, 0,
      CONSTANTS.SACK_WIDTH,
      CONSTANTS.SACK_HEIGHT,
      {
        isStatic: true,
        isSensor: true,
        collisionFilter: {
          category: CollisionCategories.SACK,
          mask: CollisionCategories.PERSON
        }
      }
    );
  }
  
  update() {
    const sleighPos = this.sleigh.body.position;
    Matter.Body.setPosition(this.sensor, {
      x: sleighPos.x - CONSTANTS.SLEIGH_WIDTH/2 - CONSTANTS.SACK_WIDTH/2,
      y: sleighPos.y
    });
  }
  
  render(renderer) {
    const pos = this.sensor.position;
    
    // Sack outline
    renderer.drawRect(
      pos.x - CONSTANTS.SACK_WIDTH/2,
      pos.y - CONSTANTS.SACK_HEIGHT/2,
      CONSTANTS.SACK_WIDTH,
      CONSTANTS.SACK_HEIGHT,
      'rgba(139, 69, 19, 0.5)',
      false
    );
    
    // Tie at top
    renderer.drawLine(
      pos.x - CONSTANTS.SACK_WIDTH/2,
      pos.y - CONSTANTS.SACK_HEIGHT/2,
      pos.x + CONSTANTS.SACK_WIDTH/2,
      pos.y - CONSTANTS.SACK_HEIGHT/2,
      '#8B4513',
      4
    );
  }
  
  contains(body) {
    const dx = body.position.x - this.sensor.position.x;
    const dy = body.position.y - this.sensor.position.y;
    
    return Math.abs(dx) < CONSTANTS.SACK_WIDTH/2 &&
           Math.abs(dy) < CONSTANTS.SACK_HEIGHT/2;
  }
}