import { CANVAS_WIDTH, CANVAS_HEIGHT, COLORS } from '../utils/constants.js';
import { DIFFICULTIES, DIFFICULTY_ORDER } from '../data/difficulties.js';

const CW = CANVAS_WIDTH;
const CH = CANVAS_HEIGHT;

export class MenuScene extends Phaser.Scene {
  constructor() {
    super({ key: 'MenuScene' });
    this._selected = 'mids';
  }

  create() {
    this._drawBg();
    this._drawTitle();
    this._drawDifficultyCards();
    this._drawStartButton();
    this._drawCredits();
  }

  _drawBg() {
    this.add.rectangle(CW / 2, CH / 2, CW, CH, COLORS.BG_DARK);
    // Subtle grid lines
    const g = this.add.graphics();
    g.lineStyle(1, 0x223344, 0.3);
    for (let x = 0; x < CW; x += 64) g.lineBetween(x, 0, x, CH);
    for (let y = 0; y < CH; y += 64) g.lineBetween(0, y, CW, y);
  }

  _drawTitle() {
    this.add.text(CW / 2, 70, 'ZA DEFENSE', {
      fontSize: '64px',
      fontFamily: 'monospace',
      color: '#4caf50',
      stroke: '#000000',
      strokeThickness: 6,
    }).setOrigin(0.5);

    this.add.text(CW / 2, 130, 'Protect the stash. Upgrade the roots.', {
      fontSize: '20px',
      fontFamily: 'monospace',
      color: '#aaaaaa',
    }).setOrigin(0.5);
  }

  _drawDifficultyCards() {
    const cardW  = 180;
    const cardH  = 220;
    const gap    = 20;
    const total  = DIFFICULTY_ORDER.length;
    const startX = (CW - (total * cardW + (total - 1) * gap)) / 2;
    const cardY  = 300;

    this._cards = {};

    DIFFICULTY_ORDER.forEach((key, i) => {
      const diff = DIFFICULTIES[key];
      const cx   = startX + i * (cardW + gap) + cardW / 2;
      const cy   = cardY + cardH / 2;

      const container = this.add.container(cx, cy);

      // Card background
      const bg = this.add.rectangle(0, 0, cardW, cardH, COLORS.BG_MID)
        .setStrokeStyle(2, diff.locked ? COLORS.TEXT_LOCKED : diff.color);
      container.add(bg);

      // Color band at top
      const band = this.add.rectangle(0, -cardH / 2 + 18, cardW, 36,
        diff.locked ? COLORS.TEXT_LOCKED : diff.color);
      container.add(band);

      // Label
      const labelColor = diff.locked ? '#555555' : '#ffffff';
      container.add(this.add.text(0, -cardH / 2 + 18, diff.label, {
        fontSize: '18px', fontFamily: 'monospace', color: labelColor,
      }).setOrigin(0.5));

      // Subtitle
      container.add(this.add.text(0, -cardH / 2 + 55, diff.subtitle, {
        fontSize: '11px', fontFamily: 'monospace',
        color: diff.locked ? '#444444' : '#aaaaaa',
        wordWrap: { width: cardW - 16 }, align: 'center',
      }).setOrigin(0.5));

      // Stats
      if (!diff.locked) {
        const stats = [
          `Terps: ${diff.startingTerps}`,
          `Hits:  ${diff.startingHits}`,
          `Waves: 10`,
        ];
        stats.forEach((s, si) => {
          container.add(this.add.text(0, -10 + si * 22, s, {
            fontSize: '13px', fontFamily: 'monospace', color: '#cccccc',
          }).setOrigin(0.5));
        });
      } else {
        container.add(this.add.text(0, 10, '???', {
          fontSize: '32px', fontFamily: 'monospace', color: '#00e5ff', alpha: 0.5,
        }).setOrigin(0.5));
        container.add(this.add.text(0, 60, 'Complete Top Shelf\nto unlock', {
          fontSize: '11px', fontFamily: 'monospace', color: '#444444', align: 'center',
        }).setOrigin(0.5));
      }

      this._cards[key] = { container, bg, band };

      if (!diff.locked) {
        bg.setInteractive({ useHandCursor: true });
        bg.on('pointerover',  () => this._highlight(key));
        bg.on('pointerout',   () => this._highlight(this._selected));
        bg.on('pointerdown',  () => { this._selected = key; this._highlight(key); });
      }
    });

    this._highlight(this._selected);
  }

  _highlight(key) {
    DIFFICULTY_ORDER.forEach(k => {
      const { bg } = this._cards[k];
      const diff = DIFFICULTIES[k];
      if (diff.locked) return;
      const active = k === key;
      bg.setStrokeStyle(active ? 4 : 2, active ? diff.color : COLORS.BG_MID);
      bg.setFillStyle(active ? COLORS.PANEL : COLORS.BG_MID);
    });
  }

  _drawStartButton() {
    const btn = this.add.rectangle(CW / 2, 570, 260, 56, COLORS.ACCENT_GREEN)
      .setInteractive({ useHandCursor: true });

    const label = this.add.text(CW / 2, 570, 'START SESSION', {
      fontSize: '22px', fontFamily: 'monospace', color: '#000000',
    }).setOrigin(0.5);

    btn.on('pointerover',  () => btn.setFillStyle(0x81c784));
    btn.on('pointerout',   () => btn.setFillStyle(COLORS.ACCENT_GREEN));
    btn.on('pointerdown',  () => {
      this.scene.start('GameScene', { difficulty: this._selected });
    });

    this._startBtn   = btn;
    this._startLabel = label;
  }

  _drawCredits() {
    this.add.text(CW / 2, CH - 24, 'A collab by Jackson & Triston', {
      fontSize: '13px', fontFamily: 'monospace', color: '#444444',
    }).setOrigin(0.5);
  }
}
