export class BirdPhysics {
  constructor(config) {
    this.gravity = config.physics.gravity;
    this.flapHeight = config.physics.flapHeight;
    this.maxFallSpeed = config.bird.maxFallSpeed;
  }

  applyGravity(currentVelocity) {
    const newVelocity = currentVelocity + this.gravity;
    return Math.min(newVelocity, this.maxFallSpeed);
  }

  getFlapVelocity() {
    return -Math.sqrt(2 * this.gravity * this.flapHeight);
  }

  update(y, velocity, deltaTime = 1) {
    const newVelocity = this.applyGravity(velocity);
    const newY = y + newVelocity * deltaTime;
    return { y: newY, velocity: newVelocity };
  }

  flap(currentVelocity) {
    return this.getFlapVelocity();
  }
}
