// Bud Tower — high single-target damage, slow fire rate.
// The bud is the most potent part: hits hard, but takes time to build up.

import { BaseTower } from './BaseTower.js';
import { COLORS }    from '../utils/constants.js';

export class BudTower extends BaseTower {
  constructor(scene, gridX, gridY) {
    super(scene, gridX, gridY, {
      key:       'bud',
      damage:    55,
      range:     175,
      fireRate:  2800,
      color:     COLORS.BUD,
      projColor: COLORS.PROJ_BUD,
      projSpeed: 400,
    });

    // Visual — cluster of small circles to suggest a bud cluster
    [[-6, -8], [6, -8], [0, -14], [-10, 0], [10, 0]].forEach(([ox, oy]) => {
      this.add(scene.add.circle(ox, oy, 6, COLORS.BUD, 0.85));
    });

    // Label
    this.add(scene.add.text(0, 28, 'BUD', {
      fontSize: '9px', fontFamily: 'monospace', color: '#ce93d8',
    }).setOrigin(0.5));
  }

  effectiveDamage(upgrades) {
    const base = super.effectiveDamage(upgrades);
    return base * (upgrades?.budDamageMult ?? 1);
  }
}
