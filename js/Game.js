import { Bird } from './entities/Bird.js';
import { Pipe } from './entities/Pipe.js';

export class Game {
  constructor(config, renderer, physics, scoreManager) {
    this.config = config;
    this.renderer = renderer;
    this.physics = physics;
    this.scoreManager = scoreManager;

    this.bird = null;
    this.pipes = [];

    this.state = 'idle';
    this.lastTime = 0;
    this.animationId = null;
    this.frameCounter = 0;
  }

  init() {
    this.bird = new Bird(this.config);
    this.pipes = [];
    this.frameCounter = 0;
    this.scoreManager.reset();
    this.state = 'idle';
  }

  start() {
    this.init();
    this.state = 'getReady';
    this.lastTime = performance.now();
    this.gameLoop(this.lastTime);
  }

  beginPlay() {
    if (this.state !== 'getReady') return;
    this.state = 'playing';
    this.spawnPipe(true); // true = первая труба, смещена дальше
    this.bird.velocity = this.physics.flap(this.bird.velocity);
  }

  flap() {
    if (this.state !== 'playing') return;
    this.bird.velocity = this.physics.flap(this.bird.velocity);
  }

  gameLoop(currentTime) {
    if (this.state === 'gameover') return;

    const deltaTime = Math.min(currentTime - this.lastTime, 50); // мс, ограничение при табах
    this.lastTime = currentTime;

    this.update(deltaTime);
    this.checkCollisions();
    this.renderer.render(this.getGameState());
    this.onFrame?.();

    this.animationId = requestAnimationFrame((t) => this.gameLoop(t));
  }

  update(deltaTime) {
    const { pipe, canvas } = this.config;

    if (this.state === 'getReady') {
      this.bird.updateAnimation(this.frameCounter, 10);
      this.frameCounter += 1;
      return;
    }

    if (this.state !== 'playing') return;

    const normalizedDelta = deltaTime / 16.67;
    const result = this.physics.update(this.bird.y, this.bird.velocity, normalizedDelta);
    this.bird.y = result.y;
    this.bird.velocity = result.velocity;
    this.bird.updateRotation();
    this.bird.updateAnimation(this.frameCounter, this.state === 'playing' ? 5 : 10);
    this.frameCounter += 1;

    if (this.bird.y < 0) {
      this.bird.y = 0;
      this.bird.velocity = 0;
    }
    const groundY = canvas.height - this.config.groundHeight;
    if (this.bird.y + this.bird.height > groundY) {
      this.onHit?.();
      this.gameOver();
      return;
    }

    const speedMultiplier = this.getSpeedMultiplier();
    const pipeDelta = (pipe.speed / 1000) * deltaTime * speedMultiplier;
    this.pipes.forEach((p) => p.update(pipeDelta));
    this.pipes = this.pipes.filter((p) => p.isVisible(canvas.width));

    const lastPipe = this.pipes[this.pipes.length - 1];
    if (lastPipe) {
      const lastPipeRight = lastPipe.x + pipe.width;
      if (lastPipeRight < canvas.width - pipe.spacing) {
        this.spawnPipe();
      }
    }

    this.checkScore();
  }

  spawnPipe(isFirst = false) {
    const { pipe, canvas } = this.config;
    const minGapY = 80;
    const maxGapY = Math.max(minGapY, canvas.height - pipe.gap - 80);
    const gapY = minGapY + Math.random() * (maxGapY - minGapY);
    const x = canvas.width + (isFirst ? (pipe.firstPipeOffset ?? 0) : 0);
    this.pipes.push(new Pipe(x, gapY, this.config));
  }

  checkScore() {
    const birdCenterX = this.bird.x + this.bird.width / 2;

    this.pipes.forEach((p) => {
      if (!p.scored && birdCenterX > p.getGapCenterX()) {
        p.scored = true;
        this.scoreManager.addScore();
        this.onScore?.();
      }
    });
  }

  checkCollisions() {
    if (this.state !== 'playing') return;

    const birdBounds = this.bird.getBounds();

    for (const pipe of this.pipes) {
      const top = pipe.getTopBounds();
      const bottom = pipe.getBottomBounds();

      if (this.rectOverlap(birdBounds, top) || this.rectOverlap(birdBounds, bottom)) {
        this.onHit?.();
        this.gameOver();
        return;
      }
    }
  }

  rectOverlap(a, b) {
    return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
  }

  gameOver() {
    this.state = 'gameover';
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }
    this.onGameOver?.();
  }

  getSpeedMultiplier() {
    const score = this.scoreManager.currentScore;
    const thresholds = this.config.pipe.difficultyThresholds || [10, 100, 1000, 10000];
    const multiplier = this.config.pipe.speedMultiplierPerLevel ?? 1.15;
    let level = 0;
    for (const t of thresholds) {
      if (score >= t) level += 1;
    }
    return Math.pow(multiplier, level);
  }

  getGameState() {
    return {
      bird: this.bird,
      pipes: this.pipes,
      score: this.scoreManager.getState(),
      state: this.state,
      frameCounter: this.frameCounter,
      speedMultiplier: this.getSpeedMultiplier(),
    };
  }
}
