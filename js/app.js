/*
  Builds the page from content.js and runs the crane.
  Pendant: West and East travel between stations, Lower opens the station under the hook,
  Raise goes back to the crane, Stop turns animation off. Arrow keys left and right also travel.
*/
(function () {
  'use strict';
  var D = window.SITE;
  if (!D || !window.Bay) return;

  var ST = D.stations.map(function (s, i) {
    if (!s.id) s.id = String(s.station || s.title || 'station' + i).toLowerCase().replace(/[^a-z0-9]+/g, '');
    if (!s.station) s.station = s.title;
    return s;
  });
  var N = ST.length;
  var root = document.documentElement;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var attr = function (s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); };
  var clampI = function (i) { return Math.max(0, Math.min(N - 1, i)); };
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };

  /* motion: respects the system setting, and the pendant Stop button */
  var rmq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var motion = !rmq.matches;
  root.dataset.motion = motion ? 'on' : 'off';

  var parts = [], hasGL = root.dataset.gl === 'on', saver = !!(navigator.connection && navigator.connection.saveData);
  var box = $('#viewer'), boxImg = $('#viewer img'), boxDraw = $('#viewer .draw-host'), boxCap = $('#viewer p');

  /* lights */
  var lights = $('#lights');
  function setTheme(t) {
    root.dataset.theme = t;
    lights.setAttribute('aria-pressed', String(t === 'light'));
    if (shop) shop.setTheme(t);
    var m = $('meta[name="theme-color"]');
    if (m) m.setAttribute('content', t === 'light' ? '#e7ebe9' : '#1a2129');
    try { localStorage.setItem('bay-theme', t); } catch (e) {}
  }
  setTheme(root.dataset.theme === 'light' ? 'light' : 'dark');
  lights.addEventListener('click', function () { setTheme(root.dataset.theme === 'light' ? 'dark' : 'light'); });

  /* nameplate band */
  var btns = ['<a class="btn btn-main" href="mailto:' + attr(D.email) + '">Email me</a>'];
  if (D.resume) btns.push('<a class="btn" href="' + attr(D.resume) + '">Resume (PDF)</a>');
  (D.links || []).forEach(function (l) { btns.push('<a class="btn" href="' + attr(l.url) + '" rel="me">' + l.label + '</a>'); });
  
  $('#plate').innerHTML =
    '<div class="wrap">' +
      '<div class="nameplate"><span class="rivet r1"></span><span class="rivet r2"></span><span class="rivet r3"></span><span class="rivet r4"></span>' +
        '<h1>' + D.name + '</h1>' +
        '<p class="role">' + (D.role || '') + '</p>' +
        (D.intro ? '<p class="intro">' + D.intro + '</p>' : '') +
        (D.goal ? '<p class="goal">' + D.goal + '</p>' : '') +
        '<div class="actions">' + btns.join('') + '</div>' +
      '</div>' +
    '</div>';
  $('#facts').innerHTML = D.facts && D.facts.length ? '<div class="wrap"><dl class="titleblock" aria-label="Summary">' + D.facts.map(function (f) { return '<div><dt>' + f[0] + '</dt><dd>' + f[1] + '</dd></div>'; }).join('') + '</dl></div>' : '';

  /* station sheets */
  function list(items) { return items && items.length ? '<ul>' + items.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' : ''; }
  function specTable(rows, label) {
    return rows && rows.length ? '<table class="spec" aria-label="' + attr(label) + '"><tbody>' +
      rows.map(function (r) { return '<tr><th scope="row">' + r[0] + '</th><td>' + r[1] + '</td></tr>'; }).join('') + '</tbody></table>' : '';
  }
  function figure(f) {
    var cap = f.caption ? '<figcaption>' + f.caption + '</figcaption>' : '';
    if (f.images) {
      return '<figure><div class="mat strip' + (f.images.length < 4 ? ' n' + f.images.length : '') + (f.cover ? ' photos' : '') + '">' + f.images.map(function (im) {
        return zoom(im);
      }).join('') + '</div>' + cap + '</figure>';
    }
    if (f.video) return '<figure><video controls muted loop playsinline preload="none" poster="' + attr(f.poster) + '" aria-label="' + attr(f.alt) + '"><source src="' + attr(f.video) + '" type="video/mp4"></video>' + cap + '</figure>';
    return '<figure' + (f.half ? ' class="half' + (f.cover ? ' cover' : '') + '"' : '') + '><div class="mat">' + zoom(f, f.caption) + '</div>' + cap + '</figure>';
  }
  function zoom(im, cap) {
    return '<button type="button" class="zoom" data-src="' + attr(im.src) + '" data-cap="' + attr(String(cap || im.alt).replace(/<[^>]*>/g, '')) + '" aria-label="Enlarge: ' + attr(im.alt) + '"><img src="' + attr(im.src) + '" alt="' + attr(im.alt) + '" loading="lazy"></button>';
  }
  /* numbered steps that tell a design story, each with a figure */
  function story(st) {
    return '<h3 class="block-h">' + st.title + '</h3>' + (st.intro ? '<p class="block-p">' + st.intro + '</p>' : '') + '<ol class="story">' + st.steps.map(function (p) {
      return '<li><div class="mat">' + zoom(p, p.text) + '</div><h4>' + p.title + '</h4><p>' + p.text + '</p></li>';
    }).join('') + '</ol>';
  }
  function drawings(s) {
    var names = s.diagrams.filter(function (k) { return window.Diagrams.names.indexOf(k) >= 0; });
    return '<h3 class="block-h">' + (s.diagramsTitle || 'Drawings') + '</h3>' + (s.diagramsNote ? '<p class="block-p">' + s.diagramsNote + '</p>' : '') + '<div class="sheets">' + names.map(function (k) {
      return '<figure><button type="button" class="zoom draw" data-diagram="' + attr(k) + '" aria-label="Enlarge: ' + attr(window.Diagrams.title(k)) + '">' + window.Diagrams.svg(k) + '</button><figcaption><strong>' + window.Diagrams.title(k) + '</strong> ' + window.Diagrams.caption(k) + '</figcaption></figure>';
    }).join('') + '</div>';
  }
  function partHost(p) {
    return '<div class="part" data-part="' + attr(p.name) + '" data-label="' + attr(p.alt) + '"><div class="part-stage"><img src="' + attr(p.still) + '" alt="' + attr(p.alt) + '" loading="lazy"></div><div class="lab-row part-ctl"></div><p class="part-note">' + p.caption + '</p></div>';
  }
  function mini(name) {
    var m = window.Bay.machine(name);
    return '<svg viewBox="-72 ' + (m.top - 8) + ' 144 ' + (-m.top + 16) + '" aria-hidden="true" focusable="false"><g class="mach">' + m.svg + '</g></svg>';
  }
  function station(s, i) {
    var figs = s.figures && s.figures.length;
    var para = (s.text || []).map(function (p) { return '<p>' + p + '</p>'; }).join('');
    var lead = s.lab ? '<div class="lead">' + para + '</div>' + (s.story ? story(s.story) : '') + '<div class="lab-host" data-lab="' + attr(s.lab) + '"></div>' : '';
    if (s.contact && D.photo) para = '<img class="me" src="' + attr(D.photo) + '" alt="' + attr(D.name) + '" loading="lazy">' + para;
    var copy = (s.lab ? '' : para) +
      (s.listTitle ? '<h3>' + s.listTitle + '</h3>' : '') + list(s.list) +
      (s.note ? '<p class="note">' + s.note + '</p>' : '') +
      (figs ? specTable(s.specs, s.title + ', key numbers') : '');
    var side = (s.part ? partHost(s.part) : '') + (figs ? '<div class="figs">' + s.figures.map(figure).join('') + '</div>' : specTable(s.specs, s.title + ', key numbers')) +
      (s.placeholder ? '<p class="slot">' + s.placeholder + '</p>' : '');
    var body = (copy || side)
      ? '<div class="st-body' + (copy && side ? '' : ' solo') + '">' + (copy ? '<div class="copy">' + copy + '</div>' : '') + (side ? '<div class="side">' + side + '</div>' : '') + '</div>'
      : '';
    var extras = s.diagrams ? drawings(s) : '';
    if (s.cards) {
      extras += '<div class="cards">' + s.cards.map(function (c) {
        return '<article class="card">' + (c.status ? '<p class="status">' + c.status + '</p>' : '') +
          (c.tag ? '<p class="tag">' + c.tag + '</p>' : '') + '<h3>' + c.title + '</h3>' + (c.text ? '<p>' + c.text + '</p>' : '') + list(c.list) + '</article>';
      }).join('') + '</div>';
    }
    if (s.entries) {
      extras += '<div class="entries">' + s.entries.map(function (e) {
        return '<div class="entry"><p class="when">' + (e.when || '') + '</p><div><h3>' + e.title + '</h3>' +
          (e.org ? '<p class="org">' + e.org + '</p>' : '') + (e.text ? '<p>' + e.text + '</p>' : '') + list(e.list) + '</div></div>';
      }).join('') + '</div>';
    }
    if (s.groups) {
      extras += '<div class="groups">' + s.groups.map(function (g) {
        return '<div class="group"><h3>' + g.title + '</h3><p>' + g.text + '</p></div>';
      }).join('') + '</div>';
    }
    if (s.contact) {
      extras += '<div class="contact"><a class="contact-mail" href="mailto:' + attr(D.email) + '">' + D.email + '</a>' +
        '<div class="contact-links">' + (D.links || []).map(function (l) { return '<a class="btn" href="' + attr(l.url) + '" rel="me">' + l.label + '</a>'; }).join('') +
        (D.resume ? '<a class="btn" href="' + attr(D.resume) + '">Resume (PDF)</a>' : '') + '</div></div>';
    }
    return '<section class="station" id="' + attr(s.id) + '" data-i="' + i + '" aria-labelledby="' + attr(s.id) + 'H">' +
      '<div class="wrap st-grid">' +
        '<div class="st-plate"><div class="st-mini">' + mini(s.machine) + '</div>' +
          '<p class="st-num">Station ' + (i + 1) + '</p>' +
          (s.tag ? '<p class="st-tag-p">' + s.tag + '</p>' : '') +
          (s.status ? '<p class="status">' + s.status + '</p>' : '') +
        '</div>' +
        '<div class="st-main"><h2 id="' + attr(s.id) + 'H" tabindex="-1">' + s.title + '</h2>' +
          (s.meta ? '<p class="st-meta">' + s.meta + '</p>' : '') +
          (s.tiles && s.tiles.length ? '<div class="tiles">' + s.tiles.map(function (t) { return '<div class="tile"><b>' + t[0] + '</b><span>' + t[1] + '</span></div>'; }).join('') + '</div>' : '') +
          lead + body + extras +
        '</div>' +
      '</div></section>';
  }
  $('#stations').innerHTML = ST.map(station).join('');
  var secs = $$('#stations > .station');

  /* footer title block */
  $('#foot').innerHTML = '<div class="wrap"><dl class="foot-block" aria-label="Drawing title block">' +
    '<div><dt>Drawing</dt><dd>' + D.name + ', portfolio</dd></div>' +
    '<div><dt>Revision</dt><dd>' + (D.revision || 'A') + '</dd></div>' +
    '<div><dt>Scale</dt><dd>Not to scale</dd></div>' +
    '<div><dt>Sheet</dt><dd>1 of 1</dd></div></dl>' +
    (D.footnote ? '<p class="foot-note">' + D.footnote + '</p>' : '') + '</div>';

  /* header rail */
  var groups = [];
  ST.forEach(function (s, i) {
    var g = s.group || s.station, last = groups[groups.length - 1];
    if (!last || last.name !== g) groups.push({ name: g, start: i, end: i }); else last.end = i;
  });
  $('#railTrack').innerHTML =
    groups.map(function (g) {
      return '<button type="button" class="rt-group" data-i="' + g.start + '" style="left:' + (g.start / N * 100) + '%;width:' + ((g.end - g.start + 1) / N * 100) + '%">' + g.name + '</button>';
    }).join('') +
    '<div class="rt-girder" aria-hidden="true"></div>' +
    ST.map(function (s, i) {
      return '<button type="button" class="rt-tick" data-i="' + i + '" style="left:' + ((i + 0.5) / N * 100) + '%" aria-label="Station ' + (i + 1) + ', ' + attr(s.station) + '" title="' + attr(s.station) + '"></button>';
    }).join('') +
    '<div class="rt-trolley" aria-hidden="true"><span class="rt-rope"></span><span class="rt-hook"></span></div>';
  var rtTrolley = $('.rt-trolley'), rtRope = $('.rt-rope'), rtHook = $('.rt-hook'), rtGroups = $$('.rt-group');
  $$('.rt-group, .rt-tick').forEach(function (b) {
    b.addEventListener('click', function () { travelTo(+b.dataset.i, true); });
  });

  /* the bay */
  var B = window.Bay.build(ST);
  var bay = $('#bay'), stage = $('#bayStage');
  stage.innerHTML = B.svg;
  var svg = $('svg', stage), trolley = $('#trolley', stage), hookblk = $('#hookblk', stage), rope = $('#rope', stage),
      drum = $('#drum', stage), cone = $('#cone', stage), pool = $('#pool', stage), machs = $$('.mach', stage);
  var UP = 124;
  var downY = function (i) { return B.F + B.tops[i] - 74; };
  var M_PER = 50; // drawing units per metre for the readout

  var startHash = location.hash && ST.some(function (s) { return '#' + s.id === location.hash; });
  var cx = motion && !startHash ? -160 : B.xs[0], hy = UP, ti = 0, th = UP, vx = 0, vy = 0, lastT = 0, shop = null;
  var pend = !startHash, pick = false, lock = 0, reading = false;

  function go(i, lowerAfter, pickAfter) {
    ti = clampI(i); th = UP; pend = !!lowerAfter; pick = !!pickAfter;
  }
  function lowerHook(pickAfter) {
    pick = !!pickAfter;
    if (cx === B.xs[ti]) th = downY(ti); else pend = true;
  }
  function raiseHook() { th = UP; pend = false; pick = false; }

  var settle = 0, moved = false;
  ['wheel', 'touchmove', 'keydown', 'pointerdown'].forEach(function (t) { window.addEventListener(t, function () { moved = true; }, { passive: true }); });
  function scrollToStation(i, focus) {
    var sec = secs[clampI(i)];
    if (!sec) return;
    lock = performance.now() + 1100;
    sec.scrollIntoView({ behavior: motion ? 'smooth' : 'auto', block: 'start' });
    /* figures that load on the way can push the target, so load them now and settle once */
    $$('img[loading="lazy"]').forEach(function (im) { im.loading = 'eager'; });
    clearTimeout(settle); moved = false;
    settle = setTimeout(function () {
      if (!moved && Math.abs(sec.getBoundingClientRect().top - 64) > 24) { lock = performance.now() + 700; sec.scrollIntoView({ behavior: motion ? 'smooth' : 'auto', block: 'start' }); }
      setTimeout(syncScroll, motion ? 1200 : 0);
    }, motion ? 1300 : 250);
    if (focus) { var h = $('h2', sec); if (h) h.focus({ preventScroll: true }); }
  }
  function travelTo(i, focus) {
    i = clampI(i);
    if (reading) { go(i, true, false); scrollToStation(i, focus); }
    else go(i, true, true);
  }

  machs.forEach(function (g) {
    var i = +g.dataset.i;
    g.addEventListener('click', function () { go(i, true, true); });
    g.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(i, true, true); }
    });
  });

  /* pendant */
  var pendant = $('#pendant');
  $('#pdW').addEventListener('click', function () { travelTo(ti - 1); });
  $('#pdE').addEventListener('click', function () { travelTo(ti + 1); });
  $('#pdD').addEventListener('click', function () {
    if (reading) scrollToStation(ti, true); else lowerHook(true);
  });
  $('#pdU').addEventListener('click', function () {
    raiseHook();
    if (reading) { lock = performance.now() + 1100; window.scrollTo({ top: 0, behavior: motion ? 'smooth' : 'auto' }); }
  });
  var stopBtn = $('#pdS');
  function stopUI() {
    root.dataset.motion = motion ? 'on' : 'off';
    stopBtn.setAttribute('aria-pressed', String(!motion));
    $('.t', stopBtn).textContent = motion ? 'Stop' : 'Reset';
    stopBtn.setAttribute('aria-label', motion ? 'Emergency stop, turns animation off' : 'Reset, turns animation back on');
  }
  stopUI();
  stopBtn.addEventListener('click', function () {
    motion = !motion;
    stopUI();
    window.Labs.refresh();
    parts.forEach(function (v) { v.kick(); });
  });
  var tuck = $('#pdT');
  tuck.addEventListener('click', function () {
    var t = pendant.classList.toggle('tucked');
    document.body.classList.toggle('pd-tucked', t);
    tuck.setAttribute('aria-expanded', String(!t));
    tuck.textContent = t ? 'Show pendant' : 'Hide pendant';
  });

  document.addEventListener('keydown', function (e) {
    if (box.open) return;
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    var t = e.target, tag = t && t.tagName;
    if (tag === 'INPUT' || tag === 'VIDEO' || tag === 'TEXTAREA' || tag === 'SELECT' || (t && t.isContentEditable)) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); travelTo(ti - 1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); travelTo(ti + 1); }
  });

  /* scroll keeps the crane over the section you are reading */
  function activeIndex() {
    var line = window.innerHeight * 0.4, a = -1;
    for (var i = 0; i < secs.length; i++) { if (secs[i].getBoundingClientRect().top <= line) a = i; }
    if (a >= 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) a = N - 1;
    return a;
  }
  var ticking = false;
  function syncScroll() {
    ticking = false;
    var a = activeIndex();
    reading = a >= 0;
    if (a >= 0 && performance.now() > lock && !pick && a !== ti) go(a, true, false);
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(syncScroll); } }, { passive: true });

  /* camera keeps the trolley in view when the bay is wider than the screen */
  var scale = 1, bw = 0, sw = 0, bayVisible = true;
  function measure() {
    scale = bay.clientHeight / B.H; bw = bay.clientWidth; sw = B.W * scale;
    svg.style.width = sw + 'px';
  }
  measure();
  window.addEventListener('resize', function () { measure(); if (shop) shop.resize(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { bayVisible = en[0].isIntersecting; }).observe(bay);
  }

  /* readouts */
  var pdNum = $('#pdNum'), pdName = $('#pdName'), pdState = $('#pdState'), bayRead = $('#bayRead');
  var shownI = -1, shownState = '', shownGroup = -1;

  /* a trapezoid move: ramp up, cruise, brake to stop on the target */
  function drive(p, v, target, vmax, acc, dt) {
    if (!motion) return [target, 0];
    var d = target - p;
    if (Math.abs(d) < 0.6 && Math.abs(v) < 40) return [target, 0];
    var want = Math.sign(d) * Math.min(vmax, Math.sqrt(2 * acc * Math.abs(d)) * 0.92 + 8), dv = acc * dt * (Math.abs(want) < Math.abs(v) || want * v < 0 ? 2 : 1);
    v += Math.max(-dv, Math.min(dv, want - v));
    var np = p + v * dt;
    if ((target - np) * d < 0 && Math.abs(v) < 120) return [target, 0];
    return [np, v];
  }

  function frame(ts) {
    var dt = Math.min(0.05, (ts - lastT) / 1000 || 0.016); lastT = ts;
    var tx = B.xs[ti], h1 = drive(hy, vy, th, 620, 1500, dt);
    hy = h1[0]; vy = h1[1];
    if (hy <= UP + 3) { var t1 = drive(cx, vx, tx, 760, 900, dt); cx = t1[0]; vx = t1[1]; }
    if (pend && cx === tx && hy <= UP + 3) { th = downY(ti); pend = false; }
    var landed = cx === tx && Math.abs(hy - downY(ti)) < 1;
    if (pick && landed) {
      pick = false;
      var target = ti;
      setTimeout(function () { scrollToStation(target, true); }, motion ? 260 : 0);
    }

    if (bayVisible && shop) {
      shop.frame({ x: (cx - B.xs[0]) / B.S, drop: Math.max(0, Math.min(1, (hy - UP) / (downY(ti) - UP))), i: ti, landed: landed, motion: motion }, dt);
    } else if (bayVisible && root.dataset.view === '2d') {
      trolley.setAttribute('transform', 'translate(' + cx.toFixed(1) + ' 0)');
      hookblk.setAttribute('transform', 'translate(0 ' + hy.toFixed(1) + ')');
      rope.setAttribute('d', 'M-2 113V' + (hy + 3).toFixed(1) + 'M6 113V' + (hy + 3).toFixed(1));
      drum.style.strokeDashoffset = (hy * 0.7).toFixed(1);
      cone.setAttribute('points', (cx - 6) + ',116 ' + (cx + 10) + ',116 ' + (cx + 96) + ',' + B.F + ' ' + (cx - 92) + ',' + B.F);
      pool.setAttribute('cx', cx + 2);
      for (var m = 0; m < machs.length; m++) machs[m].classList.toggle('on', m === ti && landed);
      var off = sw <= bw ? (bw - sw) / 2 : Math.max(bw - sw, Math.min(0, bw / 2 - cx * scale));
      svg.style.transform = 'translate3d(' + off.toFixed(1) + 'px,0,0)';
      if (bayRead) bayRead.textContent = 'Bridge ' + Math.max(0, cx / M_PER).toFixed(1) + ' m   Hook ' + Math.max(0, (hy - UP) / M_PER).toFixed(1) + ' m';
    }

    var p = (cx - B.xs[0]) / B.S;
    rtTrolley.style.left = Math.max(0, Math.min(100, (p + 0.5) / N * 100)) + '%';
    var drop = Math.max(0, Math.min(1, (hy - UP) / (downY(ti) - UP)));
    rtRope.style.height = (3 + drop * 9).toFixed(1) + 'px';
    rtHook.style.top = (9 + drop * 9).toFixed(1) + 'px';

    var state = cx !== tx ? 'Traveling' : (Math.abs(hy - th) > 1 ? (th > hy ? 'Lowering' : 'Raising') : (landed ? 'Hook down' : 'Hook up'));
    if (shownI !== ti) {
      shownI = ti;
      pdNum.textContent = 'Station ' + pad(ti + 1) + '/' + pad(N);
      pdName.textContent = ST[ti].station;
      var gi = -1;
      groups.forEach(function (g, j) { if (ti >= g.start && ti <= g.end) gi = j; });
      if (gi !== shownGroup) { shownGroup = gi; rtGroups.forEach(function (b, j) { b.classList.toggle('on', j === gi); }); }
    }
    if (state !== shownState) { shownState = state; pdState.textContent = state; }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  syncScroll();

  /* labs inside the sections */
  window.Labs.mount($('#stations'), function () { return motion; });

  /* 3D shop: loaded after the page is usable, with the flat drawing as the fallback */
  var viewBtn = $('#viewBtn'), loading = false;
  var asked = {};
  function load(src, ok, bad) {
    asked[src] = asked[src] || new Promise(function (yes, no) {
      var e = document.createElement('script'); e.src = src; e.onload = yes; e.onerror = function () { delete asked[src]; e.remove(); no(); }; document.head.appendChild(e);
    });
    asked[src].then(ok, bad);
  }
  function flat() {
    if (shop) { shop.dispose(); shop = null; }
    root.dataset.view = '2d'; bay.classList.remove('ready'); viewBtn.textContent = '3D view'; loading = false; measure();
  }
  function solid() {
    if (shop || loading) return;
    loading = true; root.dataset.view = '3d'; viewBtn.textContent = 'Flat drawing';
    function make() {
      if (root.dataset.view !== '3d') { loading = false; return; }
      try {
        shop = window.Bay3D.create({ container: $('#bay3d'), stations: ST, theme: root.dataset.theme, onPick: function (i) { go(i, true, true); } });
        shop.canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); flat(); });
        bay.classList.add('ready'); loading = false;
      } catch (e) { flat(); viewBtn.hidden = true; }
    }
    if (window.Bay3D) make();
    else load('js/vendor/three.min.js', function () { load('js/bay3d.js', make, flat); }, flat);
  }
  viewBtn.hidden = !hasGL;
  viewBtn.addEventListener('click', function () {
    var to3 = root.dataset.view !== '3d';
    try { localStorage.setItem('bay-view', to3 ? '3d' : '2d'); } catch (e) {}
    if (to3) solid(); else flat();
  });
  if (root.dataset.view === '3d') setTimeout(solid, 30); else flat();

  /* parts you can turn: the still picture stays unless the viewer loads */
  $$('.part').forEach(function (el) {
    if (!hasGL || saver || !('IntersectionObserver' in window)) return;
    var stagePart = $('.part-stage', el), still = $('img', stagePart), ctl = $('.part-ctl', el);
    new IntersectionObserver(function (en, ob) {
      if (!en[en.length - 1].isIntersecting) return;
      ob.disconnect();
      load('js/vendor/three.min.js', function () { load('js/part3d.js', build, function () {}); }, function () {});
    }, { rootMargin: '500px' }).observe(el);
    function build() {
      var v;
      try { v = window.Part3D.create(stagePart, el.dataset.part, el.dataset.label + '. Drag or use the arrow keys to turn it.', function () { return motion; }); } catch (e) { return; }
      still.hidden = true; parts.push(v);
      v.canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); v.dispose(); ctl.textContent = ''; still.hidden = false; });
      function add(text, on) { var b = document.createElement('button'); b.type = 'button'; b.className = 'lab-btn'; b.textContent = text; b.addEventListener('click', function () { on(b); v.kick(); }); ctl.appendChild(b); return b; }
      v.part.views.forEach(function (w) { add(w[0], function () { v.view(w); }); });
      v.part.toggles.forEach(function (t) {
        add(t[0], function (b) { var on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(on)); t[1](on); }).setAttribute('aria-pressed', 'false');
      });
    }
  });

  /* click a figure to enlarge it */
  document.addEventListener('click', function (e) {
    var z = e.target.closest && e.target.closest('.zoom');
    if (!z || !box.showModal) return;
    var k = z.dataset.diagram;
    boxImg.hidden = !!k; boxDraw.innerHTML = k ? window.Diagrams.svg(k) : '';
    if (!k) { boxImg.src = z.dataset.src; boxImg.alt = z.dataset.cap; }
    boxCap.textContent = k ? window.Diagrams.caption(k) : z.dataset.cap;
    box.showModal();
  });
  box.addEventListener('click', function (e) { if (e.target !== boxImg) box.close(); });
})();
