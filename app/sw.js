// Lets the app open without internet. It uses the newest version when online and the saved copy otherwise.
const CACHE='steady-1';
const FILES=[
 "./",
 "index.html",
 "css/app.css",
 "manifest.webmanifest",
 "icons/icon-192.png",
 "icons/icon-512.png",
 "icons/icon-maskable.png",
 "js/app.js",
 "js/content/advice.js",
 "js/content/exercises.js",
 "js/content/mobility.js",
 "js/content/poses.js",
 "js/content/program.js",
 "js/content/sports.js",
 "js/content/tests.js",
 "js/engine/clock.js",
 "js/engine/dates.js",
 "js/engine/insight.js",
 "js/engine/levels.js",
 "js/engine/mobility.js",
 "js/engine/player.js",
 "js/engine/readiness.js",
 "js/engine/schedule.js",
 "js/engine/session.js",
 "js/engine/today.js",
 "js/store.js",
 "js/ui/body.js",
 "js/ui/charts.js",
 "js/ui/ctx.js",
 "js/ui/dom.js",
 "js/ui/home.js",
 "js/ui/log.js",
 "js/ui/play.js",
 "js/ui/program.js",
 "js/ui/progress.js",
 "js/ui/settings.js",
 "js/ui/sound.js"
];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('steady-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith((async()=>{
    const c=await caches.open(CACHE),saved=()=>c.match(e.request,{ignoreSearch:true});
    const net=fetch(e.request,{cache:'no-cache'}).then(async r=>{if(r.ok)await c.put(u.origin+u.pathname,r.clone());return r});
    net.catch(()=>{});
    const slow=new Promise(ok=>setTimeout(ok,2500)).then(saved);
    try{return await Promise.race([net,slow.then(r=>r||net)])}catch{return await saved()||Response.error()}
  })());
});
