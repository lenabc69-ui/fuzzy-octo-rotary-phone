// Mobility, stretching, yoga and Pilates, advice
import {html,top,fig,chev,icon,choose,stepper,on,onInput,toast} from './dom.js';
import {S,save,today,ui,redraw,go} from './ctx.js';
import {STAGES,FOCUS,STRETCHES,morningFlow} from '../content/mobility.js';
import {FLOWS,LINKS} from '../content/sports.js';
import {ADVICE,SAFETY} from '../content/advice.js';
import {TESTS} from '../content/tests.js';
import {mobilityReview,change} from '../engine/mobility.js';
import {flowsSince,mobilityDue} from '../engine/today.js';
import {niceDate,diffDays} from '../engine/dates.js';
import {begin} from './home.js';

const mins=items=>Math.round(items.reduce((a,i)=>a+i.sec,0)/60);
function flowOf(id){
  const m=S().mobility;
  if(id==='morning')return {id,name:'Morning mobility',kind:'mobility',items:morningFlow(m.stage,m.focus),about:`Stage ${m.stage}: ${STAGES[m.stage-1].toLowerCase()}. Focus: ${FOCUS[m.focus].toLowerCase()}.`};
  const e=STRETCHES.find(x=>x.id===id);if(e)return {id,name:e.name,kind:'stretch',items:e.build(m.stage),about:'Long, calm holds. Best on a day without strength work, or after it.'};
  const f=FLOWS.find(x=>x.id===id);return f&&{...f,kind:'sport',about:f.effort>=7?'Strong. Give your wrists and shoulders a day before session A or C.':f.effort<=3?'Slow and quiet. Good before bed.':'Steady, for any day.'};
}
export function flow(id){
  const f=flowOf(id);if(!f)return html`<div class="stack">${top('Not found','#/mobility')}</div>`;
  return html`<div class="stack">${top(f.name,f.kind==='sport'?'#/sports':'#/mobility')}<p>${mins(f.items)} min. ${f.about}</p><button class="btn main big" data-act="flowGo" data-k="${id}">${icon('play')}Start</button><p class="mut">Breathe normally and stop at any pain. You can pause or skip any step.</p><section class="card"><ul class="list">${f.items.map(i=>html`<li><div class="item">${fig(i.pose,'thumb')}<span class="grow"><b>${i.title}</b><small>${i.note}</small></span><small>${i.sec} s</small></div></li>`)}</ul></section></div>`;
}
on({flowGo:e=>{const f=flowOf(e.k);begin({name:f.name,version:mins(f.items),items:f.items.map(i=>({t:'timed',...i}))},{kind:f.kind,ref:f.kind==='stretch'?f.id:undefined,sport:f.sport,wrists:f.wrists,flow:e.k})}});

