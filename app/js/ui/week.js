// Changing a week from the days someone can train, and putting a workout on a day.
import {okUrl,html,top,choose,on,sheet,closeSheet,toast,icon,plural} from './dom.js';
import {S,save,today,map,ui,redraw,go,newId,addDays} from './ctx.js';
import {weekView,plannedOn} from '../engine/today.js';
import {options,applyWeek,resetWeek,clash} from '../engine/reschedule.js';
import {MUSCLES} from '../engine/load.js';
import {mondayOf,niceDate,longDay,dayName} from '../engine/dates.js';

const LEN=[[10,'10'],[20,'20'],[30,'30+']];
const list=l=>l.length<2?l.join(''):`${l.slice(0,-1).join(', ')} and ${l[l.length-1]}`;
const mondayFor=(s,t)=>{const v=weekView(s,t);return v&&v.monday};
function form(){
  if(ui.week)return ui.week;
  const s=S(),t=today(),monday=mondayFor(s,t);return monday?ui.week=fill({monday,first:monday}):{};
}
// Starts from the week as it stands, so there is only something to tick when something changes.
function fill(f){
  const v=weekView(S(),today(),f.monday);f.days={};f.mode=null;
  for(const d of v.days)if(d.main&&!d.done)f.days[d.date]=d.min||30;return f;
}
const chosen=(o,f)=>o.options.find(x=>x.mode===f.mode)||(o.options.length===1?o.options[0]:null);
const plan=o=>o.items.length?html`<ul class="list">${o.items.map(i=>html`<li><div class="item"><span class="mut day">${dayName(i.date)}</span><span class="grow"><b>${i.test?`Test day ${i.test[1]}`:i.name}</b><small>Session ${i.id}, ${i.min<30?`${i.min} min version`:'full length'}</small></span></div></li>`)}</ul>`:html`<p class="mut">No session this week.</p>`;
export function week(){
  const s=S(),t=today(),f=form();if(!f.monday)return html`<div class="stack">${top('Change my week','#/program')}<section class="card gap3"><p>No program is running.</p><a class="btn main" href="#/programs">Choose a program</a></section></div>`;
  const v=weekView(s,t,f.monday),free=Object.entries(f.days).map(([date,min])=>({date,min})),o=options(s,t,f.monday,free,map());
  if(!o)return html`<div class="stack">${top('Change my week','#/program')}<section class="card"><p>${v.clock.status==='finished'?'The program is complete, so there is nothing to move.':'The program is paused, so nothing is planned. Come back first, then change the week.'}</p></section></div>`;
  const pick=chosen(o,f),next=addDays(f.first,7);
  return html`<div class="stack">${top('Change my week','#/program')}
  ${choose('Which week?','wkWhich',[[f.first,v.clock.status==='before'?'First week':'This week'],[next,'The next one']],f.monday,{seg:true})}
  <section class="card gap2"><h2>When can you train?</h2><p class="mut">Tap the days, then the minutes you have.</p><ul class="list">${v.days.map(d=>{const past=d.date<t||d.date<s.active.start,onIt=f.days[d.date]!=null,extra=plannedOn(s,d.date);
    if(d.done||past)return html`<li><div class="item"><span class="mut day">${dayName(d.date)}</span><span class="grow mut">${d.done?`Session ${d.main}, done`:'Gone'}</span></div></li>`;
    return html`<li class="can"><button class="chip" data-act="wkDay" data-k="${d.date}" aria-pressed="${onIt?'true':'false'}" aria-label="${longDay(d.date)}">${dayName(d.date)} ${Number(d.date.slice(8))}</button>${onIt?html`<div class="lens" role="group" aria-label="Minutes on ${longDay(d.date)}">${LEN.map(([n,l])=>html`<button class="chip" data-act="wkMin" data-k="${d.date}" data-v="${n}" aria-pressed="${f.days[d.date]===n?'true':'false'}" aria-label="${l} minutes">${l}</button>`)}</div>`:html`<small class="grow">${extra.length?extra.map(x=>x.title).join(', '):'Not training'}</small>`}</li>`})}</ul></section>
  ${o.back&&html`<p class="mut">You are easing back in. This week is extra, so whatever does not fit is simply left out.</p>`}
  ${o.options.length>1&&html`<section class="gap2"><h2>${o.options[0].left.length===1?'One session does':`${o.options[0].left.length} sessions do`} not fit. What would you like?</h2><div class="gap2">${o.options.map(x=>html`<button class="card pick gap2" data-act="wkMode" data-v="${x.mode}" aria-pressed="${f.mode===x.mode?'true':'false'}"><b>${x.mode==='carry'?'Move on to next week':'Keep the end date'}</b><span>${x.mode==='carry'?`${list(x.left)} ${x.left.length===1?'comes':'come'} first next week. Nothing is skipped.`:x.items.length?`You do ${list(x.items.map(i=>i.id))}, which ${x.items.length===1?'covers':'cover'} the most. ${list(x.left)} ${x.left.length===1?'is':'are'} left out.`:'This week’s sessions are left out.'}</span><small>The program ends ${niceDate(x.end)}.</small></button>`)}</div></section>`}
  ${pick&&html`<section class="card gap2" aria-live="polite"><h2>The new week</h2>${plan(pick)}${pick.notes.map(n=>html`<p class="mut">${n}</p>`)}${o.options.length===1&&html`<p class="mut">The program ends ${niceDate(pick.end)}.</p>`}</section>`}
  <button class="btn main big" data-act="wkSave" ${pick?'':html`disabled`}>${pick?'Save this week':'Choose one of the two'}</button>
  ${v.rebuilt&&html`<button class="btn" data-act="wkReset">Back to the usual week</button>`}</div>`;
}
const snapshot=mon=>{const s=S();return JSON.stringify({mon,program:s.active.programId,start:s.active.start,r:s.active.rebuilt?.[mon]??null,m:s.moves[mon]??null})};
on({
  wkWhich:e=>{const f=form();f.monday=e.v;fill(f);redraw()},
  wkDay:e=>{const f=form();if(f.days[e.k]==null)f.days[e.k]=30;else delete f.days[e.k];redraw()},
  wkMin:e=>{form().days[e.k]=Number(e.v);redraw()},
  wkMode:e=>{form().mode=e.v;redraw()},
  wkSave:()=>{const f=form(),free=Object.entries(f.days).map(([date,min])=>({date,min})),o=options(S(),today(),f.monday,free,map()),x=o&&chosen(o,f);if(!x)return;
    const was=snapshot(f.monday);save(s=>applyWeek(s,f.monday,x));ui.week=null;ui.undo=was;go('#/program')},
  wkReset:()=>{const mon=form().monday,was=snapshot(mon);save(s=>resetWeek(s,mon));ui.week=null;ui.undo=was;go('#/program')},
  wkUndo:()=>{const u=JSON.parse(ui.undo||'null'),a=S().active;ui.undo=null;if(!u||!a||a.programId!==u.program||a.start!==u.start){redraw();return}
    save(s=>{resetWeek(s,u.mon);if(u.r)s.active.rebuilt={...s.active.rebuilt,[u.mon]:u.r};if(u.m)s.moves[u.mon]=u.m});toast('Back to how it was');redraw()},
});
export const undoCard=()=>ui.undo?html`<section class="card soft row"><p class="grow"><b>Week changed.</b></p><button class="btn" data-act="wkUndo">Undo</button></section>`:'';

