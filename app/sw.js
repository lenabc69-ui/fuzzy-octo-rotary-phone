// Lets the app open without internet, always as one complete version.
// BUILD and FILES are written by tools/pack.py. Run it before every release.
const BUILD='3.0-1e377cfa';
const FILES={
 'css/app.css':'348c3d4abbd58bf3',
 'fonts/OFL.txt':'e02ccb89a86839b2',
 'fonts/hanken-latin-ext.woff2':'19b66dd5a7d0e60a',
 'fonts/hanken-latin.woff2':'d13336905b9d4300',
 'icons/icon-192.png':'2f7eb64e5b873a71',
 'icons/icon-512.png':'39f417729763b190',
 'icons/icon-maskable.png':'a3a43f2ace8e9df3',
 'index.html':'6d2d8fcfcec6cd77',
 'js/app.js':'59ef2ec09dba2212',
 'js/content/advice.js':'ff874d53f646de2b',
 'js/content/basics.js':'fa781c8395c0ce38',
 'js/content/easy.js':'8205924dcc68a345',
 'js/content/energy.js':'9039896cd0052db4',
 'js/content/exercises.js':'555de065d240ed8e',
 'js/content/formats.js':'7ba28a068451bdd0',
 'js/content/mobility.js':'6bca4dd4f58ce40b',
 'js/content/motions.js':'ff04dcd96f6c940f',
 'js/content/moves.js':'bb0de7dd35eaf52a',
 'js/content/names.js':'181d8a1eb4d65484',
 'js/content/poses.js':'3d6f41d7f8e4f6f5',
 'js/content/program.js':'5afb5afb388b3e6c',
 'js/content/programs/cardio.js':'50d4abb79d7aa691',
 'js/content/programs/kit.js':'1eca766f6195cbe9',
 'js/content/programs/mobility.js':'dfa0aba9960df85b',
 'js/content/programs/pilates.js':'ee7993236d973451',
 'js/content/programs/running.js':'24862289fad4857a',
 'js/content/programs/strength.js':'5d361ac45fc06e7c',
 'js/content/programs/yoga.js':'478dc2c29b8d50bc',
 'js/content/programs.js':'b810b3a7704c1f0e',
 'js/content/routines.js':'f4f4e9a1d452e24b',
 'js/content/sources.js':'a7eaa3f60ad4d73c',
 'js/content/sports.js':'c4ffb9a84dbe90ba',
 'js/content/tests.js':'4b3299c9bef004e1',
 'js/content/videos.js':'ed22b1ca336aa967',
 'js/content/workouts.js':'1e2df2f4ea152bbe',
 'js/engine/adapt.js':'ba3b7779d2ebb7b2',
 'js/engine/body.js':'c9bd672bbba2ae0d',
 'js/engine/calendar.js':'b2a06d18443661df',
 'js/engine/clock.js':'3a26f3387a06a9a3',
 'js/engine/compose.js':'3713a1b474fbf892',
 'js/engine/dates.js':'5b10ac62d840d709',
 'js/engine/going.js':'dbdc35c4820b9f4a',
 'js/engine/insight.js':'3ad2dc11f0bbb41e',
 'js/engine/levels.js':'0b276f073edd4193',
 'js/engine/load.js':'9258361cd2ccdce5',
 'js/engine/mobility.js':'88e605cec7e1e512',
 'js/engine/motion.js':'e9067b3103a1afe7',
 'js/engine/named.js':'24ebb65c8dde1087',
 'js/engine/pdflines.js':'99a626e13d4c5ecb',
 'js/engine/pdfplan.js':'3629a9fd81049177',
 'js/engine/player.js':'6aac1b41cae1b8a7',
 'js/engine/readiness.js':'409dd910dd8b5a6a',
 'js/engine/reschedule.js':'65385cd73310784c',
 'js/engine/schedule.js':'45baa8483a999d0e',
 'js/engine/session.js':'6b8df43f380b9faf',
 'js/engine/share.js':'680ea0cd2a023596',
 'js/engine/stats.js':'93976cd739232d38',
 'js/engine/today.js':'fabc4905fbd7ee5f',
 'js/engine/videos.js':'9495260c466df11a',
 'js/engine/wait.js':'3f35fb5868084873',
 'js/engine/weight.js':'11decdeda970b4ea',
 'js/start.js':'a097251f4fcf638c',
 'js/store.js':'d1ce97d953333563',
 'js/ui/body.js':'1a555976683b9dca',
 'js/ui/charts.js':'a31914b5db6c40fb',
 'js/ui/ctx.js':'7aa5567d846a2c85',
 'js/ui/dom.js':'90bc56c5aa8c14f8',
 'js/ui/files.js':'63f8779f8716edd4',
 'js/ui/going.js':'647d2b0bae231f76',
 'js/ui/home.js':'ae15ffd30969e842',
 'js/ui/import.js':'dd9bf1f298d381a4',
 'js/ui/log.js':'d0844defb0187304',
 'js/ui/moving.js':'90b125fe4745d28a',
 'js/ui/plans.js':'ff852354d9e39494',
 'js/ui/play.js':'6bb13f84c5f5bce4',
 'js/ui/program.js':'31078e8feed0888d',
 'js/ui/progress.js':'a94d7ed87076c30f',
 'js/ui/settings.js':'660d2cc431dd8fe4',
 'js/ui/sound.js':'f99c6c659882ebea',
 'js/ui/stats.js':'e53cab49c3e8307e',
 'js/ui/update.js':'3e9dd4b828756837',
 'js/ui/videos.js':'957635a32c52b641',
 'js/ui/week.js':'006bd38ab629e415',
 'js/ui/workouts.js':'f0bfca0ad6478780',
 'js/ui/year.js':'715e0365bdf90c74',
 'js/version.js':'c1df896aba5308ff',
 'manifest.webmanifest':'08052be9e8ab171b'
};
// Big and rarely needed: fetched the first time, then kept across versions for as long as it stays the same.
const LATER={
 'vendor/pdfjs/LICENSE':'0d542e0c8804e39a',
 'vendor/pdfjs/pdf.min.js':'27fc2a057a00f92a',
 'vendor/pdfjs/pdf.worker.min.js':'1baa1844c89c80a5'
};
const LIB='library-'+Object.values(LATER).join('').slice(0,24);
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
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('steady-')&&n!==CACHE||n.startsWith('library-')&&n!==LIB).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  const part=u.href.slice(new URL('./',location).href.length);
  if(Object.hasOwn(LATER,part)){e.respondWith((async()=>{
    const c=await caches.open(LIB),had=await c.match(part);if(had)return had;
    const r=await fetch(new Request(part,{cache:'reload'}));if(r.ok&&await hash(await r.clone().arrayBuffer())===LATER[part])await c.put(part,r.clone());return r;
  })());return}
  e.respondWith((async()=>{
    const c=await caches.open(CACHE),saved=await c.match(e.request.mode==='navigate'?'index.html':e.request,{ignoreSearch:true});
    return saved||fetch(e.request);
  })());
});
