// Gearstorm Clash — deterministic screenshot scenes.
// One clear job: pose the match into each of the four required shots
// from a fixed seed, so the screenshots are real renders of the game
// and reproduce exactly.
//
//   ?shot=start   face-off, full health, ROUND 1 banner
//   ?shot=play    mid-combo: BRASS jab landing, hit spark, VOLTA reeling
//   ?shot=special BRASS super projectile mid-flight, VOLTA blocking
//   ?shot=end     K.O.: VOLTA down, BRASS victorious, round pips 1–0

import { GROUND_Y } from './config.js';
import { Match, PHASE } from './match.js';
import { STATE } from './fighter.js';
import { mulberry32 } from './rng.js';

function baseMatch(seed) {
  const m = new Match(null);
  m.rng = mulberry32(seed);
  return m;
}

export function setupShot(name, seed = 20261129) {
  const m = baseMatch(seed);
  const rng = m.rng;

  if (name === 'start') {
    m.phase = PHASE.INTRO;
    m.phaseFrame = 30;
    m.p1.x = 470; m.p2.x = 810;
    m.timer = 60;
    return m;
  }

  if (name === 'play') {
    m.phase = PHASE.FIGHT;
    m.phaseFrame = 600;
    m.timer = 47;
    m.p1.x = 560; m.p2.x = 660;
    m.p1.setState(STATE.JAB);
    m.p1.stateFrame = 5; // jab is active: the fist is on VOLTA
    m.p1.move = { startup: 4, active: 3, recovery: 8, range: 78, damage: 5, hitstun: 12, blockstun: 7, meterGain: 7, hitstop: 5, launch: 0, label: 'Jab' };
    m.p2.setState(STATE.HIT);
    m.p2.stateFrame = 4;
    m.p2._stun = 12;
    m.p2.flash = 5;
    m.p2.hp = 72;
    m.p1.hp = 100;
    m.p1.meter = 45;
    m.p2.meter = 30;
    m.combo = 2;
    m.comboOwner = m.p1;
    m.lastHitFrame = m.frame;
    m.particles.spark(640, GROUND_Y - 84, '#ffd23e', 22, rng);
    m.particles.spark(668, GROUND_Y - 84, '#ffffff', 10, rng);
    m.particles.ring(640, GROUND_Y - 84, '#ffd23e', rng);
    m.particles.dust(660, GROUND_Y, 6, rng);
    return m;
  }

  if (name === 'special') {
    m.phase = PHASE.FIGHT;
    m.phaseFrame = 900;
    m.timer = 38;
    m.p1.x = 420; m.p2.x = 880;
    m.p1.setState(STATE.SUPER);
    m.p1.stateFrame = 12;
    m.p1.meter = 0; // spent it all on the surge
    m.p2.setState(STATE.BLOCK);
    m.p2.hp = 64;
    m.p1.hp = 81;
    m.p2.meter = 55;
    m.projectiles.spawn(m.p1, 'super');
    const orb = m.projectiles.list[0];
    orb.x = 640; // mid-flight, halfway across the yard
    m.particles.spark(orb.x, orb.y, '#b78cff', 10, rng);
    m.particles.spark(880, GROUND_Y - 90, '#9fd8ff', 6, rng);
    return m;
  }

  if (name === 'end') {
    m.phase = PHASE.KO;
    m.phaseFrame = 40;
    m.timer = 12;
    m.p1.x = 600; m.p2.x = 760;
    m.p1.setState(STATE.WIN);
    m.p2.setState(STATE.KO);
    m.p2.hp = 0;
    m.p1.hp = 58;
    m.p1.meter = 62;
    m.p1.roundsWon = 1;
    m.winner = m.p1;
    m.particles.spark(760, GROUND_Y - 20, '#ffd23e', 12, rng);
    m.particles.dust(760, GROUND_Y, 10, rng);
    return m;
  }

  return m;
}
