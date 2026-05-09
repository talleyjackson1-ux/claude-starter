// Root Tower — slows enemies caught in its pulse.
// No projectile: emits a radial slow pulse on a timer.

import { BaseTower } from './BaseTower.js';
import { COLORS }    from '../utils/constants.js';

export class RootTower extends BaseTower {
  constructor(scene, gridX, gridY) {
    super(scene, gridX, gridY, {
      key:       'root',
      damage:    0,
      range:     110,
      fireRate:  2200,
      color:     COLORS.ROOT,
      projColor: COLORS.PROJ_ROOT,
    });

    this.slowFactor   = 0.45;
    this.slowDuration = 1800; // ms

    // Replace inner dot with cross pattern to signal it's a utility tower
    this.add(scene.add.rectangle(0, 0, 4, 20, 0xd7ccc8));
    this.add(scene.add.rectangle(0, 0, 20, 4, 0xd7ccc8));

    // Label
    this.add(scene.add.text(0, 28, 'ROOT', {
      fontSize: '9px', fontFamily: 'monospace', color: '#d7ccc8',
    }).setOrigin(0.5));
  }

  fire(target, time) {
    // Pulse: slow ALL enemies in range
    const enemies = this.scene.enemies ?? [];
    const slowDur = this.slowDuration * (this.scene.upgradeState?.rootSlowDurationMult ?? 1);
    for (const e of enemies) {
      if (!e.active) continue;
      const dx = e.x - this.x;
      const dy = e.y - this.y;
      if (Math.sqrt(dx * dx + dy * dy) <= this.range) {
        e.applySlow(this.slowFactor, slowDur);
      }
    }
    // Visual pulse ring
    const ring = this.scene.add.circle(this.x, this.y, 10, COLORS.ROOT, 0.4);
    this.scene.tweens.add({
      targets:  ring,
      scaleX:   this.range / 10,
      scaleY:   this.range / 10,
      alpha:    0,
      duration: 600,
      onComplete: () => ring.destroy(),
    });
    this._lastFired = time;
  }

  // Override: no target needed — fires on cooldown whenever any enemy is in range
  update(time, enemies, upgrades) {
    if (time - this._lastFired < this.fireRate) return;
    const anyInRange = enemies.some(e => {
      if (!e.active) return false;
      const dx = e.x - this.x;
      const dy = e.y - this.y;
      return Math.sqrt(dx * dx + dy * dy) <= this.range;
    });
    if (anyInRange) this.fire(null, time);
  }
}
