// The third scene: a day at the desk in a few seconds. The sun wanders through the room while the projects pass over the screen.
import { THREE, Kit, clay, glow, leaves, shine, dice, sst, mix, wall, frame, palm, grounded, indoors, skyline, curtain, books, plant, clock } from './kit.js';
import * as P from './poses.js';
import * as C from './cats.js';

var V = function (x, y, z) { return new THREE.Vector3(x, y, z); }, X0 = -2.5, X1 = 1.9, Z0 = -1.75, Z1 = 2.05, TOP = 2.6, DESK = 0.60;
var SHOT = [
  [-1.0, -1.72, 1.50, 1.74, 0.02, 0.92, 0.10, 39],
  [0.0, -1.66, 1.46, 1.70, 0.02, 0.93, 0.10, 39],
  [2.9, -1.30, 1.28, 1.42, 0.00, 0.95, 0.12, 38],
  [4.6, -1.62, 1.44, 0.20, 0.02, 0.96, 0.46, 39],
  [6.0, -1.22, 1.38, -0.62, 0.03, 0.97, 0.62, 38],
  [15.2, -1.06, 1.36, -0.70, 0.07, 0.97, 0.62, 37],
  [18.0, -1.42, 1.52, -1.10, 0.06, 1.02, 0.46, 42],
  [19.0, -1.50, 1.54, -1.15, 0.06, 1.02, 0.46, 42]
];
// When the next project comes on the screen.
var NEXT = [8.0, 10.0, 12.0, 14.0];
// Sitting back with both arms up: done for the day.
var DONE = Object.assign({}, P.TYPE, { spine: [-0.05, 0, 0], chest: [-0.10, 0, 0], look: [0, 0.2], lift: [0.05, 0.05], l: { hand: [0.34, 1.25, -0.02], fingers: [0.3, 1, -0.1], thumb: [-0.8, 0.2, 0.5], elbow: [1, 0.1, 0], grip: P.HAND.fist }, r: { hand: [-0.34, 1.25, -0.02], fingers: [-0.3, 1, -0.1], thumb: [0.8, 0.2, 0.5], elbow: [-1, 0.1, 0], grip: P.HAND.fist } });

