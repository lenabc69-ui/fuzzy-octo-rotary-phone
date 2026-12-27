// Lets the app open without internet, always as one complete version.
// BUILD and FILES are written by tools/pack.py. Run it before every release.
const BUILD='2.0-56aeab15';
const FILES={
 'css/app.css':'4d70b8b3b1046649',
 'icons/icon-192.png':'2f7eb64e5b873a71',
 'icons/icon-512.png':'39f417729763b190',
 'icons/icon-maskable.png':'a3a43f2ace8e9df3',
 'index.html':'67d68ef181ebc635',
 'js/app.js':'b9a2b6518c1bc712',
 'js/content/advice.js':'ff874d53f646de2b',
 'js/content/basics.js':'fa781c8395c0ce38',
 'js/content/easy.js':'8205924dcc68a345',
 'js/content/exercises.js':'555de065d240ed8e',
 'js/content/mobility.js':'6bca4dd4f58ce40b',
 'js/content/moves.js':'8cecb6ae4881328f',
 'js/content/poses.js':'fbb8fc3d06690a90',
 'js/content/program.js':'5afb5afb388b3e6c',
 'js/content/programs.js':'38eaca752a378ed8',
 'js/content/sports.js':'c4ffb9a84dbe90ba',
 'js/content/tests.js':'4b3299c9bef004e1',
 'js/content/workouts.js':'e1ca813315cd1dda',
 'js/engine/calendar.js':'81564b6a13d0bc6e',
 'js/engine/clock.js':'99404d5964321874',
 'js/engine/compose.js':'3e80fc6fee125cff',
 'js/engine/dates.js':'5b10ac62d840d709',
 'js/engine/insight.js':'3ad2dc11f0bbb41e',
 'js/engine/levels.js':'0b276f073edd4193',
 'js/engine/mobility.js':'a6e19ed6c296b49d',
 'js/engine/player.js':'88f78bbf27541c56',
 'js/engine/readiness.js':'409dd910dd8b5a6a',
 'js/engine/schedule.js':'588a626bda75b9b9',
 'js/engine/session.js':'cf7a48f90aa71db6',
 'js/engine/share.js':'0c6463c3dbbd15d2',
 'js/engine/today.js':'6fbd585c816a8235',
 'js/start.js':'a097251f4fcf638c',
 'js/store.js':'bf05480f792afa23',
 'js/ui/body.js':'b4e40a7f28f044a5',
 'js/ui/charts.js':'941967056423b120',
 'js/ui/ctx.js':'ddcd6defca0269f9',
 'js/ui/dom.js':'c1b5a1b6d77f450a',
 'js/ui/files.js':'63f8779f8716edd4',
 'js/ui/home.js':'2d27c61caf39d494',
 'js/ui/log.js':'a22418d126b2b2ce',
 'js/ui/play.js':'7918f6d93e087475',
 'js/ui/program.js':'7ae0bc387ead337a',
 'js/ui/progress.js':'6c8771193a53f838',
 'js/ui/settings.js':'f34c4930f41186aa',
 'js/ui/sound.js':'db6c2f2a1e8c24a4',
 'js/ui/update.js':'3e9dd4b828756837',
 'js/ui/workouts.js':'660128146a818a1a',
 'js/ui/year.js':'b2001339d9dc97c9',
 'js/version.js':'5c57b5fd4b012e0e',
 'manifest.webmanifest':'5d4e0b6017ab6c0b'
};
const CACHE='steady-'+BUILD;
const hash=async b=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].slice(0,8).map(x=>x.toString(16).padStart(2,'0')).join('');
async function store(){
  if(!BUILD)throw new Error('Run tools/pack.py first');
  const got=await Promise.all(Object.entries(FILES).map(async([f,h])=>{
    const r=await fetch(new Request(f,{cache:'reload'}));if(!r.ok)throw new Error(f);
    if(await hash(await r.clone().arrayBuffer())!==h)throw new Error('Not this version yet: '+f);
    return [f,r];
  }));
  const c=await caches.open(CACHE);for(const [f,r] of got)await c.put(f,r);
}
// Version 1.0 steps aside at once. Later versions wait until the person agrees or reopens the app.
self.addEventListener('install',e=>e.waitUntil(store().then(()=>caches.has('steady-1')).then(old=>old&&self.skipWaiting())));
self.addEventListener('message',e=>{if(e.data==='now')self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('steady-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith((async()=>{
    const c=await caches.open(CACHE),saved=await c.match(e.request.mode==='navigate'?'index.html':e.request,{ignoreSearch:true});
    return saved||fetch(e.request);
  })());
});
