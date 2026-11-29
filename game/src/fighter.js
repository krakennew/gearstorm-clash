// Gearstorm Clash — the fighter: state machine, moves and hitboxes.
// One clear job: what a fighter IS and how it fights. Rendering lives
// in render.js; the match (rounds, timer) lives in main.js.

import { GROUND_Y, GRAVITY, MOVES, FIGHTERS } from './config.js';

// States a fighter can be in. Attack states carry their move name.
export const STATE = {
  IDLE: 'idle', WALK: 'walk', JUMP: 'jump', BLOCK: 'block',
  JAB: 'jab', SWEEP: 'sweep', UPPERCUT: 'uppercut',
  PROJECTILE: 'projectile', SUPER: 'super',
  HIT: 'hit', BLOCKSTUN: 'blockstun', KO: 'ko', WIN: 'win',
};

const ATTACK_STATE = { jab: STATE.JAB, sweep: STATE.SWEEP, uppercut: STATE.UPPERCUT, projectile: STATE.PROJECTILE, super: STATE.SUPER };

export class Fighter {
  constructor(defId, x, facing) {
    this.def = FIGHTERS[defId];
    this.x = x;
    this.y = GROUND_Y;
    this.vx = 0;
    this.vy = 0;
    this.facing = facing; // +1 faces right, -1 faces left
    this.state = STATE.IDLE;
    this.stateFrame = 0; // frames spent in the current state
    this.hp = 100;
    this.meter = 0;
    this.roundsWon = 0;
    this.onGround = true;
    this.move = null; // active MOVES entry while attacking
    this.hasHit = false; // this attack already connected once
    this.flash = 0; // white hit-flash frames left
    this.launched = false;
  }

  get width() { return this.def.width; }
  get height() { return this.def.height; }
  get crouching() { return this.state === STATE.BLOCK || this.state === STATE.SWEEP; }
  get busy() {
    return [STATE.JAB, STATE.SWEEP, STATE.UPPERCUT, STATE.PROJECTILE, STATE.SUPER, STATE.HIT, STATE.BLOCKSTUN, STATE.KO].includes(this.state);
  }
  get attacking() {
    return [STATE.JAB, STATE.SWEEP, STATE.UPPERCUT, STATE.PROJECTILE, STATE.SUPER].includes(this.state);
  }

  reset(x, facing) {
    this.x = x; this.y = GROUND_Y;
    this.vx = 0; this.vy = 0;
    this.facing = facing;
    this.state = STATE.IDLE; this.stateFrame = 0;
    this.hp = 100; this.meter = 0;
    this.onGround = true; this.move = null;
    this.hasHit = false; this.flash = 0; this.launched = false;
  }

  setState(state, move = null) {
    this.state = state;
    this.stateFrame = 0;
    this.move = move;
    this.hasHit = false;
  }

  startAttack(name) {
    const move = MOVES[name];
    if (name === 'projectile' || name === 'super') {
      if (this.meter < move.meterCost) return false;
      this.meter -= move.meterCost;
    }
    this.setState(ATTACK_STATE[name], move);
    if (name === 'uppercut') { this.vy = -9; this.onGround = false; }
    return true;
  }

  takeHit(move, attacker, blocked) {
    if (blocked) {
      this.hp = Math.max(1, this.hp - 1); // chip damage, never a chip KO
      this.meter = Math.min(100, this.meter + 3);
      this.setState(STATE.BLOCKSTUN);
      this.stateFrame = 0;
      this._stun = move.blockstun;
      return 'blocked';
    }
    this.hp = Math.max(0, this.hp - move.damage);
    this.meter = Math.min(100, this.meter + 4);
    attacker.meter = Math.min(100, attacker.meter + move.meterGain);
    this.flash = 6;
    this.setState(STATE.HIT);
    this._stun = move.hitstun;
    if (move.launch) { this.vy = move.launch; this.onGround = false; this.launched = true; }
    // Pushback away from the attacker.
    this.vx = (this.x >= attacker.x ? 1 : -1) * (move.damage >= 10 ? 5 : 3);
    return this.hp <= 0 ? 'ko' : 'hit';
  }

