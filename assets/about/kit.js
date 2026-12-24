// What the street is made with: the dawn sky and its haze, a few kinds of matter, and a box of simple rounded shapes.
import * as THREE from './three.min.js';
export { THREE };
export function sst(a, b, v) { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); }
export function mix(a, b, t) { return a + (b - a) * t; }
export function dice(s) { return function () { s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// ---------- Light. One sky for the whole day: every scene has it, and the hour says what it looks like.
export var SUN = new THREE.Vector3(-0.40, 0.235, 0.87).normalize(), SUNLIGHT = new THREE.Color('#ffbd80'), clock = { value: 0 };
var W3 = function () { return { value: new THREE.Vector3() }; };
export var air = { SUN: { value: SUN.clone() }, uLow: W3(), uHigh: W3(), uWarm: W3(), uHot: W3(), uCore: W3(), uDisc: W3(), uCloud: W3(), uCloudSun: W3(), uStars: { value: 0 }, uLamps: { value: 0 } };
// The hour: sky around, sky above, the horizon under the sun, the glow, the light close to it, the disc, clouds, clouds near the sun, stars, lamps in the windows, the colour of the light and how strong it is, and the light of the sky.
var HOURS = [
  [6.1, [0.56, 0.40, 0.50], [0.13, 0.25, 0.52], [0.92, 0.42, 0.25], [1.20, 0.50, 0.14], [1.70, 0.88, 0.34], [14, 9, 4.4], [0.86, 0.60, 0.58], [1.55, 0.98, 0.62], 0, 0.35, [1.0, 0.509, 0.216], 4.6, 0.95],
  [7.4, [0.62, 0.62, 0.70], [0.14, 0.33, 0.68], [1.00, 0.66, 0.42], [1.10, 0.62, 0.26], [1.70, 1.10, 0.60], [14, 11, 7], [0.95, 0.80, 0.78], [1.60, 1.22, 0.90], 0, 0.1, [1.0, 0.67, 0.38], 5.0, 1.0],
  [10.5, [0.62, 0.78, 0.94], [0.09, 0.29, 0.72], [0.88, 0.88, 0.88], [0.40, 0.36, 0.28], [1.40, 1.30, 1.10], [14, 13, 11], [1.05, 1.05, 1.08], [1.40, 1.34, 1.24], 0, 0, [1.0, 0.86, 0.70], 5.2, 1.05],
  [15.0, [0.64, 0.75, 0.88], [0.10, 0.28, 0.68], [0.98, 0.86, 0.70], [0.60, 0.46, 0.28], [1.50, 1.20, 0.86], [14, 12, 9], [1.02, 0.98, 0.96], [1.45, 1.28, 1.04], 0, 0, [1.0, 0.79, 0.55], 5.0, 1.0],
  [17.3, [0.62, 0.52, 0.60], [0.12, 0.24, 0.56], [1.05, 0.56, 0.28], [1.20, 0.52, 0.16], [1.80, 1.00, 0.42], [14, 9, 4.4], [0.92, 0.66, 0.60], [1.62, 1.00, 0.58], 0, 0.25, [1.0, 0.54, 0.25], 4.7, 0.9],
  [18.5, [0.42, 0.25, 0.42], [0.07, 0.11, 0.34], [1.05, 0.32, 0.15], [1.35, 0.36, 0.09], [1.90, 0.72, 0.22], [13, 6, 2.4], [0.66, 0.34, 0.42], [1.55, 0.62, 0.32], 0.08, 0.8, [1.0, 0.36, 0.13], 4.2, 0.7],
  [19.2, [0.15, 0.12, 0.26], [0.026, 0.045, 0.16], [0.46, 0.17, 0.17], [0.50, 0.14, 0.08], [0.40, 0.14, 0.08], [0, 0, 0], [0.22, 0.16, 0.26], [0.50, 0.24, 0.24], 0.5, 1.2, [0.75, 0.42, 0.40], 1.2, 0.45],
  [20.4, [0.050, 0.062, 0.135], [0.012, 0.022, 0.070], [0.105, 0.080, 0.125], [0.05, 0.05, 0.08], [0.10, 0.12, 0.18], [3.4, 3.5, 3.6], [0.060, 0.068, 0.120], [0.12, 0.13, 0.19], 1, 1.4, [0.50, 0.62, 1.0], 0.7, 0.3],
  [24.0, [0.040, 0.050, 0.115], [0.010, 0.018, 0.060], [0.080, 0.064, 0.105], [0.05, 0.05, 0.08], [0.10, 0.12, 0.18], [3.4, 3.5, 3.6], [0.050, 0.058, 0.110], [0.12, 0.13, 0.19], 1, 1.1, [0.50, 0.62, 1.0], 0.7, 0.28]
];
export function hour(h, sun) {
  var i = 0; while (i < HOURS.length - 2 && h > HOURS[i + 1][0]) i++; var a = HOURS[i], b = HOURS[i + 1], k = Math.min(1, Math.max(0, (h - a[0]) / (b[0] - a[0]))), v = function (n) { return typeof a[n] === 'number' ? mix(a[n], b[n], k) : a[n].map(function (x, c) { return mix(x, b[n][c], k); }); };
  ['uLow', 'uHigh', 'uWarm', 'uHot', 'uCore', 'uDisc', 'uCloud', 'uCloudSun'].forEach(function (n, q) { air[n].value.fromArray(v(q + 1)); }); air.uStars.value = v(9); air.uLamps.value = v(10); if (sun) air.SUN.value.copy(sun).normalize();
  return { color: new THREE.Color().fromArray(v(11)), power: v(12), sky: v(13) };
}
hour(6.1, SUN);
var SKY = 'uniform vec3 SUN, uLow, uHigh, uWarm, uHot, uCore;\n' +
  'vec3 dawn(vec3 d) { float s = max(dot(d, SUN), 0.0), h = clamp(d.y, 0.0, 1.0), low = pow(1.0 - h, 4.0);\n' +
  '  vec3 c = mix(uLow, uHigh, pow(h, 0.58));\n' +
  '  c = mix(c, uWarm, low * (0.34 + 0.66 * pow(s, 1.6)));\n' +
  '  c += uHot * pow(s, 8.0) * 0.40 * (0.35 + 0.65 * low) + uCore * pow(s, 70.0) * 0.80;\n  return c; }\n' +
  'float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }\n' +
  'float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }\n' +
  'float cloudy(vec2 p) { return noise(p) * 0.5 + noise(p * 2.1 + 3.1) * 0.27 + noise(p * 4.3 + 7.7) * 0.15 + noise(p * 8.9) * 0.08; }\n';
// Whatever stands in the haze needs to know the sky.
export function airy(s) { Object.assign(s.uniforms, air); }
THREE.Material.prototype.onBeforeCompile = airy;
// The haze has the colour of the sky behind it, so it glows towards the sun. It goes in before the tones are set, not after.
var C = THREE.ShaderChunk;
C.fog_pars_vertex = '#ifdef USE_FOG\nvarying vec3 vFar;\n#endif'; C.fog_vertex = '#ifdef USE_FOG\nvFar = mvPosition.xyz;\n#endif';
C.fog_pars_fragment = '#ifdef USE_FOG\nvarying vec3 vFar; uniform float fogDensity; uniform vec3 fogColor;\n' + SKY + '#endif'; C.fog_fragment = '';
C.tonemapping_fragment = '#ifdef USE_FOG\n{ float l = length(vFar); vec3 d = normalize((vec4(vFar, 0.0) * viewMatrix).xyz); float f = 1.0 - exp(-pow(l * fogDensity, 1.35)); f *= mix(1.0, 0.6, smoothstep(0.0, 0.4, d.y)); f = clamp(f + 0.10 * pow(max(dot(d, SUN), 0.0), 6.0) * smoothstep(2.0, 16.0, l), 0.0, 1.0); gl_FragColor.rgb = mix(gl_FragColor.rgb, dawn(normalize(vec3(d.x, max(d.y, 0.0) * 0.7 + 0.015, d.z))) * 0.94, f * fogColor.r); }\n#endif\n' + C.tonemapping_fragment;

export function dome() {
  var m = new THREE.Mesh(new THREE.SphereGeometry(300, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: Object.assign({ disc: { value: 1 }, t: clock }, air),
    vertexShader: 'varying vec3 p; void main() { p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'varying vec3 p; uniform float disc, t, uStars; uniform vec3 uDisc, uCloud, uCloudSun;\n' + SKY + 'void main() { vec3 d = normalize(p), c = dawn(d); float s = dot(d, SUN);\n' +
      'if (d.y > 0.0) { vec2 q = d.xz / (d.y + 0.16); float k = smoothstep(0.46, 0.80, cloudy(q * vec2(0.75, 1.9) + vec2(t * 0.004, 3.0))) * smoothstep(0.02, 0.22, d.y) * (1.0 - smoothstep(0.45, 0.95, d.y)); c = mix(c, mix(uCloud, uCloudSun, pow(max(s, 0.0), 3.0)), k * 0.62);\n' +
      'if (uStars > 0.0) { vec2 g = d.xz / (d.y + 0.35) * 46.0, id = floor(g); float r = hash(id); c += vec3(0.9, 0.95, 1.1) * uStars * step(0.90, r) * (1.0 - k) * smoothstep(0.02, 0.2, d.y) * smoothstep(0.17 * r, 0.03, length(fract(g) - 0.3 - 0.4 * vec2(hash(id + 3.0), hash(id + 7.0)))) * (0.7 + 0.5 * sin(t * 1.4 + r * 90.0)); } }\n' +
      'c += disc * uDisc * smoothstep(0.99925, 0.9996, s); c = mix(uLow * vec3(0.59, 0.60, 0.38), c, smoothstep(-0.10, 0.0, d.y)); gl_FragColor = vec4(c, 1.0);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' }));
  m.frustumCulled = false; m.renderOrder = -10; return m;
}

// ---------- Matter
var FLOORS = {
  // Square terracotta tiles, wooden boards, polished red oxide with a lighter border, bricks.
  tile: 'vec2 g = vW.xz / 0.36, id = floor(g), f = fract(g), e = min(f, 1.0 - f) * 0.36, w = fwidth(vW.xz) * 0.9 + 0.003; float joint = min(smoothstep(0.002, 0.006 + w.x, e.x), smoothstep(0.002, 0.006 + w.y, e.y)); diffuseColor.rgb *= 0.84 + 0.30 * hash(id) ; diffuseColor.rgb *= 0.92 + 0.16 * cloudy(vW.xz * 6.0); diffuseColor.rgb = mix(vec3(0.42, 0.30, 0.22), diffuseColor.rgb, joint);\n',
  wood: 'vec2 g = vec2(vW.x / 0.15, vW.z / 1.7); g.y += 0.37 * mod(floor(g.x), 3.0); vec2 id = floor(g), f = fract(g); float w = fwidth(vW.x) * 1.2; float joint = smoothstep(0.0, 0.004 + w, min(f.x, 1.0 - f.x) * 0.15) * smoothstep(0.0, 0.006 + w, min(f.y, 1.0 - f.y) * 1.7); float grain = cloudy(vec2(vW.x * 26.0, vW.z * 1.6) + id * 7.3); diffuseColor.rgb *= (0.80 + 0.30 * hash(id)) * (0.84 + 0.30 * grain) * mix(0.45, 1.0, joint);\n',
  oxide: 'float n = cloudy(vW.xz * 1.9) * 0.6 + cloudy(vW.xz * 7.0) * 0.4; diffuseColor.rgb *= 0.84 + 0.32 * n;\n',
  brick: 'float along = abs(vN.x) > 0.5 ? vW.z : vW.x; vec2 g = vec2(along / 0.23, vW.y / 0.078); g.x += 0.5 * mod(floor(g.y), 2.0); vec2 id = floor(g), f = fract(g), e = min(f, 1.0 - f) * vec2(0.23, 0.078); float w = fwidth(along) + fwidth(vW.y); float joint = smoothstep(0.002, 0.006 + w, min(e.x, e.y)); diffuseColor.rgb *= 0.78 + 0.40 * hash(id); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.8, 0.7, 0.7), hash(id + 5.0) * 0.6); diffuseColor.rgb = mix(vec3(0.46, 0.36, 0.30), diffuseColor.rgb, joint);\n',
  // Houses and towers of the city: some of their windows are lit when it gets dark.
  city: 'float along = vW.x * 1.0 + vW.z * 0.93; vec2 g = vec2(along / 1.25, vW.y / 1.55), id = floor(g), f = fract(g); float pane = step(0.24, f.x) * step(f.x, 0.76) * step(0.26, f.y) * step(f.y, 0.80) * step(abs(vN.y), 0.5); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 0.55, pane); totalEmissiveRadiance += pane * step(0.52, hash(id + 2.0)) * mix(vec3(1.0, 0.55, 0.22), vec3(1.0, 0.80, 0.52), hash(id + 4.0)) * uLamps * (0.5 + 0.9 * hash(id + 8.0));\n',
  // Paving stones, laid half a stone apart, each a little different.
  path: 'vec2 g = vW.zx / vec2(0.42, 0.42); g.x += 0.5 * mod(floor(g.y), 2.0); vec2 id = floor(g), f = fract(g), e = min(f, 1.0 - f) * 0.42, w = fwidth(vW.zx) * 0.9 + 0.004; float joint = min(smoothstep(0.002, 0.006 + w.x, e.x), smoothstep(0.002, 0.006 + w.y, e.y)); float far = smoothstep(26.0, 8.0, length(vFar)); diffuseColor.rgb *= 0.90 + 0.20 * hash(id) * far; diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.05, 0.93, 0.84), hash(id + 9.0) * 0.6); diffuseColor.rgb *= mix(1.0, mix(0.55, 1.0, joint), far);\n',
  // Worn asphalt, dusty towards the edge, with a broken line in the middle.
  road: 'float n = cloudy(vW.xz * 1.3), k = noise(vW.xz * 46.0); diffuseColor.rgb *= 0.86 + 0.24 * n + (k - 0.5) * 0.16 * smoothstep(12.0, 3.0, length(vFar)); float dust = smoothstep(-2.6, -1.3, vW.x + 0.5 * n); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.42, 0.32, 0.23), dust * 0.55); float line = smoothstep(0.075, 0.055, abs(vW.x + 5.0)) * smoothstep(0.0, 0.05, 0.62 - abs(mod(vW.z, 3.4) - 1.7)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.80, 0.74, 0.62), line * (0.55 + 0.4 * n));\n'
};
export function clay(o) {
  o = o || {};
  var m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: o.rough == null ? 0.9 : o.rough, metalness: o.metal || 0, envMapIntensity: o.env || 1, side: o.side || THREE.FrontSide });
  m.onBeforeCompile = function (s) {
    airy(s); if (o.room) { s.uniforms.rMin = { value: new THREE.Vector3().fromArray(o.room[0]) }; s.uniforms.rMax = { value: new THREE.Vector3().fromArray(o.room[1]) }; }
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float open; varying float vOpen; varying vec3 vW, vN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvOpen = open; vN = normalize(mat3(modelMatrix) * normal); vW = (modelMatrix * vec4(position, 1.0)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vOpen; varying vec3 vW, vN; uniform float uLamps;' + (o.room ? ' uniform vec3 rMin, rMax;' : ''))
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + (FLOORS[o.floor] || 'diffuseColor.rgb *= 0.93 + 0.14 * cloudy(vec2(vW.x + vW.z, vW.y) * 1.7 + vW.zx * 0.4);\n'))
      .replace('#include <aomap_fragment>', 'float seen = mix(0.18, 1.0, clamp(vOpen, 0.0, 1.0)); ' + (o.room ? 'vec3 q = min(vW - rMin, rMax - vW), corner = mix(vec3(1.0), smoothstep(vec3(-0.35), vec3(0.95), q), 0.62 * (1.0 - min(abs(vN), 1.0))); seen *= corner.x * corner.y * corner.z; ' : '') + 'reflectedLight.indirectDiffuse *= seen; reflectedLight.indirectSpecular *= seen * seen; reflectedLight.directDiffuse *= mix(1.0, seen, 0.4);');
  };
  m.customProgramCacheKey = function () { return 'clay' + (o.floor || '') + (o.room ? 'r' : ''); };
  return m;
}
export function glow(color, power) { var m = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power || 1) }); m.fog = true; return m; }

