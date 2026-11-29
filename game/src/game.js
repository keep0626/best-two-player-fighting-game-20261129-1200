// Lantern Clash — the match: phases, rounds, timer, projectiles,
// hitstop, sparks and particles. One job: run a fight from title to winner.

import {
  GROUND_Y, MAX_HP, MAX_METER, MOVES, PROJECTILE_DAMAGE, PROJECTILE_SPEED,
  ROUND_TIME, ROUNDS_TO_WIN, STAGE_LEFT, STAGE_RIGHT, VIEW_W, makeRng,
} from './config.js';
import { FIGHTERS } from './config.js';
import { makeFighter, resetFighter, stepFighter, hurtFighter } from './fighter.js';
import { sfx } from './audio.js';

export function makeMatch() {
  return {
    phase: 'title', // title | intro | fight | roundEnd | matchEnd
    phaseT: 0,
    fighters: [
      makeFighter(FIGHTERS.ember, 420, 1),
      makeFighter(FIGHTERS.tide, 860, -1),
    ],
    projectiles: [],
    particles: [],
    sparks: [],
    floaters: [],
    timer: ROUND_TIME * 60,
    round: 1,
    hitstop: 0,
    shake: 0,
    banner: '',
    bannerSub: '',
    winner: null,
    rng: makeRng(20261129),
    koSlowmo: 0,
  };
}

export function startMatch(m) {
  m.fighters[0].roundsWon = 0;
  m.fighters[1].roundsWon = 0;
  m.round = 1;
  m.winner = null;
  startRound(m);
}

export function startRound(m) {
  resetFighter(m.fighters[0], 420, 1);
  resetFighter(m.fighters[1], 860, -1);
  m.projectiles = [];
  m.particles = [];
  m.sparks = [];
  m.floaters = [];
  m.timer = ROUND_TIME * 60;
  m.hitstop = 0; m.shake = 0; m.koSlowmo = 0;
  m.phase = 'intro'; m.phaseT = 0;
  m.banner = `ROUND ${m.round}`;
  m.bannerSub = 'First to 2 rounds takes the lantern';
}

function addSpark(m, x, y, color, big) {
  const n = big ? 16 : 9;
  for (let i = 0; i < n; i++) {
    const a = m.rng() * Math.PI * 2;
    const sp = (big ? 7 : 5) * (0.4 + m.rng());
    m.particles.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1.5,
      life: 14 + m.rng() * 10, maxLife: 24, color, size: 2 + m.rng() * 3,
    });
  }
  m.sparks.push({ x, y, life: 6, color });
}

function addFloater(m, x, y, text, color) {
  m.floaters.push({ x, y, text, color, life: 40 });
}

function spawnProjectile(m, f) {
  m.projectiles.push({
    x: f.x + f.facing * 44, y: f.y - 78, vx: f.facing * PROJECTILE_SPEED,
    owner: f === m.fighters[0] ? 0 : 1, life: 160, color: f.def.color,
  });
  sfx.special();
}

function onHit(m, attacker, info) {
  const move = info.move;
  m.hitstop = move.hitstop;
  m.shake = move.damage >= 9 ? 7 : 4;
  const foe = info.defender;
  addSpark(m, foe.x - foe.facing * 20, foe.y - 80, info.blocked ? '#cfe8ff' : '#ffd23e', move.damage >= 9);
  addFloater(m, foe.x, foe.y - 130, info.blocked ? 'BLOCK' : `-${move.damage}`, info.blocked ? '#9fd8ff' : '#ffe9a8');
  attacker.meter = Math.min(MAX_METER, attacker.meter + move.meter);
  if (info.blocked) sfx.block();
  else if (move.damage >= 9) sfx.kick();
  else sfx.hit();
}

