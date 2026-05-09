// Za Defense — TankEnemy
// Slow but very tough. Takes a lot of sustained fire to bring down.

import { BaseEnemy } from './BaseEnemy.js';
import { COLORS } from '../utils/constants.js';

export class TankEnemy extends BaseEnemy {
  constructor(scene, difficultyConfig) {
    const dm = difficultyConfig.enemyHealthMult;
    const sm = difficultyConfig.enemySpeedMult;

    super(scene, {
      health: Math.round(300 * dm),
      speed:  38 * sm,
      reward: Math.round(25 * difficultyConfig.terpReward),
      color:  COLORS.TANK,
      radius: 22,
    });
  }
}
