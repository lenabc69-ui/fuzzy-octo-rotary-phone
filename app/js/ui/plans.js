// One program from the inside: its level, its weeks, what it is based on. Also starting it, and its progress checks.
import {html,top,hero,fig,icon,chev,choose,sheet,closeSheet,toast,plural,on,onInput} from './dom.js';
import {S,save,today,map,ui,redraw,go,addDays,minutesOf,build} from './ctx.js';
import {niceDate,mondayOf} from '../engine/dates.js';
import {programsOf,programOf,aboutOf,weekView,hasWork} from '../engine/today.js';
import {buildSession} from '../engine/session.js';
import {startOf,startingLevels} from '../content/programs.js';
import {phaseAt} from '../content/programs/kit.js';
import {SOURCES} from '../content/sources.js';
import {LEVELS} from '../content/workouts.js';
import {poseOf} from './home.js';

const find=id=>programsOf(S()).find(p=>p.id===id);
export const doseOf=i=>i.reps?`${i.reps} reps`:i.sec>=60&&i.sec%30===0?`${Math.floor(i.sec/60)}${i.sec%60?' min 30':' min'}`:`${i.sec} s`;
const times=n=>n===2?', twice':n>2?`, ${n} times`:'';
// The steps of a session, each named once with how often it comes back.
export function inside(items){
  const m=new Map();
  for(const i of items){if(i.title==='Rest')continue;const k=i.t==='set'?i.ex:i.t==='test'?'test'+i.id+i.name:`${(i.title||'').replace(/, (left|right)$/,'')}|${i.reps||i.sec}`,o=m.get(k);if(o){if(!/, right$/.test(i.title||''))o.n++}else m.set(k,{...i,n:1,both:/, left$/.test(i.title||'')})}
  return [...m.values()];
}
export const lineOf=i=>`${doseOf(i)}${i.both?' each side':''}${times(i.n)}`;
const nameOf=i=>(i.title||i.name||'').replace(/, (left|right)$/,'');
const choices=p=>{const f=ui.plan;return html`${choose('Level','plSet',Object.entries(LEVELS),f.level,{k:'level',seg:true})}${p.levelText&&html`<p class="mut">${p.levelText[f.level]}</p>`}${p.bareOk&&choose('Equipment','plSet',[[0,'With weights'],[1,'Without']],f.bare?1:0,{k:'bare',seg:true})}${p.jumps&&choose('Jumping','plSet',[[0,'Yes'],[1,'Quiet, no jumps']],f.quiet?1:0,{k:'quiet',seg:true})}`};
const chosen=p=>S().active?.programId===p.id&&programOf(S())===p;
// A program that is complete can be started again, at another level too.
const over=()=>weekView(S(),today())?.clock.status==='finished';
export const running=p=>chosen(p)&&!over();
function options(p){
  if(running(p))ui.plan={id:p.id,...aboutOf(S())};
  else if(ui.plan?.id===p.id)return ui.plan;
  else if(chosen(p)&&p.levels)ui.plan={id:p.id,...aboutOf(S())};
  else ui.plan={id:p.id,level:S().about.level||1,bare:!!p.bareOk&&!!S().about.eq&&!S().about.eq.includes('weights'),quiet:false};
  return ui.plan;
}
const sessionFor=(p,id,week)=>{const m=map(),f=ui.plan;return buildSession(p,id,{version:30,light:'green',week,about:p.levels?f:null,levels:{...startingLevels(p,f.level,m,{},f),...S().levels},map:m,history:()=>[]})};
const weeksOf=(p,ph)=>{const a=(ph-1)*4+1,b=Math.min(p.weeks,ph*4);return a===b?`Week ${a}`:`Weeks ${a} to ${b}`};

