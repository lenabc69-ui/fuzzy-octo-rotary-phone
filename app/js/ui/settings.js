import {html,top,choose,icon,on,onInput,sheet,closeSheet,toast,chev} from './dom.js';
import {movesOn} from './moving.js';
import {S,save,today,store,redraw,go,ui} from './ctx.js';
import {exportText,importText,backupName,cleanName} from '../store.js';
import {VERSION,NEWS} from '../version.js';
import {updateReady} from './update.js';
import {download} from './files.js';
import {niceDate} from '../engine/dates.js';
import {hear} from './sound.js';
import {DEFAULT_KG} from '../engine/stats.js';
import {WAITS,waitFor} from '../engine/wait.js';
import {DISCIPLINES} from '../content/workouts.js';
const secs=n=>n?`${n} s`:'None';
const waitCard=s=>{const w=s.settings.wait||{},by=w.by||{};return html`${choose('Time to get into position','setWait',WAITS.map(n=>[n,secs(n)]),waitFor(s.settings),{seg:true})}<p class="mut">Before each timed exercise. After a rest nothing is added.</p><details><summary>Different for one discipline</summary><div class="gap2">${DISCIPLINES.map(d=>html`<label class="pair"><span>${d.name}</span><select data-in="waitBy" data-k="${d.id}"><option value="">Same</option>${WAITS.map(n=>html`<option value="${n}" ${by[d.id]===n?html`selected`:''}>${secs(n)}</option>`)}</select></label>`)}</div></details>`};
const tick=(k,l,sub,v=S().settings[k])=>html`<label class="check"><input type="checkbox" data-in="set" data-k="${k}" ${v?html`checked`:''}><span>${l}${sub&&html`<br><small>${sub}</small>`}</span></label>`;
export function settings(){
  const s=S();
  return html`<div class="stack">${top('Settings','#/')}
  <section class="card gap2"><h2>Profiles</h2><p class="mut">Each profile has its own program, log and settings.</p><ul class="list">${store.profiles().map(p=>{const on=p.id===store.current().id;return html`<li class="row"><button class="item grow" data-act="pfUse" data-k="${p.id}" ${on?html`aria-current="true"`:''}><span class="ico mut">${icon('user')}</span><span class="grow"><b>${p.name}</b>${on&&html`<small>In use now</small>`}</span></button><button class="icon" data-act="pfEdit" data-k="${p.id}" aria-label="Rename or delete ${p.name}">${icon('edit')}</button></li>`})}</ul><button class="btn" data-act="pfNew">${icon('plus')}Add a profile</button></section>
  <section class="card gap3"><h2>During a session</h2>${waitCard(s)}${tick('sound','Beeps','They play over your music and never stop it.')}${s.settings.sound&&html`${choose('Beep volume','vol',[[1,'Quiet'],[2,'Normal'],[3,'Loud']],s.settings.volume,{seg:true})}<button class="btn" data-act="hear">${icon('play')}Hear it</button>`}${tick('vibrate','Vibration')}${tick('moves','Moving figure','It shows each exercise. For holds it only breathes.',movesOn())}${tick('film','Form video reminders','On test days. Videos stay in your phone’s gallery.')}</section>
  <section class="card gap3"><h2>Calories</h2>${tick('kcal','Show calories','An estimate after each session and in Progress. There is no target to reach.',s.settings.kcal!==false)}${s.settings.kcal!==false&&html`<label class="field">Your weight in kg (optional)<input data-in="kg" inputmode="decimal" autocomplete="off" maxlength="5" value="${s.settings.kg??''}"><small>Only used for this estimate. It stays on this phone and in your backups. Left empty, the app counts with ${DEFAULT_KG} kg.</small></label><details><summary>How it is worked out</summary><p>Energy value of the activity × weight × time. The values come from the <a href="https://pacompendium.com" target="_blank" rel="noopener">2024 Compendium of Physical Activities</a>, and your answer to “How hard was it?” picks the easier or harder one. People differ, so your real number can be clearly higher or lower.</p></details>`}</section>
  <section class="card gap3">${choose('Look','theme',[['auto','Follow phone'],['light','Day'],['dark','Night']],s.settings.theme)}${tick('motion','Smooth movement','Screens slide and the landscape drifts. Always off when your phone asks for less movement.',s.settings.motion!==false)}</section>
  <section class="card gap2"><h2>Check-in</h2>${tick('cycle','Add a private cycle note','Only for you. It never changes your training.')}</section>
  <section class="card gap3"><h2>Your data${store.profiles().length>1?`, ${store.current().name}`:''}</h2><p>Everything is stored in this browser, on this phone. Uninstalling the app or clearing Chrome’s site data deletes it, so save a backup now and then.</p><p class="mut">${s.settings.lastBackup?`Last backup: ${niceDate(s.settings.lastBackup)}.`:'No backup yet.'}</p><button class="btn main" data-act="export">Save a backup</button>
   <label class="field">Bring back a backup<input type="file" accept=".json,application/json" data-in="importFile"></label><button class="btn danger" data-act="clearAsk">Delete all my data</button></section>
  <section class="card gap3"><h2>Steady ${VERSION}</h2>${updateReady()?html`<p>A new version is ready. Your data stays.</p><button class="btn main" data-act="updateNow">Update now</button>`:html`<p class="mut">New versions arrive by themselves when you are online.</p>`}<details><summary>What is new</summary><ul class="dots">${NEWS.map(n=>html`<li>${n}</li>`)}</ul></details><p class="mut">Idea and direction by Léna Boni Collomb. Code written with Claude, by Anthropic. PDFs are read with <a href="https://mozilla.github.io/pdf.js/" target="_blank" rel="noopener">PDF.js</a> by Mozilla, Apache License 2.0.</p></section>
  <section class="card"><a class="item" href="#/advice"><span class="grow"><b>Advice, sources and safety</b></span>${chev}</a></section></div>`;
}
export function applyTheme(){const t=S().settings.theme,d=t==='dark'||t!=='light'&&matchMedia('(prefers-color-scheme:dark)').matches;document.documentElement.dataset.theme=d?'dark':'light';document.documentElement.dataset.motion=S().settings.motion===false?'off':'on';document.querySelector('meta[name=theme-color]').content=d?'#120F26':'#F3F5EA'}
onInput({set:(e,ev)=>{if(ev.type!=='change')return;save(s=>{s.settings[e.dataset.k]=e.checked});if(e.checked&&['sound','vibrate'].includes(e.dataset.k))hear('go');if(['kcal','sound'].includes(e.dataset.k))redraw();if(e.dataset.k==='motion')applyTheme()},
  waitBy:(e,ev)=>{if(ev.type!=='change')return;save(s=>{const w=s.settings.wait,by={...(w&&w.by)};if(e.value==='')delete by[e.dataset.k];else by[e.dataset.k]=Number(e.value);s.settings.wait={all:waitFor(s.settings),by}});toast('Saved')},
  kg:(e,ev)=>{if(ev.type!=='change')return;const t=e.value.trim().replace(',','.'),n=t?Math.round(Number(t)*10)/10:null;if(t&&!(n>=30&&n<=250)){e.value=S().settings.kg??'';toast('Use a weight between 30 and 250 kg');return}save(s=>{s.settings.kg=n});e.value=n??'';toast(n?'Weight saved':'Weight removed')},
  importFile:async(e,ev)=>{if(ev.type!=='change'||!e.files[0])return;
    try{const text=await e.files[0].text();ui.incoming=importText(text);ui.incomingName=backupName(text);const n=ui.incoming.logs.length;sheet(html`<div class="stack"><h2>Bring back this backup?</h2><p>It holds ${n} ${n===1?'entry':'entries'}. The profile in use, ${store.current().name}, has ${S().logs.length}.</p><button class="btn main wide" data-act="importNew">Add as a new profile</button><button class="btn wide" data-act="importGo">Replace ${store.current().name}</button><button class="btn wide" data-act="close">Cancel</button></div>`)}
    catch(x){sheet(html`<div class="stack"><h2>That file did not work</h2><p>${x.message} Nothing was changed.</p><button class="btn main wide" data-act="close">OK</button></div>`)}e.value=''}});