const M=TESTS.filter(t=>t.mobility);
export function mobility(){
  const s=S(),m=s.mobility,last=m.checks[m.checks.length-1],prev=m.checks[m.checks.length-2],n=flowsSince(s,last&&last.date),due=mobilityDue(s,today());
  return html`<div class="stack">${top('Mobility')}
  <section class="card gap3"><div class="row"><div class="grow gap2"><h2>Morning mobility</h2><p class="mut">${mins(morningFlow(m.stage,m.focus))} min · stage ${m.stage} of 3, ${STAGES[m.stage-1].toLowerCase()}</p></div>${fig('downdog','thumb')}</div><a class="btn main" href="#/flow/morning">Open</a>${choose('Extra time on','mFocus',Object.entries(FOCUS),m.focus)}</section>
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

const okUrl=u=>{try{const x=new URL(u);return x.protocol==='https:'?x.href:null}catch{return null}};
export function sports(){
  const s=S(),want=ui.min||0,list=FLOWS.filter(f=>!want||f.min===want),links=[...LINKS,...s.links].filter(l=>!want||!l.min||Math.abs(l.min-want)<=5),add=ui.link;
  const sec=(k,n)=>{const l=list.filter(f=>f.sport===k);return l.length>0&&html`<section class="card"><h2>${n}</h2><ul class="list">${l.map(f=>html`<li><a class="item" href="#/flow/${f.id}">${fig({y10a:'child',y10b:'warrior2',y20:'pigeon',y30:'warrior1',p10:'hundred',p20:'bridge',p30:'teaser'}[f.id],'thumb')}<span class="grow"><b>${f.name}</b><small>${f.min} min · ${f.effort<=3?'gentle':f.effort>=7?'strong':'steady'}</small></span>${chev}</a></li>`)}</ul></section>`};
  return html`<div class="stack">${top('Other sports')}<p class="mut">Separate from your program. Hard sessions on wrists or shoulders are taken into account.</p>
  ${choose('How much time?','spMin',[[0,'Any'],[10,'10 min'],[20,'20 min'],[30,'30 min']],want)}${sec('yoga','Yoga')}${sec('pilates','Pilates')}
  <section class="card gap2"><h2>Videos</h2><p class="mut">These open YouTube and need internet.</p><ul class="list">${links.map((l,i)=>html`<li class="row"><a class="item grow" href="${okUrl(l.url)}" target="_blank" rel="noopener noreferrer"><span class="grow"><b>${l.title}</b><small>${l.by||'Added by you'}</small></span>${chev}</a>${l.id&&html`<button class="icon" data-act="linkDel" data-k="${l.id}" aria-label="Remove ${l.title}">${icon('close')}</button>`}</li>`)}</ul>
  ${add?html`<label class="field">Title<input data-in="lkT" maxlength="80" value="${add.title}"></label><label class="field">Link<input data-in="lkU" type="url" inputmode="url" placeholder="https://" value="${add.url}"></label><div class="row"><button class="btn main grow" data-act="linkSave">Add video</button><button class="btn" data-act="linkNo">Cancel</button></div>`:html`<button class="btn" data-act="linkNew">${icon('plus')}Add a video</button>`}</section>
  <a class="btn wide" href="#/log">${icon('plus')}Log another activity</a></div>`;
}
onInput({lkT:e=>{ui.link.title=e.value},lkU:e=>{ui.link.url=e.value}});
on({spMin:e=>{ui.min=Number(e.v);redraw()},linkNew:()=>{ui.link={title:'',url:''};redraw()},linkNo:()=>{ui.link=null;redraw()},
  linkSave:()=>{const u=okUrl(ui.link.url.trim()),t=ui.link.title.trim();if(!t||!u){toast(!t?'Give the video a title':'The link must start with https://');return}save(s=>s.links.push({id:String(Date.now()),title:t,url:u}));ui.link=null;toast('Video added');redraw()},
  linkDel:e=>{save(s=>{s.links=s.links.filter(l=>l.id!==e.k)});toast('Video removed');redraw()}});

export function advice(){
  const tags=['All',...new Set(ADVICE.map(a=>a.tag))],cur=ui.tag||'All';
  return html`<div class="stack">${top('Advice','#/')}<section class="card warn gap2"><h2>Not medical advice</h2><p>${SAFETY}</p></section>${choose('Topic','tag',tags.map(t=>[t,t]),cur)}
  ${ADVICE.filter(a=>cur==='All'||a.tag===cur).map(a=>html`<section class="card gap2"><span class="eyebrow">${a.tag}</span><h2>${a.title}</h2><p>${a.text}</p>${a.sources?a.sources.map(r=>html`<small>Source: <a href="${r.url}" target="_blank" rel="noopener noreferrer">${r.who}, ${r.year}. ${r.title}</a></small>`):html`<small>General coaching practice, no study cited.</small>`}</section>`)}<small>Studies found through PubMed and checked on 27 December 2026.</small></div>`;
}
on({tag:e=>{ui.tag=e.v;redraw()}});
