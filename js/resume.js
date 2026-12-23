/* Lays out resume.html from the "sheet" block in content.js. */
(function () {
  var D = window.SITE, S = D.sheet;
  function bare(u) { return u.replace(/^https?:\/\/(www\.)?/, ''); }
  function ul(a) { return a && a.length ? '<ul>' + a.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' : ''; }
  function rows(a) {
    return a.map(function (r) {
      var body = typeof r[2] === 'string' ? (r[2] ? '<p>' + r[2] + '</p>' : '') : ul(r[2]);
      return '<div class="row"><strong>' + r[0] + '</strong><span>' + r[1] + '</span></div>' + body;
    }).join('');
  }
  var contact = [S.place, '<a href="mailto:' + D.email + '">' + D.email + '</a>']
    .concat(D.links.map(function (l) { return '<a href="' + l.url + '">' + bare(l.url) + '</a>'; }))
    .concat(['<a href="https://waithakar.github.io">waithakar.github.io</a>']);
  document.getElementById('sheet').innerHTML =
    '<h1>' + D.name + '</h1><p class="sub">' + S.headline + '</p><p class="contact">' + contact.join(' | ') + '</p>' +
    '<h2>Summary</h2><p>' + S.summary + '</p>' +
    '<h2>Education</h2>' + rows(S.education) +
    '<h2>Projects</h2>' + rows(S.projects) +
    '<h2>Work Experience</h2>' + rows(S.work) +
    '<h2>Skills</h2>' + S.skills.map(function (k) { return '<p><strong>' + k[0] + ':</strong> ' + k[1] + '</p>'; }).join('');
})();
