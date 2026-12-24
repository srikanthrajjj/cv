// Where his hands, feet and hips are in each thing he does. me.js finds the arms and legs that belong to it.
// He looks along +z, his left is +x, the ground is 0. Metres.
import { between, press, HAND } from './me.js';
export { between, press, HAND };
var UP = [0, 1, 0.12], SOLE = 0.092;
function stand(w, turn) { return { L: { foot: [w, SOLE, -0.012], turn: [0, turn, 0], knee: [0.15, 0, 1], toe: 0 }, R: { foot: [-w, SOLE, -0.012], turn: [0, -turn, 0], knee: [-0.15, 0, 1], toe: 0 } }; }
function make(o) { return Object.assign({ hips: [0, 0.795, 0], tilt: [0, 0, 0], spine: [0, 0, 0], chest: [0, 0, 0], neck: [0, 0, 0], head: [0, 0, 0], look: [0, 0], lift: [0, 0], squint: 0, chin: 0 }, stand(0.095, 0.12), o); }

export var EASY = make({ l: { hand: [0.33, 0.80, 0.06], fingers: [0.2, -1, 0.1], thumb: [-0.25, 0, 1], elbow: [0.5, 0, -1], grip: HAND.easy }, r: { hand: [-0.33, 0.80, 0.06], fingers: [-0.2, -1, 0.1], thumb: [0.25, 0, 1], elbow: [-0.5, 0, -1], grip: HAND.easy } });
// ---------- Yoga
export var PRAY = make({ squint: 0.72, l: { hand: [0.024, 1.02, 0.205], fingers: [-0.02, 1, 0.16], thumb: [0, 0.16, -1], elbow: [1, -0.35, 0.05], grip: HAND.flat }, r: { hand: [-0.024, 1.02, 0.205], fingers: [0.02, 1, 0.16], thumb: [0, 0.16, -1], elbow: [-1, -0.35, 0.05], grip: HAND.flat } });
export var RISE = make({ lift: [0.05, 0.05], look: [0, 0.35], chest: [-0.07, 0, 0], l: { hand: [0.33, 1.60, 0.05], fingers: [0.32, 1, 0.05], thumb: [0.1, 0, -1], elbow: [1, 0.1, 0], grip: HAND.flat }, r: { hand: [-0.33, 1.60, 0.05], fingers: [-0.32, 1, 0.05], thumb: [-0.1, 0, -1], elbow: [-1, 0.1, 0], grip: HAND.flat } });
export var WIDE = make({ l: { hand: [0.60, 1.20, 0.10], fingers: [1, 0.05, 0.1], thumb: [0, 0, 1], elbow: [0, -1, -0.4], grip: HAND.flat }, r: { hand: [-0.60, 1.20, 0.10], fingers: [-1, 0.05, 0.1], thumb: [0, 0, 1], elbow: [0, -1, -0.4], grip: HAND.flat } });
var ONE = { hips: [0.072, 0.795, 0], tilt: [0, 0, -0.03], spine: [0, 0, 0.02], L: { foot: [0.088, SOLE, -0.012], turn: [0, 0.08, 0], knee: [0.1, 0, 1], toe: 0 }, R: { foot: [0.012, 0.44, 0.035], turn: [-1.35, -1.45, 0], knee: [-1, 0.05, 0.42], toe: 0.1 } };
export var TREE = Object.assign({}, PRAY, ONE), TREEUP = Object.assign({}, RISE, ONE);
// ---------- Sitting: the seat is 0.345 high
export var SEAT = 0.345;
var LEGS = { L: { foot: [0.12, SOLE, 0.345], turn: [0, 0.12, 0], knee: [0.18, 1, 0.3], toe: 0 }, R: { foot: [-0.12, SOLE, 0.345], turn: [0, -0.12, 0], knee: [-0.18, 1, 0.3], toe: 0 } };
export var TYPE = make(Object.assign({ hips: [0, 0.457, 0], spine: [0.05, 0, 0], chest: [0.06, 0, 0], neck: [0.02, 0, 0], l: { hand: [0.105, 0.684, 0.245], fingers: [-0.10, -0.10, 1], thumb: [-1, 0, -0.10], elbow: [0.7, -0.7, -0.4], grip: HAND.keys }, r: { hand: [-0.105, 0.684, 0.245], fingers: [0.10, -0.10, 1], thumb: [1, 0, 0.10], elbow: [-0.7, -0.7, -0.4], grip: HAND.keys } }, LEGS));
export var THINK = Object.assign({}, TYPE, { spine: [0.16, 0, 0], chest: [0.12, 0, 0], neck: [0.05, 0, 0], chin: 1, r: { hand: [-0.052, 0.817, 0.236], fingers: [0.45, 1, -0.10], thumb: [0.9, -0.4, 0.2], elbow: [-0.5, -1, 0.1], grip: HAND.chin } });
// ---------- Table tennis: low, on both feet, the bat in his right hand
export var READY = make({ hips: [0, 0.715, -0.05], tilt: [0.16, 0, 0], spine: [0.12, 0, 0], chest: [0.10, 0, 0], neck: [-0.12, 0, 0], head: [-0.12, 0, 0], L: { foot: [0.20, SOLE, 0.03], turn: [0, 0.3, 0], knee: [0.3, 0, 1], toe: 0 }, R: { foot: [-0.20, SOLE, -0.07], turn: [0, -0.3, 0], knee: [-0.3, 0, 1], toe: 0 },
  l: { hand: [0.27, 0.99, 0.27], fingers: [-0.35, 0.25, 1], thumb: [-0.4, 0.9, 0], elbow: [0.6, -0.8, -0.3], grip: HAND.easy }, r: { hand: [-0.26, 0.98, 0.29], fingers: [-0.35, 0.1, 1], thumb: [0.35, 1, 0.1], elbow: [-0.6, -0.8, -0.3], grip: HAND.bat } });
