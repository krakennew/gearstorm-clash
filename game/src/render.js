// Gearstorm Clash — drawing the fighters, HUD and banners.
// One clear job: turn game state into pixels. Fighters are drawn
// procedurally from their definition (silhouette, palette, pose), so
// BRASS the clockwork knight and VOLTA the storm monk read at a glance.

import { VIEW_W, VIEW_H, GROUND_Y, MOVES } from './config.js';
import { STATE } from './fighter.js';

// ---- fighters -------------------------------------------------------

function drawBrass(ctx, f) {
  const d = f.def;
  const dir = f.facing;
  const crouch = f.crouching ? 0.78 : 1;
  const h = d.height * crouch;
  const top = GROUND_Y - h;
  const cx = f.x;
  const lean = f.state === STATE.HIT ? -dir * 10 : f.state === STATE.WALK ? dir * 4 : 0;
  const flash = f.flash > 0;

  ctx.save();
  ctx.translate(cx + lean, 0);
  if (dir === -1) ctx.scale(-1, 1);

  const body = flash ? '#ffffff' : d.body;
  const dark = flash ? '#dddddd' : d.dark;
  const trim = flash ? '#ffffff' : d.trim;

  // Back leg, front leg (armoured boots).
  ctx.fillStyle = dark;
  ctx.fillRect(-16, top + h - 26, 14, 26);
  ctx.fillRect(4, top + h - 26, 14, 26);
  ctx.fillStyle = trim;
  ctx.fillRect(-16, top + h - 8, 14, 5);
  ctx.fillRect(4, top + h - 8, 14, 5);

  // Torso: broad brass breastplate with a gear emblem.
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.roundRect(-26, top + 34, 52, h - 58, 8);
  ctx.fill();
  ctx.strokeStyle = dark;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = trim;
  ctx.beginPath();
  ctx.arc(0, top + 58, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = dark;
  ctx.beginPath();
  ctx.arc(0, top + 58, 5, 0, Math.PI * 2);
  ctx.fill();

  // Pauldrons.
  ctx.fillStyle = dark;
  ctx.beginPath();
  ctx.arc(-26, top + 40, 13, 0, Math.PI * 2);
  ctx.arc(26, top + 40, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = trim;
  ctx.beginPath();
  ctx.arc(-26, top + 40, 5, 0, Math.PI * 2);
  ctx.arc(26, top + 40, 5, 0, Math.PI * 2);
  ctx.fill();

  // Arms depend on the pose.
  const armY = top + 44;
  if (f.state === STATE.JAB || f.state === STATE.SUPER) {
    // Punch extended forward.
    ctx.fillStyle = body;
    ctx.fillRect(20, armY - 6, 44, 13);
    ctx.fillStyle = dark;
    ctx.fillRect(58, armY - 9, 14, 19);
  } else if (f.state === STATE.SWEEP) {
    ctx.fillStyle = body;
    ctx.fillRect(-34, armY + 26, 52, 12);
  } else if (f.state === STATE.UPPERCUT) {
    ctx.fillStyle = body;
    ctx.fillRect(18, armY - 46, 13, 48);
    ctx.fillStyle = dark;
    ctx.fillRect(16, armY - 56, 17, 14);
  } else if (f.state === STATE.PROJECTILE) {
    ctx.fillStyle = body;
    ctx.fillRect(18, armY - 4, 34, 12);
    ctx.fillStyle = d.accent;
    ctx.beginPath();
    ctx.arc(58, armY + 2, 9, 0, Math.PI * 2);
    ctx.fill();
  } else if (f.state === STATE.BLOCK) {
    // Guard up, forearms crossed.
    ctx.fillStyle = dark;
    ctx.fillRect(20, armY - 8, 12, 40);
    ctx.fillRect(30, armY - 2, 12, 34);
  } else {
    // Idle / walk guard.
    ctx.fillStyle = body;
    ctx.fillRect(22, armY, 12, 34);
    ctx.fillRect(-34, armY + 4, 12, 30);
  }

  // Helmet: round brass helm with a gear crest and glowing visor slit.
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.arc(0, top + 18, 19, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = dark;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = trim;
  for (let i = -1; i <= 1; i++) {
    ctx.fillRect(i * 7 - 2, top - 6, 4, 10);
  }
  ctx.fillStyle = flash ? '#ffffff' : '#ffe9a8';
  ctx.fillRect(2, top + 13, 15, 5);

  // Sweep leg extended.
  if (f.state === STATE.SWEEP) {
    ctx.fillStyle = dark;
    ctx.fillRect(6, top + h - 18, 58, 12);
  }
  ctx.restore();
}

function drawVolta(ctx, f) {
  const d = f.def;
  const dir = f.facing;
  const crouch = f.crouching ? 0.8 : 1;
  const h = d.height * crouch;
  const top = GROUND_Y - h;
  const lean = f.state === STATE.HIT ? -dir * 12 : f.state === STATE.WALK ? dir * 5 : 0;
  const flash = f.flash > 0;
  const bob = f.state === STATE.IDLE ? Math.sin(f.stateFrame * 0.08) * 2 : 0;

  ctx.save();
  ctx.translate(f.x + lean, bob);
  if (dir === -1) ctx.scale(-1, 1);

  const body = flash ? '#ffffff' : d.body;
  const dark = flash ? '#dddddd' : d.dark;
  const trim = flash ? '#ffffff' : d.trim;

  // Robe: a slim, flared silhouette.
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(-20, top + 36);
  ctx.lineTo(20, top + 36);
  ctx.lineTo(30, top + h - 4);
  ctx.lineTo(-30, top + h - 4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = dark;
  ctx.lineWidth = 2;
  ctx.stroke();
  // Lightning trim down the robe.
  ctx.strokeStyle = trim;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, top + 44);
  ctx.lineTo(-6, top + 62);
  ctx.lineTo(4, top + 76);
  ctx.lineTo(-4, top + 96);
  ctx.lineTo(2, top + 112);
  ctx.stroke();

  // Sash.
  ctx.fillStyle = d.accent;
  ctx.fillRect(-22, top + 66, 44, 6);

  // Arms.
  const armY = top + 46;
  if (f.state === STATE.JAB) {
    ctx.fillStyle = body;
    ctx.fillRect(16, armY - 5, 46, 11);
    ctx.fillStyle = d.skin;
    ctx.beginPath();
    ctx.arc(66, armY, 7, 0, Math.PI * 2);
    ctx.fill();
  } else if (f.state === STATE.SWEEP) {
    ctx.fillStyle = body;
    ctx.fillRect(-30, armY + 30, 56, 10);
  } else if (f.state === STATE.UPPERCUT) {
    ctx.fillStyle = body;
    ctx.fillRect(16, armY - 48, 11, 50);
    ctx.fillStyle = d.skin;
    ctx.beginPath();
    ctx.arc(21, armY - 52, 7, 0, Math.PI * 2);
    ctx.fill();
    // Crackling fist.
    ctx.strokeStyle = '#fff6a8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(14, armY - 58);
    ctx.lineTo(26, armY - 66);
    ctx.lineTo(18, armY - 72);
    ctx.stroke();
  } else if (f.state === STATE.PROJECTILE || f.state === STATE.SUPER) {
    ctx.fillStyle = body;
    ctx.fillRect(16, armY - 4, 32, 11);
    ctx.fillStyle = f.state === STATE.SUPER ? '#b78cff' : d.accent;
    ctx.beginPath();
    ctx.arc(56, armY + 2, 9, 0, Math.PI * 2);
    ctx.fill();
  } else if (f.state === STATE.BLOCK) {
    ctx.fillStyle = body;
    ctx.fillRect(18, armY - 6, 10, 36);
    ctx.fillRect(28, armY, 10, 30);
  } else {
    ctx.fillStyle = body;
    ctx.fillRect(18, armY, 10, 32);
    ctx.fillRect(-28, armY + 4, 10, 28);
  }

  // Hooded head with a glowing storm eye.
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(-16, top + 34);
  ctx.quadraticCurveTo(-20, top - 4, 0, top - 2);
  ctx.quadraticCurveTo(20, top - 4, 16, top + 34);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = dark;
  ctx.beginPath();
  ctx.arc(0, top + 18, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = flash ? '#ffffff' : '#8ef1ff';
  ctx.fillRect(2, top + 14, 12, 4);

  // Sweep leg.
  if (f.state === STATE.SWEEP) {
    ctx.fillStyle = dark;
    ctx.fillRect(4, top + h - 14, 56, 10);
  }
  ctx.restore();
}

export function drawFighter(ctx, f) {
  if (f.state === STATE.KO) {
    // Lying flat on the floor.
    ctx.save();
    ctx.translate(f.x, GROUND_Y);
    const body = f.flash > 0 ? '#ffffff' : f.def.body;
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.roundRect(-f.width, -18, f.width * 2, 18, 8);
    ctx.fill();
    ctx.fillStyle = f.def.dark;
    ctx.beginPath();
    ctx.arc(f.facing * (f.width + 6), -12, 12, 0, Math.PI * 2);
    ctx.fill();
    // Dizzy stars.
    ctx.fillStyle = '#ffe9a8';
    for (let i = 0; i < 3; i++) {
      const a = i * 2.1 + 0.6;
      ctx.beginPath();
      ctx.arc(f.x + f.facing * (f.width + 6) + Math.cos(a) * 22, GROUND_Y - 34 + Math.sin(a) * 8, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }
  if (f.def.id === 'brass') drawBrass(ctx, f);
  else drawVolta(ctx, f);
}

// ---- effects, projectiles, HUD --------------------------------------

export function drawParticles(ctx, particles) {
  for (const p of particles.list) {
    const alpha = Math.max(0, p.life / p.maxLife);
    ctx.globalAlpha = alpha;
    if (p.kind === 'ring') {
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.stroke();
    } else if (p.kind === 'spark') {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      // Star cross for the hit spark.
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(p.x - p.size * 2, p.y);
      ctx.lineTo(p.x + p.size * 2, p.y);
      ctx.moveTo(p.x, p.y - p.size * 2);
      ctx.lineTo(p.x, p.y + p.size * 2);
      ctx.stroke();
    } else {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}

export function drawProjectiles(ctx, projectiles, t) {
  for (const p of projectiles.list) {
    const big = p.name === 'super';
    const color = big ? '#b78cff' : p.owner.def.accent;
    const glow = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, p.radius * 2.2);
    glow.addColorStop(0, '#ffffff');
    glow.addColorStop(0.35, color);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius * 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius * 0.45, 0, Math.PI * 2);
    ctx.fill();
    if (big) {
      ctx.strokeStyle = 'rgba(255,255,255,0.8)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius + Math.sin(t * 0.5) * 4, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
}

function bar(ctx, x, y, w, h, frac, fill, back) {
  ctx.fillStyle = back;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, Math.max(0, w * frac), h);
  ctx.strokeStyle = 'rgba(0,0,0,0.6)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
}

export function drawHUD(ctx, p1, p2, timer, round, phase) {
  const top = 18;
  const barW = 470;
  const barH = 22;
  // Health bars (P1 drains right-to-left from the centre, P2 the mirror).
  bar(ctx, 40, top, barW, barH, p1.hp / 100, p1.hp > 30 ? '#ffcf3d' : '#ff4b2e', '#3a0d0d');
  bar(ctx, VIEW_W - 40 - barW, top, barW, barH, p2.hp / 100, p2.hp > 30 ? '#ffcf3d' : '#ff4b2e', '#3a0d0d');
  // Super meters beneath.
  bar(ctx, 40, top + barH + 5, barW, 8, p1.meter / 100, '#7fe7ff', '#12222e');
  bar(ctx, VIEW_W - 40 - barW, top + barH + 5, barW, 8, p2.meter / 100, '#c9a6ff', '#1c142e');

  // Names and round pips.
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd97a';
  ctx.fillText('P1 · BRASS', 40, top + barH + 34);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#8ef1ff';
  ctx.fillText('VOLTA · P2', VIEW_W - 40, top + barH + 34);

  for (let i = 0; i < 2; i++) {
    ctx.fillStyle = i < p1.roundsWon ? '#ffd23e' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(520 + i * 22, top + 11, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = i < p2.roundsWon ? '#ffd23e' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(VIEW_W - 520 - i * 22, top + 11, 7, 0, Math.PI * 2);
    ctx.fill();
  }

  // Timer in the middle.
  ctx.fillStyle = '#1c142e';
  ctx.beginPath();
  ctx.arc(VIEW_W / 2, top + 12, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffd97a';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(Math.max(0, Math.ceil(timer))), VIEW_W / 2, top + 21);

  // Controls hint along the bottom.
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.textAlign = 'left';
  ctx.fillText('P1: A/D move · W jump · S block · F jab · G sweep · W+F uppercut · S+F bolt · F+G super (full meter)', 40, VIEW_H - 12);
  ctx.textAlign = 'right';
  ctx.fillText('P2: ←/→ move · ↑ jump · ↓ block · K jab · L sweep · ↑+K uppercut · ↓+K bolt · K+L super', VIEW_W - 40, VIEW_H - 12);
}

export function drawBanner(ctx, lines) {
  // lines: [{ text, size, color, y }] — centred, with a dark ribbon.
  ctx.save();
  ctx.textAlign = 'center';
  for (const line of lines) {
    ctx.font = `bold ${line.size}px system-ui, sans-serif`;
    const w = ctx.measureText(line.text).width + 60;
    ctx.fillStyle = 'rgba(10, 8, 20, 0.72)';
    ctx.fillRect(VIEW_W / 2 - w / 2, line.y - line.size * 0.75, w, line.size * 1.15);
    ctx.fillStyle = line.color;
    ctx.fillText(line.text, VIEW_W / 2, line.y);
  }
  ctx.restore();
}

export function drawCombo(ctx, count, x, y) {
  if (count < 2) return;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillStyle = '#ffd23e';
  ctx.strokeStyle = 'rgba(0,0,0,0.7)';
  ctx.lineWidth = 4;
  ctx.strokeText(`${count} HITS!`, x, y);
  ctx.fillText(`${count} HITS!`, x, y);
  ctx.restore();
}
