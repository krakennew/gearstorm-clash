// Gearstorm Clash — the match: rounds, timer, hit-stop, KO slow-mo,
// combos and the solo-demo CPU. One clear job: the rules of a fight.
// Rendering is delegated to stage.js / render.js.

import { VIEW_W, GROUND_Y, ROUND_TIME, MOVES } from './config.js';
import { Fighter, STATE } from './fighter.js';
import { Particles, Projectiles, boxesOverlap, makeRng } from './effects.js';
import { drawFighter, drawParticles, drawProjectiles, drawHUD, drawBanner, drawCombo } from './render.js';
import { drawStage } from './stage.js';

export const PHASE = {
  INTRO: 'intro', FIGHT: 'fight', KO: 'ko',
  ROUND_END: 'roundEnd', MATCH_END: 'matchEnd',
};

export class Match {
  constructor(sound) {
    this.sound = sound || null;
    this.rng = makeRng();
    this.p1 = new Fighter('brass', 460, 1);
    this.p2 = new Fighter('volta', 820, -1);
    this.particles = new Particles();
    this.projectiles = new Projectiles();
    this.phase = PHASE.INTRO;
    this.phaseFrame = 0;
    this.round = 1;
    this.timer = ROUND_TIME;
    this.timerFrame = 0;
    this.hitstop = 0;
    this.slowmo = 0;
    this.shake = 0;
    this.combo = 0;
    this.comboOwner = null;
    this.lastHitFrame = -999;
    this.frame = 0;
    this.winner = null;
    this.cpuP2 = false; // P2 driven by the demo CPU until a P2 key arrives
    this.cpuIdleFrames = 0;
  }

  resetRound() {
    this.p1.reset(460, 1);
    this.p2.reset(820, -1);
    this.projectiles = new Projectiles();
    this.particles = new Particles();
    this.phase = PHASE.INTRO;
    this.phaseFrame = 0;
    this.timer = ROUND_TIME;
    this.timerFrame = 0;
    this.hitstop = 0;
    this.slowmo = 0;
    this.combo = 0;
    this.comboOwner = null;
    this.winner = null;
  }

  resetMatch() {
    this.p1.roundsWon = 0;
    this.p2.roundsWon = 0;
    this.round = 1;
    this.resetRound();
  }

  _play(name) {
    if (this.sound && this.sound[name]) this.sound[name]();
  }

  // Resolve one attack's hitbox against the foe. Returns 'hit' | 'blocked'
  // | 'ko' | null.
  _resolveAttack(att, foe) {
    const box = att.attackBox();
    if (!box || att.hasHit) return null;
    if (!boxesOverlap(box, foe.bodyBox())) return null;
    att.hasHit = true;
    const blocked = foe.isBlocking() && foe.facing !== att.facing;
    const result = foe.takeHit(att.move, att, blocked);
    const hx = att.facing === 1 ? box.x + box.w : box.x;
    const hy = box.y + box.h / 2;
    if (blocked) {
      this.particles.spark(hx, hy, '#9fd8ff', 8, this.rng);
      this._play('block');
      this.hitstop = 3;
    } else {
      this.particles.spark(hx, hy, '#ffd23e', 16, this.rng);
      this.particles.ring(hx, hy, '#ffffff', this.rng);
      this._play(att.move === MOVES.uppercut ? 'uppercut' : att.move === MOVES.sweep ? 'sweep' : 'jab');
      this.hitstop = att.move.hitstop;
      this.shake = att.move.damage >= 10 ? 5 : 3;
      if (this.frame - this.lastHitFrame < 40 && this.comboOwner === att) this.combo++;
      else this.combo = 1;
      this.comboOwner = att;
      this.lastHitFrame = this.frame;
    }
    return result;
  }

  _endRound(winner, loser) {
    winner.roundsWon++;
    loser.setState(STATE.KO);
    winner.setState(STATE.WIN);
    this.winner = winner;
    this.phase = PHASE.KO;
    this.phaseFrame = 0;
    this.slowmo = 80;
    this._play('ko');
    this.shake = 8;
  }

