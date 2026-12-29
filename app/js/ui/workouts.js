// Finding a workout, looking at it, and your own workouts.
import {html,top,fig,chev,icon,hero,choose,stepper,on,onInput,toast,sheet,closeSheet,plural} from './dom.js';
import {S,save,today,late,map,ui,redraw,go,newId,buildWorkout,minutesOf,range,waitOf} from './ctx.js';
import {STAGES,FOCUS,STRETCHES,morningFlow} from '../content/mobility.js';
import {easyById} from '../content/easy.js';
import {DISCIPLINES,LEVELS,MINUTES,KITS} from '../content/workouts.js';
import {findWorkouts,workoutById,cleanFinder,discName} from '../engine/compose.js';
import {BASIS} from '../content/formats.js';
import {SOURCES} from '../content/sources.js';
import {hasWork} from '../engine/today.js';
import {personal} from '../engine/adapt.js';
import {base,heavy,keyOf,kgFor,kgLevel,suggestedKg,clampKg} from '../engine/weight.js';
import {routineById} from '../engine/mobility.js';
import {diffDays} from '../engine/dates.js';
import {begin} from './home.js';
import {askDay} from './week.js';
import {loadOf,loadOfWorkout} from '../engine/load.js';

const asTimed=items=>items.map(({k,...i})=>({t:'timed',...i}));
export const mins=(items,disc)=>minutesOf({items:asTimed(items)},disc);
const labels=w=>`${!w.own&&w.min||mins(w.items,w.disc)} min, ${LEVELS[w.level].toLowerCase()}`;
const F=()=>cleanFinder(S().finder);
const row=w=>html`<li><a class="item" href="#/flow/${w.id}">${fig(w.pose,'thumb')}<span class="grow"><b>${w.name}</b><small>${discName(w.disc)}. ${w.need.length?`With ${w.need.join(', ')}.`:w.about}</small></span>${chev}</a></li>`;

export function workouts(){
  const s=S(),f=F(),all=findWorkouts(f),n=f.disc==='all'?Math.abs(diffDays('2026-01-01',today()))%(all.length||1):0,list=[...all.slice(n),...all.slice(0,n)],[first,...rest]=list;
  return html`<div class="stack">${top('Workouts','',html`<button class="icon solid" data-act="fRandom" aria-label="Surprise me">${icon('dice')}</button>`)}
  ${choose('Minutes','fSet',MINUTES.map(m=>[m,html`${m}<span class="vis"> minutes</span>`]),f.min,{k:'min',seg:true})}
  ${choose('Difficulty','fSet',Object.entries(LEVELS),f.level,{k:'level',seg:true})}
  ${choose('Discipline','fSet',[['all','All'],...DISCIPLINES.map(d=>[d.id,d.name])],f.disc,{k:'disc',slide:true})}
  ${choose('Equipment','fSet',Object.entries(KITS),f.kit,{k:'kit',slide:true})}
  ${!first&&html`<section class="card gap3"><p>${discName(f.disc)} has nothing ${f.kit==='body'?'without weights':f.kit==='weights'?'with weights only':'that mixes both'} at this level.</p><button class="btn" data-act="fSet" data-k="kit" data-v="any">Show any equipment</button></section>`}
  ${first&&hero({eyebrow:labels(first),title:first.name,sub:discName(first.disc),pose:first.pose,cls:'low',foot:html`<a class="btn main" href="#/flow/${first.id}">Open</a>`})}
  ${rest.length>0&&html`<section class="card"><h2 class="vis">More workouts</h2><ul class="list">${rest.map(row)}</ul></section>`}
  <section class="card gap2"><h2>My workouts</h2>${s.workouts.length?html`<ul class="list">${s.workouts.map(w=>html`<li><a class="item" href="#/workout/${w.key}">${fig(poseIn(w),'thumb')}<span class="grow"><b>${w.name}</b><small>${hasWork(w)?`About ${minutesOf(buildWorkout(w))} min`:'Nothing in it yet'}</small></span>${chev}</a></li>`)}</ul>`:html`<p class="mut">Put your own together, or copy one from the list and change it.</p>`}<button class="btn" data-act="wkNew">${icon('plus')}Create a workout</button><button class="btn plain" data-act="shOpen">Open a shared file</button></section>
  <section class="card"><a class="item" href="#/videos"><span class="ico mut">${icon('play')}</span><span class="grow"><b>Videos</b><small>Yoga, Pilates, strength and more, on YouTube</small></span>${chev}</a></section>
  <a class="btn wide" href="#/log">${icon('plus')}Log another activity</a></div>`;
}
on({
  fSet:e=>{save(s=>{s.finder={...cleanFinder(s.finder),[e.k]:['disc','kit'].includes(e.k)?e.v:Number(e.v)}});redraw()},
  fRandom:()=>{const l=(l=>l.length?l:findWorkouts({...F(),disc:'all',kit:'any'}))(findWorkouts({...F(),disc:'all'}).filter(w=>w.id!==ui.lastPick)),w=l[Math.floor(Math.random()*l.length)];ui.lastPick=w.id;go('#/flow/'+w.id)},
});

