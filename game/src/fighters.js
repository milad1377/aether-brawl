// Aether Brawl — the fighters. Each one is a small state machine:
// idle, walk, jump, block, punch, kick, special, hit, ko, win.
// An attack runs startup -> active (hitbox live) -> recover; a hit lands
// once per swing. Specials are per-fighter: Nyx lunges, Sol throws fire.

import { FIGHTERS, MOVES, PHYSICS, STAGE } from './config.js';

export function makeFighter(defId, x, facing) {
  const def = FIGHTERS[defId];
  return {
    def,
    x,
    y: STAGE.floorY - def.height,
    vx: 0,
    vy: 0,
    facing, // 1 faces right, -1 faces left
    onGround: true,
    state: 'idle',
    timer: 0, // frames left in the current state
    attack: null, // { kind, phase, hasHit } while swinging
    health: 100,
    meter: 0,
    roundsWon: 0,
    blocking: false,
    flash: 0, // white hit-flash frames
    lungeVx: 0, // special lunge velocity while it lasts
  };
}

export function bodyBox(f) {
  return { x: f.x, y: f.y, w: f.def.width, h: f.def.height };
}

function startAttack(f, kind) {
  const spec = MOVES[kind];
  f.attack = { kind, phase: 'startup', hasHit: false, elapsed: 0 };
  f.state = kind;
  f.timer = spec.startup + spec.active + spec.recover;
  f.vx = 0;
}

function startSpecial(f) {
  if (f.meter < MOVES.special.cost) return false;
  f.meter -= MOVES.special.cost;
  f.attack = { kind: 'special', phase: 'startup', hasHit: false, elapsed: 0 };
  f.state = 'special';
  f.timer = 10 + 12 + 18; // startup, active, recover
  f.vx = 0;
  if (f.def.id === 'nyx') f.lungeVx = f.facing * 13;
  return true;
}

// One fighter's step. `pad` is the frame's input, `foe` the other fighter,
// `events` collects what happened (hits, blocks, specials) for the match.
export function stepFighter(f, pad, foe, events) {
  if (f.state === 'ko' || f.state === 'win') {
    applyPhysics(f);
    return;
  }
  if (f.flash > 0) f.flash -= 1;

  if (f.state === 'hit') {
    f.timer -= 1;
    applyPhysics(f);
    if (f.timer <= 0) f.state = 'idle';
    return;
  }

  // Attacking: advance the swing's phases, keep the body still.
  if (f.attack) {
    const a = f.attack;
    a.elapsed += 1;
    const spec = f.attack.kind === 'special' ? { startup: 10, active: 12, recover: 18 } : MOVES[f.attack.kind];
    if (a.elapsed <= spec.startup) a.phase = 'startup';
    else if (a.elapsed <= spec.startup + spec.active) a.phase = 'active';
    else a.phase = 'recover';
    if (f.attack.kind === 'special' && f.def.id === 'nyx' && a.phase !== 'recover') {
      f.x += f.lungeVx;
    }
    if (a.phase === 'active' && !a.hasHit) {
      const hit = tryHit(f, foe, a.kind);
      if (hit) {
        a.hasHit = true;
        events.push(hit);
      }
    }
    f.timer -= 1;
    applyPhysics(f);
    if (f.timer <= 0) {
      f.attack = null;
      f.lungeVx = 0;
      f.state = 'idle';
    }
    return;
  }

  // Free to act.
  f.blocking = pad.block && f.onGround;
  if (f.blocking) {
    f.vx = 0;
    f.state = 'block';
  } else if (pad.punch) {
    startAttack(f, 'punch');
  } else if (pad.kick) {
    startAttack(f, 'kick');
  } else if (pad.special) {
    if (!startSpecial(f)) {
      // Not enough meter: a wasted flick, no penalty beyond the whiff.
      f.state = 'idle';
    } else if (f.def.id === 'sol') {
      events.push({ type: 'fireball', from: f });
    }
  } else if (pad.jump && f.onGround) {
    f.vy = f.def.jump;
    f.onGround = false;
    f.state = 'jump';
    events.push({ type: 'jump', from: f });
  } else if (pad.move !== 0) {
    f.vx = pad.move * f.def.walk;
    f.state = f.onGround ? 'walk' : 'jump';
  } else {
    f.vx = 0;
    f.state = f.onGround ? 'idle' : 'jump';
  }
  applyPhysics(f);
}

function applyPhysics(f) {
  f.vy += PHYSICS.gravity;
  f.x += f.vx;
  f.y += f.vy;
  if (f.y + f.def.height >= STAGE.floorY) {
    f.y = STAGE.floorY - f.def.height;
    f.vy = 0;
    f.onGround = true;
  } else {
    f.onGround = false;
  }
  f.x = Math.max(STAGE.leftWall, Math.min(STAGE.rightWall - f.def.width, f.x));
  // Air drag on horizontal speed when not walking.
  if (!f.onGround) f.vx *= 0.985;
}

// The live hitbox of a swinging attack, or null while it is not active.
export function attackBox(f) {
  if (!f.attack || f.attack.phase !== 'active') return null;
  const kind = f.attack.kind;
  if (kind === 'special' && f.def.id === 'sol') return null; // Sol's special is a projectile
  const spec = kind === 'special' ? { reach: 96, height: 56 } : MOVES[kind];
  const forward = f.facing === 1 ? f.x + f.def.width : f.x - spec.reach;
  return {
    x: forward,
    y: f.y + f.def.height - spec.height - 18,
    w: spec.reach,
    h: spec.height,
  };
}

function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function tryHit(attacker, foe, kind) {
  const box = attackBox(attacker);
  if (!box) return null;
  if (!boxesOverlap(box, bodyBox(foe))) return null;
  const base = kind === 'special'
    ? MOVES.special.damage
    : kind === 'punch' ? attacker.def.punchDamage : attacker.def.kickDamage;
  const spec = kind === 'special' ? MOVES.special : MOVES[kind];
  const blocked = foe.blocking && foe.facing === -attacker.facing;
  const damage = blocked ? Math.max(1, Math.floor(base * 0.15)) : base;
  foe.health = Math.max(0, foe.health - damage);
  attacker.meter = Math.min(100, attacker.meter + spec.meter);
  foe.meter = Math.min(100, foe.meter + Math.floor(spec.meter / 2));
  foe.flash = 4;
  if (!blocked) {
    foe.vx = attacker.facing * spec.knock;
    foe.vy = kind === 'kick' ? -3.5 : 0;
    foe.onGround = kind === 'kick' ? false : foe.onGround;
    foe.state = 'hit';
    foe.timer = kind === 'special' ? 22 : kind === 'kick' ? 16 : 11;
    foe.attack = null;
  } else {
    foe.vx = attacker.facing * 1.6;
  }
  return {
    type: blocked ? 'block' : 'hit',
    from: attacker,
    to: foe,
    damage,
    hitstop: spec.hitstop,
    shake: spec.shake,
    kind,
  };
}

// Keep the two bodies from overlapping: push them apart on the ground.
export function separate(a, b) {
  const overlap = Math.min(a.x + a.def.width, b.x + b.def.width) - Math.max(a.x, b.x);
  if (overlap <= 0) return;
  const push = (overlap / 2 + PHYSICS.pushApart) / 2;
  if (a.x < b.x) {
    a.x -= push;
    b.x += push;
  } else {
    a.x += push;
    b.x -= push;
  }
  a.x = Math.max(STAGE.leftWall, Math.min(STAGE.rightWall - a.def.width, a.x));
  b.x = Math.max(STAGE.leftWall, Math.min(STAGE.rightWall - b.def.width, b.x));
}