on({
  setWait:e=>{save(s=>{s.settings.wait={all:Number(e.v),by:{...(s.settings.wait&&s.settings.wait.by)}}});redraw()},
  vol:e=>{save(s=>{s.settings.volume=Number(e.v)});hear('go');redraw()},hear:()=>hear('end'),
  theme:e=>{save(s=>{s.settings.theme=e.v});applyTheme();redraw()},
  export:()=>{save(s=>{s.settings.lastBackup=today()});download(`steady-backup-${today()}.json`,exportText(S(),store.current().name));toast('Backup saved to your downloads');redraw()},
  importGo:()=>{store.replace(ui.incoming);ui.incoming=null;store.damaged=false;closeSheet();applyTheme();toast('Backup restored');go('#/')},
  clearAsk:()=>sheet(html`<div class="stack"><h2>Delete everything${store.profiles().length>1?` of ${store.current().name}`:''}?</h2><p>All sessions, sleep, tests and programs you made disappear from this phone. This cannot be undone without a backup.</p><button class="btn wide" data-act="export">Save a backup first</button><button class="btn danger wide" data-act="clearGo">Delete everything</button><button class="btn wide plain" data-act="close">Cancel</button></div>`),
  clearGo:()=>{store.clear();fresh2()},
  importNew:()=>{store.add(ui.incomingName,ui.incoming);fresh2();toast('Backup added as a new profile')},
  pfOpen:()=>sheet(html`<div class="stack"><h2>Who is training?</h2>${store.profiles().map(p=>html`<button class="btn wide" data-act="pfUse" data-k="${p.id}">${p.name}</button>`)}<button class="btn wide plain" data-act="close">Cancel</button></div>`),
  pfUse:e=>{if(e.k===store.current().id){closeSheet();return}store.switchTo(e.k);fresh2();toast(`Hello ${store.current().name}`)},
  pfNew:()=>sheet(html`<div class="stack"><h2>New profile</h2><p>It starts empty, with its own program and log. Nobody else’s data changes.</p><label class="field">Name<input id="pfName" maxlength="30" autocomplete="off"></label><button class="btn main wide" data-act="pfAdd">Add</button><button class="btn wide plain" data-act="close">Cancel</button></div>`),
  pfAdd:()=>{const n=typed();if(!n)return;store.add(n);fresh2()},
  pfEdit:e=>{const p=store.profiles().find(x=>x.id===e.k);sheet(html`<div class="stack"><h2>${p.name}</h2><label class="field">Name<input id="pfName" maxlength="30" autocomplete="off" value="${p.name}"></label><button class="btn main wide" data-act="pfRename" data-k="${p.id}">Save the name</button>${store.profiles().length>1&&html`<button class="btn danger wide" data-act="pfDelAsk" data-k="${p.id}">Delete this profile</button>`}<button class="btn wide plain" data-act="close">Cancel</button></div>`)},
  pfRename:e=>{const n=typed();if(!n)return;store.rename(e.k,n);closeSheet();toast('Name saved');redraw()},
  pfDelAsk:e=>{const p=store.profiles().find(x=>x.id===e.k);sheet(html`<div class="stack"><h2>Delete ${p.name}?</h2><p>The program, log and settings of this profile disappear from this phone. This cannot be undone without a backup.</p><button class="btn danger wide" data-act="pfDel" data-k="${p.id}">Delete ${p.name}</button><button class="btn wide" data-act="close">Cancel</button></div>`)},
  pfDel:e=>{const own=e.k===store.current().id;store.remove(e.k);if(own)fresh2();else{closeSheet();redraw()}toast('Profile deleted')},
});
const typed=()=>{const n=cleanName(document.querySelector('#pfName')?.value);if(!n)toast('Give it a name');return n};
// Everything half-typed belongs to the profile we are leaving.
function fresh2(){for(const k in ui)delete ui[k];closeSheet();applyTheme();go('#/')}