// A soft round light around a lamp.
// willReadFrequently: drawn without the graphics card, which would stop everything else on the screen for a moment to get ready for it.
var halo; export function shine(x, y, z, size, color, power) {
  if (!halo) { var c = document.createElement('canvas'); c.width = c.height = 128; var g = c.getContext('2d', { willReadFrequently: true }), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); [[0, 1], [0.12, 0.62], [0.3, 0.26], [0.6, 0.06], [1, 0]].forEach(function (p) { r.addColorStop(p[0], 'rgba(255,255,255,' + p[1] + ')'); }); g.fillStyle = r; g.fillRect(0, 0, 128, 128); halo = new THREE.CanvasTexture(c); }
  var s = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, color: new THREE.Color(color).multiplyScalar(power || 1), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); s.position.set(x, y, z); s.scale.setScalar(size); return s;
}

// ---------- Shapes. Everything of one matter ends up in one mesh.
var m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e4 = new THREE.Euler(), p4 = new THREE.Vector3(), s4 = new THREE.Vector3(1, 1, 1), n3 = new THREE.Matrix3(), V = new THREE.Vector3();
export class Kit {
  constructor() { this.b = {}; this.at = new THREE.Matrix4(); this.floor = 0.14; }
  bag(k) { return this.b[k] || (this.b[k] = { p: [], n: [], c: [], o: [], i: [], v: 0 }); }
  // o: { rx, ry, rz, in: matter, open: 0 to 1, foot: how much darker it gets towards the ground }
  put(g, x, y, z, color, o) {
    o = o || {}; var b = this.bag(o.in || 'clay'), P = g.attributes.position, N = g.attributes.normal, I = g.index, c = new THREE.Color(color), foot = o.foot == null ? 0.35 : o.foot, i;
    m4.compose(p4.set(x, y, z), q4.setFromEuler(e4.set(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ')), s4).premultiply(this.at); n3.getNormalMatrix(m4);
    for (i = 0; i < P.count; i++) { V.fromBufferAttribute(P, i).applyMatrix4(m4); b.p.push(V.x, V.y, V.z); b.o.push((o.open == null ? 1 : o.open) * (1 - foot * (1 - sst(0, 0.5, V.y - this.floor)))); V.fromBufferAttribute(N, i).applyMatrix3(n3).normalize(); b.n.push(V.x, V.y, V.z); b.c.push(c.r, c.g, c.b); }
    if (I) for (i = 0; i < I.count; i++) b.i.push(I.getX(i) + b.v); else for (i = 0; i < P.count; i++) b.i.push(i + b.v);
    b.v += P.count; g.dispose(); return this;
  }
  // A box whose edges are rounded by r. x, y, z is its middle, unless o.on says it stands on y.
  box(x, y, z, w, h, d, r, color, o) {
    o = o || {}; r = Math.min(r, w / 2, h / 2, d / 2); var k = r > 0.03 ? 5 : 3, g = new THREE.BoxGeometry(1, 1, 1, k, k, k), P = g.attributes.position, N = g.attributes.normal, H = [w / 2, h / 2, d / 2], q = [0, 0, 0], t = [0, 0, 0], a, i;
    for (i = 0; i < P.count; i++) {
      for (a = 0; a < 3; a++) { var s = Math.round((P.getComponent(i, a) + 0.5) * k), u = s / k * 2 - 1; q[a] = k === 3 ? (s === 0 ? -H[a] : s === 1 ? -H[a] + r : s === 2 ? H[a] - r : H[a]) : (s < 3 ? -H[a] + r * [0, 0.42, 1][s] : H[a] - r * [1, 0.42, 0][s - 3]); t[a] = Math.max(-H[a] + r, Math.min(H[a] - r, q[a])); }
      V.set(q[0] - t[0], q[1] - t[1], q[2] - t[2]); if (V.lengthSq() < 1e-12) V.fromBufferAttribute(N, i); V.normalize();
      P.setXYZ(i, t[0] + V.x * r, t[1] + V.y * r, t[2] + V.z * r); N.setXYZ(i, V.x, V.y, V.z);
    }
    return this.put(g, x, o.on ? y + h / 2 : y, z, color, o);
  }
  // Turned on a lathe: [radius, height] from the bottom up.
  turn(x, y, z, line, color, o) { o = o || {}; var g = new THREE.LatheGeometry(line.map(function (p) { return new THREE.Vector2(Math.max(p[0], 0.0001), p[1]); }), o.seg || 18); return this.put(g, x, y, z, color, o); }
  rod(x, y, z, r, h, color, o) { var e = Math.min(r * 0.35, 0.012); return this.turn(x, y, z, [[0, 0], [r - e, 0], [r, e], [r, h - e], [r - e, h], [0, h]], color, o); }
  ball(x, y, z, r, color, o) { return this.put(new THREE.SphereGeometry(r, (o && o.seg) || 14, 10), x, y, z, color, o); }
  tube(points, r, color, o) { o = o || {}; var c = new THREE.CatmullRomCurve3(points.map(function (p) { return new THREE.Vector3(p[0], p[1], p[2]); }), !!o.loop, 'catmullrom', o.tight == null ? 0.5 : o.tight); return this.put(new THREE.TubeGeometry(c, o.n || points.length * 5, r, o.seg || 7, !!o.loop), 0, 0, 0, color, o); }
  // A branch gets thinner along the way.
  limb(points, r0, r1, color, o) {
    var c = new THREE.CatmullRomCurve3(points.map(function (p) { return new THREE.Vector3(p[0], p[1], p[2]); })), n = points.length * 4, k = 9, g = new THREE.TubeGeometry(c, n, 1, k, false), P = g.attributes.position, at = new THREE.Vector3(), i, j;
    for (i = 0; i <= n; i++) { c.getPointAt(i / n, at); var r = mix(r0, r1, Math.pow(i / n, 0.8)); for (j = 0; j <= k; j++) { var q = i * (k + 1) + j; P.setXYZ(q, at.x + (P.getX(q) - at.x) * r, at.y + (P.getY(q) - at.y) * r, at.z + (P.getZ(q) - at.z) * r); } }
    return this.put(g, 0, 0, 0, color, o);
  }
  mesh(k, matter) {
    var b = this.b[k], g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(b.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(b.c, 3)); g.setAttribute('open', new THREE.Float32BufferAttribute(b.o, 1)); g.setIndex(b.i);
    var m = new THREE.Mesh(g, matter[k] || matter.clay); m.name = k; m.receiveShadow = true; m.castShadow = !/road|path|glass|far/.test(k); return m;
  }
  meshes(matter) { return Object.keys(this.b).map(function (k) { return this.mesh(k, matter); }, this); }
  // The same, with a moment for the film after each.
  async pour(matter, rest) { var all = [], k; for (k in this.b) { all.push(this.mesh(k, matter)); await rest(); } return all; }
}

// ---------- Leaves and blossom: one small folded leaf, thousands of times. Each is lit as part of the round clump it belongs to.
export function leaves(list, o) {
  var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, -0.5, 0, 0.36, -0.02, 0.13, 0, 0.05, -0.05, -0.36, -0.02, 0.13, 0, 0.5, 0.07], 3)); g.setIndex([0, 1, 2, 0, 2, 3, 1, 4, 2, 2, 4, 3]); g.computeVertexNormals();
  var m = new THREE.MeshStandardMaterial({ roughness: 0.75, side: THREE.DoubleSide });
  m.onBeforeCompile = function (s) {
    airy(s); s.uniforms.t = clock;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 away; varying float vIn; uniform float t;').replace('#include <defaultnormal_vertex>', '#include <defaultnormal_vertex>\ntransformedNormal = normalMatrix * normalize(away.xyz + 0.35 * normalize(mat3(instanceMatrix) * objectNormal)); vIn = away.w;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvec3 root = instanceMatrix[3].xyz; transformed += (inverse(mat3(instanceMatrix)) * vec3(sin(t * 1.3 + root.x * 2.0 + root.z), 0.5 * sin(t * 1.9 + root.z * 3.0), cos(t * 1.1 + root.y * 2.0))) * 0.012;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vIn;').replace('faceDirection', '1.0').replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse *= mix(0.4, 1.0, vIn);')
      // Light from behind shines through.
      .replace('#include <opaque_fragment>', 'vec3 toSun = normalize((viewMatrix * vec4(SUN, 0.0)).xyz); outgoingLight += diffuseColor.rgb * vec3(1.0, 0.62, 0.36) * pow(saturate(dot(-normalize(vViewPosition), toSun) * 0.5 + 0.5), 3.0) * 0.85 * vIn;\n#include <opaque_fragment>');
  };
  m.customProgramCacheKey = function () { return 'leaf'; };
  var mesh = new THREE.InstancedMesh(g, m, list.length), away = new Float32Array(list.length * 4), c = new THREE.Color();
  list.forEach(function (l, i) { m4.compose(p4.set(l.p[0], l.p[1], l.p[2]), q4.setFromEuler(e4.set(l.r[0], l.r[1], l.r[2])), s4.set(l.s, l.s, l.s)); mesh.setMatrixAt(i, m4); mesh.setColorAt(i, c.set(l.c).multiplyScalar(l.k || 1)); away.set([l.a[0], l.a[1], l.a[2], l.d], i * 4); }); s4.set(1, 1, 1);
  g.setAttribute('away', new THREE.InstancedBufferAttribute(away, 4)); mesh.castShadow = !(o && o.flat); mesh.receiveShadow = true; mesh.frustumCulled = false; return mesh;
}
// Fills a round clump with n leaves, most of them near its outside.
export function clump(list, roll, x, y, z, rx, ry, rz, n, size, colors) {
  for (var i = 0; i < n; i++) { var u = roll() * 2 - 1, a = roll() * Math.PI * 2, w = Math.sqrt(1 - u * u), d = Math.pow(roll(), 0.38), nx = w * Math.cos(a), ny = u, nz = w * Math.sin(a);
    list.push({ p: [x + nx * rx * d, y + ny * ry * d, z + nz * rz * d], r: [roll() * 6.3, roll() * 6.3, roll() * 6.3], s: size * (0.7 + 0.6 * roll()), c: colors[Math.floor(roll() * colors.length)], k: 0.82 + 0.3 * roll(), a: [nx, ny * 0.9 + 0.25, nz], d: sst(0.25, 1, d) * (0.62 + 0.38 * sst(-0.8, 0.5, ny)) }); }
}