// Put a workout, a video or an activity on a day. item: {kind, ref, title, min, load}
export function askDay(item){
  ui.put=item;const s=S(),t=today();
  sheet(html`<div class="stack"><h2>Put it on a day</h2><p class="mut">${item.title}, ${item.min} min</p><div class="gap2">${Array.from({length:10},(_,i)=>addDays(t,i)).map(d=>{const v=weekView(s,t,mondayOf(d)),x=v&&v.days.find(q=>q.date===d),p=plannedOn(s,d);return html`<button class="btn wide between" data-act="putOn" data-v="${d}"><span>${d===t?'Today':niceDate(d)}</span><small>${[x&&x.main&&`Session ${x.main}`,...p.map(q=>q.title)].filter(Boolean).join(', ')||'Free'}</small></button>`})}</div><button class="btn wide plain" data-act="close">Cancel</button></div>`);
}
const place=date=>{const x={id:newId(),date,...ui.put};save(s=>{s.planned=[...s.planned.filter(p=>p.date>=addDays(today(),-60)),x]});ui.put=null;closeSheet();toast(`Planned for ${date===today()?'today':niceDate(date)}`);redraw()};
on({
  putOn:e=>{const c=clash(S(),today(),{date:e.v,load:ui.put.load||{}},map());if(!c){place(e.v);return}
    sheet(html`<div class="stack"><h2>Close to session ${c.with}</h2><p>Session ${c.with} is ${c.date===e.v?'on the same day':`on ${niceDate(c.date)}`} and works your ${list(c.shared.map(g=>MUSCLES[g]))} hard too.${c.better?` ${niceDate(c.better)} leaves more rest.`:''}</p>${c.better&&html`<button class="btn main wide" data-act="putYes" data-v="${c.better}">Use ${niceDate(c.better)}</button>`}<button class="btn wide" data-act="putYes" data-v="${e.v}">Keep ${e.v===today()?'today':niceDate(e.v)}</button><small>It is fine to train two days in a row. Just start a little lighter on the second.</small></div>`)},
  putYes:e=>place(e.v),
  putOff:e=>{save(s=>{s.planned=s.planned.filter(x=>x.id!==e.k)});toast('Taken off your plan');redraw()},
  putLog:e=>{const x=S().planned.find(p=>p.id===e.k);if(!x)return;ui.log={kind:'sport',title:x.title,preset:true,ref:null,minutes:x.min,effort:5,wrists:(x.load?.wrists||0)>1,note:'',date:today(),from:x.id,sport:x.sport};location.hash='#/log'},
});
const linkOf=x=>x.kind==='flow'?`#/flow/${x.ref}`:x.kind==='own'?`#/workout/${x.ref}`:null;
export const plannedRow=(x,now)=>{const to=linkOf(x);return html`<li class="row">${to?html`<a class="item grow" href="${to}"><span class="grow"><b>${x.title}</b><small>${x.done?'Done':`Planned by you, ${x.min} min`}</small></span></a>`:x.kind==='video'&&okUrl(x.url)?html`<a class="item grow" href="${okUrl(x.url)}" target="_blank" rel="noopener noreferrer"><span class="grow"><b>${x.title}</b><small>${x.done?'Done':`Video on YouTube, ${x.min} min`}</small></span></a>`:html`<div class="item grow"><span class="grow"><b>${x.title}</b><small>${x.done?'Done':`Planned by you, ${x.min} min`}</small></span></div>`}${!x.done&&!to&&now&&html`<button class="btn" data-act="putLog" data-k="${x.id}">Log it</button>`}${!x.done&&html`<button class="icon" data-act="putOff" data-k="${x.id}" aria-label="Take ${x.title} off the plan">${icon('close')}</button>`}</li>`};
export const plannedToday=()=>{const l=plannedOn(S(),today());return l.length?html`<section class="card"><h2>${l.length===1?'Also on your plan today':'Also on your plan'}</h2><ul class="list">${l.map(x=>plannedRow(x,true))}</ul></section>`:''};
