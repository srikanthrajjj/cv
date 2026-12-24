// "A day with me": five scenes in a row, from sunrise to night. Every one is a room of its own that is built when its turn comes near.
// t is where we are in the film, in seconds; CLOCK says what time of day that is, and the light follows it.
import { THREE, dome, hour, air, sst } from './kit.js';
import { load, Me, sunlight } from './me.js';
import { cats, loadCats } from './cats.js';
import { glass } from './lens.js';

export var PARTS = [
  { name: 'gym', from: 0, to: 20.5, file: './walk.js' },
  { name: 'yoga', from: 20.5, to: 33, file: './terrace.js' },
  { name: 'work', from: 33, to: 51, file: './desk.js' },
  { name: 'tennis', from: 51, to: 65, file: './table.js' },
  { name: 'home', from: 65, to: 93.6, file: './home.js' }
], LENGTH = 93.6;
var CLOCK = [[0, 6.08], [19.8, 6.42], [21.2, 7.2], [32.3, 7.8], [33.7, 10], [50.3, 17.5], [51.7, 18.25], [64.3, 18.8], [65.7, 20.5], [93.6, 22.5]];
export function clockAt(t) { var i = 0; while (i < CLOCK.length - 2 && t > CLOCK[i + 1][0]) i++; var a = CLOCK[i], b = CLOCK[i + 1], k = Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0]))); return a[1] + (b[1] - a[1]) * k; }

function along(keys, t) { // a smooth way through the keys, also in how fast it goes
  var i = 1; while (i < keys.length - 2 && t > keys[i + 1][0]) i++; if (t < keys[1][0]) i = 0;
  var a = keys[i], b = keys[i + 1], p = keys[Math.max(0, i - 1)], n = keys[Math.min(keys.length - 1, i + 2)], w = b[0] - a[0], u = Math.min(1, Math.max(0, (t - a[0]) / w)), u2 = u * u, u3 = u2 * u;
  return a.slice(1).map(function (v, k) { k++; var ma = p === a ? (b[k] - v) / w : (b[k] - p[k]) / (b[0] - p[0]), mb = n === b ? (b[k] - v) / w : (n[k] - v) / (n[0] - a[0]); return (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * w * ma + (3 * u2 - 2 * u3) * b[k] + (u3 - u2) * w * mb; });
}

// Older browsers unpack a picture this way too, but leave it upside down. So this is tried once, with one of two dots.
var turned = null; function turns() {
  return turned = turned || (async function () { var c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }); c.width = 1; c.height = 2; g.fillRect(0, 0, 1, 1); var b = await createImageBitmap(c, { imageOrientation: 'flipY' }); g.clearRect(0, 0, 1, 2); g.drawImage(b, 0, 0); return g.getImageData(0, 1, 1, 1).data[3] > 0; })().catch(function () { return false; });
}

