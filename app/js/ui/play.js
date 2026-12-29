import {html,fig,icon,choose,stepper,on,onInput,sheet,closeSheet,toast,mmss,light,$,say} from './dom.js';
import {S,save,today,map,ui,redraw,go,range,gear,stepOf,levelText} from './ctx.js';
import * as P from '../engine/player.js';
import {historyOf,suggestions} from '../engine/insight.js';
import {placement,TESTS} from '../content/tests.js';
import {SAFETY} from '../content/advice.js';
import {cue,unlock} from './sound.js';
import {suggestionCard} from './home.js';
import {moving,movesOn} from './moving.js';
import {sessionStats,kcalNote,kcalText,lasted,sumOf} from './stats.js';
import {mondayOf,addDays} from '../engine/dates.js';
import {review,keep,rewrite} from '../engine/adapt.js';
import {base,keyOf,clampKg} from '../engine/weight.js';
import {LEVELS} from '../content/workouts.js';

const now=()=>Date.now(),D=()=>S().draft;
const R=()=>ui.play||(ui.play={});
const act=f=>{unlock();save(s=>f(s.draft));R().v=null;closeSheet();redraw()};
const C=2*Math.PI*106;
const total=d=>{const i=P.current(d);return d.phase==='prep'?P.prepOf(d):d.phase==='set'?d.wait:d.phase==='rest'?(i.rest||1):i.t==='timed'?i.sec:i.target};
const leftOf=d=>Math.max(0,Math.ceil((d.endAt?d.endAt-now():d.left||0)/1000));
// How much of the ring is left, to the millisecond, so it glides. With less movement it follows the seconds.
const part=d=>Math.min(1,(!movesOn()?leftOf(d):Math.max(0,(d.endAt?d.endAt-now():d.left||0)/1000))/total(d));
const ring=d=>{const l=leftOf(d),p=part(d);return html`<div class="ring" role="timer"><svg viewBox="0 0 233 233" aria-hidden="true"><circle cx="116.5" cy="116.5" r="106"/><circle class="v" id="ringv" cx="116.5" cy="116.5" r="106" stroke-dasharray="${C}" stroke-dashoffset="${C*(1-p)}"/></svg><span id="ringn">${mmss(l)}</span></div>`};

// Called several times a second by app.js while a session is open.
let lastBeep=null;
export function heartbeat(){
  const d=D();if(!d||!d.endAt)return;
  // Reps corrected but not confirmed before the minute ran out are the real ones.
  if(now()>=d.endAt&&P.current(d)?.clock&&d.hit==null&&R().v!=null)P.hit(d,R().v);
  const ev=P.tick(d,now());
  if(ev.length){save(()=>{});cue(ev[0]);say({go:'Go',side:'Change sides',held:'Time. Come down.',end:'Session finished'}[ev[0]]||`Next: ${P.current(d)?.title||map()[P.current(d)?.ex]?.name||''}`);R().v=null;lastBeep=d.phase==='set'&&d.wait===3?3:null;if(!$('#sheet').open)redraw();else R().stale=true;return}
  const l=leftOf(d),n=$('#ringn'),v=$('#ringv');
  if(n&&n.textContent!==mmss(l))n.textContent=mmss(l);
  if(v)v.setAttribute('stroke-dashoffset',C*(1-part(d)));
  if(l<=3&&l>0&&lastBeep!==l){lastBeep=l;cue('count')}
}
export const sleepDraft=()=>{const d=D();if(d&&d.endAt){save(s=>P.wake(s.draft,now()));}};

