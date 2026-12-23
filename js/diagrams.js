/*
  Engineering drawings for the project sections, redrawn as vector art so they stay sharp
  and follow the page colors. A station shows them by listing names in diagrams: [...] in content.js.
  Drawing area is 420 x 300. Classes: k ink, t thin, d blue, f force, y yellow fill, p part fill.
*/
(function () {
  'use strict';
  function line(c, x1, y1, x2, y2, head) { return '<path class="' + c + '" d="M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2 + '"/>' + (head === false ? '' : tip(c, x1, y1, x2, y2)); }
  function tip(c, x1, y1, x2, y2) { return '<path class="h ' + c + '" d="M0 0L-10 4.2V-4.2Z" transform="translate(' + x2 + ' ' + y2 + ') rotate(' + (Math.atan2(y2 - y1, x2 - x1) * 57.2958).toFixed(1) + ')"/>'; }
  function txt(x, y, s, cls) { return '<text x="' + x + '" y="' + y + '"' + (cls ? ' class="' + cls + '"' : '') + '>' + s + '</text>'; }
  function box(x, y, w, h, s, cls) { return '<rect class="' + (cls || 'p') + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="3"/>' + txt(x + w / 2, y + h / 2 + 4.5, s, 'm' + (cls === 'y' ? ' on' : '')); }
  function dia(x, y, w, h, s) { return '<path class="p" d="M' + (x - w) + ' ' + y + 'L' + x + ' ' + (y - h) + 'L' + (x + w) + ' ' + y + 'L' + x + ' ' + (y + h) + 'Z"/>' + txt(x, y + 4.5, s, 'm'); }
  function path(c, d) { return '<path class="' + c + '" d="' + d + '"/>'; }

  var D = {};

  D.mission = ['How the robot decides what to do next',
    box(120, 16, 120, 30, 'Slow spin scan') + dia(180, 96, 62, 28, 'New cube?') + dia(180, 178, 62, 28, 'Lookout left?') + box(120, 238, 120, 30, 'Drive home', 'y') +
    box(8, 163, 84, 30, 'Next lookout') +
    ['1  Aim at the tag', '2  Line up square', '3  Sonar in, grab', '4  Carry past wall', '5  Tip it twice', '6  Mark tag done'].map(function (s, i) { return box(278, 16 + i * 40, 134, 28, s); }).join('') +
    line('k', 180, 46, 180, 67) + line('k', 180, 124, 180, 149) + line('k', 180, 206, 180, 237) + line('k', 118, 178, 93, 178) +
    path('k', 'M50 163V36H119') + tip('k', 100, 36, 119, 36) + path('k', 'M242 96H260V30H277') + tip('k', 260, 30, 277, 30) +
    [0, 1, 2, 3, 4].map(function (i) { return line('k', 345, 44 + i * 40, 345, 55 + i * 40); }).join('') +
    path('t', 'M345 244V286H2V26H119') + tip('t', 100, 26, 119, 26) +
    txt(236, 118, 'yes') + txt(186, 141, 'no') + txt(186, 226, 'no') + txt(95, 170, 'yes') + txt(172, 281, 'then scan again from the same spot', 'c m'),
    'Every cube goes through the same six steps, then the scan picks up where it left off. The robot drives home only after all four lookouts come up empty.'];

  D.search = ['Four lookouts cover the whole pen',
    [[70, 212], [170, 212], [170, 112], [70, 112]].map(function (p) { return '<circle class="d dash" cx="' + p[0] + '" cy="' + p[1] + '" r="70.7"/>'; }).join('') +
    '<rect class="k" x="20" y="62" width="200" height="200"/>' + path('t', 'M120 62V262M20 162H220') +
    path('p', 'M20 262V214A48 48 0 0 1 68 262Z') +
    line('k', 24, 258, 63, 219) + line('k', 77, 212, 161, 212) + line('k', 170, 205, 170, 121) + line('k', 163, 112, 79, 112) + path('k dash', 'M68 119L26 250') + tip('k', 68, 119, 26, 250) +
    [[70, 212, 'L1'], [170, 212, 'L2'], [170, 112, 'L3'], [70, 112, 'L4']].map(function (p) { return '<circle class="y" cx="' + p[0] + '" cy="' + p[1] + '" r="6"/>' + txt(p[0] + 9, p[1] - 9, p[2], 'b'); }).join('') +
    txt(20, 297, 'start') + txt(220, 297, '150 cm', 'e') +
    txt(262, 92, 'Farthest point', 'b') + txt(262, 110, '53 cm from a lookout') + txt(262, 142, 'Camera range', 'b') + txt(262, 160, 'about 60 cm') + txt(262, 192, 'Scan', 'b') + txt(262, 210, '31&deg;/s, one look') + txt(262, 227, 'every 3&deg;'),
    'The pen splits into quarters with a lookout in the middle of each. Every corner of a quarter is within camera range of its lookout, so no spot goes unseen.'];

  D.align = ['Lining up on a rotated cube',
    path('t dash', 'M72 150H298') + line('d', 68, 141, 129, 53) + path('d dash', 'M134 54V238') + tip('d', 134, 54, 134, 240) + path('t', 'M140 46L303 140M140 254L303 160') +
    '<g transform="rotate(30 320 150)"><rect class="p" x="303" y="133" width="34" height="34"/><path class="d w" d="M303 134V166"/></g>' +
    '<circle class="k bg" cx="62" cy="150" r="9"/><circle class="y" cx="134" cy="43" r="7"/><circle class="k bg" cx="134" cy="254" r="7"/>' +
    txt(20, 180, 'after aiming') + txt(148, 32, 'Try this side first', 'b') + txt(148, 280, 'Only if the tilt did not drop') + txt(342, 122, 'tag side') + txt(206, 143, '53.75 cm away') + txt(262, 113, '+a') + txt(262, 200, '&minus;a') +
    '<rect class="d" x="336" y="212" width="26" height="26"/><rect class="d" x="382" y="212" width="16" height="26"/>' + txt(349, 256, 'square', 'm') + txt(393, 256, 'tilted', 'm'),
    'A tilted tag looks narrow, but it looks equally narrow from either side. The robot tries one side, measures again, and switches only if the tilt did not drop.'];

  D.tip = ['Tipping the cube without spinning it in the air',
    path('k', 'M20 240H400') + path('t', 'M160 240V130H270V240') +
    '<g transform="rotate(20 270 240)"><rect class="p" x="160" y="130" width="110" height="110"/><path class="y s" d="M158 243h42v5h-42z"/></g>' +
    '<circle class="ink" cx="237" cy="169.5" r="3.5"/><circle class="ink" cx="270" cy="240" r="4.5"/>' +
    line('f', 237, 170, 237, 216) + line('f', 178, 288, 178, 220) + line('f', 270, 286, 270, 248) +
    txt(186, 284, 'ledge lift') + txt(279, 284, 'floor') + txt(245, 208, 'W', 'b') + txt(229, 162, 'center', 'e') + txt(280, 232, 'pivot') + txt(202, 236, '20&deg;', '') +
    txt(318, 40, 'Past 45&deg;', 'b') + txt(318, 58, 'the center is past') + txt(318, 75, 'the pivot, and') + txt(318, 92, 'gravity finishes') + txt(318, 170, 'Lift needed', 'b') + txt(318, 188, '0.25 to 0.39 N'),
    'Ledges raise one edge while the far bottom edge stays on the floor as a pivot. Two tips turn the cube upside down. The lift force is an estimate for a 50 g cube.'];

  D.spool = ['Sizing the lift motor',
    path('k', 'M60 84H92M288 84H320') + '<circle class="k bg" cx="52" cy="84" r="9"/><circle class="k bg" cx="328" cy="84" r="9"/>' + path('k', 'M36 106H68M312 106H344M46 92L40 106M58 92L64 106M322 92L316 106M334 92L340 106') +
    '<rect class="p" x="92" y="56" width="12" height="56" rx="3"/><rect class="p" x="276" y="56" width="12" height="56" rx="3"/><rect class="p" x="104" y="66" width="172" height="36"/>' +
    [118, 124, 130, 136, 142, 238, 244, 250, 256, 262].map(function (x) { return path('t', 'M' + x + ' 66L' + (x + 3) + ' 102'); }).join('') +
    line('f', 130, 196, 130, 140) + line('f', 250, 196, 250, 140) + path('k', 'M130 140V102M250 140V102') +
    '<rect class="p" x="100" y="196" width="180" height="28"/>' + txt(190, 215, 'Carriage and cube, 150 g', 'm') + line('f', 190, 224, 190, 278) +
    txt(138, 160, 'T', 'b') + txt(242, 160, 'T', 'b e') + txt(200, 270, 'W = 1.47 N') + txt(190, 160, '0.74 N each', 'm') + txt(190, 46, 'spool, 8 mm radius', 'm') +
    txt(306, 150, 'Needs', 'b') + txt(306, 168, '11.8 mN&middot;m') + txt(306, 200, 'Motor rated', 'b') + txt(306, 218, '34.3 mN&middot;m'),
    'Two strings share the load, but their torques add at the spool. The motor has about 2.9 times the ideal torque on a bare spool, before friction. 150 g is the design mass, not a scale reading.'];

  D.grip = ['How hard the jaws have to squeeze',
    '<rect class="p" x="150" y="66" width="104" height="104"/>' + txt(202, 122, 'Cube, 50 g', 'm') +
    path('p', 'M58 58H90L104 74V162L90 178H58') + path('p', 'M346 58H314L300 74V162L314 178H346') + txt(80, 122, 'Jaw', 'm') + txt(324, 122, 'Jaw', 'm') +
    line('f', 106, 142, 148, 142) + line('f', 298, 142, 256, 142) + line('f', 142, 112, 142, 62) + line('f', 262, 112, 262, 62) + line('f', 202, 148, 202, 204) +
    txt(127, 160, 'N', 'm b') + txt(277, 160, 'N', 'm b') + txt(142, 50, 'friction', 'm') + txt(262, 50, 'friction', 'm') + txt(212, 200, 'W = 0.49 N') +
    path('k', 'M70 250H336M70 262H336' ) + [74, 88, 102, 116, 130, 144, 158, 172, 220, 234, 248, 262, 276, 290, 304, 318].map(function (x) { return path('k', 'M' + x + ' 250l2.500 -7h5l2.500 7'); }).join('') +
    '<circle class="p" cx="203" cy="240" r="15"/><circle class="k bg" cx="203" cy="240" r="4"/>' + line('d', 120, 230, 78, 230) + line('d', 290, 230, 332, 230) + txt(203, 284, 'One pinion moves both racks', 'm') +
    txt(362, 96, 'N &ge;', 'b') + txt(362, 114, '0.82 N') + txt(362, 131, 'a side'),
    'Friction on two faces has to hold the weight, so each jaw needs at least 0.82 N at an assumed friction coefficient of 0.30. The servo target doubles that.'];

  window.Diagrams = {
    names: Object.keys(D),
    title: function (k) { return D[k][0]; }, caption: function (k) { return D[k][2]; },
    svg: function (k) { return '<svg class="dg" viewBox="-4 0 428 300" role="img" aria-label="' + D[k][0] + '">' + D[k][1] + '</svg>'; }
  };
})();
