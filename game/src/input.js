// Aether Brawl — keyboard and mouse input for two fighters sharing one
// keyboard, plus the menu keys. Keys are tracked by code so layouts do not
// matter, and every press is also offered as a one-frame "just pressed" edge.

import { KEYS } from './config.js';

export class Input {
  constructor() {
    this.down = new Set();
    this.pressed = new Set(); // edges, cleared once per frame by the loop
    this.mouse = { x: 0, y: 0, clicked: false };
    this.onKey = (event) => {
      if (event.repeat) return;
      this.down.add(event.code);
      this.pressed.add(event.code);
      if (GAME_KEYS.has(event.code)) event.preventDefault();
    };
    this.onKeyUp = (event) => this.down.delete(event.code);
    this.onMouseMove = (event) => {
      const rect = event.target.getBoundingClientRect();
      this.mouse.x = ((event.clientX - rect.left) / rect.width) * 1280;
      this.mouse.y = ((event.clientY - rect.top) / rect.height) * 720;
    };
    this.onMouseDown = (event) => {
      this.onMouseMove(event);
      this.mouse.clicked = true;
    };
    this.onBlur = () => {
      this.down.clear();
    };
  }

  attach(canvas) {
    window.addEventListener('keydown', this.onKey);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur);
    canvas.addEventListener('mousemove', this.onMouseMove);
    canvas.addEventListener('mousedown', this.onMouseDown);
  }

  held(code) {
    return this.down.has(code);
  }

  justPressed(code) {
    return this.pressed.has(code);
  }

  // Read one fighter's pad: -1/0/1 movement plus action edges.
  pad(map) {
    const left = this.held(map.left) ? -1 : 0;
    const right = this.held(map.right) ? 1 : 0;
    return {
      move: left + right,
      jump: this.justPressed(map.jump),
      block: this.held(map.block),
      punch: this.justPressed(map.punch),
      kick: this.justPressed(map.kick),
      special: this.justPressed(map.special),
    };
  }

  clickConsumed() {
    const clicked = this.mouse.clicked;
    this.mouse.clicked = false;
    return clicked;
  }

  endFrame() {
    this.pressed.clear();
  }
}

// Keys the game claims so the page never scrolls while fighting.
const GAME_KEYS = new Set([
  ...Object.values(KEYS.p1),
  ...Object.values(KEYS.p2),
  KEYS.pause,
  KEYS.mute,
  KEYS.rematch,
  KEYS.cpu,
  KEYS.confirm,
  'Space',
]);
