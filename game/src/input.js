// Gearstorm Clash — keyboard input for two players on one keyboard.
// One clear job: track which keys are down, and report fresh presses
// (edges) so a held key never re-triggers a move.
//
// P1: A/D move, W jump, S block/crouch, F jab, G sweep.
//       W+F uppercut, S+F projectile, F+G together = super (meter full).
// P2: arrows move/jump/block, K jab, L sweep.
//       Up+K uppercut, Down+K projectile, K+L together = super.

export const P1_KEYS = {
  left: 'KeyA', right: 'KeyD', up: 'KeyW', down: 'KeyS',
  jab: 'KeyF', sweep: 'KeyG',
};
export const P2_KEYS = {
  left: 'ArrowLeft', right: 'ArrowRight', up: 'ArrowUp', down: 'ArrowDown',
  jab: 'KeyK', sweep: 'KeyL',
};

export class Input {
  constructor() {
    this.down = new Set();
    this.pressed = new Set(); // keys pressed since last poll()
    this.anyKeyAt = 0; // frame of the last key event (for CPU handover)
    this._onDown = (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
      if (!this.down.has(e.code)) this.pressed.add(e.code);
      this.down.add(e.code);
      this.anyKeyAt = performance.now();
    };
    this._onUp = (e) => this.down.delete(e.code);
    window.addEventListener('keydown', this._onDown);
    window.addEventListener('keyup', this._onUp);
    window.addEventListener('blur', () => { this.down.clear(); this.pressed.clear(); });
  }

  // Call once per frame after reading: edges are consumed.
  poll() {
    const p = this.pressed;
    this.pressed = new Set();
    return p;
  }

  held(code) { return this.down.has(code); }

  // Per-player view: movement axis (-1, 0, 1), jump/block edges, attacks.
  // `facing` is +1 when the fighter faces right, -1 when left, so that
  // "toward" and "away" are relative to the opponent.
  playerState(keys, facing, pressed) {
    const toward = facing === 1 ? keys.right : keys.left;
    const away = facing === 1 ? keys.left : keys.right;
    return {
      move: (this.held(toward) ? 1 : 0) - (this.held(away) ? 1 : 0),
      toward: this.held(toward),
      away: this.held(away),
      jump: pressed.has(keys.up),
      upHeld: this.held(keys.up),
      block: this.held(keys.down) || this.held(away),
      jab: pressed.has(keys.jab),
      sweep: pressed.has(keys.sweep),
      super: pressed.has(keys.jab) && this.held(keys.sweep),
    };
  }
}
