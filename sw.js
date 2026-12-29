const NX_SW_REV = "nextr-v3325-20261223085009";
// NexTR Portal — Network-Only Service Worker (Önbellek Kapalı / Anında Güncelleme)
self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (url.origin === self.location.origin) {
    e.respondWith(fetch(e.request, { cache: "no-store" }));
  } else {
    e.respondWith(fetch(e.request));
  }
});


// nx-ai-push-handler: Tarayici kapali olsa bile arka planda sesli bildirim goster
self.addEventListener('push', function(event) {
  let veri = { title: 'NexTR AI · WhatsApp Bildirimi', body: 'Kendinize veya hattınıza yeni bildirim geldi.', url: 'https://nextr.tr' };
  try { if (event.data) veri = Object.assign(veri, event.data.json()); } catch (_) {}
  event.waitUntil(
    self.registration.showNotification(veri.title, {
      body: veri.body,
      icon: '/static/img/logo_aa.png',
      badge: '/static/img/logo_aa.png',
      vibrate: [200, 100, 200],
      data: { url: veri.url || 'https://nextr.tr' }
    })
  );
});
self.addEventListener('notificationclick', function(event) {
  event.notification.close();
  const hedef = (event.notification.data && event.notification.data.url) || 'https://nextr.tr';
  event.waitUntil(clients.openWindow(hedef));
});

// v20261229_1700
