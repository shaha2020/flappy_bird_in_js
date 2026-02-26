export class Pipe {
  constructor(x, gapY, config) {
    this.width = config.pipe.width;
    this.gap = config.pipe.gap;
    this.x = x;
    this.gapY = gapY;

    this.topHeight = gapY;
    this.bottomY = gapY + this.gap;
    this.bottomHeight = config.canvas.height - this.bottomY;

    this.scored = false;
  }

  update(deltaX, _deltaTime = 1) {
    this.x -= deltaX;
  }

  getGapCenterX() {
    return this.x + this.width / 2;
  }

  getTopBounds() {
    return {
      left: this.x,
      right: this.x + this.width,
      top: 0,
      bottom: this.gapY,
    };
  }

  getBottomBounds() {
    return {
      left: this.x,
      right: this.x + this.width,
      top: this.bottomY,
      bottom: Infinity,
    };
  }

  isVisible(canvasWidth) {
    return this.x + this.width > 0;
  }
}
