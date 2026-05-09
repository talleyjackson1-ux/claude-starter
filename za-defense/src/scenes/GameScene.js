// Za Defense — GameScene
// Core gameplay: path rendering, tower placement, enemy waves, projectiles, HUD.

import { COLORS, CANVAS_WIDTH, CANVAS_HEIGHT, GRID_SIZE, PATH_WAYPOINTS } from '../utils/constants.js';
import { DIFFICULTIES } from '../data/difficulties.js';
import { WAVES, ENDLESS_SCALE } from '../data/waves.js';
import { UPGRADE_NODES } from '../data/upgrades.js';
import { HUD, TOWER_DEFS } from '../ui/HUD.js';

import { BasicEnemy }   from '../enemies/BasicEnemy.js';
import { FastEnemy }    from '../enemies/FastEnemy.js';
import { TankEnemy }    from '../enemies/TankEnemy.js';

import { RootTower }     from '../towers/RootTower.js';
import { StemTower }     from '../towers/StemTower.js';
import { LeafTower }     from '../towers/LeafTower.js';
import { BudTower }      from '../towers/BudTower.js';
import { TrichomeTower } from '../towers/TrichomeTower.js';

// Map enemy type string → class
const ENEMY_CLASSES = {
  basic: BasicEnemy,
  fast:  FastEnemy,
  tank:  TankEnemy,
};

// Map tower key → class
const TOWER_CLASSES = {
  root:     RootTower,
  stem:     StemTower,
  leaf:     LeafTower,
  bud:      BudTower,
  trichome: TrichomeTower,
};

