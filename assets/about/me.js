// The cartoon Srikanth: loads the figure that art/about/him.mjs makes from his own 3D model, gives it bones and colours, and moves it.
// Forward is +z and his left is +x. Everything is in metres.
import * as THREE from './three.min.js';
import { airy } from './kit.js';

var PARENT = { spine: 'hips', chest: 'spine', neck: 'chest', head: 'neck', armL: 'chest', foreL: 'armL', handL: 'foreL', armR: 'chest', foreR: 'armR', handR: 'foreR',
  thighL: 'hips', shinL: 'thighL', footL: 'shinL', toeL: 'footL', thighR: 'hips', shinR: 'thighR', footR: 'shinR', toeR: 'footR', bag: 'chest' };
['L', 'R'].forEach(function (n) { ['i', 'm', 'r', 'p', 't'].forEach(function (f) { PARENT[f + 1 + n] = 'hand' + n; PARENT[f + 2 + n] = f + 1 + n; PARENT[f + 3 + n] = f + 2 + n; }); });

export async function load(url) {
  var look = /me\.bin/.test(url) && fetch(url.replace('me.bin', 'face.webp')).then(function (f) { if (!f.ok) throw 0; return f.blob(); }).then(function (b) { return createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); }).catch(function () { return null; });
  var file = await fetch(url), buf = await new Response(file.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  var len = new DataView(buf).getUint32(0, true), info = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, len))), at = 4 + len, parts = {};
  function take(Kind, n) { var a = new Kind(buf, at, n); at += Math.ceil(n * Kind.BYTES_PER_ELEMENT / 4) * 4; return a; }
  info.parts.forEach(function (p) {
    var n = p[1], d = take(Int16Array, n * 3), nn = take(Int8Array, n * 4), jj = take(Uint8Array, n * 4), kk = take(Uint8Array, n * 4), x = take(Int32Array, p[2]), i, c, q;
    var P = new Float32Array(n * 3), N = new Int8Array(n * 4), J = new Uint8Array(n * 4), K = new Uint8Array(n * 4), O = new Float32Array(n), I = new Uint32Array(p[2]);
    for (c = 0; c < 3; c++) for (q = 0, i = 0; i < n; i++) { q += d[c * n + i]; P[i * 3 + c] = q / 16000; }
    for (c = 0; c < 4; c++) for (i = 0; i < n; i++) { N[i * 4 + c] = nn[c * n + i]; J[i * 4 + c] = jj[c * n + i]; K[i * 4 + c] = kk[c * n + i]; }
    for (i = 0; i < n; i++) { O[i] = N[i * 4 + 3] / 127; N[i * 4 + 3] = 0; }
    for (q = 0, i = 0; i < p[2]; i++) { q += x[i]; I[i] = q; }
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 4, true));
    g.setAttribute('skinIndex', new THREE.BufferAttribute(J, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(K, 4, true)); g.setIndex(new THREE.BufferAttribute(I, 1));
    parts[p[0]] = { g: g, open: O };
  });
  // Cheeks, brows and mouth are painted (art/about/him.py) and shine onto the face from the front: see matter(). Without the picture he has plain skin.
  if (!look) return { bones: info.bones, parts: parts };
  var pic = await look, map = pic ? new THREE.Texture(pic) : new THREE.DataTexture(new Uint8Array([214, 160, 124, 255]), 1, 1);
  map.flipY = false; map.premultiplyAlpha = false; map.colorSpace = THREE.SRGBColorSpace; map.minFilter = pic ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; map.generateMipmaps = !!pic; map.anisotropy = 4; map.needsUpdate = true;
  return { bones: info.bones, parts: parts, face: map };
}

