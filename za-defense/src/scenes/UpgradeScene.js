// Za Defense — UpgradeScene
// Overlay scene (launched on top of GameScene) showing the root upgrade tree.
// Player spends terps here to unlock upgrades; changes propagate back to GameScene.

import { COLORS, CANVAS_WIDTH, CANVAS_HEIGHT } from '../utils/constants.js';
import { UPGRADE_NODES } from '../data/upgrades.js';
import { UpgradeTree }   from '../ui/UpgradeTree.js';

const PANEL_W = 860;
const PANEL_H = 620;
const PANEL_X = CANVAS_WIDTH  / 2;
const PANEL_Y = CANVAS_HEIGHT / 2;

export class UpgradeScene extends Phaser.Scene {
  constructor() {
    super({ key: 'UpgradeScene' });
  }

  init(data) {
    // Receive live references from GameScene
    this.upgradeState = data.upgradeState;
    this.terps        = data.terps;

    // We'll read terps live from GameScene via a getter; keep a local copy for display
    // but actual deduction is done via events
  }

  create() {
    this._drawDimOverlay();
    this._drawPanel();
    this._drawHeader();
    this._drawLegend();
    this._drawCloseButton();
    this._buildTree();
    this._updateTerpsDisplay();
  }

  _drawDimOverlay() {
    // Semi-transparent backdrop — clicking it closes the panel
    const overlay = this.add.rectangle(
      CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2,
      CANVAS_WIDTH, CANVAS_HEIGHT,
      0x000000, 0.55
    ).setInteractive();

    overlay.on('pointerdown', () => this._close());
  }

  _drawPanel() {
    this.add.rectangle(PANEL_X, PANEL_Y, PANEL_W, PANEL_H, COLORS.BG_DARK, 0.98)
      .setStrokeStyle(2, COLORS.ACCENT_GREEN, 0.8)
      .setDepth(15);
  }

  _drawHeader() {
    this.add.text(PANEL_X, PANEL_Y - PANEL_H / 2 + 28, 'ROOT UPGRADE TREE', {
      fontSize: '24px', fontFamily: 'monospace', color: '#4caf50',
      stroke: '#000000', strokeThickness: 4,
    }).setOrigin(0.5).setDepth(16);

    this.add.text(PANEL_X - 80, PANEL_Y - PANEL_H / 2 + 54, 'Grow your roots to empower the garden.', {
      fontSize: '13px', fontFamily: 'monospace', color: '#aaaaaa',
    }).setOrigin(0.5).setDepth(16);

    // Terps counter
    this._terpsText = this.add.text(PANEL_X + 310, PANEL_Y - PANEL_H / 2 + 42, '', {
      fontSize: '18px', fontFamily: 'monospace', color: '#f9a825', fontStyle: 'bold',
    }).setOrigin(1, 0.5).setDepth(16);
  }

  _drawLegend() {
    const legendY = PANEL_Y + PANEL_H / 2 - 28;
    const types = [
      { key: 'taproot',  label: 'T = Taproot: unlock slot',      color: '#795548' },
      { key: 'lateral',  label: 'L = Lateral: split upgrade',     color: '#558b2f' },
      { key: 'roothair', label: 'R = Root Hair: fine-tune boost', color: '#33691e' },
      { key: 'rhizome',  label: 'Z = Rhizome: passive bonus',     color: '#7b1fa2' },
    ];

    const spacing = 190;
    const startX  = PANEL_X - spacing * 1.5;

    types.forEach((t, i) => {
      this.add.text(startX + i * spacing, legendY, t.label, {
        fontSize: '10px', fontFamily: 'monospace', color: t.color,
      }).setOrigin(0.5).setDepth(16);
    });
  }

  _drawCloseButton() {
    const bx = PANEL_X + PANEL_W / 2 - 30;
    const by = PANEL_Y - PANEL_H / 2 + 28;

    const btn = this.add.rectangle(bx, by, 48, 32, 0xaa0000, 0.85)
      .setStrokeStyle(1, 0xff4444)
      .setInteractive({ useHandCursor: true })
      .setDepth(16);

    this.add.text(bx, by, '✕', {
      fontSize: '16px', fontFamily: 'monospace', color: '#ffffff',
    }).setOrigin(0.5).setDepth(17);

    btn.on('pointerover',  () => btn.setFillStyle(0xff0000, 0.9));
    btn.on('pointerout',   () => btn.setFillStyle(0xaa0000, 0.85));
    btn.on('pointerdown',  () => this._close());
  }

  _buildTree() {
    // Offset the tree within the panel
    const treeOffsetX = PANEL_X - PANEL_W / 2 + 40;
    const treeOffsetY = PANEL_Y - PANEL_H / 2 + 78;

    if (this._upgradeTree) this._upgradeTree.destroy();

    this._upgradeTree = new UpgradeTree(
      this,
      treeOffsetX,
      treeOffsetY,
      this.upgradeState,
      (node) => this._handlePurchase(node)
    );
  }

  _handlePurchase(node) {
    const gameScene = this.scene.get('GameScene');
    if (!gameScene) return false;

    if (gameScene.terps < node.cost) {
      this._flashMessage(`Need ${node.cost} terps!`);
      return false;
    }

    // GameScene looks up the node by id and applies the effect itself
    gameScene.events.emit('upgradePurchased', {
      nodeId: node.id,
      cost:   node.cost,
    });

    this._updateTerpsDisplay();
    return true;
  }

  _updateTerpsDisplay() {
    const gameScene = this.scene.get('GameScene');
    const terps = gameScene ? gameScene.terps : this.terps;
    if (this._terpsText) {
      this._terpsText.setText(`${terps} terps`);
    }
  }

  _flashMessage(text) {
    const msg = this.add.text(PANEL_X, PANEL_Y + PANEL_H / 2 - 60, text, {
      fontSize: '16px', fontFamily: 'monospace', color: '#ff4444',
      stroke: '#000000', strokeThickness: 2,
    }).setOrigin(0.5).setDepth(20);

    this.tweens.add({
      targets: msg,
      alpha:   0,
      y:       msg.y - 24,
      duration: 1000,
      onComplete: () => msg.destroy(),
    });
  }

  _close() {
    this._upgradeTree?.destroy();
    this.scene.resume('GameScene');
    this.scene.stop('UpgradeScene');
  }
}
