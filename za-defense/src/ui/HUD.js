// Za Defense — HUD
// Displays: terps (currency), hits (lives), wave counter, and tower selection bar.

import { COLORS, CANVAS_WIDTH, CANVAS_HEIGHT } from '../utils/constants.js';

const HUD_Y      = CANVAS_HEIGHT - 70;
const HUD_HEIGHT = 70;

export const TOWER_DEFS = [
  { key: 'root',     label: 'Root',     cost: 50,  color: COLORS.ROOT     },
  { key: 'stem',     label: 'Stem',     cost: 75,  color: COLORS.STEM     },
  { key: 'leaf',     label: 'Leaf',     cost: 100, color: COLORS.LEAF     },
  { key: 'bud',      label: 'Bud',      cost: 150, color: COLORS.BUD      },
  { key: 'trichome', label: 'Trichome', cost: 200, color: COLORS.TRICHOME },
];

export class HUD {
  constructor(scene) {
    this.scene = scene;

    // Dark panel behind HUD
    this._panel = scene.add.rectangle(
      CANVAS_WIDTH / 2, HUD_Y + HUD_HEIGHT / 2,
      CANVAS_WIDTH, HUD_HEIGHT,
      COLORS.BG_MID, 0.95
    ).setDepth(10);

    // Divider line
    scene.add.rectangle(
      CANVAS_WIDTH / 2, HUD_Y,
      CANVAS_WIDTH, 2,
      COLORS.ACCENT_GREEN, 0.5
    ).setDepth(10);

    // -- Terps display --
    scene.add.text(16, HUD_Y + 10, 'TERPS', {
      fontSize: '11px', fontFamily: 'monospace', color: '#4caf50',
    }).setDepth(10);
    this._terpsText = scene.add.text(16, HUD_Y + 24, '0', {
      fontSize: '22px', fontFamily: 'monospace', color: '#f9a825',
      fontStyle: 'bold',
    }).setDepth(10);

    // -- Hits display --
    scene.add.text(110, HUD_Y + 10, 'HITS', {
      fontSize: '11px', fontFamily: 'monospace', color: '#ef5350',
    }).setDepth(10);
    this._hitsText = scene.add.text(110, HUD_Y + 24, '0', {
      fontSize: '22px', fontFamily: 'monospace', color: '#ef5350',
      fontStyle: 'bold',
    }).setDepth(10);

    // -- Wave display --
    scene.add.text(200, HUD_Y + 10, 'WAVE', {
      fontSize: '11px', fontFamily: 'monospace', color: '#aaaaaa',
    }).setDepth(10);
    this._waveText = scene.add.text(200, HUD_Y + 24, '0 / 0', {
      fontSize: '18px', fontFamily: 'monospace', color: '#ffffff',
    }).setDepth(10);

    // -- Tower selection buttons --
    this._towerBtns = [];
    this._selectedKey = null;
    this._drawTowerButtons();

    // -- Upgrade tree button --
    this._drawUpgradeButton();

    // -- Selected tower label --
    this._selectedLabel = scene.add.text(CANVAS_WIDTH - 160, HUD_Y + 36, '', {
      fontSize: '12px', fontFamily: 'monospace', color: '#aaaaaa',
      align: 'center', wordWrap: { width: 150 },
    }).setDepth(10).setOrigin(0.5);
  }

  _drawTowerButtons() {
    const startX = 320;
    const spacing = 90;

    TOWER_DEFS.forEach((def, i) => {
      const bx = startX + i * spacing;
      const by = HUD_Y + HUD_HEIGHT / 2;

      const bg = this.scene.add.rectangle(bx, by, 80, 60, COLORS.PANEL, 0.9)
        .setStrokeStyle(2, def.color, 0.6)
        .setInteractive({ useHandCursor: true })
        .setDepth(10);

      const icon = this.scene.add.circle(bx, by - 12, 12, def.color).setDepth(11);

      const nameText = this.scene.add.text(bx, by + 4, def.label, {
        fontSize: '10px', fontFamily: 'monospace', color: '#cccccc',
      }).setOrigin(0.5).setDepth(11);

      const costText = this.scene.add.text(bx, by + 17, `${def.cost}t`, {
        fontSize: '10px', fontFamily: 'monospace', color: '#f9a825',
      }).setOrigin(0.5).setDepth(11);

      bg.on('pointerover',  () => bg.setStrokeStyle(2, def.color, 1.0));
      bg.on('pointerout',   () => {
        if (this._selectedKey !== def.key) bg.setStrokeStyle(2, def.color, 0.6);
      });
      bg.on('pointerdown', () => {
        this.selectTower(def.key);
        this.scene.events.emit('towerSelected', def.key);
      });

      this._towerBtns.push({ key: def.key, bg, icon, nameText, costText, def });
    });
  }

  _drawUpgradeButton() {
    const bx = CANVAS_WIDTH - 90;
    const by = HUD_Y + HUD_HEIGHT / 2;

    const btn = this.scene.add.rectangle(bx, by, 140, 54, COLORS.ACCENT_PURPLE, 0.85)
      .setStrokeStyle(2, 0xce93d8)
      .setInteractive({ useHandCursor: true })
      .setDepth(10);

    this.scene.add.text(bx, by - 6, 'UPGRADE', {
      fontSize: '13px', fontFamily: 'monospace', color: '#ffffff', fontStyle: 'bold',
    }).setOrigin(0.5).setDepth(11);

    this.scene.add.text(bx, by + 10, 'ROOT TREE', {
      fontSize: '10px', fontFamily: 'monospace', color: '#ce93d8',
    }).setOrigin(0.5).setDepth(11);

    btn.on('pointerover',  () => btn.setFillStyle(0x9c27b0, 1.0));
    btn.on('pointerout',   () => btn.setFillStyle(COLORS.ACCENT_PURPLE, 0.85));
    btn.on('pointerdown',  () => {
      this.scene.events.emit('openUpgradeTree');
    });
  }

  selectTower(key) {
    this._selectedKey = key;
    this._towerBtns.forEach(btn => {
      const active = btn.key === key;
      btn.bg.setStrokeStyle(active ? 3 : 2, btn.def.color, active ? 1.0 : 0.6);
      btn.bg.setFillStyle(active ? COLORS.PANEL : COLORS.BG_MID);
    });
    const def = TOWER_DEFS.find(d => d.key === key);
    if (def) {
      this._selectedLabel.setText(`Placing: ${def.label}\nCost: ${def.cost} terps`);
    }
  }

  deselectTower() {
    this._selectedKey = null;
    this._towerBtns.forEach(btn => {
      btn.bg.setStrokeStyle(2, btn.def.color, 0.6);
      btn.bg.setFillStyle(COLORS.BG_MID);
    });
    this._selectedLabel.setText('');
  }

  update({ terps, hits, wave, totalWaves }) {
    this._terpsText.setText(String(terps));
    this._hitsText.setText(String(hits));
    this._waveText.setText(`${wave} / ${totalWaves}`);

    // Grey out towers player can't afford
    this._towerBtns.forEach(btn => {
      const canAfford = terps >= btn.def.cost;
      btn.nameText.setColor(canAfford ? '#cccccc' : '#555555');
      btn.costText.setColor(canAfford ? '#f9a825' : '#553311');
      btn.icon.setAlpha(canAfford ? 1.0 : 0.35);
    });
  }
}
