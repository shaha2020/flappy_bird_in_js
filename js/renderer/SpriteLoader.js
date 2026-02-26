export class SpriteLoader {
  constructor(spritePath) {
    this.spritePath = spritePath;
    this.image = null;
    this.loaded = false;
  }

  load() {
    return new Promise((resolve, reject) => {
      if (this.loaded && this.image) {
        resolve(this.image);
        return;
      }
      const img = new Image();
      img.onload = () => {
        this.image = img;
        this.loaded = true;
        resolve(img);
      };
      img.onerror = () => reject(new Error(`Не удалось загрузить спрайт: ${this.spritePath}`));
      img.src = this.spritePath;
    });
  }

  isLoaded() {
    return this.loaded && this.image !== null;
  }
}
