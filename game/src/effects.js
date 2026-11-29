// Gearstorm Clash — particles, hit sparks and projectiles.
// One clear job: everything that flies, flashes or bursts, and the
// collision test between an attack and a body.

import { GROUND_Y, MOVES } from './config.js';
import { mulberry32 } from './rng.js';

export function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export class Particles {
  constructor() {
    this.list = [];
  }

  spark(x, y, color, count, rng) {
    for (let i = 0; i < count; i++) {
      const a = rng() * Math.PI * 2;
      const sp = 2 + rng() * 6;
      this.list.push({
        kind: 'spark', x, y,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1,
        life: 14 + Math.floor(rng() * 10), maxLife: 24,
        color, size: 2 + rng() * 3,
      });
    }
  }

  dust(x, y, count, rng) {
    for (let i = 0; i < count; i++) {
      this.list.push({
        kind: 'dust', x: x + (rng() - 0.5) * 30, y,
        vx: (rng() - 0.5) * 2, vy: -rng() * 1.5,
        life: 12 + Math.floor(rng() * 10), maxLife: 22,
        color: '#b09a7a', size: 3 + rng() * 4,
      });
    }
  }

  ring(x, y, color, rng) {
    this.list.push({ kind: 'ring', x, y, vx: 0, vy: 0, life: 18, maxLife: 18, color, size: 6 });
  }

  update() {
    for (const p of this.list) {
      p.x += p.vx; p.y += p.vy;
      if (p.kind === 'spark') p.vy += 0.25;
      if (p.kind === 'ring') p.size += 6;
      p.life--;
    }
    this.list = this.list.filter((p) => p.life > 0 && p.y < GROUND_Y + 40);
  }
}

export class Projectiles {
  constructor() {
    this.list = [];
  }

  spawn(owner, name) {
    const move = MOVES[name];
    const front = owner.x + (owner.facing * owner.width) / 2;
    this.list.push({
      owner, name, move,
      x: front + owner.facing * 20,
      y: GROUND_Y - owner.height * 0.62,
      vx: owner.facing * move.speed,
      radius: name === 'super' ? 26 : 14,
      dead: false,
    });
  }

  // Move projectiles and test hits against `foe`. Returns 'hit' | 'blocked'
  // | 'ko' | null and fills `events` with what happened.
  update(foe, particles, rng) {
    let result = null;
    for (const p of this.list) {
      p.x += p.vx;
      // Trail sparkle.
      if (Math.floor(p.x) % 3 === 0) {
        particles.list.push({
          kind: 'spark', x: p.x, y: p.y + (rng() - 0.5) * 20,
          vx: -p.vx * 0.2, vy: (rng() - 0.5) * 2,
          life: 8, maxLife: 8,
          color: p.name === 'super' ? '#b78cff' : p.owner.def.accent,
          size: 2,
        });
      }
      const box = { x: p.x - p.radius, y: p.y - p.radius, w: p.radius * 2, h: p.radius * 2 };
      if (boxesOverlap(box, foe.bodyBox())) {
        const blocked = foe.isBlocking() && foe.facing !== Math.sign(p.vx);
        result = foe.takeHit(p.move, p.owner, blocked);
        particles.spark(p.x, p.y, blocked ? '#9fd8ff' : '#ffd23e', blocked ? 8 : 16, rng);
        p.dead = true;
      }
      if (p.x < -60 || p.x > 1340) p.dead = true;
    }
    this.list = this.list.filter((p) => !p.dead);
    return result;
  }
}

// A fixed-seed RNG shared by cosmetic effects in screenshot mode so the
// renders are reproducible; live play uses a time-based seed.
export function makeRng(seed) {
  return mulberry32(seed == null ? (Date.now() % 2147483647) : seed);
}
