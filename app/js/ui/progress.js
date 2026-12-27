import {html,top,fig,chev,on,plural} from './dom.js';
import {S,today,map,ui,redraw,stepOf,levelText,addDays} from './ctx.js';
import {mondayOf,niceDate} from '../engine/dates.js';
import {weekSummary,suggestions} from '../engine/insight.js';
import {TESTS} from '../content/tests.js';
import {barChart} from './charts.js';
import {suggestionCard} from './home.js';
export function progress(){
  const s=S(),t=today(),m=map(),mon=mondayOf(t),weeks=Array.from({length:8},(_,i)=>{const d=addDays(mon,-7*(7-i)),w=weekSummary(s,d);return {d,v:w.minutes,n:w.main+w.other}});
  const ex=[...new Set(s.logs.flatMap(l=>(l.items||[]).map(i=>i.ex)))].filter(k=>m[k]),logs=[...s.logs].sort((a,b)=>a.date<b.date?1:a.date>b.date?-1:0),show=ui.more||10;
  const z=Object.entries(s.sleep).filter(([d])=>d>addDays(t,-7)&&d<=t).map(([,v])=>v.hours),sug=suggestions(s,m);
  const tested=TESTS.map(q=>({q,r:s.tests.filter(x=>x.results[q.id]!=null)})).filter(o=>o.r.length),val=(q,v)=>q.choices?q.choices[v]:`${v} ${q.unit}`;
  if(!s.logs.length)return html`<div class="stack">${top('Progress')}<section class="card gap3">${html`<div style="max-width:200px;margin:0 auto">${fig('squat')}</div>`}<h2>Nothing logged yet</h2><p>Your sessions, steps and test results appear here after the first one.</p></section><a class="btn" href="#/exercises">Browse exercises</a></div>`;
  return html`<div class="stack">${top('Progress')}${sug.map(g=>suggestionCard(g,m))}
  <section class="card gap3"><h2>Minutes per week</h2>${barChart(weeks,'weeks','min')}<details><summary>Show as a table</summary><table><thead><tr><th>Week of</th><th class="n">Entries</th><th class="n">Minutes</th></tr></thead><tbody>${weeks.map(w=>html`<tr><td>${niceDate(w.d)}</td><td class="n">${w.n}</td><td class="n">${w.v}</td></tr>`)}</tbody></table></details>${z.length>0&&html`<p>Sleep: ${Math.round(10*z.reduce((a,b)=>a+b,0)/z.length)/10} h on average, over ${plural(z.length,'logged night')} this past week.</p>`}</section>
  ${ex.length>0&&html`<section class="card"><h2>Your steps</h2><ul class="list">${ex.map(k=>{const x=m[k],n=stepOf(x);return html`<li><a class="item" href="#/ex/${k}">${fig(x.pose,'thumb')}<span class="grow"><b>${x.name}</b><small>${x.steps[n].n} · step ${n+1} of ${x.steps.length}</small></span><span class="tag">${s.stopped.includes(k)?'Left out':levelText(x,n)}</span></a></li>`})}</ul></section>`}
  <section class="card"><a class="item" href="#/year"><span class="grow"><b>Calendar of the year</b><small>Every session on its day, and what is planned</small></span>${chev}</a></section>
  <a class="btn wide" href="#/exercises">All exercises</a>
  ${tested.length>0&&html`<section class="card gap2"><h2>Tests</h2><table><thead><tr><th>Test</th><th class="n">First</th><th class="n">Latest</th></tr></thead><tbody>${tested.map(({q,r})=>html`<tr><td>${q.name}</td><td class="n">${val(q,r[0].results[q.id])}</td><td class="n">${r.length>1?val(q,r[r.length-1].results[q.id]):'–'}</td></tr>`)}</tbody></table></section>`}
  <section class="card"><h2>History</h2><ul class="list">${logs.slice(0,show).map(l=>html`<li><a class="item" href="#/entry/${encodeURIComponent(l.id)}"><span class="grow"><b>${l.title||'Session'}</b><small>${niceDate(l.date)} · ${l.minutes} min${l.note?` · ${l.note}`:''}</small></span>${chev}</a></li>`)}</ul>${logs.length>show&&html`<button class="btn wide" data-act="moreLogs">Show more</button>`}</section></div>`;
}
on({moreLogs:()=>{ui.more=(ui.more||10)+20;redraw()}});
