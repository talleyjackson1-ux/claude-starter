import { BootScene }    from './scenes/BootScene.js';
import { MenuScene }    from './scenes/MenuScene.js';
import { GameScene }    from './scenes/GameScene.js';
import { UpgradeScene } from './scenes/UpgradeScene.js';
import { CANVAS_WIDTH, CANVAS_HEIGHT } from './utils/constants.js';

const config = {
  type:            Phaser.AUTO,
  width:           CANVAS_WIDTH,
  height:          CANVAS_HEIGHT,
  backgroundColor: '#1a1a2e',
  scene:           [BootScene, MenuScene, GameScene, UpgradeScene],
  parent:          document.body,
  scale: {
    mode:            Phaser.Scale.FIT,
    autoCenter:      Phaser.Scale.CENTER_BOTH,
  },
};

new Phaser.Game(config);
