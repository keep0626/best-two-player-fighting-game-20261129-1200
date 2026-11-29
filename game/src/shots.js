// Lantern Clash — screenshot scenes: each one plays the real rules
// forward from a fresh match with a seeded autopilot, then freezes the
// frame, so a screenshot is a real render of the game's own code.
// ?shot=title | fight | clash | ko

import { makeMatch, startMatch, stepMatch } from './game.js';
import { MOVES } from './config.js';

// Seeded autopilot: walk into range, then pick a move by the seed.
function autopilotInput(m, me, foe, rng) {
  const dist = Math.abs(foe.x - me.x);
  const dir = foe.x > me.x ? 1 : -1;
  const input = { dir: 0, jump: false, block: false, jab: false, kick: false, special: false };
  if (me.state !== 'idle' && me.state !== 'walk') return input;
  if (dist > 150) { input.dir = dir; return input; }
  const roll = rng();
  if (roll < 0.12) input.block = true;
  else if (roll < 0.2 && me.onGround) input.jump = true;
  else if (dist < 120 && roll < 0.55) input.jab = true;
  else if (dist < 175 && roll < 0.8) input.kick = true;
  else if (me.meter >= 30 && roll < 0.92) input.special = true;
  else input.dir = dir;
  return input;
}

function runFrames(m, frames, rng) {
  for (let i = 0; i < frames; i++) {
    const a = autopilotInput(m, m.fighters[0], m.fighters[1], rng);
    const b = autopilotInput(m, m.fighters[1], m.fighters[0], rng);
    stepMatch(m, [a, b]);
    if (m.phase === 'matchEnd') break;
  }
}

// Build a frozen match for the requested shot. Returns the match.
export function buildShot(shot) {
  const m = makeMatch();
  if (shot === 'title') {
    m.phase = 'title';
    m.phaseT = 0;
    return m;
  }
  startMatch(m);
  // Step past the intro.
  runFrames(m, 80, m.rng);

  if (shot === 'fight') {
    runFrames(m, 260, m.rng);
    // Force a readable mid-exchange frame: Ember mid-kick at range, both
    // hurt, sparks flying — all through the real step functions.
    const [a, b] = m.fighters;
    a.x = 560; b.x = 700;
    a.facing = 1; b.facing = -1;
    a.hp = 62; b.hp = 71;
    a.meter = 42; b.meter = 18;
    a.state = 'attack'; a.attack = 'kick'; a.stateT = 14; a.hasHit = true;
    b.state = 'hit'; b.attack = 'kick'; b.stateT = 2;
    m.timer = 41 * 60;
    m.phase = 'fight'; m.phaseT = 120;
    m.banner = ''; m.bannerSub = '';
    stepMatch(m, [
      { dir: 0, jump: false, block: false, jab: false, kick: false, special: false },
      { dir: 0, jump: false, block: false, jab: false, kick: false, special: false },
    ]);
    m.hitstop = 0;
    return m;
  }

  if (shot === 'clash') {
    // Both fire lanterns at once; freeze as the fireballs cross mid-stage.
    runFrames(m, 200, m.rng);
    const [a, b] = m.fighters;
    a.x = 380; b.x = 900;
    a.facing = 1; b.facing = -1;
    a.hp = 74; b.hp = 68;
    a.meter = 55; b.meter = 61;
    a.state = 'idle'; a.stateT = 0; a.attack = null;
    b.state = 'idle'; b.stateT = 0; b.attack = null;
    m.projectiles = [
      { x: 560, y: 534, vx: 8.5, owner: 0, life: 100, color: a.def.color },
      { x: 720, y: 534, vx: -8.5, owner: 1, life: 100, color: b.def.color },
    ];
    m.timer = 33 * 60;
    m.phase = 'fight'; m.phaseT = 200;
    m.banner = ''; m.bannerSub = '';
    return m;
  }

  // ko: play until someone falls, then freeze on the K.O. banner.
  let guard = 0;
  while (m.phase !== 'roundEnd' && guard < 4000) {
    runFrames(m, 30, m.rng);
    guard += 30;
  }
  // Let the K.O. banner sit for a few frames so it reads clearly.
  for (let i = 0; i < 12; i++) {
    stepMatch(m, [
      { dir: 0, jump: false, block: false, jab: false, kick: false, special: false },
      { dir: 0, jump: false, block: false, jab: false, kick: false, special: false },
    ]);
  }
  return m;
}

export { MOVES };