export async function make(film) {
  var set = film.stage({ haze: 0.0115, box: [-3.6, 3.6, 3.4, -3.2, 40], sharp: 1, bias: 0.018 }), scene = set.scene, k = new Kit(), far = new Kit(), roll = dice(77), green = [], me = film.me, focus = V(0.0, 0.98, 0.32), target = V(-0.2, 0.9, 0.2), dir = V(1, 1, 1), i;
  k.floor = 0; far.floor = -40; var WHITE = '#f2e9da', PLASTER = '#ead9bb', OAK = '#b98552', DARK = '#2c2a2b', ORANGE = '#d9763f';
  // ---------- The room: a wide window in front of the desk, another one at the side
  var front = [-1.35, 1.35, 0.72, 2.15], side = [-0.75, 1.15, 0.72, 2.15];
  k.box((X0 + X1) / 2, -0.05, (Z0 + Z1) / 2, X1 - X0 + 0.3, 0.1, Z1 - Z0 + 0.3, 0.001, '#a8704a', { in: 'path', foot: 0 }); k.box((X0 + X1) / 2, TOP + 0.05, (Z0 + Z1) / 2, X1 - X0 + 0.5, 0.1, Z1 - Z0 + 0.5, 0.001, WHITE, { foot: 0 });
  wall(k, 'x', Z1 + 0.1, X0 - 0.2, X1 + 0.2, -0.05, TOP + 0.05, 0.2, PLASTER, [front]); wall(k, 'z', X1 + 0.1, Z0 - 0.1, Z1 + 0.1, -0.05, TOP + 0.05, 0.2, PLASTER, [side]); wall(k, 'x', Z0 - 0.1, X0 - 0.2, X1 + 0.2, -0.05, TOP + 0.05, 0.2, '#8fa694'); wall(k, 'z', X0 - 0.1, Z0 - 0.1, Z1 + 0.1, -0.05, TOP + 0.05, 0.2, PLASTER);
  frame(k, 'x', Z1 + 0.05, front, WHITE, { bars: 2, rows: 0, sill: -0.12 }); frame(k, 'z', X1 + 0.05, side, WHITE, { bars: 1, rows: 0, sill: -0.12 }); await film.rest();
  [[(X0 + X1) / 2, Z1 - 0.01, X1 - X0, 0.02], [(X0 + X1) / 2, Z0 + 0.01, X1 - X0, 0.02], [X0 + 0.01, (Z0 + Z1) / 2, 0.02, Z1 - Z0], [X1 - 0.01, (Z0 + Z1) / 2, 0.02, Z1 - Z0]].forEach(function (s) { k.box(s[0], 0, s[1], s[2], 0.09, s[3], 0.004, WHITE, { on: 1 }); });
  k.rod(0, 2.27, Z1 - 0.10, 0.012, 0.001, DARK); k.tube([[-1.75, 2.28, Z1 - 0.10], [1.75, 2.28, Z1 - 0.10]], 0.011, DARK, { n: 1, foot: 0 }); curtain(k, 'x', Z1 - 0.10, -1.72, -1.24, 0.10, 2.27, '#efe3cc'); curtain(k, 'x', Z1 - 0.10, 1.24, 1.72, 0.10, 2.27, '#efe3cc'); await film.rest();
  // ---------- The desk and what lies on it
  k.box(0, DESK - 0.036, 0.64, 1.86, 0.036, 0.70, 0.010, OAK, { on: 1, foot: 0 }); [[-0.84, 0.36], [0.84, 0.36], [-0.84, 0.92], [0.84, 0.92]].forEach(function (p) { k.box(p[0], 0, p[1], 0.05, DESK - 0.036, 0.05, 0.008, DARK, { on: 1 }); }); k.box(0, DESK - 0.10, 0.92, 1.66, 0.05, 0.03, 0.004, DARK, { on: 1 });
  k.box(0.62, 0.13, 0.66, 0.36, 0.40, 0.52, 0.012, WHITE, { on: 1 }); [0.17, 0.36].forEach(function (y) { k.box(0.62, y, 0.395, 0.32, 0.16, 0.012, 0.004, WHITE, { on: 1 }); k.box(0.62, y + 0.12, 0.385, 0.10, 0.012, 0.012, 0.004, ORANGE, { on: 1 }); });
  k.box(0.01, DESK, 0.375, 0.42, 0.014, 0.145, 0.006, '#e9e5dc', { on: 1, foot: 0 }); for (var row = 0; row < 4; row++) for (i = 0; i < 13; i++) k.box(0.01 - 0.186 + i * 0.031, DESK + 0.013, 0.327 + row * 0.032, 0.026, 0.008, 0.026, 0.003, row === 0 && i === 12 ? ORANGE : row === 3 && i > 3 && i < 9 ? '#d8d2c6' : '#f8f5ee', { on: 1, foot: 0 }); k.put(new THREE.SphereGeometry(1, 16, 10).scale(0.030, 0.020, 0.048), -0.30, DESK + 0.004, 0.40, '#f8f5ee', { foot: 0 });
  k.box(-0.09, DESK, 0.38, 0.98, 0.003, 0.24, 0.002, '#3f4c4a', { on: 1, foot: 0 });
  k.turn(0.44, DESK, 0.44, [[0, 0], [0.034, 0], [0.040, 0.008], [0.042, 0.090], [0.037, 0.090], [0.035, 0.015]], ORANGE, { seg: 24, in: 'gloss', foot: 0 }); k.turn(0.44, DESK + 0.072, 0.44, [[0.036, 0], [0, 0.001]], '#3b2117', { seg: 20, in: 'gloss', foot: 0 }); k.put(new THREE.TorusGeometry(0.024, 0.006, 8, 16), 0.488, DESK + 0.047, 0.44, ORANGE, { in: 'gloss', foot: 0 });
  k.box(-0.42, DESK, 0.90, 0.20, 0.018, 0.15, 0.004, '#c9503a', { on: 1, ry: 0.2, foot: 0 }); k.box(-0.42, DESK + 0.018, 0.90, 0.19, 0.014, 0.14, 0.003, '#f1e6cf', { on: 1, ry: -0.1, foot: 0 });
  k.turn(0.56, DESK, 0.84, [[0, 0], [0.036, 0], [0.036, 0.095], [0.031, 0.095], [0.031, 0.01]], '#4d7f7a', { seg: 20, foot: 0 }); [['#e0a83a', 0.1, 0.05], ['#c9503a', -0.12, 0.1], ['#2c2a2b', 0.05, -0.14], ['#f2e9da', -0.05, -0.05]].forEach(function (p) { k.rod(0.56 + p[1] * 0.06, DESK + 0.01, 0.84 + p[2] * 0.06, 0.0045, 0.16, p[0], { rz: -p[1], rx: p[2], seg: 7, foot: 0 }); });
  // The desk lamp
  k.rod(0.78, DESK, 0.80, 0.066, 0.016, DARK, { foot: 0, seg: 24 }); k.tube([[0.78, DESK + 0.01, 0.80], [0.80, DESK + 0.20, 0.84], [0.76, DESK + 0.40, 0.86]], 0.008, DARK, { foot: 0 }); k.tube([[0.76, DESK + 0.40, 0.86], [0.66, DESK + 0.47, 0.76], [0.58, DESK + 0.46, 0.68]], 0.008, DARK, { foot: 0 }); k.turn(0.555, DESK + 0.38, 0.655, [[0.072, 0], [0.064, 0.03], [0.032, 0.075], [0.014, 0.088], [0, 0.09]], '#d8a23c', { seg: 26, in: 'cloth', foot: 0, rz: 0.12 });
  var bulb = new THREE.Mesh(new THREE.SphereGeometry(0.024, 14, 10), glow('#ffd9a0', 0.1)); bulb.position.set(0.555, DESK + 0.40, 0.655); scene.add(bulb); await film.rest();
  // The screen he works on
  var SW = 1.0, SH = 0.625, screen = new THREE.Group(), s = new Kit(); s.floor = -9; screen.position.set(0.06, 1.015, 0.80); screen.rotation.y = 0.20;
  s.box(0, 0, 0.018, SW + 0.028, SH + 0.028, 0.030, 0.010, '#1d1c1e', { foot: 0 }); s.box(0, -0.10, 0.05, 0.12, 0.16, 0.04, 0.012, '#c9c5bd', { foot: 0 }); s.box(0, -0.25, 0.065, 0.05, 0.30, 0.02, 0.006, '#c9c5bd', { foot: 0 }); s.box(0, -0.4105, 0.04, 0.26, 0.010, 0.18, 0.004, '#c9c5bd', { foot: 0 });
  var pic = await film.picture('screens/work.webp', 800); pic.wrapT = THREE.ClampToEdgeWrapping; pic.repeat.set(1, 0.2); var shown = new THREE.Mesh(new THREE.PlaneGeometry(SW, SH), new THREE.MeshBasicMaterial({ map: pic, color: new THREE.Color(1.02, 1.02, 1.02), fog: false })); shown.rotation.y = Math.PI; shown.position.z = 0.0015; screen.add(shown);
  // ---------- The chair
  var CH = '#d6a13b'; k.put(new THREE.CylinderGeometry(0.19, 0.17, 0.05, 28), 0, P.SEAT - 0.03, 0.02, CH, { in: 'cloth', foot: 0 }); k.box(0, P.SEAT - 0.055, 0.02, 0.40, 0.055, 0.38, 0.026, CH, { on: 1, in: 'cloth', foot: 0 }); k.box(0, 0.44, -0.225, 0.36, 0.36, 0.05, 0.024, CH, { on: 1, in: 'cloth', rx: -0.10, foot: 0 }); k.box(0, 0.30, -0.225, 0.05, 0.22, 0.02, 0.006, DARK, { on: 1, rx: -0.05 }); k.rod(0, 0.08, 0, 0.022, 0.22, '#8c8a88', { in: 'gloss' });
  for (i = 0; i < 5; i++) { var a = i * 1.2566 + 0.3; k.tube([[0, 0.095, 0], [Math.cos(a) * 0.13, 0.075, Math.sin(a) * 0.13], [Math.cos(a) * 0.23, 0.052, Math.sin(a) * 0.23]], 0.014, DARK); k.ball(Math.cos(a) * 0.23, 0.024, Math.sin(a) * 0.23, 0.024, DARK); }
  // ---------- Behind him: shelves, a board with notes that fills up over the day, a clock on the wall, plants
  var BOOK = ['#c9503a', '#d8a23c', '#4d7f7a', '#efe3cc', '#33464f', '#e58a5a', '#8a9f6a', '#f4efe4', '#7a4a5a'];
  [1.28, 1.72].forEach(function (y, n) { k.box(-1.40, y, Z0 + 0.13, 1.35, 0.03, 0.25, 0.006, OAK, { on: 1, foot: 0 }); [-1.95, -0.85].forEach(function (x) { k.box(x, y - 0.09, Z0 + 0.10, 0.025, 0.09, 0.18, 0.004, DARK, { on: 1, foot: 0 }); }); books(k, roll, 'x', n ? -1.55 : -2.03, y + 0.03, Z0 + 0.13, n ? 0.55 : 0.62, BOOK); });
  k.turn(-1.18, 1.31, Z0 + 0.13, [[0, 0], [0.05, 0], [0.075, 0.05], [0.055, 0.13], [0.03, 0.17], [0.036, 0.19], [0, 0.19]], '#4d7f7a', { seg: 24, in: 'gloss', foot: 0 }); k.box(-0.92, 1.31, Z0 + 0.10, 0.15, 0.19, 0.02, 0.004, DARK, { on: 1, foot: 0, rx: -0.12 }); k.box(-0.92, 1.322, Z0 + 0.112, 0.125, 0.165, 0.012, 0.002, '#e9b64c', { on: 1, foot: 0, rx: -0.12 }); plant(k, green, roll, -1.86, 1.75, Z0 + 0.13, 0.06, 0.36, '#efe3cc'); plant(k, green, roll, -0.86, 1.75, Z0 + 0.13, 0.045, 0.24, ORANGE);
  k.box(0.42, 1.52, Z0 + 0.02, 1.16, 0.78, 0.03, 0.006, OAK, { foot: 0 }); k.box(0.42, 1.52, Z0 + 0.034, 1.09, 0.71, 0.012, 0.002, '#c99f6b', { foot: 0 });
  var NOTE = ['#f4cf4e', '#f29a72', '#a9cf9a', '#9cc7dd', '#f6efe0', '#f3b7c0'], notes = [];
  for (i = 0; i < 15; i++) { var q = new Kit(); q.floor = -9; q.box(0, -0.045, 0, 0.105, 0.105, 0.004, 0.001, NOTE[Math.floor(roll() * 6)], { foot: 0 }); for (var l = 0; l < 3; l++) q.box(-0.012 + 0.006 * l, -0.025 - l * 0.02, 0.004, 0.07 - 0.012 * l, 0.005, 0.001, 0.0004, '#5b5048', { foot: 0 }); var note = q.meshes({ clay: clay() })[0]; note.position.set(0.42 + ((i * 7) % 5 - 2) * 0.195 + (roll() - 0.5) * 0.03, 1.80 - Math.floor(((i * 4) % 15) / 5) * 0.215 + (roll() - 0.5) * 0.03, Z0 + 0.044); note.rotation.z = (roll() - 0.5) * 0.16; note.castShadow = false; note.at = 0.5 + i * 0.95; scene.add(note); notes.push(note); }
  k.put(new THREE.CylinderGeometry(0.155, 0.155, 0.03, 40).rotateX(Math.PI / 2), -0.42, 2.12, Z0 + 0.02, DARK, { foot: 0 }); k.put(new THREE.CylinderGeometry(0.138, 0.138, 0.004, 40).rotateX(Math.PI / 2), -0.42, 2.12, Z0 + 0.037, '#f8f3e8', { foot: 0 }); for (i = 0; i < 12; i++) k.box(-0.42 + Math.sin(i * 0.5236) * 0.118, 2.12 + Math.cos(i * 0.5236) * 0.118, Z0 + 0.041, i % 3 ? 0.005 : 0.009, 0.02, 0.003, 0.001, DARK, { rz: -i * 0.5236, foot: 0 });
  var hands = [[0.075, 0.014], [0.108, 0.009]].map(function (d, n) { var q = new Kit(); q.floor = -9; q.box(0, d[0] / 2 - 0.01, 0, d[1], d[0] + 0.02, 0.003, 0.001, n ? ORANGE : DARK, { foot: 0 }); var m = q.meshes({ clay: clay() })[0]; m.position.set(-0.42, 2.12, Z0 + 0.044 + n * 0.004); m.castShadow = false; scene.add(m); return m; });
  plant(k, green, roll, 1.42, 0, 1.58, 0.17, 1.25, '#efe3cc', ['#2f6240', '#3c7a4c', '#4f9358', '#27523a']); plant(k, green, roll, -2.12, 0, 1.62, 0.15, 0.95, ORANGE); plant(k, green, roll, 0.95, 0.72, Z1 - 0.09, 0.05, 0.22, '#c9503a'); plant(k, green, roll, -1.02, 0.72, Z1 - 0.09, 0.055, 0.26, '#4d7f7a');
  k.box(-0.1, 0.0, -0.35, 2.5, 0.012, 1.7, 0.005, '#c96a45', { on: 1, foot: 0, in: 'cloth' }); k.box(-0.1, 0.0125, -0.35, 2.34, 0.002, 1.54, 0.001, '#e9d5b2', { on: 1, foot: 0, in: 'cloth' }); k.box(-0.1, 0.0145, -0.35, 2.20, 0.002, 1.40, 0.001, '#c96a45', { on: 1, foot: 0, in: 'cloth' }); await film.rest();
  // ---------- Outside
  await skyline(far, roll, -7.5, -0.7, 2.4, 13, 62, film.rest); await film.rest(); palm(far, 2.6, -7.0, 8.6, 8.6, 2.6, roll); palm(far, -3.4, -7.0, 10.5, 9.0, 0.6, roll); palm(far, 8.4, -7.0, 1.2, 8.2, 2.9, roll); await film.rest();
  var room = { room: [[X0, 0, Z0], [X1, TOP, Z1]] }, M = { clay: clay(room), path: clay(Object.assign({ floor: 'wood', rough: 0.55 }, room)), gloss: clay(Object.assign({ rough: 0.25 }, room)), cloth: clay(Object.assign({ rough: 1, side: THREE.DoubleSide }, room)), far: clay({ rough: 1 }), city: clay({ rough: 1, floor: 'city' }), frond: clay({ side: THREE.DoubleSide, rough: 0.7 }) };
  (await k.pour(M, film.rest)).concat(await far.pour(M, film.rest)).forEach(function (m) { if (/far|city|frond/.test(m.name)) m.castShadow = m.receiveShadow = false; scene.add(m); }); s.meshes(M).forEach(function (m) { screen.add(m); }); scene.add(screen, leaves(green));
  scene.add(grounded([[0, 0.017, 0.64, 2.1, 0.95, 0, 0.55], [0, 0.018, -0.02, 0.75, 0.75, 0, 0.5], [1.42, 0.003, 1.58, 0.62, 0.62, 0, 0.6], [-2.12, 0.003, 1.62, 0.55, 0.55, 0, 0.6], [0.06, DESK + 0.002, 0.84, 0.42, 0.30, 0.12, 0.5], [-0.64, DESK + 0.002, 0.60, 0.44, 0.40, 0, 0.55], [0.44, DESK + 0.002, 0.44, 0.13, 0.13, 0, 0.5]]));
  var rio = film.pair.rio(); rio.position.set(-0.64, DESK, 0.60); rio.rotation.y = 2.2; var koko = film.pair.koko(), face = new THREE.Vector3(), sill = C.pose({ ta: 214, tc: -14, tcc: 1.2, tb: 6, tbc: 0, over: 1 }, C.SIT); koko.position.set(0.42, 0.72, Z1 - 0.10); koko.rotation.y = -Math.PI / 2 + 0.25; scene.add(rio, koko);
  scene.environment = indoors(film.r, [['#ead9bb', 0.62], ['#ead9bb', 0.5], ['#f2e9da', 0.72], ['#8a5a3c', 0.42], ['#ead9bb', 0.55], ['#8fa694', 0.42]], [[[0, 1.2, 4.9], [6.4, 3.2], '#dfeaff', 5.2], [[4.9, 1.2, 0.6], [4.4, 3.2], '#e8eeff', 3.4]]);
  var lamp = new THREE.PointLight('#ffb867', 0, 3.2, 1.6), light = new THREE.PointLight('#cfe0ff', 0, 1.9, 1.6); lamp.position.set(0.52, DESK + 0.33, 0.62); light.position.set(0.04, 1.02, 0.52); scene.add(lamp, light); var ticks = [0, 0], shineOn = shine(0.555, DESK + 0.39, 0.64, 0.5, '#ffb867', 0); scene.add(shineOn);

  return { scene: scene, enter: function () { me.wear({ bag: false }); }, draw: function (t, life, dt, cam, h) {
    clock.value = life; me.root.position.set(0, 0, 0.0);
    // Type, think, type, and at the end of the day both arms up.
    var think = film.during(t, 1.7, 4.3, 0.7), done = sst(15.9, 17.0, t), pose = think > 0 ? P.between(P.TYPE, P.THINK, think) : done > 0 ? P.between(P.TYPE, DONE, done) : P.TYPE, on = (1 - think) * (1 - done), b = Math.sin(life * 1.6), tap = function (n) { return on * 0.004 * Math.max(0, Math.sin(life * (15 + n * 1.7) + n * 2.1)) * (0.45 + 0.55 * Math.sin(life * 1.3 + n)); },
      // Which finger goes down changes from stroke to stroke, and is the same whenever this moment comes round again.
      strokes = function (n) { var c = (life * (15 + n * 1.7) + n * 2.1) / 6.2832, k = Math.floor(c), f = Math.max(0, Math.sin((c - k) * 6.2832)), down = [-0.12, -0.12, -0.12, -0.12], pick = Math.abs(Math.floor(Math.sin(k * 12.9898 + n * 78.233) * 43758.5453)) % 7, w = [0, 1, 2, 0, 1, 3, 1][pick]; down[w] += 1.12 * f; if (c - k > 0.5) down[w] -= 0.8 * Math.sin((c - k) * 6.2832) * -0.5; return down.map(function (v) { return v * on * (0.75 + 0.25 * Math.sin(life * 1.3 + n)); }); };
    pose = Object.assign({}, pose, { t: life, chest: [pose.chest[0] + 0.008 * b, 0.05 * Math.sin(life * 0.6), 0], look: [mix(0.05 * Math.sin(life * 0.9) + 0.06, -0.55, film.during(t, 2.1, 4.0, 0.5)), mix(0.02, pose.look[1], done)], l: Object.assign({}, pose.l), r: Object.assign({}, pose.r) });
    pose.l.hand = [pose.l.hand[0] + on * 0.022 * Math.sin(life * 1.1), pose.l.hand[1] + tap(0), pose.l.hand[2] + on * 0.012 * Math.sin(life * 2.3)]; pose.r.hand = [pose.r.hand[0] + on * 0.026 * Math.sin(life * 0.9 + 1), pose.r.hand[1] + tap(1), pose.r.hand[2] + on * 0.012 * Math.sin(life * 1.9 + 2)]; if (on > 0) { pose.l.grip = P.press(pose.l.grip, strokes(0), 0.20); pose.r.grip = P.press(pose.r.grip, strokes(1), 0.20); } me.pose(pose);
    [0, 1].forEach(function (n) { var c = Math.floor((life * (15 + n * 1.7) + n * 2.1) / 6.2832); if (c !== ticks[n]) { ticks[n] = c; if (on > 0.8 && Math.sin(life * 1.3 + n) > -0.5) film.hear('key', 0.3 + 0.4 * ((c * 7) % 5) / 5); } });
    // Rio sleeps beside the keyboard. Koko sits in the window and looks out, and now and then round at him.
    rio.act(C.SLEEP, { life: life, calm: 1 }); koko.act(sill, { life: life, look: film.during(t, 6.5, 9.5, 0.6) + film.during(t, 15.6, 30, 0.6) > 0.5 ? face.set(0, 1.25, 0) : face.set(0.42 + 1.6 * Math.sin(life * 0.31), 0.9 + 0.3 * Math.sin(life * 0.5), Z1 + 3), quick: 3 });
    var at = 0; NEXT.forEach(function (n) { at += sst(n - 0.32, n + 0.32, t); }); pic.offset.y = 0.8 - at * 0.2;
    notes.forEach(function (n) { var a = sst(n.at, n.at + 0.35, t); n.visible = a > 0.01; n.scale.setScalar(a * (1 + 0.25 * Math.sin(a * Math.PI))); });
    hands[0].rotation.z = -(h % 12) / 12 * 6.2832; hands[1].rotation.z = -(h % 1) * 6.2832;
    // The sun comes in from the side in the morning and through the front window in the evening.
    var d = Math.min(1, Math.max(0, (h - 10) / 7.5)), a = mix(0.42, 1.72, d), e = mix(0.66, 0.25, d); dir.set(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)); var dusk = sst(16.2, 17.4, h);
    lamp.intensity = 0.55 * dusk; bulb.material.color.set('#ffd9a0').multiplyScalar(0.35 + 5 * dusk); shineOn.material.color.set('#ffb867').multiplyScalar(0.7 * dusk); light.intensity = 0.10;
    film.shoot(SHOT, t, focus, 0.7, 0.42); set.light(h, dir, target, 1.7, 1.55);
  } };
}