export class GameScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameScene' });
  }

  init(data) {
    this.difficultyKey = data.difficulty ?? 'mids';
    this.diffConfig    = DIFFICULTIES[this.difficultyKey];

    this.terps    = this.diffConfig.startingTerps;
    this.hits     = this.diffConfig.startingHits;
    this.waveIndex = 0;
    this.score    = 0;
    this.gameOver  = false;
    this.gameWon   = false;

    // Tower placement state
    this.selectedTowerKey = null;
    this.towers           = [];
    this.enemies          = [];
    this.projectiles      = [];

    // Grid cells occupied by towers (key: `${gx},${gy}`)
    this.occupiedCells = new Set();

    // Upgrade state — accumulates purchased node effects
    this.upgradeState = {
      purchased:            new Set(),
      globalDamageMult:     1,
      globalRangeMult:      1,
      globalFireRateMult:   1,
      globalTerpRewardMult: 1,
      budDamageMult:        1,
      trichomeDamageMult:   1,
      leafAoeRadiusMult:    1,
      rootSlowDurationMult: 1,
      passiveTerpIncome:    0,
      passiveTerpInterval:  5000,
      towerSlots:           0,
    };

    // Wave spawning state
    this._spawnQueue   = [];   // { EnemyClass, delay } entries
    this._spawnTimer   = 0;
    this._waveCooldown = 0;
    this._waveActive   = false;
    this._wavesPrepared = false;
    this._passiveTimer  = 0;

    // Apply the free starting taproot node automatically
    const startNode = UPGRADE_NODES.find(n => n.cost === 0);
    if (startNode) this._applyUpgradeEffect(startNode);
  }

  create() {
    this._buildPathCells();
    this._drawBackground();
    this._drawPath();
    this._setupInput();
    this._setupEvents();
    this.hud = new HUD(this);

    // Wave cooldown before first wave
    this._waveCooldown = 3000;

    // Ghost cursor for tower placement
    this._ghost = this.add.circle(0, 0, 22, 0xffffff, 0.25).setDepth(8).setVisible(false);
    this._ghostLabel = this.add.text(0, 0, '', {
      fontSize: '10px', fontFamily: 'monospace', color: '#aaaaaa',
    }).setDepth(9).setOrigin(0.5).setVisible(false);
  }

  // ──────────────────────────────────────────────────────────────────────────
  // BACKGROUND & PATH
  // ──────────────────────────────────────────────────────────────────────────

  _buildPathCells() {
    // Mark grid cells that are ON the path as unbuildable
    this._pathCells = new Set();
    for (let i = 0; i < PATH_WAYPOINTS.length - 1; i++) {
      const a = PATH_WAYPOINTS[i];
      const b = PATH_WAYPOINTS[i + 1];
      this._markSegmentCells(a, b);
    }
  }

  _markSegmentCells(a, b) {
    const steps = Math.ceil(Phaser.Math.Distance.Between(a.x, a.y, b.x, b.y) / 8);
    for (let s = 0; s <= steps; s++) {
      const t  = s / steps;
      const px = a.x + (b.x - a.x) * t;
      const py = a.y + (b.y - a.y) * t;
      const gx = Math.floor(px / GRID_SIZE);
      const gy = Math.floor(py / GRID_SIZE);
      // Mark a small footprint around the path
      for (let dx = -1; dx <= 1; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
          this._pathCells.add(`${gx + dx},${gy + dy}`);
        }
      }
    }
  }

  _drawBackground() {
    // Grass
    this.add.rectangle(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2, CANVAS_WIDTH, CANVAS_HEIGHT, COLORS.GRASS);

    // Subtle grid
    const g = this.add.graphics().setAlpha(0.12);
    g.lineStyle(1, 0x000000);
    for (let x = 0; x < CANVAS_WIDTH; x += GRID_SIZE)  g.lineBetween(x, 0, x, CANVAS_HEIGHT);
    for (let y = 0; y < CANVAS_HEIGHT; y += GRID_SIZE) g.lineBetween(0, y, CANVAS_WIDTH, y);
  }

  _drawPath() {
    const g = this.add.graphics();

    // Path fill — draw thick lines between waypoints
    g.lineStyle(GRID_SIZE * 1.2, COLORS.PATH, 1.0);
    g.beginPath();
    g.moveTo(PATH_WAYPOINTS[0].x, PATH_WAYPOINTS[0].y);
    for (let i = 1; i < PATH_WAYPOINTS.length; i++) {
      g.lineTo(PATH_WAYPOINTS[i].x, PATH_WAYPOINTS[i].y);
    }
    g.strokePath();

    // Path edge outline
    g.lineStyle(GRID_SIZE * 1.2 + 4, 0x8d6e63, 0.4);
    g.beginPath();
    g.moveTo(PATH_WAYPOINTS[0].x, PATH_WAYPOINTS[0].y);
    for (let i = 1; i < PATH_WAYPOINTS.length; i++) {
      g.lineTo(PATH_WAYPOINTS[i].x, PATH_WAYPOINTS[i].y);
    }
    g.strokePath();

    // Waypoint dots
    const dg = this.add.graphics();
    PATH_WAYPOINTS.forEach((pt, i) => {
      if (i === 0 || i === PATH_WAYPOINTS.length - 1) return;
      dg.fillStyle(0xbcaaa4, 0.5);
      dg.fillCircle(pt.x, pt.y, 8);
    });

    // Entry / exit arrows
    this.add.text(10, PATH_WAYPOINTS[0].y - 10, '▶ ENTRY', {
      fontSize: '11px', fontFamily: 'monospace', color: '#ef5350',
    }).setDepth(5);
    this.add.text(CANVAS_WIDTH - 75, PATH_WAYPOINTS[PATH_WAYPOINTS.length - 1].y - 10, 'EXIT ▶', {
      fontSize: '11px', fontFamily: 'monospace', color: '#ef5350',
    }).setDepth(5);
  }

  // ──────────────────────────────────────────────────────────────────────────
  // INPUT & EVENTS
  // ──────────────────────────────────────────────────────────────────────────

  _setupInput() {
    this.input.on('pointermove', pointer => {
      if (this._ghost.visible) {
        const snap = this._snapToGrid(pointer.x, pointer.y);
        this._ghost.setPosition(snap.px, snap.py);
        this._ghostLabel.setPosition(snap.px, snap.py + 34);
        const canPlace = this._canPlace(snap.gx, snap.gy);
        this._ghost.setFillStyle(canPlace ? 0x4caf50 : 0xff0000, 0.3);
      }
    });

    this.input.on('pointerdown', pointer => {
      if (this.gameOver || this.gameWon) return;
      if (!this.selectedTowerKey) return;
      if (pointer.y > CANVAS_HEIGHT - 70) return;  // clicked HUD

      const snap = this._snapToGrid(pointer.x, pointer.y);
      this._tryPlaceTower(snap.gx, snap.gy);
    });

    this.input.keyboard.on('keydown-ESC', () => {
      this._deselectTower();
    });
  }

  _setupEvents() {
    this.events.on('towerSelected', key => {
      this.selectedTowerKey = key;
      const def = TOWER_DEFS.find(d => d.key === key);
      if (def) {
        this._ghost.setFillStyle(def.color, 0.3);
        this._ghostLabel.setText(key);
      }
      this._ghost.setVisible(true);
      this._ghostLabel.setVisible(true);
    });

    this.events.on('towerFired', data => {
      this._spawnProjectile(data);
    });

    this.events.on('openUpgradeTree', () => {
      this.scene.launch('UpgradeScene', {
        upgradeState: this.upgradeState,
        terps:        this.terps,
      });
      this.scene.pause('GameScene');
    });

    // UpgradeScene sends back the node id and cost; we look up and apply the effect ourselves
    this.events.on('upgradePurchased', ({ nodeId, cost }) => {
      this.terps -= cost;
      this.upgradeState.purchased.add(nodeId);
      const node = UPGRADE_NODES.find(n => n.id === nodeId);
      if (node) this._applyUpgradeEffect(node);
    });

    this.events.on('resumeGame', () => {
      this.scene.resume('GameScene');
    });
  }

  // ──────────────────────────────────────────────────────────────────────────
  // GRID HELPERS
  // ──────────────────────────────────────────────────────────────────────────

  _snapToGrid(px, py) {
    const gx = Math.floor(px / GRID_SIZE);
    const gy = Math.floor(py / GRID_SIZE);
    return {
      gx,
      gy,
      px: gx * GRID_SIZE + GRID_SIZE / 2,
      py: gy * GRID_SIZE + GRID_SIZE / 2,
    };
  }

  _canPlace(gx, gy) {
    if (this.occupiedCells.has(`${gx},${gy}`)) return false;
    if (this._pathCells.has(`${gx},${gy}`)) return false;
    const py = gy * GRID_SIZE + GRID_SIZE / 2;
    if (py > CANVAS_HEIGHT - 70) return false;  // in HUD area
    return true;
  }

  _tryPlaceTower(gx, gy) {
    const def = TOWER_DEFS.find(d => d.key === this.selectedTowerKey);
    if (!def) return;

    if (!this._canPlace(gx, gy)) {
      this._flashMessage('Cannot place here!', 0xff4444);
      return;
    }
    if (this.terps < def.cost) {
      this._flashMessage('Not enough terps!', 0xff8800);
      return;
    }

    const TowerClass = TOWER_CLASSES[this.selectedTowerKey];
    if (!TowerClass) return;

    const tower = new TowerClass(this, gx, gy);
    this.towers.push(tower);
    this.occupiedCells.add(`${gx},${gy}`);
    this.terps -= def.cost;

    this._deselectTower();
  }

  _deselectTower() {
    this.selectedTowerKey = null;
    this._ghost.setVisible(false);
    this._ghostLabel.setVisible(false);
    this.hud.deselectTower();
  }

  // ──────────────────────────────────────────────────────────────────────────
  // WAVE SPAWNING
  // ──────────────────────────────────────────────────────────────────────────

  _startNextWave() {
    if (this.waveIndex >= WAVES.length) {
      this._victory();
      return;
    }

    const waveData = WAVES[this.waveIndex];
    this.waveIndex++;
    this._waveActive = true;

    const diff    = this.diffConfig;
    const queue   = [];

    waveData.forEach(group => {
      const count    = Math.max(1, Math.round(group.count * diff.enemyCountMult));
      const interval = group.interval;
      for (let i = 0; i < count; i++) {
        queue.push({ type: group.type, delay: i === 0 ? 0 : interval });
      }
    });

    this._spawnQueue = queue;
    this._spawnTimer = 0;
  }

  _processSpawnQueue(delta) {
    if (!this._waveActive || this._spawnQueue.length === 0) return;

    this._spawnTimer -= delta;
    if (this._spawnTimer > 0) return;

    const entry = this._spawnQueue.shift();
    this._spawnTimer = entry.delay;

    const EnemyClass = ENEMY_CLASSES[entry.type] ?? BasicEnemy;
    const enemy = new EnemyClass(this, this.diffConfig);
    this.enemies.push(enemy);

    if (this._spawnQueue.length === 0) {
      this._waveActive = false;
      this._waveCooldown = this.diffConfig.waveDelay;
    }
  }

  // ──────────────────────────────────────────────────────────────────────────
  // PROJECTILES
  // ──────────────────────────────────────────────────────────────────────────

  _spawnProjectile({ tower, target, color, speed, damage, splash, splashRadius, poison, poisonDps, poisonDuration }) {
    const proj = this.add.circle(tower.x, tower.y, 5, color).setDepth(6);
    proj.target       = target;
    proj.speed        = speed;
    proj.damage       = tower.effectiveDamage ? tower.effectiveDamage(this.upgradeState) : damage;
    proj.splash       = splash ?? false;
    proj.splashRadius = (splashRadius ?? 55) * (this.upgradeState.leafAoeRadiusMult ?? 1);
    proj.poison       = poison ?? false;
    proj.poisonDps    = poisonDps ?? 0;
    proj.poisonDuration = poisonDuration ?? 0;
    this.projectiles.push(proj);
  }

  _updateProjectiles(delta) {
    const dt = delta / 1000;
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const proj = this.projectiles[i];

      if (!proj.target || !proj.target.active) {
        proj.destroy();
        this.projectiles.splice(i, 1);
        continue;
      }

      const dx   = proj.target.x - proj.x;
      const dy   = proj.target.y - proj.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const step = proj.speed * dt;

      if (dist <= step + 2) {
        // Hit!
        this._onProjectileHit(proj);
        proj.destroy();
        this.projectiles.splice(i, 1);
      } else {
        proj.x += (dx / dist) * step;
        proj.y += (dy / dist) * step;
      }
    }
  }

  _onProjectileHit(proj) {
    const target = proj.target;
    if (!target || !target.active) return;

    if (proj.splash) {
      // Splash: damage all enemies in radius
      this.enemies.forEach(e => {
        if (!e.active) return;
        const dx = e.x - proj.x;
        const dy = e.y - proj.y;
        if (Math.sqrt(dx * dx + dy * dy) <= proj.splashRadius) {
          e.takeDamage(proj.damage);
        }
      });
      // Splash visual
      const ring = this.add.circle(proj.x, proj.y, 8, proj.fillColor, 0.5).setDepth(7);
      this.tweens.add({
        targets: ring,
        scaleX: proj.splashRadius / 8,
        scaleY: proj.splashRadius / 8,
        alpha:  0,
        duration: 350,
        onComplete: () => ring.destroy(),
      });
    } else {
      target.takeDamage(proj.damage);
      if (proj.poison && target.active) {
        target.applyPoison(proj.poisonDps, proj.poisonDuration);
      }
    }
  }

  // ──────────────────────────────────────────────────────────────────────────
  // ECONOMY
  // ──────────────────────────────────────────────────────────────────────────

  awardTerps(base) {
    const reward = Math.round(base * (this.upgradeState.globalTerpRewardMult ?? 1));
    this.terps += reward;
    this.score  += reward;
  }

  loseHit() {
    this.hits = Math.max(0, this.hits - 1);
    this._cameraShake();
    if (this.hits <= 0) {
      this._gameOver();
    }
  }

  // ──────────────────────────────────────────────────────────────────────────
  // PASSIVE INCOME
  // ──────────────────────────────────────────────────────────────────────────

  _updatePassiveIncome(delta) {
    if ((this.upgradeState.passiveTerpIncome ?? 0) <= 0) return;
    this._passiveTimer += delta;
    if (this._passiveTimer >= this.upgradeState.passiveTerpInterval) {
      this._passiveTimer -= this.upgradeState.passiveTerpInterval;
      this.terps += this.upgradeState.passiveTerpIncome;
    }
  }

  // ──────────────────────────────────────────────────────────────────────────
  // GAME OVER / VICTORY
  // ──────────────────────────────────────────────────────────────────────────

  _gameOver() {
    if (this.gameOver) return;
    this.gameOver = true;
    this._showEndScreen(false);
  }

  _victory() {
    if (this.gameWon) return;
    // Wait for last enemies to clear
    this.time.delayedCall(2000, () => {
      if (this.enemies.filter(e => e.active).length === 0) {
        this.gameWon = true;
        this._showEndScreen(true);
      } else {
        // Still enemies on field — wait more
        this.time.delayedCall(3000, () => {
          this.gameWon = true;
          this._showEndScreen(true);
        });
      }
    });
  }

  _showEndScreen(won) {
    const overlay = this.add.rectangle(
      CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2,
      CANVAS_WIDTH, CANVAS_HEIGHT,
      0x000000, 0.7
    ).setDepth(50);

    const title = won ? 'GARDEN SECURED' : 'GARDEN LOST';
    const color = won ? '#4caf50'        : '#ef5350';

    this.add.text(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 80, title, {
      fontSize: '52px', fontFamily: 'monospace', color,
      stroke: '#000000', strokeThickness: 6,
    }).setOrigin(0.5).setDepth(51);

    this.add.text(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 10,
      `Score: ${this.score} terps earned`, {
        fontSize: '22px', fontFamily: 'monospace', color: '#f9a825',
      }).setOrigin(0.5).setDepth(51);

    this.add.text(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 30,
      `Waves survived: ${this.waveIndex} / ${WAVES.length}`, {
        fontSize: '18px', fontFamily: 'monospace', color: '#aaaaaa',
      }).setOrigin(0.5).setDepth(51);

    // Menu button
    const btn = this.add.rectangle(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 90, 220, 50, COLORS.ACCENT_GREEN)
      .setInteractive({ useHandCursor: true })
      .setDepth(51);
    this.add.text(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 90, 'MAIN MENU', {
      fontSize: '20px', fontFamily: 'monospace', color: '#000000', fontStyle: 'bold',
    }).setOrigin(0.5).setDepth(52);

    btn.on('pointerdown', () => {
      this.scene.stop('UpgradeScene');
      this.scene.start('MenuScene');
    });
  }

  _flashMessage(text, color) {
    const msg = this.add.text(CANVAS_WIDTH / 2, 80, text, {
      fontSize: '20px', fontFamily: 'monospace',
      color: Phaser.Display.Color.IntegerToColor(color).rgba,
      stroke: '#000000', strokeThickness: 3,
    }).setOrigin(0.5).setDepth(20);

    this.tweens.add({
      targets: msg,
      y: 50,
      alpha: 0,
      duration: 1200,
      onComplete: () => msg.destroy(),
    });
  }

  _cameraShake() {
    this.cameras.main.shake(200, 0.006);
  }

  // ──────────────────────────────────────────────────────────────────────────
  // UPGRADE EFFECT APPLICATION
  // ──────────────────────────────────────────────────────────────────────────

  _applyUpgradeEffect(node) {
    const e = node.effect;
    if (!e) return;
    if (e.globalDamageMult)     this.upgradeState.globalDamageMult     *= e.globalDamageMult;
    if (e.globalRangeMult)      this.upgradeState.globalRangeMult      *= e.globalRangeMult;
    if (e.globalFireRateMult)   this.upgradeState.globalFireRateMult   *= e.globalFireRateMult;
    if (e.globalTerpRewardMult) this.upgradeState.globalTerpRewardMult *= e.globalTerpRewardMult;
    if (e.budDamageMult)        this.upgradeState.budDamageMult        *= e.budDamageMult;
    if (e.trichomeDamageMult)   this.upgradeState.trichomeDamageMult   *= e.trichomeDamageMult;
    if (e.leafAoeRadiusMult)    this.upgradeState.leafAoeRadiusMult    *= e.leafAoeRadiusMult;
    if (e.rootSlowDurationMult) this.upgradeState.rootSlowDurationMult *= e.rootSlowDurationMult;
    if (e.passiveTerpIncome)    this.upgradeState.passiveTerpIncome    += e.passiveTerpIncome;
    if (e.towerSlots)           this.upgradeState.towerSlots           += e.towerSlots;
  }

  // ──────────────────────────────────────────────────────────────────────────
  // UPDATE LOOP
  // ──────────────────────────────────────────────────────────────────────────

  update(time, delta) {
    if (this.gameOver || this.gameWon) return;

    // Wave management
    if (!this._waveActive) {
      this._waveCooldown -= delta;
      if (this._waveCooldown <= 0) {
        if (this.waveIndex < WAVES.length) {
          this._startNextWave();
        }
      }
    } else {
      this._processSpawnQueue(delta);
    }

    // Update enemies
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      if (!e.active) {
        this.enemies.splice(i, 1);
        continue;
      }
      e.update(time, delta);
    }

    // Update towers
    this.towers.forEach(t => {
      if (t.active) t.update(time, this.enemies, this.upgradeState);
    });

    // Update projectiles
    this._updateProjectiles(delta);

    // Passive income
    this._updatePassiveIncome(delta);

    // HUD update
    this.hud.update({
      terps:      this.terps,
      hits:       this.hits,
      wave:       this.waveIndex,
      totalWaves: WAVES.length,
    });
  }
}
