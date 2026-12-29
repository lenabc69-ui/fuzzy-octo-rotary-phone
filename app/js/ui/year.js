// The calendar: the whole year, one month close up, and what one day holds.
import {html,top,icon,chev,on} from './dom.js';
import {S,today,ui,redraw} from './ctx.js';
import {longDate,longDay} from '../engine/dates.js';
import {plannedRow} from './week.js';
import {yearDays,monthsOf,yearsOf} from '../engine/calendar.js';
const C=()=>ui.cal||(ui.cal={y:Number(today().slice(0,4)),m:Number(today().slice(5,7))-1,d:today()});
const entries=n=>`${n} ${n===1?'entry':'entries'}`;
// done: a session or an activity. small: mobility only. plan: still to come.
const markOf=x=>!x?'':x.logs.some(l=>l.kind!=='mobility')?'done':x.logs.length?'small':x.plan||x.planned?'plan':'';
const said=(x,d,t)=>[longDay(d),d===t&&'today',x&&x.logs.length&&x.logs.map(l=>l.title||'Session').join(', ')+', done',x&&x.plan&&`${x.plan.name}, planned`,...(x&&x.planned||[]).map(p=>`${p.title}, planned by you`)].filter(Boolean).join(', ');
export function year(){
  const s=S(),t=today(),c=C(),days=yearDays(s,t,c.y),months=monthsOf(c.y),[lo,hi]=yearsOf(s,t),mo=months[c.m],pad=n=>Array.from({length:n},()=>html`<i></i>`);
  const logs=mo.days.flatMap(d=>days[d]?.logs||[]),count=m=>m.days.reduce((a,d)=>a+(days[d]?.logs.length||0),0),x=c.d&&days[c.d],total=Object.values(days).flatMap(d=>d.logs);
  return html`<div class="stack">${top('Calendar','#/')}
  <p class="today">Today is <b>${longDate(t)}</b></p>
  <section class="card cal gap2"><div class="row between"><button class="icon" data-act="calYear" data-v="-1" aria-label="Year before" ${c.y<=lo?html`disabled`:''}>${icon('back')}</button><h2>${c.y}</h2><button class="icon" data-act="calYear" data-v="1" aria-label="Year after" ${c.y>=hi?html`disabled`:''}>${chev}</button></div>
   <div class="year">${months.map((m,i)=>html`<button data-act="calMonth" data-v="${i}" aria-pressed="${i===c.m?'true':'false'}" aria-label="${m.name}, ${entries(count(m))}"><b>${m.name.slice(0,3)}</b><span class="dots7" aria-hidden="true">${pad(m.lead)}${m.days.map(d=>html`<i class="d ${markOf(days[d])} ${d===t?'now':''}"></i>`)}</span></button>`)}</div>
   <p class="legend"><span><i class="d done"></i>Session</span><span><i class="d small"></i>Mobility</span><span><i class="d plan"></i>Planned</span><span><i class="d now"></i>Today</span></p>
   ${total.length>0&&html`<p class="mut">${entries(total.length)} in ${c.y}, ${total.reduce((a,l)=>a+(l.minutes||0),0)} min.</p>`}</section>
  <section class="card cal gap2"><h2>${mo.name} ${c.y}</h2>
   <div class="month">${['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d=>html`<small aria-hidden="true">${d}</small>`)}${pad(mo.lead)}${mo.days.map(d=>html`<button class="${markOf(days[d])} ${d===t?'now':''}" data-act="calDay" data-v="${d}" aria-pressed="${d===c.d?'true':'false'}" ${d===t?html`aria-current="date"`:''} aria-label="${said(days[d],d,t)}"><b>${Number(d.slice(8))}</b></button>`)}</div>
   ${logs.length>0&&html`<p class="mut">${entries(logs.length)}, ${logs.reduce((a,l)=>a+(l.minutes||0),0)} min.</p>`}</section>
  ${c.d&&html`<section class="card" aria-live="polite"><h2>${longDay(c.d)}${c.d===t?', today':''}</h2>${x?html`<ul class="list">${x.logs.map(l=>html`<li><a class="item" href="#/entry/${encodeURIComponent(l.id)}"><span class="grow"><b>${l.title||'Session'}</b><small>Done, ${l.minutes} min</small></span>${chev}</a></li>`)}${x.plan&&html`<li><a class="item" href="#/${x.plan.easy?'flow':'session'}/${encodeURIComponent(x.plan.id)}"><span class="grow"><b>${x.plan.name}</b><small>Planned, ${x.plan.easy?'easy session':`session ${x.plan.id}`}</small></span>${chev}</a></li>`}${(x.planned||[]).map(p=>plannedRow(p,c.d===t))}</ul>`:html`<p class="mut">${c.d<t?'Nothing logged.':'Nothing planned.'}</p>`}</section>`}</div>`;
}
on({
  calYear:e=>{const c=C(),t=today();c.y+=Number(e.v);const now=c.y===Number(t.slice(0,4));c.m=now?Number(t.slice(5,7))-1:0;c.d=now?t:null;redraw()},
  calMonth:e=>{const c=C(),t=today();c.m=Number(e.v);c.d=t.slice(0,7)===`${c.y}-${String(c.m+1).padStart(2,'0')}`?t:null;redraw()},
  calDay:e=>{C().d=e.v;redraw()},
});
