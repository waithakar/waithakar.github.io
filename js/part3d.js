/*
  The 3D part viewer. A station gets one by setting part: "name" in content.js.
  Drag sideways to turn the part. It only draws when something changes.

  To add a part: write a function in PARTS that adds meshes to `body` and returns
  { views, toggles, reach }. Sizes are inches with the middle of the part at the origin.
*/
(function () {
  'use strict';
  var T;

  function mesh(geo, mat, x, y, z) { var m = new T.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); return m; }
  function edges(geo, mat) { return new T.LineSegments(new T.EdgesGeometry(geo, 24), mat); }

  var PARTS = {
    /* the final lift hook, as two 0.25 in plates */
    hook: function (body, m) {
      var pts = window.Shapes.hookFinal.map(function (p) { return new T.Vector3(p[0], p[1], 0); });
      var loop = new T.CatmullRomCurve3(pts, true, 'centripetal').getPoints(220);
      var CX = -0.67, CY = 2.01;
      var plates = [-1, 1].map(function (side) {
        var s = new T.Shape(loop.map(function (p) { return new T.Vector2(p.x, p.y); })), hole = [];
        for (var i = 0; i < 48; i++) hole.push(new T.Vector2(0.25 * Math.cos(-i / 48 * 6.28318), 0.25 * Math.sin(-i / 48 * 6.28318)));
        s.holes.push(new T.Path(hole));
        var g = new T.ExtrudeGeometry(s, { depth: 0.25, bevelEnabled: false }), p = new T.Group();
        p.add(mesh(g, m.metal), edges(g, m.line)); p.position.set(CX, CY, side < 0 ? -0.25 : 0); body.add(p); return p;
      });
      var load = new T.Group(); load.visible = false; body.add(load);
      [[0, 0], [0, -4]].forEach(function (c) {
        var pin = mesh(new T.CylinderGeometry(0.245, 0.245, 1.5, 40), m.pin, CX + c[0], CY + c[1], 0); pin.rotation.x = Math.PI / 2; load.add(pin);
      });
      function arrow(y, dir) {
        load.add(mesh(new T.CylinderGeometry(0.045, 0.045, 0.5, 16), m.force, CX, y + dir * 0.25, 0));
        var tip = mesh(new T.CylinderGeometry(0, 0.13, 0.3, 24), m.force, CX, y + dir * 0.65, 0); if (dir < 0) tip.rotation.x = Math.PI; load.add(tip);
      }
      arrow(CY + 0.55, 1); arrow(CY - 4.58, -1);
      return {
        reach: 3.75,
        views: [['Front', 0, 0], ['Edge', -Math.PI / 2, 0], ['Angle', -0.7, 0.3]],
        toggles: [
          ['Separate the plates', function (on) { plates[0].position.z = on ? -0.75 : -0.25; plates[1].position.z = on ? 0.5 : 0; }],
          ['Show pins and load', function (on) { load.visible = on; }]
        ]
      };
    }
  };

  function create(stage, name, label, motion) {
    T = window.THREE;
    var renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    var cv = renderer.domElement; cv.tabIndex = 0; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', label);
    var scene = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, 0.1, 100), body = new T.Group(); scene.add(body);
    scene.add(new T.HemisphereLight(0xdfeaf2, 0x26313a, 1.7));
    [[4, 6, 7, 2.6], [-6, 1, -5, 1.3]].forEach(function (l) { var d = new T.DirectionalLight(0xffffff, l[3]); d.position.set(l[0], l[1], l[2]); scene.add(d); });
    var part = PARTS[name](body, {
      metal: new T.MeshLambertMaterial({ color: 0x9fb0bc }), pin: new T.MeshLambertMaterial({ color: 0xf2c230 }),
      force: new T.MeshBasicMaterial({ color: 0xff7a6b }), line: new T.LineBasicMaterial({ color: 0x10171c })
    });
    var yaw = part.views[2][1], pitch = part.views[2][2], toY = yaw, toP = pitch, auto = true, vis = true, run = false, last = 0;

    function size() {
      var w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
      renderer.setSize(w, h); cam.aspect = w / h;
      cam.position.z = part.reach / Math.tan(cam.fov * Math.PI / 360) / Math.min(1, cam.aspect); cam.updateProjectionMatrix(); kick();
    }
    function draw(t) {
      var dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t;
      if (auto && motion()) toY += dt * 0.35;
      var k = motion() ? 1 - Math.exp(-dt * 9) : 1;
      yaw += (toY - yaw) * k; pitch += (toP - pitch) * k;
      body.rotation.set(pitch, yaw, 0, 'XYZ');
      renderer.render(scene, cam);
      if (vis && ((auto && motion()) || Math.abs(toY - yaw) + Math.abs(toP - pitch) > 0.0005)) requestAnimationFrame(draw); else run = false;
    }
    function kick() { if (!run && vis) { run = true; last = 0; requestAnimationFrame(draw); } }

    var grab = null;
    cv.addEventListener('pointerdown', function (e) { grab = [e.clientX, e.clientY, toY, toP]; auto = false; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', function (e) {
      if (!grab) return;
      toY = grab[2] + (e.clientX - grab[0]) * 0.011;
      toP = Math.max(-1.3, Math.min(1.3, grab[3] + (e.clientY - grab[1]) * 0.008)); kick();
    });
    ['pointerup', 'pointercancel'].forEach(function (n) { cv.addEventListener(n, function () { grab = null; }); });
    cv.addEventListener('keydown', function (e) {
      var d = { ArrowLeft: [-0.2, 0], ArrowRight: [0.2, 0], ArrowUp: [0, -0.15], ArrowDown: [0, 0.15] }[e.key];
      if (!d) return;
      e.preventDefault(); e.stopPropagation(); auto = false; toY += d[0]; toP = Math.max(-1.3, Math.min(1.3, toP + d[1])); kick();
    });
    window.addEventListener('resize', size);
    new IntersectionObserver(function (en) { vis = en[en.length - 1].isIntersecting; kick(); }).observe(stage);
    stage.appendChild(cv); size();
    return {
      canvas: cv, part: part, kick: kick,
      view: function (v) { auto = false; var turn = Math.PI * 2; toY = v[1] + Math.round((toY - v[1]) / turn) * turn; toP = v[2]; kick(); },
      dispose: function () { window.removeEventListener('resize', size); vis = false; renderer.dispose(); cv.remove(); }
    };
  }

  window.Part3D = { create: create, names: Object.keys(PARTS) };
})();
