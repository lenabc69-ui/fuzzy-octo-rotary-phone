import {html,top,choose,on,onInput,toast,sheet,closeSheet,icon} from './dom.js';
import {S,save,today,ui,redraw,go,newId,map,addDays} from './ctx.js';
import {programOf} from '../engine/today.js';
import {ACTIVITIES} from '../content/sports.js';
import {cleanName,usedNames} from '../engine/named.js';
import {niceDate} from '../engine/dates.js';
import {sessionStats,kcalNote} from './stats.js';
import {askDay} from './week.js';
import {loadOfActivity} from '../engine/load.js';
const L=()=>ui.log||(ui.log={kind:null,title:null,ref:null,minutes:30,effort:5,wrists:false,note:'',date:today()});
export const effortName=e=>e==null?'':e<=3?'easy':e<=6?'right':'hard';

const named=f=>f.kind==='sport'&&f.title==='Other'?cleanName(f.name)||'Other':f.title;
export function quickLog(){
  const f=L(),p=programOf(S());
  return html`<div class="stack">${top('Log something','#/')}
  ${f.preset?html`<section class="card"><h2>${f.title}</h2></section>`:html`${choose('What did you do?','lKind',[...(p?[['program','A program session']]:[]),['mobility','Mobility'],['sport','Something else']],f.kind)}
  ${f.kind==='program'&&choose('Which one?','lRef',p.sessions.map(s=>[s.id,`${s.id} · ${s.name}`]),f.ref)}
  ${f.kind==='sport'&&choose('Which activity?','lTitle',ACTIVITIES.map(a=>[a,a]),f.title)}${f.kind==='sport'&&f.title==='Other'&&html`<label class="field">What was it?<input data-in="lName" maxlength="40" autocomplete="off" list="used" placeholder="Tennis, padel, hiking…" value="${f.name||''}"><small>Any sport or activity. This name appears in your log and statistics.</small></label><datalist id="used">${usedNames(S()).map(n=>html`<option value="${n}"></option>`)}</datalist>`}`}
  ${f.kind&&html`${choose('How long?','lMin',[...new Set([10,20,30,45,60,90,f.minutes])].sort((a,b)=>a-b).map(n=>[n,`${n} min`]),f.minutes)}
   ${choose('How hard?','lEff',[[3,'Easy'],[5,'Right'],[8,'Hard']],f.effort)}
   ${f.kind==='sport'&&html`<label class="check"><input type="checkbox" data-in="lWrists" ${f.wrists?html`checked`:''}>It worked my wrists or shoulders</label>`}
   <label class="field">When<input type="date" data-in="lDate" value="${f.date}" max="${today()}"></label>
   <label class="field">Note (optional)<textarea rows="2" maxlength="500" data-in="lNote">${f.note}</textarea></label>
   <button class="btn main big" data-act="lSave" ${(f.kind==='program'&&!f.ref)||(f.kind==='sport'&&!f.title)?html`disabled`:''}>Save</button>${f.kind==='sport'&&!f.preset&&f.title&&html`<button class="btn" data-act="lLater">${icon('plan')}Plan it for a day instead</button>`}`}</div>`;
}
on({
  lLater:()=>{const f=L();askDay({kind:'activity',ref:null,title:named(f),min:f.minutes,load:f.effort<=3?{}:loadOfActivity(f.title),...(f.title==='Other'?{sport:'other'}:{})})},
  lKind:e=>{const f=L();f.kind=e.v;if(e.v==='mobility'&&f.minutes===30)f.minutes=10;redraw()},lRef:e=>{L().ref=e.v;redraw()},lTitle:e=>{L().title=e.v;redraw()},lMin:e=>{L().minutes=Number(e.v);redraw()},lEff:e=>{L().effort=Number(e.v);redraw()},
  lSave:()=>{const f=L(),p=programOf(S());if(!/^\d{4}-\d\d-\d\d$/.test(f.date)||f.date>today()){toast('Choose today or an earlier day');return}
    const title=f.kind==='program'?p.sessions.find(s=>s.id===f.ref).name:f.kind==='mobility'?'Mobility':named(f);
    save(s=>s.logs.push({id:newId(),date:f.date,kind:f.kind,ref:f.kind==='program'?f.ref:undefined,program:f.kind==='program'?p.id:undefined,title,minutes:f.minutes,effort:f.effort,wrists:f.kind==='sport'?f.wrists:undefined,note:f.note.trim(),quick:true,...(f.from?{from:f.from,sport:f.sport}:f.kind==='sport'&&f.title==='Other'?{sport:'other'}:{})}));
    ui.log=null;toast('Logged');go('#/')},
});
onInput({lName:e=>{L().name=e.value},enName:(e,ev)=>{if(ev.type!=='change')return;const n=cleanName(e.value);if(!n){e.value=S().logs.find(x=>x.id===e.dataset.id).title;return}save(s=>{const l=s.logs.find(x=>x.id===e.dataset.id);l.title=n;l.sport='other'});toast('Saved');redraw()},
  lWrists:e=>{L().wrists=e.checked},lDate:e=>{L().date=e.value},lNote:e=>{L().note=e.value}});

