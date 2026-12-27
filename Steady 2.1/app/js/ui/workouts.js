// Finding a workout, looking at it, and your own workouts.
import {html,top,fig,chev,icon,hero,choose,on,onInput,toast,sheet,closeSheet,plural} from './dom.js';
import {S,save,today,late,map,ui,redraw,go,newId,buildWorkout,minutesOf,range} from './ctx.js';
import {STAGES,FOCUS,STRETCHES,morningFlow} from '../content/mobility.js';
import {easyById} from '../content/easy.js';
import {LINKS} from '../content/sports.js';
import {DISCIPLINES,LEVELS,MINUTES} from '../content/workouts.js';
import {findWorkouts,workoutById,cleanFinder,discName} from '../engine/compose.js';
import {hasWork} from '../engine/today.js';
import {diffDays} from '../engine/dates.js';
import {begin} from './home.js';

export const mins=items=>Math.round(items.reduce((a,i)=>a+i.sec,0)/60);
const labels=w=>`${w.min} min, ${LEVELS[w.level].toLowerCase()}`;
const F=()=>cleanFinder(S().finder);
const row=w=>html`<li><a class="item" href="#/flow/${w.id}">${fig(w.pose,'thumb')}<span class="grow"><b>${w.name}</b><small>${discName(w.disc)}. ${w.need.length?`With ${w.need.join(', ')}.`:w.about}</small></span>${chev}</a></li>`;
const okUrl=u=>{try{const x=new URL(u);return x.protocol==='https:'?x.href:null}catch{return null}};

export function workouts(){
  const s=S(),f=F(),all=findWorkouts(f),n=f.disc==='all'?Math.abs(diffDays('2026-01-01',today()))%all.length:0,list=[...all.slice(n),...all.slice(0,n)],[first,...rest]=list,add=ui.link;
  const links=[...LINKS,...s.links];
  return html`<div class="stack">${top('Workouts','',html`<button class="icon solid" data-act="fRandom" aria-label="Surprise me">${icon('dice')}</button>`)}
  ${choose('Minutes','fSet',MINUTES.map(m=>[m,html`${m}<span class="vis"> minutes</span>`]),f.min,{k:'min',seg:true})}
  ${choose('Difficulty','fSet',Object.entries(LEVELS),f.level,{k:'level',seg:true})}
  ${choose('Discipline','fSet',[['all','All'],...DISCIPLINES.map(d=>[d.id,d.name])],f.disc,{k:'disc',slide:true})}
  ${hero({eyebrow:labels(first),title:first.name,sub:discName(first.disc),pose:first.pose,cls:'low',foot:html`<a class="btn main" href="#/flow/${first.id}">Open</a>`})}
  <section class="card"><h2 class="vis">More workouts</h2><ul class="list">${rest.map(row)}</ul></section>
  <section class="card gap2"><h2>My workouts</h2>${s.workouts.length?html`<ul class="list">${s.workouts.map(w=>html`<li><a class="item" href="#/workout/${w.key}">${fig(poseIn(w),'thumb')}<span class="grow"><b>${w.name}</b><small>${hasWork(w)?`About ${minutesOf(buildWorkout(w))} min`:'Nothing in it yet'}</small></span>${chev}</a></li>`)}</ul>`:html`<p class="mut">Put your own together, or copy one from the list and change it.</p>`}<button class="btn" data-act="wkNew">${icon('plus')}Create a workout</button><button class="btn plain" data-act="shOpen">Open a shared file</button></section>
  <section class="card gap2"><details ${add?html`open`:''}><summary>Videos</summary><div class="gap2"><p class="mut">These open YouTube and need internet.</p><ul class="list">${links.map(l=>html`<li class="row"><a class="item grow" href="${okUrl(l.url)}" target="_blank" rel="noopener noreferrer"><span class="grow"><b>${l.title}</b><small>${l.by||'Added by you'}</small></span>${chev}</a>${l.id&&html`<button class="icon" data-act="linkDel" data-k="${l.id}" aria-label="Remove ${l.title}">${icon('close')}</button>`}</li>`)}</ul>
  ${add?html`<label class="field">Title<input data-in="lkT" maxlength="80" value="${add.title}"></label><label class="field">Link<input data-in="lkU" type="url" inputmode="url" placeholder="https://" value="${add.url}"></label><div class="row"><button class="btn main grow" data-act="linkSave">Add video</button><button class="btn" data-act="linkNo">Cancel</button></div>`:html`<button class="btn" data-act="linkNew">${icon('plus')}Add a video</button>`}</div></details></section>
  <a class="btn wide" href="#/log">${icon('plus')}Log another activity</a></div>`;
}
onInput({lkT:e=>{ui.link.title=e.value},lkU:e=>{ui.link.url=e.value}});
on({
  fSet:e=>{save(s=>{s.finder={...cleanFinder(s.finder),[e.k]:e.k==='disc'?e.v:Number(e.v)}});redraw()},
  fRandom:()=>{const l=findWorkouts({...F(),disc:'all'}).filter(w=>w.id!==ui.lastPick),w=l[Math.floor(Math.random()*l.length)];ui.lastPick=w.id;go('#/flow/'+w.id)},
  linkNew:()=>{ui.link={title:'',url:''};redraw()},linkNo:()=>{ui.link=null;redraw()},
  linkSave:()=>{const u=okUrl(ui.link.url.trim()),t=ui.link.title.trim();if(!t||!u){toast(!t?'Give the video a title':'The link must start with https://');return}save(s=>s.links.push({id:String(Date.now()),title:t,url:u}));ui.link=null;toast('Video added');redraw()},
  linkDel:e=>{save(s=>{s.links=s.links.filter(l=>l.id!==e.k)});toast('Video removed');redraw()},
});

