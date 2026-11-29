// Aether Brawl — the match: screens, rounds, the clock, fireballs,
// particles, hitstop, shake, and the CPU opponent. The loop calls
// stepMatch once per frame with the two pads and a sound sink.

import { FIGHTERS, KEYS, MATCH, STAGE } from './config.js';
import { makeFighter, stepFighter, separate, bodyBox } from './fighters.js';
import { makeRng, range } from './random.js';

export const SCREENS = { TITLE: 'title', FIGHT: 'fight', END: 'end' };

export function makeMatch(seed) {
  const rng = makeRng(seed);
  return {
    screen: SCREENS.TITLE,
    mode: 'versus', // or 'cpu'
    round: 1,
    phase: 'intro', // intro | fight | roundEnd | matchEnd
    phaseTimer: 0,
    clock: MATCH.roundSeconds * 60,
    winner: null,
    matchWinner: null,
    p1: makeFighter('nyx', 380, 1),
    p2: makeFighter('sol', 840, -1),
    projectiles: [],
    particles: [],
    hitstop: 0,
    shake: 0,
    shakeX: 0,
    shakeY: 0,
    banner: '',
    bannerSub: '',
    cpu: { nextThink: 0, plan: 'approach', planTimer: 0, aggression: 0.55 },
    time: 0,
    // Stage dressing, drawn once per seed.
    stars: Array.from({ length: 90 }, () => ({ x: rng() * 1280, y: rng() * 420, r: range(rng, 0.6, 2.0), tw: range(rng, 0, 6.28) })),
    clouds: Array.from({ length: 7 }, () => ({ x: rng() * 1280, y: range(rng, 40, 260), s: range(rng, 0.7, 1.6), v: range(rng, 0.12, 0.4) })),
    lanterns: Array.from({ length: 9 }, () => ({ x: range(rng, 90, 1190), y: range(rng, 300, 460), hue: rng() > 0.5 ? 'gold' : 'violet', ph: range(rng, 0, 6.28) })),
    embers: Array.from({ length: 26 }, () => ({ x: rng() * 1280, y: range(rng, 380, 590), v: range(rng, 0.2, 0.7), s: range(rng, 1, 2.6), ph: range(rng, 0, 6.28) })),
    seed,
  };
}

export function startMatch(m, mode) {
  m.mode = mode;
  m.screen = SCREENS.FIGHT;
  m.round = 1;
  m.p1.roundsWon = 0;
  m.p2.roundsWon = 0;
  m.matchWinner = null;
  m.projectiles = [];
  m.particles = [];
  startRound(m);
}

function startRound(m) {
  const s1 = m.p1 ? m.p1.roundsWon : 0;
  const s2 = m.p2 ? m.p2.roundsWon : 0;
  m.phase = 'intro';
  m.phaseTimer = MATCH.introFrames;
  m.clock = MATCH.roundSeconds * 60;
  m.winner = null;
  m.p1 = makeFighter('nyx', 380, 1);
  m.p2 = makeFighter('sol', 840, -1);
  m.p1.roundsWon = s1;
  m.p2.roundsWon = s2;
  m.projectiles = [];
  m.banner = `ROUND ${m.round}`;
  m.bannerSub = m.round === 1 ? 'First to two rounds takes the match' : '';
}

export function resetToTitle(m) {
  const old = m;
  const fresh = makeMatch(old.seed);
  Object.assign(m, fresh);
}

function spawnHitSparks(m, x, y, color, count) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 2 + Math.random() * 5;
    m.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1.5, life: 18 + Math.random() * 14, max: 32, color, size: 2 + Math.random() * 3, grav: 0.22 });
  }
}

function spawnRing(m, x, y, color) {
  m.particles.push({ x, y, vx: 0, vy: 0, life: 22, max: 22, color, size: 6, ring: true, grav: 0 });
}

function endRound(m, winner) {
  m.winner = winner;
  winner.roundsWon += 1;
  const loser = winner === m.p1 ? m.p2 : m.p1;
  loser.state = 'ko';
  loser.timer = 9999;
  loser.vy = -7;
  loser.onGround = false;
  winner.state = 'win';
  winner.timer = 9999;
  winner.attack = null;
  m.phase = 'roundEnd';
  m.phaseTimer = MATCH.roundEndFrames;
  m.banner = winner.def.name === 'Nyx' ? 'NYX TAKES THE ROUND' : 'SOL TAKES THE ROUND';
  m.bannerSub = winner.roundsWon >= MATCH.roundsToWin ? 'Match point reached' : `Round ${m.round} of the match`;
  spawnRing(m, winner.x + winner.def.width / 2, winner.y + 40, winner.def.body.light);
  spawnHitSparks(m, loser.x + loser.def.width / 2, loser.y + 50, '#ffffff', 26);
}

