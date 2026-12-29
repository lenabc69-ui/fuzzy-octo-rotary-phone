import {html,top,fig,chev,icon,choose,stepper,on,onInput,sheet,closeSheet,toast,plural} from './dom.js';
import {S,save,today,map,ui,redraw,go,build,minutesOf,range,gear,stepOf,levelText,addDays,newId} from './ctx.js';
import {niceDate,mondayOf,weekday,diffDays} from '../engine/dates.js';
import {weekView,programsOf,programOf,aboutOf,blankProgram,blankSession,copyProgram,hasWork,weekMix} from '../engine/today.js';
import {historyOf} from '../engine/insight.js';
import {EXERCISES} from '../content/exercises.js';
import {moving} from './moving.js';
import {easyById} from '../content/easy.js';
import {MOVES} from '../content/moves.js';
import {heavy,keyOf,clampKg,suggestedKg} from '../engine/weight.js';
import {levelCard,checksCard,inside,lineOf} from './plans.js';
import {timed} from '../engine/compose.js';
import {lineChart} from './charts.js';
import {poseOf} from './home.js';
import {poseIn} from './workouts.js';
import {undoCard,plannedRow} from './week.js';
import './files.js';
import {running} from './plans.js';

const DAY=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
export function program(){
  const s=S(),t=today(),v=weekView(s,t);
  if(!v)return html`<div class="stack">${top('Program')}<section class="card gap3"><p>No program is running.</p><a class="btn main" href="#/programs">Choose a program</a></section></div>`;
  const c=v.clock,p=v.program,br=s.active.breaks,now=br.find(b=>b.from<=t&&(!b.to||t<b.to)),next=br.filter(b=>b.from>t),eased=s.easeWeeks.includes(mondayOf(t)),f=ui.brk,own=p.sessions.filter(hasWork).length,per=s.active.perWeek||own;
  const status={before:`Starts ${niceDate(s.active.start)}`,running:`Week ${c.week} of ${p.weeks}${p.phases?.[c.phase-1]?` · ${p.phases[c.phase-1]}`:''}`,paused:`Paused at week ${c.week}`,reentry:`Easing back in, before week ${c.week}`,finished:'Complete'}[c.status];
  return html`<div class="stack">${top('Program')}${undoCard()}
  <section class="card gap3"><div class="gap2"><h2>${p.name}</h2><p>${status}</p></div><div class="bar" aria-hidden="true"><i style="width:${Math.round(100*(c.status==='before'?0:c.status==='finished'?p.weeks:c.week-1)/p.weeks)}%"></i></div>${c.status!=='finished'&&html`<p class="mut">Ends around ${niceDate(c.end)}. Breaks and sessions you move on push this date back.</p>`}<div class="split"><a class="btn" href="#/plan/${p.id}">Look inside</a><a class="btn" href="#/programs">All programs</a></div></section>
  <section class="card"><h2>${c.status==='before'?'Your first week':'This week'}</h2><ul class="list">${v.days.map(d=>{const k=d.main,x=k&&p.sessions.find(q=>q.id===k),e=!k&&d.extra&&easyById(d.extra);
    const name=x?(v.tests[k]?`Test day ${v.tests[k][1]}`:x.name):e?e.name:'Rest';
    const sub=x?(d.done?'Done':`Session ${k}${v.weekOf[k]&&v.weekOf[k]<c.week?`, from week ${v.weekOf[k]}`:''}${d.min&&d.min<30?`, ${d.min} min`:''}`):e?(d.extraDone?'Done':d.easy?'Easy session':'Optional stretching'):'';
    const inner=html`<span style="width:3.2em" class="mut">${DAY[weekday(d.date)]}</span><span class="grow"><b>${name}</b><small>${sub}</small></span>`;
    return html`<li>${x||e?html`<a class="item" href="${x?'#/session/'+k:'#/flow/'+e.id}">${inner}${chev}</a>`:html`<div class="item">${inner}</div>`}</li>${d.planned.map(q=>plannedRow(q,d.date===t))}`})}</ul>${v.dropped.length>0&&html`<p class="mut">No room left for ${v.dropped.join(' and ')} this week. That is fine, or change the week below.</p>`}${['running','before','reentry'].includes(c.status)&&html`<a class="btn" href="#/week">${icon('plan')}Change my week</a>`}</section>
  ${c.status==='running'&&html`<section class="card gap2"><h2>${eased?'Lighter week is on':'Need a lighter week?'}</h2><p class="mut">${eased?'One set less everywhere until Sunday.':'One set less everywhere until Sunday. The program keeps its pace.'}</p><button class="btn" data-act="easeToggle">${eased?'Back to normal':'Make this week lighter'}</button></section>`}
  <section class="card gap3"><h2>${now?'You are on a break':'Breaks and holidays'}</h2>
   ${now?html`<p>Since ${niceDate(now.from)}${now.to?`, back ${niceDate(now.to)}`:''}.</p><button class="btn main" data-act="backNow">I’m back</button>`
   :html`<p class="mut">Freezes the program. Up to a week: you carry on where you were. Longer: one or two gentle weeks first.</p>${f?html`<label class="field">First day off<input type="date" data-in="brF" value="${f.from}"></label><label class="field">First day back (optional)<input type="date" data-in="brT" value="${f.to}"></label><div class="row"><button class="btn main grow" data-act="brSave">Save break</button><button class="btn" data-act="brNo">Cancel</button></div>`:html`<button class="btn" data-act="brNew">Take a break</button>`}`}
   ${next.map(b=>html`<div class="row between"><span>${niceDate(b.from)}${b.to?` to ${niceDate(addDays(b.to,-1))}`:''}</span><button class="btn plain" data-act="brDel" data-v="${b.from}">Cancel it</button></div>`)}
   ${br.some(b=>b.to&&b.to<=t)&&html`<details><summary>Past breaks</summary>${br.filter(b=>b.to&&b.to<=t).map(b=>html`<div class="row between"><span>${niceDate(b.from)}, ${plural(diffDays(b.from,b.to),'day')}</span><button class="btn plain" data-act="brDel" data-v="${b.from}">Remove</button></div>`)}</details>`}</section>
  ${own>0&&c.status!=='finished'&&html`<section class="card gap2">${choose('Sessions a week','perWeek',Array.from({length:8-Math.min(2,own)},(_,i)=>[i+Math.min(2,own),i+Math.min(2,own)]),per,{seg:true})}<p class="mut">${per<own?'The last ones of the week are left out.':weekMix(p,per)||'The program as it was made.'}</p></section>`}
  ${c.status!=='finished'&&levelCard(p)}${checksCard(p)}
  <section class="card"><h2>Sessions</h2><ul class="list">${p.sessions.map(x=>html`<li><a class="item" href="#/session/${x.id}"><span class="grow"><b>${x.id} · ${x.name}</b><small>Usually ${DAY[x.day]}</small></span>${chev}</a></li>`)}</ul></section></div>`;
}
on({
  perWeek:e=>{save(s=>{s.active.perWeek=Number(e.v)});redraw()},
  easeToggle:()=>{const m=mondayOf(today());save(s=>{s.easeWeeks=s.easeWeeks.includes(m)?s.easeWeeks.filter(x=>x!==m):[...s.easeWeeks,m]});redraw()},
  brNew:()=>{ui.brk={from:today(),to:''};redraw()},brNo:()=>{ui.brk=null;redraw()},
  brSave:()=>{const f=ui.brk,s=S(),ok=d=>/^\d{4}-\d\d-\d\d$/.test(d);
    if(!ok(f.from)||f.to&&(!ok(f.to)||f.to<=f.from)){toast('The day back must come after the first day off');return}
    if(s.active.breaks.some(b=>(!b.to||f.from<b.to)&&(!f.to||b.from<f.to))){toast('This overlaps another break');return}
    save(x=>{x.active.breaks.push({from:f.from,to:f.to||null});x.active.breaks.sort((a,b)=>a.from<b.from?-1:1)});ui.brk=null;toast(f.from<=today()?'Program paused. Enjoy.':'Break saved');redraw()},
  brDel:e=>{save(s=>{s.active.breaks=s.active.breaks.filter(b=>b.from!==e.v)});redraw()},
  backNow:()=>{const t=today();save(s=>{const b=s.active.breaks.find(x=>x.from<=t&&(!x.to||t<x.to));if(!b)return;if(b.from===t)s.active.breaks=s.active.breaks.filter(x=>x!==b);else b.to=t});toast('Welcome back');redraw()},
});
onInput({brF:e=>{ui.brk.from=e.value},brT:e=>{ui.brk.to=e.value}});