// ---------- Rooms
// A wall with openings. axis is the way it runs, at its place on the other axis; holes: [from, to, bottom, top].
export function wall(k, axis, at, from, to, low, high, thick, color, holes, o) {
  function piece(a, b, y0, y1) { if (b - a < 0.001 || y1 - y0 < 0.001) return; if (axis === 'x') k.box((a + b) / 2, (y0 + y1) / 2, at, b - a, y1 - y0, thick, 0.00001, color, Object.assign({ foot: 0 }, o)); else k.box(at, (y0 + y1) / 2, (a + b) / 2, thick, y1 - y0, b - a, 0.00001, color, Object.assign({ foot: 0 }, o)); }
  var c = from; (holes || []).forEach(function (h) { piece(c, h[0], low, high); piece(h[0], h[1], low, h[2]); piece(h[0], h[1], h[3], high); c = h[1]; }); piece(c, to, low, high);
}
// The frame in an opening, with its bars.
export function frame(k, axis, at, h, color, o) {
  o = o || {}; var w = o.w || 0.06, d = o.d || 0.09, n = o.bars == null ? 1 : o.bars, m = o.rows == null ? 1 : o.rows, i, bar = function (a, y, la, ly, dd) { if (axis === 'x') k.box(a, y, at, la, ly, dd, 0.008, color, { foot: 0 }); else k.box(at, y, a, dd, ly, la, 0.008, color, { foot: 0 }); };
  var ma = (h[0] + h[1]) / 2, my = (h[2] + h[3]) / 2, la = h[1] - h[0], ly = h[3] - h[2]; [h[0] + w / 2, h[1] - w / 2].forEach(function (a) { bar(a, my, w, ly, d); }); [h[2] + w / 2, h[3] - w / 2].forEach(function (y) { bar(ma, y, la, w, d); });
  for (i = 1; i <= n; i++) bar(h[0] + la * i / (n + 1), my, w * 0.55, ly, d * 0.6); for (i = 1; i <= m; i++) bar(ma, h[2] + ly * i / (m + 1), la, w * 0.5, d * 0.55);
  if (o.sill) { if (axis === 'x') k.box(ma, h[2] - 0.03, at + o.sill, la + 0.16, 0.06, 0.26, 0.02, color, { foot: 0 }); else k.box(at + o.sill, h[2] - 0.03, ma, 0.26, 0.06, la + 0.16, 0.02, color, { foot: 0 }); }
}
// The soft dark under things that stand on the floor: [x, y, z, width, depth, turn, how dark]
export function grounded(list) {
  var g = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), m = new THREE.MeshBasicMaterial({ color: '#120a08', transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), mesh, k = new Float32Array(list.length);
  m.onBeforeCompile = function (s) { airy(s); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float dark; varying float vK; varying vec2 vQ;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvK = dark; vQ = position.xz * 2.0;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vK; varying vec2 vQ;').replace('#include <color_fragment>', '#include <color_fragment>\nvec2 e = smoothstep(vec2(1.0), vec2(0.35), abs(vQ)); diffuseColor.a *= vK * e.x * e.y;'); };
  mesh = new THREE.InstancedMesh(g, m, list.length); list.forEach(function (l, i) { m4.compose(p4.set(l[0], l[1], l[2]), q4.setFromEuler(e4.set(0, l[5] || 0, 0)), s4.set(l[3], 1, l[4])); mesh.setMatrixAt(i, m4); k[i] = l[6] == null ? 0.5 : l[6]; }); s4.set(1, 1, 1);
  g.setAttribute('dark', new THREE.InstancedBufferAttribute(k, 1)); mesh.frustumCulled = false; mesh.renderOrder = 1; return mesh;
}
// Light that comes from a room: six walls of one colour each, and what shines in it. faces: right, left, up, down, front (+z), back (-z). lights: [direction, size, colour, power]
export function indoors(r, faces, lights) {
  var s = new THREE.Scene(), box = new THREE.Mesh(new THREE.BoxGeometry(10, 10, 10), faces.map(function (c) { return new THREE.MeshBasicMaterial({ color: new THREE.Color(c[0]).multiplyScalar(c[1]), side: THREE.BackSide, fog: false }); })); s.add(box);
  (lights || []).forEach(function (l) { var m = new THREE.Mesh(new THREE.PlaneGeometry(l[1][0], l[1][1]), new THREE.MeshBasicMaterial({ color: new THREE.Color(l[2]).multiplyScalar(l[3]), side: THREE.DoubleSide, fog: false })); m.position.set(l[0][0], l[0][1], l[0][2]); m.lookAt(0, 0, 0); s.add(m); });
  var pm = new THREE.PMREMGenerator(r), t = pm.fromScene(s, 0.03, 0.1, 40).texture; pm.dispose(); return t;
}
// A palm: a slim bent trunk and a crown of leaves cut into strips.
export function palm(k, x, y, z, h, lean, roll) {
  var top = [x + Math.cos(lean) * h * 0.16, y + h, z + Math.sin(lean) * h * 0.16]; k.limb([[x, y, z], [x + Math.cos(lean) * h * 0.03, y + h * 0.4, z + Math.sin(lean) * h * 0.03], [x + Math.cos(lean) * h * 0.09, y + h * 0.75, z + Math.sin(lean) * h * 0.09], top], 0.13, 0.075, '#7d6552', { foot: 0 });
  for (var i = 0; i < 13; i++) {
    var a = i * 2.4 + roll() * 0.4, len = 1.9 + 0.7 * roll(), up = 0.75 - 1.0 * (i / 13) + 0.2 * roll(), n = 13, P = [], I = [], ca = Math.cos(a), sa = Math.sin(a), at = function (u) { var o = len * u * (1 - 0.18 * u); return [top[0] + ca * o, top[1] + up * len * u * 0.9 - 1.15 * len * 0.55 * u * u, top[2] + sa * o]; };
    for (var j = 0; j < n; j++) { var p = at(j / n), q = at((j + 0.72) / n), w = 0.42 * Math.sin(Math.PI * Math.min(1, (j + 1.2) / n * 0.95)) + 0.05; [1, -1].forEach(function (s) { var v = P.length / 3, e = at(Math.min(1, (j + 1.5) / n)); P.push(p[0], p[1], p[2], q[0], q[1], q[2], e[0] - sa * w * s, e[1] - 0.45 * w, e[2] + ca * w * s); I.push(v, v + 1, v + 2); }); }
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); k.put(g, 0, 0, 0, ['#5d8a3e', '#6f9a48', '#4c7836'][i % 3], { in: 'frond', foot: 0 });
  }
}

