// The fourth scene: table tennis in the evening, seen from the other end of the table. The nearer bat is the visitor's.
import { THREE, Kit, clay, glow, leaves, clump, shine, dice, sst, mix, grounded, skyline, palm, clock } from './kit.js';
import * as P from './poses.js';
import * as C from './cats.js';

var V = function (x, y, z) { return new THREE.Vector3(x, y, z); }, SUNDOWN = V(-0.62, 0.13, -0.77).normalize(), LOW = V(-0.70, 0.235, 0.24).normalize();
var TOP = 0.70, HALF = 1.16, WIDE = 0.66, NET = 0.13, HIS = -HALF - 0.02, OURS = HALF + 0.14, R = 0.020;
var SHOT = [
  [-1.0, 2.55, 1.35, 1.00, 0.10, 0.92, -0.75, 40],
  [0.0, 2.45, 1.35, 1.05, 0.10, 0.92, -0.75, 40],
  [3.0, 1.25, 1.42, 2.10, 0.03, 0.92, -0.75, 38],
  [4.8, 0.0, 1.50, 2.55, 0.0, 0.88, -0.75, 37],
  [14.0, 0.0, 1.50, 2.55, 0.0, 0.88, -0.75, 37],
  [15.0, 0.0, 1.50, 2.55, 0.0, 0.88, -0.75, 37]
];
export var PLAY = 4.6;
var WIN = 8; // after so many balls from the visitor he misses one

