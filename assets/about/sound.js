// What one hears: the music, the city, and a few small sounds that are made right here.
export function sound(base) {
  var A = window.AudioContext || window.webkitAudioContext, c = new A(), out = c.createGain(), music = new Audio(base + 'sound/morning-garden.m4a'), city = new Audio('/assets/window/city.mp3'), noise, on = false, room = c.createGain(), want = { m: 0, c: 0 };
  music.loop = city.loop = true; out.gain.value = 0; out.connect(c.destination);
  // Their loudness is set in here and not on the players, because an iPhone doesn't let a page do that.
  var level = [0, 0], gains = [music, city].map(function (el) { var g = c.createGain(); g.gain.value = 0; c.createMediaElementSource(el).connect(g); g.connect(c.destination); return g; });
  noise = c.createBuffer(1, c.sampleRate, c.sampleRate); var d = noise.getChannelData(0), i; for (i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  // The room the piano stands in: a short soft echo.
  var hall = c.createConvolver(), ir = c.createBuffer(2, c.sampleRate * 1.7, c.sampleRate); for (var ch = 0; ch < 2; ch++) { var e = ir.getChannelData(ch); for (i = 0; i < e.length; i++) e[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / e.length, 3.4) * 0.5; } hall.buffer = ir; room.gain.value = 0.30; room.connect(hall); hall.connect(out);
  // A string that is struck: a few tones above each other; the high ones die away first.
  function note(key, soft, long) {
    var f = 440 * Math.pow(2, (key - 69) / 12), t = c.currentTime + 0.01, g = c.createGain(), low = c.createBiquadFilter(), ring = Math.max(long, 0.25) + 1.1; low.type = 'lowpass'; low.frequency.setValueAtTime(Math.min(7000, f * (3 + soft * 5)), t); low.frequency.exponentialRampToValueAtTime(Math.max(300, f * 1.6), t + ring); low.connect(g); g.connect(out); g.connect(room);
    var top = 0.11 * soft * (key < 60 ? 1.1 : 1); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(top, t + 0.006); g.gain.exponentialRampToValueAtTime(top * 0.35, t + 0.35 + long * 0.4); g.gain.setTargetAtTime(0, t + Math.max(long, 0.25), 0.22);
    [[1, 1], [2, 0.42], [3, 0.20], [4, 0.10], [5, 0.05]].forEach(function (p) { [-1, 1].forEach(function (s) { var o = c.createOscillator(), a = c.createGain(); o.frequency.value = f * p[0] * (1 + 0.0004 * p[0] * p[0]); o.detune.value = s * 1.6; a.gain.setValueAtTime(p[1] * 0.5, t); a.gain.exponentialRampToValueAtTime(p[1] * 0.02, t + ring / Math.sqrt(p[0])); o.connect(a); a.connect(low); o.start(t); o.stop(t + ring + 0.3); }); });
  }
  // Something small that is knocked: a very short tone with a bit of noise.
  function knock(f, long, loud, hiss) { var t = c.currentTime, o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f * 1.25, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.012); g.gain.setValueAtTime(loud, t); g.gain.exponentialRampToValueAtTime(0.0001, t + long); o.connect(g); g.connect(out); g.connect(room); o.start(t); o.stop(t + long + 0.02); if (hiss) { var n = c.createBufferSource(), b = c.createBiquadFilter(), h = c.createGain(); n.buffer = noise; b.type = 'bandpass'; b.frequency.value = hiss; b.Q.value = 1.4; h.gain.setValueAtTime(loud * 0.7, t); h.gain.exponentialRampToValueAtTime(0.0001, t + long * 0.5); n.connect(b); b.connect(h); h.connect(out); n.start(t, Math.random() * 0.8, long); } }
  var PLAY = { note: note, table: function (v) { knock(1180, 0.055, 0.10 * v, 2400); }, bat: function (v) { knock(720, 0.075, 0.13 * v, 1500); }, wood: function (v) { knock(330, 0.09, 0.22 * v, 900); }, key: function (v) { knock(210, 0.022, 0.03 * v, 2900); }, miss: function () { knock(260, 0.12, 0.08, 500); } };
  setInterval(function () { [[music, want.m], [city, want.c]].forEach(function (p, i) { var v = level[i], g = on && c.state === 'running' ? p[1] : 0, n = v + (g - v) * 0.12; if (Math.abs(n - g) < 0.004) n = g; if (n !== v) gains[i].gain.setTargetAtTime(level[i] = n, c.currentTime, 0.03); if (!n && !p[0].paused) p[0].pause(); else if (n && p[0].paused && !document.hidden) p[0].play().catch(function () {}); }); }, 60);
  document.addEventListener('visibilitychange', function () { if (document.hidden) { music.pause(); city.pause(); } else if (on) c.resume().catch(function () {}); });
  return {
    get on() { return on; },
    // Some browsers keep a page quiet until its visitor has clicked or typed something. Then it is on, but nothing is heard yet.
    get heard() { return on && c.state === 'running'; }, change: function (f) { c.onstatechange = f; },
    set: function (v) { on = v; if (v) { c.resume().catch(function () {}); [music, city].forEach(function (el, i) { if (el.paused) { level[i] = Math.max(level[i], 0.01); el.play().catch(function () {}); } }); } out.gain.setTargetAtTime(v ? 1 : 0, c.currentTime, 0.08); },
    hear: function (what, a, b, d) { if (on && PLAY[what]) PLAY[what](a, b, d); },
    // How loud the music and the city are. Outside one hears the street; while he plays the piano, the music waits.
    mood: function (part, u, going) { var piano = part === 4 ? Math.min(1, Math.max(0, u + 0.4)) * (1 - Math.min(1, Math.max(0, (u - 11.6) / 2))) : 0; want.m = (going ? 0.34 : 0.12) * (1 - piano); want.c = part === 0 || part === 1 || part === 3 ? 0.045 : 0; }
  };
}
