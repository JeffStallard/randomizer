"use strict";
const BASE = new URL("./", self.location.href);
const PREFIX = "pixel-studio-coloring-cache-";
const CACHE = PREFIX + "v1";
const SHELL = ["./", "./index.html", "./styles.css?v=1", "./app.js?v=1", "./engine.js?v=1", "./art-data.js?v=1", "./manifest.webmanifest", "./icons/icon-192.png","./icons/icon-512.png","./icons/maskable-512.png"].map(p=>new URL(p,BASE).href);
self.addEventListener("install",event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(SHELL)).then(()=>self.skipWaiting())));
self.addEventListener("activate",event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith(PREFIX)&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",event=>{
  if(event.request.method!=="GET")return;
  const url=new URL(event.request.url);
  if(url.origin!==BASE.origin||!url.pathname.startsWith(BASE.pathname))return;
  if(event.request.mode==="navigate"){
    event.respondWith(fetch(event.request).then(r=>{if(!r.ok)throw new Error("navigation unavailable");return r;}).catch(()=>caches.match(new URL("./index.html",BASE).href)));
  }else if(SHELL.includes(url.href)){
    event.respondWith(caches.match(event.request).then(r=>r||fetch(event.request)));
  }
});