  _finishRound() {
    if (this.p1.roundsWon >= 2 || this.p2.roundsWon >= 2) {
      this.phase = PHASE.MATCH_END;
    } else {
      this.round++;
      this.resetRound();
    }
    this.phaseFrame = 0;
  }

  // One fixed step (60fps). `in1` / `in2` are the players' input states
  // (null = no input this frame); `cpu` lets the demo drive P2.
  update(in1, in2) {
    this.frame++;
    this.phaseFrame++;

    // P2 CPU handover: no P2 input for ~4 seconds -> CPU plays P2.
    if (in2 === null) this.cpuIdleFrames++;
    else this.cpuIdleFrames = 0;
    if (this.cpuIdleFrames > 240) this.cpuP2 = true;

    // Hit-stop freezes the fighters but not the particles.
    if (this.hitstop > 0) {
      this.hitstop--;
      this.particles.update();
      return;
    }
    // KO slow-mo: the world crawls at quarter speed.
    if (this.slowmo > 0) {
      this.slowmo--;
      if (this.frame % 4 !== 0) {
        this.particles.update();
        return;
      }
    }
    if (this.shake > 0) this.shake--;

    if (this.phase === PHASE.INTRO) {
      if (this.phaseFrame === 1) this._play('round');
      if (this.phaseFrame >= 100) {
        this.phase = PHASE.FIGHT;
        this.phaseFrame = 0;
      }
      return;
    }
    if (this.phase === PHASE.KO) {
      this.particles.update();
      if (this.phaseFrame >= 110) {
        this.phase = PHASE.ROUND_END;
        this.phaseFrame = 0;
      }
      return;
    }
    if (this.phase === PHASE.ROUND_END) {
      this.particles.update();
      if (this.phaseFrame >= 110) this._finishRound();
      return;
    }
    if (this.phase === PHASE.MATCH_END) {
      this.particles.update();
      return;
    }

    // --- FIGHT phase ---
    this.timerFrame++;
    if (this.timerFrame >= 60) {
      this.timerFrame = 0;
      this.timer--;
      if (this.timer <= 0) {
        const winner = this.p1.hp >= this.p2.hp ? this.p1 : this.p2;
        const loser = winner === this.p1 ? this.p2 : this.p1;
        this._endRound(winner, loser);
        return;
      }
    }

    const input2 = this.cpuP2 ? cpuInput(this.p2, this.p1, this.rng, this.frame) : in2;
    const spawn1 = this.p1.update(in1, this.p2);
    const spawn2 = this.p2.update(input2, this.p1);
    if (spawn1) {
      this.projectiles.spawn(this.p1, spawn1);
      this._play(spawn1 === 'super' ? 'super' : 'projectile');
    }
    if (spawn2) {
      this.projectiles.spawn(this.p2, spawn2);
      this._play(spawn2 === 'super' ? 'super' : 'projectile');
    }

    // Melee hits.
    for (const [att, foe] of [[this.p1, this.p2], [this.p2, this.p1]]) {
      const result = this._resolveAttack(att, foe);
      if (result === 'ko') this._endRound(att, foe);
    }

    // Projectiles.
    for (const foe of [this.p2, this.p1]) {
      const result = this.projectiles.update(foe, this.particles, this.rng);
      if (result === 'ko') {
        const att = foe === this.p2 ? this.p1 : this.p2;
        this._endRound(att, foe);
      } else if (result === 'hit') {
        this.hitstop = 5;
        this.shake = 4;
      }
    }

    this.particles.update();
    if (this.frame - this.lastHitFrame > 40) this.combo = 0;
  }

  // ---- drawing ------------------------------------------------------

