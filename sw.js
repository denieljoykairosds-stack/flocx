/* ============================================================
   FlocX – service worker (Level 5: offline mode)

   A service worker is a small script the browser keeps running
   in the background. It sits between the app and the internet:

     1. INSTALL: the first time you open FlocX online, it saves a
        copy of every app file in a "cache" (storage on the phone).
     2. FETCH: every time the app asks for a file, it answers
        straight from the cache (fast, and works with no signal),
        then quietly downloads a fresh copy for next time if online.

   So after you change the app and upload it, users get the new
   version on the NEXT time they open it.

   Your saved readings are NOT here: they are in localStorage
   (see app.js), which also works offline.
   ============================================================ */

// Change this name if you ever want to force-delete the old cache
const CACHE_NAME = "flocx-v10";

// Every file the app needs to work
const APP_FILES = [
  "./",
  "./index.html",
  "./style.css",
  "./data.js",
  "./lang.js",
  "./chart.js",
  "./dashboard.js",
  "./app.js",
  "./importcsv.js",
  "./feedlog.js",
  "./calculator.js",
  "./tutorial.js",
  "./manifest.json",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/apple-touch-icon.png"
];

// 1. INSTALL – save all the app files
self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(APP_FILES))
  );
  self.skipWaiting();   // start working straight away
});

// When a new version takes over, delete caches with an old name
self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(names =>
      Promise.all(names.filter(name => name !== CACHE_NAME).map(name => caches.delete(name)))
    ).then(() => self.clients.claim())
  );
});

// 2. FETCH – answer from the cache first, refresh it in the background
self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;   // only handle normal page loads

  event.respondWith(
    caches.open(CACHE_NAME).then(cache =>
      cache.match(event.request, { ignoreSearch: true }).then(cached => {

        // Try to get a fresh copy from the internet
        const fresh = fetch(event.request)
          .then(response => {
            if (response.ok) cache.put(event.request, response.clone());
            return response;
          })
          .catch(() => cached);   // offline: fall back to the saved copy

        // Saved copy available? Use it now. Otherwise wait for the internet.
        return cached || fresh;
      })
    )
  );
});