export function session(ref){
  const b=programOf(S())&&build(ref),m=map();if(!b)return html`<div class="stack">${top('Not found','#/program')}</div>`;
  const v=weekView(S(),today()),d=v.days.find(x=>x.main===ref);
  return html`<div class="stack">${top(b.name,'#/program')}<p class="mut">About ${minutesOf(b,b.disc)} minutes${d&&!d.done?` · planned ${niceDate(d.date)}`:''}</p>
  <div class="row"><a class="btn main grow" href="#/check/${ref}">${icon('play')}Start now</a>${d&&!d.done&&v.clock.status!=='before'&&html`<button class="btn" data-act="move" data-k="${ref}">Move it</button>`}</div>
  <section class="card"><ul class="list">${inside(b.items).map(i=>{if(i.t==='set'){const x=m[i.ex],g=gear(x,i.step);return html`<li><a class="item" href="#/ex/${i.ex}">${fig(x.pose,'thumb')}<span class="grow"><b>${x.name}</b><small>${x.steps[i.step].n}</small><small>${i.of} × ${range(i)}${g.length?` · ${g.join(', ')}`:''}</small></span>${chev}</a></li>`}
    return html`<li><div class="item">${fig(i.pose,'thumb')}<span class="grow"><b>${(i.title||i.name).replace(/, (left|right)$/,'')}</b>${i.note&&html`<small>${i.note}</small>`}<small>${i.t==='test'?'Test':lineOf(i)}</small></span></div></li>`})}</ul></section></div>`;
}

