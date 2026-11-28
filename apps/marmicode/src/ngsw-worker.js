/*
 * The site no longer uses a service worker.
 *
 * Browsers that registered the previous `ngsw-worker.js` keep checking it for updates:
 * this replacement is Angular's safety worker (`@angular/service-worker/safety-worker.js`).
 * It takes over, unregisters itself and deletes the Angular service worker caches,
 * so those visitors get the current site from the network again.
 *
 * Cf. https://angular.dev/ecosystem/service-workers/devops#fail-safe
 */

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());

  event.waitUntil(
    self.registration.unregister().then(() => {
      console.log('NGSW Safety Worker - unregistered old service worker');
    }),
  );

  event.waitUntil(
    caches.keys().then((cacheNames) => {
      const ngswCacheNames = cacheNames.filter((name) => /^ngsw:/.test(name));
      return Promise.all(ngswCacheNames.map((name) => caches.delete(name)));
    }),
  );
});