// The CPU: a simple planner that re-picks a behaviour every half second.
function cpuPad(m, me, foe) {
  const pad = { move: 0, jump: false, block: false, punch: false, kick: false, special: false };
  const cpu = m.cpu;
  cpu.planTimer -= 1;
  if (cpu.planTimer <= 0) {
    cpu.planTimer = 24 + Math.floor(Math.random() * 24);
    const gap = Math.abs(foe.x - me.x);
    const roll = Math.random();
    if (me.health < 30 && roll < 0.3) cpu.plan = 'retreat';
    else if (gap > 150) cpu.plan = Math.random() < 0.75 ? 'approach' : 'jumpIn';
    else if (me.meter >= 50 && roll < 0.45) cpu.plan = 'special';
    else if (roll < 0.3) cpu.plan = 'block';
    else cpu.plan = Math.random() < 0.55 ? 'punch' : 'kick';
    if (foe.attack && foe.attack.phase === 'startup' && roll < 0.4) cpu.plan = 'block';
  }
  const toward = foe.x > me.x ? 1 : -1;
  if (cpu.plan === 'approach' || cpu.plan === 'jumpIn') pad.move = toward;
  if (cpu.plan === 'retreat') pad.move = -toward;
  if (cpu.plan === 'jumpIn' && me.onGround && Math.random() < 0.2) pad.jump = true;
  if (cpu.plan === 'block') pad.block = true;
  const gap = Math.abs(foe.x - me.x);
  if (cpu.plan === 'punch' && gap < 130 && Math.random() < 0.5) pad.punch = true;
  if (cpu.plan === 'kick' && gap < 160 && Math.random() < 0.45) pad.kick = true;
  if (cpu.plan === 'special' && me.meter >= 50 && gap < 420 && Math.random() < 0.5) pad.special = true;
  if (me.onGround && Math.random() < 0.004) pad.jump = true; // occasional hop
  return pad;
}