// One 1/60s step. `inputs` is [p1input, p2input] in fighter.js shape.
export function stepMatch(m, inputs) {
  m.phaseT++;
  if (m.hitstop > 0) { m.hitstop--; return; }
  if (m.shake > 0) m.shake *= 0.85;

  if (m.phase === 'intro') {
    if (m.phaseT === 1) sfx.round();
    if (m.phaseT > 75) {
      m.phase = 'fight'; m.phaseT = 0;
      m.banner = 'FIGHT!'; m.bannerSub = '';
    }
    return;
  }
  if (m.phase === 'roundEnd' || m.phase === 'matchEnd') {
    stepParticles(m);
    if (m.phase === 'roundEnd' && m.phaseT > 110) {
      if (m.winner && m.winner.roundsWon >= ROUNDS_TO_WIN) {
        m.phase = 'matchEnd'; m.phaseT = 0;
        m.banner = `${m.winner.def.name} WINS THE LANTERN!`;
        m.bannerSub = 'Click REMATCH or press Enter to fight again';
        sfx.ko();
      } else {
        m.round++;
        startRound(m);
      }
    }
    return;
  }
  if (m.phase !== 'fight') { stepParticles(m); return; }

  // Timer.
  m.timer--;
  if (m.timer <= 0) {
    const [a, b] = m.fighters;
    const w = a.hp === b.hp ? null : (a.hp > b.hp ? a : b);
    endRound(m, w, 'TIME!');
    return;
  }

  const [a, b] = m.fighters;
  stepFighter(a, b, inputs[0], (f) => spawnProjectile(m, f), (info) => onHit(m, a, info));
  stepFighter(b, a, inputs[1], (f) => spawnProjectile(m, f), (info) => onHit(m, b, info));

  // Keep bodies from overlapping.
  const minGap = 66;
  const dx = b.x - a.x;
  if (Math.abs(dx) < minGap) {
    const push = (minGap - Math.abs(dx)) / 2;
    const dir = dx >= 0 ? 1 : -1;
    a.x = Math.max(STAGE_LEFT + 30, Math.min(STAGE_RIGHT - 30, a.x - dir * push));
    b.x = Math.max(STAGE_LEFT + 30, Math.min(STAGE_RIGHT - 30, b.x + dir * push));
  }

  // Projectiles.
  for (const p of m.projectiles) {
    p.x += p.vx;
    p.life--;
    const foe = m.fighters[1 - p.owner];
    const hit = Math.abs(p.x - foe.x) < 46 && p.y > foe.y - 150 && p.y < foe.y + 10;
    if (hit && foe.state !== 'ko') {
      const move = MOVES.special;
      hurtFighter(foe, { ...move, damage: PROJECTILE_DAMAGE }, p.vx > 0 ? 1 : -1, (info) => onHit(m, m.fighters[p.owner], info));
      p.life = 0;
      addSpark(m, p.x, p.y, '#ffd23e', true);
    }
  }
  m.projectiles = m.projectiles.filter((p) => p.life > 0 && p.x > -40 && p.x < VIEW_W + 40);

  // KO check.
  for (let i = 0; i < 2; i++) {
    if (m.fighters[i].hp <= 0) {
      endRound(m, m.fighters[1 - i], 'K.O.!');
      return;
    }
  }
  stepParticles(m);
}

function stepParticles(m) {
  for (const p of m.particles) {
    p.x += p.vx; p.y += p.vy; p.vy += 0.25; p.life--;
  }
  m.particles = m.particles.filter((p) => p.life > 0 && p.y < GROUND_Y + 30);
  for (const s of m.sparks) s.life--;
  m.sparks = m.sparks.filter((s) => s.life > 0);
  for (const f of m.floaters) { f.y -= 1.2; f.life--; }
  m.floaters = m.floaters.filter((f) => f.life > 0);
}

function endRound(m, winner, banner) {
  m.phase = 'roundEnd'; m.phaseT = 0;
  m.banner = banner; m.bannerSub = '';
  m.koSlowmo = 40;
  if (winner) {
    winner.roundsWon++;
    m.winner = winner;
    m.bannerSub = `${winner.def.name} takes round ${m.round}`;
    sfx.ko();
  } else {
    m.bannerSub = 'Dead even — no round awarded';
  }
  m.projectiles = [];
}