const howTo=(x,open)=>html`<details ${open?html`open`:''}><summary>How to do it</summary><div class="gap3"><ol>${x.how.map(h=>html`<li>${h}</li>`)}</ol>${x.avoid.length>0&&html`<p class="mut">Avoid: ${x.avoid.join('; ').toLowerCase()}.</p>`}</div></details>`;
const nextFig=d=>{const n=d.items[d.i+1],x=n&&map()[n.ex];return n?moving(n.pose||x?.pose,n.like||x?.like||n.title||n.name||x?.name,{counted:n.unit==='reps'||!!n.reps,play:!!d.endAt}):fig('stand')};
const nextUp=d=>{const n=d.items[d.i+1],m=map();if(!n)return 'the summary';return n.t==='set'?`${m[n.ex].name}, set ${n.set} of ${n.of}`:`${n.title||n.name}${n.reps?`, ${n.reps} reps`:''}`};

function setView(d,i){
  const x=map()[i.ex],st=x.steps[i.step],eq=gear(x,i.step);
  const head=html`<div class="center gap2"><h1 style="font-size:1.35rem">${x.name}</h1><p>${st.n}</p><p class="mut">Set ${i.set} of ${i.of} · ${range(i)}${eq.length?` · ${eq.join(', ')}`:''}</p></div>`;
  if(d.phase==='ready'){
    const v=R().v??i.target;
    return [html`${head}${moving(x.pose,x.like||x.name,{counted:i.unit!=='s'})}${st.note&&html`<p class="card soft">${st.note}</p>`}
     ${i.unit==='s'?html`<div class="center gap2">${stepper('pTarget',`${v} s`,'Seconds to hold')}<small>Come down while it still looks good.</small></div>`
      :html`<div class="center gap2">${stepper('pVal',v,'Reps done')}<small>Aim for ${i.target}${i.side?' on each side':''}. Stop with about ${i.rir} left${st.tempo||i.tempo>=5?', slowly':''}.</small></div>`}${howTo(x,i.set===1)}`,
     i.unit==='s'?html`<button class="btn main big wide" data-act="pStart">${icon('play')}Start${i.side?', first side':''}</button>`:html`<button class="btn main big wide" data-act="pDone">${icon('check')}Done, ${v} reps</button>`];
  }
  if(d.phase==='prep'||d.phase==='run'){
    const pr=d.phase==='prep';
    return [html`${head}${ring(d)}<p class="center" aria-live="polite">${pr?(d.side===2?'Change sides':'Get ready'):i.side?(d.side===2?'Second side':'First side'):'Hold'}</p>${moving(x.pose,x.like||x.name,{play:!!d.endAt})}`,
     html`<div class="split">${pauseBtn(d)}<button class="btn main big" data-act="${pr?'pSkipPrep':'pStop'}">${pr?'Go now':'Stop here'}</button></div>`];
  }
  if(d.phase==='confirm'){const v=R().v??d.value;
    return [html`${head}<div class="center gap2"><p>You held</p>${stepper('pVal',v,'Seconds held')}<small>seconds${i.side?', on your shorter side':''}. Correct it if needed.</small></div>`,html`<button class="btn main big wide" data-act="pDone">${icon('check')}Save</button>`];}
  // rest
  const r=d.res[i.ex],q=i.last,over=!leftOf(d);
  return [html`<div class="center gap2"><h1 style="font-size:1.35rem">${over&&q&&r.rir==null?'Ready when you are':'Rest'}</h1></div>${ring(d)}<div class="row" style="justify-content:center"><button class="btn" data-act="pRest" data-v="15">+15 s</button>${pauseBtn(d)}</div>
   <div class="card gap3"><div class="row between"><span>${x.name}, set ${i.set}</span>${stepper('pFix',`${r.sets[i.set-1]}${i.unit==='s'?' s':''}`,'Correct this set','sm')}</div>
   ${q&&html`${choose(i.unit==='s'?'Could you have held longer, cleanly?':'How many more could you have done cleanly?','pRir',i.unit==='s'?[[0,'No'],[1,'A little'],[2,'5 s or more'],[3,'Much more']]:[[0,'0'],[1,'1'],[2,'2'],[3,'3+']],r.rir,{k:i.ex})}${choose('Any pain?','pPain',[[0,'No'],[1,'Mild'],[2,'Strong']],r.pain,{k:i.ex})}${r.pain>0&&html`<p class="mut">Noted. The app will suggest something easier. ${r.pain>1?'If it stays, see a doctor or physiotherapist.':''}</p>`}`}</div>
   <p class="center mut">Next: ${nextUp(d)}</p>`,html`<button class="btn main big wide" data-act="pNext">${icon('skip')}${over?'Next':'Skip rest'}</button>`];
}
const pauseBtn=d=>html`<button class="btn" data-act="${d.endAt?'pPause':'pResume'}">${icon(d.endAt?'pause':'play')}${d.endAt?'Pause':'Resume'}</button>`;