// One saved entry: look, correct, delete
export function entry(id){
  const l=S().logs.find(x=>x.id===id),m=map();if(!l)return html`<div class="stack">${top('Not found','#/progress')}</div>`;
  return html`<div class="stack">${top(l.title||'Session',ui.cal?'#/year':'#/progress')}<p class="mut">${niceDate(l.date)}${l.effort?` · ${effortName(l.effort)}`:''}${l.light&&l.light!=='green'?` · lighter day`:''}</p>
  <section class="card gap3">${sessionStats(l)}${kcalNote()}</section>
  ${l.items&&l.items.length>0&&html`<section class="card gap3"><h2>Sets</h2>${l.items.map((i,n)=>html`<label class="field">${m[i.ex]?m[i.ex].name:i.ex}<small>${m[i.ex]?.steps[i.step]?.n||''}${i.rir!=null?` · ${i.rir===3?'3+':i.rir} left`:''}${i.pain?' · pain':''}</small><input data-in="enSets" data-k="${n}" data-id="${id}" inputmode="numeric" value="${i.sets.join(', ')}"></label>`)}<small>Separate sets with commas. Changes are saved as you leave the field.</small></section>`}
  ${l.kind==='sport'&&(l.sport==='other'||l.title==='Other')&&html`<label class="field">Activity<input data-in="enName" data-id="${id}" maxlength="40" value="${l.title==='Other'?'':l.title}" placeholder="What was it?"></label>`}
  <label class="field">Note<textarea rows="3" maxlength="500" data-in="enNote" data-id="${id}">${l.note}</textarea></label>
  <button class="btn danger" data-act="enDel" data-k="${id}">Delete this entry</button></div>`;
}
export const parseSets=t=>t.split(/[,\s]+/).filter(Boolean).map(Number).filter(n=>Number.isFinite(n)&&n>=0&&n<1000).map(Math.round);
onInput({enNote:e=>{save(s=>{s.logs.find(x=>x.id===e.dataset.id).note=e.value})},
  enSets:(e,ev)=>{if(ev.type!=='change')return;const v=parseSets(e.value);if(!v.length&&e.value.trim()){e.value=S().logs.find(x=>x.id===e.dataset.id).items[Number(e.dataset.k)].sets.join(', ');toast('Use numbers, like 8, 8, 7');return}save(s=>{s.logs.find(x=>x.id===e.dataset.id).items[Number(e.dataset.k)].sets=v});e.value=v.join(', ');toast('Saved')}});
on({enDel:e=>sheet(html`<div class="stack"><h2>Delete this entry?</h2><p>This cannot be undone.</p><button class="btn danger wide" data-act="enDelGo" data-k="${e.k}">Delete</button><button class="btn wide" data-act="close">Cancel</button></div>`),
  enDelGo:e=>{save(s=>{const l=s.logs.find(x=>x.id===e.k);if(l&&l.test)s.tests=s.tests.filter(t=>!(t.date===l.date&&t.day===Number(l.test[1])));s.logs=s.logs.filter(x=>x.id!==e.k)});closeSheet();toast('Deleted');go(ui.cal?'#/year':'#/progress')}});