// A guided flow: the morning mobility, a long stretch, or any workout from the finder
function flowOf(id){
  const m=S().mobility;
  if(id==='morning')return {id,name:'Morning mobility',kind:'mobility',pose:'downdog',items:morningFlow(m.stage,m.focus),about:`Stage ${m.stage}: ${STAGES[m.stage-1].toLowerCase()}. Focus: ${FOCUS[m.focus].toLowerCase()}.`};
  const e=STRETCHES.find(x=>x.id===id);if(e)return {id,name:e.name,kind:'stretch',pose:{E1:'pikesit',E2:'pigeon',E3:'child'}[id],items:e.build(m.stage),about:'Long, calm holds. Best on a day without strength work, or after it.'};
  const y=easyById(id);if(y&&y.work)return {...workoutById(y.work),id,name:y.name,kind:'stretch'};
  const r=routineById(id,S(),waitOf('mobility'));if(r){const items=personal(r.items,S());return {...r,items,own:items.some(i=>i.own),kind:'mobility'}}
  const w=workoutById(id,waitOf(id.split('-')[1]));if(!w)return w;
  const items=w.theme?personal(w.items,S(),kgLevel(w.level,w.format)):w.items;
  return {...w,items,own:items.some(i=>i.own),kind:w.disc==='mobility'?'mobility':'sport'};
}
const times=n=>n===2?', twice':n>2?`, ${n} times`:'';
// The same step often comes back: show it once, with how often.
function outline(items){
  const m=new Map();for(const i of items){if(i.title==='Rest'&&items.some(x=>x.round))continue;const o=m.get(i.title);if(o)o.n++;else m.set(i.title,{...i,n:1})}
  return [...m.values()];
}
export function flow(id){
  const f=flowOf(id);if(!f)return html`<div class="stack">${top('Not found','#/workouts')}</div>`;
  const own=!!f.disc;
  return html`<div class="stack">${top(own?discName(f.disc):'Mobility',own?'#/workouts':f.path?`#/path/${f.path}`:'#/mobility')}
  ${hero({eyebrow:own?labels(f):f.min&&!f.own?`${f.min} min`:`${mins(f.items,f.disc||'mobility')} min`,title:f.name,pose:f.pose,cls:'low',foot:html`<button class="btn main big" data-act="flowGo" data-k="${id}">${icon('play')}Start</button>`})}
  <p>${f.about}</p>${own&&f.need.length>0&&html`<p>You need ${f.need.join(' and ')}.</p>`}${own&&late()&&f.effort>=7&&html`<p class="mut">It is late. An easy one makes it simpler to wind down.</p>`}
  <section class="card"><ul class="list">${outline(f.items).map(i=>{const row=html`${fig(i.pose,'thumb')}<span class="grow"><b>${i.title}</b><small>${i.note}</small></span><small class="n">${i.reps?`${i.reps} reps`:`${i.sec} s`}${times(i.n)}${i.kg&&html`<br><b>${i.kg} kg</b>`}</small>`;return html`<li>${i.kg&&f.theme?html`<button class="item" data-act="kgOpen" data-k="${keyOf(i.title)}" data-v="${kgLevel(f.level,f.format)}" data-n="${base(i.title)}">${row}${chev}</button>`:html`<div class="item">${row}</div>`}</li>`})}</ul>${f.items.some(i=>i.kg)&&html`<p class="mut">Tap a movement to change its weight. The last two reps should feel heavy and still look clean.</p>`}</section>
  ${f.own&&html`<section class="card soft gap2"><p>Some reps or seconds here are your own, from what you did before.</p><button class="btn" data-act="ownBack" data-k="${id}">Back to the original amounts</button></section>`}
  ${f.format&&html`<details><summary>What this is based on</summary><ul class="plain">${[...BASIS[f.format],...(f.items.some(i=>i.kg)?['twofor']:[])].map(k=>html`<li><small>${SOURCES[k].what} <a href="${SOURCES[k].url}" target="_blank" rel="noopener noreferrer">${SOURCES[k].by}</a></small></li>`)}</ul></details>`}
  <p class="mut">Breathe normally and stop at any pain. You can pause or skip any step.</p>
  ${own&&f.versions>1&&html`<a class="btn" href="#/flow/${f.v>1?id.replace(/-v2$/,''):`${id}-v2`}">${icon('dice')}${f.v>1?'Back to the first version':'Another version'}</a>`}<button class="btn" data-act="flowPut" data-k="${id}">${icon('plan')}Put it on a day</button>${own&&html`<button class="btn" data-act="wkCopy" data-k="${id}">${icon('edit')}Copy and change it</button>`}</div>`;
}
const kgSheet=(k,level,name)=>{const n=kgFor(S().kg,k,level),mine=S().kg[k]?.[level];
  sheet(html`<div class="stack"><h2>${name}</h2><div class="center gap2">${stepper('kgSet',`${n} kg`,'Weight in kg','',`${k}.${level}.${name}`)}<small>From 2 to 18 kg. With two dumbbells: the weight of one.</small></div><p>${`A careful start at this level: ${suggestedKg(k,level)} kg. Each level keeps its own weight.`}</p>${mine&&html`<button class="btn wide" data-act="kgReset" data-k="${k}.${level}.${name}">Use the suggestion</button>`}<button class="btn main wide" data-act="close">Done</button></div>`)};
const kgOf=e=>{const [k,l,...n]=e.k.split('.');return [k,Number(l),n.join('.')]};
on({kgOpen:e=>kgSheet(e.k,Number(e.v),e.el.dataset.n),
  kgSet:e=>{const [k,l,n]=kgOf(e);save(s=>{s.kg[k]={...(s.kg[k]||{}),[l]:clampKg(kgFor(s.kg,k,l)+Number(e.v))}});redraw();kgSheet(k,l,n)},
  kgReset:e=>{const [k,l,n]=kgOf(e);save(s=>{delete s.kg[k][l];if(!Object.keys(s.kg[k]).length)delete s.kg[k]});redraw();kgSheet(k,l,n)},
  ownBack:e=>{const t=new Set(flowOf(e.k).items.filter(i=>i.own).map(i=>base(i.title)));save(s=>{for(const x of t)delete s.tuned[x]});toast('Back to the original amounts');redraw()},
  flowPut:e=>{const f=flowOf(e.k);askDay({kind:'flow',ref:e.k,title:f.name,min:mins(f.items,f.disc||'mobility'),load:loadOfWorkout(e.k),sport:f.disc})},
  flowGo:e=>{const f=flowOf(e.k);begin({name:f.name,version:mins(f.items,f.disc||'mobility'),items:asTimed(f.items)},{kind:f.kind,disc:f.disc||'mobility',ref:f.kind==='stretch'?f.id:undefined,sport:f.disc,wrists:f.wrists,flow:e.k,level:f.theme?kgLevel(f.level,f.format):undefined})}});

// Your own workouts
const mine=key=>S().workouts.find(w=>w.key===key);
export function poseIn(x){const i=x.blocks.filter(b=>!['warm','cool'].includes(b.kind)).flatMap(b=>b.items)[0]||x.blocks.flatMap(b=>b.items)[0];return i?i.ex?map()[i.ex]?.pose||'stand':i.pose:'stand'}
export function workout(key){
  const w=mine(key),m=map();if(!w)return html`<div class="stack">${top('Not found','#/workouts')}</div>`;
  const ok=hasWork(w),b=buildWorkout(w),seen=new Set();
  return html`<div class="stack">${top('My workout','#/workouts')}
  ${hero({eyebrow:ok?`About ${minutesOf(b)} min`:'Empty so far',title:w.name,pose:poseIn(w),cls:'low',foot:ok?html`<button class="btn main big" data-act="wkGo" data-k="${key}">${icon('play')}Start</button>`:html`<a class="btn main" href="#/edit/${key}">Fill it</a>`})}
  <section class="card"><ul class="list">${b.items.map(i=>{const k=i.ex||i.title;if(seen.has(k))return '';seen.add(k);const x=i.ex&&m[i.ex];
    return html`<li><div class="item">${fig(x?x.pose:i.pose,'thumb')}<span class="grow"><b>${x?x.name:i.title}</b><small>${x?`${x.steps[i.step].n}. ${i.of} × ${range(i)}`:i.reps?`${i.reps} reps`:`${i.sec} s`}</small></span></div></li>`})}</ul></section>
  ${ok&&html`<button class="btn" data-act="ownPut" data-k="${key}">${icon('plan')}Put it on a day</button>`}<a class="btn" href="#/edit/${key}">${icon('edit')}Change it</a><button class="btn" data-act="wkPlan" data-k="${key}">${icon('plan')}Make a program with it</button><button class="btn" data-act="shSend" data-k="${key}">${icon('share')}Share as a file</button><button class="btn danger" data-act="wkDelAsk" data-k="${key}">Delete</button></div>`;
}
const loads=x=>x&&(['Push','Skill'].includes(x.area)||['w-press','w-floor'].includes(x.id));
on({
  wkNew:()=>{const w={id:'W',key:'u-'+newId(),name:'My workout',blocks:[{kind:'warm',items:[{title:'Easy movement',sec:90,pose:'fours',note:'Wrists, hips and shoulders.'}]},{kind:'straight',items:[]},{kind:'cool',items:[{title:'Slow breathing',sec:60,pose:'savasana',note:'Long breaths out.'}]}]};save(s=>s.workouts.push(w));go('#/edit/'+w.key)},
  wkCopy:e=>{const f=flowOf(e.k),w={id:'W',key:'u-'+newId(),name:`${f.name} (copy)`,blocks:[{kind:'straight',items:f.items.map(i=>({title:i.title,sec:i.sec,...(i.reps?{reps:i.reps}:{}),...(i.kg?{kg:i.kg}:{}),...(i.clock?{clock:true}:{}),...(i.fixed?{fixed:true}:{}),pose:i.pose,note:i.note||''}))}]};save(s=>s.workouts.push(w));toast('Copied to My workouts');go('#/edit/'+w.key)},
  ownPut:e=>{const w=mine(e.k);askDay({kind:'own',ref:e.k,title:w.name,min:minutesOf(buildWorkout(w)),load:loadOf(w,map())})},
  wkGo:e=>{const w=mine(e.k),b=buildWorkout(w),m=map();begin(b,{kind:'sport',own:e.k,wrists:b.items.some(i=>i.ex&&loads(m[i.ex]))})},
  wkDelAsk:e=>sheet(html`<div class="stack"><h2>Delete this workout?</h2><p>What you logged with it stays.</p><button class="btn danger wide" data-act="wkDel" data-k="${e.k}">Delete</button><button class="btn wide" data-act="close">Cancel</button></div>`),
  wkDel:e=>{save(s=>{s.workouts=s.workouts.filter(w=>w.key!==e.k)});closeSheet();toast('Workout deleted');go('#/workouts')},
});
