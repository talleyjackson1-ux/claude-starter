// Za Defense — Upgrade Tree Node Definitions
// Nodes are named after root anatomy:
//   Taproot      — unlock a new tower slot
//   Lateral Root — split upgrade (branch into two paths)
//   Root Hair    — fine-tune boost (small stat increase)
//   Rhizome      — passive bonus affecting the whole garden

export const UPGRADE_NODES = [
  // ── Tier 0: starting node ──────────────────────────────────────────────
  {
    id:       'taproot_start',
    type:     'taproot',
    label:    'Taproot',
    desc:     'The primary root. Unlocks your first extra tower slot.',
    cost:     0,
    tier:     0,
    x:        400, y: 80,    // positions in UpgradeScene canvas space
    children: ['lateral_dmg', 'lateral_range'],
    effect:   { towerSlots: 1 },
    unlocked: true,
  },

  // ── Tier 1: first split ────────────────────────────────────────────────
  {
    id:       'lateral_dmg',
    type:     'lateral',
    label:    'Lateral Root — Potency',
    desc:     'Grows sideways toward damage. All towers deal +20% damage.',
    cost:     80,
    tier:     1,
    x:        200, y: 200,
    children: ['roothair_dmg1', 'roothair_speed1'],
    effect:   { globalDamageMult: 1.2 },
    unlocked: false,
  },
  {
    id:       'lateral_range',
    type:     'lateral',
    label:    'Lateral Root — Reach',
    desc:     'Grows sideways toward range. All towers gain +15% range.',
    cost:     80,
    tier:     1,
    x:        600, y: 200,
    children: ['roothair_range1', 'rhizome_slow'],
    effect:   { globalRangeMult: 1.15 },
    unlocked: false,
  },

  // ── Tier 2: root hairs & rhizomes ─────────────────────────────────────
  {
    id:       'roothair_dmg1',
    type:     'roothair',
    label:    'Root Hair — Sharp Crystals',
    desc:     'Fine-tune. Bud and Trichome towers deal +15% bonus damage.',
    cost:     60,
    tier:     2,
    x:        100, y: 340,
    children: ['taproot_slot2'],
    effect:   { budDamageMult: 1.15, trichomeDamageMult: 1.15 },
    unlocked: false,
  },
  {
    id:       'roothair_speed1',
    type:     'roothair',
    label:    'Root Hair — Rapid Growth',
    desc:     'Fine-tune. All towers fire 20% faster.',
    cost:     60,
    tier:     2,
    x:        300, y: 340,
    children: ['taproot_slot2'],
    effect:   { globalFireRateMult: 1.2 },
    unlocked: false,
  },
  {
    id:       'roothair_range1',
    type:     'roothair',
    label:    'Root Hair — Wide Spread',
    desc:     'Fine-tune. Leaf tower AoE radius +25%.',
    cost:     60,
    tier:     2,
    x:        500, y: 340,
    children: ['rhizome_regen'],
    effect:   { leafAoeRadiusMult: 1.25 },
    unlocked: false,
  },
  {
    id:       'rhizome_slow',
    type:     'rhizome',
    label:    'Rhizome — Sticky Resin',
    desc:     'Passive. Root tower slow effect lasts 50% longer globally.',
    cost:     100,
    tier:     2,
    x:        700, y: 340,
    children: ['taproot_slot3'],
    effect:   { rootSlowDurationMult: 1.5 },
    unlocked: false,
  },

  // ── Tier 3: second taproot slot & a rhizome ───────────────────────────
  {
    id:       'taproot_slot2',
    type:     'taproot',
    label:    'Taproot — Second Channel',
    desc:     'Unlocks a second extra tower placement slot.',
    cost:     150,
    tier:     3,
    x:        200, y: 480,
    children: ['lateral_economy'],
    effect:   { towerSlots: 1 },
    unlocked: false,
  },
  {
    id:       'rhizome_regen',
    type:     'rhizome',
    label:    'Rhizome — Terpene Reclaim',
    desc:     'Passive. Earn +2 terps every 5 seconds.',
    cost:     120,
    tier:     3,
    x:        500, y: 480,
    children: ['lateral_economy'],
    effect:   { passiveTerpIncome: 2, passiveTerpInterval: 5000 },
    unlocked: false,
  },
  {
    id:       'taproot_slot3',
    type:     'taproot',
    label:    'Taproot — Third Channel',
    desc:     'Unlocks a third extra tower placement slot.',
    cost:     200,
    tier:     3,
    x:        700, y: 480,
    children: [],
    effect:   { towerSlots: 1 },
    unlocked: false,
  },

  // ── Tier 4: economy lateral ───────────────────────────────────────────
  {
    id:       'lateral_economy',
    type:     'lateral',
    label:    'Lateral Root — Rich Soil',
    desc:     'All terp rewards increased by 25%.',
    cost:     200,
    tier:     4,
    x:        350, y: 600,
    children: [],
    effect:   { globalTerpRewardMult: 1.25 },
    unlocked: false,
  },
];
