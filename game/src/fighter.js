// Lantern Clash — one fighter: physics, move state machine, damage.
// One clear job: a fighter's body and what an attack does to it.

import {
  GRAVITY, GROUND_Y, JUMP_VELOCITY, MAX_HP, MAX_METER, MOVES,
  PROJECTILE_SPEED, SPECIAL_COST, STAGE_LEFT, STAGE_RIGHT, WALK_SPEED,
} from './config.js';

export function makeFighter(def, x, facing) {
  return {
    def, x, y: GROUND_Y, vx: 0, vy: 0, facing,
    hp: MAX_HP, meter: 0,
    state: 'idle', stateT: 0, attack: null, hasHit: false,
    blocking: false, onGround: true,
    walkPhase: 0, roundsWon: 0, koPose: false,
  };
}

export function resetFighter(f, x, facing) {
  f.x = x; f.y = GROUND_Y; f.vx = 0; f.vy = 0; f.facing = facing;
  f.hp = MAX_HP; f.meter = 0;
  f.state = 'idle'; f.stateT = 0; f.attack = null; f.hasHit = false;
  f.blocking = false; f.onGround = true; f.koPose = false;
}

export function fighterWidth(f) { return 64; }
export function fighterFront(f) { return f.x + f.facing * 34; }

// Start an attack if the fighter is free to act. Returns the move or null.
export function tryAttack(f, kind) {
  if (f.state !== 'idle' && f.state !== 'walk') return null;
  if (kind === 'special') {
    if (f.meter < SPECIAL_COST) return null;
    f.meter -= SPECIAL_COST;
  }
  const move = MOVES[kind];
  f.attack = kind; f.state = 'attack'; f.stateT = 0; f.hasHit = false;
  f.vx = 0;
  return move;
}

// Distance between the fighters' fronts, in pixels.
export function gapBetween(a, b) {
  return Math.abs(a.x - b.x) - 68;
}

// One simulation step for a fighter. `foe` is the other fighter, `input`
// is {dir, jump, block, jab, kick, special}, `spawnProjectile` fires the
// lantern-fireball, `onHit` reports a landed hit {move, blocked}.
export function stepFighter(f, foe, input, spawnProjectile, onHit) {
  if (f.state === 'ko') { f.stateT++; return; }
  f.stateT++;

  const frozen = f.state === 'hit' || f.state === 'blockstun';
  if (frozen) {
    const stun = f.attack === 'kick' ? 19 : f.attack === 'jab' ? 13 : 22;
    if (f.stateT >= (f.state === 'hit' ? stun : 10)) {
      f.state = 'idle'; f.stateT = 0; f.attack = null;
    }
    applyPhysics(f);
    return;
  }

  if (f.state === 'attack') {
    const move = MOVES[f.attack];
    const total = move.startup + move.active + move.recovery;
    if (!f.hasHit && f.stateT > move.startup && f.stateT <= move.startup + move.active) {
      if (f.attack === 'special') {
        if (!f.hasHit) { f.hasHit = true; spawnProjectile(f); }
      } else {
        const reach = Math.abs(foe.x - f.x);
        const inFront = (foe.x - f.x) * f.facing > 0;
        if (inFront && reach <= move.range + 68) {
          f.hasHit = true;
          hurtFighter(foe, move, f.facing, onHit);
        }
      }
    }
    if (f.stateT >= total) { f.state = 'idle'; f.stateT = 0; f.attack = null; }
    applyPhysics(f);
    return;
  }

  // Free to act.
  f.blocking = !!input.block && f.onGround;
  if (input.jab) { tryAttack(f, 'jab'); applyPhysics(f); return; }
  if (input.kick) { tryAttack(f, 'kick'); applyPhysics(f); return; }
  if (input.special) { tryAttack(f, 'special'); applyPhysics(f); return; }

  if (!f.blocking) {
    f.vx = input.dir * WALK_SPEED;
    f.state = input.dir !== 0 ? 'walk' : 'idle';
    if (input.dir !== 0) f.walkPhase += 0.25;
  } else {
    f.vx = 0;
    f.state = 'block';
  }
  if (input.jump && f.onGround && !f.blocking) {
    f.vy = JUMP_VELOCITY; f.onGround = false; f.state = 'jump';
  }
  applyPhysics(f);

  // Face the foe while free.
  f.facing = foe.x >= f.x ? 1 : -1;
}

function applyPhysics(f) {
  f.vy += GRAVITY;
  f.x += f.vx;
  f.y += f.vy;
  if (f.y >= GROUND_Y) { f.y = GROUND_Y; f.vy = 0; f.onGround = true; if (f.state === 'jump') { f.state = 'idle'; f.stateT = 0; } }
  else f.onGround = false;
  if (f.x < STAGE_LEFT + 30) f.x = STAGE_LEFT + 30;
  if (f.x > STAGE_RIGHT - 30) f.x = STAGE_RIGHT - 30;
}

// Apply a landed move to the defender. Blocking eats it as chip damage.
export function hurtFighter(defender, move, dir, onHit) {
  const blocked = defender.blocking && defender.onGround && defender.state !== 'hit';
  const dmg = blocked ? 1 : move.damage;
  defender.hp = Math.max(0, defender.hp - dmg);
  defender.meter = Math.min(MAX_METER, defender.meter + 8);
  if (defender.hp <= 0) {
    defender.state = 'ko'; defender.stateT = 0; defender.koPose = true;
    defender.vx = dir * 3;
  } else if (blocked) {
    defender.state = 'blockstun'; defender.stateT = 0; defender.attack = null;
    defender.vx = dir * 1.5;
  } else {
    defender.state = 'hit'; defender.stateT = 0; defender.attack = move.damage >= 9 ? 'kick' : 'jab';
    defender.vx = dir * move.knockback;
  }
  if (onHit) onHit({ move, blocked, defender });
}