export function exercise(id){
  const s=S(),x=map()[id];if(!x)return html`<div class="stack">${top('Not found','#/progress')}</div>`;
  const st=stepOf(x),h=historyOf(s,id).filter(e=>e.sets.length),off=s.stopped.includes(id),m=map(),sw=s.swaps[id];
  const same=h.filter(e=>(x.steps[e.step]||x.steps[st]).unit===x.steps[st].unit).slice(-12);
  return html`<div class="stack">${top(x.name,'#/exercises')}${off&&html`<section class="card bad gap3"><h2>Left out for now</h2><p>You had pain with this one. See a doctor or physiotherapist, and bring it back when it feels right.</p><button class="btn" data-act="exBack" data-k="${id}">Bring it back</button></section>`}
  <section class="card gap3"><div style="max-width:240px;margin:0 auto;width:100%">${moving(x.pose,x.like||x.name,{counted:x.steps[st].unit!=='s'})}</div><ol>${x.how.map(t=>html`<li>${t}</li>`)}</ol>${x.avoid.length>0&&html`<p class="mut">Avoid: ${x.avoid.join('; ').toLowerCase()}.</p>`}${gear(x,st).length>0&&html`<p class="mut">You need: ${gear(x,st).join(', ')}.</p>`}</section>
  <section class="card"><h2>Steps</h2><ul class="list ladder">${x.steps.map((q,k)=>html`<li class="${k===st?'on':''}"><button class="item" data-act="exStep" data-k="${id}" data-v="${k}" aria-pressed="${k===st?'true':'false'}"><span class="num">${k+1}</span><span class="grow"><b>${q.n}</b><small>${range({...q,side:q.side??x.side})}${q.note?` · ${q.note}`:''}</small></span><span class="tag">${levelText(x,k)}</span></button></li>`)}</ul><p class="mut">Easier, expected and harder compare with this phase of the program. Tap a step to switch.</p></section>
  ${same.length>1&&html`<section class="card gap2"><h2>Average per set (${x.steps[st].unit==='s'?'seconds':'reps'})</h2>${lineChart(same.map(e=>({d:e.date,v:Math.round(10*e.sets.reduce((a,b)=>a+b,0)/e.sets.length)/10,note:x.steps[e.step]?.n||''})),'ex'+id)}</section>`}
  ${h.length>0&&html`<section class="card"><h2>History</h2><table><thead><tr><th>Day</th><th>Step</th><th class="n">Sets</th></tr></thead><tbody>${h.slice(-10).reverse().map(e=>html`<tr><td>${niceDate(e.date)}</td><td>${x.steps[e.step]?.n||''}</td><td class="n">${e.sets.join(', ')}</td></tr>`)}</tbody></table></section>`}
  ${(x.swaps||[]).some(k=>m[k])&&html`<section class="card gap2">${choose('Use something else from now on?','exSwap',[['','No'],...x.swaps.filter(k=>m[k]&&!s.stopped.includes(k)).map(k=>[k,m[k].name])],sw||'',{k:id})}</section>`}</div>`;
}
on({
  exStep:e=>{save(s=>{s.levels[e.k]=Number(e.v)});toast(`Next time: ${map()[e.k].steps[e.v].n}`);redraw()},
  exBack:e=>{save(s=>{s.stopped=s.stopped.filter(x=>x!==e.k);s.levels[e.k]=0;const h=historyOf(s,e.k);if(h.length)s.waited[e.k]=h[h.length-1].date});toast('Back, from the easiest step');redraw()},
  exSwap:e=>{const p=programOf(S());
    if(e.v&&p&&p.sessions.some(x=>{const has=x.blocks.flatMap(b=>b.items.map(i=>i.ex));return has.includes(e.k)&&has.some(q=>q!==e.k&&(S().swaps[q]||q)===e.v)})){toast(`${map()[e.v].name} is already in that session`);return}
    save(s=>{if(e.v)s.swaps[e.k]=e.v;else delete s.swaps[e.k]});redraw()},
});

