/*
  The 3D machine shop. app.js decides where the crane goes; this file only draws it.
  Units are metres. x runs along the shop, y is up, z points at the viewer.

  To add a machine: write a function in MACHINES that adds parts to a kit and returns
  { top: height the hook should stop above, tick: optional animation }. Then use its name
  as "machine" in content.js. The flat version of each machine lives in js/scene.js.
*/
(function () {
  'use strict';
  var T, SP = 6.4, BEAM = 7.3, PIVOT = 6.72, HOOKH = 1.12;

  /* ---------- a kit collects parts, then merges them into a few draw calls ---------- */
  function Kit(mats) { this.mats = mats; this.solid = {}; this.lines = []; this.group = new T.Group(); }
  Kit.prototype.add = function (geo, mat, x, y, z, rx, ry, rz, edge) {
    var m = new T.Matrix4().makeRotationFromEuler(new T.Euler(rx || 0, ry || 0, rz || 0));
    m.setPosition(x || 0, y || 0, z || 0);
    if (edge !== false) { var e = new T.EdgesGeometry(geo, 28); e.applyMatrix4(m); this.lines.push(e); }
    var g = geo.index ? geo.toNonIndexed() : geo.clone();
    g.deleteAttribute('uv'); g.applyMatrix4(m);
    (this.solid[mat] = this.solid[mat] || []).push(g);
    return this;
  };
  Kit.prototype.box = function (w, h, d, x, y, z, mat, rz, ry) { return this.add(new T.BoxGeometry(w, h, d), mat || 'body', x, y, z, 0, ry || 0, rz || 0); };
  Kit.prototype.cyl = function (r, h, x, y, z, mat, axis, r2) {
    var g = new T.CylinderGeometry(r2 == null ? r : r2, r, h, 22);
    return this.add(g, mat || 'body', x, y, z, axis === 'z' ? Math.PI / 2 : 0, 0, axis === 'x' ? Math.PI / 2 : 0);
  };
  Kit.prototype.extrude = function (pts, depth, mat, x, y, z, holes, ry) {
    var s = new T.Shape(pts.map(function (p) { return new T.Vector2(p[0], p[1]); }));
    (holes || []).forEach(function (h) { s.holes.push(new T.Path(h.map(function (p) { return new T.Vector2(p[0], p[1]); }))); });
    return this.add(new T.ExtrudeGeometry(s, { depth: depth, bevelEnabled: false, curveSegments: 12 }), mat || 'body', x, y, z, 0, ry || 0, 0);
  };
  Kit.prototype.wire = function (pts) {
    var a = [];
    for (var i = 1; i < pts.length; i++) a.push.apply(a, pts[i - 1].concat(pts[i]));
    var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(a, 3));
    this.lines.push(g); return this;
  };
  Kit.prototype.done = function (lineMat) {
    var self = this;
    Object.keys(this.solid).forEach(function (k) {
      var mesh = new T.Mesh(T.mergeGeometries(self.solid[k]), self.mats[k]);
      mesh.castShadow = k !== 'glass' && k !== 'water'; mesh.receiveShadow = true;
      if (!mesh.castShadow) mesh.renderOrder = 2;
      self.group.add(mesh);
    });
    if (this.lines.length) this.group.add(new T.LineSegments(T.mergeGeometries(this.lines), lineMat || this.mats.line));
    return this.group;
  };
  function circle(r, n) { var p = []; for (var i = 0; i < n; i++) p.push([r * Math.cos(i / n * 6.28318), r * Math.sin(i / n * 6.28318)]); return p; }

  function tagTexture() {
    var c = document.createElement('canvas'); c.width = c.height = 80;
    var g = c.getContext('2d'), rows = ['11111111', '10011011', '11010001', '10110101', '10001011', '11101001', '10010111', '11111111'];
    g.fillStyle = '#f4f4ef'; g.fillRect(0, 0, 80, 80); g.fillStyle = '#14181c';
    rows.forEach(function (r, y) { for (var x = 0; x < 8; x++) if (r[x] === '1') g.fillRect(8 + x * 8, 8 + y * 8, 8.4, 8.4); });
    var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
  }

  /* ---------- machines ---------- */
  var MACHINES = {
    gantry: function (k, sub) {
      k.box(4.2, 1.1, 1.9, 0, 0.55, 0).box(0.9, 0.5, 1.9, -1.65, 1.35, 0).box(0.9, 0.5, 1.9, 1.65, 1.35, 0);
      k.box(2.36, 0.42, 1.5, 0, 1.3, 0, 'water');
      [-1.65, 1.65].forEach(function (x) { [-0.7, 0.7].forEach(function (z) { k.box(0.16, 1.7, 0.16, x, 2.45, z); }); k.box(0.2, 0.18, 1.7, x, 3.3, 0); });
      [-0.7, 0.7].forEach(function (z) { k.box(3.7, 0.2, 0.18, 0, 3.4, z); });
      k.box(0.8, 0.32, 1.6, 0, 3.66, 0, 'paint').cyl(0.17, 1.0, 0, 3.4, 0, 'dark', 'z');
      var gate = sub(); gate.box(2.0, 1.15, 0.16, 0, 0, 0).box(2.0, 0.08, 0.26, 0, 0.3, 0).box(2.0, 0.08, 0.26, 0, -0.1, 0).box(2.0, 0.08, 0.26, 0, -0.5, 0);
      var g = gate.done(gate.line); g.position.y = 2.15;
      var r = sub(); r.cyl(0.022, 1, -0.3, 0.5, 0, 'dark').cyl(0.022, 1, 0.3, 0.5, 0, 'dark'); var rg = r.done(r.line);
      function set(p) { g.position.y = 1.72 + p * 0.85; rg.position.y = g.position.y + 0.57; rg.scale.y = Math.max(0.05, 3.3 - rg.position.y); }
      set(0.4);
      return { top: 3.85, tick: function (t) { set(0.5 - 0.5 * Math.cos(t * 0.7)); } };
    },

    robot: function (k, sub, env) {
      /* AA Team 2 robot: clear deck, Mega, big wheels, printed mast, spool and jaws */
      k.box(2.3, 0.1, 1.15, -0.5, 0.86, 0, 'glass').box(1.05, 0.08, 0.7, -0.95, 1.02, -0.1, 'blue').box(0.5, 0.12, 0.5, 0.05, 1.0, 0.1, 'pale');
      k.cyl(0.13, 0.2, -1.5, 0.13, 0, 'dark', 'z');
      [-0.74, 0.74].forEach(function (z) { k.add(new T.TorusGeometry(0.52, 0.09, 8, 30), 'dark', -0.75, 0.6, z).cyl(0.13, 0.12, -0.75, 0.6, z, 'body', 'z'); for (var a = 0; a < 6; a++) k.box(0.07, 0.44, 0.05, -0.75 - 0.28 * Math.sin(a * 1.047), 0.6 + 0.28 * Math.cos(a * 1.047), z, 'dark', a * 1.047); });
      [-0.55, 0.55].forEach(function (z) { k.box(0.26, 3.0, 0.16, 0.95, 1.6, z, 'wood').box(0.7, 0.14, 0.14, 0.5, 0.86, z, 'wood'); });
      k.box(0.3, 0.14, 1.5, 0.95, 3.08, 0, 'wood').box(0.34, 0.42, 0.1, 0.95, 3.3, -0.72, 'wood').box(0.34, 0.42, 0.1, 0.95, 3.3, 0.72, 'wood').cyl(0.17, 0.2, 0.95, 3.34, 0.88, 'body', 'z');
      k.box(0.16, 0.42, 0.62, 0.55, 1.35, 0, 'dark').cyl(0.08, 0.06, 0.66, 1.38, 0, 'pale', 'x');
      for (var w = 0; w < 9; w++) {
        var z0 = -0.4 + w * 0.09, pts = [];
        for (var s = 0; s <= 12; s++) { var u = s / 12; pts.push([-1.25 + w * 0.05 + u * (1.2 + w * 0.04), 1.06 + Math.sin(u * Math.PI) * (0.35 + (w * 37 % 10) * 0.04), z0 + Math.sin(u * 3 + w) * 0.12]); }
        k.wire(pts);
      }
      var sp = sub(); sp.cyl(0.07, 1.36, 0, 0, 0, 'green', 'z').cyl(0.14, 0.08, 0, 0, -0.42, 'green', 'z').cyl(0.14, 0.08, 0, 0, 0.42, 'green', 'z').box(0.24, 0.03, 0.05, 0, 0, 0.52, 'green');
      var spool = sp.done(sp.line); spool.position.set(0.95, 3.34, 0);
      var c = sub(); c.box(0.12, 0.42, 1.3, 1.16, 0, 0, 'pale').box(0.72, 0.62, 0.07, 1.55, -0.12, 0.47, 'green').box(0.72, 0.62, 0.07, 1.55, -0.12, -0.47, 'pale').box(0.8, 0.8, 0.8, 1.66, -0.1, 0, 'white');
      var car = c.done(c.line);
      var face = new T.Mesh(new T.PlaneGeometry(0.72, 0.72), new T.MeshBasicMaterial({ map: tagTexture() }));
      var f1 = face.clone(); f1.rotation.y = Math.PI / 2; f1.position.set(2.067, -0.1, 0); car.add(f1);
      var f2 = face.clone(); f2.rotation.x = -Math.PI / 2; f2.position.set(1.66, 0.307, 0); car.add(f2);
      var str = sub(); str.cyl(0.015, 1, 1.1, 0.5, -0.42, 'red').cyl(0.015, 1, 1.1, 0.5, 0.42, 'red'); var sg = str.done(str.line);
      function set(p) { car.position.y = 0.52 + p * 1.7; sg.position.y = car.position.y + 0.2; sg.scale.y = Math.max(0.05, 3.32 - sg.position.y); spool.rotation.z = -p * 9; }
      set(0.35);
      env.root.rotation.y = -0.5; env.root.position.x = -0.2;
      return { top: 3.65, tick: function (t) { set(0.5 - 0.5 * Math.cos(t * 1.1)); } };
    },

    hook: function (k, sub) {
      k.box(2.9, 0.16, 1.7, 0, 0.08, 0).box(0.26, 3.5, 0.4, -1.1, 1.9, 0).box(1.7, 0.26, 0.4, -0.38, 3.62, 0).box(0.26, 0.34, 0.5, 0, 3.32, 0, 'dark');
      k.box(0.34, 0.34, 0.5, -0.05, 0.5, 0, 'dark').cyl(0.05, 0.5, -0.05, 0.86, 0, 'body');
      var s = 0.55, out = window.Shapes.hookOutline(0.67).map(function (p) { return [p[0] * s, p[1] * s]; });
      k.extrude(out, 0.27, 'paint', 0, 2.12, -0.135);
      k.extrude(circle(0.3, 28), 0.29, 'paint', 0, 3.2, -0.145, [circle(0.137, 20)]);
      k.cyl(0.12, 0.6, 0, 3.2, 0, 'body', 'z').cyl(0.1, 0.6, -0.045, 1.09, 0, 'body', 'z');
      k.box(0.5, 0.62, 0.12, 0.98, 0.9, 0.3, 'dark').box(0.38, 0.24, 0.02, 0.98, 1.02, 0.37, 'glow');
      return { top: 3.8 };
    },

    gearbox: function (k, sub) {
      k.box(3.0, 0.14, 1.5, 0, 1.0, 0); [-1.35, 1.35].forEach(function (x) { [-0.6, 0.6].forEach(function (z) { k.box(0.12, 0.93, 0.12, x, 0.47, z); }); });
      var S = 12, P = 12, R = 36, m = 0.058, d = (S + P) * m / 2, cy = 2.36;
      k.extrude(circle(1.26, 40), 0.5, 'body', 0, cy, -0.1, [window.Shapes.gear(R, m, true).slice().reverse()]);
      k.box(1.5, 0.16, 0.8, 0, 1.14, 0.1).cyl(0.42, 1.0, 0, cy, -0.62, 'dark', 'z');
      function gearMesh(z, mat) { var g = sub(); g.extrude(window.Shapes.gear(z, m), 0.4, mat, 0, 0, 0, [circle(m * 2.2, 14)]); var o = g.done(g.line); o.position.set(0, cy, 0); return o; }
      var sun = gearMesh(S, 'paint'), pl = [0, 1, 2].map(function () { return gearMesh(P, 'pale'); });
      var ca = sub(); ca.extrude(circle(0.17, 20), 0.06, 'dark', 0, 0, 0); [0, 1, 2].forEach(function (i) { var a = i * 2.0944; ca.box(d, 0.13, 0.06, Math.cos(a) * d / 2, Math.sin(a) * d / 2, 0.03, 'dark', a).cyl(0.09, 0.1, Math.cos(a) * d, Math.sin(a) * d, 0.03, 'dark', 'z'); });
      var car = ca.done(ca.line); car.position.set(0, cy, 0.42);
      function set(a) {
        var c = a * S / (S + R); sun.rotation.z = a; car.rotation.z = c;
        pl.forEach(function (o, i) { var dir = c + i * 2.0944; o.position.set(Math.cos(dir) * d, cy + Math.sin(dir) * d, 0); o.rotation.z = window.Shapes.planetAngle(S, P, a, dir); });
      }
      set(0);
      return { top: 3.65, tick: function (t) { set(t * 1.5); } };
    },

    mill: function (k, sub) {
      k.box(1.9, 0.7, 1.6, 0, 0.35, -0.1).box(0.8, 3.3, 0.8, 0, 2.0, -0.7).box(0.8, 0.7, 1.0, 0, 1.15, 0.1).box(2.7, 0.16, 0.8, 0.1, 1.6, 0.25).box(0.55, 0.24, 0.5, -0.1, 1.8, 0.25, 'dark').box(0.42, 0.16, 0.2, -0.1, 1.98, 0.25, 'pale');
      k.box(0.9, 0.75, 1.7, 0, 3.3, 0).cyl(0.32, 0.7, 0, 4.0, 0.35, 'dark').cyl(0.2, 0.55, 0, 2.75, 0.45);
      k.add(new T.TorusGeometry(0.2, 0.035, 6, 20), 'paint', 1.52, 1.6, 0.25, 0, Math.PI / 2, 0);
      k.box(0.7, 0.55, 0.1, 1.25, 2.9, 0.3, 'dark', 0, -0.4).cyl(0.04, 1.1, 0.8, 3.1, 0.1, 'body', 'x');
      var s = sub(); s.cyl(0.07, 0.4, 0, 0, 0, 'paint').box(0.2, 0.05, 0.05, 0, 0.14, 0, 'paint'); var o = s.done(s.line); o.position.set(0, 2.3, 0.45);
      return { top: 4.4, tick: function (t) { o.rotation.y = t * 14; o.position.y = 2.3 + 0.08 * Math.sin(t * 1.4); } };
    },

    printer: function (k, sub) {
      k.box(2.7, 0.12, 1.5, 0.1, 1.0, 0); [-1.1, 1.3].forEach(function (x) { [-0.6, 0.6].forEach(function (z) { k.box(0.12, 0.94, 0.12, x, 0.47, z); }); });
      k.box(1.6, 0.26, 1.0, -0.2, 1.19, 0).box(0.16, 2.0, 0.2, -1.0, 2.2, -0.2).box(0.16, 2.0, 0.2, 0.6, 2.2, -0.2).box(1.76, 0.16, 0.2, -0.2, 3.24, -0.2);
      k.box(0.62, 0.36, 0.34, -0.2, 1.62, 0.1, 'pale').cyl(0.03, 0.5, 1.15, 1.3, 0.2, 'dark').box(0.3, 0.6, 0.05, 1.15, 1.8, 0.2, 'dark', 0, -0.7).box(0.24, 0.5, 0.01, 1.13, 1.8, 0.23, 'glow', 0, -0.7);
      var bed = sub(); bed.box(1.2, 0.05, 1.1, 0, 0, 0, 'dark'); var b = bed.done(bed.line); b.position.set(-0.2, 1.4, 0.05);
      var x = sub(); x.box(1.6, 0.14, 0.14, -0.2, 0, 0); var beam = x.done(x.line); beam.position.set(0, 2.2, -0.05);
      var h = sub(); h.box(0.32, 0.46, 0.3, 0, 0, 0, 'paint').cyl(0.05, 0.14, 0, -0.3, 0, 'dark', 'y', 0.02); var head = h.done(h.line); head.position.set(-0.2, 2.17, 0.12);
      var rings = [0, 1, 2].map(function (i) { var g = sub(); var p = []; for (var a = -8; a <= 8; a++) p.push([-(0.3 + i * 0.2) * Math.cos(a * 0.09), (0.3 + i * 0.2) * Math.sin(a * 0.09), 0]); g.wire(p); var o = g.done(g.line); o.position.set(1.05, 1.95, 0.2); return o; });
      return { top: 3.5, tick: function (t) { head.position.x = -0.2 + 0.28 * Math.sin(t * 7); b.position.z = 0.05 + 0.1 * Math.sin(t * 1.3); rings.forEach(function (r, i) { r.visible = Math.sin(t * 6 - i * 0.9) > -0.2; }); } };
    },

    flume: function (k, sub) {
      [-1.8, 1.8].forEach(function (x) { k.box(0.16, 1.2, 1.0, x, 0.6, 0); }); k.box(4.2, 0.14, 1.1, 0, 1.27, 0).box(3.6, 0.1, 0.1, 0, 0.4, 0);
      k.box(4.0, 1.3, 0.9, 0, 2.0, 0, 'glass').box(3.96, 1.05, 0.86, 0, 1.87, 0, 'water').box(0.5, 1.5, 1.0, 2.25, 2.05, 0).cyl(0.12, 1.2, 2.25, 0.7, 0, 'dark');
      var c = [[-0.62, -0.4], [0.35, -0.4]]; for (var i = 0; i <= 14; i++) { var a = -Math.PI / 2 - i / 14 * Math.PI; c.push([0.35 + 0.34 * Math.cos(a) * 0.95, 0.36 * Math.sin(a)]); } c.push([0.35, 0.4], [-0.62, 0.4]);
      k.extrude(c, 0.7, 'paint', -0.2, 1.9, -0.35);
      var lines = [0, 1, 2, 3, 4, 5].map(function (n) { var g = sub(); var y = -0.42 + n * 0.17, p = []; for (var s = 0; s <= 30; s++) { var x = 1.9 - s * 0.125, near = Math.exp(-Math.pow((x + 0.1) / 0.8, 2)); p.push([x, y + (y >= 0 ? 1 : -1) * near * (0.5 - Math.abs(y)) * 0.95, 0.46]); } g.wire(p); var o = g.done(g.blue); o.position.y = 1.9; return o; });
      return { top: 2.85, tick: function (t) { lines.forEach(function (o, i) { o.position.x = 0.04 * Math.sin(t * 2 + i); o.position.y = 1.9 + 0.012 * Math.sin(t * 3 + i * 1.3); }); } };
    },

    bench: function (k, sub) {
      k.box(3.8, 0.14, 1.4, 0, 1.2, 0); [-1.75, 1.75].forEach(function (x) { [-0.55, 0.55].forEach(function (z) { k.box(0.14, 1.13, 0.14, x, 0.57, z); }); }); k.box(3.5, 0.08, 1.2, 0, 0.35, 0).box(0.7, 0.4, 0.6, -1.0, 0.6, 0, 'dark');
      k.extrude([[-0.18, 0], [0.18, 0], [0.18, 0.3], [0.08, 0.42], [0.08, 0.95], [0.18, 1.07], [0.18, 1.37], [-0.18, 1.37], [-0.18, 1.07], [-0.08, 0.95], [-0.08, 0.42], [-0.18, 0.3]], 0.1, 'pale', 0.05, 1.27, -0.2);
      k.cyl(0.4, 0.08, 1.2, 1.31, 0, 'dark');
      var b = sub(); [-0.3, 0.3].forEach(function (z) { b.cyl(0.24, 0.1, 0, 0, z, 'dark', 'z'); }); b.box(0.1, 1.0, 0.46, 0, 0.55, 0).box(0.26, 0.07, 0.5, 0, 0.35, 0, 'blue').box(0.26, 0.07, 0.5, 0, 0.75, 0, 'paint'); var bot = b.done(b.line); bot.position.set(-1.1, 1.52, 0.1);
      var tu = sub(); tu.cyl(0.04, 1.7, 0, 0.85, 0, 'body'); [0, 1, 2].forEach(function (i) { var a = i * 2.0944; tu.box(0.08, 1.2, 0.2, 0.42 * Math.cos(a), 0.95, 0.42 * Math.sin(a), 'paint', 0, -a).box(0.44, 0.04, 0.05, 0.21 * Math.cos(a), 0.95, 0.21 * Math.sin(a), 'body', 0, -a); }); var tur = tu.done(tu.line); tur.position.set(1.2, 1.33, 0);
      return { top: 3.1, tick: function (t) { bot.rotation.z = 0.09 * Math.sin(t * 2.6) + 0.04 * Math.sin(t * 5.3); bot.position.x = -1.1 - 0.1 * Math.sin(t * 2.6 - 0.6); tur.rotation.y = t * 1.6; } };
    },

    desk: function (k) {
      k.box(3.2, 0.14, 1.4, 0, 1.3, 0).box(0.8, 1.2, 1.2, 1.1, 0.62, 0).box(0.12, 1.24, 1.2, -1.45, 0.62, 0).box(0.5, 0.05, 0.04, 1.1, 0.9, 0.62, 'dark').box(0.5, 0.05, 0.04, 1.1, 0.5, 0.62, 'dark');
      k.box(1.1, 0.2, 0.8, -0.6, 1.47, 0, 'blue').box(1.0, 0.18, 0.74, -0.55, 1.66, 0, 'pale', 0, 0.12).box(0.95, 0.2, 0.7, -0.62, 1.85, 0, 'wood', 0, -0.1);
      k.cyl(0.36, 0.28, -0.6, 2.08, 0, 'dark').box(1.15, 0.05, 1.15, -0.6, 2.25, 0, 'dark', 0, 0.6).cyl(0.05, 0.05, -0.6, 2.3, 0, 'paint').wire([[-0.6, 2.32, 0], [0.02, 2.3, 0.3], [0.04, 1.9, 0.32]]);
      k.cyl(0.24, 0.06, 1.0, 1.4, -0.2, 'dark').cyl(0.03, 0.95, 1.0, 1.85, -0.2).box(0.7, 0.05, 0.05, 0.7, 2.35, -0.2, 'body', 0.12).cyl(0.26, 0.26, 0.4, 2.2, -0.2, 'paint', 'y', 0.1).box(0.8, 0.01, 0.55, 0.45, 1.38, 0.3, 'white', 0, 0.2);
      return { top: 2.5 };
    },

    toolboard: function (k) {
      k.box(3.5, 2.2, 0.1, 0, 2.5, -0.3); [-1.6, 1.6].forEach(function (x) { k.box(0.14, 3.6, 0.14, x, 1.8, -0.4); });
      k.box(3.5, 0.12, 0.9, 0, 1.15, 0).box(0.12, 1.1, 0.8, -1.65, 0.55, 0).box(0.12, 1.1, 0.8, 1.65, 0.55, 0);
      k.add(new T.TorusGeometry(0.15, 0.06, 6, 6, 4.7), 'pale', -1.2, 3.2, -0.18, 0, 0, 0.4).box(0.12, 0.95, 0.07, -1.2, 2.6, -0.18, 'pale').cyl(0.12, 0.08, -1.2, 2.1, -0.18, 'pale', 'z');
      k.box(0.12, 1.4, 0.05, -0.3, 2.6, -0.2, 'body').box(0.5, 0.1, 0.05, -0.13, 3.25, -0.2, 'body').box(0.34, 0.26, 0.07, -0.2, 2.85, -0.19, 'paint').box(0.4, 0.08, 0.05, -0.1, 2.95, -0.2, 'body');
      k.box(0.5, 0.22, 0.22, 0.6, 3.2, -0.15, 'dark').box(0.09, 1.0, 0.09, 0.6, 2.62, -0.15, 'wood');
      k.cyl(0.22, 0.08, 1.25, 3.0, -0.2, 'white', 'z').box(0.02, 0.17, 0.02, 1.25, 3.07, -0.14, 'red', -0.6).cyl(0.03, 0.5, 1.25, 2.55, -0.2);
      k.box(0.7, 0.42, 0.45, -1.0, 1.42, 0.05, 'red').box(0.4, 0.05, 0.08, -1.0, 1.68, 0.05, 'dark').box(0.9, 0.05, 0.5, 0.6, 1.24, 0.1, 'dark').box(0.86, 0.55, 0.04, 0.6, 1.52, -0.13, 'glow', 0);
      return { top: 3.75 };
    },

    locker: function (k) {
      [-1.35, -0.65].forEach(function (x) { k.box(0.68, 3.2, 0.9, x, 1.6, 0); for (var i = 0; i < 4; i++) k.box(0.4, 0.03, 0.02, x, 2.95 - i * 0.12, 0.46, 'dark'); k.box(0.05, 0.24, 0.05, x + 0.22, 1.7, 0.47, 'paint'); });
      k.box(1.7, 0.1, 0.7, 0.85, 0.9, 0.05, 'wood').box(0.1, 0.86, 0.6, 0.15, 0.43, 0.05).box(0.1, 0.86, 0.6, 1.55, 0.43, 0.05);
      k.box(1.0, 0.8, 0.3, 0.85, 2.6, -0.2, 'white').box(0.42, 0.13, 0.02, 0.85, 2.6, -0.04, 'red').box(0.13, 0.42, 0.02, 0.85, 2.6, -0.04, 'red').cyl(0.05, 2.0, 0.85, 1.2, -0.25);
      k.box(0.62, 0.04, 0.8 * 0.6, 0.6, 0.97, 0.1, 'dark', 0, 0.3).cyl(0.3, 0.28, 1.2, 1.09, 0.05, 'paint', 'y', 0.2);
      return { top: 3.3 };
    },

    door: function (k) {
      k.box(0.26, 4.0, 0.4, -2.1, 2.0, -0.6).box(0.26, 4.0, 0.4, 2.1, 2.0, -0.6).box(4.5, 0.4, 0.6, 0, 4.0, -0.6);
      for (var i = 0; i < 7; i++) k.box(3.9, 0.27, 0.1, 0, 3.62 - i * 0.29, -0.6);
      k.box(3.9, 1.66, 0.04, 0, 0.84, -0.75, 'glow').box(3.9, 0.1, 0.16, 0, 1.7, -0.58, 'paint');
      k.box(0.8, 0.6, 0.6, -1.1, 0.3, 0.2, 'wood').box(0.55, 0.42, 0.5, -1.05, 0.81, 0.2, 'wood', 0, 0.2);
      return { top: 4.25 };
    },

    crate: function (k) {
      k.box(1.9, 1.9, 1.9, 0, 0.95, 0, 'wood').box(2.0, 0.2, 2.0, 0, 0.1, 0, 'wood').box(2.0, 0.2, 2.0, 0, 1.85, 0, 'wood').wire([[-0.95, 0.2, 0.96], [0.95, 1.75, 0.96]]);
      return { top: 2.0 };
    }
  };

  /* ---------- palettes ---------- */
  var PAL = {
    dark: { bg: '#1a2129', body: '#33414d', dark: '#1c242c', paint: '#e8b526', pale: '#a9b2b0', white: '#d9dcd6', wood: '#5c4030', green: '#4f6f4d', blue: '#2c5f9e', red: '#b5402f', glow: '#e9a23b', line: '#a9b7c2', wall: '#222b34', wallLine: '#2f3b46', num: '#40505d', win: '#2c4660', hemi: 1.7, key: 1.5, spot: 240, cone: 0.13, coneCol: '#f0b050', water: '#3f86b8', dye: '#6db7ff' },
    light: { bg: '#e7ebe9', body: '#f6f8f7', dark: '#7e8b95', paint: '#f0be24', pale: '#dfe4e1', white: '#ffffff', wood: '#c39a76', green: '#8fb08a', blue: '#7fa8d8', red: '#d9634f', glow: '#ffdf9a', line: '#22303b', wall: '#dde3e1', wallLine: '#c9d2d3', num: '#8d9ea8', win: '#f8fbfb', hemi: 3.3, key: 1.3, spot: 50, cone: 0.16, coneCol: '#ffd986', water: '#9cc9e6', dye: '#1f63b5' }
  };

  function create(opt) {
    T = window.THREE;
    var box = opt.container, N = opt.stations.length;
    var renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
    var cv = renderer.domElement; cv.setAttribute('role', 'img');
    cv.setAttribute('aria-label', '3D machine shop with an overhead crane above ' + N + ' stations. Use the pendant or the station list in the header to travel.');
    box.appendChild(cv);
    var scene = new T.Scene(), cam = new T.PerspectiveCamera(34, 1, 0.5, 120);
    scene.fog = new T.Fog(0, 17, 46);

    var M = {};
    ['body', 'dark', 'paint', 'pale', 'white', 'wood', 'green', 'blue', 'red'].forEach(function (n) { M[n] = new T.MeshLambertMaterial({ polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }); });
    M.glow = new T.MeshBasicMaterial();
    M.glass = new T.MeshLambertMaterial({ transparent: true, opacity: 0.16, depthWrite: false });
    M.water = new T.MeshLambertMaterial({ transparent: true, opacity: 0.42, depthWrite: false });
    M.line = new T.LineBasicMaterial(); M.dye = new T.LineBasicMaterial();
    M.wall = new T.MeshLambertMaterial(); M.floor = new T.MeshLambertMaterial(); M.wallLine = new T.LineBasicMaterial();
    M.win = new T.MeshBasicMaterial(); M.stripe = new T.MeshLambertMaterial({ polygonOffset: true, polygonOffsetFactor: -1 });

    var hemi = new T.HemisphereLight('#dfeaf5', '#3a3026', 1), key = new T.DirectionalLight('#cfe0f2', 1); key.position.set(-6, 10, 12);
    var spot = new T.SpotLight('#ffc873', 100, 16, 0.5, 0.55, 1.8);
    spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); spot.shadow.bias = -0.002; spot.shadow.camera.near = 1; spot.shadow.camera.far = 12;
    scene.add(hemi, key, spot, spot.target);

    /* building */
    var W0 = -14, W1 = (N - 1) * SP + 14, WL = W1 - W0, WC = (W0 + W1) / 2;
    var floor = new T.Mesh(new T.PlaneGeometry(WL + 40, 40), M.floor); floor.rotation.x = -Math.PI / 2; floor.position.set(WC, 0, 8); floor.receiveShadow = true; scene.add(floor);
    var wall = new T.Mesh(new T.PlaneGeometry(WL + 40, 14), M.wall); wall.position.set(WC, 7, -4.6); wall.receiveShadow = true; scene.add(wall);
    var wl = new Kit(M), ribs = [];
    for (var rx = W0; rx < W1; rx += 0.8) ribs.push([[rx, 0, -4.56], [rx, 5.0, -4.56]]);
    ribs.forEach(function (r) { wl.wire(r); });
    for (var fz = -3; fz < 9; fz += 3) wl.wire([[W0, 0.012, fz], [W1, 0.012, fz]]);
    for (var fx = W0; fx < W1; fx += SP / 2) wl.wire([[fx, 0.012, -4.5], [fx, 0.012, 9]]);
    scene.add(wl.done(M.wallLine));
    var str = new Kit(M);
    for (var sx = W0; sx < W1; sx += 2.2) str.add(new T.BoxGeometry(1.5, 0.012, 0.13), 'stripe', sx, 0.008, 2.55, 0, 0, 0, false);
    scene.add(str.done());
    var cols = new Kit(M);
    for (var c = -1; c < N; c++) {
      var ccx = c * SP + SP / 2;
      cols.box(0.5, 11, 0.09, ccx, 5.5, -3.8).box(0.5, 11, 0.09, ccx, 5.5, -4.3).box(0.09, 11, 0.44, ccx, 5.5, -4.05).box(0.9, 0.16, 0.9, ccx, 0.08, -4.05).box(0.3, 0.16, 4.2, ccx, 9.1, -1.95);
      cols.add(new T.BoxGeometry(SP - 1.0, 2.6, 0.04), 'win', ccx + SP / 2, 6.9, -4.55);
      for (var mu = 1; mu < 6; mu++) cols.wire([[ccx + 0.5 + mu * (SP - 1) / 6, 5.6, -4.5], [ccx + 0.5 + mu * (SP - 1) / 6, 8.2, -4.5]]);
      cols.wire([[ccx + 0.5, 6.9, -4.5], [ccx + SP - 0.5, 6.9, -4.5]]);
    }
    scene.add(cols.done(M.wallLine));

    /* stencilled numbers and names on the wall */
    var numMats = [];
    function paintNumbers() {
      opt.stations.forEach(function (s, i) {
        var cvs = document.createElement('canvas'); cvs.width = 512; cvs.height = 300;
        var g = cvs.getContext('2d'); g.fillStyle = '#fff'; g.textAlign = 'center';
        g.font = '700 230px "Barlow Condensed", "Arial Narrow", sans-serif'; g.fillText((i < 9 ? '0' : '') + (i + 1), 256, 190);
        g.globalCompositeOperation = 'destination-out'; g.fillRect(0, 98, 512, 5); g.fillRect(254, 0, 4, 200); g.globalCompositeOperation = 'source-over';
        g.font = '600 62px "Barlow Condensed", "Arial Narrow", sans-serif'; g.fillText(String(s.station).toUpperCase(), 256, 268);
        var tx = new T.CanvasTexture(cvs); tx.anisotropy = 4;
        var m = new T.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, color: PAL[theme].num });
        var p = new T.Mesh(new T.PlaneGeometry(3.6, 2.11), m); p.position.set(i * SP + 1.75, 4.15, -4.5); scene.add(p); numMats.push(m);
      });
      dirty = true;
    }

    /* runway girder */
    var gd = new Kit(M), g0 = -4.6, g1 = (N - 1) * SP + 4.6, gl = g1 - g0, gc = (g0 + g1) / 2;
    [-0.42, 0.42].forEach(function (z) { gd.box(gl, 0.14, 0.2, gc, BEAM + 0.95, z).box(gl, 0.16, 0.2, gc, BEAM, z); });
    for (var tx0 = g0; tx0 < g1 - 0.5; tx0 += 1.15) [-0.42, 0.42].forEach(function (z) { gd.box(0.06, 1.02, 0.06, tx0 + 0.29, BEAM + 0.47, z, 'body', -0.55).box(0.06, 1.02, 0.06, tx0 + 0.86, BEAM + 0.47, z, 'body', 0.55); });
    for (var h = 0; h < 4; h++) { gd.box(0.22, 1.12, 1.1, g0 + 0.1 + h * 0.22, BEAM + 0.47, 0, h % 2 ? 'dark' : 'paint').box(0.22, 1.12, 1.1, g1 - 0.1 - h * 0.22, BEAM + 0.47, 0, h % 2 ? 'dark' : 'paint'); }
    scene.add(gd.done());

    /* trolley, ropes, hook */
    var tk = new Kit(M);
    tk.box(2.0, 0.34, 1.25, 0, BEAM - 0.36, 0, 'paint'); [-0.7, 0.7].forEach(function (x) { [-0.42, 0.42].forEach(function (z) { tk.cyl(0.14, 0.16, x, BEAM - 0.14, z, 'dark', 'z'); }); });
    tk.cyl(0.2, 0.55, -0.72, BEAM - 0.66, 0.2, 'dark', 'x').box(0.34, 0.4, 0.5, -0.32, BEAM - 0.68, 0.2, 'body').box(0.1, 0.5, 0.9, 0.82, BEAM - 0.7, 0, 'body');
    var trolley = tk.done(); scene.add(trolley);
    var dk = new Kit(M); dk.cyl(0.25, 0.85, 0, 0, 0, 'body', 'x'); for (var dg = -3; dg <= 3; dg++) dk.add(new T.TorusGeometry(0.255, 0.018, 5, 20), 'dark', dg * 0.11, 0, 0, 0, Math.PI / 2, 0, false); dk.box(0.9, 0.05, 0.05, 0, 0.25, 0, 'paint');
    var drum = dk.done(); drum.position.set(0.32, BEAM - 0.7, 0); trolley.add(drum);
    var pivot = new T.Group(); pivot.position.y = PIVOT; trolley.add(pivot);
    var rk = new Kit(M); [-0.13, 0.13].forEach(function (x) { rk.add(new T.CylinderGeometry(0.02, 0.02, 1, 6), 'pale', x, -0.5, 0, 0, 0, 0, false); }); var ropes = rk.done(); pivot.add(ropes);
    var hk = new Kit(M);
    hk.box(0.52, 0.44, 0.36, 0, -0.22, 0, 'paint').cyl(0.15, 0.4, 0, -0.2, 0, 'dark', 'z').cyl(0.06, 0.16, 0, -0.5, 0, 'body');
    var hc = new T.CatmullRomCurve3([[0, -0.5], [0.01, -0.62], [0.17, -0.72], [0.23, -0.88], [0.13, -1.04], [-0.04, -1.08], [-0.2, -0.99], [-0.24, -0.86]].map(function (p) { return new T.Vector3(p[0], p[1], 0); }));
    hk.add(new T.TubeGeometry(hc, 30, 0.055, 8), 'paint', 0, 0, 0, 0, 0, 0, false);
    var hook = hk.done(); pivot.add(hook);

    /* work light cone and dust */
    var coneGeo = new T.CylinderGeometry(0.35, 3.0, 6.3, 40, 1, true), cc = [], cp = coneGeo.attributes.position;
    for (var v = 0; v < cp.count; v++) { var b = (cp.getY(v) + 3.15) / 6.3; cc.push(b, b, b); }
    coneGeo.setAttribute('color', new T.Float32BufferAttribute(cc, 3));
    var coneMat = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide, fog: false });
    var cone = new T.Mesh(coneGeo, coneMat); cone.position.y = 3.2; trolley.add(cone);
    var dn = 160, dp = new Float32Array(dn * 3), ds = []; for (var q = 0; q < dn; q++) { dp[q * 3] = (Math.random() - 0.5) * 5; dp[q * 3 + 1] = Math.random() * 6; dp[q * 3 + 2] = (Math.random() - 0.5) * 4; ds.push(0.05 + Math.random() * 0.12); }
    var dustGeo = new T.BufferGeometry(); dustGeo.setAttribute('position', new T.BufferAttribute(dp, 3));
    var dustMat = new T.PointsMaterial({ size: 0.035, transparent: true, opacity: 0.5, depthWrite: false }); var dust = new T.Points(dustGeo, dustMat); trolley.add(dust);

    /* stations */
    var hits = [], sts = opt.stations.map(function (s, i) {
      var root = new T.Group(); root.position.x = i * SP; scene.add(root);
      var lineMat = new T.LineBasicMaterial(), inner = new T.Group(); root.add(inner);
      function sub() { var k = new Kit(M); k.line = lineMat; k.blue = M.dye; inner.add(k.group); return k; }
      var main = sub(), fn = MACHINES[s.machine] || MACHINES.crate, r = fn(main, sub, { root: inner });
      main.done(lineMat);
      var hit = new T.Mesh(new T.BoxGeometry(5.2, r.top + 0.6, 2.8), new T.MeshBasicMaterial({ visible: false })); hit.position.set(i * SP, r.top / 2, 0); hit.userData.i = i; scene.add(hit); hits.push(hit);
      return { root: root, line: lineMat, top: r.top, tick: r.tick, t: 0, glow: 0 };
    });

    /* theme */
    var theme = 'dark', dirty = true, cLine = new T.Color(), cOn = new T.Color();
    function setTheme(t) {
      theme = t === 'light' ? 'light' : 'dark'; var p = PAL[theme];
      ['body', 'dark', 'paint', 'pale', 'white', 'wood', 'green', 'blue', 'red', 'glow', 'water', 'line', 'wall', 'wallLine', 'win'].forEach(function (n) { M[n].color.set(p[n]); });
      M.glass.color.set(theme === 'light' ? '#8fb6cc' : '#bfe0f5'); M.dye.color.set(p.dye); M.stripe.color.set(p.paint); M.floor.color.set(theme === 'light' ? '#dfe4e2' : '#252e37');
      scene.background = new T.Color(p.bg); scene.fog.color.set(p.bg);
      hemi.intensity = p.hemi; key.intensity = p.key; spot.intensity = p.spot;
      coneMat.color.set(p.coneCol); coneMat.opacity = p.cone; coneMat.blending = theme === 'light' ? T.NormalBlending : T.AdditiveBlending; coneMat.needsUpdate = true;
      dust.visible = theme === 'dark'; dustMat.color.set('#ffdca0');
      cLine.set(p.line); cOn.set(theme === 'light' ? '#b57f00' : '#ffd34d'); numMats.forEach(function (m) { m.color.set(p.num); });
      dirty = true;
    }

    /* view */
    var vw = 1, vh = 1, narrow = false;
    function resize() {
      vw = box.clientWidth || 1; vh = box.clientHeight || 1; narrow = vw < 860;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, narrow ? 1.75 : 2)); renderer.setSize(vw, vh);
      cam.aspect = vw / vh;
      /* slide the picture so the active machine clears the nameplate */
      if (narrow) cam.setViewOffset(vw, vh, 0, -vh * 0.2, vw, vh); else cam.setViewOffset(vw, vh, -vw * 0.17, -vh * 0.03, vw, vh);
      cam.updateProjectionMatrix(); dirty = true;
    }

    /* pointer: look around, hover, click */
    var ray = new T.Raycaster(), pt = new T.Vector2(), px = 0, py = 0, drag = null, yaw = 0, yawT = 0, over = -1;
    function hitAt(e) { var r = cv.getBoundingClientRect(); pt.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); ray.setFromCamera(pt, cam); var h = ray.intersectObjects(hits)[0]; return h ? h.object.userData.i : -1; }
    cv.style.touchAction = 'pan-y';
    cv.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, y: e.clientY, yaw: yawT, moved: false }; });
    window.addEventListener('pointermove', function (e) {
      px = e.clientX / window.innerWidth - 0.5; py = e.clientY / window.innerHeight - 0.5;
      if (drag) { var dx = e.clientX - drag.x; if (Math.abs(dx) > 5) drag.moved = true; if (drag.moved) { yawT = Math.max(-0.75, Math.min(0.75, drag.yaw - dx * 0.0035)); dirty = true; } }
    });
    window.addEventListener('pointerup', function (e) { if (drag && !drag.moved && e.target === cv && Math.abs(e.clientY - drag.y) < 8) { var i = hitAt(e); if (i >= 0) opt.onPick(i); } drag = null; });
    window.addEventListener('pointercancel', function () { drag = null; });
    cv.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse' && !drag) { var i = hitAt(e); if (i !== over) { over = i; cv.style.cursor = i >= 0 ? 'pointer' : 'grab'; dirty = true; } } });
    cv.addEventListener('pointerleave', function () { over = -1; dirty = true; });

    /* frame. s: x (station units), drop 0..1, i, landed, motion */
    var sway = 0, swayV = 0, lx = null, lv = 0, camX = null, dist = 0, intro = 0, last = null, sideX = 0;
    function frame(s, dt) {
      dt = Math.min(0.05, dt || 0.016);
      var X = s.x * SP, moving = last === null || Math.abs(last.x - s.x) > 1e-4 || Math.abs(last.drop - s.drop) > 1e-4 || last.landed !== s.landed || last.i !== s.i;
      if (!s.motion && !moving && !dirty) return;
      last = { x: s.x, drop: s.drop, landed: s.landed, i: s.i };
      var st = sts[s.i], low = Math.min(PIVOT - 0.5, st.top + HOOKH + 0.12), blockY = (PIVOT - 0.35) + (low - (PIVOT - 0.35)) * s.drop;
      trolley.position.x = X;
      /* the load is a pendulum driven by the trolley's acceleration */
      var L = Math.max(0.6, PIVOT - blockY + 1.1), vel = lx === null ? 0 : (X - lx) / dt; lx = X;
      if (s.motion) {
        var acc = Math.max(-26, Math.min(26, (vel - lv) / dt)); lv = vel;
        for (var n = 0; n < 4; n++) { var hstep = dt / 4; swayV += (-9.81 / L * Math.sin(sway) - acc * 0.42 / L * Math.cos(sway) - (s.landed ? 3.2 : 0.9) * swayV) * hstep; sway += swayV * hstep; }
        sway = Math.max(-0.5, Math.min(0.5, sway));
      } else { sway = swayV = lv = 0; }
      pivot.rotation.z = sway;
      ropes.scale.y = PIVOT - blockY; hook.position.y = blockY - PIVOT; drum.rotation.x = blockY * 4;
      spot.position.set(X, PIVOT + 0.1, 1.1); spot.target.position.set(X, 0, 0);

      sts.forEach(function (o, i) {
        var on = i === s.i && s.landed, g = on ? 1 : i === over ? 0.55 : 0; o.glow += (g - o.glow) * (s.motion ? Math.min(1, dt * 9) : 1);
        o.line.color.copy(cLine).lerp(cOn, o.glow);
        if (o.tick && s.motion && Math.abs(i - s.x) < 2.2) { o.t += dt * (0.25 + 0.75 * o.glow); o.tick(o.t); }
        o.root.visible = Math.abs(i * SP - (camX === null ? X : camX)) < 40;
      });
      if (dust.visible && s.motion) { for (var d = 0; d < dn; d++) { dp[d * 3 + 1] -= ds[d] * dt; dp[d * 3] += Math.sin(dp[d * 3 + 1] * 2 + d) * 0.0015; if (dp[d * 3 + 1] < 0) dp[d * 3 + 1] = 6; } dustGeo.attributes.position.needsUpdate = true; }

      /* camera */
      intro = s.motion ? Math.min(1, intro + dt / 2.6) : 1; var e = 1 - Math.pow(1 - intro, 3);
      var k = s.motion ? 1 - Math.exp(-dt * 3.2) : 1, base = (narrow ? 18.5 : 17.6) * Math.max(1, (narrow ? 0.62 : 1.45) / cam.aspect);
      if (camX === null) camX = X; camX += (X - camX) * k;
      var wantD = base * (s.landed ? 0.93 : 1.06) + (1 - e) * 16; dist = dist ? dist + (wantD - dist) * k : wantD;
      if (!drag) yawT *= s.motion ? Math.exp(-dt * 0.35) : 1; yaw += (yawT + (s.motion ? px * 0.16 : 0) - yaw) * (s.motion ? Math.min(1, dt * 5) : 1);
      sideX += ((s.motion ? py : 0) - sideX) * Math.min(1, dt * 4);
      var ang = yaw + 0.1;
      cam.position.set(camX + Math.sin(ang) * dist, 4.5 + sideX * 0.9 + (1 - e) * 2.5, Math.cos(ang) * dist);
      cam.lookAt(camX, 3.95, 0);
      renderer.render(scene, cam); dirty = false;
    }

    setTheme(opt.theme); resize();
    var ready = document.fonts && document.fonts.load ? Promise.all([document.fonts.load('700 200px "Barlow Condensed"'), document.fonts.load('600 60px "Barlow Condensed"')]) : Promise.resolve();
    ready.then(paintNumbers, paintNumbers);
    return { frame: frame, resize: resize, setTheme: setTheme, canvas: cv, dispose: function () { renderer.dispose(); cv.remove(); } };
  }

  window.Bay3D = { create: create, machines: Object.keys(MACHINES) };
})();
