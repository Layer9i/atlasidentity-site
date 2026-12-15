// The cities come from the service, the same list the apps use, so a new city
// shows here by itself (owner, 2026-12-14). No count and no list is written in
// a page. If the service cannot be reached, the page keeps its general words.
(function () {
  var words = document.querySelectorAll('[data-cities]'), lists = document.querySelectorAll('[data-city-list]');
  if (!words.length && !lists.length) return;
  fetch('https://identity.layer9i.com/v1/places', { credentials: 'omit' }).then(function (r) {
    if (!r.ok) throw new Error(r.status);
    return r.json();
  }).then(function (body) {
    var byCountry = {}, names = [];
    body.places.forEach(function (p) {
      if (!p.available || !p.egress || !p.expected_country) return;   // not a city: "Your own connection"
      names.push(p.name);
      (byCountry[p.expected_country] = byCountry[p.expected_country] || []).push(p.name);
    });
    if (!names.length) return;
    var text = names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1] : names[0];
    words.forEach(function (el) { el.textContent = text; });
    var label = new Intl.DisplayNames(['en'], { type: 'region' });
    lists.forEach(function (box) {
      box.textContent = '';
      Object.keys(byCountry).forEach(function (code) {
        var group = document.createElement('div'), h = document.createElement('h3'), ul = document.createElement('ul');
        h.textContent = label.of(code);
        byCountry[code].forEach(function (n) { var li = document.createElement('li'); li.textContent = n; ul.appendChild(li); });
        group.append(h, ul); box.appendChild(group);
      });
    });
  }).catch(function () { /* the general words stay */ });
})();