  // One fixed step. `input` is the player's state object (or null when
  // the fighter is controlled by the CPU demo), `foe` the other fighter.
  // Returns an event string for the match ('projectile' | 'super' | null)
  // when the fighter's attack spawns one.
  update(input, foe) {
    this.stateFrame++;
    if (this.flash > 0) this.flash--;
    const move = this.move;

    // Attack timeline: startup -> active (may hit) -> recovery -> idle.
    if (this.attacking && move) {
      const total = move.startup + move.active + move.recovery;
      if (this.stateFrame >= total) {
        this.setState(STATE.IDLE);
        this.vx = 0;
      } else if (this.state === STATE.PROJECTILE || this.state === STATE.SUPER) {
        if (this.stateFrame === move.startup) {
          const name = this.state === STATE.SUPER ? 'super' : 'projectile';
          this.setState(STATE.IDLE);
          return name;
        }
      }
      // Attacks root the fighter, except the uppercut's hop.
      if (this.state !== STATE.UPPERCUT) this.vx = 0;
    } else if (this.state === STATE.HIT || this.state === STATE.BLOCKSTUN) {
      if (this.stateFrame >= (this._stun || 10)) {
        this.setState(STATE.IDLE);
        this.vx = 0;
      }
    } else if (this.state === STATE.KO || this.state === STATE.WIN) {
      // Down or celebrating: nothing to do.
    } else if (input) {
      // Free states: idle / walk / jump / block.
      if (!this.onGround) {
        this.state = STATE.JUMP;
      } else if (input.block) {
        this.setStateIf(STATE.BLOCK);
        this.vx = 0;
      } else if (input.move !== 0) {
        this.state = STATE.WALK;
        this.vx = input.move * this.def.walk;
      } else {
        this.state = STATE.IDLE;
        this.vx = 0;
      }

      if (this.onGround && input.jump && this.state !== STATE.BLOCK) {
        this.vy = this.def.jump;
        this.onGround = false;
        this.state = STATE.JUMP;
      }
      if (this.onGround && !this.busy) {
        if (input.super && this.meter >= MOVES.super.meterCost) this.startAttack('super');
        else if (input.upHeld && input.jab) this.startAttack('uppercut');
        else if (input.block && input.jab) this.startAttack('projectile');
        else if (input.jab) this.startAttack('jab');
        else if (input.sweep) this.startAttack('sweep');
      }
      // Air uppercut: jab while airborne.
      if (!this.onGround && input.jab && !this.busy) this.startAttack('uppercut');
    }

    // Facing: always turn toward the foe while free.
    if (!this.busy && foe) this.facing = foe.x >= this.x ? 1 : -1;

    // Physics.
    this.x += this.vx;
    if (!this.onGround) {
      this.vy += GRAVITY;
      this.y += this.vy;
      if (this.y >= GROUND_Y) {
        this.y = GROUND_Y; this.vy = 0; this.onGround = true;
        if (this.state === STATE.JUMP) this.setState(STATE.IDLE);
        this.launched = false;
      }
    }
    // Friction on the ground after a knockback.
    if (this.onGround && (this.state === STATE.HIT || this.state === STATE.BLOCKSTUN)) {
      this.vx *= 0.8;
      if (Math.abs(this.vx) < 0.2) this.vx = 0;
    }
    // Stage bounds.
    const half = this.width / 2;
    this.x = Math.max(40 + half, Math.min(1240 - half, this.x));
    // Fighters cannot pass through each other on the ground.
    if (foe && this.onGround && foe.onGround) {
      const minGap = (this.width + foe.width) / 2 - 6;
      const gap = foe.x - this.x;
      if (Math.abs(gap) < minGap) {
        const push = (minGap - Math.abs(gap)) / 2;
        const dir = gap >= 0 ? 1 : -1;
        this.x -= dir * push;
        foe.x += dir * push;
      }
    }
    return null;
  }

  setStateIf(state) {
    if (this.state !== state) this.setState(state);
  }

  // The attack's hitbox this frame, or null when it is not active.
  // Returns { x, y, w, h } in stage coordinates.
  attackBox() {
    if (!this.attacking || !this.move) return null;
    const m = this.move;
    const f = this.stateFrame;
    if (f < m.startup || f >= m.startup + m.active) return null;
    const reach = m.range;
    const front = this.x + (this.facing * this.width) / 2;
    const x0 = this.facing === 1 ? front : front - reach;
    const top = this.state === STATE.SWEEP ? GROUND_Y - 46 : GROUND_Y - this.height + 18;
    const h = this.state === STATE.UPPERCUT ? this.height + 26 : 52;
    return { x: x0, y: top, w: reach, h };
  }

  // Body box used to test whether an attack or projectile lands.
  bodyBox() {
    const h = this.crouching ? this.height * 0.72 : this.height;
    return {
      x: this.x - this.width / 2,
      y: GROUND_Y - h,
      w: this.width,
      h,
    };
  }

  isBlocking() {
    return this.state === STATE.BLOCK || this.state === STATE.BLOCKSTUN;
  }
}
