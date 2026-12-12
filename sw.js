/* Claims Desk — app shell service worker.
   It makes the tool installable and lets it open when the connection is poor.
   It NEVER caches claim data: Firestore traffic goes straight to the network,
   so nothing about a client is ever written to the browser's cache store. */
var CACHE = "claims-desk-v3";   /* bump this whenever the icons change */
var SHELL = ["./", "./index.html", "./manifest.json?v=2",
             "./icon-192.png?v=2", "./icon-512.png?v=2",
             "./icon-maskable-512.png?v=2", "./apple-touch-icon.png?v=2"];

self.addEventListener("install", function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(SHELL.map(function (u) { return c.add(u).catch(function () {}); }));
  }));
});

self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.map(function (k) { return k === CACHE ? null : caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener("message", function (e) {
  if (e.data === "skipWaiting") self.skipWaiting();
});

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  /* anything that is not this site's own shell is left alone — Firebase,
     Google Fonts, the CDN scripts and every API call go to the network */
  if (url.origin !== self.location.origin) return;
  if (/firestore|googleapis|gstatic|workers\.dev/.test(url.href)) return;

  /* the page itself: network first, so a new build is picked up straight away */
  if (req.mode === "navigate") {
    e.respondWith(fetch(req).then(function (r) {
      var copy = r.clone(); caches.open(CACHE).then(function (c) { c.put("./index.html", copy); });
      return r;
    }).catch(function () { return caches.match("./index.html"); }));
    return;
  }
  /* icons and the manifest: cache first, they rarely change */
  e.respondWith(caches.match(req).then(function (hit) { return hit || fetch(req); }));
});
