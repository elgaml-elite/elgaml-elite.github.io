importScripts("https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js");
/* eg-live v52: no app caching, network only, wipes every old cache and reloads open pages once */
self.addEventListener('install',function(e){e.waitUntil(self.skipWaiting())});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}).then(function(){return self.clients.matchAll({type:'window',includeUncontrolled:true})}).then(function(cs){cs.forEach(function(c){try{c.postMessage({egv:"52"})}catch(e){}})}))});
self.addEventListener('fetch',function(e){var r=e.request;if(r.method!=='GET'||r.url.indexOf(self.location.origin)!==0)return;e.respondWith(fetch(r,{cache:'no-store'}).catch(function(){return Response.error()}))});
