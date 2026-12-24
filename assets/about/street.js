// The street outside his house in Bangalore, early in the morning. He walks along +z on the footpath, houses are on +x, the road is on -x.
import { THREE, Kit, clay, glow, shine, leaves, clump, dice, sst, mix, clock } from './kit.js';

export var FLOOR = 0.14, CATS = [[1.46, 1.375, 3.80], [1.46, 1.375, 4.55]], DOOR = 15.4;

export function street(props, pair) {
  var k = new Kit(), all = new THREE.Group(), roll = dice(11), i, j, z, green = [], pink = [];
  var CREAM = '#ecdcbd', OXIDE = '#a4492f', WOOD = '#7a4a2a', WHITE = '#f4ecdf', IRON = '#2c2a2b';

  // ---------- The ground
  k.put(new THREE.PlaneGeometry(8.2, 120, 1, 60).rotateX(-Math.PI / 2), -5.35, 0, 30, '#6b625c', { in: 'road', foot: 0 });
  k.box(0.25, FLOOR - 0.1, 30, 2.9, 0.2, 120, 0.02, '#c3a688', { in: 'path', foot: 0 });
  for (z = -16; z < 60; z++) k.box(-1.27, 0.065, z + 0.5, 0.2, 0.19, 0.975, 0.03, (z & 1) ? '#e6b13a' : '#3a3634', { foot: 0.1, open: 0.95 });
  k.box(-10.4, 0.05, 30, 2, 0.2, 120, 0.03, '#b39a80', { in: 'path', foot: 0 });

  // A window in a wall that looks along -x (or +x with side = -1). x is the wall.
  function pane(x, y, z, w, h, o) {
    o = o || {}; var s = o.side || 1, f = o.frame || WHITE, n = o.bars == null ? 2 : o.bars, q; k.box(x - 0.02 * s, y, z, 0.10, h + 0.16, w + 0.16, 0.02, f, { foot: 0 }); k.box(x - 0.055 * s, y, z, 0.05, h, w, 0.004, o.glass || '#36414c', { in: o.lit ? 'warm' : 'gloss', foot: 0 });
    for (q = 1; q < n; q++) k.box(x - 0.085 * s, y, z - w / 2 + w * q / n, 0.03, h, 0.035, 0.008, f, { foot: 0 }); if (o.cross !== false) k.box(x - 0.085 * s, y + h * 0.18, z, 0.03, 0.035, w, 0.008, f, { foot: 0 }); k.box(x - 0.11 * s, y - h / 2 - 0.10, z, 0.26, 0.06, w + 0.3, 0.02, o.sill || OXIDE, { foot: 0 });
    if (o.shade) k.box(x - 0.24 * s, y + h / 2 + 0.17, z, 0.5, 0.06, w + 0.44, 0.02, o.shade, { foot: 0 });
  }

  // ---------- His house: a garden wall with a gate, and the house behind it
  function wall(a, b, h, color) { k.box(1.46, FLOOR, (a + b) / 2, 0.18, h, b - a, 0.02, color, { on: 1, foot: 0.4 }); k.box(1.46, FLOOR + h, (a + b) / 2, 0.32, 0.085, b - a + 0.08, 0.03, OXIDE, { on: 1 }); k.box(1.445, FLOOR, (a + b) / 2, 0.2, 0.22, b - a + 0.03, 0.02, OXIDE, { on: 1, foot: 0.3 }); }
  wall(-7.5, -1.9, 1.15, CREAM); wall(-0.5, 5.15, 1.15, CREAM);
  [-1.9, -0.5].forEach(function (z) { k.box(1.46, FLOOR, z, 0.36, 1.62, 0.36, 0.03, CREAM, { on: 1, foot: 0.4 }); k.box(1.46, FLOOR + 1.62, z, 0.46, 0.09, 0.46, 0.03, OXIDE, { on: 1 }); k.ball(1.46, FLOOR + 1.80, z, 0.105, '#fff1d6', { in: 'bulb', foot: 0 }); });
  // The gate stands open, he has just come out.
  for (i = 0; i < 8; i++) k.rod(1.66 + i * 0.085, FLOOR + 0.12, -1.72, 0.012, 1.12, IRON, { seg: 7 }); [0.2, 1.2].forEach(function (y) { k.box(1.96, FLOOR + y, -1.72, 0.68, 0.04, 0.04, 0.012, IRON); });
  k.box(5.4, FLOOR, -0.9, 4.0, 3.15, 11.4, 0.05, CREAM, { on: 1 }); k.box(3.38, FLOOR, -0.9, 0.1, 0.55, 11.4, 0.03, OXIDE, { on: 1 }); k.box(5.1, FLOOR + 3.15, -0.9, 4.9, 0.14, 11.9, 0.04, WHITE, { on: 1 });
  pane(3.4, 1.95, 2.3, 1.7, 1.35, { bars: 3, shade: OXIDE }); pane(3.4, 1.95, -4.3, 1.3, 1.25, { shade: OXIDE });
  k.box(3.38, FLOOR, -1.15, 0.1, 2.25, 1.15, 0.02, WHITE, { on: 1 }); k.box(3.35, FLOOR, -1.15, 0.1, 2.12, 0.98, 0.02, '#6b3a20', { on: 1 }); k.ball(3.27, 1.2, -0.80, 0.035, '#d8a441', { in: 'brass' });
  k.box(6.0, FLOOR + 3.29, 0.4, 3.4, 2.9, 7.4, 0.05, '#e4cfa8', { on: 1 }); pane(4.3, 4.85, 1.9, 1.5, 1.3, { shade: OXIDE }); pane(4.3, 4.85, -1.2, 1.1, 1.3, { shade: OXIDE, lit: 1, glass: '#ffca7a' });
  k.box(5.9, FLOOR + 6.19, 0.4, 4.2, 0.14, 8.1, 0.04, WHITE, { on: 1 });
  // Roof tiles along the edge of the first floor, and the rail of the terrace
  for (i = 0; i < 38; i++) k.put(new THREE.CylinderGeometry(0.155, 0.155, 1.05, 9, 1, false, 0, Math.PI).rotateX(0), 2.98, 3.42, -6.6 + i * 0.305, i % 3 ? '#b4583a' : '#a34a30', { rz: -1.12, ry: 0, foot: 0, open: 0.92 });
  k.box(3.55, 4.24, -0.9, 0.06, 0.05, 11.3, 0.02, WHITE); for (i = 0; i < 40; i++) k.rod(3.55, 3.42, -6.4 + i * 0.283, 0.016, 0.82, WHITE, { seg: 6, foot: 0 });
  // A tulsi pot and two more plants in front of the house
  [[2.3, 1.1, 0.24, '#b5532f'], [2.5, 4.4, 0.3, '#8d5a3a'], [2.2, -3.2, 0.26, '#b5532f']].forEach(function (p) { k.turn(p[0], FLOOR, p[1], [[0, 0], [p[2] * 0.62, 0], [p[2] * 0.95, 0.42], [p[2] * 1.12, 0.44], [p[2] * 1.12, 0.52], [p[2] * 0.9, 0.52], [0, 0.48]], p[3]); clump(green, roll, p[0], FLOOR + 1.0, p[1], 0.42, 0.55, 0.42, 130, 0.15, ['#4f7a3a', '#6a9446', '#3e6a35']); });
  // Bougainvillea over the wall
  k.limb([[1.75, 0.14, 0.75], [1.68, 0.9, 0.85], [1.45, 1.7, 0.95], [1.2, 1.55, 1.15]], 0.045, 0.018, WOOD); k.limb([[1.72, 0.5, 0.8], [1.6, 1.4, 0.4], [1.5, 1.95, 0.1]], 0.035, 0.012, WOOD);
  [[1.42, 1.68, 0.9, 0.5, 0.36, 0.7, 240], [1.18, 1.28, 1.15, 0.24, 0.42, 0.42, 130], [1.5, 1.95, 0.25, 0.42, 0.32, 0.46, 150], [1.62, 1.9, 1.7, 0.4, 0.3, 0.42, 120]].forEach(function (c) { clump(pink, roll, c[0], c[1], c[2], c[3], c[4], c[5], c[6], 0.115, ['#d23a78', '#e2508c', '#c02a68', '#ea6fa0']); clump(green, roll, c[0] + 0.05, c[1] - 0.05, c[2], c[3] * 0.9, c[4] * 0.9, c[5] * 0.9, c[6] / 3 | 0, 0.12, ['#4d7a38', '#5f8d42']); });

  // ---------- The tea stall
  var T0 = 5.55, T1 = 8.35, TM = (T0 + T1) / 2, TEAL = '#2f7a70';
  k.box(2.95, FLOOR, TM, 0.12, 2.9, T1 - T0, 0.02, '#d9b98a', { on: 1, open: 0.8 }); [T0, T1].forEach(function (z) { k.box(2.2, FLOOR, z, 1.5, 2.9, 0.1, 0.02, TEAL, { on: 1 }); }); k.box(2.2, FLOOR + 2.9, TM, 1.75, 0.12, T1 - T0 + 0.3, 0.03, '#8b6a4c', { on: 1 });
  k.box(1.68, FLOOR, TM, 0.44, 0.92, T1 - T0 - 0.12, 0.03, TEAL, { on: 1 }); k.box(1.62, FLOOR + 0.92, TM, 0.64, 0.06, T1 - T0, 0.02, '#c99a62', { on: 1 }); k.box(1.452, FLOOR + 0.52, TM, 0.02, 0.12, T1 - T0 - 0.2, 0.008, '#f0d9a6', { foot: 0 });
  for (i = 0; i < 12; i++) k.box(1.02, 2.50, T0 - 0.1 + (i + 0.5) * (T1 - T0 + 0.2) / 12, 1.12, 0.035, (T1 - T0 + 0.2) / 12 + 0.002, 0.008, i % 2 ? '#f3e4c6' : '#c8502f', { rz: 0.30, foot: 0 });
  for (i = 0; i < 12; i++) k.turn(0.495, 2.20, T0 - 0.1 + (i + 0.5) * (T1 - T0 + 0.2) / 12, [[0, 0], [0.07, 0.02], [0.118, 0.10], [0.118, 0.14]], i % 2 ? '#f3e4c6' : '#c8502f', { seg: 10, foot: 0 });
  [T0 + 0.02, T1 - 0.02].forEach(function (z) { k.tube([[0.52, 2.33, z], [1.42, 1.9, z]], 0.014, IRON, { n: 2 }); });
  // On the counter: the kettle on its stove, glasses, and jars with biscuits
  k.box(1.62, FLOOR + 0.98, 6.05, 0.4, 0.12, 0.42, 0.02, '#4a4645', { on: 1 }); k.ball(1.62, FLOOR + 1.12, 6.05, 0.07, '#5aa7ff', { in: 'flame', seg: 8, foot: 0 });
  k.turn(1.62, FLOOR + 1.13, 6.05, [[0, 0], [0.15, 0], [0.178, 0.05], [0.165, 0.13], [0.10, 0.20], [0.075, 0.215], [0.07, 0.235], [0.02, 0.25], [0.022, 0.275], [0, 0.285]], '#c9ccd0', { in: 'steel', seg: 26 });
  k.tube([[1.47, FLOOR + 1.20, 6.05], [1.39, FLOOR + 1.27, 6.05], [1.35, FLOOR + 1.37, 6.05]], 0.021, '#c9ccd0', { in: 'steel' }); k.tube([[1.62, FLOOR + 1.33, 5.93], [1.62, FLOOR + 1.47, 5.98], [1.62, FLOOR + 1.47, 6.12], [1.62, FLOOR + 1.33, 6.17]], 0.013, '#3a2a20');
  for (i = 0; i < 6; i++) { var gx = 1.5 + (i % 2) * 0.13, gz = 6.55 + (i >> 1) * 0.13; k.turn(gx, FLOOR + 0.98, gz, [[0, 0], [0.03, 0], [0.034, 0.062], [0, 0.062]], '#b5662a', { in: 'gloss', seg: 12 }); k.turn(gx, FLOOR + 1.042, gz, [[0.0345, 0], [0.038, 0.03], [0.034, 0.03]], '#e9efef', { in: 'gloss', seg: 12 }); }
  [['#d9a35a', 7.15], ['#b8642f', 7.42], ['#e6c98a', 7.69], ['#8f4a2a', 7.96]].forEach(function (p) { k.turn(1.64, FLOOR + 0.98, p[1], [[0, 0], [0.10, 0], [0.112, 0.03], [0.112, 0.19], [0.085, 0.23], [0, 0.23]], p[0], { in: 'gloss' }); k.turn(1.64, FLOOR + 1.21, p[1], [[0.09, 0], [0.095, 0.045], [0, 0.055]], '#b23a2a'); });
  // Shelves behind, a bunch of bananas, the lamp and the board
  [1.55, 2.02].forEach(function (y, q) { k.box(2.78, FLOOR + y, TM, 0.28, 0.04, T1 - T0 - 0.3, 0.01, WOOD, { foot: 0 }); for (var n = 0; n < 11; n++) { var h = 0.14 + 0.12 * roll(); k.box(2.76, FLOOR + y + 0.02, T0 + 0.32 + n * 0.215, 0.13, h, 0.13, 0.02, ['#d84b2f', '#e8b23a', '#3f86a8', '#5d9a55', '#e8dcc2', '#8a4a7a'][(n * 7 + q * 3) % 6], { on: 1, foot: 0, open: 0.85 }); } });
  for (i = 0; i < 7; i++) { var ba = (i - 3) * 0.26; k.tube([[1.30, 2.12, 7.95], [1.30 - 0.06 * Math.cos(ba), 2.02, 7.95 + 0.10 * Math.sin(ba)], [1.30 - 0.10 * Math.cos(ba), 1.90, 7.95 + 0.17 * Math.sin(ba)], [1.30 - 0.07 * Math.cos(ba), 1.80, 7.95 + 0.17 * Math.sin(ba)]], 0.021, '#eec23c', { foot: 0 }); } k.tube([[1.30, 2.42, 7.95], [1.30, 2.10, 7.95]], 0.008, IRON, { n: 1 });
  k.tube([[1.55, 2.95, 6.7], [1.55, 2.32, 6.7]], 0.008, IRON, { n: 1 }); k.ball(1.55, 2.26, 6.7, 0.055, '#ffd9a0', { in: 'bulb', foot: 0 });
  k.box(1.36, 3.36, TM, 0.08, 0.62, 2.3, 0.03, '#23514b', { foot: 0 });
  // Two stools at the side
  [[1.12, 8.62], [1.16, 9.12]].forEach(function (p) { k.turn(p[0], FLOOR + 0.40, p[1], [[0, 0], [0.16, 0], [0.17, 0.02], [0.16, 0.045], [0, 0.05]], '#b5763f'); for (var a = 0; a < 4; a++) { var c = Math.cos(a * 1.571 + 0.78), s = Math.sin(a * 1.571 + 0.78); k.tube([[p[0] + c * 0.10, FLOOR + 0.41, p[1] + s * 0.10], [p[0] + c * 0.15, FLOOR, p[1] + s * 0.15]], 0.016, WOOD, { n: 1 }); } });

  // ---------- A shop that is still closed, and somebody's balcony above it
  var S0 = 8.5, S1 = 11.25, SM = (S0 + S1) / 2; k.box(3.5, FLOOR, SM, 3.9, 6.1, S1 - S0 + 0.1, 0.04, '#d98f6a', { on: 1 }); k.box(1.52, FLOOR, SM, 0.12, 0.2, S1 - S0, 0.02, '#8d6f58', { on: 1 });
  var sh = new THREE.PlaneGeometry(2.1, 2.2, 1, 90), sp = sh.attributes.position; for (i = 0; i < sp.count; i++) sp.setZ(i, 0.018 * Math.sin(sp.getY(i) * 78)); sh.computeVertexNormals(); k.put(sh, 1.50, FLOOR + 1.32, SM, '#5f93a5', { ry: -Math.PI / 2, in: 'shutter' });
  k.box(1.50, FLOOR + 2.42, SM, 0.26, 0.30, 2.3, 0.04, '#4c7b8c', { on: 1, foot: 0 }); [-1.1, 1.1].forEach(function (q) { k.box(1.50, FLOOR + 0.2, SM + q, 0.12, 2.3, 0.1, 0.02, '#4c7b8c', { on: 1 }); }); k.box(1.45, FLOOR + 0.24, SM, 0.05, 0.05, 0.3, 0.015, IRON);
  k.box(1.25, 3.42, SM, 1.0, 0.13, S1 - S0, 0.03, WHITE, { foot: 0 }); for (i = 0; i < 14; i++) k.rod(0.80, 3.48, S0 + 0.15 + i * 0.188, 0.014, 0.85, '#3d5b52', { seg: 6, foot: 0 }); k.box(0.80, 4.34, SM, 0.06, 0.05, S1 - S0 - 0.1, 0.02, '#3d5b52', { foot: 0 }); pane(1.55, 4.75, 9.4, 0.95, 1.5, { frame: '#f3e4c6' }); pane(1.55, 4.75, 10.6, 0.8, 1.2, { frame: '#f3e4c6', lit: 1, glass: '#ffca7a' });
  [9.0, 9.35, 10.9].forEach(function (z, q) { k.turn(0.98, 3.48, z, [[0, 0], [0.09, 0], [0.12, 0.2], [0.13, 0.22], [0, 0.21]], '#b5532f', { foot: 0 }); clump(green, roll, 0.96, 3.92, z, 0.2, 0.26, 0.2, 60, 0.12, ['#5f8d42', '#7aa650', '#4a7a3a']); if (q === 1) clump(pink, roll, 0.9, 3.98, z, 0.2, 0.2, 0.2, 26, 0.08, ['#f0c04a', '#ffd66b']); });
  // Washing on a line
  k.tube([[0.72, 5.35, S0 + 0.1], [0.72, 5.28, SM], [0.72, 5.35, S1 - 0.1]], 0.006, IRON, { n: 8 }); [['#e8e0d0', 0.5, 8.95], ['#c8502f', 0.62, 9.55], ['#4a7ba0', 0.44, 10.15], ['#efc55a', 0.56, 10.72]].forEach(function (c) { k.box(0.72, 5.29 - c[1] / 2, c[2], 0.02, c[1], 0.42, 0.009, c[0], { foot: 0, rx: 0.02 }); });

  // ---------- The gym
  var G0 = 11.45, G1 = 17.0, DARK = '#35333a', AMBER = '#ff8a3c';
  k.box(1.62, FLOOR, G0 + 0.2, 0.3, 5.0, 0.4, 0.04, DARK, { on: 1 }); k.box(1.62, FLOOR, G1 - 0.35, 0.3, 5.0, 0.7, 0.04, DARK, { on: 1 }); k.box(1.62, FLOOR, 14.72, 0.3, 2.75, 0.18, 0.03, DARK, { on: 1 }); k.box(1.62, FLOOR + 2.75, (G0 + G1) / 2, 0.3, 2.25, G1 - G0, 0.04, DARK, { on: 1, foot: 0 }); k.box(1.62, FLOOR, 13.24, 0.3, 0.42, 2.8, 0.03, DARK, { on: 1 }); k.box(1.35, FLOOR + 2.68, (G0 + G1) / 2, 0.62, 0.1, G1 - G0, 0.03, '#26242a', { foot: 0 });
  k.box(1.32, FLOOR + 2.61, (G0 + G1) / 2, 0.5, 0.025, G1 - G0 - 0.3, 0.008, AMBER, { in: 'amber', foot: 0 }); k.box(1.40, FLOOR, DOOR, 0.5, 0.03, 1.2, 0.01, '#3b2f2a', { on: 1 });
  // Inside: floor, walls, lights
  k.floor = -1; k.box(4.0, FLOOR - 0.02, 14.2, 4.6, 0.06, 5.4, 0.01, '#4a4142', { in: 'room' }); k.box(6.1, 1.7, 14.2, 0.1, 3.2, 5.6, 0.01, '#d8a57a', { in: 'room' }); [G0 + 0.05, G1 - 0.05].forEach(function (z) { k.box(3.9, 1.7, z, 4.6, 3.2, 0.1, 0.01, '#c98f68', { in: 'room' }); }); k.box(3.9, 3.0, 14.2, 4.6, 0.1, 5.6, 0.01, '#54413a', { in: 'room' });
  [2.7, 4.3].forEach(function (x) { k.box(x, 2.92, 14.2, 0.12, 0.05, 4.4, 0.02, '#fff0d8', { in: 'tubes' }); }); k.box(6.03, 1.85, 12.9, 0.03, 1.7, 2.2, 0.01, '#8fa0ac', { in: 'mirror' });
  // The rack of dumbbells, a bench with a bar, the bag
  [0.45, 0.85, 1.25].forEach(function (y, q) { k.box(5.75, FLOOR + y, 13.0, 0.4, 0.05, 2.5, 0.015, IRON, { in: 'room', rz: 0.2 }); for (var n = 0; n < 8; n++) { var r = 0.055 + 0.006 * n + 0.01 * (2 - q), zz = 11.95 + n * 0.3; k.rod(5.62, FLOOR + y + 0.09, zz, 0.018, 0.3, '#c9ccd0', { in: 'steel', rz: -1.571, seg: 8 }); [5.60, 5.80].forEach(function (x) { k.rod(x, FLOOR + y + 0.09, zz, r, 0.09, q === 1 ? '#d9622b' : '#26262a', { in: 'gloss', rz: -1.571, seg: 12 }); }); } });
  k.box(3.2, FLOOR + 0.42, 13.1, 0.36, 0.1, 1.3, 0.04, '#c8502f', { in: 'room' }); [12.65, 13.5].forEach(function (z) { k.box(3.2, FLOOR, z, 0.3, 0.38, 0.07, 0.015, IRON, { on: 1, in: 'room' }); }); [2.72, 3.68].forEach(function (x) { k.box(x, FLOOR, 12.55, 0.06, 1.12, 0.06, 0.01, IRON, { on: 1, in: 'room' }); });
  k.rod(2.2, FLOOR + 1.12, 12.50, 0.016, 2.0, '#d5d8dc', { in: 'steel', rz: -1.571, seg: 8 }); [[2.30, 0.21], [2.38, 0.17], [3.96, 0.21], [3.90, 0.17]].forEach(function (p) { k.rod(p[0], FLOOR + 1.12, 12.50, p[1], 0.05, p[1] > 0.2 ? '#26262a' : '#d9622b', { in: 'gloss', rz: -1.571, seg: 22 }); });
  k.turn(4.6, FLOOR + 0.75, 16.0, [[0, 0], [0.15, 0.01], [0.17, 0.06], [0.17, 1.05], [0.14, 1.1], [0, 1.12]], '#b23a2a', { in: 'room' }); k.tube([[4.6, FLOOR + 1.86, 16.0], [4.6, 2.98, 16.0]], 0.01, IRON, { n: 1, in: 'room' }); k.floor = FLOOR;
  // The door is glass and stands open
  [0, 0.92].forEach(function (x) { k.box(1.80 + x, FLOOR + 1.28, 15.98, 0.05, 2.5, 0.05, 0.012, IRON); }); [0.05, 2.5].forEach(function (y) { k.box(2.26, FLOOR + y, 15.98, 0.95, 0.05, 0.05, 0.012, IRON); }); k.tube([[2.6, FLOOR + 0.95, 15.92], [2.6, FLOOR + 1.35, 15.92]], 0.014, '#d5d8dc', { n: 1, in: 'steel' });
  // GYM, bent from glass tube
  function neon(points, z0, w) { k.tube(points.map(function (p) { return [1.40, 3.42 + p[1] * 0.86, z0 + p[0] * w]; }), 0.036, '#fff', { in: 'neon', n: points.length * 6, tight: 0.001, seg: 9, foot: 0 }); }
  // From the road +z is to the right, so the letters run that way.
  var g = []; for (i = 0; i <= 22; i++) { var ga = mix(0.72, 5.75, i / 22); g.push([0.5 + 0.5 * Math.cos(ga), 0.5 + 0.5 * Math.sin(ga)]); } g.push([0.95, 0.46], [0.56, 0.46]);
  neon(g, 12.85, 0.84); neon([[0, 1], [0.25, 0.74], [0.5, 0.48], [0.5, 0.24], [0.5, 0]], 13.95, 0.80); neon([[1, 1], [0.75, 0.74], [0.5, 0.48]], 13.95, 0.80); neon([[0, 0], [0, 0.5], [0, 1], [0.25, 0.66], [0.5, 0.32], [0.75, 0.66], [1, 1], [1, 0.5], [1, 0]], 15.0, 0.90);

  // ---------- The rest of the street, and the other side of it
  function house(side, x, z, w, h, color, trim, lit) {
    var d = 7, s = side; k.box(x + s * d / 2, FLOOR, z, d, h, w - 0.12, 0.05, color, { on: 1 }); k.box(x + s * d / 2 - s * 0.12, FLOOR + h, z, d + 0.3, 0.16, w + 0.05, 0.04, trim, { on: 1, foot: 0 }); k.box(x, FLOOR, z, 0.12, 0.5, w - 0.12, 0.02, trim, { on: 1 });
    for (var y = 1.75; y < h - 0.8; y += 2.75) for (var n = 0, c = Math.max(1, Math.round(w / 2.1)); n < c; n++) pane(x, y, z - w / 2 + w * (n + 0.5) / c, 0.95, 1.2, { side: s, sill: trim, shade: trim, frame: WHITE, lit: roll() < lit, glass: roll() < 0 ? '' : undefined, cross: false });
    if (h > 5) for (n = 0; n < 1; n++) { k.box(x - s * 0.42, FLOOR + 3.05, z, 0.95, 0.12, w * 0.7, 0.03, WHITE, { foot: 0 }); k.box(x - s * 0.86, FLOOR + 3.95, z, 0.05, 0.05, w * 0.7, 0.02, trim, { foot: 0 }); for (var b = 0; b < w * 3.4; b++) k.rod(x - s * 0.86, FLOOR + 3.1, z - w * 0.34 + b * 0.2, 0.013, 0.85, trim, { seg: 5, foot: 0 }); }
    k.turn(x + s * 2.6, FLOOR + h + 0.16, z + w * 0.2, [[0, 0], [0.62, 0], [0.66, 0.1], [0.62, 0.95], [0.3, 1.15], [0, 1.18]], '#3b3a3d', { foot: 0 });
  }
  [[19.6, 5, 6.4, '#e3b77f', '#8f4a30'], [24.4, 4.4, 9, '#cfd3c4', '#5b7466'], [29.4, 5.4, 6, '#e6a78a', '#a04a34'], [35, 5.6, 8.6, '#ead9b4', '#7a5a42'], [41, 6, 6.6, '#b9c4cc', '#59707e'], [47.5, 6.6, 9.6, '#e0b98c', '#8f4a30']].forEach(function (h) { house(1, 1.6, h[0], h[1], h[2], h[3], h[4], 0.22); }); house(1, 1.6, -10.4, 5.6, 6.2, '#cddad0', '#4f7766', 0.2);
  [[-12, 6, 6.4, '#e2c49a', '#8f4a30'], [-5.6, 6, 9, '#c9d2cf', '#55707a'], [0.6, 5.8, 6, '#e8b694', '#a04a34'], [6.9, 6, 8.8, '#e9dbb8', '#6f5a48'], [13.3, 6, 6.2, '#b8cbbd', '#4f7766'], [19.9, 6.4, 6.2, '#e3ae8c', '#8f4a30'], [26.8, 6.6, 6.4, '#dcd2bd', '#7a5a42'], [34, 7, 6.6, '#c2c9d2', '#59707e'], [41.6, 7.4, 6.8, '#e6c79a', '#a04a34']].forEach(function (h) { house(-1, -12.6, h[0], h[1], h[2], h[3], h[4], 0.25); });
  // Towers far away, only shapes in the haze
  for (i = 0; i < 26; i++) { var tz = 62 + roll() * 70, tx = -62 + i * 5 + roll() * 3, th = 8 + roll() * roll() * 34; if (Math.abs(tx + 5) < 5 || tx < -22 && tx > -46) th = 5 + 4 * roll(); k.box(tx, 0, tz, 3 + roll() * 5, th, 5, 0.05, '#8d8088', { on: 1, in: 'far', foot: 0 }); }

  // Poles and wires, across the road. One of the lamps is still on.
  var PX = -9.55;
  [-6.2, 9.9, 25.5, 41].forEach(function (z, q) { k.rod(PX, FLOOR, z, 0.075, 6.3, '#8f857b', { seg: 10 }); [5.6, 6.0].forEach(function (y) { k.box(PX, FLOOR + y, z, 1.3, 0.07, 0.08, 0.015, '#6d5f55', { foot: 0 }); }); for (var n = 0; n < 4; n++) k.turn(PX - 0.55 + n * 0.37, FLOOR + (n % 2 ? 6.05 : 5.65), z, [[0, 0], [0.035, 0.02], [0.03, 0.06], [0.04, 0.1], [0, 0.12]], '#e9e2d4', { seg: 8, foot: 0 }); });
  for (i = 0; i < 4; i++) for (j = 0; j < 3; j++) { var a = [-6.2, 9.9, 25.5, 41][j], b = [-6.2, 9.9, 25.5, 41][j + 1], wx = PX - 0.55 + i * 0.37, wy = FLOOR + (i % 2 ? 6.16 : 5.76), pts = []; for (var q = 0; q <= 6; q++) pts.push([wx, wy - 0.42 * (1 - Math.pow(q / 3 - 1, 2)) - 0.05 * i, mix(a, b, q / 6)]); k.tube(pts, 0.011, '#2e2a2a', { n: 14, seg: 5, foot: 0, in: 'wire' }); }
  k.tube([[PX, 4.9, 9.9], [PX + 0.35, 5.35, 9.9], [PX + 1.0, 5.45, 9.9]], 0.03, '#6d5f55', { foot: 0 }); k.box(PX + 1.15, 5.43, 9.9, 0.5, 0.09, 0.2, 0.035, '#5a5049', { foot: 0 });

  // ---------- Trees. The pink trumpet tree is the one Bangalore waits for all year.
  function tree(x, z, h, spread, bark, list, colors, size, n, seed) {
    var r = dice(seed), top = [], b; k.limb([[x, FLOOR - 0.1, z], [x + 0.06, h * 0.22, z + 0.05], [x - 0.03, h * 0.42, z - 0.04], [x + 0.05, h * 0.6, z]], 0.17, 0.10, bark, { foot: 0.3 });
    for (b = 0; b < 7; b++) { var a = b * 2.4 + r() * 0.5, l = spread * (0.62 + 0.4 * r()), y0 = h * (0.40 + 0.03 * b), y1 = h * (0.70 + 0.24 * r()), ex = x + Math.cos(a) * l, ez = z + Math.sin(a) * l; k.limb([[x, y0, z], [x + Math.cos(a) * l * 0.35, mix(y0, y1, 0.5), z + Math.sin(a) * l * 0.35], [ex, y1, ez]], 0.075, 0.02, bark, { foot: 0 }); top.push([ex, y1 + 0.15, ez]); if (b % 2) top.push([x + Math.cos(a + 0.7) * l * 0.55, y1 + 0.45, z + Math.sin(a + 0.7) * l * 0.55]); }
    top.push([x, h * 1.02, z]); top.forEach(function (c) { var q = spread * (0.36 + 0.14 * r()); clump(list, r, c[0], c[1], c[2], q * 1.15, q * 0.72, q * 1.15, Math.round(n / top.length), size, colors); });
  }
  var ROSE = ['#f08fb0', '#f4a6c0', '#e8779f', '#f9c1d2', '#ee86a9'], LEAF = ['#5f8a3e', '#769d4a', '#4b7535', '#88a851'];
  tree(-0.86, 6.9, 4.9, 1.75, '#8a7566', pink, ROSE, 0.17, 2100, 5); tree(-0.86, 21.2, 5.4, 1.9, '#8a7566', pink, ROSE, 0.2, 1300, 9);
  tree(-10.6, 3.4, 6.2, 2.5, '#6d5848', green, LEAF, 0.26, 1500, 21); tree(-10.6, 16.6, 6.8, 2.8, '#6d5848', green, LEAF, 0.28, 1400, 23); tree(-10.6, 30, 6.4, 2.6, '#6d5848', green, LEAF, 0.3, 700, 27); tree(3.0, -6.9, 5.6, 1.8, '#6d5848', green, LEAF, 0.24, 900, 31);
  // Fallen blossom on the stones
  var flat = []; for (i = 0; i < 420; i++) { var fr = Math.pow(roll(), 0.7) * 2.9, fa = roll() * 6.283, fx = -0.86 + Math.cos(fa) * fr * 0.9, fz = 6.9 + Math.sin(fa) * fr * 1.25, road = fx < -1.38; if (fx > 1.35 || Math.abs(fx + 1.27) < 0.12) continue; flat.push({ p: [fx, (road ? 0.006 : FLOOR + 0.006) + 0.006 * roll(), fz], r: [-1.571 + (roll() - 0.5) * 0.4, 0, roll() * 6.3], s: 0.075 + 0.04 * roll(), c: ROSE[i % 5], k: 0.92, a: [0, 1, 0], d: 1 }); }

  var M = { clay: clay(), path: clay({ floor: 'path', rough: 0.86 }), road: clay({ floor: 'road', rough: 0.93 }), gloss: clay({ rough: 0.22, env: 1.2 }), steel: clay({ rough: 0.24, metal: 0.85, env: 1.3 }), brass: clay({ rough: 0.3, metal: 0.8 }), mirror: clay({ rough: 0.08, metal: 0.9 }), shutter: clay({ rough: 0.55, metal: 0.2 }), room: clay({ rough: 0.8 }), wire: clay(), far: clay(),
    warm: glow('#ffb35c', 1.5), bulb: glow('#ffd49a', 2.0), flame: glow('#5aa7ff', 1.6), amber: glow('#ff7a2c', 1.9), tubes: glow('#fff0d8', 2.2), neon: glow('#ff7a30', 3.2) };
  k.meshes(M).forEach(function (m) { if (/warm|bulb|flame|amber|tubes|neon/.test(m.name)) { m.castShadow = false; m.receiveShadow = false; } all.add(m); });
  all.add(leaves(green), leaves(pink), leaves(flat, { flat: 1 }));

  // The board over the tea stall
  var c = document.createElement('canvas'); c.width = 1024; c.height = 256; var x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#f6dfae'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '600 150px Geist, "Segoe UI", Arial, sans-serif'; x.fillText('Tea & Coffee', 512, 136, 960); var tx1 = new THREE.CanvasTexture(c); tx1.colorSpace = THREE.SRGBColorSpace; tx1.anisotropy = 8;
  var board = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 0.525), new THREE.MeshStandardMaterial({ map: tx1, transparent: true, roughness: 0.8 })); board.position.set(1.312, 3.36, TM); board.rotation.y = -Math.PI / 2; board.receiveShadow = true; all.add(board);

  // Glass in the front of the gym
  var pane1 = new THREE.Mesh(new THREE.PlaneGeometry(2.75, 2.3), new THREE.MeshStandardMaterial({ color: '#0c0d10', roughness: 0.05, metalness: 0, transparent: true, opacity: 0.16, envMapIntensity: 2.2 })); pane1.position.set(1.55, FLOOR + 1.57, 13.24); pane1.rotation.y = -Math.PI / 2; all.add(pane1);

  // ---------- Lamps
  var tea = new THREE.PointLight('#ffb066', 5.5, 5, 1.8); tea.position.set(1.25, 2.2, 6.7); var gym = new THREE.PointLight('#ffc998', 15, 8, 1.7); gym.position.set(3.4, 2.5, 14.4); var door = new THREE.PointLight('#ff8a45', 5, 6, 1.8); door.position.set(0.7, 3.0, 14.4); all.add(tea, gym, door);
  all.add(shine(1.5, 2.26, 6.7, 1.1, '#ffb060', 0.8), shine(1.44, FLOOR + 1.80, -1.9, 0.8, '#ffb060', 0.5), shine(1.44, FLOOR + 1.80, -0.5, 0.8, '#ffb060', 0.5)); all.add(shine(1.2, 3.86, 13.4, 4.2, '#ff6a24', 0.16), shine(1.2, 3.86, 15.2, 4.2, '#ff6a24', 0.16));
  var lampM = glow('#ffd9a0', 3), lamp = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.02, 0.13), lampM), lampS = shine(PX + 1.15, 5.34, 9.9, 1.5, '#ffbe78', 0.8); lamp.position.set(PX + 1.15, 5.375, 9.9); all.add(lamp, lampS);

  // ---------- The auto and the cats
  function thing(name, color, m, tint) { var p = props.parts[name], n = p.open.length, P = p.g.attributes.position.array, col = new Float32Array(n * 3), base = new THREE.Color(color), q = base.clone(); for (var i = 0; i < n; i++) { q.copy(base); if (tint) tint(P[i * 3], P[i * 3 + 1], P[i * 3 + 2], q); q.toArray(col, i * 3); } p.g.setAttribute('color', new THREE.BufferAttribute(col, 3)); p.g.setAttribute('open', new THREE.BufferAttribute(p.open, 1)); var o = new THREE.Mesh(p.g, m); o.castShadow = o.receiveShadow = true; return o; }
  var paint = clay({ rough: 0.38, env: 1.1 }), matte = clay({ rough: 0.8 }), auto = new THREE.Group();
  auto.add(thing('green', '#2c7a45', paint, function (x, y, z, c) { if (y > 0.635 && y < 0.665) c.set('#f0cf52'); }), thing('yellow', '#edbb34', clay({ rough: 0.55 })), thing('dark', '#2a2829', matte), thing('tyre', '#232122', matte), thing('metal', '#cdd0d2', M.steel), thing('lamp', '#fff3da', clay({ rough: 0.12 })), thing('tail', '#c8321f', paint), thing('plate', '#f2cf4a', matte)); auto.position.set(-2.35, 0, 19.2); auto.rotation.y = Math.PI + 0.05; all.add(auto);
  var rio = pair.rio(), koko = pair.koko(); rio.position.fromArray(CATS[0]); rio.rotation.y = -Math.PI / 2; koko.position.fromArray(CATS[1]); koko.rotation.y = Math.PI - 0.5; all.add(rio, koko);

  // ---------- What moves: blossom in the air, steam, birds. All of it depends on the time only, so the day can also run backwards.
  var N = 70, air = leaves(Array.from({ length: N }, function (_, i) { return { p: [0, 0, 0], r: [0, 0, 0], s: 0.1, c: ROSE[i % 5], a: [0, 1, 0], d: 1 }; }), { flat: 1 }), seeds = Array.from({ length: N }, function () { return [roll(), roll(), roll(), roll(), roll()]; }), mm = new THREE.Matrix4(), qq = new THREE.Quaternion(), ee = new THREE.Euler(), pp = new THREE.Vector3(), ss = new THREE.Vector3(); all.add(air);
  var puffs = Array.from({ length: 7 }, function () { var s = shine(0, 0, 0, 0.3, '#ffe9d2', 0.2); s.material = s.material.clone(); all.add(s); return s; });
  var wing = new THREE.BufferGeometry(); wing.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.12, 0, 0, -0.12, 0.5, 0, -0.06], 3)); var inkM = new THREE.MeshBasicMaterial({ color: '#4a3a40', side: THREE.DoubleSide }), flock = Array.from({ length: 9 }, function (_, i) { var b = new THREE.Group(), l = new THREE.Mesh(wing, inkM), r = new THREE.Mesh(wing, inkM); r.scale.x = -1; b.add(l, r); b.l = l; b.r = r; b.s = [roll(), roll(), roll()]; all.add(b); return b; });
  function move(t) {
    clock.value = t;
    for (var i = 0; i < N; i++) { var s = seeds[i], u = (t / (6.5 + 3 * s[3]) + s[0]) % 1; if (u < 0) u++; var y = mix(4.9, -0.1, u), f = 6.283 * (u * (1.5 + s[4]) + s[1]); pp.set(-0.86 + (s[1] - 0.5) * 3.6 + 0.35 * Math.sin(f) - 0.5 * u, Math.max(y, 0.02), 6.9 + (s[2] - 0.5) * 4.4 + 0.3 * Math.cos(f * 0.8) - 1.1 * u); qq.setFromEuler(ee.set(f * 1.3, f, 0.6 * Math.sin(f))); ss.setScalar(0.085 * sst(0, 0.05, u) * sst(1, 0.96, u)); mm.compose(pp, qq, ss); air.setMatrixAt(i, mm); } air.instanceMatrix.needsUpdate = true;
    puffs.forEach(function (p, i) { var u = ((t / 2.6 + i / 7) % 1 + 1) % 1; p.position.set(1.36 - 0.05 * u + 0.05 * Math.sin(u * 5 + i), FLOOR + 1.40 + 0.75 * u, 6.05 + 0.06 * Math.sin(u * 6 + i * 2)); p.scale.setScalar(0.22 + 0.50 * u); p.material.opacity = 0.55 * sst(0, 0.25, u) * (1 - u) * (1 - u); });
    flock.forEach(function (b, i) { b.position.set(-26 + t * 1.5 + b.s[0] * 9, 15 + b.s[1] * 4 + 0.4 * Math.sin(t + i), 62 + b.s[2] * 8); var a = 0.45 * Math.sin(t * (7 + b.s[1] * 2) + i * 2); b.l.rotation.z = a; b.r.rotation.z = -a; b.rotation.y = 1.4; });
    auto.position.y = 0.002 * Math.sin(t * 30);
  }
  function lampAt(on) { lampM.color.set('#ffd9a0').multiplyScalar(mix(0.35, 3, on)); lampS.material.opacity = on; }
  return { all: all, move: move, lamp: lampAt, rio: rio, koko: koko };
}
