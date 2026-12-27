// Mobility, stretching and advice
import {html,top,fig,chev,hero,icon,choose,stepper,on,toast} from './dom.js';
import {S,save,today,ui,redraw,go} from './ctx.js';
import {STAGES,FOCUS,STRETCHES,morningFlow} from '../content/mobility.js';
import {ADVICE,SAFETY} from '../content/advice.js';
import {TESTS} from '../content/tests.js';
import {mobilityReview,change} from '../engine/mobility.js';
import {flowsSince,mobilityDue} from '../engine/today.js';
import {niceDate,diffDays} from '../engine/dates.js';
import {mins} from './workouts.js';

const M=TESTS.filter(t=>t.mobility);
export function mobility(){
  const s=S(),m=s.mobility,last=m.checks[m.checks.length-1],prev=m.checks[m.checks.length-2],n=flowsSince(s,last&&last.date),due=mobilityDue(s,today());
  return html`<div class="stack">${top('Mobility')}
  ${hero({eyebrow:`${mins(morningFlow(m.stage,m.focus))} min, stage ${m.stage} of 3`,title:'Morning mobility',sub:STAGES[m.stage-1],pose:'downdog',cls:'low',foot:html`<a class="btn main" href="#/flow/morning">${icon('play')}Open</a>`})}
  <section class="card gap3">${choose('Extra time on','mFocus',Object.entries(FOCUS),m.focus)}</section>
  <section class="card"><h2>Longer stretching</h2><ul class="list">${STRETCHES.map(e=>html`<li><a class="item" href="#/flow/${e.id}">${fig({E1:'pikesit',E2:'pigeon',E3:'child'}[e.id],'thumb')}<span class="grow"><b>${e.name}</b><small>${mins(e.build(m.stage))} min</small></span>${chev}</a></li>`)}</ul></section>
  <section class="card gap3"><h2>Monthly check</h2><p>${last?`Last check ${niceDate(last.date)}. ${n} ${n===1?'flow':'flows'} since. ${due?'A new check is ready.':`Next one in ${28-diffDays(last.date,today())} days.`}`:'Six quick measures set your starting point. The flows then change as you improve.'}</p>
  ${last&&html`<table><thead><tr><th>Measure</th><th class="n">Last</th><th class="n">Change</th></tr></thead><tbody>${M.filter(t=>last.values[t.id]!=null).map(t=>{const c=prev&&prev.values[t.id]!=null?change(t.id,prev.values[t.id],last.values[t.id]):null;return html`<tr><td>${t.name}</td><td class="n">${last.values[t.id]} cm</td><td class="n">${c==null?'–':c>0?`${c} cm better`:c<0?`${-c} cm tighter`:'same'}</td></tr>`})}</tbody></table>`}
  <a class="btn ${due?'main':''}" href="#/mobcheck">${last?'New check':'Do the check'}</a></section></div>`;
}
export function mobCheck(){
  const last=S().mobility.checks[S().mobility.checks.length-1],f=ui.mob||(ui.mob={values:{},on:{}});
  if(f.result)return html`<div class="stack">${top('Check saved','#/mobility')}<section class="card ${f.result.move==='up'?'soft':''} gap3"><h2>${f.result.move==='up'?`Ready for stage ${S().mobility.stage+1}: ${STAGES[S().mobility.stage].toLowerCase()}`:'Stay at this stage'}</h2><p>${f.result.reason}</p>${f.result.move==='up'?html`<button class="btn main" data-act="mobUp">Move on</button><button class="btn" data-act="mobEnd">Not yet</button>`:html`<button class="btn main" data-act="mobEnd">OK</button>`}</section></div>`;
  return html`<div class="stack">${top('Mobility check','#/mobility')}<p>Warm up for two minutes first. Measure in centimetres, always the same way. Skip any that hurts.</p>
  ${M.map(t=>{const v=f.values[t.id]??last?.values[t.id]??0,used=f.on[t.id];return html`<section class="card gap3"><div class="row"><div class="grow gap2"><h2>${t.name}</h2><p class="mut">${t.how}</p></div>${fig(t.pose,'thumb')}</div><div class="row between">${stepper('mobV',used?`${v} cm`:'–',t.name,'sm',t.id)}<button class="chip" data-act="mobOn" data-k="${t.id}" aria-pressed="${used?'true':'false'}">${used?'Measured':'Use this'}</button></div></section>`})}
  <button class="btn main big" data-act="mobSave" ${Object.values(f.on).some(Boolean)?'':html`disabled`}>Save check</button></div>`;
}
const lastV=k=>S().mobility.checks[S().mobility.checks.length-1]?.values[k]??0;
on({
  mFocus:e=>{save(s=>{s.mobility.focus=e.v});redraw()},
  mobV:e=>{const f=ui.mob,t=TESTS.find(x=>x.id===e.k),v=(f.values[e.k]??lastV(e.k))+(f.on[e.k]?Number(e.v):0);f.on[e.k]=true;f.values[e.k]=t.signed?v:Math.max(0,v);redraw()},
  mobOn:e=>{const f=ui.mob;f.on[e.k]=!f.on[e.k];f.values[e.k]=f.values[e.k]??lastV(e.k);redraw()},
  mobSave:()=>{const f=ui.mob,s=S(),last=s.mobility.checks[s.mobility.checks.length-1],next=Object.fromEntries(Object.entries(f.values).filter(([k])=>f.on[k]));
    f.result=mobilityReview({stage:s.mobility.stage,flows:flowsSince(s,last&&last.date),prev:last&&last.values,next});save(x=>x.mobility.checks.push({date:today(),values:next}));redraw()},
  mobUp:()=>{save(s=>{s.mobility.stage=Math.min(3,s.mobility.stage+1)});ui.mob=null;toast('New stage. Your flows have changed.');go('#/mobility')},mobEnd:()=>{ui.mob=null;go('#/mobility')},
});

export function advice(){
  const tags=['All',...new Set(ADVICE.map(a=>a.tag))],cur=ui.tag||'All';
  return html`<div class="stack">${top('Advice','#/')}<section class="card warn gap2"><h2>Not medical advice</h2><p>${SAFETY}</p></section>${choose('Topic','tag',tags.map(t=>[t,t]),cur)}
  ${ADVICE.filter(a=>cur==='All'||a.tag===cur).map(a=>html`<section class="card gap2"><span class="eyebrow">${a.tag}</span><h2>${a.title}</h2><p>${a.text}</p>${a.sources?a.sources.map(r=>html`<small>Source: <a href="${r.url}" target="_blank" rel="noopener noreferrer">${r.who}, ${r.year}. ${r.title}</a></small>`):html`<small>General coaching practice, no study cited.</small>`}</section>`)}<small>Studies found through PubMed and checked on 27 December 2026.</small></div>`;
}
on({tag:e=>{ui.tag=e.v;redraw()}});
