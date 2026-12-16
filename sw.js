"use strict";
const PREFIX = "shower-randomizer-cache-";
const CACHE = PREFIX + "v3";
const BASE = new URL("./", self.location.href);
const FILES = ["./", "./index.html", "./styles.css?v=2", "./app.js?v=2", "./manifest.webmanifest", "./manifest.webmanifest?v=3",
  "./icons/icon-192.png", "./icons/icon-512.png", "./icons/maskable-512.png"];
const PRECACHE = FILES.map(file => new URL(file, BASE).href);
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(PRECACHE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith(PREFIX) && key !== CACHE).map(key => caches.delete(key))
  )).then(() => self.clients.claim()));
});
self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== BASE.origin || !url.pathname.startsWith(BASE.pathname)) return;

  if (event.request.mode === "navigate") {
    event.respondWith(fetch(event.request).then(response => {
      if (!response.ok) throw new Error("Navigation unavailable");
      return response;
    }).catch(() => caches.match(new URL("./index.html", BASE).href)));
  } else if (PRECACHE.includes(url.href)) {
    event.respondWith(caches.match(event.request).then(cached => cached || fetch(event.request)));
  }
});