export function plan(id){
  const p=find(id);if(!p)return html`<div class="stack">${top('Not found','#/programs')}</div>`;
  const f=options(p),on=running(p),m=map(),phases=p.levels?Array.from({length:phaseAt(p.weeks)},(_,i)=>i+1):[1],run=p.disc==='running';
  const steps=(x,w)=>html`<div class="gap2"><h3>${x.name}</h3><small>About ${minutesOf(sessionFor(p,x.id,w),p.disc)} min</small><ul class="plain">${inside(sessionFor(p,x.id,w).items).map(i=>html`<li class="row between"><span>${i.t==='set'?m[i.ex].name:nameOf(i)}</span><small class="n">${i.t==='set'?`${i.of} sets`:lineOf(i)}</small></li>`)}</ul></div>`;
  return html`<div class="stack">${top('Program','#/programs')}
  ${hero({eyebrow:`${plural(p.weeks,'week')}, ${p.sessions.length} a week`,title:p.name,pose:poseOf(p),cls:'low',foot:on?html`<a class="btn main" href="#/program">Running</a>`:html`<button class="btn main big" data-act="prStart" data-k="${p.id}">${icon('play')}Start</button>`})}
  ${p.about&&html`<p>${p.about}</p>`}
  ${p.levels&&html`<section class="card gap3">${choices(p)}${on&&html`<p class="mut">Changes count from your next session.</p>`}</section>`}
  <section class="card"><h2>${p.levels?'Week by week':'A usual week'}</h2>${phases.map(ph=>{const w=p.levels?Math.min(p.weeks,(ph-1)*4+2):5;return html`<details><summary>${p.levels?`${weeksOf(p,ph)}: ${p.phases[ph-1].toLowerCase()}`:'The sessions'}</summary><div class="stack">${run?Array.from({length:Math.min(4,p.weeks-(ph-1)*4)},(_,k)=>(ph-1)*4+k+1).map(n=>html`<div class="gap2"><h3>Week ${n}</h3><ul class="plain">${p.sessions.map(x=>html`<li class="gap1"><b>${x.name}</b><small>${inside(sessionFor(p,x.id,n).items.slice(1,-1)).map(i=>`${nameOf(i)} ${lineOf(i)}`).join('. ')}.</small></li>`)}</ul></div>`):p.sessions.filter(hasWork).map(x=>steps(x,w))}</div></details>`})}${p.levels&&!run&&html`<p class="mut">Repetitions and seconds go up for three weeks, then a lighter week follows.</p>`}</section>
  ${p.guide&&html`<section class="card gap2"><h2>Good to know</h2><ul class="dots">${p.guide.map(t=>html`<li>${t}</li>`)}</ul></section>`}
  ${p.checks&&html`<section class="card gap2"><h2>Progress checks</h2><p>${`In weeks ${p.checkWeeks.slice(0,-1).join(', ')} and ${p.checkWeeks[p.checkWeeks.length-1]}, if you like: ${p.checks.map(c=>c.name.toLowerCase()).join(', ')}.`}</p></section>`}
  ${p.sources&&html`<section class="card gap2"><h2>Based on</h2><ul class="plain">${p.sources.map(k=>html`<li><small>${SOURCES[k].what} <a href="${SOURCES[k].url}" target="_blank" rel="noopener noreferrer">${SOURCES[k].by}</a></small></li>`)}</ul><p class="mut">This program was put together for Steady from these sources. No coach or physiotherapist has reviewed it.</p></section>`}
  <button class="btn wide" data-act="prCopy" data-k="${p.id}">${icon('edit')}Copy and change it</button></div>`;
}
const perWeek=p=>{const d=S().about.days;return d&&d!==p.sessions.filter(hasWork).length?d:undefined};
function startSheet(p){
  const mon=mondayOf(today());options(p);ui.starting=true;
  sheet(html`<div class="stack"><h2>Start ${p.name}</h2>${p.levels&&choices(p)}<p>${S().active&&!over()?'This replaces the program that is running. Your log and your steps stay.':'Your log and your steps stay.'}</p>${[[mon,'This week'],[addDays(mon,7),'Next week']].map(([d,l])=>html`<button class="btn wide" data-act="prGo" data-k="${p.id}" data-v="${d}">${l} (${niceDate(d)})</button>`)}<button class="btn wide plain" data-act="close">Cancel</button></div>`);
}
// The same choices on the Program page, for the program that is running.
export const levelCard=p=>p.levels&&(options(p),html`<section class="card gap3">${choices(p)}<p class="mut">Changes count from your next session. Your steps and your log stay.</p></section>`);
on({
  plSet:e=>{const p=find(ui.plan.id),v=Number(e.v),val=e.k==='level'?v:v===1;ui.plan[e.k]=val;
    if(running(p)&&!$open()){const m=map();save(s=>{s.active[e.k]=val;Object.assign(s.levels,startingLevels(p,ui.plan.level,m,s.levels,ui.plan))});redraw()}
    else if($open())startSheet(p);else redraw()},
  prStart:e=>{const p=find(e.k);if(!p.sessions.some(hasWork)){toast('Add at least one exercise first');return}if(running(p))ui.plan=null;startSheet(p)},
  prGo:e=>{const p=find(e.k),m=map(),f=ui.plan,level=p.levels?f.level:S().about.level||2;save(s=>{Object.assign(s.levels,startingLevels(p,level,m,s.levels,p.levels?f:{}));s.active=startOf(p,e.v,{...f,perWeek:perWeek(p)});s.moves={}});closeSheet();toast('Program set');go('#/program')},
});
const $open=()=>document.querySelector('#sheet').open;