function sst(a, b, v) { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); }
function C(h) { return new THREE.Color(h); }
var WARM = C('#bd5f45'), PALE = C('#e6bda2');
// Hands are lighter inside, and warmer at the knuckles and the finger tips. Along the arm is u, out of the back of the hand is v.
function palm(x, y, z, c) { x = (Math.abs(x) - 0.416) / 1.12; y = (y - 0.813) / 1.12; var u = x * 0.5 - y * 0.866, v = x * 0.866 + y * 0.5; c.lerp(PALE, 0.55 * sst(0.0, -0.012, v) * sst(0.0, 0.03, u)); c.lerp(WARM, 0.30 * sst(0.130, 0.156, u) + 0.20 * Math.exp(-Math.pow((u - 0.088) / 0.011, 2)) * sst(0.002, 0.010, v)); }
// How each part looks. tint(x, y, z, colour) may shift the colour from place to place, sheen is the soft edge of cloth.
var SKIN = '#d19d7a';
var LOOK = {
  skin: { c: '#ffffff', r: 0.55, skin: 1, face: 1 }, arms: { c: SKIN, r: 0.58, skin: 1 }, hair: { c: '#2a1c16', r: 0.60, strands: 1 },
  jacket: { c: '#2a2c33', r: 0.88, sheen: '#7c8292' }, shirt: { c: '#ece6da', r: 0.92, sheen: '#ffffff' }, pants: { c: '#5b5a47', r: 0.92, sheen: '#a3a184' }, cuff: { c: '#67654f', r: 0.92, sheen: '#a3a184' }, inside: { c: '#1c1b16', r: 1 }, strap: { c: '#4a3626', r: 0.8 },
  shoe: { c: '#ece7dd', r: 0.62 }, sole: { c: '#cfc7b8', r: 0.7 }, mark: { c: '#e0672c', r: 0.55 }, laces: { c: '#fffaf0', r: 0.8 }, band: { c: '#1b1c20', r: 0.6 }, handL: { c: SKIN, r: 0.58, skin: 1, tint: palm }, bare: { c: SKIN, r: 0.6, skin: 1, tint: function (x, y, z, c) { c.lerp(WARM, 0.22 * sst(0.1, 0.16, z) + 0.12 * sst(0.03, 0.0, y)); } }, handR: { c: SKIN, r: 0.58, skin: 1, tint: palm }, nails: { c: '#e6b79f', r: 0.36, skin: 1 }, watch: { c: '#17181b', r: 0.3 },
  bag: { c: '#b4602a', r: 0.82, sheen: '#f0b27c' }, trim: { c: '#3d2a1e', r: 0.7 }
};

// The sun, in the camera's own directions, for the glow of skin and the edge of cloth.
var sun = { value: new THREE.Vector3(0, 1, 0) }, sunColor = { value: new THREE.Color(1, 1, 1) };
export function sunlight(direction, color, camera) { sun.value.copy(direction).transformDirection(camera.matrixWorldInverse); sunColor.value.copy(color); }