export async function make(film) {
  var set = film.stage({ haze: 0.0120, box: [-4.8, 4.8, 4.6, -4.2, 60], sharp: 1, bias: 0.018 }), scene = set.scene, k = new Kit(), far = new Kit(), roll = dice(9), green = [], bloom = [], me = film.me, focus = V(0, 0.93, -0.8), target = V(0, 0.7, -0.4), i;
  k.floor = 0; far.floor = -40; var WHITE = '#efe6d6', OXIDE = '#a4492f', DARK = '#2c2a2b';
  // ---------- A courtyard: brick wall, stone floor, a big tree, lights on a string
  k.box(0, -0.1, 0, 13, 0.2, 13, 0.01, '#b9a78f', { in: 'path', foot: 0 });
  k.box(0, 0, -4.1, 13, 1.62, 0.24, 0.02, '#a85d46', { on: 1, in: 'brick', foot: 0.3 }); k.box(0, 1.62, -4.1, 13.1, 0.08, 0.36, 0.025, WHITE, { on: 1 }); [-4.6, 4.6].forEach(function (x) { k.box(x, 0, 0, 0.24, 1.62, 8.2, 0.02, '#a85d46', { on: 1, in: 'brick', foot: 0.3 }); k.box(x, 1.62, 0, 0.36, 0.08, 8.3, 0.025, WHITE, { on: 1 }); }); [-4.6, -1.55, 1.55, 4.6].forEach(function (x) { k.box(x, 0, -4.05, 0.42, 1.80, 0.42, 0.02, '#9f543e', { on: 1, in: 'brick', foot: 0.3 }); k.box(x, 1.80, -4.05, 0.54, 0.08, 0.54, 0.025, WHITE, { on: 1 }); });
  await film.rest();
  // The table
  k.box(0, TOP - 0.026, 0, WIDE * 2, 0.026, HALF * 2, 0.006, '#1f5fa8', { on: 1, foot: 0, in: 'board' }); [[-WIDE + 0.008, 0, 0.016, HALF * 2], [WIDE - 0.008, 0, 0.016, HALF * 2], [0, 0, 0.006, HALF * 2], [0, -HALF + 0.008, WIDE * 2, 0.016], [0, HALF - 0.008, WIDE * 2, 0.016]].forEach(function (l) { k.box(l[0], TOP - 0.0006, l[1], l[2], 0.0016, l[3], 0.0005, '#f4f1ea', { on: 1, foot: 0, in: 'board' }); });
  k.box(0, TOP - 0.075, 0, WIDE * 2 - 0.16, 0.05, HALF * 2 - 0.16, 0.008, '#17477e', { on: 1, foot: 0 }); [-0.78, 0.78].forEach(function (z) { [-0.48, 0.48].forEach(function (x) { k.box(x, 0, z, 0.045, TOP - 0.07, 0.045, 0.008, DARK, { on: 1 }); }); k.box(0, 0.12, z, 0.96, 0.035, 0.035, 0.006, DARK, { on: 1 }); });
  [-WIDE - 0.07, WIDE + 0.07].forEach(function (x) { k.box(x, TOP - 0.03, 0, 0.014, NET + 0.04, 0.014, 0.004, DARK, { on: 1, foot: 0 }); }); k.box(0, TOP + NET - 0.012, 0, WIDE * 2 + 0.14, 0.014, 0.006, 0.002, '#f4f1ea', { on: 1, foot: 0 });
  var c = document.createElement('canvas'); c.width = 64; c.height = 64; var g = c.getContext('2d', { willReadFrequently: true }); g.strokeStyle = 'rgba(238,238,235,.95)'; g.lineWidth = 7; g.strokeRect(0, 0, 64, 64); var tex = new THREE.CanvasTexture(c); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(92, 8); tex.anisotropy = 8; tex.generateMipmaps = true; var net = new THREE.Mesh(new THREE.PlaneGeometry(WIDE * 2 + 0.14, NET - 0.01), new THREE.MeshStandardMaterial({ map: tex, transparent: true, side: THREE.DoubleSide, roughness: 1, depthWrite: false })); net.position.set(0, TOP + NET / 2 - 0.004, 0); scene.add(net);
  // A bench with a towel and a bottle, the scoreboard, pots
  k.box(-3.0, 0.38, -3.25, 1.5, 0.05, 0.40, 0.012, '#b98552', { on: 1 }); [-3.6, -2.4].forEach(function (x) { k.box(x, 0, -3.25, 0.07, 0.38, 0.34, 0.01, DARK, { on: 1 }); }); k.box(-3.25, 0.43, -3.22, 0.42, 0.035, 0.34, 0.015, '#e9e1d2', { on: 1 }); k.box(-3.25, 0.464, -3.22, 0.42, 0.006, 0.07, 0.002, OXIDE, { on: 1 }); k.turn(-2.62, 0.43, -3.25, [[0, 0], [0.036, 0], [0.038, 0.01], [0.038, 0.17], [0.022, 0.20], [0.022, 0.215]], '#dfe5e6', { in: 'gloss', foot: 0 }); k.turn(-2.62, 0.64, -3.25, [[0, 0], [0.026, 0], [0.026, 0.035], [0, 0.038]], '#4d7f7a', { foot: 0 });
  [[3.9, -3.3, 0.30, 1.25, 1], [3.2, -3.55, 0.22, 0.85, 0], [-4.05, -2.6, 0.24, 0.95, 1], [2.55, -3.62, 0.17, 0.6, 0], [4.05, -2.3, 0.22, 0.8, 0], [-1.0, -3.7, 0.20, 0.7, 0], [-0.4, -3.75, 0.15, 0.5, 1]].forEach(function (p, n) { var s = p[2]; k.turn(p[0], 0, p[1], [[0, 0], [s * 0.62, 0], [s * 0.95, s * 1.7], [s * 1.1, s * 1.75], [s * 1.1, s * 2.0], [s * 0.88, s * 2.0], [0, s * 1.9]], ['#e4d8c4', '#c06a3e', '#8d5a3a'][n % 3], { seg: 20 }); clump(green, roll, p[0], s * 2 + p[3] * 0.34, p[1], p[3] * 0.32, p[3] * 0.38, p[3] * 0.32, Math.round(120 * p[3]), 0.13, ['#4f7a3a', '#6a9446', '#3e6a35', '#7da653']); if (p[4]) clump(bloom, roll, p[0], s * 2 + p[3] * 0.42, p[1], p[3] * 0.33, p[3] * 0.32, p[3] * 0.33, Math.round(56 * p[3]), 0.09, n % 2 ? ['#d23a78', '#e2508c'] : ['#f0c04a', '#ffd66b']); }); await film.rest();
  // The tree over the wall, with yellow flowers
  k.limb([[3.0, 0, -4.9], [3.1, 1.6, -4.9], [2.8, 2.7, -4.8], [2.5, 3.5, -4.6]], 0.22, 0.10, '#6c5140'); [[[3.05, 2.0, -4.9], [3.9, 3.0, -4.7], [4.5, 3.7, -4.3]], [[2.8, 2.7, -4.8], [1.9, 3.3, -4.4], [1.2, 3.7, -4.0]], [[2.7, 2.9, -4.8], [3.1, 3.7, -4.4], [3.3, 4.2, -4.0]]].forEach(function (b) { k.limb(b, 0.09, 0.03, '#6c5140', { foot: 0 }); });
  [[1.3, 3.8, -4.0, 1.0], [2.4, 4.0, -4.4, 1.15], [3.4, 4.2, -4.1, 1.15], [4.4, 3.9, -4.3, 1.05], [2.0, 4.6, -4.6, 1.0], [3.5, 4.9, -4.7, 1.0]].forEach(function (b) { clump(green, roll, b[0], b[1], b[2], b[3], b[3] * 0.62, b[3], 210, 0.24, ['#5f8a3e', '#769d4a', '#4b7535']); clump(bloom, roll, b[0], b[1] + 0.05, b[2], b[3] * 1.04, b[3] * 0.66, b[3] * 1.04, 130, 0.17, ['#f2b632', '#ffd052', '#e79c22']); }); scene.add(leaves(green), leaves(bloom)); await film.rest();
  // Lights on a string over the yard; they come on as the sun goes down
  var bulbs = [], halos = []; [[[-4.6, 2.62, -3.9], [-1.6, 1.98, -2.9], [1.6, 2.62, -3.9]], [[1.6, 2.62, -3.9], [3.1, 2.02, -2.6], [4.6, 2.55, 0.6]], [[-4.6, 2.62, -3.9], [-3.6, 2.2, -1.4], [-4.6, 2.55, 1.0]]].forEach(function (l) { k.tube(l, 0.006, DARK, { n: 24, seg: 5, foot: 0 }); var cu = new THREE.CatmullRomCurve3(l.map(function (p) { return V(p[0], p[1], p[2]); })); for (var j = 1; j < 9; j++) { var p = cu.getPointAt(j / 9); bulbs.push([p.x, p.y - 0.055, p.z]); k.rod(p.x, p.y - 0.035, p.z, 0.012, 0.035, DARK, { seg: 8, foot: 0 }); } }); [[-4.6, -3.95], [1.6, -3.95], [4.6, 0.6], [-4.6, 1.0]].forEach(function (p) { k.rod(p[0], 0, p[1], 0.03, 2.66, DARK, { seg: 9 }); });
  var lit = glow('#ffc071', 1), globes = new THREE.InstancedMesh(new THREE.SphereGeometry(0.036, 12, 9), lit, bulbs.length), mm = new THREE.Matrix4(); bulbs.forEach(function (b, n) { globes.setMatrixAt(n, mm.makeTranslation(b[0], b[1], b[2])); var s = shine(b[0], b[1], b[2], 0.42, '#ffa94f', 0.3); halos.push(s); scene.add(s); }); globes.frustumCulled = false; scene.add(globes);
  // ---------- Behind the wall
  await skyline(far, roll, -1.2, -2.75, -0.35, 17, 64, film.rest); await film.rest(); palm(far, -3.6, -0.5, -7.2, 5.4, 0.7, roll); palm(far, -5.6, -0.5, -9.0, 6.6, 2.3, roll); palm(far, 6.6, -0.5, -8.6, 6.4, 1.8, roll); await film.rest();
  var M = { clay: clay(), path: clay({ floor: 'tile', rough: 0.9 }), board: clay({ rough: 0.42 }), gloss: clay({ rough: 0.3 }), brick: clay({ floor: 'brick', rough: 0.95 }), far: clay({ rough: 1 }), city: clay({ rough: 1, floor: 'city' }), frond: clay({ side: THREE.DoubleSide, rough: 0.7 }) };
  (await k.pour(M, film.rest)).concat(await far.pour(M, film.rest)).forEach(function (m) { if (/far|city|frond/.test(m.name)) m.castShadow = m.receiveShadow = false; scene.add(m); });
  scene.add(grounded([[0, 0.004, 0, 1.7, 2.7, 0, 0.55], [-3.0, 0.004, -3.25, 1.7, 0.6, 0, 0.5], [0, 0.004, -3.9, 13, 0.7, 0, 0.5], [3.9, 0.004, -3.3, 0.9, 0.9, 0, 0.5], [3.2, 0.004, -3.55, 0.7, 0.7, 0, 0.5], [-4.05, 0.004, -2.6, 0.75, 0.75, 0, 0.5]]));
  var rio = film.pair.rio(), koko = film.pair.koko(); rio.position.set(-1.55, 1.88, -4.02); rio.rotation.y = -1.2; koko.position.set(1.0, 1.70, -4.08); koko.rotation.y = -1.9; scene.add(rio, koko);
  // ---------- Bats and ball
  function bat(face) { var q = new Kit(); q.floor = -9; var disc = new THREE.CylinderGeometry(0.078, 0.078, 0.013, 32).rotateX(Math.PI / 2).scale(0.96, 1.05, 1); q.put(disc, 0, 0.155, 0, '#caa06c', { foot: 0 }); [[1, face], [-1, '#1d1c1e']].forEach(function (s) { q.put(new THREE.CylinderGeometry(0.0765, 0.0765, 0.003, 32).rotateX(Math.PI / 2).scale(0.96, 1.05, 1), 0, 0.157, s[0] * 0.0078, s[1], { foot: 0, in: 'rubber' }); }); q.box(0, 0.035, 0, 0.026, 0.115, 0.022, 0.008, '#b98552', { foot: 0 }); q.box(0, 0.082, 0, 0.05, 0.03, 0.013, 0.006, '#caa06c', { foot: 0 }); var o = new THREE.Group(); q.meshes({ clay: clay({ rough: 0.6 }), rubber: clay({ rough: 0.55 }) }).forEach(function (m) { o.add(m); }); return o; }
  var his = bat('#e0672c'), yours = bat('#d2342c'), grip = new THREE.Group(); grip.add(his); his.position.y = -0.030; me.hold('R', grip, [0.082, -0.031, 0], [0.30, 0, 1], [1, 0, 0]); grip.visible = false; scene.add(yours);
  var ball = new THREE.Mesh(new THREE.SphereGeometry(R, 20, 14), new THREE.MeshStandardMaterial({ color: '#fffaf0', roughness: 0.5, emissive: '#fffaf0', emissiveIntensity: 0.22 })); ball.castShadow = true; scene.add(ball); var trail = Array.from({ length: 9 }, function (n, j) { var m = new THREE.Mesh(ball.geometry, new THREE.MeshBasicMaterial({ color: '#fff3dc', transparent: true, opacity: 0.20 * (1 - j / 9), depthWrite: false })); m.scale.setScalar(1 - j * 0.07); scene.add(m); return m; }), past = [];
  await film.rest(); scene.environment = film.sky(18.3, SUNDOWN); var warm = new THREE.PointLight('#ffb060', 0, 9, 1.5), warm2 = new THREE.PointLight('#ffb060', 0, 9, 1.5); warm.position.set(-1.4, 2.3, -1.6); warm2.position.set(1.8, 2.4, -1.2); scene.add(warm, warm2);

  // ---------- The rally. It runs in real time, not with the film: a stroke starts at one bat, bounces once, and arrives at the other.
  var game = { count: 0, you: false, over: 0, done: false, won: false }, shot = null, meX = 0, meV = 0, batX = 0, batY = 0, tilt = 0, swing = 0, yourSwing = 0, tick = 0, hear = film.hear, was = null, touched = -9;
  // from who to who, where it starts and arrives, how long it takes. bounce: when it touches the table.
  function stroke(to, a, b, long) { shot = { to: to, a: a, b: b, t: 0, long: long, bounce: 0.60, hit: false, y0: a.y, y1: b.y }; }
  function serve(first) { var s = (roll() - 0.5) * 0.5; stroke('you', V(meX - 0.28, 0.98, HIS + 0.18), V(s, TOP + 0.20, OURS), 1.02); shot.first = first; swing = 1; }
  function where(q, out) { var u = q.t / q.long, B = q.bounce, x = mix(q.a.x, q.b.x, u), z = mix(q.a.z, q.b.z, u), y; if (u < B) { var v = u / B; y = mix(q.y0, TOP + R, v) + 4 * 0.17 * v * (1 - v); } else { var w = (u - B) / (1 - B); y = mix(TOP + R, q.y1, w) + 4 * 0.055 * w * (1 - w); } return out.set(x, y, z); }
  var now = game.ball = V(0, 1, 0), aim = V(0, 0, 0), ray = new THREE.Raycaster(), plane = new THREE.Plane(V(0, 0, -1), OURS), P2 = new THREE.Vector2();
  function reset() { shot = null; game.count = 0; game.you = game.done = game.won = false; game.over = 0; past.length = 0; meX = meV = 0; batX = 0.1; tick = 0; was = null; touched = -9; }
  return { scene: scene, game: game, enter: function () { me.wear({ bag: false }); grip.visible = true; reset(); }, leave: function () { grip.visible = false; },
    // While the visitor plays, the film waits here. One point, and then it hurries on to the next part.
    holds: function (t) { return t > PLAY + 1 && t < 13.2 && game.count > 0 && !game.done; }, hurry: function (t) { return game.done && game.over > 0.7 && t < 13.2 ? 5 : 1; },
    draw: function (t, life, dt, cam, h) {
      if (t < PLAY - 0.2 && game.done || t < PLAY - 1 && game.count) reset(); clock.value = life; dt = Math.min(0.05, Math.max(0, dt)); tick += dt; film.shoot(SHOT, t, focus, 0.35, 0.62); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
      var p = film.pointer, touch = false; if (p && t > PLAY - 1) { P2.set(p.x, p.y); ray.setFromCamera(P2, cam); if (ray.ray.intersectPlane(plane, aim)) { if (was == null || Math.abs(p.x - was) > 0.004) { if (was != null) { touched = tick; game.you = true; } was = p.x; } } }
      // Until the first ball is hit, a hand that is nowhere near it is not playing (it may be on its way to a button), and the bat plays by itself.
      if (t > PLAY - 1) touch = game.you && !game.done && (game.count > 0 || !!p && tick - touched < 1.6 && !(shot && shot.to === 'you' && Math.abs(aim.x - shot.b.x) > 0.5));
       if (game.you && tick - touched > 4 && !game.count) game.you = touch = false; // a hand that only passed by is not playing
      if (!shot && !game.over) serve(true);
      if (game.over) game.over += dt;
      if (shot) {
        var before = shot.t / shot.long; shot.t += dt; var u = shot.t / shot.long; if (before < shot.bounce && u >= shot.bounce) hear('table', shot.to === 'you' ? 0.9 : 0.55);
        if (u >= 1 && !shot.missed && !game.done) {
          if (shot.to === 'you') {
            var off = shot.b.x - batX; if (touch && Math.abs(off) > (game.count ? 0.24 : 0.5)) { // the first ball is easy
              shot.missed = game.done = true; game.over = 0.001; hear('miss'); }
            else { if (touch) game.count++; yourSwing = 1; hear('bat', 1); var go = Math.max(-0.44, Math.min(0.44, off * 1.9 + (touch ? 0 : (roll() - 0.5) * 0.8) + batX * 0.35)); stroke('him', V(shot.b.x, shot.b.y, OURS - 0.02), V(go, TOP + 0.26, HIS + 0.16), 1.0 - Math.min(0.22, game.count * 0.012)); }
          } else if (game.count >= WIN) { shot.missed = game.done = game.won = true; game.over = 0.001; hear('miss'); }
          else { swing = 1; hear('bat', 0.6); var side = (roll() - 0.5) * (game.you ? 0.84 : 0.7); stroke('you', V(shot.b.x, shot.b.y, HIS + 0.18), V(side, TOP + 0.17 + roll() * 0.08, OURS), 1.0 - Math.min(0.24, game.count * 0.013)); }
        }
        where(shot, now); if (shot.missed) { var o = shot.t - shot.long; now.set(shot.b.x + (shot.b.x - shot.a.x) * o * 0.8, Math.max(R, shot.b.y + 0.4 * o - 4 * o * o), shot.b.z + (shot.to === 'you' ? 1 : -1) * o * 2.6); }
      }
      ball.position.copy(now); ball.visible = !game.done || game.over < 1.2; past.unshift(now.clone()); if (past.length > 20) past.pop(); trail.forEach(function (m, n) { var q = past[n * 2 + 1]; m.visible = ball.visible && !!q && q.distanceTo(now) < 1.2; if (q) m.position.copy(q); });
      // He moves to where the ball comes, turns back for the stroke and follows through.
      var want = shot && shot.to === 'him' ? shot.b.x + 0.30 : (shot ? shot.b.x * -0.05 : 0) + 0.10; meV += ((want - meX) * 70 - meV * 14) * dt; meX += meV * dt; swing = Math.max(0, swing - dt * 2.1); var come = shot && shot.to === 'him' ? sst(0.25, 0.80, shot.t / shot.long) : 0, strike = shot && shot.to === 'him' ? sst(0.86, 1.0, shot.t / shot.long) : 0, after = swing;
      var ready = P.between(P.READY, P.BACK, come * (1 - strike)), pose = strike > 0 ? P.between(ready, P.HIT, strike) : after > 0.5 ? P.between(P.HIT, P.OVER, sst(1, 0.62, after)) : after > 0 ? P.between(P.READY, P.OVER, sst(0, 0.5, after)) : ready;
      if (game.over) pose = P.between(pose, P.CHEER, film.during(game.over, 0.1, 1.9, 0.35));
      var hop = Math.min(1, Math.abs(meV) * 0.9), bob = Math.abs(Math.sin(life * 7.4)) * 0.018 * (0.4 + hop), step = Math.sin(life * 14) * 0.05 * hop; pose = Object.assign({}, pose, { t: life, hips: [pose.hips[0] - meV * 0.02, pose.hips[1] + bob - 0.012, pose.hips[2]], tilt: [pose.tilt[0], pose.tilt[1], pose.tilt[2] - meV * 0.05], L: Object.assign({}, pose.L), R: Object.assign({}, pose.R) }); pose.L.foot = [pose.L.foot[0], pose.L.foot[1] + Math.max(0, step), pose.L.foot[2]]; pose.R.foot = [pose.R.foot[0], pose.R.foot[1] + Math.max(0, -step), pose.R.foot[2]];
      var dx = now.x - meX, dz = now.z - HIS + 0.3; pose.look = [Math.max(-0.7, Math.min(0.7, Math.atan2(dx, Math.max(0.3, dz)))), Math.max(-0.2, Math.min(0.3, Math.atan2(now.y - 1.15, Math.max(0.6, dz)) + 0.12))]; me.root.position.set(meX, 0, HIS - 0.30); me.root.rotation.y = 0; me.pose(pose);
      // Your bat: under the pointer, or by itself.
      var tx = shot ? (shot.to === 'you' ? shot.b.x : batX * 0.985) : 0, ty = shot && shot.to === 'you' ? shot.b.y : TOP + 0.20; if (touch) { tx = Math.max(-0.85, Math.min(0.85, aim.x)); ty = mix(ty, Math.max(TOP + 0.08, Math.min(TOP + 0.42, aim.y)), 0.35); } var quick = 1 - Math.exp(-dt * (touch ? 26 : 7)); batX += (tx - batX) * quick; batY += (ty - batY) * (1 - Math.exp(-dt * 12)); yourSwing = Math.max(0, yourSwing - dt * 3.4); var hit = Math.sin(Math.PI * yourSwing);
      tilt += ((tx - batX) * 2.2 - tilt) * (1 - Math.exp(-dt * 12)); var show = sst(2.4, 4.2, t); yours.visible = show > 0.01; yours.position.set(batX, batY - 0.155 - (1 - show) * 0.5, OURS + 0.05 - hit * 0.16); yours.rotation.set(-0.28 - hit * 0.55, 0.12 + tilt * 0.4, -0.42 + tilt * 0.6); yours.position.x -= Math.sin(-yours.rotation.z) * 0.155;
      var on = sst(18.25, 18.6, h) * 1.0 + 0.12; lit.color.set('#ffc071').multiplyScalar(0.6 + 6 * on); halos.forEach(function (s) { s.material.color.set('#ffa94f').multiplyScalar(0.42 * on); }); warm.intensity = warm2.intensity = 2.2 * on; rio.act(C.SIT, { life: life, look: now, quick: 11 }); koko.act(C.LOAF, { life: life, look: now, quick: 8 }); // both follow the ball
      set.light(h, LOW, target, 1.05, 1.35); film.sunset(SUNDOWN);
    } };
}
