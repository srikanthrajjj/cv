// The first scene: out of the gate at dawn, along the street, past the cats and the tea stall, into the gym.
import { THREE, SUN, sst, mix } from './kit.js';
import { STRIDE } from './me.js';
import { street, FLOOR, CATS } from './street.js';
import { SIT, HALT, halting, walking, washing, STRIDE as PACE } from './cats.js';

var SPEED = 1.06, V = function (x, y, z) { return new THREE.Vector3(x, y, z); };
var WAY = new THREE.CatmullRomCurve3([[1.75, -1.2], [0.95, -1.05], [0.42, -0.1], [0.28, 1.6], [0.24, 4.5], [0.16, 7.5], [0.18, 10.5], [0.26, 13.0], [0.72, 14.75], [1.70, 15.38], [2.85, 15.40], [3.38, 15.95], [3.15, 16.55], [2.55, 16.66]].map(function (p) { return V(p[0], FLOOR, p[1]); }), false, 'centripetal');
WAY.arcLengthDivisions = 800; var LONG = WAY.getLength();

// The camera: [t, where it is, what it looks at, how wide it sees]. It opens behind him with the sun ahead, then goes along on the road.
var SHOT = [
  [-1.0, -0.10, 1.70, -7.3, -0.95, 2.05, 4.0, 38],
  [1.2, -0.80, 1.62, -5.6, -0.40, 1.72, 3.6, 38],
  [3.2, -2.60, 1.46, -1.5, 0.80, 1.20, 2.7, 37],
  [5.2, -3.15, 1.36, 3.6, 0.55, 1.14, 4.3, 36],
  [7.2, -3.05, 1.32, 7.2, 0.55, 1.12, 6.0, 35],
  [9.2, -2.35, 1.36, 10.6, 0.35, 1.18, 8.3, 32],
  [11.2, -1.65, 1.42, 12.7, 0.15, 1.24, 10.2, 31],
  [13.2, -2.95, 1.40, 14.9, 0.55, 1.22, 12.4, 36],
  [15.2, -4.75, 1.50, 15.9, 1.00, 1.70, 14.3, 38],
  [17.4, -5.60, 1.62, 16.2, 1.20, 2.25, 14.5, 38],
  [20.0, -5.90, 1.68, 16.2, 1.20, 2.55, 14.4, 38],
  [23.0, -6.00, 1.70, 16.2, 1.20, 2.62, 14.4, 38]
];

var ARRIVE = 3.3, PER = 1.75, SLOW = 0.7; // when Rio is where he sits down, how many strides he makes in a second, and how long he takes to stop
var place = null; // the street: made once, and early if there is time
export function shape(props, pair) { place = place || street(props, pair); }
export async function make(film) {
  shape(film.props, film.pair); var me = film.me, set = film.stage({ haze: 0.0135, box: [-8.5, 5.5, 7.5, -5.5, 70], sharp: 1 }), p = V(0, 0, 0), d = V(0, 0, 0), eye = V(0, 0, 0), side = V(0, 0, 0), aim = V(0, 0, 0); set.scene.add(place.all);
  set.scene.environment = film.sky(6.1, SUN);
  function look(target, w, out) { side.copy(target).sub(eye); var yaw = Math.atan2(side.x, side.z) - me.root.rotation.y; yaw = Math.atan2(Math.sin(yaw), Math.cos(yaw)); out[0] += w * Math.max(-1.15, Math.min(1.15, yaw)); out[1] += w * Math.max(-0.45, Math.min(0.5, Math.atan2(side.y, Math.hypot(side.x, side.z)))); }
  var during = film.during, cats = V(CATS[0][0], 1.62, 4.1), kettle = V(1.6, 1.35, 6.4), sign = V(1.4, 3.6, 14.3);
  return { scene: set.scene, enter: function () { me.wear({}); }, draw: function (t, life, dt, cam, h) {
    var s = Math.min(LONG - 0.01, Math.max(0, 0.15 + SPEED * t)), u = s / LONG; WAY.getPointAt(u, p); WAY.getTangentAt(u, d);
    me.root.position.copy(p); p.y += sst(1.2, 1.5, p.x) * sst(14.9, 15.1, p.z) * 0.02; me.root.position.y = p.y; me.root.rotation.y = Math.atan2(d.x, d.z);
    // A narrow screen sees less to the sides: it keeps him in the middle and steps back.
    var inside = sst(14.0, 16.0, t); film.shoot(SHOT, t, aim.set(mix(p.x, 1.4, inside), mix(1.15, 2.3, inside), mix(p.z, 14.5, inside)), 0.72, 0.42);
    eye.set(p.x, p.y + 1.48, p.z); var g = [0, 0], hello = during(t, 8.9, 12.3, 0.55); look(cats, 0.8 * during(t, 2.6, 5.1, 0.6), g); look(kettle, 0.7 * during(t, 5.6, 7.6, 0.6), g); look(cam.position, 0.95 * hello, g); look(sign, 0.8 * during(t, 12.7, 14.6, 0.6), g);
    me.walk(s / STRIDE, { t: life + 1.3, yaw: g[0], up: g[1], wave: during(t, 9.25, 11.9, 0.42) });
    // Rio walks along the wall beside him, sits down and watches him go by. Koko washes, and looks up when he comes.
    var w = Math.max(0, ARRIVE - t), rio = place.rio, koko = place.koko, sat = (t - ARRIVE) / 1.6; w = PER * (w < SLOW ? w * w / (2 * SLOW) : w - SLOW / 2); rio.position.z = CATS[0][2] - w * PACE * 0.0115; eye.y = p.y + 1.42;
    rio.act(t < ARRIVE ? walking(HALT - w) : sat < 1 ? halting(sat) : SIT, { life: life, look: eye, by: sst(ARRIVE - 0.9, ARRIVE + 0.6, t) });
    koko.act(washing(t + 0.9), { life: life, look: eye, by: sst(1.8, 2.6, t) });
    place.move(life); place.lamp(1 - sst(9.6, 9.9, t)); set.light(h, SUN, side.set(p.x - 0.6, 1.2, p.z + 2.0), 1);
  } };
}
