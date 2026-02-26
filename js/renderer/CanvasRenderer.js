import { SpriteLoader } from './SpriteLoader.js';

export class CanvasRenderer {
  constructor(canvas, config) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.config = config;
    this.canvasWidth = config.canvas.width;
    this.canvasHeight = config.canvas.height;

    this.spriteLoader = new SpriteLoader(config.sprites.path);
    this.groundOffset = 0;
  }

  async loadSprites() {
    return this.spriteLoader.load();
  }

  render(gameState) {
    this.clear();
    if (this.spriteLoader.isLoaded()) {
      this.drawWithSprites(gameState);
    } else {
      this.drawFallback(gameState);
    }
  }

  clear() {
    this.ctx.clearRect(0, 0, this.canvasWidth, this.canvasHeight);
  }

  drawWithSprites(gameState) {
    const sprite = this.spriteLoader.image;
    const sprites = this.config.sprites;

    this.ctx.fillStyle = '#70c5ce';
    this.ctx.fillRect(0, 0, this.canvasWidth, this.canvasHeight);

    const bg = sprites.background;
    const bgY = this.canvasHeight - bg.height;
    this.ctx.drawImage(sprite, bg.x, bg.y, bg.width, bg.height, 0, bgY, bg.width, bg.height);
    this.ctx.drawImage(sprite, bg.x, bg.y, bg.width, bg.height, bg.width, bgY, bg.width, bg.height);

    this.drawPipesWithSprite(gameState.pipes, sprite);

    const fg = sprites.ground;
    if (gameState.state === 'playing') {
      const scrollSpeed = 2 * (gameState.speedMultiplier ?? 1);
      this.groundOffset = (this.groundOffset - scrollSpeed) % (fg.width / 2);
    }
    this.ctx.drawImage(sprite, fg.x, fg.y, fg.width, fg.height, this.groundOffset, this.canvasHeight - fg.height, fg.width, fg.height);
    this.ctx.drawImage(sprite, fg.x, fg.y, fg.width, fg.height, this.groundOffset + fg.width, this.canvasHeight - fg.height, fg.width, fg.height);

    this.drawBirdWithSprite(gameState.bird, sprite);
  }

  drawPipesWithSprite(pipes, sprite) {
    const sprites = this.config.sprites;
    const pipeTop = sprites.pipeTop;
    const pipeBottom = sprites.pipeBottom;
    const gamePipeWidth = this.config.pipe.width;
    const capHeight = 26;

    pipes.forEach((pipe) => {
      const topBodyHeight = Math.max(0, pipe.topHeight - capHeight);
      if (topBodyHeight > 0) {
        this.ctx.drawImage(
          sprite,
          pipeTop.x, pipeTop.y, pipeTop.width, pipeTop.height - capHeight,
          pipe.x, 0, gamePipeWidth, topBodyHeight
        );
      }
      this.ctx.drawImage(
        sprite,
        pipeTop.x, pipeTop.y + pipeTop.height - capHeight, pipeTop.width, capHeight,
        pipe.x, pipe.topHeight - capHeight, gamePipeWidth, capHeight
      );

      this.ctx.drawImage(
        sprite,
        pipeBottom.x, pipeBottom.y, pipeBottom.width, capHeight,
        pipe.x, pipe.bottomY, gamePipeWidth, capHeight
      );
      const bottomBodyHeight = Math.max(0, pipe.bottomHeight - capHeight);
      if (bottomBodyHeight > 0) {
        this.ctx.drawImage(
          sprite,
          pipeBottom.x, pipeBottom.y + capHeight, pipeBottom.width, pipeBottom.height - capHeight,
          pipe.x, pipe.bottomY + capHeight, gamePipeWidth, bottomBodyHeight
        );
      }
    });
  }

  drawBirdWithSprite(bird, sprite) {
    const sprites = this.config.sprites;
    const frame = sprites.bird[bird.animationFrame];
    const { x, y, width, height, rotation } = bird;

    this.ctx.save();
    this.ctx.translate(x + width / 2, y + height / 2);
    this.ctx.rotate(rotation);
    this.ctx.drawImage(sprite, frame.x, frame.y, frame.width, frame.height, -width / 2, -height / 2, width, height);
    this.ctx.restore();
  }

  drawFallback(gameState) {
    this.drawBackgroundFallback();
    this.drawPipes(gameState.pipes);
    this.drawBirdFallback(gameState.bird);
  }

  drawBackgroundFallback() {
    const skyGradient = this.ctx.createLinearGradient(0, 0, 0, this.canvasHeight);
    skyGradient.addColorStop(0, '#4EC0CA');
    skyGradient.addColorStop(0.5, '#87CEEB');
    skyGradient.addColorStop(1, '#DEB887');
    this.ctx.fillStyle = skyGradient;
    this.ctx.fillRect(0, 0, this.canvasWidth, this.canvasHeight);

    this.ctx.fillStyle = '#7A9E7E';
    const buildings = [
      { x: 0, h: 60, w: 40 }, { x: 35, h: 90, w: 50 }, { x: 80, h: 45, w: 35 },
      { x: 110, h: 70, w: 45 }, { x: 150, h: 55, w: 40 }, { x: 185, h: 80, w: 55 },
      { x: 235, h: 50, w: 53 },
    ];
    buildings.forEach((b) => this.ctx.fillRect(b.x, this.canvasHeight - b.h, b.w, b.h));

    this.ctx.fillStyle = '#5A9A25';
    this.ctx.fillRect(0, this.canvasHeight - this.config.groundHeight, this.canvasWidth, this.config.groundHeight);
  }

  drawPipes(pipes) {
    const { width, gap, color, borderColor } = this.config.pipe;
    pipes.forEach((pipe) => {
      this.drawPipeSegment(pipe.x, 0, width, pipe.topHeight, color, borderColor, true);
      this.drawPipeSegment(pipe.x, pipe.bottomY, width, pipe.bottomHeight, color, borderColor, false);
    });
  }

  drawPipeSegment(x, y, width, height, color, borderColor, isTop) {
    const ctx = this.ctx;
    ctx.fillStyle = color;
    ctx.fillRect(x, y, width, height);
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, width, height);
    const capHeight = 25;
    ctx.fillRect(x - 2, isTop ? y + height - capHeight : y, width + 4, capHeight);
  }

  drawBirdFallback(bird) {
    const ctx = this.ctx;
    const { x, y, width, height, rotation } = bird;

    ctx.save();
    ctx.translate(x + width / 2, y + height / 2);
    ctx.rotate(rotation);
    ctx.translate(-(x + width / 2), -(y + height / 2));

    ctx.fillStyle = '#F7DC6F';
    ctx.beginPath();
    ctx.ellipse(x + width / 2, y + height / 2, width / 2 - 2, height / 2 - 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#D4AC0D';
    ctx.stroke();

    ctx.fillStyle = '#E74C3C';
    ctx.beginPath();
    ctx.moveTo(x + width - 2, y + height / 2);
    ctx.lineTo(x + width + 8, y + height / 2 - 4);
    ctx.lineTo(x + width + 8, y + height / 2 + 4);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(x + width - 12, y + height / 2 - 4, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2C3E50';
    ctx.beginPath();
    ctx.arc(x + width - 10, y + height / 2 - 4, 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