// The city outside a window: houses in the directions a to b (radians, 0 is +x, PI/2 is +z), standing on y.
// rest: a moment for the film, now and then, while the houses are put up.
export async function skyline(k, roll, y, a, b, near, n, rest) {
  var pal = ['#e3b77f', '#cfd3c4', '#e6a78a', '#ead9b4', '#b9c4cc', '#e0b98c', '#d7c6ae', '#c9b29a'], i; k.box(0, y - 0.2, 0, 400, 0.4, 400, 0.01, '#6f6a50', { in: 'far', foot: 0 });
  for (i = 0; i < n; i++) { var q = mix(a, b, roll()), d = near + Math.pow(roll(), 0.8) * 62, x = Math.cos(q) * d, z = Math.sin(q) * d, h = -y * 0.55 + roll() * 3.4 + sst(24, 60, d - near) * roll() * 7, w = 5 + roll() * 5, e = 5 + roll() * 5; k.box(x, y, z, w, h, e, 0.05, pal[i % 8], { on: 1, in: 'city', foot: 0 }); k.box(x, y + h, z, w + 0.2, 0.35, e + 0.2, 0.04, i % 3 ? '#efe6d6' : '#a4492f', { on: 1, in: 'far', foot: 0 }); if (d < near + 26) k.turn(x + w * 0.2, y + 0.35 + h, z - e * 0.2, [[0, 0], [0.6, 0], [0.62, 0.9], [0.3, 1.1], [0, 1.12]], i % 2 ? '#2f2e31' : '#d9dde0', { in: 'far', foot: 0, seg: 12 }); if (rest && i % 8 === 7) await rest(); }
  for (i = 0; i < 9; i++) { var q2 = mix(a, b, (i + roll()) / 9), d2 = 95 + roll() * 45; k.box(Math.cos(q2) * d2, y, Math.sin(q2) * d2, 7 + roll() * 7, 14 + roll() * roll() * 34, 7, 0.05, '#93868c', { on: 1, in: i % 2 ? 'city' : 'far', foot: 0 }); }
}
// Cloth that hangs in folds, along x or z.
export function curtain(k, axis, at, from, to, low, high, color, o) {
  var g = new THREE.PlaneGeometry(1, high - low, 48, 6), P = g.attributes.position, n = Math.max(3, Math.round((to - from) / 0.085)), i; for (i = 0; i < P.count; i++) { var u = P.getX(i) + 0.5, v = (P.getY(i) - low + low + (high - low) / 2) / (high - low), f = 0.028 * Math.sin(u * n * 6.283 + 0.6 * Math.sin(v * 3)) * (0.75 + 0.45 * (1 - v)); var a = mix(from, to, u); if (axis === 'x') P.setXYZ(i, a, P.getY(i), f); else P.setXYZ(i, f, P.getY(i), a); }
  g.computeVertexNormals(); k.put(g, axis === 'x' ? 0 : at, (low + high) / 2, axis === 'x' ? at : 0, color, Object.assign({ in: 'cloth', foot: 0 }, o));
}
// A row of books that lean a little. axis is the way the row runs, face the way their backs look (1 or -1).
export function books(k, roll, axis, x, y, z, length, colors) {
  var s = 0; while (s < length) { var w = 0.018 + roll() * 0.026, h = 0.15 + roll() * 0.09, d = 0.11 + roll() * 0.03, lean = roll() < 0.12 ? 0.14 : 0, c = colors[Math.floor(roll() * colors.length)]; if (axis === 'x') k.box(x + s + w / 2, y, z, w, h, d, 0.003, c, { on: 1, foot: 0, rz: -lean }); else k.box(x, y, z + s + w / 2, d, h, w, 0.003, c, { on: 1, foot: 0, rx: lean }); s += w + 0.002 + lean * 0.12; }
}
// A plant in a pot. s: how wide the pot is, h: how big the plant.
export function plant(k, green, roll, x, y, z, s, h, color, leaf) { k.turn(x, y, z, [[0, 0], [s * 0.62, 0], [s * 0.95, s * 1.7], [s * 1.1, s * 1.75], [s * 1.1, s * 2.0], [s * 0.88, s * 2.0], [0, s * 1.9]], color, { seg: 22, foot: 0.2 }); clump(green, roll, x, y + s * 2 + h * 0.36, z, h * 0.32, h * 0.4, h * 0.32, Math.round(130 * Math.max(0.5, h)), 0.05 + h * 0.08, leaf || ['#4f7a3a', '#6a9446', '#3e6a35', '#7da653']); }
