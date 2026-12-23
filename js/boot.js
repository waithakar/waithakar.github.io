/* Runs before the page paints: remembers the lights, and picks the 3D or flat view. */
(function () {
  'use strict';
  var root = document.documentElement;
  function saved(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  var t = saved('bay-theme');
  if (t === 'light' || t === 'dark') root.dataset.theme = t;
  try {
    var gl = document.createElement('canvas').getContext('webgl2'), c = navigator.connection;
    if (gl) root.dataset.gl = 'on';
    if (gl && !(c && c.saveData) && saved('bay-view') !== '2d') root.dataset.view = '3d';
    if (gl && gl.getExtension('WEBGL_lose_context')) gl.getExtension('WEBGL_lose_context').loseContext();
  } catch (e) {}
})();