export function exercises(){
  const s=S(),list=[...EXERCISES,...s.exercises],areas=[...new Set(list.map(x=>x.area))];
  return html`<div class="stack">${top('Exercises','#/progress')}${areas.map(a=>html`<section class="card"><h2>${a}</h2><ul class="list">${list.filter(x=>x.area===a).map(x=>html`<li><a class="item" href="#/ex/${x.id}">${fig(x.pose,'thumb')}<span class="grow"><b>${x.name}</b><small>Step ${stepOf(x)+1} of ${x.steps.length}: ${x.steps[stepOf(x)].n}</small></span>${s.stopped.includes(x.id)?html`<span class="tag">Left out</span>`:chev}</a></li>`)}</ul></section>`)}<a class="btn wide" href="#/newex">${icon('plus')}Create an exercise</a></div>`;
}

// Program library
export function programs(){
  const s=S(),card=p=>{const on=running(p),old=!on&&s.active?.programId===p.id&&weekView(s,today()).clock.status!=='finished';return html`<section class="card gap3"><div class="row"><div class="grow gap2"><h2>${p.name}</h2><small>${plural(p.weeks,'week')}, ${plural(p.sessions.length,'session')} a week</small></div>${on||old?html`<span class="tag">Running</span>`:fig(poseOf(p)==='stand'?poseIn({blocks:p.sessions.flatMap(x=>x.blocks)}):poseOf(p),'thumb')}</div>${p.about&&html`<p>${p.about}</p>`}<div class="chips">${!on&&html`<button class="btn main" data-act="prStart" data-k="${p.id}">${old?'Start the new version':'Start'}</button>`}${!p.custom&&html`<a class="btn" href="#/plan/${p.id}">Look inside</a>`}${p.custom?html`<a class="btn" href="#/edit/${p.id}">Edit</a><button class="btn" data-act="shSend" data-k="${p.id}">Share</button>`:''}${p.custom&&html`<button class="btn" data-act="prCopy" data-k="${p.id}">Copy</button>`}</div></section>`};
  return html`<div class="stack">${top('Programs','#/program')}${s.programs.length>0&&html`<h2>Mine</h2>${s.programs.map(card)}<h2>Ready-made</h2>`}${programsOf(s).filter(p=>!p.custom).map(card)}
  <button class="btn wide" data-act="prNew">${icon('plus')}Create a program</button><a class="btn wide" href="#/import">${icon('plus')}Import a PDF</a><button class="btn wide plain" data-act="shOpen">Open a shared file</button></div>`;
}
const find=id=>programsOf(S()).find(p=>p.id===id);
// The editor works on a program, or on one workout seen as a program with a single session.
const target=(s,id)=>{const w=s.workouts.find(x=>x.key===id);return w?{workout:w,sessions:[w],weeks:1}:s.programs.find(x=>x.id===id)};
const edit=f=>{save(s=>{const p=target(s,ui.editId);if(!p)return;f(p);if(!p.workout&&s.active&&s.active.programId===p.id)s.active.weeks=p.weeks});redraw()};
on({
  prCopy:e=>{const c=copyProgram(find(e.k),programsOf(S()),ui.plan?.id===e.k?ui.plan:aboutOf(S()));save(s=>s.programs.push(c));toast('Copied. This one is yours to change.');go('#/edit/'+c.id)},
  prNew:()=>{const p=blankProgram('My program',programsOf(S()));save(s=>s.programs.push(p));go('#/edit/'+p.id)},
  wkPlan:e=>{const w=S().workouts.find(x=>x.key===e.k),p=blankProgram(w.name,programsOf(S()));p.sessions=[fromWorkout(w,'A',0)];save(s=>s.programs.push(p));toast('Now choose the days, and add more sessions if you like');go('#/edit/'+p.id)},
  prDelAsk:e=>sheet(html`<div class="stack"><h2>Delete this program?</h2><p>Your log stays. The program itself cannot be brought back.</p><button class="btn danger wide" data-act="prDel" data-k="${e.k}">Delete</button><button class="btn wide" data-act="close">Cancel</button></div>`),
  prDel:e=>{save(s=>{s.programs=s.programs.filter(p=>p.id!==e.k);if(s.active&&s.active.programId===e.k)s.active=null});closeSheet();toast('Program deleted');go('#/programs')},
});
const fromWorkout=(w,id,day)=>({id,name:w.name,day,blocks:JSON.parse(JSON.stringify(w.blocks))});

