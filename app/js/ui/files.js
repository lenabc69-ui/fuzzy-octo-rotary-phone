// Files in and out: sharing a workout or a program, and opening one from somebody else.
import {html,on,onInput,sheet,closeSheet,toast,plural} from './dom.js';
import {S,save,go,newId} from './ctx.js';
import {shareText,readShare} from '../engine/share.js';
export function download(name,text){const u=URL.createObjectURL(new Blob([text],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),5000)}
const slug=n=>n.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'steady';
let incoming=null;
on({
  shSend:async e=>{
    const s=S(),w=s.workouts.find(x=>x.key===e.k),p=!w&&s.programs.find(x=>x.id===e.k);if(!w&&!p)return;
    const text=shareText(w?'workout':'program',w||p,s.exercises),name=`steady-${slug((w||p).name)}.json`;
    try{const f=new File([text],name,{type:'application/json'});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:(w||p).name});return}}catch(x){if(x&&x.name==='AbortError')return}
    download(name,text);toast('Saved to your downloads. Send that file to anyone who has Steady.');
  },
  shOpen:()=>sheet(html`<div class="stack"><h2>Open a shared file</h2><p>A workout or a program somebody sent you. You see what is inside before it is added.</p><label class="field">Choose the file<input type="file" accept=".json,application/json" data-in="shFile"></label><button class="btn wide plain" data-act="close">Cancel</button></div>`),
  shAdd:()=>{const r=incoming;incoming=null;if(!r)return;
    save(s=>{s.exercises.push(...r.exercises);if(r.kind==='workout')s.workouts.push(r.item);else s.programs.push(r.item)});closeSheet();toast('Added');go(r.kind==='workout'?'#/workout/'+r.item.key:'#/programs')},
});
onInput({shFile:async(e,ev)=>{
  if(ev.type!=='change'||!e.files[0])return;
  try{
    if(e.files[0].size>400000)throw new Error('This file is too big to be a Steady workout.');
    incoming=readShare(await e.files[0].text(),newId);const {kind,item,exercises}=incoming,n=kind==='workout'?item.blocks.reduce((a,b)=>a+b.items.length,0):item.sessions.length;
    sheet(html`<div class="stack"><h2>${item.name}</h2><p>${kind==='workout'?`A workout with ${plural(n,'step')}`:`A program of ${plural(item.weeks,'week')} with ${plural(n,'session')} a week`}${exercises.length?`, and ${plural(exercises.length,'new exercise')}`:''}.</p><p class="mut">Steady did not check what is inside. Look through it first, and leave out anything that does not suit you.</p><button class="btn main wide" data-act="shAdd">Add it</button><button class="btn wide" data-act="close">Cancel</button></div>`);
  }catch(x){incoming=null;sheet(html`<div class="stack"><h2>That file did not work</h2><p>${x.message} Nothing was changed.</p><button class="btn main wide" data-act="close">OK</button></div>`)}
}});