export async function world(canvas, o) {
  o = o || {}; var base = o.base || '', got = await Promise.all([load(base + 'me.bin'), load(base + 'props.bin'), import(PARTS[0].file), loadCats(base)]), pair = cats(got[3], !!o.light);
  // o.clear: until then nothing may be asked of the graphics card, because something else is moving. The shapes of the first scene need no card.
  if (o.clear) { got[2].shape(got[1], pair); await o.clear; } if (o.font) await o.font();
  var r = new THREE.WebGLRenderer({ canvas: canvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!o.keep });
  r.debug.checkShaderErrors = !!o.keep; // asking whether a shader went well makes the browser wait for each one
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.12;
  var cam = new THREE.PerspectiveCamera(36, 1, 0.05, 400), me = new Me(got[0]), size = [1, 1], at = new THREE.Vector3(), slack = !!o.light, odd = false, parts = PARTS.map(function () { return null; }), now = -1, slide = 0, pointer = null, gone = false;
  // Building a scene is work. While the film plays it is done in small pieces, with frames in between.
  var bare = new THREE.Scene(), skies = new THREE.PMREMGenerator(r); bare.add(dome()); bare.children[0].material.uniforms.disc.value = 0;
  // A page nobody sees yet only gets its timers once a second. The answer to a tiny request comes at once.
  async function nap(ms) { if (!document.hidden) return new Promise(function (go) { setTimeout(go, ms); }); for (var end = performance.now() + ms; performance.now() < end;) await fetch('data:,').catch(function () {}); }
  var since = 0, calm = false, gentle = o.gentle || function () { return false; }; function rest() { var hold = o.hold && o.hold(); if (hold) return hold.then(function () { since = performance.now(); }); if (!(calm || gentle()) || performance.now() - since < 5) return Promise.resolve(); return nap(14).then(function () { since = performance.now(); }); }
  var film = {
    r: r, me: me, cam: cam, props: got[1], pair: pair, base: base, light: !!o.light, rest: rest, size: size,
    during: function (z, a, b, soft) { return sst(a, a + soft, z) * (1 - sst(b - soft, b, z)); },
    // A big picture is unpacked beside the film. In it, everything would stand still for that long. small: how wide it has to be on a phone.
    picture: async function (url, small) {
      var from = /^\//.test(url) ? url : base + url, t = null, how = { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }; if (small && o.light) Object.assign(how, { resizeWidth: small, resizeQuality: 'high' });
      if (await turns()) try { t = new THREE.Texture(await createImageBitmap(await (await fetch(from)).blob(), how)); t.flipY = false; t.needsUpdate = true; } catch (e) { t = null; }
      if (!t) t = await new THREE.TextureLoader().loadAsync(from);
      t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = o.light ? 4 : 8; await rest(); r.initTexture(t); since = 0; await rest(); return t;
    },
    // The light of the whole sky, without the sun itself, which is a lamp of its own.
    sky: function (h, sun) { hour(h, sun); return skies.fromScene(bare, 0.02, 1, 400).texture; },
    // A scene with its sky, its haze and its sun. box: how much the shadows cover, left, right, top, bottom, depth.
    stage: function (q) {
      var scene = new THREE.Scene(), sun = new THREE.DirectionalLight('#fff', 4), S = o.light ? q.sharp ? 1536 : 1024 : q.sharp ? 3072 : 2048, b = q.box; scene.fog = new THREE.FogExp2(new THREE.Color(1, 1, 1), q.haze); scene.add(dome());
      sun.castShadow = true; sun.shadow.mapSize.set(S, S); sun.shadow.bias = -0.0006; sun.shadow.normalBias = q.bias || 0.028; sun.shadow.radius = q.soft || 2.6; Object.assign(sun.shadow.camera, { left: b[0], right: b[1], top: b[2], bottom: b[3], near: 1, far: b[4] }); scene.add(sun, sun.target);
      return { scene: scene, sun: sun, light: function (h, dir, target, gain, env) {
        var l = hour(h, dir); sun.color.copy(l.color); sun.intensity = l.power * gain; scene.environmentIntensity = l.sky * (env == null ? 1 : env); sun.target.position.copy(target); sun.position.copy(target).addScaledVector(dir, b[4] / 2 - 1); sun.target.updateMatrixWorld(); sunlight(dir, l.color, cam); return l;
      } };
    },
    // Puts the camera where the keys say: [t, where it is, what it looks at, how wide it sees].
    shoot: function (keys, t, focus, pull, wider) { var k = along(keys, t), tall = Math.max(0, Math.min(1, (1.25 - size[0] / size[1]) / 0.75)); cam.position.set(k[0], k[1], k[2]); at.set(k[3], k[4], k[5]); if (tall) at.lerp(focus, pull * tall); cam.fov = k[6] * (1 + wider * tall); cam.lookAt(at); return tall; },
    // The sun one sees in the sky, when it stands somewhere else than the light comes from.
    sunset: function (d) { air.SUN.value.copy(d); },
    // What can be heard, and jumping to another moment, are the player's business.
    hear: function (a, b, c, d) { if (ears) ears(a, b, c, d); }, seek: function (t) { if (jump) jump(PARTS[now].from + t); },
    // The end of the film is a flat picture: no lens in front of it.
    plain: function (v) { lens.plain = v; },
    along: along, get pointer() { return pointer; }
  };
  var lens = glass(r, o.light ? 2 : 4), tiny = null, ears = null, jump = null, wanted = 0, busy = false, V = new THREE.Vector3();

  // A shader is made for where it draws to. Everything is drawn into the lens first, so that is what has to be set while they are ordered;
  // otherwise all of them would be made again, with the film standing still, when the scene is first seen.
  async function ready(what, where) { r.setRenderTarget(lens.main); var all = Array.from(r.compile(what, cam, where || null)); r.setRenderTarget(null); await made(all); }
  async function made(all) { while (!all.every(function (m) { return r.properties.get(m).currentProgram.isReady(); })) await nap(10); }
  // One shader after the other while somebody is looking at something else, or a computer on battery has nothing left for them. All at once when they are waiting.
  function easy() { return gentle() || calm && !!parts[wanted]; }
  async function shade(what, where) {
    var all = []; what.traverse(function (m) { if (m.isMesh || m.isLine || m.isPoints || m.isSprite) all.push(m); });
    while (all.length && easy()) { var n = r.info.programs.length; await ready(all.shift(), where || what); if (r.info.programs.length > n) { since = 0; await rest(); if (gone) return; } }
    if (all.length) await ready(what, where);
  }
  // Shadows have shaders of their own: for things, for what moves with bones, and for leaves, which have two sides.
  var dark = new THREE.Scene(), tiny3 = new THREE.BufferGeometry(); tiny3.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(9), 3));
  [new THREE.Mesh(tiny3), new THREE.SkinnedMesh(tiny3), new THREE.Mesh(tiny3)].forEach(function (m, i) { m.material = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: i === 2 ? THREE.DoubleSide : THREE.BackSide }); if (i === 1) m.bind(new THREE.Skeleton([new THREE.Bone()]), new THREE.Matrix4()); dark.add(m); });
  // What every scene needs: the lens, and the three that turn a sky into light (three.js would wait for those, with everything standing still).
  var first = (async function () {
    var plain = new THREE.Scene(), soft = new THREE.Scene(); plain.add(new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshBasicMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false })));
    skies._setSize(256); skies._allocateTargets().dispose(); soft.add(new THREE.Mesh(skies._lodPlanes[0], skies._blurMaterial));
    var all = [function () { return ready(bare); }, function () { return ready(plain); }, function () { return ready(soft); }].concat(lens.warm(made));
    if (!gentle()) return Promise.all(all.map(function (f) { return f(); })); for (var i = 0; i < all.length; i++) { await all[i](); since = 0; await rest(); }
  })();
  async function build(i) {
    var p = PARTS[i], code = await import(p.file); await first; await rest(); var part = await code.make(film); if (gone) return; await rest();
    // Prepare the shaders for it, and hand its shapes to the graphics card a few at a time.
    if (easy()) { await shade(part.scene); await shade(me.root, part.scene); await shade(dark, part.scene); } else await Promise.all([ready(part.scene), ready(me.root, part.scene), ready(dark, part.scene)]);
    if (gone) return;
    if (calm || gentle()) {
      tiny = tiny || new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: o.light ? 2 : 4 }); var all = [], c2 = new THREE.PerspectiveCamera(60, 1, 0.1, 500); part.scene.traverse(function (m) { if (m.isMesh) all.push(m); }); var was = all.map(function (m) { return [m.visible, m.frustumCulled]; });
      var auto = r.shadowMap.autoUpdate; for (var q = 0; q < all.length; q++) { all.forEach(function (m, n) { m.visible = n === q; }); all[q].frustumCulled = false; r.shadowMap.autoUpdate = false; r.setRenderTarget(tiny); r.render(part.scene, c2); r.setRenderTarget(null); all.forEach(function (m, n) { m.visible = was[n][0]; }); all[q].frustumCulled = was[q][1]; r.shadowMap.autoUpdate = auto; since = 0; await rest(); if (gone) return; }
    }
    parts[i] = part;
  }
  function find(t) { var i = PARTS.length - 1; while (i > 0 && t < PARTS[i].from) i--; return i; }
  function draw(t, life, dt) {
    var i = find(t), part = parts[i], h = clockAt(t); if (!part) return false; life = life == null ? t : life;
    if (i !== now) { var old = parts[now]; if (old) { if (old.leave) old.leave(); old.scene.traverse(function (l) { if (l.isLight && l.shadow && l.shadow.map) { l.shadow.map.dispose(); l.shadow.map = null; } }); } now = i; part.scene.add(me.root); me.root.position.set(0, 0, 0); me.root.rotation.set(0, 0, 0); if (part.enter) part.enter(); r.shadowMap.needsUpdate = true; }
    if (slack) { r.shadowMap.autoUpdate = false; r.shadowMap.needsUpdate = !!(odd = !odd); }
    cam.clearViewOffset(); lens.plain = 0; part.draw(t - PARTS[i].from, life, dt == null ? 0.016 : dt, cam, h); if (slide) cam.setViewOffset(size[0], size[1], slide * size[0], 0, size[0], size[1]); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    lens.draw(part.scene, cam); return true;
  }
  return { me: me, cam: cam, renderer: r, film: film, part: function (t) { return parts[t == null ? now : find(t)]; }, ready: function (t) { return !!parts[find(t)]; },
    size: function (w, h, dpr) { size[0] = w; size[1] = h; r.setPixelRatio(dpr || 1); r.setSize(w, h, false); cam.aspect = w / h; lens.size(w * r.getPixelRatio(), h * r.getPixelRatio()); },
    easy: function (on) { slack = on; }, slide: function (v) { slide = v; }, draw: draw, listen: function (f) { ears = f; }, jump: function (f) { jump = f; }, point: function (p) { pointer = p; }, want: function (t) { wanted = find(t); }, get busy() { return busy; }, end: function () { gone = true; },
    // The first scene has to be there before the film starts; the others follow while it plays.
    warm: function (only) { return build(only || 0); }, rest: async function () { calm = busy = true; for (;;) { var i = !parts[wanted] ? wanted : parts.findIndex(function (p) { return !p; }); if (i < 0 || gone) break; await build(i); } busy = false; } };
}
