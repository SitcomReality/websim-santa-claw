export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.camera = { x: 0, y: 0 };
  }
  
  resize(width, height) {
    this.canvas.width = width;
    this.canvas.height = height;
  }
  
  clear() {
    this.ctx.fillStyle = '#1a1a2e';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    
    // Stars
    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    for (let i = 0; i < 100; i++) {
      const x = (i * 137.5) % this.canvas.width;
      const y = (i * 73.2) % (this.canvas.height * 0.6);
      this.ctx.fillRect(x, y, 2, 2);
    }
  }
  
  setCamera(x, y) {
    this.camera.x = x;
    this.camera.y = y;
  }
  
  worldToScreen(x, y) {
    return {
      x: x - this.camera.x,
      y: y - this.camera.y
    };
  }
  
  drawBody(body, color = '#fff') {
    const pos = this.worldToScreen(body.position.x, body.position.y);
    
    this.ctx.save();
    this.ctx.translate(pos.x, pos.y);
    this.ctx.rotate(body.angle);
    
    this.ctx.fillStyle = color;
    this.ctx.strokeStyle = color;
    this.ctx.lineWidth = 2;
    
    const vertices = body.vertices;
    this.ctx.beginPath();
    const firstVertex = this.worldToScreen(vertices[0].x, vertices[0].y);
    this.ctx.moveTo(
      vertices[0].x - body.position.x,
      vertices[0].y - body.position.y
    );
    
    for (let i = 1; i < vertices.length; i++) {
      this.ctx.lineTo(
        vertices[i].x - body.position.x,
        vertices[i].y - body.position.y
      );
    }
    
    this.ctx.closePath();
    this.ctx.fill();
    
    this.ctx.restore();
  }
  
  drawLine(x1, y1, x2, y2, color = '#fff', width = 2) {
    const start = this.worldToScreen(x1, y1);
    const end = this.worldToScreen(x2, y2);
    
    this.ctx.strokeStyle = color;
    this.ctx.lineWidth = width;
    this.ctx.beginPath();
    this.ctx.moveTo(start.x, start.y);
    this.ctx.lineTo(end.x, end.y);
    this.ctx.stroke();
  }
  
  drawRect(x, y, width, height, color = '#fff', filled = true) {
    const pos = this.worldToScreen(x, y);
    
    this.ctx.fillStyle = color;
    this.ctx.strokeStyle = color;
    this.ctx.lineWidth = 2;
    
    if (filled) {
      this.ctx.fillRect(pos.x, pos.y, width, height);
    } else {
      this.ctx.strokeRect(pos.x, pos.y, width, height);
    }
  }
  
  drawCircle(x, y, radius, color = '#fff', filled = true) {
    const pos = this.worldToScreen(x, y);
    
    this.ctx.fillStyle = color;
    this.ctx.strokeStyle = color;
    this.ctx.lineWidth = 2;
    this.ctx.beginPath();
    this.ctx.arc(pos.x, pos.y, radius, 0, Math.PI * 2);
    
    if (filled) {
      this.ctx.fill();
    } else {
      this.ctx.stroke();
    }
  }
}