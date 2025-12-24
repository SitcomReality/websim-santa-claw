import Matter from 'https://esm.sh/matter-js@0.19.0';
import { PhysicsWorld } from './PhysicsWorld.js';
import { Renderer } from './Renderer.js';
import { InputManager } from '../input/InputManager.js';
import { Sleigh } from '../entities/Sleigh.js';
import { Sack } from '../entities/Sack.js';
import { Arm } from '../entities/Arm.js';
import { Claw } from '../entities/Claw.js';
import { HouseGenerator } from '../world/HouseGenerator.js';
import { CONSTANTS } from '../config/constants.js';
import { getStructureCollision } from '../utils/CollisionCategories.js';

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new Renderer(canvas);
    this.renderer.resize(CONSTANTS.CANVAS_WIDTH, CONSTANTS.CANVAS_HEIGHT);
    
    this.physics = new PhysicsWorld();
    this.input = new InputManager();
    
    this.sleigh = new Sleigh(200, CONSTANTS.SLEIGH_Y);
    this.sack = new Sack(this.sleigh);
    this.arm = new Arm(this.sleigh, this.physics);
    this.claw = new Claw(this.arm, this.physics);
    
    this.houseGenerator = new HouseGenerator(this.physics);
    
    // Generate initial houses
    for (let i = 0; i < 5; i++) {
      this.houseGenerator.generateNext();
    }
    
    // Add ground
    const ground = Matter.Bodies.rectangle(
      CONSTANTS.CANVAS_WIDTH/2,
      CONSTANTS.GROUND_Y + 25,
      CONSTANTS.CANVAS_WIDTH * 10,
      50,
      {
        isStatic: true,
        collisionFilter: getStructureCollision()
      }
    );
    this.physics.add(ground);
    
    this.physics.add(this.sleigh.body);
    this.physics.add(this.sack.sensor);
    
    this.gameOver = false;
    this.setupCollisionHandling();
    
    this.lastTime = performance.now();
  }
  
  setupCollisionHandling() {
    Matter.Events.on(this.physics.engine, 'collisionStart', (event) => {
      const pairs = event.pairs;
      
      for (const pair of pairs) {
        const { bodyA, bodyB } = pair;
        
        // Check if a parent entered the sack
        if ((bodyA === this.sack.sensor || bodyB === this.sack.sensor)) {
          const person = bodyA === this.sack.sensor ? bodyB : bodyA;
          const personObj = this.houseGenerator.getPeople().find(p => p.body === person);
          
          if (personObj && !personObj.isChild) {
            this.triggerGameOver();
          }
        }
      }
    });
  }
  
  triggerGameOver() {
    this.gameOver = true;
    const gameOverEl = document.getElementById('gameOver');
    gameOverEl.classList.add('show');
  }
  
  update(deltaTime) {
    if (this.gameOver) return;
    
    this.sleigh.update();
    this.sack.update();
    this.arm.update(this.input);
    this.claw.update(this.input, this.houseGenerator.getPeople());
    
    this.physics.update(deltaTime);
    
    // Update camera to follow sleigh
    this.renderer.setCamera(
      this.sleigh.body.position.x - CONSTANTS.CANVAS_WIDTH/3,
      0
    );
    
    this.houseGenerator.update(this.sleigh.body.position.x);
    this.input.update();
  }
  
  render() {
    this.renderer.clear();
    
    // Draw ground
    this.renderer.drawRect(
      0,
      CONSTANTS.GROUND_Y,
      this.sleigh.body.position.x + CONSTANTS.CANVAS_WIDTH * 2,
      100,
      '#2d2d2d',
      true
    );
    
    this.houseGenerator.render(this.renderer);
    this.sleigh.render(this.renderer);
    this.sack.render(this.renderer);
    this.arm.render(this.renderer);
    this.claw.render(this.renderer);
  }
  
  start() {
    const loop = (currentTime) => {
      const deltaTime = currentTime - this.lastTime;
      this.lastTime = currentTime;
      
      this.update(Math.min(deltaTime, 33.33));
      this.render();
      
      requestAnimationFrame(loop);
    };
    
    requestAnimationFrame(loop);
  }
}