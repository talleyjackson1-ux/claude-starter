// Trichome Tower — special ability: poisons enemies over time.
// Trichomes are the glands that produce terpenes and cannabinoids —
// here they coat enemies in toxic resin that deals damage over time.

import { BaseTower } from './BaseTower.js';
import { COLORS }    from '../utils/constants.js';

export class TrichomeTower extends BaseTower {
  constructor(scene, gridX, gridY) {
    super(scene, gridX, gridY, {
      key:       'trichome',
      damage:    8,           // initial hit
      range:     130,
      fireRate:  1600,
      color:     COLORS.TRICHOME,
      projColor: COLORS.PROJ_TRICHOME,
      projSpeed: 280,
    });

    this.poisonDps      = 6;    // damage per second while poisoned
    this.poisonDuration = 3000; // ms

    // Visual — sparkle-like dots to suggest crystal trichomes
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const dx = Math.cos(angle) * 16;
      const dy = Math.sin(angle) * 16;
      this.add(scene.add.circle(dx, dy, 3, COLORS.TRICHOME, 0.9));
    }

    // Label
    this.add(scene.add.text(0, 28, 'TRIC', {
      fontSize: '9px', fontFamily: 'monospace', color: '#80deea',
    }).setOrigin(0.5));
  }

  fire(target, time) {
    this.scene.events.emit('towerFired', {
      tower:          this,
      target,
      color:          this.projColor,
      speed:          this.projSpeed,
      damage:         this.damage,
      poison:         true,
      poisonDps:      this.poisonDps,
      poisonDuration: this.poisonDuration,
    });
    this._lastFired = time;
  }

  effectiveDamage(upgrades) {
    const base = super.effectiveDamage(upgrades);
    return base * (upgrades?.trichomeDamageMult ?? 1);
  }
}
