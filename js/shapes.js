/*
  Shapes shared by the 3D shop, the labs, and the 3D part viewer. Plain point lists, no drawing code.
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

  /* Final lift hook, inches from the pin hole centre, read off the dimensioned drawing in the
     TME 341 report (R.53, R.47, R3.30, R2.63, R1.76, 0.50 hole, 5.07 tall). A closed loop of
     points to run a smooth curve through; good to about 0.02 in. */
  var HOOK_PX = [[337, 104], [348, 105], [355, 108], [366, 116], [379.5, 128], [391.5, 140], [401.5, 152], [410.5, 164], [417.5, 176], [429.5, 200], [439, 232], [444.2, 260], [445.5, 282], [444.2, 304], [439, 331], [431.5, 356], [418.5, 380], [400.5, 400], [384, 412], [367, 420], [354, 424.5], [339, 427], [329, 424.5], [321, 416], [317.4, 408], [316.4, 401], [318, 397], [320.5, 396], [323, 398], [327.5, 404], [333, 407.6], [340, 408.2], [347, 405], [356.5, 396], [369.5, 380], [380.5, 364], [388.5, 348], [394.5, 332], [399.3, 312], [402, 294], [402.4, 277], [400.5, 256], [396.3, 236], [389.5, 216], [381.5, 200], [373.5, 184], [364.5, 172], [355, 164], [346, 160], [337, 157.6], [328, 156], [321, 151], [315.5, 143], [313.4, 134], [314.4, 124], [318, 115.5], [324.5, 108], [330.5, 104.8]];
  var hookFinal = HOOK_PX.map(function (p) { return [(p[0] - 338) / 63.7, (137 - p[1]) / 63.7]; });

  window.Shapes = { gear: gear, planetAngle: planetAngle, hookSection: hookSection, hookOutline: hookOutline, hookFinal: hookFinal };
})();
