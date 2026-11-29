// Aether Brawl — deterministic screenshot scenes for `?shot=<name>&seed=N`.
// Each scene sets the match to one frozen, readable moment and flags
// window.__shotReady once it has been drawn, so the screenshot script can
// capture exactly that frame. Nothing here depends on wall-clock time.

import { makeMatch, startMatch } from './match.js';
import { MOVES } from './config.js';

const SCENES = {
  // The title screen, fighters idling on the island behind it.
  start(m) {
    m.screen = 'title';
    m.p1.x = 150;
    m.p1.facing = 1;
    m.p2.x = 1060;
    m.p2.facing = -1;
  },
  // Mid-fight: Nyx mid-kick, Sol blocking, both health bars dented.
  play(m) {
    startMatch(m, 'versus');
    m.phase = 'fight';
    m.phaseTimer = 0;
    m.banner = '';
    m.clock = 47 * 60;
    m.p1.x = 560;
    m.p1.facing = 1;
    m.p2.x = 660;
    m.p2.facing = -1;
    m.p1.health = 82;
    m.p2.health = 74;
    m.p1.meter = 61;
    m.p2.meter = 38;
    m.p2.blocking = true;
    m.p2.state = 'block';
    m.p1.attack = { kind: 'kick', phase: 'active', hasHit: true, elapsed: MOVES.kick.startup + 1 };
    m.p1.state = 'kick';
    m.p1.timer = 10;
    m.particles.push(
      { x: 640, y: 480, vx: 2, vy: -2, life: 16, max: 20, color: '#ffe066', size: 3, grav: 0.2 },
      { x: 655, y: 500, vx: -2, vy: -3, life: 14, max: 20, color: '#fff', size: 2.5, grav: 0.2 },
      { x: 630, y: 510, vx: 1, vy: -1, life: 18, max: 20, color: '#ffe066', size: 2, grav: 0.2 },
    );
  },
  // Both specials crossing mid-stage: Nyx's pounce meets Sol's fireball.
  clash(m) {
    startMatch(m, 'versus');
    m.phase = 'fight';
    m.phaseTimer = 0;
    m.banner = '';
    m.clock = 33 * 60;
    m.p1.x = 430;
    m.p1.facing = 1;
    m.p2.x = 800;
    m.p2.facing = -1;
    m.p1.health = 64;
    m.p2.health = 58;
    m.p1.meter = 22;
    m.p2.meter = 14;
    m.p1.attack = { kind: 'special', phase: 'active', hasHit: true, elapsed: 12 };
    m.p1.state = 'special';
    m.p1.timer = 14;
    m.p2.attack = { kind: 'special', phase: 'active', hasHit: true, elapsed: 12 };
    m.p2.state = 'special';
    m.p2.timer = 14;
    m.projectiles.push({ x: 640, y: 480, vx: -9, owner: m.p2, life: 60 });
    m.particles.push(
      { x: 620, y: 500, vx: 3, vy: -2, life: 16, max: 20, color: '#b7a6ff', size: 3, grav: 0.1 },
      { x: 660, y: 490, vx: -3, vy: -2, life: 16, max: 20, color: '#ffb347', size: 3, grav: 0.1 },
    );
  },
  // The KO: Sol down, Nyx victorious, the round banner up.
  end(m) {
    startMatch(m, 'versus');
    m.phase = 'roundEnd';
    m.phaseTimer = 120;
    m.banner = 'NYX TAKES THE ROUND';
    m.bannerSub = 'Round 1 of the match';
    m.clock = 12 * 60;
    m.p1.x = 560;
    m.p1.facing = 1;
    m.p1.state = 'win';
    m.p1.health = 71;
    m.p1.meter = 84;
    m.p1.roundsWon = 1;
    m.p2.x = 700;
    m.p2.facing = -1;
    m.p2.state = 'ko';
    m.p2.health = 0;
    m.p2.y = 592 - m.p2.def.height;
    m.particles.push(
      { x: 700, y: 500, vx: 2, vy: -3, life: 18, max: 22, color: '#ffffff', size: 3, grav: 0.22 },
      { x: 730, y: 520, vx: -2, vy: -2, life: 16, max: 22, color: '#ffe066', size: 2.5, grav: 0.22 },
    );
  },
};

export function applyShotScene(params) {
  const name = params.get('shot');
  if (!name || !SCENES[name]) return null;
  const seed = Number(params.get('seed') || '20261129');
  const m = makeMatch(seed);
  SCENES[name](m);
  return { match: m, name, seed };
}
