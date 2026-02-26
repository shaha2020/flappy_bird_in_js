export class Bird {
  constructor(config) {
    this.width = config.bird.width;
    this.height = config.bird.height;
    this.animationFrame = 0;
    this.x = config.canvas.width * 0.3;
    this.y = config.canvas.height / 2 - this.height / 2;
    this.velocity = 0;
    this.rotation = 0;
    this.rotationSpeed = config.bird.rotationSpeed;
  }

  reset(config) {
    this.x = config.canvas.width * 0.3;
    this.y = config.canvas.height / 2 - this.height / 2;
    this.velocity = 0;
    this.rotation = 0;
    this.animationFrame = 0;
  }

  updateRotation() {
    const targetRotation = this.velocity < 0 ? -0.5 : Math.min(this.velocity * 0.05, 1.2);
    this.rotation += (targetRotation - this.rotation) * this.rotationSpeed;
  }

  updateAnimation(frameCounter, period = 5) {
    if (frameCounter % period === 0) {
      this.animationFrame = (this.animationFrame + 1) % 4;
    }
  }

  getBounds() {
    return {
      left: this.x,
      right: this.x + this.width,
      top: this.y,
      bottom: this.y + this.height,
    };
  }
}
