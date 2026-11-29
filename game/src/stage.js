// Gearstorm Clash — the stage: a clockwork yard at dusk.
// One clear job: draw the parallax background (sky, sun, distant gears,
// mid gears, floor) from a slow time value so the scene never fights
// the fighters standing on it.

import { VIEW_W, VIEW_H, GROUND_Y, STAGE } from './config.js';

function gear(ctx, x, y, r, teeth, rot, color, dark) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = color;
  ctx.strokeStyle = dark;
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < teeth; i++) {
    const a0 = (i / teeth) * Math.PI * 2;
    const a1 = a0 + (Math.PI * 2) / teeth / 2;
    const a2 = a0 + (Math.PI * 2) / teeth;
    const rOuter = r * 1.18;
    const rInner = r * 0.92;
    ctx.moveTo(Math.cos(a0) * rInner, Math.sin(a0) * rInner);
    ctx.lineTo(Math.cos(a0) * rOuter, Math.sin(a0) * rOuter);
    ctx.lineTo(Math.cos(a1) * rOuter, Math.sin(a1) * rOuter);
    ctx.lineTo(Math.cos(a1) * rInner, Math.sin(a1) * rInner);
    ctx.lineTo(Math.cos(a2) * rInner, Math.sin(a2) * rInner);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.55, 0, Math.PI * 2);
  ctx.fillStyle = dark;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.2, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

export function drawStage(ctx, t, shakeX, shakeY) {
  ctx.save();
  ctx.translate(shakeX, shakeY);

  // Dusk sky.
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  sky.addColorStop(0, STAGE.skyTop);
  sky.addColorStop(0.55, STAGE.skyMid);
  sky.addColorStop(1, STAGE.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(-20, -20, VIEW_W + 40, GROUND_Y + 20);

  // Low sun with a soft halo.
  const halo = ctx.createRadialGradient(STAGE.sunX, STAGE.sunY, 8, STAGE.sunX, STAGE.sunY, 150);
  halo.addColorStop(0, 'rgba(255, 214, 130, 0.85)');
  halo.addColorStop(0.4, 'rgba(255, 170, 80, 0.35)');
  halo.addColorStop(1, 'rgba(255, 170, 80, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(STAGE.sunX - 160, STAGE.sunY - 160, 320, 320);
  ctx.fillStyle = '#ffd682';
  ctx.beginPath();
  ctx.arc(STAGE.sunX, STAGE.sunY, STAGE.sunR, 0, Math.PI * 2);
  ctx.fill();

  // Distant skyline of chimneys and rooftops (slowest layer).
  ctx.fillStyle = '#241a33';
  const skyline = [0, 90, 150, 260, 330, 470, 560, 700, 790, 920, 1010, 1150, 1240];
  for (let i = 0; i < skyline.length; i++) {
    const x = skyline[i];
    const h = 60 + ((i * 37) % 70);
    ctx.fillRect(x, GROUND_Y - h, 62, h);
    if (i % 3 === 0) ctx.fillRect(x + 18, GROUND_Y - h - 26, 14, 26);
  }

  // Distant gears turning slowly (mid layer).
  gear(ctx, 210, 300, 46, 10, t * 0.12, '#3a2b4d', '#241a33');
  gear(ctx, 296, 330, 30, 8, -t * 0.18, '#3a2b4d', '#241a33');
  gear(ctx, 1060, 290, 58, 12, -t * 0.1, '#3a2b4d', '#241a33');
  gear(ctx, 1150, 336, 34, 8, t * 0.16, '#3a2b4d', '#241a33');

  // Near gears at the floor line (fastest layer, half-buried).
  gear(ctx, 120, GROUND_Y + 6, 40, 9, t * 0.3, '#54401f', '#2e2110');
  gear(ctx, 1180, GROUND_Y + 10, 48, 10, -t * 0.25, '#54401f', '#2e2110');

  // Floor: riveted plates with a centre line.
  const floor = ctx.createLinearGradient(0, GROUND_Y, 0, VIEW_H);
  floor.addColorStop(0, STAGE.floorTop);
  floor.addColorStop(1, STAGE.floorBottom);
  ctx.fillStyle = floor;
  ctx.fillRect(-20, GROUND_Y, VIEW_W + 40, VIEW_H - GROUND_Y);
  ctx.strokeStyle = 'rgba(255, 200, 120, 0.16)';
  ctx.lineWidth = 1;
  for (let x = 40; x < VIEW_W; x += 120) {
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y);
    ctx.lineTo(x - 18, VIEW_H);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255, 210, 120, 0.25)';
  ctx.fillRect(-20, GROUND_Y, VIEW_W + 40, 3);
  // Rivets.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  for (let x = 60; x < VIEW_W; x += 120) {
    ctx.beginPath();
    ctx.arc(x, GROUND_Y + 14, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}