// Skin, hair, cloth and shoes are one shader with switches (skin, hair, painted face): one is ready much sooner than five.
function matter(look, map, eyes) {
  var m = new THREE.MeshStandardMaterial({ roughness: look.r, vertexColors: true }), is = { value: new THREE.Vector3(look.skin ? 1 : 0, look.strands ? 1 : 0, look.face ? 1 : 0) };
  m.onBeforeCompile = function (s) {
    airy(s); s.uniforms.uSun = sun; s.uniforms.uSunC = sunColor; s.uniforms.uEdge = { value: C(look.sheen || '#000') }; s.uniforms.uIs = is; s.uniforms.uFace = { value: map }; s.uniforms.uEyes = eyes;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float open; varying float vOpen; varying vec3 vRest; uniform vec3 uIs;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvOpen = mix(mix(0.12, 0.3, uIs.x), 1.0, open); vRest = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vOpen; varying vec3 vRest; uniform vec3 uSun, uSunC, uEdge, uIs; uniform vec3 uEyes; uniform sampler2D uFace;\n' +
        // Single hairs: they run from the whorl of his hair down to the tips.
        'float hairs(float s) { return sin(s + 1.6 * sin(s * 0.31)) * 0.6 + sin(s * 2.3 + 1.3) * 0.4; }')
      .replace('#include <color_fragment>', '#include <color_fragment>\nfloat hairy = 0.0, thread = 0.0; if (uIs.y > 0.5) { vec3 o = vRest - vec3(0.0, 1.52, 0.02); float s = atan(dot(o, vec3(0.80, -0.47, 0.37)), dot(o, vec3(-0.36, 0.12, 0.92))) * 64.0 + 5.0 * dot(o, vec3(0.48, 0.87, 0.10)) * 6.0; thread = hairs(s) * smoothstep(2.4, 0.7, fwidth(s)); diffuseColor.rgb *= 1.0 + 0.32 * thread; }\n' +
        // The painted face: 32 cm wide, from the collar to the hair. How hairy a place is lies in the alpha.
        'vec4 paint = texture2D(uFace, vec2(vRest.x / 0.32 + 0.5, (1.52 - vRest.y) / 0.32)); if (uIs.z > 0.5) { diffuseColor.rgb *= paint.rgb; hairy = 1.0 - paint.a; }\n' +
        // His eyes: drawn where the model has its sockets. uEyes: where he looks, sideways and up, and how far the lids are shut.
        'float wet = 0.0; if (uIs.z > 0.5 && vRest.z > 0.06) { float sd = vRest.x < 0.0 ? -1.0 : 1.0; vec2 e = vec2(vRest.x * sd - 0.0605, vRest.y - 1.4265), q = vec2(e.x * sd - uEyes.x * 0.0070, e.y - uEyes.y * 0.0055); float u = clamp(e.x / 0.0215, -1.0, 1.0), px = max(fwidth(e.x), fwidth(e.y)) + 1e-6, arch = 1.0 - u * u, low = -0.0158 * pow(arch, 0.62) + 0.0012 * u, top = mix(0.0176 * pow(arch, 0.50) + 0.0022 * u, low + 0.0022, uEyes.z);\n' +
        'float in1 = smoothstep(-px, px, top - e.y) * smoothstep(-px, px, e.y - low) * smoothstep(0.0215 + px, 0.0215 - px, abs(e.x)); vec3 eye = vec3(0.88, 0.85, 0.81) * (1.0 - 0.34 * smoothstep(0.0085, 0.0, top - e.y) - 0.16 * u * u); float r = length(q / vec2(0.0136, 0.0152)), ir = px / 0.0136;\n' +
        'vec3 iris = mix(vec3(0.045, 0.020, 0.010), vec3(0.200, 0.085, 0.034), smoothstep(0.35, 0.9, r) * (0.72 - 0.42 * q.y / 0.0152)); iris = mix(iris, vec3(0.012, 0.006, 0.004), smoothstep(0.78, 0.98, r)); iris = mix(vec3(0.004), iris, smoothstep(0.50 - ir, 0.50 + ir, r)); eye = mix(eye, iris, smoothstep(1.0 + ir, 1.0 - ir, r));\n' +
        'eye = mix(eye, vec3(1.0), smoothstep(px, -px, length(q - vec2(-0.0042, 0.0056)) - 0.0033) + 0.75 * smoothstep(px, -px, length(q - vec2(0.0044, -0.0058)) - 0.0015)); diffuseColor.rgb = mix(diffuseColor.rgb, eye, in1); wet = in1;\n' +
        'float w = 0.0235, u2 = clamp(e.x / w, -1.0, 1.0), top2 = mix(0.0176 * pow(1.0 - u2 * u2, 0.50) + 0.0022 * u2, -0.0158 * pow(1.0 - u2 * u2, 0.62) + 0.0012 * u2 + 0.0022, uEyes.z), thick = 0.0004 + 0.0024 * smoothstep(-1.0, 0.45, u2) * smoothstep(1.02, 0.86, u2), lash = smoothstep(-px, px, e.y - top + 0.0004) * smoothstep(px, -px, e.y - top2 - thick) * smoothstep(w + px, w - px, abs(e.x)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.014, 0.008, 0.006), lash);\n' +
        'diffuseColor.rgb *= 1.0 - 0.38 * (1.0 - uEyes.z) * exp(-pow((e.y - top2 - thick - 0.0036) / 0.0009, 2.0)) * smoothstep(0.95, 0.5, abs(u2)) - 0.30 * (1.0 - in1) * exp(-pow((e.y - low + 0.0004) / 0.0007, 2.0)) * smoothstep(1.0, 0.7, abs(u)) * step(abs(e.x), 0.0215); }')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(mix(roughnessFactor, 0.80, hairy) + 0.14 * thread, 0.24, wet);')
      .replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse *= vOpen; reflectedLight.indirectSpecular *= vOpen * vOpen; reflectedLight.directDiffuse *= mix(vec3(1.0), vec3(vOpen), 0.5);')
      .replace('#include <opaque_fragment>', 'float turn = dot(normal, uSun); outgoingLight += diffuseColor.rgb * vec3(0.55, 0.16, 0.07) * uSunC * smoothstep(-0.55, 0.12, turn) * (1.0 - smoothstep(0.12, 0.7, turn)) * vOpen * 0.34 * (1.0 - hairy) * (1.0 - wet) * uIs.x;\n' +
        'float rim = pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 3.2); outgoingLight += uEdge * rim * (0.10 + 0.5 * uSunC * saturate(turn * 0.5 + 0.55)) * vOpen;\n#include <opaque_fragment>');
  };
  m.customProgramCacheKey = function () { return 'me'; };
  return m;
}

// ---------- The walk. One turn of u is two steps, and at u = 0 the heel comes down.
var STRIDE = 0.9, STAND = 0.61, FRONT = 0.285 * STRIDE, X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1), TAU = Math.PI * 2;
export { STRIDE };
// Toes up is positive.
function pitch(u) { return u < 0.09 ? 0.34 * (1 - sst(0, 0.09, u)) : -1.0 * Math.pow(Math.max(0, (u - 0.33) / (STAND - 0.33)), 1.9); }
function down(u) { // the foot while it is on the ground: rolls over the heel, stands, rolls off the ball
  var t = pitch(u), z = FRONT - STRIDE * u, s = Math.sin(t), c = Math.cos(t);
  return t > 0 ? [0.004 + 0.072 * s + 0.088 * c, z - 0.072 + 0.072 * c - 0.088 * s, t] : [0.002 - 0.105 * s + 0.09 * c, z + 0.105 - 0.105 * c - 0.09 * s, t];
}
var OFF = down(STAND), OFF_ = down(STAND - 0.004).map(function (v, i) { return (OFF[i] - v) / 0.004; }), ON = down(0), ON_ = down(0.004).map(function (v, i) { return (v - ON[i]) / 0.004; });
function foot(u) {
  if (u < STAND) return down(u);
  var w = 1 - STAND, t = (u - STAND) / w, a = t * t, b = a * t, h1 = b - 2 * a + t, h2 = 3 * a - 2 * b, h3 = b - a;
  var p = [0, 1, 2].map(function (i) { return OFF[i] * (1 - h2) + h1 * w * OFF_[i] * (i === 2 ? 0.35 : 1) + ON[i] * h2 + h3 * w * ON_[i] * (i === 2 ? 0 : 1); });
  p[0] += 0.03 * Math.sin(Math.PI * t) * (1 - 0.4 * t); p[2] += 0.1 * Math.sin(Math.PI * t) * t;
  return p;
}

