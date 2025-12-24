import { House } from './House.js';
import { Fence } from './Fence.js';
import { Tree } from './Tree.js';
import { Child } from '../entities/Child.js';
import { Parent } from '../entities/Parent.js';
import { CONSTANTS } from '../config/constants.js';
import { Random } from '../utils/random.js';

export class HouseGenerator {
  constructor(physicsWorld) {
    this.physicsWorld = physicsWorld;
    this.random = new Random();
    this.houses = [];
    this.fences = [];
    this.trees = [];
    this.people = [];
    this.currentX = 0;
  }
  
  generateNext() {
    const floors = this.random.int(1, 2);
    const roomsGround = this.random.int(2, 4);
    const roomsTop = floors === 2 ? this.random.int(2, roomsGround) : 0;
    
    const width = this.random.range(CONSTANTS.HOUSE_MIN_WIDTH, CONSTANTS.HOUSE_MAX_WIDTH);
    
    const houseConfig = {
      width,
      floors,
      roomsPerFloor: floors === 2 ? [roomsGround, roomsTop] : [roomsGround]
    };
    
    // Generate left yard fence
    const leftFenceHeight = this.random.range(80, 120);
    const leftFenceColor = this.random.choice(['#666', '#888', '#555']);
    const leftFence = new Fence(
      this.currentX,
      leftFenceHeight,
      leftFenceColor
    );
    this.fences.push(leftFence);
    this.physicsWorld.add(leftFence.body);
    
    this.currentX += CONSTANTS.YARD_WIDTH;
    
    // Maybe tree in left yard
    if (this.random.next() > 0.6) {
      const tree = new Tree(this.currentX - CONSTANTS.YARD_WIDTH/2);
      this.trees.push(tree);
      this.physicsWorld.add(tree.trunk);
    }
    
    // Create house
    const house = new House(this.currentX, houseConfig);
    this.houses.push(house);
    
    for (const body of house.getBodies()) {
      this.physicsWorld.add(body);
    }
    
    // Add people to house
    const numParents = this.random.int(1, 2);
    const roomWidth = width / roomsGround;
    
    // Add one naughty child
    const childRoom = this.random.int(0, roomsGround - 1);
    const childFloor = floors === 2 ? this.random.int(0, 1) : 0;
    const childX = this.currentX + (childRoom * roomWidth) + this.random.range(20, roomWidth - 20);
    const childY = CONSTANTS.GROUND_Y - (childFloor * CONSTANTS.HOUSE_HEIGHT_PER_FLOOR) - CONSTANTS.CHILD_HEIGHT/2 - 20;
    
    const child = new Child(childX, childY);
    this.people.push(child);
    this.physicsWorld.add(child.body);
    
    // Add parents
    for (let i = 0; i < numParents; i++) {
      const parentRoom = this.random.int(0, roomsGround - 1);
      const parentX = this.currentX + (parentRoom * roomWidth) + this.random.range(20, roomWidth - 20);
      const parentY = CONSTANTS.GROUND_Y - CONSTANTS.PARENT_HEIGHT/2 - 20;
      
      const parent = new Parent(parentX, parentY);
      this.people.push(parent);
      this.physicsWorld.add(parent.body);
    }
    
    this.currentX += width;
    
    // Right yard
    this.currentX += CONSTANTS.YARD_WIDTH;
    
    // Maybe tree in right yard
    if (this.random.next() > 0.6) {
      const tree = new Tree(this.currentX - CONSTANTS.YARD_WIDTH/2);
      this.trees.push(tree);
      this.physicsWorld.add(tree.trunk);
    }
  }
  
  update(cameraX) {
    // Generate new houses ahead of camera
    while (this.currentX < cameraX + CONSTANTS.CANVAS_WIDTH * 2) {
      this.generateNext();
    }
  }
  
  render(renderer) {
    for (const fence of this.fences) {
      fence.render(renderer);
    }
    
    for (const tree of this.trees) {
      tree.render(renderer);
    }
    
    for (const house of this.houses) {
      house.render(renderer);
    }
    
    for (const person of this.people) {
      person.render(renderer);
    }
  }
  
  getPeople() {
    return this.people;
  }
}