// A guided flow: the morning mobility, a long stretch, or any workout from the finder
function flowOf(id){
  const m=S().mobility;
  if(id==='morning')return {id,name:'Morning mobility',kind:'mobility',pose:'downdog',items:morningFlow(m.stage,m.focus),about:`Stage ${m.stage}: ${STAGES[m.stage-1].toLowerCase()}. Focus: ${FOCUS[m.focus].toLowerCase()}.`};
  const e=STRETCHES.find(x=>x.id===id);if(e)return {id,name:e.name,kind:'stretch',pose:{E1:'pikesit',E2:'pigeon',E3:'child'}[id],items:e.build(m.stage),about:'Long, calm holds. Best on a day without strength work, or after it.'};
  const y=easyById(id);if(y&&y.work)return {...workoutById(y.work),id,name:y.name,kind:'stretch'};
  const w=workoutById(id);return w&&{...w,kind:w.disc==='mobility'?'mobility':'sport'};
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
  return html`<div class="stack">${top(own?discName(f.disc):'Mobility',own?'#/workouts':'#/mobility')}
  ${hero({eyebrow:own?labels(f):`${mins(f.items)} min`,title:f.name,pose:f.pose,cls:'low',foot:html`<button class="btn main big" data-act="flowGo" data-k="${id}">${icon('play')}Start</button>`})}
  <p>${f.about}</p>${own&&f.need.length>0&&html`<p>You need ${f.need.join(' and ')}.</p>`}${own&&late()&&f.effort>=7&&html`<p class="mut">It is late. An easy one makes it simpler to wind down.</p>`}
  <section class="card"><ul class="list">${outline(f.items).map(i=>html`<li><div class="item">${fig(i.pose,'thumb')}<span class="grow"><b>${i.title}</b><small>${i.note}</small></span><small class="n">${i.sec} s${times(i.n)}</small></div></li>`)}</ul></section>
  <p class="mut">Breathe normally and stop at any pain. You can pause or skip any step.</p>
  ${own&&html`<button class="btn" data-act="wkCopy" data-k="${id}">${icon('edit')}Copy and change it</button>`}</div>`;
}
on({flowGo:e=>{const f=flowOf(e.k);begin({name:f.name,version:mins(f.items),items:f.items.map(({k,...i})=>({t:'timed',...i}))},{kind:f.kind,ref:f.kind==='stretch'?f.id:undefined,sport:f.disc,wrists:f.wrists,flow:e.k})}});