function testView(d,i){
  const last=S().tests.filter(t=>t.results[i.id]!=null).pop(),v=R().v??(i.unit==='choice'?null:last?Number(last.results[i.id]):i.unit==='s'?20:i.unit==='cm'?0:5);
  const sw=R().sw;
  return [html`<div class="center gap2"><h1 style="font-size:1.35rem">${i.name}</h1><p class="mut">Test ${d.items.filter((x,k)=>x.t==='test'&&k<=d.i).length} of ${d.items.filter(x=>x.t==='test').length}</p></div>${moving(i.pose,i.name,{counted:i.unit==='reps'})}<p>${i.how}</p>${i.film&&S().settings.film&&html`<p class="card soft">Film this one from the side. The video stays in your phone’s gallery.</p>`}
   ${i.unit==='choice'?html`<div class="gap2">${i.choices.map((c,k)=>html`<button class="chip" style="border-radius:16px;text-align:left" data-act="tPick" data-v="${k}" aria-pressed="${v===k?'true':'false'}">${c}</button>`)}</div>`
    :html`<div class="center gap2">${stepper('tVal',v,'Result')}<small>${{s:'seconds',reps:'clean reps',cm:'centimetres'}[i.unit]}${last?` · last time ${last.results[i.id]}`:''}</small></div>${i.unit==='s'&&html`<button class="btn wide" data-act="tWatch">${sw?html`Stop at <span id="sw">0</span> s`:'Start the stopwatch'}</button>`}`}`,
   html`<div class="split"><button class="btn big" data-act="pSkip">Skip</button><button class="btn main big" data-act="tSave" ${v==null?html`disabled`:''}>Save result</button></div>`];
}
export function watch(){const e=$('#sw'),r=ui.play;if(e&&r&&r.sw)e.textContent=Math.floor((now()-r.sw)/1000)}

