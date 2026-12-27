// New versions: downloaded quietly, used only when the person says so or reopens the app.
import {on} from './dom.js';
import {redraw} from './ctx.js';
let reg=null,asked=false,last=0;
export const updateReady=()=>!!(reg&&reg.waiting&&navigator.serviceWorker.controller);
export function watchUpdates(r){
  reg=r;if(!reg)return;last=Date.now();
  reg.addEventListener('updatefound',()=>{const n=reg.installing;if(n)n.addEventListener('statechange',()=>{if(n.state==='installed'&&updateReady()&&['','#/','#/settings'].includes(location.hash))redraw()})});
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(asked)location.reload()});
}
export function lookForUpdate(){if(reg&&Date.now()-last>3600e3){last=Date.now();reg.update().catch(()=>{})}}
on({updateNow:()=>{if(!updateReady())return;asked=true;reg.waiting.postMessage('now')}});
