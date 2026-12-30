self.addEventListener("install", event => { self.skipWaiting(); });
self.addEventListener("activate", event => { event.waitUntil(self.clients.claim()); });

self.addEventListener("push", event => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch (_) {
    data = { body: event.data?.text() || "Tem novidade no clube!" };
  }

  const title = data.title || "Páginas & Encantos";
  const options = {
    body: data.body || "A Lexy deixou uma novidade para você! 🦋",
    icon: data.icon || "/Paginas-encanto/icone-192.png",
    badge: data.badge || "/Paginas-encanto/icone-192.png",
    image: data.image || "/Paginas-encanto/lexy-lendo.jpg",
    data: { url: data.url || "/Paginas-encanto/app.html" },
    tag: data.tag || "paginas-encantos-" + Date.now(),
    renotify: true,
    timestamp: Date.now()
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", event => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || "/Paginas-encanto/app.html", self.location.origin).href;
  event.waitUntil((async () => {
    const clientsList = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const client of clientsList) {
      if (client.url.startsWith(self.location.origin + "/Paginas-encanto/") && "focus" in client) {
        await client.focus();
        client.navigate(target);
        return;
      }
    }
    if (self.clients.openWindow) await self.clients.openWindow(target);
  })());
});
