// What a camera adds: light that spills over around bright things, and slightly darker corners. plain (0 to 1) takes all of it away again,
// so that a picture that fills the screen looks like the same picture on a page.
import { THREE } from './kit.js';
// smooth: how often each edge is looked at, to draw it without steps.
export function glass(r, smooth) {
  var LEVELS = 5, H = THREE.HalfFloatType, main = new THREE.WebGLRenderTarget(4, 4, { type: H, samples: smooth }), chain = [], i;
  for (i = 0; i < LEVELS; i++) chain.push(new THREE.WebGLRenderTarget(4, 4, { type: H, depthBuffer: false }));
  var tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  var eye = new THREE.Camera(), scene = new THREE.Scene(), quad = new THREE.Mesh(tri); quad.frustumCulled = false; scene.add(quad);
  function pass(frag, more) { return new THREE.ShaderMaterial(Object.assign({ depthTest: false, depthWrite: false, uniforms: { a: { value: null }, b: { value: null }, px: { value: new THREE.Vector2() }, k: { value: 0 } }, vertexShader: 'varying vec2 v; void main() { v = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: 'varying vec2 v; uniform sampler2D a, b; uniform vec2 px; uniform float k;\n' + frag }, more || {})); }
  var down = pass('vec3 g(vec2 o) { return min(texture2D(a, v + o * px).rgb, vec3(24.0)); }\nvoid main() { vec3 c = g(vec2(0.0)) * 0.25 + (g(vec2(-1.0, -1.0)) + g(vec2(1.0, -1.0)) + g(vec2(-1.0, 1.0)) + g(vec2(1.0, 1.0))) * 0.125 + (g(vec2(-2.0, 0.0)) + g(vec2(2.0, 0.0)) + g(vec2(0.0, -2.0)) + g(vec2(0.0, 2.0))) * 0.0625; if (k > 0.0) { float l = max(c.r, max(c.g, c.b)); c *= smoothstep(k, k * 2.4, l); } gl_FragColor = vec4(c, 1.0); }');
  var up = pass('vec3 g(float x, float y) { return texture2D(a, v + vec2(x, y) * px).rgb; }\nvoid main() { gl_FragColor = vec4((g(0.0, 0.0) * 4.0 + (g(-1.0, 0.0) + g(1.0, 0.0) + g(0.0, -1.0) + g(0.0, 1.0)) * 2.0 + g(-1.0, -1.0) + g(1.0, -1.0) + g(-1.0, 1.0) + g(1.0, 1.0)) / 16.0, 1.0); }', { blending: THREE.AdditiveBlending, transparent: true });
  var last = pass('void main() { vec3 c = texture2D(a, v).rgb + texture2D(b, v).rgb * 0.105; vec2 q = v - 0.5; c *= 1.0 - 0.46 * smoothstep(0.16, 0.62, dot(q, q) * 1.5); gl_FragColor = vec4(c, 1.0);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\nif (k > 0.0) gl_FragColor = mix(gl_FragColor, linearToOutputTexel(vec4(texture2D(a, v).rgb, 1.0)), k);\n}');
  up.uniforms.a.value = down.uniforms.a.value = null;
  function run(m, from, to, k) { quad.material = m; m.uniforms.a.value = from.texture; m.uniforms.px.value.set(1 / from.width, 1 / from.height); m.uniforms.k.value = k || 0; r.setRenderTarget(to); r.render(scene, eye); }
  // Its shaders: a list of what to do. made waits for them.
  function warm(made) { return [down, up, last].map(function (m) { return function () { quad.material = m; r.setRenderTarget(m === last ? null : chain[0]); var all = Array.from(r.compile(scene, eye)); r.setRenderTarget(null); return made(all); }; }); }
  return {
    main: main, plain: 0, warm: warm,
    size: function (w, h) { main.setSize(Math.round(w), Math.round(h)); chain.forEach(function (t, i) { t.setSize(Math.max(2, Math.round(w / (2 << i))), Math.max(2, Math.round(h / (2 << i)))); }); },
    draw: function (what, cam) {
      r.setRenderTarget(main); r.render(what, cam); var was = r.autoClear, i, shadows = r.shadowMap.autoUpdate; r.autoClear = false; r.shadowMap.autoUpdate = r.shadowMap.needsUpdate = false;
      for (i = 0; i < LEVELS; i++) run(down, i ? chain[i - 1] : main, chain[i], i ? 0 : 0.95);
      for (i = LEVELS - 1; i > 0; i--) run(up, chain[i], chain[i - 1]);
      last.uniforms.b.value = chain[0].texture; run(last, main, null, this.plain); r.autoClear = was; r.shadowMap.autoUpdate = shadows;
    }
  };
}
