// Preloads assets and hands off to MenuScene.
// Currently uses programmatic graphics only, so this is minimal.

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload() {
    // No external assets yet — all visuals are drawn with Phaser graphics primitives.
    // Add this.load.image(...) calls here when real art is added.
  }

  create() {
    this.scene.start('MenuScene');
  }
}
