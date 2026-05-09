// Leaf Tower — AoE splash damage around the target.
// Leaves spread wide: represents coverage and area denial.

import { BaseTower } from './BaseTower.js';
import { COLORS }    from '../utils/constants.js';

export class LeafTower extends BaseTower {
  constructor(scene, gridX, gridY) {
    super(scene, gridX, gridY, {
      key:       'leaf',
      damage:    12,         // per enemy in splash
      range:     140,
      fireRate:  1400,
      color:     COLORS.LEAF,
      projColor: COLORS.PROJ_LEAF,
      projSpeed: 260,
    });

    this.splashRadius = 55;

    // Visual — leaf "blades" around the circle
    [-45, 45, -135, 135].forEach(angle => {
      const rad = Phaser.Math.DegToRad(angle);
      const lx  = Math.cos(rad) * 14;
      const ly  = Math.sin(rad) * 14;
      const leaf = scene.add.ellipse(lx, ly, 10, 18, COLORS.LEAF, 0.9);
      leaf.setAngle(angle);
      this.add(leaf);
    });

    // Label
    this.add(scene.add.text(0, 28, 'LEAF', {
      fontSize: '9px', fontFamily: 'monospace', color: '#aed581',
    }).setOrigin(0.5));
  }

  fire(target, time) {
    // Emit projectile that will splash on arrival
    this.scene.events.emit('towerFired', {
      tower:        this,
      target,
      color:        this.projColor,
      speed:        this.projSpeed,
      damage:       this.damage,
      splash:       true,
      splashRadius: this.splashRadius,
    });
    this._lastFired = time;
  }
}
