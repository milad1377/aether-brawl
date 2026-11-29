// Aether Brawl — the loop: a fixed 60 fps step, screen flow, and the wiring
// between input, match, sound and renderer. A `?shot=` URL stages one
// frozen scene instead of starting the game.

import { KEYS } from './config.js';
import { Input } from './input.js';
import { makeMatch, startMatch, resetToTitle, stepMatch, SCREENS } from './match.js';
import { drawGame } from './render.js';
import { SoundBank } from './audio.js';
import { applyShotScene } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const input = new Input();
input.attach(canvas);
const sounds = new SoundBank();

const params = new URLSearchParams(window.location.search);
const staged = applyShotScene(params);

const state = {
  match: staged ? staged.match : makeMatch(20261129),
  paused: false,
  flash: 0,
  buttons: [],
  mouse: input.mouse,
  shotMode: Boolean(staged),
};

let last = performance.now();
let acc = 0;
const STEP = 1000 / 60;

function frame(now) {
  requestAnimationFrame(frame);
  acc += Math.min(100, now - last);
  last = now;
  while (acc >= STEP) {
    acc -= STEP;
    step();
  }
  drawGame(ctx, state.match, state);
}

function step() {
  const m = state.match;
  // First gesture wakes the audio context.
  if (input.pressed.size > 0) sounds.ensure();

  if (input.justPressed(KEYS.mute)) {
    const muted = sounds.toggleMute();
    state.flash = muted ? 0 : 2;
  }

  if (state.shotMode) {
    // A staged scene does not advance: the screenshot is one frozen frame.
    // The dressing still drifts one step so clouds sit naturally.
    m.time += 1;
    input.endFrame();
    return;
  }

  if (input.justPressed(KEYS.pause) && m.screen !== SCREENS.TITLE) {
    state.paused = !state.paused;
  }

  if (state.paused) {
    if (input.justPressed(KEYS.rematch) && m.screen !== SCREENS.TITLE) {
      state.paused = false;
      startMatch(m, m.mode);
    }
    input.endFrame();
    return;
  }

  if (m.screen === SCREENS.TITLE) {
    if (input.justPressed(KEYS.confirm) || input.justPressed(KEYS.cpu)) {
      sounds.ensure();
      sounds.play('select');
      startMatch(m, input.justPressed(KEYS.cpu) ? 'cpu' : 'versus');
    } else if (input.clickConsumed()) {
      for (const b of state.buttons) {
        if (input.mouse.x >= b.x && input.mouse.x <= b.x + b.w && input.mouse.y >= b.y && input.mouse.y <= b.y + b.h) {
          sounds.ensure();
          sounds.play('select');
          startMatch(m, b.id);
          break;
        }
      }
    }
    // Idle spar behind the title: the fighters stand their ground.
    stepMatch(m, null, input, sounds);
    input.endFrame();
    return;
  }

  if (m.phase === 'matchEnd') {
    if (input.justPressed(KEYS.rematch)) {
      sounds.play('select');
      startMatch(m, m.mode);
    } else if (input.justPressed(KEYS.confirm)) {
      resetToTitle(m);
    }
    stepMatch(m, null, input, sounds);
    input.endFrame();
    return;
  }

  if (input.justPressed(KEYS.rematch)) {
    sounds.play('select');
    startMatch(m, m.mode);
    input.endFrame();
    return;
  }

  const pad1 = input.pad(KEYS.p1);
  stepMatch(m, pad1, input, sounds);
  input.endFrame();
}

requestAnimationFrame(frame);

// A handle for automated play-testing (read-only state inspection).
window.__match = state.match;
window.__state = state;

// Screenshot scenes: two frames in, the canvas holds the staged moment.
if (state.shotMode) {
  requestAnimationFrame(() => requestAnimationFrame(() => {
    drawGame(ctx, state.match, state);
    window.__shotReady = true;
  }));
}
