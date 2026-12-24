// The sounds for the hero window. The city and the parakeet's voice are recordings (assets/window/city.mp3, assets/letter/parrot-*.mp3), the rest is made in code.
// street: a quiet Bangalore afternoon heard from upstairs. Autos puttering by, a bus that stops and pulls away, people talking
//         down on the pavement, birds and the odd small horn. No wind. By night there are fewer voices, and crickets instead of birds.
// click:  the light cord's switch.
// paper, drop, wings and stamp: the letter box at the end of the page (letter.js). One soft sound each.
// squawk: the parakeet, when somebody tries to touch it. chatter: the longer one, for when it flies off with a letter. It fades as the bird gets further away.
window.BLR_SOUND = (function () {
  function between(a, b) { return a + Math.random() * (b - a); }
  function buffer(ctx, seconds, channels, fill) {
    var b = ctx.createBuffer(channels, Math.round(seconds * ctx.sampleRate), ctx.sampleRate);
    for (var c = 0; c < channels; c++) fill(b.getChannelData(c), ctx.sampleRate);
    return b;
  }
  function gain(ctx, value) { var g = ctx.createGain(); g.gain.value = value; return g; }
  function filter(ctx, type, freq, q) { var f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q || 0.7; return f; }

  function click(ctx, up) {
    var t = ctx.currentTime + 0.005, noise = ctx.createBufferSource(), body = ctx.createOscillator();
    var snap = filter(ctx, 'bandpass', up ? 3400 : 2400, 1.1), a = gain(ctx, 0), b = gain(ctx, 0);
    noise.buffer = buffer(ctx, 0.03, 1, function (d) { for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; });
    a.gain.setValueAtTime(up ? 0.2 : 0.3, t); a.gain.exponentialRampToValueAtTime(0.0005, t + 0.016);
    body.frequency.setValueAtTime(up ? 300 : 210, t); body.frequency.exponentialRampToValueAtTime(up ? 190 : 120, t + 0.04);
    b.gain.setValueAtTime(up ? 0.05 : 0.1, t); b.gain.exponentialRampToValueAtTime(0.0005, t + 0.05);
    noise.connect(snap).connect(a).connect(ctx.destination);
    body.connect(b).connect(ctx.destination);
    noise.start(t); noise.stop(t + 0.03); body.start(t); body.stop(t + 0.06);
  }

  // A burst of filtered noise. shape: [seconds, loudness] pairs.
  function brush(ctx, t, type, freq, q, shape) {
    var s = ctx.createBufferSource(), g = gain(ctx, 0), long = shape[shape.length - 1][0];
    s.buffer = buffer(ctx, long + 0.05, 1, function (d) { for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; });
    g.gain.setValueAtTime(0, t);
    shape.forEach(function (p) { g.gain.linearRampToValueAtTime(p[1], t + p[0]); });
    s.connect(filter(ctx, type, freq, q)).connect(g).connect(ctx.destination); s.start(t); s.stop(t + long + 0.05);
  }
  // A struck thing: one falling tone.
  function knock(ctx, t, from, to, loud, seconds) {
    var o = ctx.createOscillator(), g = gain(ctx, 0);
    o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + seconds);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(loud, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0004, t + seconds);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + seconds + 0.02);
  }
  // Paper being folded twice.
  function paper(ctx) {
    var t = ctx.currentTime + 0.01;
    brush(ctx, t, 'bandpass', 3100, 0.7, [[0.03, 0.03], [0.09, 0.008], [0.16, 0.026], [0.24, 0]]);
    brush(ctx, t + 0.22, 'bandpass', 2500, 0.7, [[0.02, 0.034], [0.08, 0.01], [0.13, 0.02], [0.2, 0]]);
  }
  // Something falls through a branch: a rush of leaves, and a few of them still ticking against each other.
  function leaves(ctx) {
    var t = ctx.currentTime + 0.01;
    brush(ctx, t, 'bandpass', 4600, 0.6, [[0.02, 0.034], [0.09, 0.014], [0.17, 0.02], [0.42, 0]]);
    for (var i = 0; i < 7; i++) brush(ctx, t + 0.16 + i * 0.085 + Math.random() * 0.05, 'bandpass', 3600 + Math.random() * 2600, 1.1, [[0.008, 0.012 * Math.pow(0.8, i)], [0.05, 0]]);
  }
  // A letter slides down inside an iron box, and the flap swings shut behind it.
  function drop(ctx) {
    var t = ctx.currentTime + 0.01;
    brush(ctx, t, 'bandpass', 1500, 0.8, [[0.03, 0.03], [0.1, 0]]);
    knock(ctx, t + 0.09, 150, 84, 0.16, 0.2);
    [[412, 0.03], [655, 0.018], [1130, 0.009]].forEach(function (p) { knock(ctx, t + 0.09, p[0], p[0] * 0.985, p[1], 0.26); });
    [[520, 0.016], [1370, 0.006]].forEach(function (p) { knock(ctx, t + 0.25, p[0], p[0] * 0.99, p[1], 0.14); });
  }
  function wings(ctx) {
    for (var i = 0, t = ctx.currentTime + 0.01; i < 16; i++) { brush(ctx, t, 'bandpass', 900, 0.8, [[0.012, 0.05 * Math.pow(0.9, i)], [0.045, 0]]); t += 0.072; }
  }
  // A recording, fetched the first time it is needed. play gets it once it is ready.
  var tapes = {};
  function tape(ctx, name, play) {
    if (!tapes[name]) tapes[name] = fetch('/assets/letter/' + name + '.mp3').then(function (r) { return r.arrayBuffer(); }).then(function (b) { return ctx.decodeAudioData(b); });
    tapes[name].then(play, function () { delete tapes[name]; });
  }
  function squawk(ctx) {
    tape(ctx, 'parrot-call', function (b) {
      var s = ctx.createBufferSource();
      s.buffer = b; s.playbackRate.value = between(0.97, 1.06);
      s.connect(gain(ctx, 0.34)).connect(ctx.destination); s.start();
    });
  }
  function chatter(ctx) {
    tape(ctx, 'parrot-chatter', function (b) {
      var s = ctx.createBufferSource(), g = gain(ctx, 0.24), far = filter(ctx, 'lowpass', 11000), t = ctx.currentTime;
      s.buffer = b;
      g.gain.setValueAtTime(0.24, t + 1.2); g.gain.linearRampToValueAtTime(0.0005, t + 5.6);
      far.frequency.setValueAtTime(11000, t + 1.2); far.frequency.exponentialRampToValueAtTime(1600, t + 5.6);
      s.connect(far).connect(g).connect(ctx.destination); s.start(t); s.stop(t + 5.7);
    });
  }
  // A rubber stamp on paper on a wooden desk.
  function stamp(ctx) {
    var t = ctx.currentTime + 0.005;
    knock(ctx, t, 120, 62, 0.22, 0.13); brush(ctx, t, 'lowpass', 1400, 0.7, [[0.004, 0.09], [0.05, 0]]);
  }

  function street(ctx, night) {
    // out: the window itself. Shut is silent; as it opens the sound gets louder and a little clearer, never sharp.
    var out = gain(ctx, 0), air = filter(ctx, 'lowpass', 300), limit = ctx.createDynamicsCompressor();
    limit.threshold.value = -24; limit.ratio.value = 8;
    out.connect(air).connect(filter(ctx, 'highpass', 75)).connect(limit).connect(ctx.destination);
    // far: a soft echo, so single sounds seem to come from down the road.
    var far = ctx.createConvolver(), wet = gain(ctx, 0.5);
    far.buffer = buffer(ctx, 1.6, 2, function (d) { for (var i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3.2); });
    far.connect(wet).connect(out);

    var rumble = buffer(ctx, 6, 2, function (d, rate) {
      for (var i = 0, b = 0; i < d.length; i++) { b = (b + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = b * 3.2; }
      // Blend the end into the start so the loop has no seam.
      for (var n = rate * 0.4, k = 0; k < n; k++) d[k] = d[k] * k / n + d[d.length - Math.round(n) + k] * (1 - k / n);
    });
    var hiss = buffer(ctx, 3, 1, function (d) { for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; });
    // An auto's two-stroke engine: a small, dry thump about twenty times a second.
    var putt = buffer(ctx, 4, 1, function (d, rate) {
      for (var t = 0; t < 3.95; t += 0.048 * between(0.95, 1.07)) {
        for (var i = 0, s = Math.floor(t * rate), a = between(0.7, 1); i < rate * 0.04 && s + i < d.length; i++) {
          var w = i / rate * 6.2832, fade = Math.exp(-i / (rate * 0.009));
          d[s + i] += a * fade * (Math.sin(w * 105) + 0.5 * Math.sin(w * 236) + 0.3 * fade * (Math.random() * 2 - 1));
        }
      }
    });
    // A bus's diesel: a lower, slower knock with a rattle on top.
    var diesel = buffer(ctx, 5, 1, function (d, rate) {
      for (var t = 0, n = 0; t < 4.94; t += 0.0416, n++) {
        for (var i = 0, s = Math.floor(t * rate), a = n % 4 ? 0.7 : 1; i < rate * 0.055 && s + i < d.length; i++) {
          var w = i / rate * 6.2832, fade = Math.exp(-i / (rate * 0.014));
          d[s + i] += a * fade * (Math.sin(w * 58) + 0.55 * Math.sin(w * 121) + 0.22 * Math.sin(w * 310) * fade);
        }
      }
    });
    function loop(buf, end) { var s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; if (end) s.loopEnd = end; return s; }
    function sway(param, depth, speed) { var o = ctx.createOscillator(), g = gain(ctx, depth); o.frequency.value = speed; o.connect(g).connect(param); o.start(); }

    // Until the recording has arrived, or if it never does, a low and even hum stands in for the city.
    var road = loop(rumble, 5.6), roadGain = gain(ctx, 0.045);
    road.connect(filter(ctx, 'lowpass', 170)).connect(roadGain).connect(out); road.start();
    // The city: a real street heard from high up, turned well down. CITY is how loud it is.
    // The sound at 1 and at 91 seconds is the same, so it loops between them without a seam.
    var CITY = 0.12, city = gain(ctx, 0), playing = false;
    function dim() { if (playing) city.gain.setTargetAtTime(night ? CITY * 0.7 : CITY, ctx.currentTime, 0.7); }
    var arrived = fetch('/assets/window/city.mp3').then(function (r) { return r.ok ? r.arrayBuffer() : Promise.reject(); })
      .then(function (data) { return new Promise(function (done, fail) { ctx.decodeAudioData(data, done, fail); }); })
      .then(function (b) {
        var s = loop(b, 91);
        s.loopStart = 1; s.connect(city).connect(out); s.start(0, 1);
        playing = true; dim(); roadGain.gain.setTargetAtTime(0, ctx.currentTime, 0.7);
      }).catch(function () {});

    function place(volume, pan) {
      var g = gain(ctx, volume), p = ctx.createStereoPanner();
      p.pan.value = pan; g.connect(p); p.connect(out); p.connect(far);
      return { gain: g, pan: p };
    }
    // One note that swells and fades, so nothing starts with a snap.
    function note(type, t, length, freqs, volume, to) {
      var o = ctx.createOscillator(), g = gain(ctx, 0);
      o.type = type; o.frequency.setValueAtTime(freqs[0], t);
      freqs.slice(1).forEach(function (f, i, all) { o.frequency.linearRampToValueAtTime(f, t + length * (i + 1) / all.length); });
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(volume, t + length * 0.3); g.gain.linearRampToValueAtTime(0, t + length);
      o.connect(g).connect(to); o.start(t); o.stop(t + length + 0.02);
    }

    var play = {
      auto: function (t) {
        var s = loop(putt), length = between(6, 8.5), side = Math.random() < 0.5 ? -1 : 1, p = place(0, 0), speed = between(0.95, 1.25);
        s.playbackRate.setValueAtTime(speed * 1.05, t); s.playbackRate.linearRampToValueAtTime(speed * 0.94, t + length);
        p.gain.gain.setValueAtTime(0, t); p.gain.gain.linearRampToValueAtTime(0.04, t + length / 2); p.gain.gain.linearRampToValueAtTime(0, t + length);
        p.pan.pan.setValueAtTime(-0.7 * side, t); p.pan.pan.linearRampToValueAtTime(0.7 * side, t + length);
        s.connect(filter(ctx, 'lowpass', 760)).connect(p.gain); s.start(t); s.stop(t + length);
      },
      // It comes in, slows to a stop with a small breath of air from the brakes, ticks over, then pulls away.
      bus: function (t) {
        var s = loop(diesel), side = Math.random() < 0.5 ? -1 : 1, p = place(0, 0), g = p.gain.gain, rate = s.playbackRate, end = t + 13;
        rate.setValueAtTime(1.3, t); rate.linearRampToValueAtTime(0.74, t + 4.2); rate.setValueAtTime(0.74, t + 7);
        rate.linearRampToValueAtTime(1.36, t + 9.6); rate.linearRampToValueAtTime(1.05, t + 10); rate.linearRampToValueAtTime(1.4, end);
        g.setValueAtTime(0, t); g.linearRampToValueAtTime(0.042, t + 3.6); g.linearRampToValueAtTime(0.025, t + 4.6); g.setValueAtTime(0.025, t + 7); g.linearRampToValueAtTime(0.046, t + 8.6); g.linearRampToValueAtTime(0, end);
        p.pan.pan.setValueAtTime(-0.7 * side, t); p.pan.pan.linearRampToValueAtTime(0.1 * side, t + 4.2); p.pan.pan.setValueAtTime(0.1 * side, t + 7); p.pan.pan.linearRampToValueAtTime(0.7 * side, end);
        s.connect(filter(ctx, 'lowpass', 520)).connect(p.gain); s.start(t); s.stop(end);
        var air = loop(hiss), puff = gain(ctx, 0);
        puff.gain.setValueAtTime(0, t + 4.4); puff.gain.linearRampToValueAtTime(0.006, t + 4.44); puff.gain.exponentialRampToValueAtTime(0.0002, t + 4.85);
        air.connect(filter(ctx, 'bandpass', 2300, 0.9)).connect(puff).connect(place(1, 0.1 * side).gain); air.start(t + 4.4); air.stop(t + 4.9);
      },
      // One or two small, rounded pips. Sometimes another answers from further away.
      horn: function (t) {
        function pips(at, volume, pan) {
          var soft = filter(ctx, 'lowpass', 1000), f = between(360, 470), n = Math.random() < 0.6 ? 2 : 1;
          soft.connect(place(volume, pan).gain);
          for (var i = 0; i < n; i++) { note('triangle', at + i * 0.21, 0.14, [f, f * 0.99], 1, soft); note('triangle', at + i * 0.21, 0.14, [f * 1.25, f * 1.24], 0.5, soft); }
        }
        var pan = between(-0.7, 0.7);
        pips(t, 0.022, pan);
        if (Math.random() < 0.35) pips(t + between(0.8, 1.6), 0.012, -pan);
      },
      koel: function (t) {
        var to = place(0.02, 0.45).gain;
        for (var i = 0, n = 3 + Math.floor(Math.random() * 3); i < n; i++) { var f = 740 + i * 45, s = t + i * 0.95; note('sine', s, 0.22, [f, f * 1.04], 0.4, to); note('sine', s + 0.2, 0.42, [f * 1.1, f * 1.55, f * 1.45], 0.9, to); }
      },
      sparrow: function (t) {
        var to = place(0.007, between(-0.8, 0.8)).gain;
        for (var i = 0, n = 2 + Math.floor(Math.random() * 4); i < n; i++) { var f = between(2500, 3200); note('sine', t + i * between(0.13, 0.2), 0.09, [f, f * 1.18, f * 0.94], 1, to); }
      },
      cricket: function (t) {
        var to = place(0.004, -0.4).gain;
        for (var i = 0; i < 4; i++) for (var j = 0; j < 3; j++) note('sine', t + i * 0.7 + j * 0.05, 0.045, [3500, 3540], 1, to);
      }
    };
    // Seconds between one and the next.
    var gaps = { auto: [8, 14], bus: [24, 38], horn: [12, 24], koel: [22, 38], sparrow: [6, 12], cricket: [3, 4.6] }, next = { auto: 1, bus: 6, horn: 5, koel: 11, sparrow: 2.5, cricket: 0.8 };
    Object.keys(next).forEach(function (k) { next[k] += ctx.currentTime; });

    // People on the pavement, too far away to make out a word. Four of them, made of nothing but pitch and mouth shapes.
    // It is worked out in the background, once, and then loops.
    var crowd = gain(ctx, night ? 0.5 : 1), talking = voices().then(function (b) {
      var s = loop(b), p = place(0.07, -0.25);
      s.connect(p.gain); p.pan.disconnect(out); p.pan.connect(crowd); crowd.connect(out); s.start();
    }).catch(function () {});
    function voices() {
      var LONG = 26, off = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, LONG * ctx.sampleRate, ctx.sampleRate);
      var MOUTH = [[730, 1090, 2440], [530, 1840, 2480], [300, 2240, 2950], [570, 860, 2410], [420, 1500, 2450], [640, 1190, 2390]];
      var all = filter(off, 'lowpass', 1900);
      all.connect(filter(off, 'highpass', 170)).connect(off.destination);
      // pitch, size of the mouth, loudness, seconds before the first word
      [[118, 1, 1, 0.3], [205, 1.16, 0.85, 2.4], [136, 1.03, 0.7, 5.5], [232, 1.2, 0.6, 9]].forEach(function (who) {
        var cords = off.createOscillator(), breath = gain(off, 0), t = who[3];
        cords.type = 'sawtooth'; cords.frequency.value = who[0]; cords.connect(breath);
        var shape = MOUTH[0].map(function (f, i) { var b = filter(off, 'bandpass', f * who[1], [6, 9, 10][i]); breath.connect(b).connect(gain(off, [1, 0.55, 0.18][i] * who[2])).connect(all); return b; });
        cords.start(0);
        while (t < LONG - 1.3) {
          // A phrase: a few quick syllables, falling a little, and sometimes rising into a question.
          var n = Math.round(between(4, 10)), lift = Math.random() < 0.35 ? 1.22 : 0.86, tune = between(1, 1.12);
          for (var i = 0; i < n && t < LONG - 0.7; i++) {
            var len = between(0.11, 0.21) * (i === n - 1 ? 1.5 : 1), m = MOUTH[Math.floor(Math.random() * MOUTH.length)], pitch = who[0] * tune * (1 - 0.13 * i / n) * between(0.94, 1.09);
            cords.frequency.linearRampToValueAtTime(pitch, t + len * 0.3); cords.frequency.linearRampToValueAtTime(i === n - 1 ? pitch * lift : pitch * 0.97, t + len);
            shape.forEach(function (b, k) { b.frequency.linearRampToValueAtTime(m[k] * who[1], t + len * 0.45); });
            breath.gain.setValueAtTime(0.02, t); breath.gain.linearRampToValueAtTime(between(0.6, 1), t + len * 0.35); breath.gain.linearRampToValueAtTime(0.02, t + len);
            t += len + (Math.random() < 0.18 ? 0.09 : 0.012);
          }
          breath.gain.linearRampToValueAtTime(0, t + 0.05);
          t += between(1.1, 4.4);
        }
      });
      return new Promise(function (done, fail) { off.oncomplete = function (e) { done(e.renderedBuffer); }; var p = off.startRendering(); if (p && p.catch) p.catch(fail); });
    }

    return {
      ready: Promise.all([talking, arrived]),
      set night(v) { night = v; dim(); crowd.gain.setTargetAtTime(v ? 0.5 : 1, ctx.currentTime, 0.6); },
      // open: 0 shut to 1 open, reached over so many seconds
      level: function (open, seconds) {
        var t = ctx.currentTime;
        [[out.gain, open * 1.05], [air.frequency, 300 + 3700 * open * open]].forEach(function (p) {
          p[0].cancelScheduledValues(t); p[0].setValueAtTime(p[0].value, t); p[0].linearRampToValueAtTime(p[1], t + seconds);
        });
      },
      // Book the sounds for the next few seconds. Call it often.
      fill: function (ahead) {
        var now = ctx.currentTime, end = now + (ahead || 8);
        Object.keys(next).forEach(function (k) {
          if (next[k] < now) next[k] = now + between(0.2, 2);
          while (next[k] < end) {
            if (k === 'cricket' ? night : !(night && (k === 'koel' || k === 'sparrow'))) play[k](next[k]);
            next[k] += between(gaps[k][0], gaps[k][1]);
          }
        });
      },
      // A vehicle that was tapped: two pips, lower for a bus.
      honk: function (pan, big) {
        var t = ctx.currentTime + 0.01, soft = filter(ctx, 'lowpass', 1100), f = big ? 290 : between(400, 460);
        soft.connect(place(0.05, pan).gain);
        for (var i = 0; i < 2; i++) { note('triangle', t + i * 0.2, 0.13, [f, f * 0.99], 1, soft); note('triangle', t + i * 0.2, 0.13, [f * 1.25, f * 1.24], 0.5, soft); }
      },
      squawk: function (wait) { var to = place(0.012, 0.3).gain, t = ctx.currentTime + wait; for (var i = 0; i < 2; i++) note('triangle', t + i * 0.19, 0.13, [1900, 2500, 2100], 1, to); },
      // The parakeet in a hurry: quick calls that come faster and faster, over a flutter of wings, all fading as it goes.
      flee: function () {
        var t = ctx.currentTime + 0.03, call = place(0.036, 0.3), wings = place(1, 0.3), at = t, i;
        [call, wings].forEach(function (p) { p.pan.pan.setValueAtTime(0.3, t); p.pan.pan.linearRampToValueAtTime(-0.25, t + 1.05); });
        for (i = 0; i < 9; i++) { var f = 2050 + i * 45; note('triangle', at, 0.075, [f, f * 1.32, f * 1.08], Math.pow(0.8, i), call.gain); at += 0.135 * Math.pow(0.93, i); }
        var s = loop(hiss), beat = gain(ctx, 0);
        beat.gain.setValueAtTime(0, t);
        for (i = 0, at = t + 0.12; at < t + 1; i++) {
          beat.gain.linearRampToValueAtTime(0.1 * Math.pow(0.83, i), at + 0.012); beat.gain.linearRampToValueAtTime(0, at + 0.044);
          at += 0.062 - i * 0.0008;
        }
        s.connect(filter(ctx, 'bandpass', 950, 0.8)).connect(beat).connect(wings.gain); s.start(t); s.stop(t + 1.1);
      },
      metro: function (wait) {
        var t = ctx.currentTime + wait, s = loop(hiss), f = filter(ctx, 'bandpass', 320, 0.8), p = place(0, 0.3);
        f.frequency.setValueAtTime(260, t); f.frequency.linearRampToValueAtTime(560, t + 4); f.frequency.linearRampToValueAtTime(240, t + 9);
        p.gain.gain.setValueAtTime(0, t); p.gain.gain.linearRampToValueAtTime(0.009, t + 4); p.gain.gain.linearRampToValueAtTime(0, t + 9);
        s.connect(f).connect(p.gain); s.start(t); s.stop(t + 9);
      }
    };
  }
  return { street: street, click: click, paper: paper, leaves: leaves, drop: drop, wings: wings, stamp: stamp, squawk: squawk, chatter: chatter };
})();
