// Stem Tower — single target, medium damage, decent fire rate.
// Represents the plant's main stalk: steady, reliable, backbone of your defense.

import { BaseTower } from './BaseTower.js';
import { COLORS }    from '../utils/constants.js';

export class StemTower extends BaseTower {
  constructor(scene, gridX, gridY) {
    super(scene, gridX, gridY, {
      key:       'stem',
      damage:    18,
      range:     160,
      fireRate:  900,
      color:     COLORS.STEM,
      projColor: COLORS.PROJ_STEM,
      projSpeed: 340,
    });

    // Visual — tall rectangle like a stem above the circle base
    this.add(scene.add.rectangle(0, -20, 6, 22, 0x33691e));

    // Label
    this.add(scene.add.text(0, 28, 'STEM', {
      fontSize: '9px', fontFamily: 'monospace', color: '#aed581',
    }).setOrigin(0.5));
  }
}