export function stepMatch(m, pad1, input, sounds) {
  m.time += 1;
  // Drifting dressing.
  for (const c of m.clouds) {
    c.x += c.v;
    if (c.x > 1360) c.x = -160;
  }
  for (const e of m.embers) {
    e.y -= e.v;
    e.x += Math.sin((m.time + e.ph * 60) / 40) * 0.4;
    if (e.y < 330) { e.y = 590; e.x = Math.random() * 1280; }
  }
  // Particles always animate.
  for (const p of m.particles) {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += p.grav;
    p.life -= 1;
  }
  m.particles = m.particles.filter((p) => p.life > 0);

  if (m.screen === SCREENS.TITLE) {
    // Title screen idles the two fighters in a slow spar.
    if (m.phase === 'intro') {
      m.p1.x = 150;
      m.p2.x = 1060;
    }
    return;
  }

  if (m.phase === 'intro') {
    m.phaseTimer -= 1;
    if (m.phaseTimer === 40) {
      m.banner = 'FIGHT!';
      m.bannerSub = '';
      sounds.play('fight');
    }
    if (m.phaseTimer <= 0) {
      m.phase = 'fight';
      m.banner = '';
    }
    return;
  }

  if (m.phase === 'roundEnd') {
    m.phaseTimer -= 1;
    applyFighterPhysicsOnly(m);
    if (m.phaseTimer <= 0) {
      if (m.winner.roundsWon >= MATCH.roundsToWin) {
        m.phase = 'matchEnd';
        m.phaseTimer = MATCH.matchEndFrames;
        m.matchWinner = m.winner;
        m.banner = `${m.winner.def.name.toUpperCase()} WINS THE MATCH`;
        m.bannerSub = m.mode === 'cpu' ? 'The CPU bows out — press R for a rematch' : 'Press R for a rematch';
        sounds.play('win');
      } else {
        m.round += 1;
        startRound(m);
      }
    }
    return;
  }

  if (m.phase === 'matchEnd') {
    m.phaseTimer -= 1;
    applyFighterPhysicsOnly(m);
    return;
  }

  // Fight phase.
  if (m.hitstop > 0) {
    m.hitstop -= 1;
    return; // frozen frames sell the impact
  }
  m.clock -= 1;
  if (m.clock <= 0) {
    m.clock = 0;
    const winner = m.p1.health === m.p2.health ? (Math.random() < 0.5 ? m.p1 : m.p2) : m.p1.health > m.p2.health ? m.p1 : m.p2;
    m.bannerSub = 'Time! The healthier fighter takes it';
    endRound(m, winner);
    sounds.play('ko');
    return;
  }

  const pad2 = m.mode === 'cpu' ? cpuPad(m, m.p2, m.p1) : input.pad(KEYS.p2);
  const events = [];
  stepFighter(m.p1, pad1, m.p2, events);
  stepFighter(m.p2, pad2, m.p1, events);
  // Face each other.
  m.p1.facing = m.p1.x < m.p2.x ? 1 : -1;
  m.p2.facing = m.p2.x < m.p1.x ? 1 : -1;
  separate(m.p1, m.p2);

  for (const ev of events) {
    if (ev.type === 'hit' || ev.type === 'block') {
      m.hitstop = ev.hitstop;
      m.shake = ev.shake;
      const midX = (bodyBox(ev.to).x + bodyBox(ev.to).w / 2 + bodyBox(ev.from).x + bodyBox(ev.from).w / 2) / 2;
      spawnHitSparks(m, midX, bodyBox(ev.to).y + 55, ev.type === 'hit' ? '#ffe066' : '#9fd8ff', ev.type === 'hit' ? 14 : 7);
      sounds.play(ev.type === 'hit' ? (ev.kind === 'kick' ? 'kick' : 'punch') : 'block');
      if (ev.to.health <= 0) {
        m.shake = 14;
        endRound(m, ev.from);
        sounds.play('ko');
      }
    } else if (ev.type === 'jump') {
      sounds.play('jump');
    } else if (ev.type === 'fireball') {
      const from = ev.from;
      m.projectiles.push({
        x: from.facing === 1 ? from.x + from.def.width : from.x - 34,
        y: from.y + 42,
        vx: from.facing * 9,
        owner: from,
        life: 90,
      });
      sounds.play('fireball');
    }
  }

  // Projectiles fly, hit, and die at the walls.
  for (const pr of m.projectiles) {
    pr.x += pr.vx;
    pr.life -= 1;
    const foe = pr.owner === m.p1 ? m.p2 : m.p1;
    const box = { x: pr.x, y: pr.y, w: 34, h: 30 };
    if (pr.life > 0 && box.x < bodyBox(foe).x + bodyBox(foe).w && box.x + box.w > bodyBox(foe).x && box.y < bodyBox(foe).y + bodyBox(foe).h && box.y + box.h > bodyBox(foe).y) {
      const blocked = foe.blocking && foe.facing === -pr.owner.facing;
      const dmg = blocked ? 2 : 12;
      foe.health = Math.max(0, foe.health - dmg);
      foe.flash = 4;
      pr.life = 0;
      m.hitstop = blocked ? 3 : 8;
      m.shake = blocked ? 3 : 7;
      spawnHitSparks(m, pr.x + 17, pr.y + 15, blocked ? '#9fd8ff' : '#ffb347', blocked ? 6 : 16);
      sounds.play(blocked ? 'block' : 'punch');
      if (foe.health <= 0) {
        endRound(m, pr.owner);
        sounds.play('ko');
      }
    }
    if (Math.random() < 0.5) {
      m.particles.push({ x: pr.x + 17, y: pr.y + 15, vx: -pr.vx * 0.15, vy: (Math.random() - 0.5) * 1.4, life: 12, max: 12, color: '#ff9a3c', size: 2.5, grav: 0 });
    }
  }
  m.projectiles = m.projectiles.filter((pr) => pr.life > 0 && pr.x > -60 && pr.x < 1340);

  // Screen shake decays.
  if (m.shake > 0) {
    m.shakeX = (Math.random() - 0.5) * m.shake;
    m.shakeY = (Math.random() - 0.5) * m.shake;
    m.shake *= 0.86;
    if (m.shake < 0.4) { m.shake = 0; m.shakeX = 0; m.shakeY = 0; }
  }
}

function applyFighterPhysicsOnly(m) {
  // During round-end the loser keeps falling and the winner idles.
  for (const f of [m.p1, m.p2]) {
    if (f.state === 'ko') {
      f.vy += 0.85;
      f.y += f.vy;
      if (f.y + f.def.height >= STAGE.floorY) {
        f.y = STAGE.floorY - f.def.height;
        f.vy = 0;
        f.onGround = true;
      }
    }
  }
}
