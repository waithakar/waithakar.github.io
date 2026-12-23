/*
  The labs: small working models inside the project sections.
  A station gets one by setting lab: "name" in content.js.
  Names: hoist, mission, hook, gears, inspection, sound, flume
*/
(function () {
  'use strict';
  var INK = '#c9d2d8', DIM = '#8e9aa4', GRID = 'rgba(201,210,216,0.10)', YEL = '#f2c230', BLUE = '#6db7ff', RED = '#ff7a6b';
  var env = { motion: function () { return true; } }, all = [];

  function h(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function shell(el, title, note) {
    el.classList.add('lab');
    el.appendChild(h('div', 'lab-head', '<h3>' + title + '</h3>'));
    var stage = h('div', 'lab-stage'), ctl = h('div', 'lab-ctl'), out = h('dl', 'lab-out');
    el.appendChild(stage); el.appendChild(ctl); el.appendChild(out);
    if (note) el.appendChild(h('p', 'lab-note', note));
    return { stage: stage, ctl: ctl, out: out };
  }
  var uid = 0;
  function slider(parent, label, min, max, step, val, fmt, on) {
    var id = 'lab' + (++uid), w = h('div', 'lab-slide', '<label for="' + id + '">' + label + '</label><output for="' + id + '"></output><input type="range" id="' + id + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + val + '">');
    var i = w.querySelector('input'), o = w.querySelector('output');
    function show() { o.textContent = fmt(+i.value); i.style.setProperty('--p', ((i.value - min) / (max - min) * 100) + '%'); i.setAttribute('aria-valuetext', o.textContent); }
    i.addEventListener('input', function () { show(); on(+i.value); }); show(); parent.appendChild(w);
    return { get v() { return +i.value; }, set: function (v) { i.value = v; show(); on(+i.value); } };
  }
  function choose(parent, label, items, cur, on) {
    var g = h('div', 'seg'); g.setAttribute('role', 'group'); g.setAttribute('aria-label', label);
    items.forEach(function (it) {
      var b = h('button', '', it[1]); b.type = 'button'; b.setAttribute('aria-pressed', String(it[0] === cur));
      b.addEventListener('click', function () { [].forEach.call(g.children, function (c) { c.setAttribute('aria-pressed', String(c === b)); }); on(it[0]); }); g.appendChild(b);
    });
    parent.appendChild(g); return g;
  }
  function button(parent, text, on) { var b = h('button', 'lab-btn', text); b.type = 'button'; b.addEventListener('click', on); parent.appendChild(b); return b; }
  function readouts(dl, rows) {
    var m = {}; rows.forEach(function (r) { var d = h('div', '', '<dt>' + r[1] + '</dt><dd></dd>'); dl.appendChild(d); m[r[0]] = d.lastChild; });
    return function (k, v, cls) { if (m[k].textContent !== v) m[k].textContent = v; m[k].className = cls || ''; };
  }
  /* canvas that only runs while it is on screen and animation is on */
  function screen(parent, cls, label, draw) {
    var cv = h('canvas', cls); cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', label); parent.appendChild(cv);
    var c = cv.getContext('2d'), o = { cv: cv, c: c, w: 0, h: 0, vis: false, run: false, dirty: true }, last = 0;
    function size() { var d = Math.min(2, window.devicePixelRatio || 1); o.w = cv.clientWidth; o.h = cv.clientHeight; cv.width = Math.round(o.w * d); cv.height = Math.round(o.h * d); c.setTransform(d, 0, 0, d, 0, 0); o.dirty = true; }
    function tick(t) {
      if (!o.vis) { o.run = false; return; }
      var dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t;
      if (!o.w) size();
      if (env.motion() || o.dirty) { o.dirty = false; c.clearRect(0, 0, o.w, o.h); draw(c, o.w, o.h, env.motion() ? dt : 0, t / 1000); }
      requestAnimationFrame(tick);
    }
    o.kick = function () { o.dirty = true; if (o.vis && !o.run) { o.run = true; last = 0; requestAnimationFrame(tick); } };
    window.addEventListener('resize', function () { size(); o.kick(); });
    new IntersectionObserver(function (e) { o.vis = e[e.length - 1].isIntersecting; if (o.vis) o.kick(); }, { rootMargin: '80px' }).observe(cv);
    all.push(o); return o;
  }
  function font(c, px, bold) { c.font = (bold ? '700 ' : '') + px + 'px "B612 Mono", monospace'; }
  function n(v, d) { return v.toLocaleString('en-US', { maximumFractionDigits: d || 0, minimumFractionDigits: d || 0 }); }

  /* ------------------------------------------------ hoist sizing */
  function hoist(el) {
    var ui = shell(el, 'Size a hoist', 'A generic teaching example with round numbers: 1,750 rpm motor, 85% overall efficiency, single reeved drum, 5 to 1 rope design factor, sheave friction left out. These are not Alder Dam values.');
    var s = { W: 20, v: 10, parts: 4, D: 24 }, ang = 0, y = 0, dir = 1, r = {};
    var set = readouts(ui.out, [['hp', 'Motor power'], ['pull', 'Rope pull'], ['brk', 'Rope strength needed'], ['rpm', 'Drum speed'], ['ratio', 'Gear reduction'], ['tq', 'Drum torque']]);
    function calc() {
      var W = s.W * 2000; r.pull = W / s.parts; r.rope = s.v * s.parts; r.rpm = r.rope / (Math.PI * s.D / 12); r.hp = W * s.v / 33000 / 0.85;
      set('hp', n(r.hp, 1) + ' hp'); set('pull', n(r.pull) + ' lbf'); set('brk', n(r.pull * 5 / 2000, 1) + ' tons'); set('rpm', n(r.rpm, 2) + ' rpm'); set('ratio', n(1750 / r.rpm) + ' : 1'); set('tq', n(r.pull * s.D / 24) + ' lbf ft'); sc && sc.kick();
    }
    var sc = screen(ui.stage, 'cv-m', 'Hoist drawing: a drum winds rope through sheaves to lift a load', function (c, w, H, dt) {
      var cx = w / 2, R = 20 + s.D * 0.55, top = 26 + R, travel = Math.max(40, H - top - R - 150);
      y += dir * s.v * 0.0045 * dt * 3; if (y > 1) { y = 1; dir = -1; } if (y < 0) { y = 0; dir = 1; }
      ang += dir * dt * r.rpm * 0.35;
      var by = top + R + 60 + (1 - y) * travel, half = 12 + s.parts * 5, lh = 34 + s.W * 0.7, lw = 70 + s.W * 1.5;
      c.lineWidth = 1; c.strokeStyle = GRID; for (var g = 0; g < w; g += 28) { c.beginPath(); c.moveTo(g + 0.5, 0); c.lineTo(g + 0.5, H); c.stroke(); }
      c.fillStyle = '#26313a'; c.fillRect(cx - 150, 8, 300, 12); c.strokeStyle = INK; c.strokeRect(cx - 150, 8, 300, 12);
      c.lineWidth = 1.6; c.strokeStyle = INK;
      for (var i = 0; i < s.parts; i++) { var x = cx - half + (i + 0.5) * 2 * half / s.parts; c.beginPath(); c.moveTo(x, i === 0 ? top : 20); c.lineTo(x, by); c.stroke(); }
      c.fillStyle = '#1c252d'; c.beginPath(); c.arc(cx, top, R, 0, 7); c.fill(); c.lineWidth = 2; c.stroke();
      c.strokeStyle = YEL; for (i = 0; i < 4; i++) { c.beginPath(); c.moveTo(cx, top); c.lineTo(cx + R * 0.9 * Math.cos(ang + i * 1.571), top + R * 0.9 * Math.sin(ang + i * 1.571)); c.stroke(); }
      c.fillStyle = YEL; c.fillRect(cx - half - 6, by, half * 2 + 12, 20); c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(cx, by + 20); c.lineTo(cx, by + 34); c.stroke();
      c.fillStyle = '#33414d'; c.fillRect(cx - lw / 2, by + 34, lw, lh); c.strokeRect(cx - lw / 2, by + 34, lw, lh);
      c.fillStyle = '#fff'; c.textAlign = 'center'; font(c, 13, 1); c.fillText(s.W + ' tons', cx, by + 34 + lh / 2 + 5);
      c.fillStyle = DIM; font(c, 11); c.textAlign = 'left'; c.fillText('drum ' + s.D + ' in', cx + R + 12, top + 4); c.fillText(s.parts + ' parts of line', cx + half + 14, by - 14);
    });
    slider(ui.ctl, 'Load', 1, 50, 1, s.W, function (v) { return v + ' tons'; }, function (v) { s.W = v; calc(); });
    slider(ui.ctl, 'Lift speed', 1, 30, 1, s.v, function (v) { return v + ' ft/min'; }, function (v) { s.v = v; calc(); });
    slider(ui.ctl, 'Drum diameter', 12, 48, 1, s.D, function (v) { return v + ' in'; }, function (v) { s.D = v; calc(); });
    var box = h('div', 'lab-row', '<span>Parts of line</span>'); ui.ctl.appendChild(box);
    choose(box, 'Parts of line', [[2, '2'], [4, '4'], [6, '6'], [8, '8']], 4, function (v) { s.parts = v; calc(); });
    calc();
  }

  /* ------------------------------------------------ robot mission */
  function mission(el) {
    var ui = shell(el, 'Run the cube mission', 'A simplified simulation built from the constants in our README: the lookout points, 60 cm camera range, turn and carry speeds, and the carry distance formula. Drag a cube to move it. Encoder error is a knob here; on the real floor the robot came home about 10 cm off in its first three cube run.');
    var PEN = 150, LOOK = [[37.5, 37.5], [112.5, 37.5], [112.5, 112.5], [37.5, 112.5]], FOV = Math.atan(156 / 314.2), D2 = Math.PI / 180;
    var est, tru, cubes, job, trail, err = 0, speed = 4, state = '', held = null, running = true, tipA = 0, scan = false, homeErr = null, grab = null;
    var set = readouts(ui.out, [['st', 'Doing now'], ['n', 'Cubes cleared'], ['p', 'Position it believes'], ['e', 'Position error']]);
    function rnd(a, b) { return a + Math.random() * (b - a); }
    function layout() {
      cubes = []; var tries = 0;
      while (cubes.length < 3 && tries++ < 500) { var q = { x: rnd(28, 122), y: rnd(28, 122), a: rnd(-14, 14) * D2, id: cubes.length + 1, done: false, tag: 0, tries: 0 }; if (cubes.every(function (k) { return Math.hypot(k.x - q.x, k.y - q.y) > 34; }) && LOOK.every(function (l) { return Math.hypot(l[0] - q.x, l[1] - q.y) > 21; })) cubes.push(q); }
    }
    function reset(newLayout) { if (newLayout || !cubes) layout(); else cubes.forEach(function (k) { if (k.home) { k.x = k.home[0]; k.y = k.home[1]; } k.done = false; k.tries = 0; k.tag = 0; }); cubes.forEach(function (k) { k.home = [k.x, k.y]; }); est = { x: 0, y: 0, t: 0 }; tru = { x: 0, y: 0, t: 0 }; trail = [[0, 0]]; held = null; homeErr = null; job = run(); state = 'Starting'; running = true; go.textContent = 'Pause'; sc && sc.kick(); }
    function wrap(a) { return Math.atan2(Math.sin(a), Math.cos(a)); }
    function rot(d) { est.t += d; tru.t += d * (1 + err * 0.6); }
    function fwd(d) { est.x += d * Math.cos(est.t); est.y += d * Math.sin(est.t); var q = d * (1 - err * 0.5); tru.x += q * Math.cos(tru.t); tru.y += q * Math.sin(tru.t); if (held) carry(); }
    function carry() { held.x = tru.x + 20.95 * Math.cos(tru.t); held.y = tru.y + 20.95 * Math.sin(tru.t); held.a = tru.t; }
    function sees() {
      var best = null, bd = 60;
      cubes.forEach(function (k) { if (k.done || k === held || k.tries > 1) return; var dx = k.x - tru.x, dy = k.y - tru.y, d = Math.hypot(dx, dy); if (d < bd && d > 14 && Math.abs(wrap(Math.atan2(dy, dx) - tru.t)) < FOV * 0.8 && k.x > -3 && k.x < 153 && k.y > -3 && k.y < 153) { best = k; bd = d; } });
      return best;
    }
    function* turn(a, w) { a = wrap(a); var s = Math.sign(a), left = Math.abs(a); while (left > 1e-3) { var dt = yield, r = Math.min(left, (w || (left < 15 * D2 ? 31 : 102)) * D2 * dt); rot(s * r); left -= r; if (held) carry(); } }
    function* drive(d, v) { var s = Math.sign(d), left = Math.abs(d); while (left > 1e-3) { var dt = yield, r = Math.min(left, (v || 15.4) * dt); fwd(s * r); left -= r; } }
    function* wait(t) { while (t > 0) t -= yield; }
    function* goTo(x, y) { var d = Math.hypot(x - est.x, y - est.y); if (d < 1) return; yield* turn(Math.atan2(y - est.y, x - est.x) - est.t); yield* drive(d); }
    function* sweep(total) {
      var left = total; scan = true; state = 'Scanning for tags';
      while (left > 0) { var dt = yield, r = Math.min(left, 31 * D2 * dt); rot(r); left -= r; var k = sees(); if (k) { scan = false; return k; } }
      scan = false; return null;
    }
    function* fetch(k) {
      k.tries++;
      state = 'Aiming at tag ' + k.id; yield* turn(Math.atan2(k.y - tru.y, k.x - tru.x) - tru.t); yield* wait(0.3);
      state = 'Sonar approach'; yield* drive(Math.hypot(k.x - tru.x, k.y - tru.y) - 23.45);
      yield* turn(Math.atan2(k.y - tru.y, k.x - tru.x) - tru.t, 31); yield* drive(2.5, 6);
      state = 'Closing jaws, lifting to 120 mm'; yield* wait(1.1); held = k; carry(); yield* wait(0.8);
      var w = [[PEN - est.x, 0], [PEN - est.y, 90], [est.x, 180], [est.y, 270]].sort(function (a, b) { return a[0] - b[0]; })[0];
      state = 'Carrying past the nearest wall'; yield* turn(w[1] * D2 - est.t); yield* drive(w[0] - 14.2);
      held = null;
      for (var i = 1; i <= 2; i++) { state = 'Tipping the cube, ' + i + ' of 2'; k.tag = 0; for (var t = 0; t < 1; t += 0.9 * (yield)) { tipA = Math.sin(Math.min(1, t) * Math.PI); k.tip = Math.min(1, t); } k.x += 7.5 * Math.cos(tru.t); k.y += 7.5 * Math.sin(tru.t); k.tip = 0; yield* wait(0.3); }
      k.done = true; state = 'Backing off'; yield* drive(-12);
    }
    function* run() {
      var done = 0, k = yield* sweep(90 * D2);
      if (k) { yield* fetch(k); done++; }
      for (var i = 0; i < 4 && done < 4; i++) {
        for (;;) {
          state = 'Driving to lookout ' + (i + 1); yield* goTo(LOOK[i][0], LOOK[i][1]);
          k = yield* sweep(2 * Math.PI); if (!k) break; yield* fetch(k); done++;
        }
      }
      state = 'Going home'; yield* goTo(0, 0); yield* turn(-est.t); homeErr = Math.hypot(tru.x, tru.y); state = 'Mission complete';
    }
    function step(dt) { if (!running) return; var sub = Math.max(1, Math.ceil(dt / 0.02)); for (var i = 0; i < sub; i++) { var r = job.next(dt / sub); if (r.done) { running = false; go.textContent = 'Run again'; break; } } var l = trail[trail.length - 1]; if (Math.hypot(tru.x - l[0], tru.y - l[1]) > 1.5) { trail.push([tru.x, tru.y]); if (trail.length > 900) trail.shift(); } }
    var sc = screen(ui.stage, 'cv-sq', 'Top view of the 150 by 150 cm pen. The robot scans, picks up each cube, carries it past the nearest wall, tips it twice, and returns home.', function (c, w, H, dt) {
      if (dt) step(dt * speed);
      var P = 27, k = Math.min(w, H) / (PEN + P * 2), ox = (w - PEN * k) / 2, oy = H - (H - PEN * k) / 2; sc.map = { k: k, ox: ox, oy: oy };
      function X(x) { return ox + x * k; } function Y(y) { return oy - y * k; }
      c.strokeStyle = GRID; c.lineWidth = 1; for (var g = 0; g <= PEN; g += 25) { c.beginPath(); c.moveTo(X(g), Y(0)); c.lineTo(X(g), Y(PEN)); c.moveTo(X(0), Y(g)); c.lineTo(X(PEN), Y(g)); c.stroke(); }
      c.strokeStyle = '#3f8ee0'; c.lineWidth = Math.max(3, 2.4 * k); c.strokeRect(X(0), Y(PEN), PEN * k, PEN * k);
      c.fillStyle = DIM; font(c, 11); c.textAlign = 'center'; LOOK.forEach(function (l, i) { c.beginPath(); c.arc(X(l[0]), Y(l[1]), 3, 0, 7); c.fill(); c.fillText('L' + (i + 1), X(l[0]), Y(l[1]) - 8); });
      c.strokeStyle = 'rgba(242,194,48,0.45)'; c.lineWidth = 1.5; c.beginPath(); trail.forEach(function (p, i) { if (i) c.lineTo(X(p[0]), Y(p[1])); else c.moveTo(X(p[0]), Y(p[1])); }); c.stroke();
      if (scan) { c.fillStyle = 'rgba(109,183,255,0.20)'; c.beginPath(); c.moveTo(X(tru.x), Y(tru.y)); c.arc(X(tru.x), Y(tru.y), 60 * k, -tru.t - FOV, -tru.t + FOV); c.fill(); }
      function cube(q) { var s = 7.5 * k; c.save(); c.translate(X(q.x), Y(q.y)); c.rotate(-q.a); var sq = q.tip ? 1 + 0.35 * Math.sin(q.tip * Math.PI) : 1; if (q.tip) c.translate(q.tip * s, 0); c.fillStyle = q.done ? '#7fd08a' : '#f4f4ef'; c.fillRect(-s / 2 * sq, -s / 2, s * sq, s); c.fillStyle = '#14181c'; c.fillRect(-s * 0.36 * sq, -s * 0.36, s * 0.72 * sq, s * 0.72); c.fillStyle = '#f4f4ef'; font(c, Math.max(8, s * 0.55), 1); c.textAlign = 'center'; c.textBaseline = 'middle'; c.rotate(q.a); c.fillText(q.id, 0, 1); c.textBaseline = 'alphabetic'; c.restore(); }
      cubes.forEach(function (q) { if (q !== held) cube(q); });
      function bot(p, ghost) {
        c.save(); c.translate(X(p.x), Y(p.y)); c.rotate(-p.t); c.scale(k, k); c.lineWidth = 1.2 / k;
        if (ghost) { c.setLineDash([2, 1.5]); c.strokeStyle = BLUE; c.strokeRect(-8, -7.5, 24, 15); c.restore(); return; }
        c.fillStyle = '#0c1115'; c.fillRect(-4, -9.6, 8, 2.6); c.fillRect(-4, 7, 8, 2.6); c.fillStyle = YEL; c.fillRect(-8, -7, 21, 14); c.fillStyle = '#2c5f9e'; c.fillRect(-6, -5, 9, 7); c.fillStyle = '#5c4030'; c.fillRect(12, -7.5, 3.4, 15); c.fillStyle = '#b9c7b1'; c.fillRect(15.4, held ? -5.6 : -7.4, 8, 1.5); c.fillRect(15.4, held ? 4.1 : 5.9, 8, 1.5); c.restore();
      }
      if (err) bot(est, true); bot(tru); if (held) cube(held);
      set('st', state); set('n', cubes.filter(function (q) { return q.done; }).length + ' of ' + cubes.length); set('p', 'x ' + n(est.x) + ', y ' + n(est.y) + ', ' + n(((est.t / D2) % 360 + 360) % 360) + '°');
      set('e', n(Math.hypot(est.x - tru.x, est.y - tru.y), 1) + ' cm' + (homeErr != null ? ' at home' : ''));
    });
    function at(e) { var r = sc.cv.getBoundingClientRect(), m = sc.map; return [(e.clientX - r.left - m.ox) / m.k, (m.oy - (e.clientY - r.top)) / m.k]; }
    sc.cv.addEventListener('pointerdown', function (e) { if (!sc.map) return; var p = at(e); grab = cubes.filter(function (q) { return q !== held && !q.done && Math.hypot(q.x - p[0], q.y - p[1]) < 11; })[0] || null; if (grab) { sc.cv.setPointerCapture(e.pointerId); e.preventDefault(); } });
    sc.cv.addEventListener('pointermove', function (e) { if (!grab || grab === held) return; var p = at(e); grab.x = Math.max(12, Math.min(138, p[0])); grab.y = Math.max(12, Math.min(138, p[1])); grab.home = [grab.x, grab.y]; sc.kick(); });
    sc.cv.addEventListener('touchstart', function (e) { if (grab) e.preventDefault(); }, { passive: false });
    ['pointerup', 'pointercancel'].forEach(function (t) { sc.cv.addEventListener(t, function () { grab = null; }); });
    var row = h('div', 'lab-row'); ui.ctl.appendChild(row);
    var go = button(row, 'Pause', function () { if (homeErr != null) return reset(false); running = !running; go.textContent = running ? 'Pause' : 'Resume'; });
    button(row, 'New layout', function () { reset(true); });
    slider(ui.ctl, 'Playback speed', 1, 12, 1, speed, function (v) { return v + 'x real time'; }, function (v) { speed = v; });
    slider(ui.ctl, 'Encoder error', 0, 2, 0.1, 0, function (v) { return v + '%'; }, function (v) { err = v / 100; });
    reset(true);
  }

  /* ------------------------------------------------ lift hook */
  function jet(u) { u = Math.max(0, Math.min(1, u)); var st = [[43, 92, 158], [74, 163, 200], [120, 200, 130], [242, 194, 48], [226, 74, 58]], p = u * 4, i = Math.min(3, Math.floor(p)), f = p - i; return 'rgb(' + [0, 1, 2].map(function (q) { return Math.round(st[i][q] + (st[i + 1][q] - st[i][q]) * f); }).join(',') + ')'; }
  function hook(el) {
    var ui = shell(el, 'Load the hook', 'Runs the same hand calculation as the report: a tie in tension plus a beam in bending, 0.5 in thick 6061 T6, 45 ksi yield. It is not FEA. For the final 0.67 in hook at 500 lbf, SolidWorks Simulation gave 22.1 ksi and a 2.03 safety factor, a little worse than this formula.');
    var P = 500, H0 = 0.67, W = 0.5, SY = 45;
    var set = readouts(ui.out, [['s', 'Peak stress'], ['sf', 'Safety factor'], ['v', 'Against the 2.0 requirement'], ['m', 'Bending share of stress']]);
    function sig(p, t) { return p / (W * t) + p * (1 + t / 2) * (t / 2) * 12 / (W * t * t * t); }
    function calc() { var s = sig(P, H0) / 1000, f = SY / s; set('s', n(s, 1) + ' ksi'); set('sf', n(f, 2), f < 1 ? 'bad' : f < 2 ? 'warn' : 'good'); set('v', f < 1 ? 'Yields' : f < 2 ? 'Too low' : 'Passes', f < 1 ? 'bad' : f < 2 ? 'warn' : 'good'); set('m', n(100 * (1 - (P / (W * H0) / 1000) / s)) + '%'); sc && sc.kick(); }
    var sc = screen(ui.stage, 'cv-m', 'Hook colored by hand calculated stress, beside a plot of peak stress against section depth', function (c, w, H) {
      var small = w < 560, hx = small ? w * 0.24 : w * 0.24, k = Math.min((H - 70) / 5.3, w * 0.12), cy = H / 2 - 4;
      var pts = window.Shapes.hookOutline(H0);
      c.save(); c.translate(hx, cy); c.beginPath(); pts.forEach(function (p, i) { if (i) c.lineTo(p[0] * k, -p[1] * k); else c.moveTo(p[0] * k, -p[1] * k); }); c.closePath(); c.save(); c.clip(); c.fillStyle = jet(0.02); c.fillRect(-2 * k, -3 * k, 6 * k, 6 * k);
      var ny = 90; for (var i = 0; i < ny; i++) { var y = 2 - 4 * i / (ny - 1), s = window.Shapes.hookSection(y, H0), t = s.t, I = W * t * t * t / 12, M = P * Math.max(0, s.inner + t / 2), nx = 22; for (var j = 0; j < nx; j++) { var u = (j + 0.5) / nx, st = P / (W * t) + M * (0.5 - u) * t / I; c.fillStyle = jet(Math.abs(st) / 1000 / SY); c.fillRect((s.inner + u * t - t / nx * 0.6) * k, -y * k - 4 * k / ny * 0.7, t / nx * k * 1.3, 4 * k / ny * 1.6); } }
      c.restore(); c.strokeStyle = INK; c.lineWidth = 1.5; c.stroke();
      c.beginPath(); c.arc(0.02 * k, -2.15 * k, 0.5 * k, 0, 7); c.fillStyle = jet(0.06); c.fill(); c.stroke(); c.beginPath(); c.arc(0, -2.15 * k, 0.25 * k, 0, 7); c.fillStyle = '#0f151a'; c.fill(); c.stroke();
      c.setLineDash([5, 4]); c.strokeStyle = DIM; c.lineWidth = 1; c.beginPath(); c.moveTo(0, -2 * k); c.lineTo(0, 2 * k); c.stroke(); c.setLineDash([]);
      var al = 18 + P / 1200 * 34; c.strokeStyle = c.fillStyle = YEL; c.lineWidth = 3; c.beginPath(); c.moveTo(-0.08 * k, 2.0 * k); c.lineTo(-0.08 * k, 2.35 * k + al); c.stroke(); c.beginPath(); c.moveTo(-0.08 * k, 2.45 * k + al + 6); c.lineTo(-0.08 * k - 6, 2.35 * k + al - 2); c.lineTo(-0.08 * k + 6, 2.35 * k + al - 2); c.fill();
      font(c, 12, 1); c.textAlign = 'left'; c.fillText(P + ' lbf', -0.08 * k + 12, 2.35 * k + al); c.restore();
      /* plot */
      var x0 = small ? w * 0.56 : w * 0.5, x1 = w - 16, y0 = H - 46, y1 = 30, lo = 0.35, hi = 1.1, mx = 60;
      function X(v) { return x0 + (v - lo) / (hi - lo) * (x1 - x0); } function Y(v) { return y0 - Math.min(mx, v) / mx * (y0 - y1); }
      c.strokeStyle = GRID; c.lineWidth = 1; font(c, 11); c.fillStyle = DIM; c.textAlign = 'right'; [0, 15, 30, 45, 60].forEach(function (v) { c.beginPath(); c.moveTo(x0, Y(v)); c.lineTo(x1, Y(v)); c.stroke(); c.fillText(v, x0 - 6, Y(v) + 4); });
      c.textAlign = 'center'; [0.4, 0.6, 0.8, 1].forEach(function (v) { c.fillText(v.toFixed(1), X(v), y0 + 16); }); c.fillText(small ? 'depth h, in' : 'section depth h, in', (x0 + x1) / 2, y0 + 34); c.textAlign = 'left'; c.fillText('peak stress, ksi', x0, y1 - 12);
      c.setLineDash([6, 4]); c.strokeStyle = RED; c.beginPath(); c.moveTo(x0, Y(22.5)); c.lineTo(x1, Y(22.5)); c.stroke(); c.setLineDash([]); c.fillStyle = RED; c.textAlign = 'right'; c.fillText(small ? '22.5 limit' : 'limit 22.5 ksi, safety factor 2', x1, Y(22.5) - 6);
      c.strokeStyle = BLUE; c.lineWidth = 2; c.beginPath(); for (i = 0; i <= 80; i++) { var hh = lo + (hi - lo) * i / 80; if (i) c.lineTo(X(hh), Y(sig(P, hh) / 1000)); else c.moveTo(X(hh), Y(sig(P, hh) / 1000)); } c.stroke();
      c.fillStyle = YEL; c.beginPath(); c.arc(X(H0), Y(sig(P, H0) / 1000), 6, 0, 7); c.fill();
    });
    slider(ui.ctl, 'Load', 100, 1200, 10, P, function (v) { return v + ' lbf'; }, function (v) { P = v; calc(); });
    var sh = slider(ui.ctl, 'Section depth h', 0.4, 1.1, 0.001, H0, function (v) { return v.toFixed(3) + ' in'; }, function (v) { H0 = v; calc(); });
    var row = h('div', 'lab-row'); ui.ctl.appendChild(row); button(row, 'MATLAB root, 0.613 in', function () { sh.set(0.613); }); button(row, 'Final design, 0.670 in', function () { sh.set(0.67); });
    calc();
  }

  /* ------------------------------------------------ gear train */
  function gears(el) {
    var ui = shell(el, 'Follow the speed through 80:1', 'Torque is ideal, with no gear losses. The 4, 4, 5 split and tooth counts are an example that multiplies to 80, drawn to show how the stages stack. Animation is slowed 100 times.');
    var ST = [{ r: 4, S: 12, P: 12, R: 36 }, { r: 4, S: 12, P: 12, R: 36 }, { r: 5, S: 12, P: 18, R: 48 }], rpm = 4000, a = [0, 0, 0, 0];
    var set = readouts(ui.out, [['i', 'Motor'], ['1', 'After stage 1'], ['2', 'After stage 2'], ['3', 'Elbow output']]);
    function calc() { var w = rpm, t = 100 / (4000 * Math.PI / 30); set('i', n(rpm) + ' rpm, ' + n(t, 2) + '\u00a0N\u00a0m'); ST.forEach(function (s, i) { w /= s.r; t *= s.r; set(String(i + 1), n(w, i === 2 ? 1 : 0) + ' rpm, ' + n(t, i === 2 ? 1 : 2) + '\u00a0N\u00a0m'); }); sc && sc.kick(); }
    var cache = {}; function path(z, m, inn) { var k = z + '|' + m.toFixed(3) + inn; if (!cache[k]) { var p = new Path2D(); window.Shapes.gear(z, m, inn).forEach(function (q, i) { if (i) p.lineTo(q[0], q[1]); else p.moveTo(q[0], q[1]); }); p.closePath(); cache[k] = p; } return cache[k]; }
    var sc = screen(ui.stage, 'cv-g', 'Three planetary gear stages side by side, each turning slower than the last', function (c, w, H, dt) {
      var vert = w < 560, cw = vert ? w : w / 3, ch = vert ? H / 3 : H, R0 = Math.min(cw * 0.42, ch * 0.42);
      var w0 = rpm * Math.PI / 30 / 100; ST.forEach(function (s, i) { a[i] = (a[i] + w0 * dt) % (Math.PI * 2 * 60); w0 /= s.r; });
      ST.forEach(function (s, i) {
        var cx = vert ? w * 0.36 : cw * (i + 0.5), cy = vert ? ch * (i + 0.5) : H * 0.46, m = R0 / ((s.R + 6) / 2), d = (s.S + s.P) * m / 2, car = a[i] / s.r;
        c.save(); c.translate(cx, cy); c.lineWidth = 1.2; c.strokeStyle = INK;
        c.beginPath(); c.arc(0, 0, R0 * 1.06, 0, 7); c.fillStyle = '#26313a'; c.fill(); c.stroke(); c.fillStyle = '#0f151a'; c.fill(path(s.R, m, true)); c.stroke(path(s.R, m, true));
        for (var q = 0; q < 3; q++) { var dir = car + q * 2 * Math.PI / 3; c.save(); c.translate(Math.cos(dir) * d, Math.sin(dir) * d); c.rotate(window.Shapes.planetAngle(s.S, s.P, a[i], dir)); c.fillStyle = '#5d6b76'; c.fill(path(s.P, m)); c.stroke(path(s.P, m)); c.beginPath(); c.arc(0, 0, m * 2, 0, 7); c.fillStyle = '#0f151a'; c.fill(); c.stroke(); c.beginPath(); c.arc(m * 3.7, 0, m * 0.8, 0, 7); c.fill(); c.restore(); }
        c.save(); c.rotate(a[i]); c.fillStyle = YEL; c.fill(path(s.S, m)); c.stroke(path(s.S, m)); c.restore();
        c.strokeStyle = BLUE; c.lineWidth = 3; c.beginPath(); for (q = 0; q < 3; q++) { dir = car + q * 2 * Math.PI / 3; if (q) c.lineTo(Math.cos(dir) * d, Math.sin(dir) * d); else c.moveTo(Math.cos(dir) * d, Math.sin(dir) * d); } c.closePath(); c.stroke();
        c.restore(); c.fillStyle = INK; font(c, 12, 1); c.textAlign = vert ? 'left' : 'center'; var tx = vert ? cx + R0 * 1.06 + 14 : cx, ty = vert ? cy : cy + R0 * 1.06 + 24; c.fillText('Stage ' + (i + 1), tx, ty); c.fillStyle = DIM; font(c, 11); c.fillText(s.r + ' to 1', tx, ty + 16);
      });
    });
    ui.ctl.appendChild(h('p', 'lab-key', '<span class="k-y"></span>Sun, input <span class="k-g"></span>Planets <span class="k-b"></span>Carrier, output'));
    slider(ui.ctl, 'Motor speed', 0, 4000, 50, rpm, function (v) { return n(v) + ' rpm'; }, function (v) { rpm = v; calc(); });
    calc();
  }

  /* ------------------------------------------------ inspection chart
     half = the most a feature may sit from nominal. For position and symmetry zones it is half the zone width. */
  var FEAT = [
    ['S1', 'Screwdriver arm', 'Total length', '3.00 ±0.010', '3.095', 0.095, 0.010, 0, 'Out by 0.085 in. Needed a facing operation.'],
    ['S2', 'Screwdriver arm', 'Width Y', '0.375 ±0.005', '0.3753', 0.0003, 0.005, 1, 'Within tolerance.'],
    ['S3', 'Screwdriver arm', 'Width Z', '0.375 ±0.005', '0.3752', 0.0002, 0.005, 1, 'Within tolerance.'],
    ['S4', 'Screwdriver arm', 'Hole diameter', '0.166 ±0.005', '0.166', 0, 0.005, 1, 'Gauge pin fits.'],
    ['S5', 'Screwdriver arm', 'Hole Z location', '0.1875 ±0.005', '0.1825', 0.005, 0.005, 1, 'Right at the lower limit.'],
    ['S6', 'Screwdriver arm', 'Datum face flatness', '0.002 max', '0.003', 0.003, 0.002, 0, 'Out by 0.001 in. Tool deflection.'],
    ['S7', 'Screwdriver arm', 'Parallelism', '0.003 max', '0.004', 0.004, 0.003, 0, 'Face not in plane with the hole axis.'],
    ['S8', 'Screwdriver arm', 'Blade width', '0.040 ±0.005', '0.049', 0.009, 0.005, 0, 'Oversize by 0.004 in. Undercut on the CNC mill.'],
    ['C1', 'Bottle opener arm', 'Total length', '3.00 ±0.010', '3.093', 0.093, 0.010, 0, 'Out by 0.083 in. Needed a facing operation.'],
    ['C2', 'Bottle opener arm', 'Width Y', '0.375 ±0.005', '0.3763', 0.0013, 0.005, 1, 'Within tolerance.'],
    ['C3', 'Bottle opener arm', 'Width Z', '0.375 ±0.005', '0.37475', 0.00025, 0.005, 1, 'Within tolerance.'],
    ['C4', 'Bottle opener arm', 'Hole diameter', '0.166 ±0.005', '0.166', 0, 0.005, 1, 'Gauge pin fits.'],
    ['C5', 'Bottle opener arm', 'Hole Z location', '0.1875 ±0.005', '0.191', 0.0035, 0.005, 1, 'Within tolerance.'],
    ['C6', 'Bottle opener arm', 'Datum face flatness', '0.002 max', '0.001', 0.001, 0.002, 1, 'Within tolerance.'],
    ['C7', 'Bottle opener arm', 'Parallelism', '0.003 max', '0.003', 0.003, 0.003, 1, 'Right at the limit.'],
    ['J1', 'Jaw', 'Total length', '3.00 ±0.010', '2.995', 0.005, 0.010, 1, 'Within tolerance.'],
    ['J2', 'Jaw', 'Width Z', '0.375 ±0.005', '0.3770', 0.002, 0.005, 1, 'Within tolerance.'],
    ['J3', 'Jaw', 'Width Y', '0.750 ±0.005', '0.7516', 0.0016, 0.005, 1, 'Within tolerance.'],
    ['J4', 'Jaw', '0.25 hole diameter', '0.250 +0.004 -0', '0.250', 0, 0.004, 1, 'Gauge pin fits.'],
    ['J5', 'Jaw', '0.25 hole Y location', '0.375, position Ø0.010', '0.368', 0.007, 0.005, 0, 'Off center in Y by 0.007 in.'],
    ['J6', 'Jaw', '0.25 hole X location', '1.50, position Ø0.010', '1.499', 0.001, 0.005, 1, 'Within tolerance.'],
    ['J7', 'Jaw', 'Cutaway face symmetry', '0.1875, symmetry 0.010', '0.196', 0.0085, 0.005, 0, 'Out of tolerance, from the mean of several readings.'],
    ['J8', 'Jaw', '0.166 hole diameter', '0.166 ±0.005', '0.166', 0, 0.005, 1, 'Gauge pin fits.'],
    ['J9', 'Jaw', '0.166 hole Z location', '0.1875, position Ø0.010', '0.1675', 0.020, 0.005, 0, 'Hole drilled off center.'],
    ['P1', 'Plumb bob', 'Total length', '4.00 ±0.010', '3.991', 0.009, 0.010, 1, 'Within tolerance.'],
    ['P2', 'Plumb bob', 'Shoulder length', '0.50 ±0.010', '0.495', 0.005, 0.010, 1, 'Within tolerance.'],
    ['P3', 'Plumb bob', 'Shoulder diameter', '0.89 ±0.010', '0.886', 0.004, 0.010, 1, 'Within tolerance.'],
    ['P4', 'Plumb bob', 'Taper runout', '0.005 max', '0.004', 0.004, 0.005, 1, 'Within tolerance.']
  ];
  function inspection(el) {
    var ui = shell(el, 'Read the inspection sheet', 'Every value is from my inspection sheet, in inches. Bar length is the share of the allowed deviation used, so anything past 100% is out of tolerance.');
    ui.stage.classList.add('insp'); var det = h('p', 'insp-det'); det.setAttribute('aria-live', 'polite'); ui.out.remove();
    var list = h('div', 'insp-list'); ui.stage.appendChild(h('div', 'insp-scale', '<span></span><div><i style="left:0">0</i><i style="left:40%">100% of tolerance</i><i style="left:100%">250%</i></div>')); ui.stage.appendChild(list); ui.stage.appendChild(det);
    function pick(f, b) { [].forEach.call(list.children, function (x) { x.setAttribute('aria-pressed', String(x === b)); }); det.innerHTML = '<strong>' + f[0] + ' ' + f[1] + ', ' + f[2].toLowerCase() + '</strong> Callout ' + f[3] + ', measured ' + f[4] + '. ' + f[8]; }
    function fill(which) {
      list.innerHTML = '';
      FEAT.filter(function (f) { return which === 'all' || (which === 'out' ? !f[7] : f[1] === which); }).forEach(function (f, i) {
        var u = f[5] / f[6], b = h('button', 'insp-row' + (f[7] ? '' : ' out'), '<span>' + f[0] + ' <em>' + f[2] + '</em></span><div><b style="width:' + Math.max(0.6, Math.min(100, u * 40)) + '%"></b><u>' + (u > 2.5 ? n(u * 100) + '% ▸' : f[7] ? '' : n(u * 100) + '%') + '</u></div>'); b.type = 'button';
        b.addEventListener('click', function () { pick(f, b); }); b.addEventListener('mouseenter', function () { pick(f, b); }); b.addEventListener('focus', function () { pick(f, b); }); list.appendChild(b); if (!i) pick(f, b);
      });
    }
    choose(ui.ctl, 'Filter features', [['out', 'The 8 out'], ['all', 'All 28'], ['Screwdriver arm', 'Screwdriver arm'], ['Bottle opener arm', 'Opener arm'], ['Jaw', 'Jaw'], ['Plumb bob', 'Plumb bob']], 'out', fill);
    el.insertBefore(ui.ctl, ui.stage); fill('out');
  }

  /* ------------------------------------------------ printer sound */
  function sound(el) {
    var ui = shell(el, 'Hear the difference', 'An illustration drawn and synthesized from the band levels in the report, not the raw recording. Low tones need headphones or real speakers.');
    var F = [100, 125, 315], MIX = { 15: [1, 0.85, 0.22], 80: [0.72, 0.62, 1.15] }, cur = 15, amp = MIX[15].slice(), ac = null, gains = [], master;
    var set = readouts(ui.out, [['b', 'Strongest']]);
    var sc = screen(ui.stage, 'cv-s', 'Waveform and band levels for the selected infill', function (c, w, H, dt, t) {
      var tg = MIX[cur], settled = true; for (var j = 0; j < 3; j++) { var d = tg[j] - amp[j]; amp[j] += dt ? d * Math.min(1, dt * 5) : d; }
      var pw = w * 0.68, mid = H / 2; c.strokeStyle = GRID; c.lineWidth = 1; for (var g = 0; g <= 10; g++) { c.beginPath(); c.moveTo(g * pw / 10, 0); c.lineTo(g * pw / 10, H); c.stroke(); } for (g = 0; g <= 4; g++) { c.beginPath(); c.moveTo(0, g * H / 4); c.lineTo(pw, g * H / 4); c.stroke(); }
      var sh = dt ? t * 0.012 : 0; c.strokeStyle = YEL; c.lineWidth = 1.7; c.beginPath(); for (var x = 0; x <= pw; x++) { var tt = x / pw * 0.04 + sh, v = 0; for (j = 0; j < 3; j++) v += amp[j] * Math.sin(2 * Math.PI * F[j] * tt + j * 1.3); var y = mid - v * H * 0.16; if (x) c.lineTo(x, y); else c.moveTo(x, y); } c.stroke();
      var ar = w - pw - 20, bw = ar / 3 * 0.6, base = H - 24; font(c, 11); c.textAlign = 'center'; for (j = 0; j < 3; j++) { var bx = pw + 20 + ar / 3 * (j + 0.5), bh = amp[j] / 1.25 * (base - 10); c.fillStyle = j === 2 ? YEL : '#5d6b76'; c.fillRect(bx - bw / 2, base - bh, bw, bh); c.fillStyle = DIM; c.fillText(F[j], bx, H - 8); }
    });
    function mix() { set('b', cur === 15 ? '80 to 125 Hz' : '315 Hz'); if (ac) gains.forEach(function (g, i) { g.gain.setTargetAtTime(MIX[cur][i] * 0.22, ac.currentTime, 0.12); }); sc.kick(); }
    choose(ui.ctl, 'Infill setting', [[15, '15% infill'], [80, '80% infill']], 15, function (v) { cur = v; mix(); });
    var on = false, b = button(ui.ctl, 'Play sound', function () {
      if (!ac) { var A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A(); master = ac.createGain(); master.gain.value = 0; master.connect(ac.destination); F.forEach(function (f) { var o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.value = 0; o.connect(g); g.connect(master); o.start(); gains.push(g); }); }
      on = !on; ac.resume(); master.gain.setTargetAtTime(on ? 0.6 : 0, ac.currentTime, 0.05); b.textContent = on ? 'Stop sound' : 'Play sound'; b.setAttribute('aria-pressed', String(on)); mix();
    });
    function hush() { if (on) b.click(); }
    new IntersectionObserver(function (e) { if (!e[e.length - 1].isIntersecting) hush(); }).observe(el); document.addEventListener('visibilitychange', function () { if (document.hidden) hush(); });
    mix();
  }

  /* ------------------------------------------------ flume: D2Q9 lattice Boltzmann, flow runs right to left as in the lab photos */
  function flume(el) {
    var ui = shell(el, 'Run the flume', 'A live 2D flow simulation (lattice Boltzmann, laminar) running in your browser. The outlines are my printed shapes, simplified. It is a companion to the photos below, not lab data. Drag on the water to add your own wall.');
    var INJ = 13, STEPS = 8, cost = 0, NX = 260, NY = 104, N9 = NX * NY, ex = [0, 1, 0, -1, 0, 1, -1, -1, 1], ey = [0, 0, 1, 0, -1, 1, 1, -1, -1], wt = [4 / 9, 1 / 9, 1 / 9, 1 / 9, 1 / 9, 1 / 36, 1 / 36, 1 / 36, 1 / 36], opp = [0, 3, 4, 1, 2, 7, 8, 5, 6];
    var f = new Float32Array(N9 * 9), g = new Float32Array(N9 * 9), ux = new Float32Array(N9), uy = new Float32Array(N9), solid = new Uint8Array(N9), U = 0.09, tau = 0.545, shape = 'semi', view = 'dye', parts = [], acc = 0;
    var img = document.createElement('canvas'); img.width = NX; img.height = NY; var ig = img.getContext('2d'), id = ig.createImageData(NX, NY);
    /* x0..x1 body, face on the right side meets the flow */
    function inside(x, y) {
      var X = x - 108, Y = y - 52, A = 22; if (X < -26 || Math.abs(Y) > A) return false; var s = (Y + A) / (2 * A); /* 0 top, 1 bottom */
      if (shape === 'semi') return X < 20 && !(Math.hypot((X - 20) / 1.0, Y) < 19.5);
      if (shape === 'arc') return X < 2 + 34 * Math.pow(s, 2.1);
      if (shape === 'qtop') return X < -4 + 24 * Math.pow(1 - s, 2.4);
      if (shape === 'qbot') return X < -4 + 24 * Math.pow(s, 2.4);
      var face = -4 + 40 * s; if (shape === 'bumps') return X < face + 2.6 * Math.abs(Math.sin(s * Math.PI * 7)); return X < face - 2.6 * Math.abs(Math.sin(s * Math.PI * 7));
    }
    function build() { for (var y = 0; y < NY; y++) for (var x = 0; x < NX; x++) solid[y * NX + x] = inside(x, y) ? 1 : 0; init(); }
    function feq(i, r, u, v) { var cu = 3 * (ex[i] * u + ey[i] * v); return wt[i] * r * (1 + cu + 0.5 * cu * cu - 1.5 * (u * u + v * v)); }
    function init() { for (var c = 0; c < N9; c++) { var v = solid[c] ? 0 : -U; ux[c] = v; uy[c] = 0; for (var i = 0; i < 9; i++) f[i * N9 + c] = feq(i, 1, v, 0); } parts = []; for (var x = NX - 2; x > 142; x -= 0.72) for (var j = 0; j < INJ; j++) parts.push([x, 8 + j * (NY - 16) / (INJ - 1), j, 0]); }
    function step() {
      var om = 1 / tau, c, i, x, y;
      for (c = 0; c < N9; c++) {
        if (solid[c]) { ux[c] = uy[c] = 0; for (i = 0; i < 9; i++) g[i * N9 + c] = f[opp[i] * N9 + c]; continue; }
        var f0 = f[c], f1 = f[N9 + c], f2 = f[2 * N9 + c], f3 = f[3 * N9 + c], f4 = f[4 * N9 + c], f5 = f[5 * N9 + c], f6 = f[6 * N9 + c], f7 = f[7 * N9 + c], f8 = f[8 * N9 + c];
        var r = f0 + f1 + f2 + f3 + f4 + f5 + f6 + f7 + f8, u = (f1 + f5 + f8 - f3 - f6 - f7) / r, v = (f2 + f5 + f6 - f4 - f7 - f8) / r; ux[c] = u; uy[c] = v;
        var q = 1 - 1.5 * (u * u + v * v), r9 = r / 9, r36 = r / 36, a = 3 * u, b = 3 * v, p1 = a + b, p2 = b - a;
        g[c] = f0 + om * (4 * r9 * q - f0); g[N9 + c] = f1 + om * (r9 * (q + a + 0.5 * a * a) - f1); g[3 * N9 + c] = f3 + om * (r9 * (q - a + 0.5 * a * a) - f3); g[2 * N9 + c] = f2 + om * (r9 * (q + b + 0.5 * b * b) - f2); g[4 * N9 + c] = f4 + om * (r9 * (q - b + 0.5 * b * b) - f4);
        g[5 * N9 + c] = f5 + om * (r36 * (q + p1 + 0.5 * p1 * p1) - f5); g[7 * N9 + c] = f7 + om * (r36 * (q - p1 + 0.5 * p1 * p1) - f7); g[6 * N9 + c] = f6 + om * (r36 * (q + p2 + 0.5 * p2 * p2) - f6); g[8 * N9 + c] = f8 + om * (r36 * (q - p2 + 0.5 * p2 * p2) - f8);
      }
      for (i = 0; i < 9; i++) { var o = i * N9, dx = ex[i], dy = ey[i]; for (y = 0; y < NY; y++) { var ys = (y - dy + NY) % NY; for (x = 0; x < NX; x++) { var xs = x - dx; if (xs < 0) xs = 0; else if (xs >= NX) xs = NX - 1; f[o + y * NX + x] = g[o + ys * NX + xs]; } } }
      for (y = 0; y < NY; y++) for (i = 0; i < 9; i++) f[i * N9 + y * NX + NX - 1] = feq(i, 1, -U, 0);
    }
    function vel(x, y) { var xi = Math.max(0, Math.min(NX - 2, x | 0)), yi = Math.max(0, Math.min(NY - 2, y | 0)), fx = x - xi, fy = y - yi, c = yi * NX + xi; return [(ux[c] * (1 - fx) + ux[c + 1] * fx) * (1 - fy) + (ux[c + NX] * (1 - fx) + ux[c + NX + 1] * fx) * fy, (uy[c] * (1 - fx) + uy[c + 1] * fx) * (1 - fy) + (uy[c + NX] * (1 - fx) + uy[c + NX + 1] * fx) * fy]; }
    var set = readouts(ui.out, [['re', 'Reynolds number'], ['mx', 'Fastest flow'], ['wk', 'Calm water behind the shape']]), tick = 0;
    var sc = screen(ui.stage, 'cv-f', 'Dye lines flowing right to left around the selected breakwater shape', function (c, w, H, dt) {
      if (dt) { var t0 = performance.now(); for (var s = 0; s < STEPS; s++) step(); cost += ((performance.now() - t0) / STEPS - cost) * 0.1; STEPS = Math.max(2, Math.min(8, Math.floor(9 / Math.max(0.1, cost)))); for (var j = 0; j < INJ; j++) parts.push([NX - 2, 8 + j * (NY - 16) / (INJ - 1), j, 0]); parts.forEach(function (p) { for (var q = 0; q < 2; q++) { var v = vel(p[0], p[1]); p[0] += v[0] * STEPS / 2; p[1] += v[1] * STEPS / 2; } p[3]++; }); parts = parts.filter(function (p) { return p[0] > 1 && p[1] > 0 && p[1] < NY && p[3] < 1400 && !solid[(p[1] | 0) * NX + (p[0] | 0)]; }); }
      var k = w / NX, d = id.data, mx = 0, calm = 0;
      for (var i = 0; i < N9; i++) {
        var o = i * 4, sp = Math.sqrt(ux[i] * ux[i] + uy[i] * uy[i]); if (sp > mx) mx = sp;
        if (solid[i]) { d[o] = 232; d[o + 1] = 190; d[o + 2] = 44; d[o + 3] = 255; continue; } if (i % NX < 82 && i % NX > 30 && sp < U * 0.35) calm++;
        if (view === 'spin') { var cu = i > NX && i < N9 - NX ? (uy[i + 1] - uy[i - 1] - ux[i + NX] + ux[i - NX]) * 14 : 0; cu = Math.max(-1, Math.min(1, cu)); d[o] = 18 + (cu > 0 ? cu * 225 : 0); d[o + 1] = 32 + Math.abs(cu) * 90; d[o + 2] = 44 + (cu < 0 ? -cu * 205 : 0); }
        else { var t = Math.min(1, sp / (U * 1.7)); d[o] = 14 + t * 40; d[o + 1] = 26 + t * 88; d[o + 2] = 38 + t * 110; }
        d[o + 3] = 255;
      }
      ig.putImageData(id, 0, 0); c.imageSmoothingEnabled = true; c.drawImage(img, 0, 0, w, H);
      if (view === 'dye') { c.fillStyle = 'rgba(150,212,255,0.9)'; parts.forEach(function (p) { c.fillRect(p[0] * k - 0.9, p[1] * H / NY - 0.9, 1.9, 1.9); }); }
      if (tick++ % 12 === 0) { set('re', n(U * 44 / ((tau - 0.5) / 3))); set('mx', n(mx / U, 1) + ' x inlet speed'); set('wk', n(calm / (51 * NY) * 100) + '% of the wake zone'); }
    });
    function paint(e) { var r = sc.cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * NX, y = (e.clientY - r.top) / r.height * NY; for (var j = -3; j <= 3; j++) for (var i = -3; i <= 3; i++) { var a = Math.round(x + i), b = Math.round(y + j); if (i * i + j * j < 10 && a > 6 && a < NX - 12 && b > 1 && b < NY - 2) solid[b * NX + a] = 1; } sc.kick(); }
    var dr = false; sc.cv.style.cursor = 'crosshair'; sc.cv.addEventListener('pointerdown', function (e) { if (e.pointerType === 'touch' && !e.isPrimary) return; dr = true; paint(e); }); sc.cv.addEventListener('pointermove', function (e) { if (dr) paint(e); }); window.addEventListener('pointerup', function () { dr = false; }); sc.cv.addEventListener('pointercancel', function () { dr = false; });
    choose(ui.ctl, 'Breakwater shape', [['semi', 'Semicircle'], ['arc', 'Arc end'], ['bumps', 'Bumps'], ['cuts', 'Cut faces'], ['qtop', 'Quarter, up'], ['qbot', 'Quarter, down']], shape, function (v) { shape = v; build(); sc.kick(); });
    var row = h('div', 'lab-row'); ui.ctl.appendChild(row); choose(row, 'What to show', [['dye', 'Dye'], ['spin', 'Swirl']], view, function (v) { view = v; sc.kick(); }); button(row, 'Clear walls', function () { build(); sc.kick(); });
    slider(ui.ctl, 'Flow speed', 4, 12, 1, 9, function (v) { return n(v / 9 * 100) + '%'; }, function (v) { U = v / 100; });
    build(); for (var p = 0; p < 10; p++) step();
  }

  var LABS = { hoist: hoist, mission: mission, hook: hook, gears: gears, inspection: inspection, sound: sound, flume: flume };
  window.Labs = {
    names: Object.keys(LABS),
    mount: function (root, motion) {
      env.motion = motion;
      [].forEach.call(root.querySelectorAll('[data-lab]'), function (el) { var k = LABS[el.dataset.lab]; if (k) k(el); });
    },
    refresh: function () { all.forEach(function (o) { o.kick(); }); }
  };
})();
