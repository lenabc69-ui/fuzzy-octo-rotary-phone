import {html,top,choose,on,onInput,sheet,closeSheet,toast,chev} from './dom.js';
import {S,save,today,store,redraw,go,ui} from './ctx.js';
import {exportText,importText} from '../store.js';
import {niceDate} from '../engine/dates.js';
import {unlock,cue} from './sound.js';
const tick=(k,l,sub)=>html`<label class="check"><input type="checkbox" data-in="set" data-k="${k}" ${S().settings[k]?html`checked`:''}><span>${l}${sub&&html`<br><small>${sub}</small>`}</span></label>`;
export function settings(){
  const s=S();
  return html`<div class="stack">${top('Settings','#/')}
  <section class="card gap3"><h2>During a session</h2>${tick('sound','Sounds')}${tick('vibrate','Vibration')}${tick('film','Form video reminders','On test days. Videos stay in your phone’s gallery.')}</section>
  <section class="card gap3">${choose('Look','theme',[['auto','Follow phone'],['light','Day'],['dark','Night']],s.settings.theme)}</section>
  <section class="card gap2"><h2>Check-in</h2>${tick('cycle','Add a private cycle note','Only for you. It never changes your training.')}</section>
  <section class="card gap3"><h2>Your data</h2><p>Everything is stored in this browser, on this phone. Uninstalling the app or clearing Chrome’s site data deletes it, so save a backup now and then.</p><p class="mut">${s.settings.lastBackup?`Last backup: ${niceDate(s.settings.lastBackup)}.`:'No backup yet.'}</p><button class="btn main" data-act="export">Save a backup</button>
   <label class="field">Bring back a backup<input type="file" accept=".json,application/json" data-in="importFile"></label><button class="btn danger" data-act="clearAsk">Delete all my data</button></section>
  <section class="card"><a class="item" href="#/advice"><span class="grow"><b>Advice, sources and safety</b></span>${chev}</a></section></div>`;
}
export function applyTheme(){const t=S().settings.theme,d=t==='dark'||t!=='light'&&matchMedia('(prefers-color-scheme:dark)').matches;document.documentElement.dataset.theme=d?'dark':'light';document.querySelector('meta[name=theme-color]').content=d?'#15102A':'#F6F1E7'}
onInput({set:(e,ev)=>{if(ev.type!=='change')return;save(s=>{s.settings[e.dataset.k]=e.checked});if(e.checked&&['sound','vibrate'].includes(e.dataset.k)){unlock();cue('go')}},
  importFile:async(e,ev)=>{if(ev.type!=='change'||!e.files[0])return;
    try{ui.incoming=importText(await e.files[0].text());const n=ui.incoming.logs.length;sheet(html`<div class="stack"><h2>Replace what is on this phone?</h2><p>The backup holds ${n} ${n===1?'entry':'entries'}. This phone has ${S().logs.length}, which will be replaced.</p><button class="btn main wide" data-act="importGo">Use the backup</button><button class="btn wide" data-act="close">Cancel</button></div>`)}
    catch(x){sheet(html`<div class="stack"><h2>That file did not work</h2><p>${x.message} Nothing was changed.</p><button class="btn main wide" data-act="close">OK</button></div>`)}e.value=''}});
on({
  theme:e=>{save(s=>{s.settings.theme=e.v});applyTheme();redraw()},
  export:()=>{save(s=>{s.settings.lastBackup=today()});const u=URL.createObjectURL(new Blob([exportText(S())],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download=`steady-backup-${today()}.json`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),5000);toast('Backup saved to your downloads');redraw()},
  importGo:()=>{store.replace(ui.incoming);ui.incoming=null;store.damaged=false;closeSheet();applyTheme();toast('Backup restored');go('#/')},
  clearAsk:()=>sheet(html`<div class="stack"><h2>Delete everything?</h2><p>All sessions, sleep, tests and programs you made disappear from this phone. This cannot be undone without a backup.</p><button class="btn wide" data-act="export">Save a backup first</button><button class="btn danger wide" data-act="clearGo">Delete everything</button><button class="btn wide plain" data-act="close">Cancel</button></div>`),
  clearGo:()=>{store.clear();for(const k in ui)delete ui[k];closeSheet();applyTheme();go('#/')},
});
