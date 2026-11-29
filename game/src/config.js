// Lantern Clash — shared tuning numbers and move data.
// One clear job: every constant the rest of the game reads, nothing else.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND_Y = 612;
export const STAGE_LEFT = 70;
export const STAGE_RIGHT = 1210;
export const GRAVITY = 0.72;
export const WALK_SPEED = 4.6;
export const JUMP_VELOCITY = -13.5;
export const ROUND_TIME = 60;
export const ROUNDS_TO_WIN = 2;
export const MAX_HP = 100;
export const MAX_METER = 100;
export const SPECIAL_COST = 30;

// Frames are 1/60s steps. startup = frames before the hit lands,
// active = frames the hit can connect, recovery = frames locked after.
export const MOVES = {
  jab:     { range: 78,  startup: 6,  active: 4, recovery: 11, damage: 5,  hitstun: 13, blockstun: 7,  knockback: 2.5, meter: 7,  hitstop: 3 },
  kick:    { range: 118, startup: 12, active: 5, recovery: 19, damage: 9,  hitstun: 19, blockstun: 10, knockback: 5.5, meter: 10, hitstop: 5 },
  special: { range: 0,   startup: 17, active: 2, recovery: 24, damage: 12, hitstun: 22, blockstun: 12, knockback: 6,   meter: 0,  hitstop: 6 },
};
export const PROJECTILE_SPEED = 8.5;
export const PROJECTILE_DAMAGE = 12;

// mulberry32 — tiny deterministic RNG so screenshot scenes replay exactly.
export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const FIGHTERS = {
  ember: {
    id: 'ember', name: 'EMBER', title: 'the Fox Lantern',
    color: '#ff7a2f', dark: '#c33d12', light: '#ffc46b', accent: '#ffe9a8',
    walkBob: 3,
  },
  tide: {
    id: 'tide', name: 'TIDE', title: 'the Crane of Rain',
    color: '#2fb7c9', dark: '#0f6d8a', light: '#8fe8f2', accent: '#e6fbff',
    walkBob: 2,
  },
};
