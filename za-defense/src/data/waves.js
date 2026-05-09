// Za Defense — Wave Definitions
// Each wave is an array of spawn entries.
// Entries: { type: 'basic'|'fast'|'tank', count, interval (ms between spawns) }
// The waveDelay from difficulty config controls time between waves.

export const WAVES = [
  // Wave 1 — tutorial wave
  [
    { type: 'basic', count: 6,  interval: 1200 },
  ],
  // Wave 2
  [
    { type: 'basic', count: 8,  interval: 1000 },
    { type: 'fast',  count: 3,  interval: 800  },
  ],
  // Wave 3
  [
    { type: 'fast',  count: 6,  interval: 700  },
    { type: 'basic', count: 6,  interval: 900  },
  ],
  // Wave 4
  [
    { type: 'basic', count: 5,  interval: 900  },
    { type: 'tank',  count: 2,  interval: 2000 },
    { type: 'fast',  count: 5,  interval: 600  },
  ],
  // Wave 5 — first spike
  [
    { type: 'tank',  count: 4,  interval: 2000 },
    { type: 'fast',  count: 8,  interval: 500  },
  ],
  // Wave 6
  [
    { type: 'basic', count: 10, interval: 800  },
    { type: 'tank',  count: 3,  interval: 1800 },
  ],
  // Wave 7
  [
    { type: 'fast',  count: 12, interval: 450  },
    { type: 'basic', count: 6,  interval: 700  },
  ],
  // Wave 8
  [
    { type: 'tank',  count: 5,  interval: 1500 },
    { type: 'fast',  count: 10, interval: 400  },
  ],
  // Wave 9
  [
    { type: 'basic', count: 15, interval: 600  },
    { type: 'fast',  count: 8,  interval: 400  },
    { type: 'tank',  count: 4,  interval: 1200 },
  ],
  // Wave 10 — boss-ish final wave
  [
    { type: 'tank',  count: 8,  interval: 1200 },
    { type: 'fast',  count: 15, interval: 300  },
    { type: 'basic', count: 10, interval: 500  },
    { type: 'tank',  count: 5,  interval: 1000 },
  ],
];

// After WAVES.length waves are done, the game is won.
// For endless beyond wave 10, we scale the last wave.
export const ENDLESS_SCALE = {
  healthMult:    1.3,
  countMult:     1.2,
  intervalScale: 0.95,  // intervals shrink (enemies come faster)
};
