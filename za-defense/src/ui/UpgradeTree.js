// Za Defense — UpgradeTree
// Renders the root system upgrade tree as an interactive visual.
// Node types: taproot, lateral, roothair, rhizome
// Each node tracks purchased state and draws connecting lines to children.

import { UPGRADE_NODES } from '../data/upgrades.js';
import { COLORS }         from '../utils/constants.js';

const NODE_RADIUS = 28;

const NODE_COLOR = {
  taproot:  0x795548,
  lateral:  0x558b2f,
  roothair: 0x33691e,
  rhizome:  0x6a1b9a,
};

const NODE_COLOR_PURCHASED = {
  taproot:  0xa1887f,
  lateral:  0x8bc34a,
  roothair: 0x66bb6a,
  rhizome:  0x9c27b0,
};

export class UpgradeTree {
  constructor(scene, x, y, upgradeState, onPurchase) {
    this.scene        = scene;
    this.offsetX      = x;
    this.offsetY      = y;
    this.upgradeState = upgradeState;  // { nodePurchased: Set, effects: {} }
    this.onPurchase   = onPurchase;

    this._graphics    = scene.add.graphics().setDepth(20);
    this._nodes       = [];

    this._buildNodeMap();
    this._draw();
  }

  _buildNodeMap() {
    // Index by id
    this._nodeMap = {};
    UPGRADE_NODES.forEach(n => { this._nodeMap[n.id] = n; });
  }

  _draw() {
    this._graphics.clear();
    this._nodes.forEach(n => n.destroy());
    this._nodes = [];

    // Draw lines first (behind nodes)
    UPGRADE_NODES.forEach(node => {
      const px = this.offsetX + node.x;
      const py = this.offsetY + node.y;

      node.children.forEach(childId => {
        const child = this._nodeMap[childId];
        if (!child) return;
        const cx = this.offsetX + child.x;
        const cy = this.offsetY + child.y;

        const purchased = this.upgradeState.purchased.has(node.id);
        this._graphics.lineStyle(3, purchased ? 0x558b2f : 0x333333, purchased ? 0.9 : 0.5);
        this._graphics.lineBetween(px, py, cx, cy);
      });
    });

    // Draw nodes
    UPGRADE_NODES.forEach(node => {
      this._drawNode(node);
    });
  }

  _drawNode(node) {
    const px       = this.offsetX + node.x;
    const py       = this.offsetY + node.y;
    const purchased = this.upgradeState.purchased.has(node.id);
    const canBuy   = this._canPurchase(node);

    // Node circle
    const color = purchased
      ? NODE_COLOR_PURCHASED[node.type]
      : (canBuy ? NODE_COLOR[node.type] : 0x222222);

    const circle = this.scene.add.circle(px, py, NODE_RADIUS, color)
      .setStrokeStyle(2, purchased ? 0xffffff : (canBuy ? 0xaaaaaa : 0x444444))
      .setDepth(21);

    // Node type icon text
    const icons = { taproot: 'T', lateral: 'L', roothair: 'R', rhizome: 'Z' };
    const icon = this.scene.add.text(px, py - 6, icons[node.type] ?? '?', {
      fontSize: '14px', fontFamily: 'monospace',
      color: purchased ? '#ffffff' : (canBuy ? '#cccccc' : '#444444'),
      fontStyle: 'bold',
    }).setOrigin(0.5).setDepth(22);

    // Cost text beneath icon (or checkmark if purchased)
    const costStr = purchased ? '✓' : (node.cost === 0 ? 'FREE' : `${node.cost}t`);
    const costColor = purchased ? '#4caf50' : (canBuy ? '#f9a825' : '#444444');
    const costTxt = this.scene.add.text(px, py + 8, costStr, {
      fontSize: '10px', fontFamily: 'monospace', color: costColor,
    }).setOrigin(0.5).setDepth(22);

    // Node label below
    const labelTxt = this.scene.add.text(px, py + NODE_RADIUS + 8, node.label, {
      fontSize: '9px', fontFamily: 'monospace',
      color: purchased ? '#aaaaaa' : (canBuy ? '#888888' : '#333333'),
      align: 'center', wordWrap: { width: 100 },
    }).setOrigin(0.5).setDepth(22);

    // Interactivity
    if (!purchased && canBuy) {
      circle.setInteractive({ useHandCursor: true });
      circle.on('pointerover', () => {
        circle.setStrokeStyle(3, 0xffffff, 1.0);
        this._showTooltip(node, px, py);
      });
      circle.on('pointerout', () => {
        circle.setStrokeStyle(2, 0xaaaaaa);
        this._hideTooltip();
      });
      circle.on('pointerdown', () => {
        const success = this.onPurchase(node);
        if (success) this._draw();
      });
    } else if (!purchased) {
      // Locked — show tooltip on hover explaining why
      circle.setInteractive({ useHandCursor: false });
      circle.on('pointerover', () => this._showTooltip(node, px, py));
      circle.on('pointerout',  () => this._hideTooltip());
    }

    this._nodes.push(circle, icon, costTxt, labelTxt);
  }

  _canPurchase(node) {
    if (this.upgradeState.purchased.has(node.id)) return false;
    // Free root node is always buyable
    if (node.cost === 0) return !this.upgradeState.purchased.has(node.id);
    // A node is available if at least one parent has been purchased
    const hasParent = UPGRADE_NODES.some(n => n.children.includes(node.id) && this.upgradeState.purchased.has(n.id));
    return hasParent;
  }

  _showTooltip(node, px, py) {
    this._hideTooltip();
    const tx = Math.min(px + 40, this.scene.scale.width - 180);
    const ty = Math.max(py - 60, 10);

    const lines = [
      node.label,
      node.desc,
      node.cost > 0 ? `Cost: ${node.cost} terps` : 'Free',
    ];

    const bg = this.scene.add.rectangle(tx + 90, ty + 36, 190, 80, 0x000000, 0.85)
      .setStrokeStyle(1, 0x558b2f)
      .setDepth(30);

    const txt = this.scene.add.text(tx + 6, ty + 4, lines, {
      fontSize: '10px', fontFamily: 'monospace', color: '#cccccc',
      wordWrap: { width: 180 },
    }).setDepth(31);

    this._tooltip = [bg, txt];
  }

  _hideTooltip() {
    if (this._tooltip) {
      this._tooltip.forEach(o => o.destroy());
      this._tooltip = null;
    }
  }

  refresh() {
    this._draw();
  }

  destroy() {
    this._graphics.destroy();
    this._nodes.forEach(n => n.destroy());
    this._hideTooltip();
  }
}
