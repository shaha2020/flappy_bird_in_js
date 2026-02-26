const CONFIG = {
  canvas: {
    width: 360,
    height: 512,
  },

  groundHeight: 112,

  bird: {
    width: 34,
    height: 26,
    flapForce: -4.5,
    maxFallSpeed: 8,
    rotationSpeed: 0.08,
  },

  pipe: {
    width: 68,
    gap: 120,
    spacing: 204,
    firstPipeOffset: 180,
    speed: 272,
    difficultyThresholds: [10, 100, 1000, 10000],
    speedMultiplierPerLevel: 1.15,
    color: '#73BF2E',
    borderColor: '#5A9A25',
  },

  physics: {
    gravity: 0.25,
    flapHeight: 60,
  },

  ui: {
    scorePanel: {
      width: 120,
      height: 80,
      backgroundColor: '#F5E6D3',
      borderColor: '#8B7355',
      scoreColor: '#E67E22',
      bestColor: '#2C3E50',
    },
    restartButton: {
      width: 120,
      height: 40,
      backgroundColor: '#D4A574',
      borderColor: '#8B7355',
      textColor: '#FFFFFF',
    },
  },

  storage: {
    bestScoreKey: 'flappyBirdBestScore',
  },

  audio: {
    flap: 'audio/sfx_flap.wav',
    point: 'audio/sfx_point.wav',
    hit: 'audio/sfx_hit.wav',
    swoosh: 'audio/sfx_swooshing.wav',
    die: 'audio/sfx_die.wav',
  },

  sprites: {
    path: 'img/sprite.png',
    background: { x: 0, y: 0, width: 275, height: 226 },
    ground: { x: 276, y: 0, width: 224, height: 112 },
    bird: [
      { x: 276, y: 112, width: 34, height: 26 },
      { x: 276, y: 139, width: 34, height: 26 },
      { x: 276, y: 164, width: 34, height: 26 },
      { x: 276, y: 139, width: 34, height: 26 },
    ],
    pipeTop: { x: 553, y: 0, width: 53, height: 400 },
    pipeBottom: { x: 502, y: 0, width: 53, height: 400 },
  },
};

window.CONFIG = CONFIG;
