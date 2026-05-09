// Za Defense — Shared Constants

export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;

export const COLORS = {
  // UI
  BG_DARK:        0x1a1a2e,
  BG_MID:         0x16213e,
  PANEL:          0x0f3460,
  ACCENT_GREEN:   0x4caf50,
  ACCENT_GOLD:    0xf9a825,
  ACCENT_PURPLE:  0x7b1fa2,
  TEXT_WHITE:     0xffffff,
  TEXT_GREY:      0xaaaaaa,
  TEXT_LOCKED:    0x555555,

  // Towers
  ROOT:           0x795548,
  STEM:           0x33691e,
  LEAF:           0x558b2f,
  BUD:            0x6a1b9a,
  TRICHOME:       0xe1f5fe,

  // Enemies
  BASIC:          0xe53935,
  FAST:           0xfb8c00,
  TANK:           0x37474f,

  // Path
  PATH:           0xd7ccc8,
  GRASS:          0x2e7d32,

  // Projectiles
  PROJ_STEM:      0xaed581,
  PROJ_LEAF:      0x66bb6a,
  PROJ_BUD:       0xce93d8,
  PROJ_TRICHOME:  0x80deea,
  PROJ_ROOT:      0xa1887f,
};

// Path waypoints — enemies walk these points left to right
export const PATH_WAYPOINTS = [
  { x: 0,    y: 360 },
  { x: 200,  y: 360 },
  { x: 200,  y: 180 },
  { x: 480,  y: 180 },
  { x: 480,  y: 540 },
  { x: 760,  y: 540 },
  { x: 760,  y: 240 },
  { x: 1000, y: 240 },
  { x: 1000, y: 480 },
  { x: 1280, y: 480 },
];

// Grid for tower placement
export const GRID_SIZE   = 64;
export const GRID_COLS   = Math.floor(CANVAS_WIDTH  / GRID_SIZE);
export const GRID_ROWS   = Math.floor(CANVAS_HEIGHT / GRID_SIZE);

// HUD dimensions
export const HUD_HEIGHT  = 80;
export const GAME_AREA_H = CANVAS_HEIGHT - HUD_HEIGHT;

// Starting resources per difficulty (see difficulties.js for full config)
export const STARTING_TERPS = 150;
export const STARTING_HITS  = 20;
