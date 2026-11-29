// Aether Brawl — everything drawn: the night sky-island, the two fighters
// as procedural vector sprites, the HUD, and every screen. Canvas 2D only,
// no images, so the game needs no assets at all.

import { STAGE, VIEW } from './config.js';
import { bodyBox } from './fighters.js';
import { SCREENS } from './match.js';

export function drawGame(ctx, m, ui) {
  ctx.save();
  ctx.translate(m.shakeX || 0, m.shakeY || 0);
  drawSky(ctx, m);
  drawIsland(ctx, m);
  drawProjectiles(ctx, m);
  drawFighter(ctx, m.p2, m);
  drawFighter(ctx, m.p1, m);
  drawParticles(ctx, m);
  ctx.restore();
  drawHud(ctx, m);
  if (m.screen === SCREENS.TITLE) drawTitle(ctx, m, ui);
  else if (m.phase === 'intro' || m.phase === 'roundEnd' || m.phase === 'matchEnd') drawBanner(ctx, m);
  if (ui.paused) drawPaused(ctx);
  if (ui.flash > 0) {
    ctx.fillStyle = `rgba(255,255,255,${ui.flash * 0.05})`;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  }
}

function drawSky(ctx, m) {
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  sky.addColorStop(0, '#0b1030');
  sky.addColorStop(0.45, '#2b2a5e');
  sky.addColorStop(0.72, '#7a4a7d');
  sky.addColorStop(1, '#e08a5a');
  ctx.fillStyle = sky;
  ctx.fillRect(-20, -20, VIEW.width + 40, VIEW.height + 40);
  // Moon with a soft halo, low on the right, clear of the HUD.
  const halo = ctx.createRadialGradient(1120, 215, 10, 1120, 215, 130);
  halo.addColorStop(0, 'rgba(255,244,200,0.55)');
  halo.addColorStop(1, 'rgba(255,244,200,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(970, 65, 300, 300);
  ctx.fillStyle = '#fff6d8';
  ctx.beginPath();
  ctx.arc(1120, 215, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(214,190,140,0.5)';
  ctx.beginPath();
  ctx.arc(1104, 201, 10, 0, Math.PI * 2);
  ctx.arc(1136, 229, 7, 0, Math.PI * 2);
  ctx.arc(1128, 193, 5, 0, Math.PI * 2);
  ctx.fill();
  // Stars, twinkling on a slow sine.
  for (const s of m.stars) {
    const a = 0.35 + 0.55 * Math.abs(Math.sin(m.time / 55 + s.tw));
    ctx.fillStyle = `rgba(255,255,255,${a.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  // Drifting clouds, darker than the sky so they read as silhouettes.
  for (const c of m.clouds) {
    ctx.fillStyle = 'rgba(24,20,56,0.55)';
    ctx.beginPath();
    ctx.ellipse(c.x, c.y, 90 * c.s, 22 * c.s, 0, 0, Math.PI * 2);
    ctx.ellipse(c.x + 55 * c.s, c.y + 8 * c.s, 60 * c.s, 16 * c.s, 0, 0, Math.PI * 2);
    ctx.ellipse(c.x - 55 * c.s, c.y + 10 * c.s, 55 * c.s, 14 * c.s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Floating embers rising from the island.
  for (const e of m.embers) {
    ctx.fillStyle = `rgba(255,${170 + Math.floor(40 * Math.sin(e.ph))},90,0.75)`;
    ctx.beginPath();
    ctx.arc(e.x, e.y, e.s, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawIsland(ctx, m) {
  // The island: a grassy top, a rocky underside fading into the dusk.
  ctx.fillStyle = '#3f7d4e';
  ctx.beginPath();
  ctx.moveTo(40, STAGE.floorY);
  ctx.quadraticCurveTo(640, STAGE.floorY - 26, 1240, STAGE.floorY);
  ctx.lineTo(1240, STAGE.floorY + 16);
  ctx.lineTo(40, STAGE.floorY + 16);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#57a866';
  ctx.fillRect(40, STAGE.floorY - 4, 1200, 5);
  const rock = ctx.createLinearGradient(0, STAGE.floorY + 16, 0, VIEW.height);
  rock.addColorStop(0, '#5a4636');
  rock.addColorStop(1, '#241a2e');
  ctx.fillStyle = rock;
  ctx.beginPath();
  ctx.moveTo(40, STAGE.floorY + 16);
  ctx.lineTo(1240, STAGE.floorY + 16);
  ctx.lineTo(1150, 690);
  ctx.quadraticCurveTo(640, 716, 130, 690);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(300, STAGE.floorY + 30);
  ctx.lineTo(420, 690);
  ctx.moveTo(900, STAGE.floorY + 30);
  ctx.lineTo(820, 692);
  ctx.stroke();
  // Hanging lanterns, swaying gently.
  for (const l of m.lanterns) {
    const sway = Math.sin(m.time / 50 + l.ph) * 6;
    const x = l.x + sway;
    ctx.strokeStyle = 'rgba(20,16,40,0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(l.x, l.y - 34);
    ctx.lineTo(x, l.y);
    ctx.stroke();
    const glow = ctx.createRadialGradient(x, l.y + 8, 2, x, l.y + 8, 26);
    glow.addColorStop(0, l.hue === 'gold' ? 'rgba(255,196,90,0.85)' : 'rgba(190,150,255,0.85)');
    glow.addColorStop(1, 'rgba(255,196,90,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 26, l.y - 18, 52, 52);
    ctx.fillStyle = l.hue === 'gold' ? '#ffc45a' : '#b78cff';
    ctx.beginPath();
    ctx.ellipse(x, l.y + 8, 9, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2a1a3a';
    ctx.fillRect(x - 5, l.y - 6, 10, 4);
  }
}

function drawProjectiles(ctx, m) {
  for (const pr of m.projectiles) {
    const glow = ctx.createRadialGradient(pr.x + 17, pr.y + 15, 2, pr.x + 17, pr.y + 15, 34);
    glow.addColorStop(0, 'rgba(255,220,120,0.95)');
    glow.addColorStop(0.5, 'rgba(255,140,50,0.7)');
    glow.addColorStop(1, 'rgba(255,140,50,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(pr.x + 17, pr.y + 15, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff3d6';
    ctx.beginPath();
    ctx.ellipse(pr.x + 17, pr.y + 15, 15, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawParticles(ctx, m) {
  for (const p of m.particles) {
    const a = Math.max(0, p.life / p.max);
    if (p.ring) {
      ctx.strokeStyle = p.color;
      ctx.globalAlpha = a;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size + (p.max - p.life) * 4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
      continue;
    }
    ctx.globalAlpha = a;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * (0.5 + a * 0.5), 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

// ---- Fighters ------------------------------------------------------------
// Both are drawn from the same skeleton (crouch, lean, limb swing) so the
// animation stays coherent; the body plan differs: Nyx is a low, sleek
// panther on four legs with a tail, Sol a tall phoenix with wings.

function drawFighter(ctx, f, m) {
  const b = bodyBox(f);
  const cx = b.x + b.w / 2;
  const ground = STAGE.floorY;
  const dir = f.facing;
  const bob = f.state === 'walk' ? Math.sin(m.time / 6 + (f === m.p1 ? 0 : 2)) * 2 : 0;
  const lean = f.state === 'walk' ? dir * 6 : f.state === 'hit' ? -dir * 10 : 0;
  ctx.save();
  ctx.translate(cx, ground + bob);
  ctx.rotate((lean * Math.PI) / 180 / 6);
  if (f.flash > 0) ctx.globalAlpha = 0.65;
  if (f.state === 'ko') {
    // Fallen on the back, legs in the air.
    ctx.rotate(dir * 1.35);
    ctx.translate(0, -14);
  }
  if (f.def.id === 'nyx') drawNyx(ctx, f, dir, m);
  else drawSol(ctx, f, dir, m);
  ctx.restore();
  // Blocking guard shimmer.
  if (f.blocking) {
    ctx.strokeStyle = 'rgba(159,216,255,0.85)';
    ctx.lineWidth = 3;
    const gx = dir === 1 ? b.x + b.w - 4 : b.x + 4;
    ctx.beginPath();
    ctx.arc(gx, b.y + b.h * 0.55, 34, -Math.PI / 2.4, Math.PI / 2.4 * (dir === 1 ? 1 : -1) + (dir === 1 ? 0 : Math.PI));
    ctx.stroke();
  }
  // Attack arc: a visible sweep so the move's range reads on screen.
  const atk = f.attack;
  if (atk && atk.phase === 'active') {
    const reach = atk.kind === 'kick' ? 118 : atk.kind === 'special' ? 96 : 86;
    const ax = dir === 1 ? b.x + b.w : b.x - reach;
    const ay = b.y + b.h - 66;
    ctx.strokeStyle = atk.kind === 'special' ? f.def.body.light : 'rgba(255,255,255,0.75)';
    ctx.lineWidth = atk.kind === 'special' ? 7 : 5;
    ctx.beginPath();
    ctx.arc(dir === 1 ? ax : ax + reach, ay + 20, reach * 0.55, dir === 1 ? -1.1 : Math.PI - 1.1, dir === 1 ? 1.1 : Math.PI + 1.1);
    ctx.stroke();
  }
}

function drawNyx(ctx, f, dir, m) {
  const c = f.def.body;
  const crouch = f.state === 'block' ? 8 : f.state === 'punch' || f.state === 'kick' ? 4 : 0;
  const lunge = f.attack && f.attack.kind === 'special' ? 14 : 0;
  ctx.translate(dir * lunge, -crouch);
  // Tail, curved up behind.
  ctx.strokeStyle = c.dark;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-dir * 26, -46);
  ctx.quadraticCurveTo(-dir * 58, -58, -dir * 52, -88 + Math.sin(m.time / 9) * 5);
  ctx.stroke();
  ctx.strokeStyle = c.light;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-dir * 52, -88 + Math.sin(m.time / 9) * 5);
  ctx.quadraticCurveTo(-dir * 56, -96, -dir * 48, -100);
  ctx.stroke();
  // Hind leg, front leg.
  ctx.fillStyle = c.dark;
  roundRect(ctx, -dir * 20 - 8, -34, 16, 34, 7);
  roundRect(ctx, dir * 12 - 8, -34, 16, 34, 7);
  // Body: a long low ellipse.
  ctx.fillStyle = c.color;
  ctx.beginPath();
  ctx.ellipse(0, -52, 34, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = c.light;
  ctx.beginPath();
  ctx.ellipse(dir * 8, -42, 20, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  // Head with ears.
  ctx.fillStyle = c.color;
  ctx.beginPath();
  ctx.arc(dir * 30, -66, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(dir * 20, -78);
  ctx.lineTo(dir * 24, -94);
  ctx.lineTo(dir * 32, -79);
  ctx.closePath();
  ctx.moveTo(dir * 34, -79);
  ctx.lineTo(dir * 40, -93);
  ctx.lineTo(dir * 44, -77);
  ctx.closePath();
  ctx.fill();
  // Muzzle and glowing eye.
  ctx.fillStyle = c.dark;
  ctx.beginPath();
  ctx.ellipse(dir * 42, -60, 8, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d8ff5e';
  ctx.beginPath();
  ctx.arc(dir * 34, -70, 3.4, 0, Math.PI * 2);
  ctx.fill();
  // Violet shadow markings.
  ctx.strokeStyle = 'rgba(230,220,255,0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-14, -66);
  ctx.quadraticCurveTo(-4, -60, 4, -66);
  ctx.moveTo(-10, -48);
  ctx.quadraticCurveTo(0, -44, 10, -48);
  ctx.stroke();
  // Punching paw extended.
  if (f.attack && (f.attack.kind === 'punch' || f.attack.kind === 'special')) {
    ctx.strokeStyle = c.color;
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(dir * 26, -56);
    ctx.lineTo(dir * (f.attack.phase === 'active' ? 66 : 44), -58);
    ctx.stroke();
    ctx.fillStyle = c.light;
    ctx.beginPath();
    ctx.arc(dir * (f.attack.phase === 'active' ? 68 : 46), -58, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  // Kicking hind leg extended.
  if (f.attack && f.attack.kind === 'kick') {
    ctx.strokeStyle = c.dark;
    ctx.lineWidth = 12;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(dir * 10, -30);
    ctx.lineTo(dir * (f.attack.phase === 'active' ? 72 : 46), -44);
    ctx.stroke();
  }
}

function drawSol(ctx, f, dir, m) {
  const c = f.def.body;
  const flap = Math.sin(m.time / 7 + (f.state === 'jump' ? m.time / 2 : 0)) * 0.22;
  const crouch = f.state === 'block' ? 10 : 0;
  ctx.translate(0, -crouch);
  // Wings, swept back, flapping slowly.
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.rotate(side * (0.5 + flap * side));
    ctx.fillStyle = side === -1 ? c.dark : c.color;
    ctx.beginPath();
    ctx.moveTo(-dir * 6, -78);
    ctx.quadraticCurveTo(-dir * 46, -108, -dir * 58, -72);
    ctx.quadraticCurveTo(-dir * 34, -66, -dir * 6, -60);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // Tail feathers trailing down.
  ctx.strokeStyle = c.light;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(-dir * 10 + i * 6, -30);
    ctx.quadraticCurveTo(-dir * 18 + i * 8, -8, -dir * 12 + i * 10, 4 + Math.sin(m.time / 8 + i) * 3);
    ctx.stroke();
  }
  // Body: tall teardrop.
  ctx.fillStyle = c.color;
  ctx.beginPath();
  ctx.ellipse(0, -58, 20, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = c.light;
  ctx.beginPath();
  ctx.ellipse(dir * 4, -46, 11, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  // Head with crest and beak.
  ctx.fillStyle = c.color;
  ctx.beginPath();
  ctx.arc(dir * 8, -96, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ff5a2a';
  ctx.beginPath();
  ctx.moveTo(dir * 14, -100);
  ctx.lineTo(dir * 24, -88);
  ctx.lineTo(dir * 34, -96);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#ff5a2a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(dir * 2, -108);
  ctx.quadraticCurveTo(dir * 10, -122, dir * 20, -112);
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(dir * 12, -100, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a1a2e';
  ctx.beginPath();
  ctx.arc(dir * 13, -100, 1.6, 0, Math.PI * 2);
  ctx.fill();
  // Legs.
  ctx.strokeStyle = '#c85a12';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -26);
  ctx.lineTo(-8, 0);
  ctx.moveTo(8, -26);
  ctx.lineTo(10, 0);
  ctx.stroke();
  // Punching wing-arm extended.
  if (f.attack && f.attack.kind === 'punch') {
    ctx.strokeStyle = c.light;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(dir * 16, -62);
    ctx.lineTo(dir * (f.attack.phase === 'active' ? 62 : 40), -64);
    ctx.stroke();
  }
  // Kicking leg extended.
  if (f.attack && f.attack.kind === 'kick') {
    ctx.strokeStyle = '#c85a12';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(dir * 8, -24);
    ctx.lineTo(dir * (f.attack.phase === 'active' ? 70 : 44), -38);
    ctx.stroke();
  }
  // Special: both wings raised, charging a flare.
  if (f.attack && f.attack.kind === 'special') {
    const glow = ctx.createRadialGradient(dir * 30, -70, 2, dir * 30, -70, 30);
    glow.addColorStop(0, 'rgba(255,240,180,0.95)');
    glow.addColorStop(1, 'rgba(255,140,50,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(dir * 30, -70, 30, 0, Math.PI * 2);
    ctx.fill();
  }
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  ctx.fill();
}

// ---- HUD -----------------------------------------------------------------

function drawHud(ctx, m) {
  if (m.screen === SCREENS.TITLE) return;
  drawBar(ctx, 60, 30, 500, 24, m.p1, false);
  drawBar(ctx, 720, 30, 500, 24, m.p2, true);
  // Fighter names.
  ctx.textAlign = 'left';
  ctx.font = 'bold 20px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#fff';
  ctx.fillText('NYX — Shadow Panther', 60, 82);
  ctx.textAlign = 'right';
  ctx.fillText('SOL — Sun Phoenix', 1220, 82);
  // Round pips under the names.
  drawPips(ctx, 60, 100, m.p1.roundsWon, '#b7a6ff');
  drawPips(ctx, 1220, 100, m.p2.roundsWon, '#ffd9a0', true);
  // Timer in the middle.
  ctx.textAlign = 'center';
  ctx.font = 'bold 40px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#0b1030';
  ctx.beginPath();
  ctx.arc(640, 48, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = m.clock <= 600 ? '#ff6b6b' : '#fff';
  ctx.fillText(String(Math.ceil(m.clock / 60)), 640, 62);
  // Meter bars with labels.
  ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#ffe066';
  ctx.textAlign = 'left';
  ctx.fillText('METER', 60, 126);
  ctx.textAlign = 'right';
  ctx.fillText('METER', 1220, 126);
  drawMeter(ctx, 60, 132, 220, 10, m.p1, false);
  drawMeter(ctx, 1000, 132, 220, 10, m.p2, true);
  // Special ready glow.
  if (m.p1.meter >= 50) {
    ctx.fillStyle = '#ffe066';
    ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('SPECIAL READY  [H]', 290, 142);
  }
  if (m.p2.meter >= 50) {
    ctx.fillStyle = '#ffe066';
    ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('[ / ]  SPECIAL READY', 990, 142);
  }
  // Controls reminder at the foot, on a dark strip so it reads over the rock.
  ctx.fillStyle = 'rgba(8,10,32,0.55)';
  ctx.fillRect(0, 694, VIEW.width, 26);
  ctx.font = '13px "Trebuchet MS", sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.textAlign = 'center';
  ctx.fillText('P1: A/D move · W jump · S block · F punch · G kick · H special      P2: ←/→ move · ↑ jump · ↓ block · , punch · . kick · / special      P pause · M mute · R rematch', 640, 711);
}

function drawBar(ctx, x, y, w, h, f, flip) {
  ctx.fillStyle = 'rgba(8,10,32,0.75)';
  roundRect(ctx, x - 3, y - 3, w + 6, h + 6, 8);
  const frac = Math.max(0, f.health / 100);
  const grad = ctx.createLinearGradient(x, y, x + w, y);
  grad.addColorStop(0, f.health > 30 ? '#7dff8a' : '#ff5a5a');
  grad.addColorStop(1, f.health > 30 ? '#2ecc71' : '#c81e1e');
  ctx.fillStyle = '#3a2a3a';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = grad;
  if (flip) ctx.fillRect(x + w * (1 - frac), y, w * frac, h);
  else ctx.fillRect(x, y, w * frac, h);
  // Health ticks every 25.
  ctx.strokeStyle = 'rgba(8,10,32,0.6)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(x + (w * i) / 4, y);
    ctx.lineTo(x + (w * i) / 4, y + h);
    ctx.stroke();
  }
  // Ghost of recent damage.
  if (f.flash > 0) {
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(x, y, w, h);
  }
}

function drawMeter(ctx, x, y, w, h, f, flip) {
  ctx.fillStyle = 'rgba(8,10,32,0.75)';
  ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
  ctx.fillStyle = '#241a2e';
  ctx.fillRect(x, y, w, h);
  const frac = f.meter / 100;
  ctx.fillStyle = f.meter >= 50 ? '#ffe066' : '#8a7bd8';
  if (flip) ctx.fillRect(x + w * (1 - frac), y, w * frac, h);
  else ctx.fillRect(x, y, w * frac, h);
}

function drawPips(ctx, x, y, won, color, right) {
  for (let i = 0; i < 2; i++) {
    const px = right ? x - i * 26 : x + i * 26;
    ctx.beginPath();
    ctx.arc(px, y, 8, 0, Math.PI * 2);
    ctx.fillStyle = i < won ? color : 'rgba(255,255,255,0.25)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

// ---- Screens ---------------------------------------------------------------

function drawBanner(ctx, m) {
  const big = m.phase === 'matchEnd' ? 64 : 54;
  ctx.textAlign = 'center';
  ctx.font = `bold ${big}px "Trebuchet MS", sans-serif`;
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 18;
  ctx.fillStyle = m.phase === 'matchEnd' ? '#ffe066' : '#fff';
  ctx.fillText(m.banner, 640, 300);
  ctx.shadowBlur = 0;
  if (m.bannerSub) {
    ctx.font = 'bold 22px "Trebuchet MS", sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.fillText(m.bannerSub, 640, 340);
  }
  if (m.phase === 'matchEnd') {
    ctx.font = '18px "Trebuchet MS", sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.fillText('Press R for a rematch · Enter returns to the title', 640, 388);
  }
}

function drawTitle(ctx, m, ui) {
  ctx.fillStyle = 'rgba(8,10,32,0.45)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.font = 'bold 84px "Trebuchet MS", sans-serif';
  ctx.shadowColor = 'rgba(123,92,255,0.8)';
  ctx.shadowBlur = 26;
  ctx.fillStyle = '#fff';
  ctx.fillText('AETHER BRAWL', 640, 168);
  ctx.shadowBlur = 0;
  ctx.font = 'bold 24px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#ffd9a0';
  ctx.fillText('Nyx the Shadow Panther  ×  Sol the Sun Phoenix', 640, 208);
  ctx.font = '17px "Trebuchet MS", sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fillText('Two fighters, one floating island, best of three rounds.', 640, 242);
  // Mode buttons (clickable, and Enter / C work too).
  ui.buttons = [
    { id: 'versus', label: '2 PLAYERS — one keyboard', x: 440, y: 288, w: 400, h: 52, hint: 'Press Enter' },
    { id: 'cpu', label: 'VS CPU — fight Sol alone', x: 440, y: 372, w: 400, h: 52, hint: 'Press C' },
  ];
  for (const b of ui.buttons) {
    const hover = ui.mouse.x >= b.x && ui.mouse.x <= b.x + b.w && ui.mouse.y >= b.y && ui.mouse.y <= b.y + b.h;
    ctx.fillStyle = hover ? 'rgba(255,224,102,0.95)' : 'rgba(255,255,255,0.92)';
    roundRect(ctx, b.x, b.y, b.w, b.h, 10);
    ctx.fillStyle = '#241a2e';
    ctx.font = 'bold 20px "Trebuchet MS", sans-serif';
    ctx.fillText(b.label, 640, b.y + 32);
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.font = '14px "Trebuchet MS", sans-serif';
    ctx.fillText(b.hint, 640, b.y + b.h + 20);
  }
  // Controls card.
  ctx.fillStyle = 'rgba(8,10,32,0.6)';
  roundRect(ctx, 300, 470, 680, 150, 12);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 16px "Trebuchet MS", sans-serif';
  ctx.fillText('HOW TO PLAY', 640, 500);
  ctx.font = '15px "Trebuchet MS", sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.fillText('P1 (Nyx):  A / D move · W jump · S block · F punch · G kick · H Shadow Pounce', 640, 528);
  ctx.fillText('P2 (Sol):  ← / → move · ↑ jump · ↓ block · , punch · . kick · / Solar Flare', 640, 552);
  ctx.fillText('Punches are fast and short · kicks reach further and hurt more', 640, 580);
  ctx.fillText('Specials cost 50 meter — meter builds as you deal and take damage', 640, 604);
}

function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(8,10,32,0.6)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.font = 'bold 48px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#fff';
  ctx.fillText('PAUSED', 640, 340);
  ctx.font = '18px "Trebuchet MS", sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.fillText('Press P to resume · R for a rematch · M to mute', 640, 380);
}
