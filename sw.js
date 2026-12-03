importScripts("https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js");
/* eg-cache v87: versioned files are cached on the device, pages and manifest are revalidated every open */
var C="eg126";
self.addEventListener("install",function(e){e.waitUntil(self.skipWaiting())});
self.addEventListener("activate",function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x!==C}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener("fetch",function(e){var r=e.request;if(r.method!=="GET")return;var u=r.url,same=u.indexOf(self.location.origin)===0;
var ver=same&&/[?&]v=\d+/.test(u)&&u.indexOf("manifest")<0;
var cdn=u.indexOf("https://cdnjs.cloudflare.com/ajax/libs/pdf.js/")===0;
if(ver||cdn){e.respondWith(caches.open(C).then(function(c){return c.match(r).then(function(m){if(m)return m;return fetch(r).then(function(x){if(x&&(x.ok||x.type==="opaque"))c.put(r,x.clone());return x})})}));return}
if(same){e.respondWith(fetch(r,{cache:"no-cache"}).then(function(x){if(x&&x.ok&&r.mode==="navigate"){var y=x.clone();caches.open(C).then(function(c){c.put(r,y)})}return x}).catch(function(){return caches.match(r).then(function(m){return m||Response.error()})}))}});