  render(ctx, t) {
    const shakeX = this.shake > 0 ? (this.rng() - 0.5) * this.shake : 0;
    const shakeY = this.shake > 0 ? (this.rng() - 0.5) * this.shake : 0;
    drawStage(ctx, t, shakeX, shakeY);
    drawProjectiles(ctx, this.projectiles, t);
    // The fighter further back (higher y) draws first — here both stand
    // on the same floor, so draw P2 first for a stable order.
    drawFighter(ctx, this.p2);
    drawFighter(ctx, this.p1);
    drawParticles(ctx, this.particles);
    drawHUD(ctx, this.p1, this.p2, this.timer, this.round, this.phase);

    if (this.combo >= 2 && this.comboOwner) {
      const x = this.comboOwner === this.p1 ? 320 : VIEW_W - 320;
      drawCombo(ctx, this.combo, x, 150);
    }

    if (this.phase === PHASE.INTRO) {
      const lines = this.phaseFrame < 55
        ? [{ text: `ROUND ${this.round}`, size: 54, color: '#ffd97a', y: 210 }]
        : [{ text: 'FIGHT!', size: 72, color: '#ff5a3c', y: 210 }];
      drawBanner(ctx, lines);
    } else if (this.phase === PHASE.KO || this.phase === PHASE.ROUND_END) {
      const lines = [
        { text: 'K.O.!', size: 84, color: '#ff5a3c', y: 200 },
        { text: `${this.winner.def.name} TAKES ROUND ${this.round}`, size: 30, color: '#ffffff', y: 250 },
      ];
      drawBanner(ctx, lines);
    } else if (this.phase === PHASE.MATCH_END) {
      const lines = [
        { text: `${this.winner.def.name} WINS!`, size: 64, color: '#ffd23e', y: 190 },
        { text: `${this.winner.def.title} — press R for a rematch`, size: 26, color: '#ffffff', y: 240 },
      ];
      drawBanner(ctx, lines);
    }
  }
}

// ---- solo-demo CPU --------------------------------------------------
// A simple opponent for P2 when nobody is pressing P2's keys. It walks
// into range, throws jabs and sweeps, blocks sometimes, and jumps out of
// a corner. It never replaces the two-player core: any P2 keypress hands
// control straight back to the human.
export function cpuInput(self, foe, rng, frame) {
  const gap = foe.x - self.x;
  const dist = Math.abs(gap);
  const dir = gap >= 0 ? 1 : -1;
  const toward = dir === 1;
  // Decide roughly every 14 frames and hold the plan between decisions,
  // so the CPU walks and guards in a readable way instead of jittering.
  if (!self._cpuPlan || frame - (self._cpuPlanAt || 0) >= 14) {
    const plan = {
      move: 0, toward: false, away: false,
      jump: false, upHeld: false, block: false,
      jab: false, sweep: false, super: false,
    };
    const r = rng();
    if (self.state !== STATE.HIT && self.state !== STATE.BLOCKSTUN) {
      if (dist > 130) {
        plan.move = toward ? 1 : -1;
        plan.toward = true;
        if (r < 0.06) plan.jump = true;
      } else if (dist > 80) {
        plan.move = toward ? 1 : -1;
        plan.toward = true;
        if (r < 0.25) plan.sweep = true;
      } else if (r < 0.45) plan.jab = true;
      else if (r < 0.6) plan.sweep = true;
      else if (r < 0.7) plan.block = true;
      else if (r < 0.78 && self.meter >= 25) { plan.block = true; plan.jab = true; }
      else if (r < 0.84) plan.upHeld = true;
      if (self.meter >= 100 && r < 0.3) { plan.jab = true; plan.sweep = true; plan.super = true; }
    }
    self._cpuPlan = plan;
    self._cpuPlanAt = frame;
  }
  // Edges (jab, sweep, jump) fire once per plan, then clear.
  const plan = self._cpuPlan;
  const out = { ...plan };
  plan.jab = false;
  plan.sweep = false;
  plan.jump = false;
  plan.super = false;
  return out;
}
