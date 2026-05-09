// Za Defense — BasicEnemy
// Standard balanced enemy. Medium health, medium speed.

import { BaseEnemy } from './BaseEnemy.js';
import { COLORS } from '../utils/constants.js';

export class BasicEnemy extends BaseEnemy {
  constructor(scene, difficultyConfig) {
    const dm = difficultyConfig.enemyHealthMult;
    const sm = difficultyConfig.enemySpeedMult;

    super(scene, {
      health: Math.round(80 * dm),
      speed:  70 * sm,
      reward: Math.round(10 * difficultyConfig.terpReward),
      color:  COLORS.BASIC,
      radius: 14,
    });
  }
}
