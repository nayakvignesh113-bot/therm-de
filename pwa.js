/* Install-as-app support. Any element with [data-pwa-install] is an install button; it shows only where the page can be
   installed and is not already running as an app. The service worker keeps the app openable; see sw.js. */
(function () {
  'use strict';
  var me = document.currentScript, APP = (me && me.dataset.app) || document.title, SW = me && me.dataset.sw;
  var root = document.documentElement, ua = navigator.userAgent, evt = null;
  var ios = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var android = /android/i.test(ua), edge = /Edg\//.test(ua), inApp = /(WhatsApp|FBAN|FBAV|Instagram|; wv\))/.test(ua);
  var secure = location.protocol === 'https:' || location.hostname === 'localhost';
  var framed = window.top !== window || /claude/.test(location.hostname);
  function standalone() {
    return navigator.standalone === true || ['standalone', 'minimal-ui', 'window-controls-overlay', 'fullscreen'].some(function (m) { return matchMedia('(display-mode: ' + m + ')').matches; });
  }
  var st = document.createElement('style');
  st.textContent = '[data-pwa-install]{display:none!important}html.pwa-can [data-pwa-install]{display:inline-flex!important;align-items:center;justify-content:center;gap:6px}' +
    '#pwaDlg{position:fixed;inset:0;z-index:100000;background:rgba(10,18,28,.55);display:flex;align-items:center;justify-content:center;padding:16px;font:15px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}' +
    '#pwaDlg div{background:#fff;color:#16202a;border-radius:12px;padding:20px 22px;max-width:400px;width:100%}#pwaDlg h2{margin:0 0 8px;font-size:18px;color:inherit}#pwaDlg ol{margin:0 0 14px;padding-left:20px}#pwaDlg li{margin:6px 0}' +
    '#pwaDlg button{width:100%;padding:11px;border:0;border-radius:8px;background:#1d5a91;color:#fff;font:600 15px system-ui,sans-serif;cursor:pointer}';
  document.head.appendChild(st);
  function show() { root.classList.toggle('pwa-can', secure && !framed && !standalone()); }
  show();
  if (standalone()) root.classList.add('pwa-app');

  function steps() {
    if (inApp) return ['Open this page in ' + (ios ? 'Safari' : 'Chrome') + ' first: tap the ⋮ or share menu here, then “Open in browser”.', 'Tap Install app again there.'];
    if (ios) return ['Open this page in Safari.', 'Tap the Share button.', 'Choose “Add to Home Screen”, then Add.'];
    if (android) return ['Open the browser menu (⋮).', 'Tap “Add to Home screen” or “Install app”, then Install.'];
    if (edge) return ['Open the ⋯ menu.', 'Choose Apps, then “Install this site as an app”.', 'Tick the desktop shortcut option if Edge asks.'];
    if (/Firefox\//.test(ua)) return ['Open this page in Chrome or Edge.', 'Click Install app again there.'];
    if (/^((?!chrome).)*safari/i.test(ua)) return ['In the menu bar choose File, then “Add to Dock”.'];
    return ['Click the install icon at the right end of the address bar,', 'or open ⋮, then “Cast, save and share”, then “Install page as app”.'];
  }
  function help() {
    var d = document.createElement('div'), c = document.createElement('div'), h = document.createElement('h2'), o = document.createElement('ol'), b = document.createElement('button');
    d.id = 'pwaDlg'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Install ' + APP); h.textContent = 'Install ' + APP;
    steps().forEach(function (t) { var l = document.createElement('li'); l.textContent = t; o.appendChild(l); });
    b.type = 'button'; b.textContent = 'Close'; b.onclick = function () { d.remove(); }; d.onclick = function (e) { if (e.target === d) d.remove(); };
    c.append(h, o, b); d.appendChild(c); document.body.appendChild(d); b.focus();
  }
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); evt = e; show(); });
  window.addEventListener('appinstalled', function () { evt = null; root.classList.remove('pwa-can'); });
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-pwa-install]'); if (!b) return;
    e.preventDefault();
    if (evt) { var p = evt; evt = null; p.prompt(); } else help();
  });
  if (SW && secure && !framed && 'serviceWorker' in navigator) navigator.serviceWorker.register(SW).catch(function () { });
})();
