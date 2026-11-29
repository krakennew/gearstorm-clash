// Gearstorm Clash — shared constants and the move table.
// One clear job: every number the fighters, stage and HUD agree on.

export const VIEW_W = 1280;
export const VIEW_H = 480;
export const GROUND_Y = 400;
export const GRAVITY = 0.7;
export const WALK_SPEED = { brass: 2.9, volta: 3.5 };
export const JUMP_VELOCITY = -13;
export const ROUND_TIME = 60;
export const ROUNDS_TO_WIN = 2;

// A move: how long each phase lasts (frames at 60fps), how far it
// reaches, how hard it hits, and how much meter it builds.
export const MOVES = {
  jab: {
    startup: 4, active: 3, recovery: 8,
    range: 78, damage: 5, hitstun: 12, blockstun: 7,
    meterGain: 7, hitstop: 5, launch: 0, label: 'Jab',
  },
  sweep: {
    startup: 11, active: 4, recovery: 17,
    range: 118, damage: 9, hitstun: 18, blockstun: 10,
    meterGain: 10, hitstop: 7, launch: 0, label: 'Sweep',
  },
  uppercut: {
    startup: 7, active: 5, recovery: 19,
    range: 66, damage: 12, hitstun: 20, blockstun: 11,
    meterGain: 11, hitstop: 8, launch: -11, label: 'Uppercut',
  },
  projectile: {
    startup: 13, active: 1, recovery: 15,
    range: 0, damage: 8, hitstun: 14, blockstun: 9,
    meterGain: 6, hitstop: 4, launch: 0, label: 'Gear Bolt',
    meterCost: 25, speed: 7.5,
  },
  super: {
    startup: 9, active: 1, recovery: 20,
    range: 0, damage: 20, hitstun: 26, blockstun: 14,
    meterGain: 0, hitstop: 10, launch: -6, label: 'STORM SURGE',
    meterCost: 100, speed: 11,
  },
};

// Fighter definitions: silhouette, palette and personality. All art is
// drawn procedurally from these values; no borrowed sprites.
export const FIGHTERS = {
  brass: {
    id: 'brass',
    name: 'BRASS',
    title: 'Clockwork Knight',
    body: '#c98a2e', dark: '#7a5312', trim: '#ffd97a',
    accent: '#ff8c1a', skin: '#e8c39a',
    height: 132, width: 62, bulky: true,
    walk: 2.9, jump: -13,
  },
  volta: {
    id: 'volta',
    name: 'VOLTA',
    title: 'Storm Monk',
    body: '#2e8f86', dark: '#155e58', trim: '#b78cff',
    accent: '#8ef1ff', skin: '#d9b48f',
    height: 138, width: 48, bulky: false,
    walk: 3.5, jump: -14,
  },
};

export const STAGE = {
  name: 'The Brassworks Yard',
  skyTop: '#1b2340',
  skyMid: '#4a2b52',
  skyLow: '#c96a2e',
  sunX: 640, sunY: 150, sunR: 54,
  floorTop: '#3a2a1c',
  floorBottom: '#191008',
};
