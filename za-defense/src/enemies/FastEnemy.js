// Za Defense — FastEnemy
// Quick but fragile. Small and fast — hard to pick off one at a time.

import { BaseEnemy } from './BaseEnemy.js';
import { COLORS } from '../utils/constants.js';

export class FastEnemy extends BaseEnemy {
  constructor(scene, difficultyConfig) {
    const dm = difficultyConfig.enemyHealthMult;
    const sm = difficultyConfig.enemySpeedMult;

    super(scene, {
      health: Math.round(40 * dm),
      speed:  140 * sm,
      reward: Math.round(7 * difficultyConfig.terpReward),
      color:  COLORS.FAST,
      radius: 10,
    });
  }
}
