export class InputManager {
  constructor() {
    this.keys = {};
    this.justPressed = {};
    
    window.addEventListener('keydown', (e) => {
      if (!this.keys[e.key]) {
        this.justPressed[e.key] = true;
      }
      this.keys[e.key] = true;
    });
    
    window.addEventListener('keyup', (e) => {
      this.keys[e.key] = false;
    });
  }
  
  isDown(key) {
    return this.keys[key] || false;
  }
  
  isJustPressed(key) {
    return this.justPressed[key] || false;
  }
  
  update() {
    this.justPressed = {};
  }
  
  isLeftPressed() {
    return this.isDown('a') || this.isDown('A') || this.isDown('ArrowLeft');
  }
  
  isRightPressed() {
    return this.isDown('d') || this.isDown('D') || this.isDown('ArrowRight');
  }
  
  isSpacePressed() {
    return this.isDown(' ');
  }
}