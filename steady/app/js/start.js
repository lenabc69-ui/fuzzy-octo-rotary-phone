// The first file to run. It makes sure the whole app is of one version before opening it.
const sw=navigator.serviceWorker,here=location,local=['localhost','127.0.0.1'].includes(here.hostname);
const allowed=sw&&(here.protocol==='https:'||local&&here.search.includes('offline'));
const wait=ms=>new Promise(r=>setTimeout(r,ms));
let reg=null;
if(allowed)try{
  reg=await sw.register('sw.js');
  // Coming from version 1.0: let the new files settle first, so old and new never mix.
  if(sw.controller)for(let n=0;n<40&&await caches.has('steady-1');n++)await wait(200);
}catch{}
const tries={get:()=>{try{return Number(sessionStorage.getItem('steady.tries'))||0}catch{return 9}},set:n=>{try{sessionStorage.setItem('steady.tries',n)}catch{}}};
try{const {start}=await import('./app.js');tries.set(0);start(reg)}
catch(e){
  console.error(e);
  // A swap of versions in the middle of loading can lose a file. Trying again, twice at most, is enough.
  const n=tries.get();if(n<2){tries.set(n+1);await wait(600);here.reload();await wait(9e3)}
  const p=document.querySelector('.boot');
  if(p)p.textContent='Steady could not open. Check your connection, then close the app and open it again. Your data is safe.';
}