// Editor
const PART={warm:'Warm-up',warm2:'Get ready',flow:'Flow',skill:'Skill',super:'Back to back',finish:'Finisher',straight:'Main part',cool:'Cool-down'};
const itemRow=(m,i,k)=>{const x=i.ex&&m[i.ex],n=i.ex?x?.name||i.ex:i.title;return html`<li><button class="item" data-act="edItem" data-k="${k}">${fig(x?x.pose:i.pose,'thumb')}<span class="grow"><b>${n}</b><small>${i.ex?`${plural(i.sets,'set')}, ${i.rest} s rest`:i.reps?`${i.reps} reps`:`${i.sec} s`}</small></span>${icon2}</button></li>`};
const icon2=html`<span class="mut ico">${icon('edit')}</span>`;
const sessionCard=(p,x,si,m)=>html`<section class="card gap3">${!p.workout&&html`<label class="field">Session ${x.id}<input data-in="edS" data-k="${si}" maxlength="60" value="${x.name}"></label><label class="field">Usual day<select data-in="edDay" data-k="${si}">${DAY.map((d,n)=>html`<option value="${n}" ${n===x.day?html`selected`:''}>${d}</option>`)}</select></label>`}
   ${x.blocks.map((b,bi)=>b.items.length>0&&html`<div><small class="eyebrow">${PART[b.kind]}</small><ul class="list">${b.items.map((i,ii)=>itemRow(m,i,`${si}.${bi}.${ii}`))}</ul></div>`)}
   ${!hasWork(x)&&html`<p class="mut">The main part is empty. Add an exercise with sets, or a move with a timer.</p>`}
   <button class="btn" data-act="edAdd" data-k="${si}">${icon('plus')}Add something</button>${!p.workout&&p.sessions.length>1&&html`<button class="btn plain" data-act="edRmS" data-k="${si}">Remove session ${x.id}</button>`}</section>`;
