// Stoic by Choice service worker: lets the app be installed on a phone and open quickly.
// Always tries the network first so updates appear immediately; the saved copy is only used when offline.
// Personal data (/api) is never stored on the phone by the service worker.
const CACHE = "sbc-shell-v74";
const SHELL = ["/", "/index.html", "/styles.css", "/app.js", "/core.js", "/foods.js", "/manifest.webmanifest", "/icons/icon-192.png", "/icons/icon-512.png", "/badges/crown-day.webp", "/badges/roaring-lion.webp", "/badges/spicy-day.webp", "/badges/busy-bee.webp", "/badges/tortoise-mode.webp", "/badges/fresh-start.webp", "/badges/hydration-hero.webp", "/badges/sneaker-superstar.webp", "/badges/sleeping-beauty.webp", "/badges/octopus-mode.webp", "/badges/promise-keeper.webp", "/badges/zen-master.webp", "/badges/comeback-butterfly.webp", "/badges/silent-warrior.webp", "/badges/diamond-discipline.webp"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin || url.pathname.startsWith("/api/")) return;
  e.respondWith(
    fetch(e.request).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
      return res;
    }).catch(() => caches.match(e.request).then((m) => m || (e.request.mode === "navigate" ? caches.match("/index.html") : Response.error())))
  );
});

// Reminders: show the notification and open the right page when it is tapped.
self.addEventListener("push", (e) => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch { d = { body: e.data ? e.data.text() : "" }; }
  e.waitUntil(self.registration.showNotification(d.title || "Stoic by Choice", { body: d.body || "", icon: d.icon || "/icons/icon-192.png", badge: "/icons/icon-192.png", data: { url: d.url || "/" }, tag: d.tag || undefined }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || "/";
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
    for (const c of list) if ("focus" in c) { c.navigate(url).catch(() => {}); return c.focus(); }
    return self.clients.openWindow(url);
  }));
});
