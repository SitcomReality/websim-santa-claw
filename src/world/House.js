import Matter from 'https://esm.sh/matter-js@0.19.0';
import { getStructureCollision } from '../utils/CollisionCategories.js';
import { CONSTANTS } from '../config/constants.js';

export class House {
  constructor(x, config) {
    this.x = x;
    this.config = config;
    this.bodies = [];
    
    this.createStructure();
  }
  
  createStructure() {
    const { width, floors, roomsPerFloor } = this.config;
    
    // Create floor and walls
    for (let floor = 0; floor < floors; floor++) {
      const floorY = CONSTANTS.GROUND_Y - (floor * CONSTANTS.HOUSE_HEIGHT_PER_FLOOR);
      const roomWidth = width / roomsPerFloor[floor];
      
      // Floor platforms
      for (let room = 0; room < roomsPerFloor[floor]; room++) {
        const roomX = this.x + (room * roomWidth) + roomWidth/2;
        
        const floorBody = Matter.Bodies.rectangle(
          roomX,
          floorY,
          roomWidth,
          10,
          {
            isStatic: true,
            collisionFilter: getStructureCollision()
          }
        );
        
        this.bodies.push(floorBody);
        
        // Side walls for outer rooms
        if (room === 0) {
          const leftWall = Matter.Bodies.rectangle(
            this.x,
            floorY - CONSTANTS.HOUSE_HEIGHT_PER_FLOOR/2,
            10,
            CONSTANTS.HOUSE_HEIGHT_PER_FLOOR,
            {
              isStatic: true,
              collisionFilter: getStructureCollision()
            }
          );
          this.bodies.push(leftWall);
        }
        
        if (room === roomsPerFloor[floor] - 1) {
          const rightWall = Matter.Bodies.rectangle(
            this.x + width,
            floorY - CONSTANTS.HOUSE_HEIGHT_PER_FLOOR/2,
            10,
            CONSTANTS.HOUSE_HEIGHT_PER_FLOOR,
            {
              isStatic: true,
              collisionFilter: getStructureCollision()
            }
          );
          this.bodies.push(rightWall);
        }
      }
    }
    
    // Roof
    const roofY = CONSTANTS.GROUND_Y - (floors * CONSTANTS.HOUSE_HEIGHT_PER_FLOOR);
    const roofBody = Matter.Bodies.rectangle(
      this.x + width/2,
      roofY,
      width,
      10,
      {
        isStatic: true,
        collisionFilter: getStructureCollision()
      }
    );
    this.bodies.push(roofBody);
  }
  
  render(renderer) {
    for (const body of this.bodies) {
      renderer.drawBody(body, '#8B4513');
    }
  }
  
  getBodies() {
    return this.bodies;
  }
}