export function editor(id){
  const p=target(S(),id),m=map();if(!p)return html`<div class="stack">${top('Not found','#/programs')}</div>`;ui.editId=id;
  if(p.workout)return html`<div class="stack">${top('Edit workout','#/workout/'+id)}<p class="mut">Changes are saved as you go.</p><label class="field">Name<input data-in="edName" maxlength="60" value="${p.workout.name}"></label>${sessionCard(p,p.workout,0,m)}<a class="btn main big" href="#/workout/${id}">Done</a></div>`;
  return html`<div class="stack">${top('Edit program','#/programs')}<p class="mut">Changes are saved as you go.</p>
  <label class="field">Name<input data-in="edName" maxlength="60" value="${p.name}"></label><label class="field">Length in weeks<input data-in="edWeeks" type="number" inputmode="numeric" min="1" max="52" value="${p.weeks}"></label>
  ${p.sessions.map((x,si)=>sessionCard(p,x,si,m))}
  ${p.sessions.length<7&&html`<button class="btn" data-act="edAddS">${icon('plus')}Add a session</button>`}<button class="btn main big" data-act="prStart" data-k="${id}">${S().active?.programId===id?'Start again from week 1':'Start this program'}</button><button class="btn" data-act="shSend" data-k="${id}">${icon('share')}Share as a file</button><button class="btn danger" data-act="prDelAsk" data-k="${id}">Delete program</button></div>`;
}
const num=(v,a,b,d)=>{const n=Math.round(Number(v));return Number.isFinite(n)&&v!==''?Math.max(a,Math.min(b,n)):d};
const at=(p,k)=>{const [a,b,c]=k.split('.').map(Number);return {session:p.sessions[a],list:p.sessions[a].blocks[b].items,c}};
onInput({
  edName:(e,ev)=>{if(ev.type==='change')edit(p=>{const o=p.workout||p;o.name=e.value.trim()||o.name})},edWeeks:(e,ev)=>{if(ev.type==='change')edit(p=>{p.weeks=num(e.value,1,52,p.weeks)})},
  edS:(e,ev)=>{if(ev.type==='change')edit(p=>{const x=p.sessions[e.dataset.k];x.name=e.value.trim()||x.name})},edDay:(e,ev)=>{if(ev.type==='change')edit(p=>{p.sessions[e.dataset.k].day=Number(e.value)})},
  edFind:e=>{const q=e.value.trim().toLowerCase();document.querySelectorAll('#sheet [data-name]').forEach(x=>{x.hidden=!x.dataset.name.includes(q)})},
});
function itemSheet(k){
  const p=target(S(),ui.editId),{list,c}=at(p,k),i=list[c],x=i.ex&&map()[i.ex];
  sheet(html`<div class="stack"><h2>${x?x.name:i.title}</h2>
   ${i.ex?html`<div class="row between"><span>Sets</span>${stepper('edSets',i.sets,'Sets','sm',k)}</div><div class="row between"><span>Rest</span>${stepper('edRest',`${i.rest} s`,'Rest in seconds','sm',k)}</div>`:html`${choose('Count','edBy',[['s','Seconds'],['r','Reps']],i.reps?'r':'s',{k,seg:true})}<div class="row between">${i.reps?html`<span>Reps</span>${stepper('edReps',i.reps,'Reps','sm',k)}`:html`<span>Time</span>${stepper('edSec',`${i.sec} s`,'Seconds','sm',k)}`}</div>`}${(i.kg||!i.ex&&heavy(i.title))&&html`<div class="row between"><span>Weight</span>${stepper('edKg',i.kg?`${i.kg} kg`:'–','Weight in kg','sm',k)}</div>`}
   <div class="row"><button class="btn grow" data-act="edMove" data-k="${k}" data-v="-1" ${c?'':html`disabled`}>${icon('up')}Up</button><button class="btn grow" data-act="edMove" data-k="${k}" data-v="1" ${c<list.length-1?'':html`disabled`}>${icon('down')}Down</button></div>
   <button class="btn danger wide" data-act="edRm" data-k="${k}">Remove</button><button class="btn main wide" data-act="close">Done</button></div>`);
}
const nudge=(k,f)=>{edit(p=>{const o=at(p,k);f(o.list[o.c])});itemSheet(k)};
const SHOWN={warm:'Warm-up',straight:'Main part',cool:'Cool-down'};
function addSheet(){
  const f=ui.add,p=target(S(),ui.editId),has=new Set(p.sessions[f.si].blocks.flatMap(b=>b.items.map(i=>i.ex))),ex=f.kind==='ex';
  const list=ex?[...EXERCISES,...S().exercises].filter(x=>!has.has(x.id)).map(x=>[x.id,x.name,x.pose,x.area]):Object.values(MOVES).map(q=>[q.key,q.title,q.pose,q.side?'Each side':'']).sort((a,b)=>a[1]<b[1]?-1:1);
  sheet(html`<div class="stack"><h2>Add something</h2>${choose('What?','edKind',[['ex','Exercise, in sets'],['move','Move, with a timer']],f.kind,{seg:true})}${!ex&&choose('Where?','edPart',Object.entries(SHOWN),f.part,{seg:true})}
   <label class="field">Search<input data-in="edFind" type="search" autocomplete="off"></label>
   <ul class="list">${list.map(([id,n,pose,sub])=>html`<li data-name="${n.toLowerCase()}"><button class="item" data-act="edPick" data-v="${id}">${fig(pose,'thumb')}<span class="grow"><b>${n}</b>${sub&&html`<small>${sub}</small>`}</span></button></li>`)}</ul>${ex&&html`<a class="btn wide" href="#/newex">Create a new exercise</a>`}<button class="btn wide plain" data-act="close">Cancel</button></div>`);
}
on({
  edItem:e=>itemSheet(e.k),
  edSets:e=>nudge(e.k,i=>{i.sets=num(i.sets+Number(e.v),1,10,3)}),edRest:e=>nudge(e.k,i=>{i.rest=num(i.rest+15*Number(e.v),0,300,60)}),edSec:e=>nudge(e.k,i=>{i.sec=num(i.sec+(i.sec+Number(e.v)>60?15:5)*Number(e.v),5,5400,30)}),
  edBy:e=>nudge(e.k,i=>{if(e.v==='r')i.reps??=num(i.sec/3,1,100,10);else{delete i.reps;delete i.clock}}),
  // The time of the reps follows their number, so the total stays right.
  edReps:e=>nudge(e.k,i=>{const n=num(i.reps+Number(e.v),1,100,10);if(!i.clock)i.sec=num(i.sec/i.reps*n,5,5400,30);i.reps=n}),
  edKg:e=>nudge(e.k,i=>{i.kg=i.kg?clampKg(i.kg+Number(e.v),i.kg):suggestedKg(keyOf(i.title),1)}),
  edMove:e=>{const d=Number(e.v),k=e.k.split('.');edit(p=>{const o=at(p,e.k),[i]=o.list.splice(o.c,1);o.list.splice(o.c+d,0,i)});k[2]=Number(k[2])+d;itemSheet(k.join('.'))},
  edRm:e=>{closeSheet();edit(p=>{const o=at(p,e.k);o.list.splice(o.c,1)})},
  edAdd:e=>{ui.add={si:Number(e.k),kind:'ex',part:'straight'};addSheet()},edKind:e=>{ui.add.kind=e.v;addSheet()},edPart:e=>{ui.add.part=e.v;addSheet()},
  edPick:e=>{const f=ui.add,kind=f.kind==='ex'?'straight':f.part;closeSheet();edit(p=>{const x=p.sessions[f.si];
    let b=x.blocks.find(q=>q.kind===kind);if(!b){b={kind,items:[]};const c=x.blocks.findIndex(q=>q.kind==='cool');x.blocks.splice(kind==='warm'?0:c<0||kind==='cool'?x.blocks.length:c,0,b)}
    if(f.kind==='ex')b.items.push({ex:e.v,sets:3,rest:60});else b.items.push(...timed(e.v,40).map(({title,sec,pose,note})=>({title,sec,pose,note})))});toast('Added')},
  edRmS:e=>edit(p=>{p.sessions.splice(Number(e.k),1)}),
  edAddS:()=>{const own=S().workouts.filter(hasWork);if(!own.length){addSession();return}
    sheet(html`<div class="stack"><h2>Add a session</h2><button class="btn wide" data-act="edNewS">Start empty</button><p>Or use one of your workouts:</p><ul class="list">${own.map(w=>html`<li><button class="item" data-act="edNewS" data-v="${w.key}">${fig(poseIn(w),'thumb')}<span class="grow"><b>${w.name}</b></span></button></li>`)}</ul><button class="btn wide plain" data-act="close">Cancel</button></div>`)},
  edNewS:e=>{closeSheet();addSession(S().workouts.find(w=>w.key===e.v))},
});
const addSession=w=>edit(p=>{const id='ABCDEFG'.split('').find(l=>!p.sessions.some(x=>x.id===l)),d=[0,2,4,1,3,5,6].find(n=>!p.sessions.some(x=>x.day===n))??0;p.sessions.push(w?fromWorkout(w,id,d):blankSession(id,d))});