const more=i=>html`<div class="row"><button class="icon" data-act="pBack" aria-label="Previous step">${icon('back')}</button>${i}<button class="icon" data-act="pSkip" aria-label="Skip this step">${icon('skip')}</button></div>`;
// The weight for this movement: changing it here is remembered for next time.
const kgRow=i=>i.kg&&html`<div class="row" style="justify-content:center"><span class="mut">Weight</span>${stepper('pKg',`${i.kg} kg`,'Weight in kg','sm')}</div>`;
// A step with reps: no clock pushing you, a button when you are done.
function countView(d,i){
  const v=R().v??i.reps;
  return [html`<div class="center gap2">${i.round&&html`<small>Round ${i.round} of ${i.rounds}</small>`}<h1 style="font-size:1.35rem">${i.title}</h1><p class="mut">${i.note}</p></div>${moving(i.pose,i.like||i.title,{counted:true})}<div class="center gap2">${stepper('pCount',v,'Reps')}<small>reps, at your own pace. About ${i.sec} s.</small></div>${kgRow(i)}<p class="center mut">Next: ${nextUp(d)}</p>`,
   more(html`<button class="btn main big grow" data-act="pCounted">${icon('check')}Done, ${v} reps</button>`)];
}
// Every minute on the minute: the reps, then rest while the same minute runs out.
function clockView(d,i){
  const v=d.hit??R().v??i.reps,did=d.hit!=null;
  return [html`<div class="center gap2">${i.round&&html`<small>Round ${i.round} of ${i.rounds}</small>`}<h1 style="font-size:1.35rem">${i.title}</h1><p class="mut">${did?'Rest until the minute is over.':i.note}</p></div>${ring(d)}${did?nextFig(d):moving(i.pose,i.like||i.title,{counted:true,play:!!d.endAt})}<div class="center gap2">${stepper('pCount',v,'Reps')}<small>${did?'reps done':'reps, then rest'}</small></div>${kgRow(i)}<p class="center mut">Next: ${nextUp(d)}</p>`,
   more(did||!d.endAt?html`<button class="btn main big grow" data-act="${d.endAt?'pPause':'pResume'}">${icon(d.endAt?'pause':'play')}${d.endAt?'Pause':'Resume'}</button>`:html`<button class="btn main big grow" data-act="pHit">${icon('check')}Done, ${v} reps</button>`)];
}
function timedView(d,i){
  if(d.phase==='count')return countView(d,i);if(i.clock&&d.phase==='run')return clockView(d,i);
  const set=d.phase==='set';
  return [html`<div class="center gap2">${i.round&&html`<small>Round ${i.round} of ${i.rounds}</small>`}<h1 style="font-size:1.35rem">${i.title}</h1><p class="mut">${i.note}</p></div>${ring(d)}${i.title==='Rest'?nextFig(d):moving(i.pose,i.like||i.title,{play:!!d.endAt})}${kgRow(i)}<p class="center mut">${set?html`Get into position. <b>${mmss(i.sec)}${i.sec<60?' s':''}</b> to come.`:html`Next: ${nextUp(d)}`}</p>${set&&d.wait>=5&&html`<button class="btn" style="align-self:center" data-act="pSkipPrep">Go now</button>`}`,
   more(html`<button class="btn main big grow" data-act="${d.endAt?'pPause':'pResume'}">${icon(d.endAt?'pause':'play')}${d.endAt?'Pause':'Resume'}</button>`)];
}
function endView(d){
  const m=map(),f=R(),un=P.unanswered(d),sets=Object.values(d.res).filter(r=>r.sets.some(n=>n!=null)||r.pain);
  return html`<div class="stack"><header class="top"><h1>${d.items.length?'Well done':'Saved for later'}</h1></header>
  <section class="card gap3"><h2>${d.title}</h2>${sessionStats({...P.finish(d,now()),effort:f.effort})}</section>
  ${sets.length>0&&html`<section class="card"><ul class="list">${sets.map(r=>{const x=m[r.ex];return html`<li class="gap2" style="padding:12px 0"><div class="row between"><b>${x.name}</b><span>${r.sets.filter(n=>n!=null).join(', ')||'–'}${x.steps[r.step].unit==='s'?' s':''}</span></div>${!r.earlier&&un.includes(r.ex)&&choose('How many more, cleanly?','pRir',[[0,'0'],[1,'1'],[2,'2'],[3,'3+']],r.rir,{k:r.ex})}</li>`})}</ul></section>`}
  ${Object.keys(d.tests).length>0&&html`<section class="card"><table><tbody>${TESTS.filter(t=>d.tests[t.id]!=null).map(t=>html`<tr><td>${t.name}</td><td class="n">${t.choices?t.choices[d.tests[t.id]]:`${d.tests[t.id]} ${t.unit}`}</td></tr>`)}</tbody></table></section>`}
  ${!d.test&&choose('How hard was it overall?','eEff',[[3,'Easy'],[5,'Right'],[8,'Hard']],f.effort)}
  <label class="field">Note (optional)<textarea rows="2" maxlength="500" data-in="eNote">${f.note}</textarea></label>
  <button class="btn main big" data-act="eSave">Save session</button><button class="btn plain" data-act="eDrop">Discard without saving</button></div>`;
}
export function play(){
  const d=D();if(!d)return html`<div class="stack"><header class="top"><a class="icon" href="#/" aria-label="Back">${icon('back')}</a><h1>No session open</h1></header><a class="btn main" href="#/">Go home</a></div>`;
  if(d.phase==='end')return endView(d);
  const i=P.current(d),[body,foot]=i.t==='set'?setView(d,i):i.t==='test'?testView(d,i):timedView(d,i);
  return html`<div class="play ${i.t==='timed'&&(i.clock||i.kg)?'tight':''}"><div><div class="row"><a class="icon" href="#/" aria-label="Leave, keep for later">${icon('close')}</a><div class="grow"><small>${d.title}${d.light!=='green'?html` · ${light(d.light)}`:''}</small><div class="bar" role="progressbar" aria-label="Progress" aria-valuemin="0" aria-valuemax="${d.items.length}" aria-valuenow="${d.i}"><i style="width:${Math.round(100*d.i/d.items.length)}%"></i></div></div><button class="icon" data-act="pMenu" aria-label="More options">${icon('more')}</button></div></div>${body}<div class="foot">${foot}</div></div>`;
}
const inSession=d=>new Set(d.items.filter(x=>x.ex).map(x=>x.ex));
const swapsFor=(d,ex)=>{const m=map(),has=inSession(d);return m[ex].swaps.filter(k=>m[k]&&!has.has(k)&&!S().stopped.includes(k))};
const upcoming=d=>{const i=P.current(d);return i&&i.t==='set'?i:null};
on({
  pStart:()=>act(d=>{const i=P.current(d);if(R().v!=null)i.target=R().v;P.start(d,now())}),
  pSkipPrep:()=>act(d=>{d.left=null;d.endAt=now();P.tick(d,now())}),
  pStop:()=>act(d=>P.record(d,now())),
  pDone:()=>act(d=>{const i=P.current(d);P.done(d,R().v??(d.phase==='confirm'?d.value:i.target),now())}),
  pVal:e=>{const d=D(),i=P.current(d);R().v=Math.max(0,(R().v??(d.phase==='confirm'?d.value:i.target))+Number(e.v));redraw()},
  pTarget:e=>{const i=P.current(D());R().v=Math.max(i.hi<=10?1:5,(R().v??i.target)+Number(e.v)*(i.hi<=10?1:5));redraw()},
  pKg:e=>{const i=P.current(D()),n=clampKg(i.kg+Number(e.v),i.kg),t=base(i.title);save(s=>{const d=s.draft;P.setKg(d,t,n);const k=keyOf(t);if(d.level&&k)s.kg[k]={...(s.kg[k]||{}),[d.level]:n};if(d.own){const w=s.workouts.find(x=>x.key===d.own);if(w)rewrite(w.blocks,[{title:t,field:'kg',to:n}])}});redraw()},
  pHit:()=>{const n=R().v;act(d=>P.hit(d,n??undefined))},
  pCount:e=>{const i=P.current(D());if(D().hit!=null){save(s=>P.hit(s.draft,Math.max(0,Math.min(200,s.draft.hit+Number(e.v)))));redraw();return}R().v=Math.max(0,Math.min(200,(R().v??i.reps)+Number(e.v)));redraw()},
  pCounted:()=>act(d=>P.counted(d,now(),R().v??undefined)),
  pFix:e=>act(d=>{const i=P.current(d);P.correct(d,Math.max(0,d.res[i.ex].sets[i.set-1]+Number(e.v)))}),
  pRir:e=>act(d=>P.answer(d,e.k,{rir:Number(e.v)})),pPain:e=>act(d=>P.answer(d,e.k,{pain:Number(e.v)})),
  pRest:e=>act(d=>P.addRest(d,Number(e.v))),pNext:()=>act(d=>P.skip(d,now())),pSkip:()=>{R().sw=null;act(d=>P.skip(d,now()))},pBack:()=>act(d=>P.back(d,now())),
  pPause:()=>act(d=>P.pause(d,now())),pResume:()=>act(d=>P.resume(d,now())),
  pMenu:()=>{const d=D(),i=upcoming(d),x=i&&map()[i.ex];if(d.endAt&&d.phase!=='rest')save(s=>P.pause(s.draft,now()));
    sheet(html`<div class="stack"><h2>${x?x.name:P.current(d).title||P.current(d).name}</h2><div class="gap2">${x&&html`${swapsFor(d,i.ex).length>0&&html`<button class="btn wide" data-act="pSwap">Swap this exercise</button>`}<button class="btn wide" data-act="pSteps">Change the version or weight</button><button class="btn wide" data-act="pAdd">Add a set</button><button class="btn wide" data-act="pSkip">Skip this set</button><button class="btn wide danger" data-act="pHurt">Something hurts</button>`}<button class="btn wide" data-act="pBack">Previous step</button><button class="btn wide" data-act="pEnd">End the session here</button><button class="btn wide plain" data-act="close">Close</button></div></div>`)},
  pSwap:()=>{const d=D(),i=upcoming(d),m=map();sheet(html`<div class="stack"><h2>Swap ${m[i.ex].name.toLowerCase()} for</h2><ul class="list">${swapsFor(d,i.ex).map(k=>html`<li><button class="item" data-act="pSwapTo" data-k="${i.ex}" data-v="${k}">${fig(m[k].pose,'thumb')}<span class="grow"><b>${m[k].name}</b><small>${m[k].steps[stepOf(m[k])].n}${gear(m[k],stepOf(m[k])).length?` · ${gear(m[k],stepOf(m[k])).join(', ')}`:''}</small></span></button></li>`)}</ul><button class="btn wide" data-act="close">Cancel</button></div>`)},
  pSwapTo:e=>{act(d=>P.swapTo(d,e.k,e.v,map(),S().levels,id=>historyOf(S(),id)));toast('Swapped for today')},
  pSteps:()=>{const i=upcoming(D()),x=map()[i.ex];sheet(html`<div class="stack"><h2>${x.name}: today only</h2><ul class="list ladder">${x.steps.map((s,k)=>html`<li class="${k===i.step?'on':''}"><button class="item" data-act="pStep" data-k="${i.ex}" data-v="${k}"><span class="num">${k+1}</span><span class="grow"><b>${s.n}</b><small>${range({...s,side:s.side??x.side})} · ${levelText(x,k)}</small></span></button></li>`)}</ul><button class="btn wide" data-act="close">Cancel</button></div>`)},
  pStep:e=>act(d=>P.changeStep(d,e.k,Number(e.v),map())),
  pAdd:()=>{act(d=>P.addSet(d,P.current(d).ex));toast('One more set added')},
  pHurt:()=>{const i=upcoming(D()),x=map()[i.ex];sheet(html`<div class="stack"><h2>Stop this exercise</h2><p>Do not push through it. Come down, breathe, and see how it feels.</p><button class="btn wide main" data-act="pHurtGo" data-k="${i.ex}" data-v="1">Mild: leave this exercise out today</button><button class="btn wide danger" data-act="pHurtGo" data-k="${i.ex}" data-v="2">Strong, or I feel dizzy: end the session</button><small>${SAFETY}</small><button class="btn wide plain" data-act="close">Close</button></div>`)},
  pHurtGo:e=>{act(d=>{P.hurt(d,e.k,Number(e.v));if(e.v==='2')P.stop(d,now());else P.dropEx(d,e.k,now())});toast('Noted')},
  pEnd:()=>act(d=>P.stop(d,now())),
  tVal:e=>{const i=P.current(D()),last=S().tests.filter(t=>t.results[i.id]!=null).pop();const v=(R().v??(last?Number(last.results[i.id]):i.unit==='s'?20:i.unit==='cm'?0:5))+Number(e.v);R().v=i.signed?v:Math.max(0,v);redraw()},
  tPick:e=>{R().v=Number(e.v);redraw()},
  tWatch:()=>{unlock();const r=R();if(r.sw){r.v=Math.min(P.current(D()).max||999,Math.floor((now()-r.sw)/1000));r.sw=null}else r.sw=now();redraw()},
  tSave:()=>{const i=P.current(D()),last=S().tests.filter(t=>t.results[i.id]!=null).pop(),v=R().v??(last?Number(last.results[i.id]):i.unit==='s'?20:i.unit==='cm'?0:5);R().sw=null;act(d=>P.saveTest(d,v,now()))},
  eEff:e=>{R().effort=Number(e.v);redraw()},
  eDrop:()=>sheet(html`<div class="stack"><h2>Discard this session?</h2><p>Nothing from it will be saved.</p><button class="btn danger wide" data-act="eDropGo">Discard</button><button class="btn wide" data-act="close">Cancel</button></div>`),
  eDropGo:()=>{closeSheet();save(s=>{s.draft=null});go('#/')},
  eSave:()=>{const f=R();let id;save(s=>{const d=s.draft,l={...P.finish(d,now()),effort:f.effort??null,note:(f.note||'').trim()};id=l.id;s.logs.push(l);
      if(d.test&&Object.keys(d.tests).length){const day=Number(d.test[1]);s.tests.push({date:d.date,day,results:d.tests});
        const mv=Object.fromEntries(TESTS.filter(t=>t.mobility&&d.tests[t.id]!=null).map(t=>[t.id,d.tests[t.id]]));if(Object.keys(mv).length)s.mobility.checks.push({date:d.date,values:mv})}
      s.draft=null});
    ui.play=null;go('#/after/'+id)},
});
onInput({eNote:e=>{R().note=e.value}});

