// Aether Brawl — every tunable in one place: stage, physics, match rules, moves.
// All times are in frames at 60 fps; all distances in canvas pixels (1280 x 720).

export const VIEW = { width: 1280, height: 720 };

export const STAGE = {
  floorY: 592, // top of the island's grass
  leftWall: 70,
  rightWall: 1210,
  skyTop: 0,
};

export const MATCH = {
  roundsToWin: 2,
  roundSeconds: 60,
  introFrames: 100,
  roundEndFrames: 150,
  matchEndFrames: 260,
  koSlowFrames: 42,
};

export const PHYSICS = {
  gravity: 0.85,
  jumpSpeed: -15.5,
  walkSpeed: 4.4,
  airControl: 0.55,
  friction: 0.82,
  pushApart: 2.2,
};

export const MOVES = {
  punch: { startup: 4, active: 4, recover: 9, damage: 6, reach: 86, height: 46, knock: 3.2, meter: 9, hitstop: 5, shake: 3 },
  kick: { startup: 8, active: 5, recover: 15, damage: 10, reach: 118, height: 52, knock: 5.4, meter: 13, hitstop: 7, shake: 5 },
  // Specials cost meter and are unique per fighter; the numbers below are shared,
  // the behaviour (lunge vs projectile) lives in fighters.js.
  special: { cost: 50, damage: 16, hitstop: 10, shake: 8, knock: 7.5, meter: 18 },
};

export const FIGHTERS = {
  nyx: {
    id: 'nyx',
    name: 'Nyx',
    title: 'Shadow Panther',
    body: { color: '#7b5cff', dark: '#4a2fb8', light: '#b7a6ff', accent: '#e6dcff' },
    width: 62,
    height: 118,
    walk: 4.9,
    jump: -16.2,
    punchDamage: 6,
    kickDamage: 10,
    specialName: 'Shadow Pounce',
    specialHint: 'a lunging slash',
  },
  sol: {
    id: 'sol',
    name: 'Sol',
    title: 'Sun Phoenix',
    body: { color: '#ff9a3c', dark: '#c85a12', light: '#ffd9a0', accent: '#fff3d6' },
    width: 66,
    height: 124,
    walk: 4.1,
    jump: -15.0,
    punchDamage: 7,
    kickDamage: 11,
    specialName: 'Solar Flare',
    specialHint: 'a fireball',
  },
};

export const KEYS = {
  p1: { left: 'KeyA', right: 'KeyD', jump: 'KeyW', block: 'KeyS', punch: 'KeyF', kick: 'KeyG', special: 'KeyH' },
  p2: { left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', block: 'ArrowDown', punch: 'Comma', kick: 'Period', special: 'Slash' },
  pause: 'KeyP',
  mute: 'KeyM',
  rematch: 'KeyR',
  cpu: 'KeyC',
  confirm: 'Enter',
};
