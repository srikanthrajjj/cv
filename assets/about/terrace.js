// The second scene: yoga on the terrace while the city wakes up. Koko joins in.
import { THREE, Kit, clay, glow, leaves, clump, dice, sst, mix, wall, palm, grounded, clock } from './kit.js';
import * as P from './poses.js';
import * as C from './cats.js';

var SUNNY = new THREE.Vector3(-0.50, 0.30, 0.81).normalize(), V = function (x, y, z) { return new THREE.Vector3(x, y, z); };
var SHOT = [
  [-1.0, 1.95, 1.05, -2.28, 0.05, 1.02, 0.8, 47],
  [0.0, 2.05, 1.05, -2.20, 0.05, 1.02, 0.8, 47], // in front of the washing, or it would hang before his head
  [3.6, 3.05, 1.10, -1.30, 0.00, 1.00, 0.3, 38],
  [6.6, 2.75, 1.05, 2.05, 0.10, 0.90, 0.1, 37],
  [9.2, 1.15, 0.80, 3.15, 0.22, 0.88, 0.1, 37],
  [12.5, 0.45, 0.72, 3.25, 0.24, 0.90, 0.1, 37],
  [14.0, 0.35, 0.72, 3.25, 0.24, 0.90, 0.1, 37]
];

export async function make(film) {
  var set = film.stage({ haze: 0.0115, box: [-5.5, 5.5, 5.5, -4.5, 60], sharp: 1 }), scene = set.scene, k = new Kit(), far = new Kit(), roll = dice(41), green = [], bloom = [], i, me = film.me, focus = V(0.15, 0.92, 0.1), target = V(0, 0.8, 0.4);
  var WHITE = '#efe6d6', OXIDE = '#a4492f', TERRA = '#b86a45', IRON = '#2c2a2b'; k.floor = 0; far.floor = -40;
  // The terrace, with a wall round it that is just high enough to lean on
  k.box(0, -0.1, 0.2, 11, 0.2, 9.4, 0.01, TERRA, { in: 'path', foot: 0 });
  [[0, 4.8, 11, 0.2], [-5.4, 0.2, 0.2, 9.4], [5.4, 0.2, 0.2, 9.4]].forEach(function (w) { k.box(w[0], 0, w[1], w[2], 0.78, w[3], 0.02, WHITE, { on: 1, foot: 0.4 }); k.box(w[0], 0.78, w[1], w[2] + 0.1, 0.07, w[3] + 0.1, 0.025, OXIDE, { on: 1 }); }); await film.rest();
  // The little house of the stairs, a door in it, the water tank on top
  wall(k, 'x', -3.4, -5.3, 5.3, 0, 0.78, 0.2, WHITE); k.box(0, 0.78, -3.4, 10.8, 0.07, 0.3, 0.025, OXIDE, { on: 1 });
  k.box(-2.7, 0, -2.75, 2.7, 2.35, 1.5, 0.03, '#e7cfa2', { on: 1 }); k.box(-2.7, 2.35, -2.7, 3.0, 0.1, 1.85, 0.03, OXIDE, { on: 1 }); k.box(-2.3, 0, -1.99, 0.92, 1.98, 0.06, 0.01, WHITE, { on: 1 }); k.box(-2.3, 0, -1.965, 0.76, 1.88, 0.06, 0.01, '#3f7d78', { on: 1 }); [0.55, 1.35].forEach(function (y) { k.box(-2.3, y, -1.93, 0.56, 0.6, 0.02, 0.01, '#37706b'); }); k.ball(-2.02, 0.98, -1.91, 0.03, '#d8a441'); await film.rest();
  k.box(-3.55, 1.25, -1.99, 0.5, 0.62, 0.05, 0.01, WHITE); k.box(-3.55, 1.25, -1.97, 0.4, 0.52, 0.05, 0.005, '#3a4650', { in: 'gloss' });
  k.turn(-3.1, 2.45, -2.8, [[0, 0], [0.56, 0], [0.60, 0.08], [0.60, 0.30], [0.57, 0.33], [0.60, 0.36], [0.60, 0.60], [0.57, 0.63], [0.60, 0.66], [0.58, 0.88], [0.30, 1.06], [0.16, 1.08], [0.16, 1.16], [0, 1.18]], '#2f2e31', { in: 'gloss', seg: 28, foot: 0 }); k.tube([[-2.4, 0.1, -1.92], [-2.45, 2.2, -1.93]].map(function (p) { return [p[0] + 0.98, p[1], p[2] - 0.0]; }), 0.022, '#cfd3d4', { n: 2 });
  // Washing on a line between two poles
  [[1.1, -2.6], [4.7, -2.4]].forEach(function (p) { k.rod(p[0], 0, p[1], 0.03, 1.95, '#8f857b', { seg: 8 }); k.box(p[0], 1.92, p[1], 0.05, 0.05, 0.5, 0.012, '#8f857b', { foot: 0 }); });
  k.tube([[1.1, 1.92, -2.6], [2.9, 1.82, -2.5], [4.7, 1.92, -2.4]], 0.006, IRON, { n: 10, seg: 5, foot: 0 }); await film.rest();
  var cloths = [['#e9e1d2', 1.55, 0.62, 0.72], ['#cf5a34', 2.25, 0.52, 0.86], ['#3f7f9c', 2.95, 0.62, 0.70], ['#eec25a', 3.60, 0.44, 0.62], ['#e8dfd0', 4.15, 0.46, 0.80]].map(function (c, n) { var g = new THREE.PlaneGeometry(c[2], c[3], 10, 12).translate(0, -c[3] / 2, 0), q = new Kit(); q.floor = -9; q.put(g, 0, 0, 0, c[0], { foot: 0 }); var m = q.meshes({ clay: clay({ side: THREE.DoubleSide, rough: 0.95 }) })[0]; m.position.set(c[1], 1.86, -2.56 + (c[1] - 1.1) * 0.055); scene.add(m); return m; });
  // Plants in pots along the walls, as on every terrace here
  [[-4.7, 3.9, 0.26, 1.0, 0], [-3.9, 4.2, 0.22, 0.8, 1], [-3.2, 4.3, 0.18, 0.6, 0], [4.7, 3.8, 0.28, 1.1, 1], [4.6, 2.9, 0.2, 0.7, 0], [-4.8, 1.2, 0.24, 0.9, 1], [4.8, -0.8, 0.24, 0.9, 0], [4.75, 0.4, 0.19, 0.6, 1], [-0.9, -2.95, 0.22, 0.8, 0], [0.15, -3.0, 0.26, 1.0, 1], [-4.75, -1.0, 0.25, 0.9, 0]].forEach(function (p, n) {
    var s = p[2]; k.turn(p[0], 0, p[1], [[0, 0], [s * 0.62, 0], [s * 0.95, s * 1.7], [s * 1.1, s * 1.75], [s * 1.1, s * 2.0], [s * 0.88, s * 2.0], [0, s * 1.9]], ['#b5532f', '#c06a3e', '#e4d8c4', '#8d5a3a'][n % 4], { seg: 20 }); clump(green, roll, p[0], s * 2 + p[3] * 0.34, p[1], p[3] * 0.32, p[3] * 0.38, p[3] * 0.32, Math.round(120 * p[3]), 0.13, ['#4f7a3a', '#6a9446', '#3e6a35', '#7da653']); if (p[4]) clump(bloom, roll, p[0], s * 2 + p[3] * 0.42, p[1], p[3] * 0.33, p[3] * 0.32, p[3] * 0.33, Math.round(50 * p[3]), 0.09, [['#d23a78', '#e2508c'], ['#f0c04a', '#ffd66b'], ['#f3ede2', '#ffd9d2']][n % 3]);
  });
  // The mat, a water bottle, his shoes beside it
  k.box(0.02, 0, 0.12, 0.74, 0.016, 1.9, 0.006, '#3d8f88', { on: 1, foot: 0, open: 1 }); k.box(0.02, 0.0165, 0.12, 0.62, 0.002, 1.78, 0.001, '#46a098', { on: 1, foot: 0 }); k.box(-1.12, 0, -0.10, 0.5, 0.012, 0.98, 0.005, '#d9764a', { on: 1, foot: 0, ry: 0.22 });
  k.turn(-0.56, 0, -0.86, [[0, 0], [0.036, 0], [0.038, 0.01], [0.038, 0.17], [0.022, 0.20], [0.022, 0.215]], '#dfe5e6', { in: 'gloss' }); k.turn(-0.56, 0.21, -0.86, [[0, 0], [0.026, 0], [0.026, 0.035], [0, 0.038]], '#e0672c');
  scene.add(leaves(green), leaves(bloom)); await film.rest();
  // The city below: roofs with tanks and trees between them, palms, and towers in the haze. The sun comes up behind it.
  far.box(0, -9.2, 0, 400, 0.4, 400, 0.01, '#6f6a50', { in: 'far', foot: 0 }); var tops = [], pal = ['#e3b77f', '#cfd3c4', '#e6a78a', '#ead9b4', '#b9c4cc', '#e0b98c', '#d7c6ae', '#c9b29a'];
  for (i = 0; i < 150; i++) { var a = roll() * 6.283, d = 11 + Math.pow(roll(), 0.7) * 78, x = Math.cos(a) * d, z = Math.sin(a) * d, h = 4.5 + roll() * 4.6 + sst(34, 80, d) * roll() * 7, w = 5 + roll() * 5, q = 5 + roll() * 5; if (Math.abs(x) < 9 && Math.abs(z) < 9) continue; far.box(x, -9, z, w, h, q, 0.05, pal[i % 8], { on: 1, in: 'city', foot: 0 }); far.box(x, -9 + h, z, w + 0.2, 0.35, q + 0.2, 0.04, i % 3 ? '#efe6d6' : OXIDE, { on: 1, in: 'far', foot: 0 }); if (d < 48) { far.turn(x + w * 0.2, -8.65 + h, z - q * 0.2, [[0, 0], [0.6, 0], [0.62, 0.9], [0.3, 1.1], [0, 1.12]], i % 2 ? '#2f2e31' : '#d9dde0', { in: 'far', foot: 0, seg: 12 }); if (roll() < 0.5) far.box(x - w * 0.2, -8.65 + h, z + q * 0.15, 1.7, 1.9, 1.7, 0.03, pal[(i + 3) % 8], { on: 1, in: 'far', foot: 0 }); } if (i % 6 === 0) await film.rest(); }
  for (i = 0; i < 24; i++) { var a2 = -0.35 + i * 0.16 + roll() * 0.1, d2 = 110 + roll() * 50, hh = 14 + roll() * roll() * 36; far.box(Math.cos(a2) * d2, -9, Math.sin(a2) * d2, 7 + roll() * 7, hh, 7, 0.05, '#93868c', { on: 1, in: 'far', foot: 0 }); } await film.rest();
  var tree = []; for (i = 0; i < 44; i++) { var a3 = roll() * 6.283, d3 = 10 + roll() * 40; clump(tree, roll, Math.cos(a3) * d3, -4.2 + roll() * 2.4, Math.sin(a3) * d3, 2.6, 2.0, 2.6, 60, 0.95, ['#5f8a3e', '#769d4a', '#4b7535', '#88a851']); if (i % 11 === 10) await film.rest(); } scene.add(leaves(tree, { flat: 1 })); await film.rest();
  for (var p of [[-7.6, 7.4, 8.8, 2.6], [7.4, 9.4, 9.6, 0.4], [-12.5, 13, 10, 1.2], [9.6, -5.2, 10.6, 4.4], [-9.8, -3.6, 9.4, 3.0], [15, 17, 9.4, 2.2], [3.4, 17, 8.8, 0.2]]) { palm(far, p[0], -8.6, p[1], p[2] + 1.2, p[3], roll); await film.rest(); }
  var M = { clay: clay(), path: clay({ floor: 'tile', rough: 0.85 }), gloss: clay({ rough: 0.35 }), far: clay({ rough: 1 }), city: clay({ rough: 1, floor: 'city' }), frond: clay({ side: THREE.DoubleSide, rough: 0.7 }) };
  (await k.pour(M, film.rest)).concat(await far.pour(M, film.rest)).forEach(function (m) { if (/far|city|frond/.test(m.name)) m.castShadow = false; scene.add(m); });
  scene.add(grounded([[0.02, 0.004, 0.12, 0.95, 2.15, 0, 0.4], [-1.12, 0.004, -0.10, 0.66, 1.15, 0.22, 0.35], [-2.7, 0.004, -2.0, 3.4, 0.6, 0, 0.5], [0, 0.004, 4.62, 11, 0.5, 0, 0.45]]));
  var koko = film.pair.koko(), rio = film.pair.rio(), face = new THREE.Vector3(); koko.position.set(-1.12, 0.012, -0.14); koko.rotation.y = -Math.PI / 2 + 0.22; rio.position.set(-1.25, 0, 1.12); rio.rotation.y = -1.9; scene.add(koko, rio);
  // Birds
  var wing = new THREE.BufferGeometry(); wing.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.12, 0, 0, -0.12, 0.5, 0, -0.06], 3)); var ink = new THREE.MeshBasicMaterial({ color: '#4a3a40', side: THREE.DoubleSide }), flock = Array.from({ length: 11 }, function () { var b = new THREE.Group(), l = new THREE.Mesh(wing, ink), r = new THREE.Mesh(wing, ink); r.scale.x = -1; b.add(l, r); b.l = l; b.r = r; b.s = [roll(), roll(), roll()]; scene.add(b); return b; });
  await film.rest(); scene.environment = film.sky(7.4, SUNNY);

  return { scene: scene, enter: function () { me.wear({ bag: false, shoes: false }); }, draw: function (t, life, dt, cam, h) {
    clock.value = life; me.root.position.set(0.02, 0.018, 0.1); me.root.rotation.y = 0;
    // Palms together, up to the sky, back to the chest, then on one leg and up again. He breathes, and on one leg he sways a little.
    var up = film.during(t, 0.9, 5.4, 1.6), leg = sst(5.0, 6.8, t), high = sst(7.4, 9.4, t), pose = P.between(P.PRAY, P.RISE, up); if (leg > 0) pose = P.between(pose, P.between(P.TREE, P.TREEUP, high), leg);
    var b = Math.sin(life * 1.5), sway = leg * (0.010 * Math.sin(life * 1.9) + 0.006 * Math.sin(life * 3.1)); pose = Object.assign({}, pose, { t: life, chest: [pose.chest[0] - 0.012 * b, 0, sway * 2], tilt: [pose.tilt[0], pose.tilt[1], pose.tilt[2] + sway], head: [pose.head[0], pose.head[1], -sway * 2.5], look: [pose.look[0], pose.look[1] * (1 - 0.6 * high)], squint: Math.max(pose.squint * (1 - up * 0.9), 0.0) * (1 - high * 0.35) }); me.pose(pose);
    // Koko stretches when he does, sits down, looks at him, and washes. Rio sleeps through all of it.
    koko.act(t < 4.6 ? C.stretch(Math.min(1, Math.max(0, (t - 0.9) / 3.6))) : t < 6 ? C.sitting((t - 4.6) / 1.4) : C.washing(t - 8.4), { life: life, look: face.set(0.02, 1.5, 0.1), by: sst(5.2, 6.4, t) * (1 - film.during(t, 8.2, 11.2, 0.4)) }); rio.act(C.SLEEP, { life: life, calm: 1 });
    cloths.forEach(function (m, n) { m.rotation.x = 0.10 * Math.sin(life * 1.25 + n * 0.9) + 0.05 * Math.sin(life * 2.3 + n); m.rotation.y = 0.05 * Math.sin(life * 0.9 + n * 1.7); });
    flock.forEach(function (b, n) { b.position.set(-22 + life * 1.6 + b.s[0] * 12, 9 + b.s[1] * 5 + 0.4 * Math.sin(life + n), 46 + b.s[2] * 10); var a = 0.45 * Math.sin(life * (7 + b.s[1] * 2) + n * 2); b.l.rotation.z = a; b.r.rotation.z = -a; b.rotation.y = 1.4; });
    film.shoot(SHOT, t, focus, 0.75, 0.5); set.light(h, SUNNY, target, 1);
  } };
}
