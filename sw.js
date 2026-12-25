// Reemplaza al service worker de cuando el simulador estaba en esta dirección.
// Sin esto, los navegadores que ya lo tenían seguirían abriendo la copia vieja
// guardada, sin llegar a la redirección.
self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", event => {
  event.waitUntil(
    (async () => {
      // caches es de todo ruiz-jose.github.io: solo se borra lo de este sitio
      for (const name of await caches.keys()) {
        if (name.includes("/VonSim8/")) await caches.delete(name);
      }
      await self.registration.unregister();
      const pages = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      for (const page of pages) {
        if (new URL(page.url).pathname.startsWith("/VonSim8/")) {
          await page.navigate(page.url).catch(() => {});
        }
      }
    })(),
  );
});
