import { Game } from './Game.js';
import { BirdPhysics } from './physics/BirdPhysics.js';
import { CanvasRenderer } from './renderer/CanvasRenderer.js';
import { ScoreManager } from './ScoreManager.js';
import { SoundManager } from './SoundManager.js';

const CONFIG = window.CONFIG;

async function init() {
  const canvas = document.getElementById('gameCanvas');
  const currentScoreEl = document.getElementById('currentScore');
  const bestScoreEl = document.getElementById('bestScore');
  const restartButton = document.getElementById('restartButton');

  const physics = new BirdPhysics(CONFIG);
  const renderer = new CanvasRenderer(canvas, CONFIG);
  const scoreManager = new ScoreManager(CONFIG);
  const soundManager = new SoundManager(CONFIG);
  const game = new Game(CONFIG, renderer, physics, scoreManager);

  try {
    await renderer.loadSprites();
  } catch {
    console.warn('Спрайты не загружены, используется fallback-отрисовка');
  }
  try {
    await soundManager.load();
  } catch {
    console.warn('Звуки не загружены');
  }

  function resizeCanvas() {
    const maxW = Math.min(1024, window.innerWidth);
    const maxH = Math.min(768, window.innerHeight - 200);
    const scale = Math.min(maxW / CONFIG.canvas.width, maxH / CONFIG.canvas.height, 1);
    canvas.style.width = Math.round(CONFIG.canvas.width * scale) + 'px';
    canvas.style.height = Math.round(CONFIG.canvas.height * scale) + 'px';
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  function updateScoreDisplay() {
    const { current, best } = scoreManager.getState();
    currentScoreEl.textContent = current;
    bestScoreEl.textContent = best;
  }

  updateScoreDisplay();

  game.onFrame = () => {
    updateScoreDisplay();
    pollGamepad();
  };

  game.onGameOver = () => {
    restartButton.classList.remove('hidden');
    updateScoreDisplay();
    soundManager.play('die');
  };

  game.onHit = () => soundManager.play('hit');
  game.onScore = () => soundManager.play('point');

  function handleFlap() {
    if (game.state === 'idle') {
      game.start();
      restartButton.classList.add('hidden');
      soundManager.play('swoosh');
    } else if (game.state === 'getReady') {
      game.beginPlay();
      soundManager.play('swoosh');
    } else if (game.state === 'playing') {
      game.flap();
      soundManager.play('flap');
    }
  }

  canvas.addEventListener('click', handleFlap);

  canvas.addEventListener('touchend', (e) => {
    e.preventDefault();
    handleFlap();
  }, { passive: false });

  document.addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
      e.preventDefault();
      handleFlap();
    }
  });

  let gamepadButtonsPressed = {};
  function pollGamepad() {
    const gp = navigator.getGamepads?.();
    if (!gp) return;
    for (let i = 0; i < gp.length; i++) {
      const pad = gp[i];
      if (!pad) continue;
      const flapButtons = [0, 1, 2, 3, 7];
      for (const btn of flapButtons) {
        if (pad.buttons[btn]?.pressed) {
          if (!gamepadButtonsPressed[`${i}-${btn}`]) {
            gamepadButtonsPressed[`${i}-${btn}`] = true;
            handleFlap();
          }
        } else {
          gamepadButtonsPressed[`${i}-${btn}`] = false;
        }
      }
    }
  }

  restartButton.addEventListener('click', () => {
    game.start();
    restartButton.classList.add('hidden');
    updateScoreDisplay();
  });

  game.init();
  renderer.render(game.getGameState());
  updateScoreDisplay();
}

init();
