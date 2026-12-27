import {html,top,fig,chev,icon,choose,on,onInput,sheet,closeSheet,toast,plural} from './dom.js';
import {S,save,today,map,ui,redraw,go,build,minutesOf,range,gear,stepOf,levelText,addDays,newId} from './ctx.js';
import {niceDate,mondayOf,weekday,diffDays} from '../engine/dates.js';
import {weekView,programsOf,programOf,blankProgram,blankSession,copyProgram} from '../engine/today.js';
import {historyOf} from '../engine/insight.js';
import {EXERCISES} from '../content/exercises.js';
import {STRETCHES} from '../content/mobility.js';
import {lineChart} from './charts.js';

const DAY=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
export function program(){
  const s=S(),t=today(),v=weekView(s,t);
  if(!v)return html`<div class="stack">${top('Program')}<section class="card gap3"><p>No program is running.</p><a class="btn main" href="#/programs">Choose a program</a></section></div>`;
  const c=v.clock,p=v.program,br=s.active.breaks,now=br.find(b=>b.from<=t&&(!b.to||t<b.to)),next=br.filter(b=>b.from>t),eased=s.easeWeeks.includes(mondayOf(t)),f=ui.brk;
  const status={before:`Starts ${niceDate(s.active.start)}`,running:`Week ${c.week} of ${p.weeks}${p.phases?.[c.phase-1]?` · ${p.phases[c.phase-1]}`:''}`,paused:`Paused at week ${c.week}`,reentry:`Easing back in, before week ${c.week}`,finished:'Complete'}[c.status];
  return html`<div class="stack">${top('Program')}
  <section class="card gap3"><div class="gap2"><h2>${p.name}</h2><p>${status}</p></div><div class="bar" aria-hidden="true"><i style="width:${Math.round(100*(c.status==='before'?0:c.status==='finished'?p.weeks:c.week-1)/p.weeks)}%"></i></div>${c.status!=='finished'&&html`<p class="mut">Ends around ${niceDate(c.end)}. Breaks push this date back.</p>`}<a class="btn" href="#/programs">All programs</a></section>
  <section class="card"><h2>${c.status==='before'?'Your first week':'This week'}</h2><ul class="list">${v.days.map(d=>{const k=d.main,x=k&&p.sessions.find(q=>q.id===k),e=!k&&d.extra&&STRETCHES.find(q=>q.id===d.extra);
    const name=x?(v.tests[k]?`Test day ${v.tests[k][1]}`:x.name):e?e.name:'Rest';
    const sub=x?(d.done?'Done':`Session ${k}`):e?(d.extraDone?'Done':'Optional stretching'):'';
    const inner=html`<span style="width:3.2em" class="mut">${DAY[weekday(d.date)]}</span><span class="grow"><b>${name}</b><small>${sub}</small></span>`;
    return html`<li>${x||e?html`<a class="item" href="${x?'#/session/'+k:'#/flow/'+e.id}">${inner}${chev}</a>`:html`<div class="item">${inner}</div>`}</li>`})}</ul>${v.dropped.length>0&&html`<p class="mut">No room left for ${v.dropped.join(' and ')} this week. That is fine.</p>`}</section>
  ${c.status==='running'&&html`<section class="card gap2"><h2>${eased?'Lighter week is on':'Need a lighter week?'}</h2><p class="mut">${eased?'One set less everywhere until Sunday.':'One set less everywhere until Sunday. The program keeps its pace.'}</p><button class="btn" data-act="easeToggle">${eased?'Back to normal':'Make this week lighter'}</button></section>`}
  <section class="card gap3"><h2>${now?'You are on a break':'Breaks and holidays'}</h2>
   ${now?html`<p>Since ${niceDate(now.from)}${now.to?`, back ${niceDate(now.to)}`:''}.</p><button class="btn main" data-act="backNow">I’m back</button>`
   :html`<p class="mut">Freezes the program. Up to a week: you carry on where you were. Longer: one or two gentle weeks first.</p>${f?html`<label class="field">First day off<input type="date" data-in="brF" value="${f.from}"></label><label class="field">First day back (optional)<input type="date" data-in="brT" value="${f.to}"></label><div class="row"><button class="btn main grow" data-act="brSave">Save break</button><button class="btn" data-act="brNo">Cancel</button></div>`:html`<button class="btn" data-act="brNew">Take a break</button>`}`}
   ${next.map(b=>html`<div class="row between"><span>${niceDate(b.from)}${b.to?` to ${niceDate(addDays(b.to,-1))}`:''}</span><button class="btn plain" data-act="brDel" data-v="${b.from}">Cancel it</button></div>`)}
   ${br.some(b=>b.to&&b.to<=t)&&html`<details><summary>Past breaks</summary>${br.filter(b=>b.to&&b.to<=t).map(b=>html`<div class="row between"><span>${niceDate(b.from)}, ${plural(diffDays(b.from,b.to),'day')}</span><button class="btn plain" data-act="brDel" data-v="${b.from}">Remove</button></div>`)}</details>`}</section>
  <section class="card"><h2>Sessions</h2><ul class="list">${p.sessions.map(x=>html`<li><a class="item" href="#/session/${x.id}"><span class="grow"><b>${x.id} · ${x.name}</b><small>Usually ${DAY[x.day]}</small></span>${chev}</a></li>`)}</ul></section></div>`;
}
on({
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
  const seen=new Set(),v=weekView(S(),today()),d=v.days.find(x=>x.main===ref);
  return html`<div class="stack">${top(b.name,'#/program')}<p class="mut">About ${minutesOf(b)} minutes${d&&!d.done?` · planned ${niceDate(d.date)}`:''}</p>
  <div class="row"><a class="btn main grow" href="#/check/${ref}">${icon('play')}Start now</a>${d&&!d.done&&v.clock.status!=='before'&&html`<button class="btn" data-act="move" data-k="${ref}">Move it</button>`}</div>
  <section class="card"><ul class="list">${b.items.map(i=>{if(i.t==='set'){if(seen.has(i.ex))return '';seen.add(i.ex);const x=m[i.ex],g=gear(x,i.step);return html`<li><a class="item" href="#/ex/${i.ex}">${fig(x.pose,'thumb')}<span class="grow"><b>${x.name}</b><small>${x.steps[i.step].n}</small><small>${i.of} × ${range(i)}${g.length?` · ${g.join(', ')}`:''}</small></span>${chev}</a></li>`}
    return html`<li><div class="item">${fig(i.pose,'thumb')}<span class="grow"><b>${i.title||i.name}</b><small>${i.t==='test'?'Test':`${i.sec} s`}</small></span></div></li>`})}</ul></section></div>`;
}

export function exercise(id){
  const s=S(),x=map()[id];if(!x)return html`<div class="stack">${top('Not found','#/progress')}</div>`;
  const st=stepOf(x),h=historyOf(s,id).filter(e=>e.sets.length),off=s.stopped.includes(id),m=map(),sw=s.swaps[id];
  const same=h.filter(e=>(x.steps[e.step]||x.steps[st]).unit===x.steps[st].unit).slice(-12);
  return html`<div class="stack">${top(x.name,'#/exercises')}${off&&html`<section class="card bad gap3"><h2>Left out for now</h2><p>You had pain with this one. See a doctor or physiotherapist, and bring it back when it feels right.</p><button class="btn" data-act="exBack" data-k="${id}">Bring it back</button></section>`}
  <section class="card gap3"><div style="max-width:240px;margin:0 auto;width:100%">${fig(x.pose)}</div><ol>${x.how.map(t=>html`<li>${t}</li>`)}</ol>${x.avoid.length>0&&html`<p class="mut">Avoid: ${x.avoid.join('; ').toLowerCase()}.</p>`}${gear(x,st).length>0&&html`<p class="mut">You need: ${gear(x,st).join(', ')}.</p>`}</section>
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

// Program library and editor
export function programs(){
  const s=S();
  return html`<div class="stack">${top('Programs','#/program')}${programsOf(s).map(p=>{const on=s.active&&s.active.programId===p.id;return html`<section class="card gap3"><div class="row between"><h2>${p.name}</h2>${on&&html`<span class="tag">Running</span>`}</div><p class="mut">${p.about?p.about+' ':''}${plural(p.weeks,'week')}, ${plural(p.sessions.length,'session')} a week.</p><div class="chips">${!on&&html`<button class="btn main" data-act="prStart" data-k="${p.id}">Start</button>`}${p.custom&&html`<a class="btn" href="#/edit/${p.id}">Edit</a>`}<button class="btn" data-act="prCopy" data-k="${p.id}">Copy and edit</button></div></section>`})}
  <button class="btn wide" data-act="prNew">${icon('plus')}Create a program</button></div>`;
}
const find=id=>programsOf(S()).find(p=>p.id===id),edit=f=>{save(s=>{const p=s.programs.find(x=>x.id===ui.editId);f(p);if(s.active&&s.active.programId===p.id)s.active.weeks=p.weeks});redraw()};
const usable=p=>p.sessions.some(x=>x.blocks.some(b=>b.items.some(i=>i.ex)));
on({
  prStart:e=>{const p=find(e.k);if(!usable(p)){toast('Add at least one exercise first');return}const mon=mondayOf(today());
    sheet(html`<div class="stack"><h2>Start ${p.name}</h2><p>${S().active?'This replaces the program that is running. Your log and your steps stay.':'Your log and your steps stay.'}</p>${[[mon,'This week'],[addDays(mon,7),'Next week']].map(([d,l])=>html`<button class="btn wide" data-act="prGo" data-k="${p.id}" data-v="${d}">${l} (${niceDate(d)})</button>`)}<button class="btn wide plain" data-act="close">Cancel</button></div>`)},
  prGo:e=>{const p=find(e.k);save(s=>{s.active={programId:p.id,start:e.v,weeks:p.weeks,breaks:[]};s.moves={}});closeSheet();toast('Program set');go('#/program')},
  prCopy:e=>{const c=copyProgram(find(e.k),programsOf(S()));save(s=>s.programs.push(c));go('#/edit/'+c.id)},
  prNew:()=>{const p=blankProgram('My program',programsOf(S()));save(s=>s.programs.push(p));go('#/edit/'+p.id)},
  prDelAsk:e=>sheet(html`<div class="stack"><h2>Delete this program?</h2><p>Your log stays. The program itself cannot be brought back.</p><button class="btn danger wide" data-act="prDel" data-k="${e.k}">Delete</button><button class="btn wide" data-act="close">Cancel</button></div>`),
  prDel:e=>{save(s=>{s.programs=s.programs.filter(p=>p.id!==e.k);if(s.active&&s.active.programId===e.k)s.active=null});closeSheet();toast('Program deleted');go('#/programs')},
});
const exItems=x=>x.blocks.flatMap((b,bi)=>b.items.map((i,ii)=>({i,bi,ii})).filter(o=>o.i.ex));
export function editor(id){
  const p=S().programs.find(x=>x.id===id),m=map();if(!p)return html`<div class="stack">${top('Not found','#/programs')}</div>`;ui.editId=id;
  return html`<div class="stack">${top('Edit program','#/programs')}<p class="mut">Changes are saved as you go.</p>
  <label class="field">Name<input data-in="edName" maxlength="60" value="${p.name}"></label><label class="field">Length in weeks<input data-in="edWeeks" type="number" inputmode="numeric" min="1" max="52" value="${p.weeks}"></label>
  ${p.sessions.map((x,si)=>html`<section class="card gap3"><label class="field">Session ${x.id}<input data-in="edS" data-k="${si}" maxlength="60" value="${x.name}"></label><label class="field">Usual day<select data-in="edDay" data-k="${si}">${DAY.map((d,n)=>html`<option value="${n}" ${n===x.day?html`selected`:''}>${d}</option>`)}</select></label>
   ${exItems(x).map(({i,bi,ii})=>{const k=`${si}.${bi}.${ii}`,n=m[i.ex]?.name||i.ex;return html`<div class="gap2" style="border-top:1px solid var(--hair);padding-top:12px"><div class="row between"><b>${n}</b><button class="icon" data-act="edRm" data-k="${k}" aria-label="Remove ${n}">${icon('close')}</button></div><div class="row"><label class="field grow">Sets<input type="number" inputmode="numeric" min="1" max="10" data-in="edSets" data-k="${k}" value="${i.sets}"></label><label class="field grow">Rest (s)<input type="number" inputmode="numeric" min="0" max="300" step="5" data-in="edRest" data-k="${k}" value="${i.rest}"></label></div></div>`})}
   <button class="btn" data-act="edAdd" data-k="${si}">${icon('plus')}Add an exercise</button>${p.sessions.length>1&&html`<button class="btn plain" data-act="edRmS" data-k="${si}">Remove session ${x.id}</button>`}</section>`)}
  ${p.sessions.length<7&&html`<button class="btn" data-act="edAddS">${icon('plus')}Add a session</button>`}<button class="btn main" data-act="prStart" data-k="${id}">${S().active?.programId===id?'Start again from week 1':'Start this program'}</button><button class="btn danger" data-act="prDelAsk" data-k="${id}">Delete program</button></div>`;
}
const num=(v,a,b,d)=>{const n=Math.round(Number(v));return Number.isFinite(n)&&v!==''?Math.max(a,Math.min(b,n)):d};
const at=(p,k)=>{const [a,b,c]=k.split('.').map(Number);return {list:p.sessions[a].blocks[b].items,c}};
onInput({
  edName:(e,ev)=>{if(ev.type==='change')edit(p=>{p.name=e.value.trim()||p.name})},edWeeks:(e,ev)=>{if(ev.type==='change')edit(p=>{p.weeks=num(e.value,1,52,p.weeks)})},
  edS:(e,ev)=>{if(ev.type==='change')edit(p=>{const x=p.sessions[e.dataset.k];x.name=e.value.trim()||x.name})},edDay:(e,ev)=>{if(ev.type==='change')edit(p=>{p.sessions[e.dataset.k].day=Number(e.value)})},
  edSets:(e,ev)=>{if(ev.type==='change')edit(p=>{const o=at(p,e.dataset.k);o.list[o.c].sets=num(e.value,1,10,o.list[o.c].sets)})},edRest:(e,ev)=>{if(ev.type==='change')edit(p=>{const o=at(p,e.dataset.k);o.list[o.c].rest=num(e.value,0,300,o.list[o.c].rest)})},
});
on({
  edRm:e=>edit(p=>{const o=at(p,e.k);o.list.splice(o.c,1)}),
  edAdd:e=>{const p=S().programs.find(x=>x.id===ui.editId),has=new Set(exItems(p.sessions[e.k]).map(o=>o.i.ex)),l=[...EXERCISES,...S().exercises].filter(x=>!has.has(x.id));
    sheet(html`<div class="stack"><h2>Add an exercise</h2><ul class="list">${l.map(x=>html`<li><button class="item" data-act="edPick" data-k="${e.k}" data-v="${x.id}">${fig(x.pose,'thumb')}<span class="grow"><b>${x.name}</b><small>${x.area}</small></span></button></li>`)}</ul><a class="btn wide" href="#/newex">Create a new one</a><button class="btn wide plain" data-act="close">Cancel</button></div>`)},
  edPick:e=>{closeSheet();edit(p=>{const x=p.sessions[e.k];let b=x.blocks.find(q=>q.kind==='straight');if(!b){b={kind:'straight',items:[]};const c=x.blocks.findIndex(q=>q.kind==='cool');x.blocks.splice(c<0?x.blocks.length:c,0,b)}b.items.push({ex:e.v,sets:3,rest:60})})},
  edRmS:e=>edit(p=>{p.sessions.splice(Number(e.k),1)}),
  edAddS:()=>edit(p=>{const id='ABCDEFG'.split('').find(l=>!p.sessions.some(x=>x.id===l)),d=[0,2,4,1,3,5,6].find(n=>!p.sessions.some(x=>x.day===n));p.sessions.push(blankSession(id,d??0))}),
});

export function newExercise(){
  const f=ui.nx||(ui.nx={name:'',unit:'reps',lo:6,hi:12,side:false,versions:'',how:''});
  return html`<div class="stack">${top('New exercise',ui.editId&&S().programs.some(p=>p.id===ui.editId)?'#/edit/'+ui.editId:'#/exercises')}
  <label class="field">Name<input data-in="nx" data-k="name" maxlength="60" value="${f.name}"></label>${choose('Counted in','nxU',[['reps','Reps'],['s','Seconds']],f.unit)}
  <div class="row"><label class="field grow">From<input type="number" inputmode="numeric" data-in="nx" data-k="lo" min="1" max="300" value="${f.lo}"></label><label class="field grow">To<input type="number" inputmode="numeric" data-in="nx" data-k="hi" min="1" max="300" value="${f.hi}"></label></div>
  <label class="check"><input type="checkbox" data-in="nx" data-k="side" ${f.side?html`checked`:''}>One side at a time</label>
  <label class="field">Versions, easiest first, one per line<textarea rows="3" data-in="nx" data-k="versions" placeholder="10 kg&#10;12 kg">${f.versions}</textarea></label><label class="field">How to do it, one step per line<textarea rows="4" data-in="nx" data-k="how">${f.how}</textarea></label><button class="btn main big" data-act="nxSave">Save exercise</button></div>`;
}
onInput({nx:e=>{ui.nx[e.dataset.k]=e.type==='checkbox'?e.checked:e.value}});
on({nxU:e=>{ui.nx.unit=e.v;redraw()},nxSave:()=>{const f=ui.nx,lines=t=>t.split('\n').map(x=>x.trim()).filter(Boolean),name=f.name.trim(),lo=num(f.lo,1,300,0),hi=num(f.hi,1,300,0);
  if(!name){toast('Give it a name');return}if(!lo||hi<lo){toast('“To” must be at least “From”');return}
  const v=lines(f.versions);save(s=>s.exercises.push({id:'c-'+newId(),name,area:'Mine',eq:[],pose:'mountain',side:f.side,expected:[0,0,0],start:0,swaps:[],how:lines(f.how),avoid:[],steps:(v.length?v:['Standard']).map(n=>({n,lo,hi,unit:f.unit}))}));
  ui.nx=null;toast('Exercise saved');go(ui.editId&&S().programs.some(p=>p.id===ui.editId)?'#/edit/'+ui.editId:'#/exercises')}});