export function newExercise(){
  const f=ui.nx||(ui.nx={name:'',unit:'reps',lo:6,hi:12,side:false,versions:'',how:''});
  return html`<div class="stack">${top('New exercise',ui.editId&&target(S(),ui.editId)?'#/edit/'+ui.editId:'#/exercises')}
  <label class="field">Name<input data-in="nx" data-k="name" maxlength="60" value="${f.name}"></label>${choose('Counted in','nxU',[['reps','Reps'],['s','Seconds']],f.unit)}
  <div class="row"><label class="field grow">From<input type="number" inputmode="numeric" data-in="nx" data-k="lo" min="1" max="300" value="${f.lo}"></label><label class="field grow">To<input type="number" inputmode="numeric" data-in="nx" data-k="hi" min="1" max="300" value="${f.hi}"></label></div>
  <label class="check"><input type="checkbox" data-in="nx" data-k="side" ${f.side?html`checked`:''}>One side at a time</label>
  <label class="field">Versions, easiest first, one per line<textarea rows="3" data-in="nx" data-k="versions" placeholder="10 kg&#10;12 kg">${f.versions}</textarea></label><label class="field">How to do it, one step per line<textarea rows="4" data-in="nx" data-k="how">${f.how}</textarea></label><button class="btn main big" data-act="nxSave">Save exercise</button></div>`;
}
onInput({nx:e=>{ui.nx[e.dataset.k]=e.type==='checkbox'?e.checked:e.value}});
on({nxU:e=>{ui.nx.unit=e.v;redraw()},nxSave:()=>{const f=ui.nx,lines=t=>t.split('\n').map(x=>x.trim()).filter(Boolean),name=f.name.trim(),lo=num(f.lo,1,300,0),hi=num(f.hi,1,300,0);
  if(!name){toast('Give it a name');return}if(!lo||hi<lo){toast('“To” must be at least “From”');return}
  const v=lines(f.versions);save(s=>s.exercises.push({id:'c-'+newId(),name,area:'Mine',eq:[],pose:'mountain',side:f.side,expected:[0,0,0],start:0,swaps:[],how:lines(f.how),avoid:[],steps:(v.length?v:['Standard']).map(n=>({n,lo,hi,unit:f.unit}))}));
  ui.nx=null;toast('Exercise saved');go(ui.editId&&target(S(),ui.editId)?'#/edit/'+ui.editId:'#/exercises')}});