export var BACK = Object.assign({}, READY, { tilt: [0.16, -0.25, 0], chest: [0.08, -0.45, 0], r: { hand: [-0.46, 0.96, 0.02], fingers: [-1, 0.0, 0.25], thumb: [0.1, 0.8, -0.35], elbow: [-0.5, -0.6, -0.7], grip: HAND.bat } });
export var HIT = Object.assign({}, READY, { tilt: [0.18, 0.10, 0], chest: [0.12, 0.18, 0], r: { hand: [-0.30, 1.06, 0.36], fingers: [-0.8, 0.15, 0.6], thumb: [0.15, 1, 0.1], elbow: [-0.8, -0.6, -0.1], grip: HAND.bat } });
export var OVER = Object.assign({}, READY, { tilt: [0.16, 0.25, 0], chest: [0.10, 0.45, 0], r: { hand: [-0.02, 1.07, 0.40], fingers: [0.35, 0.15, 1], thumb: [0.9, 0.45, -0.3], elbow: [-0.8, -0.7, 0.2], grip: HAND.bat } });
export var CHEER = make({ hips: [0, 0.785, 0], look: [0, 0.1], lift: [0.03, 0.05], l: { hand: [0.40, 1.42, 0.12], fingers: [0.25, 1, 0.1], thumb: [-0.8, 0, 0.6], elbow: [0.7, -1, 0], grip: HAND.fist }, r: { hand: [-0.38, 1.50, 0.10], fingers: [-0.2, 1, 0.1], thumb: [0.8, 0.2, 0.6], elbow: [-0.7, -1, 0], grip: HAND.bat } });
// ---------- At the easel
export var PAINT = make(Object.assign({ tilt: [0.02, 0, 0], chest: [0.03, 0.1, 0], l: { hand: [0.20, 0.93, 0.20], fingers: [-0.30, -0.25, 1], thumb: [1, 0.10, 0.20], elbow: [0.6, -0.9, -0.2], grip: HAND.tray }, r: { hand: [-0.16, 1.16, 0.38], fingers: [0.1, 0.15, 1], thumb: [0.7, 0.75, 0], elbow: [-0.7, -0.8, -0.2], grip: HAND.brush } }));