// Progress checks: a few measures at the start, halfway and at the end.
const mine=p=>S().progress.filter(x=>x.program===p.id&&x.date>=S().active.start);
export function checkDue(){
  const s=S(),p=programOf(s);if(!p||!p.checks)return null;
  const v=weekView(s,today());return v.clock.status==='running'&&p.checkWeeks.includes(v.clock.week)&&!mine(p).some(x=>x.date>=v.monday)?p:null;
}
const unit=c=>c.unit?` ${c.unit}`:'';
export function checksCard(p){
  if(!p.checks)return '';
  const list=mine(p),due=checkDue(),first=list[0],last=list.length>1&&list[list.length-1];
  return html`<section class="card gap3"><h2>Progress check</h2>${first?html`<table><thead><tr><th>Measure</th><th class="n">${niceDate(first.date)}</th>${last&&html`<th class="n">${niceDate(last.date)}</th>`}</tr></thead><tbody>${p.checks.filter(c=>first.values[c.id]!=null||last&&last.values[c.id]!=null).map(c=>html`<tr><td>${c.name}</td><td class="n">${first.values[c.id]!=null?first.values[c.id]+unit(c):'–'}</td>${last&&html`<td class="n">${last.values[c.id]!=null?last.values[c.id]+unit(c):'–'}</td>`}</tr>`)}</tbody></table>`:html`<p>${plural(p.checks.length,'quick measure')}, to see how far you come.</p>`}<a class="btn ${due?'main':''}" href="#/pcheck">${due?'Do this week’s check':'New check'}</a></section>`;
}
export function progressCheck(){
  const p=programOf(S());if(!p||!p.checks)return html`<div class="stack">${top('No check here','#/program')}</div>`;
  const f=ui.pcheck||(ui.pcheck={}),before=mine(p).slice(-1)[0];
  return html`<div class="stack">${top('Progress check','#/program')}<p>Warm up first and take your time. Leave out anything that hurts.</p>${p.checks.map(c=>html`<section class="card gap2"><h2>${c.name}</h2><p class="mut">${c.how}</p><label class="field">${{s:'Seconds',cm:'Centimetres',min:'Minutes',reps:'Repetitions'}[c.unit]||'From 1 to 10'}<input type="number" inputmode="numeric" min="0" max="${c.max}" data-in="pcV" data-k="${c.id}" value="${f[c.id]??''}"></label>${before&&before.values[c.id]!=null&&html`<small>Last time: ${before.values[c.id]}${unit(c)}</small>`}</section>`)}<button class="btn main big" data-act="pcSave">Save</button></div>`;
}
onInput({pcV:e=>{ui.pcheck[e.dataset.k]=e.value}});
on({pcSave:()=>{
  const p=programOf(S()),values={};
  for(const c of p.checks){const t=String(ui.pcheck?.[c.id]??'').trim();if(!t)continue;const n=Number(t.replace(',','.'));if(!Number.isFinite(n)||n<0||n>c.max){toast(`${c.name}: a number from 0 to ${c.max}`);return}values[c.id]=Math.round(n*10)/10}
  if(!Object.keys(values).length){toast('Fill in at least one');return}
  save(s=>{s.progress=s.progress.filter(x=>!(x.program===p.id&&x.date===today()));s.progress.push({date:today(),program:p.id,values})});ui.pcheck=null;toast('Check saved');go('#/program')}});
export const checkRow=()=>checkDue()&&html`<section class="card"><a class="item" href="#/pcheck"><span class="grow"><b>Progress check</b><small>A few quick measures, this week</small></span>${chev}</a></section>`;
