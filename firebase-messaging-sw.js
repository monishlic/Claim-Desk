/*
 * MSFPS Claims Desk — background notification handler
 * ------------------------------------------------------------------
 * This file is what lets a reminder reach you when the tool is CLOSED.
 * The browser keeps it running quietly in the background, even with no
 * Claims Desk tab open, and hands it any notification the server sends.
 *
 * It must sit at the ROOT of the site, next to index.html, and must keep
 * this exact filename — the browser looks for it by name.
 *
 * It holds no claim data and no secrets. It only displays what arrives
 * and opens the tool when you tap it.
 */

importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyC_6ATeswFABpIZJGPtjSgiBOVZz589XKo",
  authDomain: "claim-desk-3acc7.firebaseapp.com",
  projectId: "claim-desk-3acc7",
  storageBucket: "claim-desk-3acc7.firebasestorage.app",
  messagingSenderId: "81183315140",
  appId: "1:81183315140:web:ee7e298b55de59df7e6591"
});

const messaging = firebase.messaging();

/* A reminder arrived while no tab was open. Show it, and keep it on screen
   until the person actually deals with it — that is the whole point. */
/* Everything below is resolved against this worker's own scope — the folder it is served from.
   It used to hardcode "/Claim-Desk/", which breaks the moment the site lives anywhere else, and
   pointed the icon at favicon.ico, a file that has never existed in this folder: every reminder
   showed with the browser's blank default instead of your logo. Both now use what is actually
   shipped here, found relative to the worker, so the path cannot drift again. */
const HOME = self.registration.scope;                 /* e.g. https://you.github.io/Claim-Desk/ */
const ICON = new URL("icon-192.png", HOME).href;      /* shipped */
const BADGE = new URL("favicon-32.png", HOME).href;   /* shipped */

messaging.onBackgroundMessage(function (payload) {
  const n = payload.notification || {};
  self.registration.showNotification(n.title || "Claims Desk", {
    body: n.body || "",
    icon: ICON,
    badge: BADGE,
    tag: "claims-digest",
    renotify: true,
    requireInteraction: true,
    data: { link: (payload.fcmOptions && payload.fcmOptions.link) || HOME }
  });
});

/* Tapping it opens the tool — reusing a tab if one is already open. */
self.addEventListener("notificationclick", function (event) {
  event.notification.close();
  const link = (event.notification.data && event.notification.data.link) || HOME;
  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (list) {
      for (const c of list) {
        if (c.url.indexOf(HOME) === 0 && "focus" in c) return c.focus();
      }
      if (clients.openWindow) return clients.openWindow(link);
    })
  );
});