var va = new THREE.Vector3(), vb = new THREE.Vector3(), vc = new THREE.Vector3(), ma = new THREE.Matrix4(), mb = new THREE.Matrix4(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), qc = new THREE.Quaternion(), qw = new THREE.Quaternion(), HANG = new THREE.Vector3(-0.5, -0.866, 0).normalize(), ROLL = 0.3;
// The turn that takes one direction onto another while the front stays in front.
function frameX(m, dir, x) { var y = vb.copy(dir).negate().normalize(), z = va.crossVectors(x, y).normalize(); return m.makeBasis(vc.crossVectors(y, z), y, z); }
function frame(m, dir, front) { var y = vb.copy(dir).negate().normalize(), x = vc.crossVectors(y, front).normalize(), z = va.crossVectors(x, y); return m.makeBasis(x, y, z); }

// What his hands can be: see fingers().
export var HAND = {
  easy: { s: 0.45, i: [0.22, 0.34, 0.20], m: [0.32, 0.42, 0.24], r: [0.40, 0.48, 0.28], p: [0.46, 0.50, 0.30], t: [0.45, 0.42, 0.18, 0.22] },
  loose: { s: 0.50, i: [0.12, 0.26, 0.16], m: [0.20, 0.34, 0.20], r: [0.28, 0.38, 0.22], p: [0.32, 0.40, 0.24], t: [0.36, 0.34, 0.14, 0.18] },
  open: { s: 1.0, i: [-0.06, 0.06, 0.04], m: [-0.04, 0.05, 0.04], r: [-0.02, 0.07, 0.05], p: [0.0, 0.10, 0.06], t: [-0.05, -0.10, 0.0, -0.05] },
  flat: { s: 0.30, i: [0, 0.03, 0.02], m: [0, 0.03, 0.02], r: [0, 0.03, 0.02], p: [0, 0.04, 0.03], t: [-0.10, 0.42, 0.05, 0.02] },
  // Hanging in the air over keys, each finger on its own one
  keys: { s: 0.85, i: [0.35, 0.55, 0.35], m: [0.42, 0.58, 0.36], r: [0.40, 0.56, 0.36], p: [0.28, 0.46, 0.32], t: [0.40, 0.42, 0.05, 0.10] },
  // Flat on a table, tired
  rest: { s: 0.65, i: [0.10, 0.16, 0.10], m: [0.12, 0.18, 0.10], r: [0.13, 0.18, 0.10], p: [0.12, 0.20, 0.12], t: [0.16, 0.18, 0.05, 0.06] },
  // Round the handle of the bat, round the brush, and the palette with the thumb through it
  bat: { s: 0.30, i: [0.80, 0.55, 0.20], m: [1.00, 1.10, 0.80], r: [1.10, 1.10, 0.80], p: [1.16, 1.05, 0.75], t: [0.95, 0.05, 0.10, 0.30] },
  brush: { s: 0.30, i: [0.35, 0.75, 0.10], m: [0.66, 0.50, 0.28], r: [0.95, 0.95, 0.55], p: [1.10, 1.05, 0.60], t: [1.00, 0.34, -0.10, 0.05] },
  tray: { s: 0.75, i: [0.05, 0.10, 0.06], m: [0.04, 0.10, 0.06], r: [0.05, 0.12, 0.06], p: [0.08, 0.16, 0.08], t: [1.25, 0.05, -0.15, -0.05] },
  // The thumb under the chin and the index finger in front of it
  chin: { s: 0.30, i: [0.62, 0.95, 0.45], m: [1.05, 1.25, 0.70], r: [1.20, 1.35, 0.75], p: [1.28, 1.38, 0.75], t: [0.30, 0.10, 0.10, 0.05] },
  fist: { s: 0.1, i: [1.38, 1.62, 0.75], m: [1.42, 1.62, 0.75], r: [1.45, 1.62, 0.75], p: [1.46, 1.62, 0.75], t: [1.44, -0.30, 0.22, 1.00] }
};
// The same shape with single fingers pressed down: down = [index, middle, ring, little finger], 0 to 1. Below 0 they lift.
export function press(g, down, how) { var o = Object.assign({}, g); ['i', 'm', 'r', 'p'].forEach(function (k, n) { o[k] = [g[k][0] + down[n] * how, g[k][1] - Math.max(0, down[n]) * how * 0.35, g[k][2]]; }); return o; }
export class Me {
  constructor(data) {
    var bones = {}, list = [], self = this, root = this.root = new THREE.Group();
    data.bones.forEach(function (b) { var o = new THREE.Bone(); o.name = b[0]; o.at = new THREE.Vector3(b[1], b[2], b[3]); bones[b[0]] = o; list.push(o); });
    list.forEach(function (o) { var p = bones[PARENT[o.name]]; if (p) { p.add(o); o.position.copy(o.at).sub(p.at); } else { root.add(o); o.position.copy(o.at); } o.home = o.position.clone(); });
    root.updateMatrixWorld(true);
    var skeleton = new THREE.Skeleton(list), eyes = { value: this.eyes = new THREE.Vector3() }; this.bones = bones; this.meshes = {};
    Object.keys(LOOK).forEach(function (k) {
      var part = data.parts[k]; if (!part) return;
      var look = LOOK[k], n = part.open.length, P = part.g.attributes.position.array, col = new Float32Array(n * 3), c = C(look.c), base = c.clone();
      for (var i = 0; i < n; i++) { c.copy(base); if (look.tint) look.tint(P[i * 3], P[i * 3 + 1], P[i * 3 + 2], c); c.toArray(col, i * 3); }
      part.g.setAttribute('color', new THREE.BufferAttribute(col, 3)); part.g.setAttribute('open', new THREE.BufferAttribute(part.open, 1));
      var m = new THREE.SkinnedMesh(part.g, matter(look, data.face, eyes)); m.name = k; m.frustumCulled = false; m.castShadow = k !== 'nails'; m.receiveShadow = true;
      m.bind(skeleton, new THREE.Matrix4()); root.add(m); self.meshes[k] = m;
    });
    this.wear({});
    this.arms = [1, -1].map(function (s) { var n = s > 0 ? 'L' : 'R', u = bones['arm' + n], f = bones['fore' + n], h = bones['hand' + n], down = new THREE.Vector3(0.5 * s, -0.866, 0).normalize(); return { s: s, u: u, f: f, h: h, a: f.home.length(), b: h.home.length(), down: down, ra: frame(new THREE.Matrix4(), f.home, Z).clone().invert(), rb: frame(new THREE.Matrix4(), h.home, Z).clone().invert(), rh: frame(new THREE.Matrix4(), down, Z).clone().invert() }; });
    // Fingers: about which line each of them bends. u, v and w are the directions of the hand: along the arm, out of its back, towards the thumb.
    this.hands = {}; [1, -1].forEach(function (s) {
      var n = s > 0 ? 'L' : 'R', u = new THREE.Vector3(0.5, -0.866, 0), v = new THREE.Vector3(0.866, 0.5, 0), w = new THREE.Vector3(0, 0, 1), h = self.hands[n] = { side: function (a) { return s > 0 ? a : a.set(a.x, -a.y, -a.z); } };
      h.u = h.side(u.clone()); h.v = h.side(v.clone()); ['i', 'm', 'r', 'p', 't'].forEach(function (f) {
        var j = [1, 2, 3].map(function (k) { return bones[f + k + n]; }), d = j[2].at.clone().sub(j[0].at).normalize(); d.x *= s; var to = f === 't' ? u.clone().multiplyScalar(0.25).addScaledVector(v, -0.45).addScaledVector(w, -0.85) : v.clone().negate();
        h[f] = { j: j, out: Math.atan2(d.z, d.dot(u)), bend: h.side(new THREE.Vector3().crossVectors(d, to).normalize()), end: j[2].at.clone().sub(j[1].at).multiplyScalar(f === 't' ? 1.25 : 1.35) };
      });
    });
    // Legs: how long the bones are and which way they point at rest.
    this.legs = [1, -1].map(function (s) { var n = s > 0 ? 'L' : 'R', t = bones['thigh' + n], k = bones['shin' + n], f = bones['foot' + n]; return { s: s, t: t, k: k, f: f, toe: bones['toe' + n], a: k.home.length(), b: f.home.length(), ra: frame(new THREE.Matrix4(), k.home, Z).clone().invert(), rb: frame(new THREE.Matrix4(), f.home, Z).clone().invert() }; });
    this.stretch = 0; this.swing = 0; this.swingV = 0; this.bagA = 0; this.bagV = 0;
  }
  // What he has on: { bag, shoes }
  wear(o) { var m = this.meshes, on = function (names, v) { names.forEach(function (n) { if (m[n]) m[n].visible = !!v; }); }; on(['bag', 'trim', 'strap'], o.bag !== false); on(['shoe', 'sole', 'mark', 'laces'], o.shoes !== false); on(['bare', 'inside', 'cuff'], o.shoes === false); }
  // How the fingers are. s: how far they are spread, 1 is as they were made. i, m, r, p: index to little finger, how far each joint is bent.
  // t: the thumb: in front of the palm, along the fingers, and its two joints.
  fingers(n, g) {
    var h = this.hands[n]; ['i', 'm', 'r', 'p'].forEach(function (k) { var f = h[k], a = g[k]; f.j[0].quaternion.setFromAxisAngle(h.v, -f.out * (g.s - 1)).multiply(qa.setFromAxisAngle(f.bend, a[0])); f.j[1].quaternion.setFromAxisAngle(f.bend, a[1]); f.j[2].quaternion.setFromAxisAngle(f.bend, a[2]); });
    var t = h.t; t.j[0].quaternion.setFromAxisAngle(h.u, g.t[0]).multiply(qa.setFromAxisAngle(h.v, g.t[1])); t.j[1].quaternion.setFromAxisAngle(t.bend, g.t[2]); t.j[2].quaternion.setFromAxisAngle(t.bend, g.t[3]);
  }
  // Puts a thing into his hand: where its middle is, where its own up points, and where its front looks. All in the directions of the hand (u, v, w).
  hold(n, thing, at, up, front) {
    var s = n === 'L' ? 1 : -1, V = function (a) { return new THREE.Vector3(s * (0.5 * a[0] + 0.866 * a[1]), -0.866 * a[0] + 0.5 * a[1], a[2]); }, y = V(up).normalize(), z = V(front); z.addScaledVector(y, -z.dot(y)).normalize();
    thing.position.copy(V(at)).multiplyScalar(1.12); thing.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(y, z), y, z)); this.bones['hand' + n].add(thing);
  }
  // Where the tip of a finger is, in the world.
  tip(n, f) { var k = this.hands[n][f]; k.j[2].updateWorldMatrix(true, false); return k.end.clone().applyMatrix4(k.j[2].matrixWorld); }
  turn(name, x, y, z) { this.bones[name].rotation.set(x, y || 0, z || 0, 'YXZ'); }
  // u: where in the walk. to: { yaw, up } where he looks. wave: 0 to 1, his right hand goes up to greet somebody. t: seconds, for what never stops.
  walk(u, o) {
    o = o || {}; var self = this, b = this.bones, ul = ((u % 1) + 1) % 1, c = Math.cos, yaw = -0.105 * c(TAU * ul), roll = 0.05 * c(TAU * (ul - 0.24)), t = o.t || 0, wave = o.wave || 0;
    var hy = b.hips.home.y - 0.0195 + 0.0115 * c(2 * TAU * (ul - 0.33));
    b.hips.position.set(0.017 * c(TAU * (ul - 0.3)), hy, 0.004 * Math.sin(2 * TAU * ul)); this.turn('hips', 0.035, yaw, roll);
    var back = 0.2 * c(TAU * (ul - 0.02));
    this.turn('spine', 0.02, back * 0.45, -roll * 0.8); this.turn('chest', 0.012 + 0.012 * c(2 * TAU * (ul - 0.1)), back * 0.55, -roll * 0.75);
    var ly = o.yaw || 0, lu = o.up || 0, free = -(yaw + back);
    this.turn('neck', -0.02 - lu * 0.35, free * 0.4 + ly * 0.4, roll * 0.3); this.turn('head', -0.045 + 0.02 * c(2 * TAU * (ul - 0.16)) - lu * 0.55, free * 0.5 + ly * 0.5, roll * 0.25 - ly * 0.06);
    this.gaze(ly, lu);
    // Arms: they hang from the shoulders and come after the legs, the elbow later than the arm and the hand later still.
    [1, -1].forEach(function (s) {
      var n = s > 0 ? 'L' : 'R', p = s > 0 ? ul : ul + 0.5, f = 0.02 - 0.44 * c(TAU * (p - 0.035)), e = 0.40 - 0.2 * c(TAU * (p - 0.09)), h = 0.1 * Math.sin(TAU * (p - 0.12)), w = s < 0 ? wave : 0;
      qa.setFromAxisAngle(X, -f).multiply(qb.setFromAxisAngle(Z, -s * (0.34 + 0.035 * c(2 * TAU * p)))).multiply(qc.setFromAxisAngle(Y, -s * 0.22));
      if (w) { qw.setFromUnitVectors(HANG, va.set(-0.80, -0.34, 0.42).normalize()); qa.slerp(qw, w); }
      b['arm' + n].quaternion.copy(qa); b['arm' + n].position.copy(b['arm' + n].home).add(va.set(0, 0.006 * c(2 * TAU * (p - 0.3)), 0.012 * Math.sin(f)));
      qa.setFromAxisAngle(X, -e);
      if (w) { va.set(-0.50 + 0.26 * Math.sin(t * 9.5), 0.90, 0.24).normalize(); qb.setFromUnitVectors(HANG, va).premultiply(qc.setFromAxisAngle(va, ROLL)); qb.premultiply(qc.copy(qw).invert()); qa.slerp(qb, w); }
      b['fore' + n].quaternion.copy(qa); b['hand' + n].rotation.set(-0.12 + h, 0, s * 0.1 + (w ? 0.22 * w * Math.sin(t * 9.5 - 0.8) : 0));
    });
    this.fingers('L', between(HAND.easy, HAND.loose, 0.5 + 0.5 * c(TAU * (ul - 0.1)))); this.fingers('R', wave ? between(HAND.easy, HAND.open, sst(0.1, 0.75, wave)) : between(HAND.easy, HAND.loose, 0.5 - 0.5 * c(TAU * (ul - 0.1))));
    // Legs: the hips say where they start, the ground says where they end, and the knee goes where it must.
    b.hips.updateMatrix(); this.stretch = 0;
    this.legs.forEach(function (l) {
      var p = l.s > 0 ? ul : (ul + 0.5) % 1, g = foot(p), from = new THREE.Vector3().copy(l.t.home).applyMatrix4(b.hips.matrix), to = new THREE.Vector3(l.s * (0.086 + 0.010 * Math.sin(Math.PI * Math.max(0, (p - STAND) / (1 - STAND)))), g[0], g[1]);
      var d = to.clone().sub(from), len = d.length(), max = (l.a + l.b) * 0.9985; self.stretch = Math.max(self.stretch, len / (l.a + l.b)); if (len > max) { d.multiplyScalar(max / len); len = max; }
      var along = (l.a * l.a - l.b * l.b + len * len) / (2 * len), out = Math.sqrt(Math.max(0, l.a * l.a - along * along)), dir = d.clone().normalize(), pole = new THREE.Vector3(l.s * 0.1, 0, 1).addScaledVector(dir, -new THREE.Vector3(l.s * 0.1, 0, 1).dot(dir)).normalize();
      var knee = from.clone().addScaledVector(dir, along).addScaledVector(pole, out), upper = knee.clone().sub(from), lower = from.clone().add(d).sub(knee), front = new THREE.Vector3(l.s * 0.1, 0.25, 1);
      var Qt = new THREE.Quaternion().setFromRotationMatrix(mb.multiplyMatrices(frame(ma, upper, front), l.ra)), Qs = new THREE.Quaternion().setFromRotationMatrix(mb.multiplyMatrices(frame(ma, lower, front), l.rb));
      l.t.quaternion.copy(b.hips.quaternion).invert().multiply(Qt); l.k.quaternion.copy(Qt).invert().multiply(Qs);
      var Qf = new THREE.Quaternion().setFromAxisAngle(Y, l.s * 0.05).multiply(qa.setFromAxisAngle(X, -g[2])); l.f.quaternion.copy(Qs).invert().multiply(Qf);
      l.toe.quaternion.setFromAxisAngle(X, g[2] < 0 ? g[2] * (p < STAND ? 0.95 : 0.95 * (1 - sst(STAND, STAND + 0.14, p))) : 0);
    });
    // What hangs on him comes a little after him.
    var bob = c(2 * TAU * (ul - 0.12)); this.turn('bag', 0.035 * bob, 0.05 * c(TAU * (ul - 0.2)), 0.045 * c(TAU * (ul - 0.3))); b.bag.position.copy(b.bag.home); b.bag.position.y += 0.006 * bob;
    this.blink(t, 0.06 * wave);
  }
  // Any other position. It says where the hips are, how the back bends, and where his hands and feet go; arms and legs find their own way.
  // { hips: [x, y, z], tilt, spine, chest, neck, head: [turns], look: [yaw, up], L, R: { foot: [x, y, z], turn: [pitch, yaw, roll], knee: [direction], toe }, l, r: { hand: [x, y, z], fingers, thumb, elbow: [directions] }, lift: [left, right shoulder], chin: 1 = his right hand stays under his chin, t }
  pose(o) {
    var self = this, b = this.bones, t = o.t || 0, z = [0, 0, 0], look = o.look || z, m = new THREE.Matrix4(), T = function (n, a) { a = a || z; self.turn(n, a[0], a[1], a[2]); };
    b.hips.position.fromArray(o.hips); T('hips', o.tilt); T('spine', o.spine); T('chest', o.chest);
    var n = o.neck || z, h = o.head || z; self.turn('neck', n[0] - look[1] * 0.35, n[1] + look[0] * 0.4, n[2]); self.turn('head', h[0] - 0.045 - look[1] * 0.55, h[1] + look[0] * 0.5, h[2] - look[0] * 0.06); self.gaze(look[0], look[1]);
    b.hips.updateMatrix(); b.spine.updateMatrix(); b.chest.updateMatrix(); this.stretch = 0; this.reach = 0;
    var Q = function (dir, x, rest) { return new THREE.Quaternion().setFromRotationMatrix(mb.multiplyMatrices(frameX(ma, dir, x), rest)); };
    // Two bones from one point to another, bending towards the pole. Gives the turn of each and the plane they lie in.
    function two(from, to, a, c, pole, sign) {
      var d = to.clone().sub(from), len = d.length(), max = (a + c) * 0.999, over = len / (a + c); if (len > max) { d.multiplyScalar(max / len); len = max; } len = Math.max(len, Math.abs(a - c) + 0.004);
      var dir = d.clone().normalize(), p = pole.clone().addScaledVector(dir, -pole.dot(dir)).normalize(), along = (a * a - c * c + len * len) / (2 * len), out = Math.sqrt(Math.max(0, a * a - along * along)), mid = dir.clone().multiplyScalar(along).addScaledVector(p, out), low = d.setLength(len).sub(mid);
      return { up: mid, low: low, x: new THREE.Vector3().crossVectors(dir, p).multiplyScalar(-sign).normalize(), over: over };
    }
    this.legs.forEach(function (l) {
      var g = o[l.s > 0 ? 'L' : 'R'], tr = g.turn || z, k = two(new THREE.Vector3().copy(l.t.home).applyMatrix4(b.hips.matrix), new THREE.Vector3().fromArray(g.foot), l.a, l.b, new THREE.Vector3().fromArray(g.knee || [l.s * 0.1, 0, 1]), 1); self.stretch = Math.max(self.stretch, k.over);
      var Qt = Q(k.up, k.x, l.ra), Qs = Q(k.low, k.x, l.rb); l.t.quaternion.copy(b.hips.quaternion).invert().multiply(Qt); l.k.quaternion.copy(Qt).invert().multiply(Qs);
      l.f.quaternion.copy(Qs).invert().multiply(qa.setFromEuler(new THREE.Euler(-tr[0], tr[1], tr[2] || 0, 'YXZ'))); l.toe.quaternion.setFromAxisAngle(X, g.toe || 0);
    });
    m.multiplyMatrices(b.hips.matrix, b.spine.matrix).multiply(b.chest.matrix); var Qc = new THREE.Quaternion().setFromRotationMatrix(m);
    this.arms.forEach(function (a) {
      var g = o[a.s > 0 ? 'l' : 'r'], up = (o.lift || z)[a.s > 0 ? 0 : 1]; a.u.position.copy(a.u.home).add(va.set(-a.s * up * 0.3, up, 0));
      var to = new THREE.Vector3().fromArray(g.hand); if (a.s < 0 && o.chin) { b.neck.updateMatrix(); b.head.updateMatrix(); to.lerp(va.set(-0.052, -0.1159, 0.207).applyMatrix4(b.head.matrix).applyMatrix4(b.neck.matrix).applyMatrix4(m), o.chin); }
      var k = two(a.u.position.clone().applyMatrix4(m), to, a.a, a.b, new THREE.Vector3().fromArray(g.elbow || [a.s * 0.4, -0.5, -1]), -1); self.reach = Math.max(self.reach, k.over);
      var Qu = Q(k.up, k.x, a.ra), Qf = Q(k.low, k.x, a.rb), Qh = new THREE.Quaternion().setFromRotationMatrix(mb.multiplyMatrices(frame(ma, new THREE.Vector3().fromArray(g.fingers), new THREE.Vector3().fromArray(g.thumb)), a.rh));
      // Half of how far the hand is turned already happens in the forearm.
      var r = Qf.clone().invert().multiply(Qh), tw = 2 * Math.atan2(r.x * a.down.x + r.y * a.down.y + r.z * a.down.z, r.w); tw = Math.atan2(Math.sin(tw), Math.cos(tw)); Qf.multiply(qb.setFromAxisAngle(a.down, tw * 0.55));
      a.u.quaternion.copy(Qc).invert().multiply(Qu); a.f.quaternion.copy(Qu).invert().multiply(Qf); a.h.quaternion.copy(Qf).invert().multiply(Qh); self.fingers(a.s > 0 ? 'L' : 'R', g.grip || HAND.easy);
    });
    self.turn('bag', 0, 0, 0); b.bag.position.copy(b.bag.home); this.blink(t, o.squint || 0);
  }
  gaze(yaw, up) { this.eyes.x = Math.max(-1, Math.min(1, yaw * 0.9)); this.eyes.y = Math.max(-1, Math.min(1, up * 0.9)); }
  // A blink every few seconds, sometimes two. squint: how far his eyes are closed anyway.
  blink(t, squint) { var k = t % 3.7, shut = Math.max(0, 1 - Math.abs(k - 0.09) / 0.08, t % 11.1 > 7.4 ? 1 - Math.abs(k - 0.36) / 0.08 : 0); this.eyes.z = Math.max(Math.min(1, squint * 1.4), sst(0, 1, shut)); }
}
// Something between two positions: every number goes part of the way.
export function between(a, b, k) { if (typeof a === 'number') return a + (b - a) * k; if (Array.isArray(a)) return a.map(function (v, i) { return between(v, b[i], k); }); var o = {}; Object.keys(a).forEach(function (n) { o[n] = b[n] === undefined ? a[n] : between(a[n], b[n], k); }); return o; }