const weekLine=()=>{const w=sumOf(mondayOf(today()),addDays(today(),1));return [lasted(w.min),kcalText(w.kcal)].filter(Boolean).join(', ')};
// What was different from the plan, and what to do with it. Each line can be left out.
const amount=(r,n)=>r.field==='kg'?`${n} kg`:r.field==='sec'?`${n} s`:`${n} reps`;
const STYLE={tabata:'20 seconds on, 10 off, eight times.',emom:'Reps at the start of every minute, then rest.',circuit:'Station after station, with short rests.'};
function nextTime(l){
  const v=review(l,S());if(!v)return '';const f=ui.next?.id===l.id?ui.next:(ui.next={id:l.id,off:{}}),n=v.rows.filter(r=>!f.off[r.title]).length;
  return html`${v.rows.length>0&&html`<section class="card gap3"><h2>For next time</h2><p class="mut">From what you did today. Tap a line to leave it as planned.</p><div class="gap2">${v.rows.map(r=>html`<button class="pick nx" data-act="nxPick" data-k="${r.title}" aria-pressed="${f.off[r.title]?'false':'true'}"><span class="grow"><b>${r.title}</b><small>${r.unit==='reps'?`You did ${r.did.join(', ')}. Planned: ${r.plan}.`:`You held ${r.did.join(', ')} s. Planned: ${r.plan} s.`}</small></span><b class="n">${amount(r,r.from)} → ${amount(r,r.to)}</b></button>`)}</div><button class="btn main" data-act="nxKeep" data-k="${l.id}" ${n?'':html`disabled`}>${n===1?'Keep this change':`Keep ${n} changes`}</button><button class="btn" data-act="nxLeave" data-k="${l.id}">Leave everything as planned</button></section>`}
  ${v.next&&html`<section class="card soft gap3"><h2>${v.next.dir>0?'Ready for more?':'A gentler one next time?'}</h2><p><b>${v.next.name}</b>, ${v.next.min} min, ${LEVELS[v.next.level].toLowerCase()}. ${v.next.format?STYLE[v.next.format]:v.next.dir>0?'The same idea with harder movements.':'The same idea with easier movements.'}</p><a class="btn" href="#/flow/${v.next.id}">Have a look</a></section>`}`;
}
on({nxPick:e=>{ui.next.off[e.k]=!ui.next.off[e.k];redraw()},
  nxLeave:e=>{save(s=>{s.logs.find(x=>x.id===e.k).settled=true});toast('Everything stays as planned');redraw()},
  nxKeep:e=>{const l=S().logs.find(x=>x.id===e.k),rows=review(l,S()).rows.filter(r=>!ui.next.off[r.title]);
    save(s=>{const x=s.logs.find(y=>y.id===e.k);x.settled=true;const w=x.own&&s.workouts.find(y=>y.key===x.own),p=x.kind==='program'&&s.programs.find(y=>y.id===x.program);
      if(w)rewrite(w.blocks,rows);else if(p)p.sessions.filter(y=>y.id===x.ref).forEach(y=>rewrite(y.blocks,rows));else keep(s,rows,x.level)});
    toast('Kept for next time');redraw()}});
