import { COLORS } from '../utils/constants.js';

export class BaseTower extends Phaser.GameObjects.Container {
  constructor(scene, gridX, gridY, config = {}) {
    const GRID = 64;
    const px = gridX * GRID + GRID / 2;
    const py = gridY * GRID + GRID / 2;
    super(scene, px, py);

    this.scene    = scene;
    this.gridX    = gridX;
    this.gridY    = gridY;
    this.towerKey = config.key     ?? 'base';
    this.damage   = config.damage  ?? 10;
    this.range    = config.range   ?? 120;
    this.fireRate = config.fireRate ?? 1000; // ms between shots
    this.projColor = config.projColor ?? 0xffffff;
    this.projSpeed = config.projSpeed ?? 300;

    this._lastFired = 0;
    this._rangeCircle = null;

    // Base visual — colored circle (subclasses may override)
    this.bodyColor = config.color ?? COLORS.STEM;
    this.body = scene.add.circle(0, 0, 24, this.bodyColor);
    this.add(this.body);

    // Inner dot
    this.add(scene.add.circle(0, 0, 8, 0xffffff, 0.5));

    scene.add.existing(this);
  }

  showRange(show) {
    if (show && !this._rangeCircle) {
      this._rangeCircle = this.scene.add.circle(this.x, this.y, this.range, 0xffffff, 0.08)
        .setStrokeStyle(1, 0xffffff, 0.3);
    }
    if (!show && this._rangeCircle) {
      this._rangeCircle.destroy();
      this._rangeCircle = null;
    }
  }

  // Override in subclasses for special targeting / multi-hit
  findTarget(enemies) {
    let closest = null;
    let closestDist = Infinity;
    for (const e of enemies) {
      if (!e.active) continue;
      const dx = e.x - this.x;
      const dy = e.y - this.y;
      const d  = Math.sqrt(dx * dx + dy * dy);
      if (d <= this.range && d < closestDist) {
        closest     = e;
        closestDist = d;
      }
    }
    return closest;
  }

  fire(target, time) {
    // Emit so GameScene can spawn the projectile
    this.scene.events.emit('towerFired', {
      tower:  this,
      target,
      color:  this.projColor,
      speed:  this.projSpeed,
      damage: this.damage,
    });
    this._lastFired = time;
  }

  update(time, enemies, upgrades) {
    const eff = this._effectiveFireRate(upgrades);
    if (time - this._lastFired < eff) return;
    const target = this.findTarget(enemies);
    if (target) this.fire(target, time);
  }

  _effectiveFireRate(upgrades) {
    const mult = upgrades?.globalFireRateMult ?? 1;
    // Higher fire rate mult = shoots faster = lower interval
    return this.fireRate / mult;
  }

  effectiveDamage(upgrades) {
    return this.damage * (upgrades?.globalDamageMult ?? 1);
  }

  effectiveRange(upgrades) {
    return this.range * (upgrades?.globalRangeMult ?? 1);
  }

  destroy(fromScene) {
    this.showRange(false);
    super.destroy(fromScene);
  }
}
