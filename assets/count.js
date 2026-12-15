// Daily totals only: one more visit, or one more press of a download or
// subscribe button. No cookie, no storage, no ID, no page address. What can be
// sent is fixed here and checked again by the server (atlas-identity-src/funnel.py).
(function () {
  if (navigator.globalPrivacyControl || navigator.doNotTrack === '1' || window.doNotTrack === '1') return;
  var URL_ = 'https://identity.layer9i.com/v1/count';
  function send(event, detail) {
    var body = JSON.stringify({ event: event, detail: detail });
    try {
      if (navigator.sendBeacon && navigator.sendBeacon(URL_, body)) return;
      fetch(URL_, { method: 'POST', body: body, keepalive: true, mode: 'no-cors', credentials: 'omit' }).catch(function () {});
    } catch (e) { /* counting never gets in the way */ }
  }
  // The kind of place a visit came from. The address itself is never sent.
  function source() {
    var tag = (/[?&]utm_medium=([a-z]+)/i.exec(location.search) || [])[1];
    tag = tag && tag.toLowerCase();
    if (tag === 'email' || tag === 'social') return tag;
    if (tag === 'cpc' || tag === 'paid' || tag === 'ad') return 'ad';
    var host = '';
    try { host = document.referrer ? new URL(document.referrer).hostname : ''; } catch (e) { return 'other'; }
    if (!host) return 'direct';
    if (/(^|\.)atlasidentity\.net$/.test(host)) return '';          // moving around this site is not a visit
    if (/(^|\.)(apps\.apple\.com|play\.google\.com)$/.test(host)) return 'store';
    if (/(^|\.)(google\.[a-z.]+|bing\.com|duckduckgo\.com|yahoo\.com|ecosia\.org|search\.brave\.com)$/.test(host)) return 'search';
    if (/(^|\.)(instagram\.com|linkedin\.com|lnkd\.in|facebook\.com|x\.com|t\.co|tiktok\.com|reddit\.com|youtube\.com)$/.test(host)) return 'social';
    return 'other';
  }
  var from = source();
  if (from) send('visit', from);
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-count]');
    if (!a) return;
    var part = a.getAttribute('data-count').split(':');
    send(part[0], part[1]);
  });
})();