// After saving: what it came to, and what changes next time
export function after(id){
  const s=S(),l=s.logs.find(x=>x.id===id),m=map();if(!l)return html`<a class="btn" href="#/">Go home</a>`;
  let body='',asked=false;
  if(l.test){
    const t=s.tests.filter(x=>x.date===l.date&&x.day===Number(l.test[1])).pop(),p=t?placement(t.results):{},rows=Object.entries(p).filter(([k,v])=>m[k]&&stepOf(m[k])!==v);
    asked=rows.length>0;
    body=rows.length?html`<section class="card gap3"><h2>Suggested starting steps</h2><p class="mut">From your results. On the careful side: two good sessions move you up.</p><table><thead><tr><th>Exercise</th><th>Now</th><th>Suggested</th></tr></thead><tbody>${rows.map(([k,v])=>html`<tr><td>${m[k].name}</td><td>${m[k].steps[stepOf(m[k])].n}</td><td><b>${m[k].steps[v].n}</b></td></tr>`)}</tbody></table><button class="btn main" data-act="place" data-k="${id}">Use these steps</button><a class="btn" href="#/">Keep my current ones</a></section>`:html`<section class="card soft"><p>Your results match the steps you are on. Nothing to change.</p></section>`;
  }else{
    const sore=(l.items||[]).filter(i=>i.pain&&m[i.ex]).map(i=>m[i.ex].name.toLowerCase());
    const next=nextTime(l);
    const g=suggestions(s,m).filter(x=>(l.items||[]).some(i=>i.ex===x.ex));
    body=html`${sore.length>0&&html`<section class="card warn"><p>You noted pain with: ${sore.join(', ')}. Swap it next time if it still hurts, and have it checked if it stays.</p></section>`}${next}${g.length?g.map(x=>suggestionCard(x,m)):next?'':html`<section class="card soft"><p>${l.items&&l.items.length?'Same steps next time, with a rep or a few seconds more where it felt clean.':'Every bit of movement counts.'}</p></section>`}`;
  }
  return html`<div class="stack"><header class="top"><h1>Saved</h1></header><section class="card gap3"><h2>${l.title}</h2>${sessionStats(l)}${kcalNote()}<p class="mut">This week so far: ${weekLine()}.</p></section>${body}${!asked&&html`<a class="btn wide" href="#/">Go home</a>`}</div>`;
}
on({place:e=>{const l=S().logs.find(x=>x.id===e.k),t=S().tests.filter(x=>x.date===l.date&&x.day===Number(l.test[1])).pop();save(s=>Object.assign(s.levels,placement(t.results)));toast('Starting steps set');go('#/')}});
