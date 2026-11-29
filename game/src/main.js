// Gearstorm Clash — boot and game loop.
// One clear job: start the canvas, run the fixed 60fps loop, wire the
// keyboard to the match, and render one deterministic frame when the
// page is opened with ?shot=<name> for screenshots.

import { VIEW_W, VIEW_H } from './config.js';
import { Match, PHASE } from './match.js';
import { Input, P1_KEYS, P2_KEYS } from './input.js';
import { SoundBank } from './audio.js';
import { setupShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW_W;
canvas.height = VIEW_H;

const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') || 20261129);

const sound = new SoundBank();
const match = shotName ? setupShot(shotName, seed) : new Match(sound);
const input = new Input();

// Any key unlocks audio (browsers require a gesture) and hands P2 back
// to the human if the demo CPU had taken over.
window.addEventListener('keydown', (e) => {
  sound.unlock();
  // Only P2's own keys hand P2 back to the human.
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyK', 'KeyL'].includes(e.code)) {
    match.cpuP2 = false;
    match.cpuIdleFrames = 0;
  }
});

if (shotName) {
  // Screenshot mode: one fixed frame, no loop, no timers.
  match.render(ctx, 12.5);
  document.title = `Gearstorm Clash — shot ${shotName}`;
} else {
  let last = performance.now();
  let acc = 0;
  const STEP = 1000 / 60;
  let t = 0;

  function frame(now) {
    acc += Math.min(100, now - last);
    last = now;
    while (acc >= STEP) {
      acc -= STEP;
      t += 1 / 60;
      const pressed = input.poll();
      const in1 = input.playerState(P1_KEYS, match.p1.facing, pressed);
      // P2 input counts only when a P2 key was actually pressed or held.
      const p2Active = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyK', 'KeyL']
        .some((c) => pressed.has(c) || input.held(c));
      const in2 = p2Active ? input.playerState(P2_KEYS, match.p2.facing, pressed) : null;
      if (pressed.has('KeyR') && match.phase === PHASE.MATCH_END) match.resetMatch();
      if (pressed.has('KeyM')) sound.enabled = !sound.enabled;
      match.update(in1, in2);
    }
    match.render(ctx, t);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
