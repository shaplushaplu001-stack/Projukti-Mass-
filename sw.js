// অফলাইনে অ্যাপ খোলার জন্য ফাইল জমিয়ে রাখে। হিসাবের ডেটা রাখে Firestore নিজে।
var CACHE = 'mess-hisab-v23';
var SHELL = ['./', './index.html', './firebase-config.js', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
var HOSTS = [self.location.hostname, 'www.gstatic.com', 'fonts.googleapis.com', 'fonts.gstatic.com'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL.map(function (u) { return new Request(u, { cache: 'reload' }); })); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || HOSTS.indexOf(u.hostname) < 0) return;
  // অ্যাপের নিজের পেজ ও কোড: আগে নেট থেকে নতুনটা, নেট না থাকলে জমানোটা
  if (u.hostname === self.location.hostname && (r.mode === 'navigate' || /\.(html|js|webmanifest)$/.test(u.pathname) || u.pathname.endsWith('/'))) {
    e.respondWith(caches.open(CACHE).then(function (c) {
      return fetch(r, { cache: 'no-store' }).then(function (res) {
        if (res && res.ok) c.put(r, res.clone());
        return res;
      }).catch(function () { return c.match(r).then(function (hit) { return hit || c.match('./index.html'); }); });
    }));
    return;
  }
  e.respondWith(caches.open(CACHE).then(function (c) {
    return c.match(r, { ignoreSearch: false }).then(function (hit) {
      var net = fetch(r).then(function (res) {
        if (res && (res.ok || res.type === 'opaque')) c.put(r, res.clone());
        return res;
      }).catch(function () { return hit; });
      return hit || net;
    });
  }));
});

// নোটিফিকেশনে ট্যাপ করলে অ্যাপ খুলবে
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (cs) {
    for (var i = 0; i < cs.length; i++) if ('focus' in cs[i]) return cs[i].focus();
    return self.clients.openWindow('./');
  }));
});

// অ্যাপ বন্ধ থাকলেও সার্ভার থেকে আসা পুশ এখানে ধরে নোটিফিকেশন দেখায়
self.addEventListener('push', function (e) {
  var p = {};
  try { p = e.data ? e.data.json() : {}; } catch (x) { try { p = { data: { body: e.data.text() } }; } catch (y) {} }
  var d = p.data || p.notification || p;
  var al = d.kind === 'notice';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (cs) {
    // অ্যাপ এখন সামনে খোলা থাকলে অ্যাপ নিজেই শব্দ/ব্যাজ দেখায়, তাই এখানে চুপ থাকি
    for (var i = 0; i < cs.length; i++) if (cs[i].visibilityState === 'visible') return;
    return self.registration.showNotification(d.title || 'মেস হিসাব', {
      body: d.body || '',
      icon: 'icon-192.png',
      badge: 'icon-192.png',
      tag: d.tag || (al ? 'notice' : 'chat'),
      renotify: true,
      requireInteraction: al,
      vibrate: al ? [400, 150, 400, 150, 400] : [120],
      data: { kind: d.kind || '' }
    });
  }));
});
