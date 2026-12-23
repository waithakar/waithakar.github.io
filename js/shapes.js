/*
  Shapes shared by the 3D shop and the labs. Plain point lists, no drawing code.
*/
(function () {
  'use strict';

  /* Spur gear outline. m = module, z = teeth, phase = angle of the first tooth.
     internal = true gives the tooth form of a ring gear (teeth point inward). */
  function gear(z, m, internal) {
    var pts = [], rp = z * m / 2, pitch = 2 * Math.PI / z;
    var tip = internal ? rp - 0.95 * m : rp + 0.95 * m, root = internal ? rp + 1.2 * m : rp - 1.2 * m;
    for (var i = 0; i < z; i++) {
      var a = i * pitch;
      [[-0.30, root], [-0.245, rp], [-0.13, tip], [0.13, tip], [0.245, rp], [0.30, root]].forEach(function (p) {
        pts.push([p[1] * Math.cos(a + p[0] * pitch), p[1] * Math.sin(a + p[0] * pitch)]);
      });
    }
    return pts;
  }

  /* Planet spin angle that keeps its teeth in mesh with the sun.
     S, P = teeth on sun and planet; sun = sun angle; dir = direction of the planet from the center. */
  function planetAngle(S, P, sun, dir) { return dir + Math.PI - Math.PI / P + (S / P) * (dir - sun); }

  /* Lift hook, inches. The load line is x = 0, pins sit at y = +2 and y = -2,
     and the inner edge is 1 in from the load line at mid height, as in the hand calculation. */
  function hookSection(y, h) {
    var u = Math.min(1, Math.abs(y) / 2), k = 1 - u * u;
    var inner = 1.32 * k - 0.32;
    return { inner: inner, t: h * (0.6 + 0.4 * k) };
  }
  function hookOutline(h) {
    var out = [], inn = [], n = 40;
    for (var i = 0; i <= n; i++) {
      var y = 2 - 4 * i / n, s = hookSection(y, h);
      out.push([s.inner + s.t, y]);
      inn.push([s.inner, y]);
    }
    var tip = [];
    for (var a = 0; a <= 12; a++) {
      var th = Math.PI * a / 12;
      tip.push([0.02 + (0.30 + h * 0.3) * Math.cos(th) - 0.05, -2 - (0.30 + h * 0.25) * Math.sin(th)]);
    }
    var cradle = [];
    for (var c = 0; c <= 8; c++) {
      var tc = Math.PI * (1 - c / 8);
      cradle.push([-0.08 + 0.2 * Math.cos(tc), -1.88 - 0.2 * Math.sin(tc)]);
    }
    return out.slice(0, -1).concat(tip, cradle, inn.slice(0, -2).reverse());
  }

  window.Shapes = { gear: gear, planetAngle: planetAngle, hookSection: hookSection, hookOutline: hookOutline };
})();
