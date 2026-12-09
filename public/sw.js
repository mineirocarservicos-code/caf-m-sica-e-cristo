// Service worker do app Café, Música e Cristo.
// - Páginas: busca na internet primeiro; sem internet, usa a última versão salva.
// - Bíblia e ícones: guarda no aparelho para abrir rápido (e sem internet).
// - Nunca guarda áudio/imagens enviadas (/f/), API (/api/) nem o painel (/admin).
const VERSION = "cmc-v7";
const PAGES = `${VERSION}-pages`;
const STATIC = `${VERSION}-static`;

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(STATIC).then((c) => c.addAll(["/", "/manifest.webmanifest", "/icons/icon-192.png"])).catch(() => {}),
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => !k.startsWith(VERSION)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (/^\/(f|api|admin)(\/|$)/.test(url.pathname)) return;

  // Bíblia, ícones e arquivos com hash: cache primeiro
  if (url.pathname.startsWith("/biblia/") && url.pathname.endsWith(".json") || url.pathname.startsWith("/icons/") || url.pathname.startsWith("/assets/")) {
    event.respondWith(
      caches.open(STATIC).then(async (cache) => {
        const hit = await cache.match(req);
        if (hit) return hit;
        const res = await fetch(req);
        if (res.ok) cache.put(req, res.clone());
        return res;
      }),
    );
    return;
  }

  // Páginas: internet primeiro, cópia salva se estiver offline
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(PAGES).then((c) => c.put(req, copy)).catch(() => {});
          return res;
        })
        .catch(async () => (await caches.match(req)) || (await caches.match("/")) || Response.error()),
    );
  }
});

// ---------------- Notificações push ----------------
self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { title: "Café, Música e Cristo", body: event.data ? event.data.text() : "" };
  }
  const title = data.title || "Café, Música e Cristo";
  const alert = !!data.alert; // avisos do painel: ficam na tela, vibram e tocam o som do aparelho
  event.waitUntil(
    (async () => {
      await self.registration.showNotification(title, {
        body: data.body || "",
        icon: "/icons/icon-192.png",
        badge: "/icons/badge-96.png",
        tag: data.tag || undefined,
        renotify: !!data.tag,
        data: { url: data.url || "/" },
        lang: "pt-BR",
        silent: false,
        requireInteraction: alert,
        vibrate: alert ? [200, 100, 200, 100, 400] : undefined,
      });
      if (alert) {
        // se o painel estiver aberto, ele também mostra o aviso na tela e toca um som
        const wins = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
        for (const c of wins) c.postMessage({ type: "cmc-alert", title, body: data.body || "", url: data.url || "/admin" });
      }
    })(),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = new URL((event.notification.data && event.notification.data.url) || "/", self.location.origin).href;
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      for (const c of list) {
        if ("focus" in c) {
          c.navigate(url).catch(() => {});
          return c.focus();
        }
      }
      return self.clients.openWindow(url);
    }),
  );
});
