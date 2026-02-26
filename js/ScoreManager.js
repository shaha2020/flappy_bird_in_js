export class ScoreManager {
  constructor(config) {
    this.config = config;
    this.currentScore = 0;
    this.bestScore = this.loadBestScore();
  }

  loadBestScore() {
    try {
      const saved = localStorage.getItem(this.config.storage.bestScoreKey);
      return saved ? parseInt(saved, 10) : 0;
    } catch {
      return 0;
    }
  }

  saveBestScore() {
    try {
      localStorage.setItem(this.config.storage.bestScoreKey, String(this.bestScore));
    } catch {
      // localStorage недоступен
    }
  }

  addScore() {
    this.currentScore += 1;
    if (this.currentScore > this.bestScore) {
      this.bestScore = this.currentScore;
      this.saveBestScore();
    }
  }

  reset() {
    this.currentScore = 0;
  }

  getState() {
    return {
      current: this.currentScore,
      best: this.bestScore,
    };
  }
}