// Your own workouts
const mine=key=>S().workouts.find(w=>w.key===key);
export function poseIn(x){const i=x.blocks.filter(b=>!['warm','cool'].includes(b.kind)).flatMap(b=>b.items)[0]||x.blocks.flatMap(b=>b.items)[0];return i?i.ex?map()[i.ex]?.pose||'stand':i.pose:'stand'}
export function workout(key){
  const w=mine(key),m=map();if(!w)return html`<div class="stack">${top('Not found','#/workouts')}</div>`;
  const ok=hasWork(w),b=buildWorkout(w),seen=new Set();
  return html`<div class="stack">${top('My workout','#/workouts')}
  ${hero({eyebrow:ok?`About ${minutesOf(b)} min`:'Empty so far',title:w.name,pose:poseIn(w),cls:'low',foot:ok?html`<button class="btn main big" data-act="wkGo" data-k="${key}">${icon('play')}Start</button>`:html`<a class="btn main" href="#/edit/${key}">Fill it</a>`})}
  <section class="card"><ul class="list">${b.items.map(i=>{const k=i.ex||i.title;if(seen.has(k))return '';seen.add(k);const x=i.ex&&m[i.ex];
    return html`<li><div class="item">${fig(x?x.pose:i.pose,'thumb')}<span class="grow"><b>${x?x.name:i.title}</b><small>${x?`${x.steps[i.step].n}. ${i.of} × ${range(i)}`:`${i.sec} s`}</small></span></div></li>`})}</ul></section>
  <a class="btn" href="#/edit/${key}">${icon('edit')}Change it</a><button class="btn" data-act="wkPlan" data-k="${key}">${icon('plan')}Make a program with it</button><button class="btn" data-act="shSend" data-k="${key}">${icon('share')}Share as a file</button><button class="btn danger" data-act="wkDelAsk" data-k="${key}">Delete</button></div>`;
}
const loads=x=>x&&(['Push','Skill'].includes(x.area)||['w-press','w-floor'].includes(x.id));
on({
  wkNew:()=>{const w={id:'W',key:'u-'+newId(),name:'My workout',blocks:[{kind:'warm',items:[{title:'Easy movement',sec:90,pose:'fours',note:'Wrists, hips and shoulders.'}]},{kind:'straight',items:[]},{kind:'cool',items:[{title:'Slow breathing',sec:60,pose:'savasana',note:'Long breaths out.'}]}]};save(s=>s.workouts.push(w));go('#/edit/'+w.key)},
  wkCopy:e=>{const f=flowOf(e.k),w={id:'W',key:'u-'+newId(),name:`${f.name} (copy)`,blocks:[{kind:'straight',items:f.items.map(i=>({title:i.title,sec:i.sec,pose:i.pose,note:i.note||''}))}]};save(s=>s.workouts.push(w));toast('Copied to My workouts');go('#/edit/'+w.key)},
  wkGo:e=>{const w=mine(e.k),b=buildWorkout(w),m=map();begin(b,{kind:'sport',own:e.k,wrists:b.items.some(i=>i.ex&&loads(m[i.ex]))})},
  wkDelAsk:e=>sheet(html`<div class="stack"><h2>Delete this workout?</h2><p>What you logged with it stays.</p><button class="btn danger wide" data-act="wkDel" data-k="${e.k}">Delete</button><button class="btn wide" data-act="close">Cancel</button></div>`),
  wkDel:e=>{save(s=>{s.workouts=s.workouts.filter(w=>w.key!==e.k)});closeSheet();toast('Workout deleted');go('#/workouts')},
});
