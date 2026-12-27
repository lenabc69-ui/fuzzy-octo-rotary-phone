import {html,fig,icon,chev,choose,light,on,onInput,sheet,closeSheet,toast,plural,stepper} from './dom.js';
import {S,save,today,late,hour,map,ui,redraw,go,build,minutesOf,store,stepOf,addDays} from './ctx.js';
import {niceDate,dayName,mondayOf,diffDays,weekday} from '../engine/dates.js';
import {weekView,gapFor,sportWarning,mobilityDue,lighterHint,easeNow,programOf} from '../engine/today.js';
import {suggestions,weekSummary} from '../engine/insight.js';
import {assess} from '../engine/readiness.js';
import {ADVICE,SAFETY} from '../content/advice.js';
import {startDraft} from '../engine/player.js';
import {STRETCHES} from '../content/mobility.js';

export function weekStrip(v,t){
  return html`<div class="week" role="list">${v.days.map(d=>{const k=d.main||d.extra,dn=d.main?d.done:d.extraDone;
    const what=!k?'rest':d.main?`session ${k}${dn?', done':''}`:`stretching ${k}${dn?', done':', optional'}`;
    return html`<div role="listitem" class="${d.date===t?'now':''}" aria-label="${niceDate(d.date)}: ${what}"><span aria-hidden="true">${dayName(d.date)}</span><b aria-hidden="true" class="${!k?'none':dn?'done':d.main?'':'ex'}">${k||'·'}</b></div>`})}</div>`;
}
export function suggestionCard(g,m){
  const x=m[g.ex],st=stepOf(x),to=g.move==='up'?st+1:st-1;
  const head={up:'Ready for more',down:'A step back could help',stop:'Give this one a break'}[g.move];
  return html`<section class="card gap3 ${g.move==='stop'?'bad':''}"><div class="row"><div class="grow gap2"><span class="eyebrow">${head}</span><h2>${x.name}</h2></div>${fig(x.pose,'thumb')}</div><p>${g.reason}</p>${g.move!=='stop'&&html`<p><b>${x.steps[st].n}</b> → <b>${x.steps[to].n}</b></p>`}${g.move==='up'&&x.steps[st].gate&&html`<p class="mut">Check first: ${x.steps[st].gate}</p>`}<div class="row"><button class="btn main grow" data-act="accept" data-k="${g.ex}" data-v="${g.move}">${{up:'Move up',down:'Step back',stop:'Leave it out'}[g.move]}</button><button class="btn" data-act="wait" data-k="${g.ex}" data-v="${g.last}">Not yet</button></div></section>`;
}
const sleepCard=(t)=>{
  const z=S().sleep[t],f=ui.sleep||(ui.sleep={hours:7,quality:null});
  if(z&&!ui.sleepEdit)return html`<button class="item card" data-act="sleepEdit"><span class="grow"><b>Slept ${z.hours} h${z.quality?`, ${['','very badly','badly','okay','well','very well'][z.quality]}`:''}</b><small>Tap to change</small></span>${chev}</button>`;
  return html`<section class="card gap3"><h2>How did you sleep?</h2>${stepper('sleepH',`${f.hours} h`,'Hours of sleep','sm')}${choose('Quality','sleepQ',[1,2,3,4,5].map(n=>[n,n]),f.quality,{scale:true,ends:['Very bad','Very good']})}<button class="btn main" data-act="sleepSave">Save</button></section>`;
};
function todayCard(v,t){
  const s=S(),c=v.clock,d=v.days.find(x=>x.date===t);
  if(c.status==='before')return html`<section class="card gap3"><span class="eyebrow">Starts ${niceDate(s.active.start)}</span><h2>${v.program.name}</h2><p>Week 1 opens with two short test days, so the app can set your starting steps. Until then, move however you like.</p><button class="btn" data-act="startNow">Start this week instead</button></section>`;
  if(c.status==='paused')return html`<section class="card soft gap3"><span class="eyebrow">Program paused</span><h2>Enjoy your break</h2><p>Your program is frozen at week ${c.week}. Nothing is missed. If you feel like moving, these are here:</p><div class="chips"><a class="btn" href="#/flow/y10a">10 min yoga</a><a class="btn" href="#/flow/p10">10 min Pilates</a><a class="btn" href="#/flow/morning">Mobility</a></div><button class="btn main" data-act="backNow">I’m back</button></section>`;
  if(c.status==='finished')return html`<section class="card soft gap3"><span class="eyebrow">12 weeks behind you</span><h2>Program complete</h2><p>Look at how far your steps have moved, then choose what comes next.</p><div class="row"><a class="btn main grow" href="#/progress">See progress</a><a class="btn" href="#/programs">What’s next</a></div></section>`;
  if(d&&d.main&&d.done)return html`<section class="card soft gap2"><span class="eyebrow">Done today</span><h2>${v.program.sessions.find(x=>x.id===d.main).name}</h2><p>Eat, rest, sleep. That is part of the work.</p></section>`;
  if(d&&d.main){
    const b=build(d.main),w=v.program.rules?.apart&&sportWarning(s.logs,t,d.main);
    return html`<section class="card gap3"><div class="row"><div class="grow gap2"><span class="eyebrow">Today · session ${d.main}</span><h2>${b.name}</h2><p class="mut">Week ${c.week} of ${v.program.weeks} · about ${minutesOf(b)} min${easeNow(s,t)?' · lighter week':''}</p></div>${fig(b.items.find(i=>i.t!=='timed')?.pose||map()[b.items.find(i=>i.t==='set')?.ex]?.pose,'thumb')}</div>
    ${w&&html`<div class="card warn gap2"><p>Your ${w.title.toLowerCase()} on ${niceDate(w.date)} was hard on wrists and shoulders, and so is this session.</p><button class="btn" data-act="move" data-k="${d.main}">Move it</button></div>`}
    ${b.test&&s.settings.film&&html`<p class="mut">Test day: put your phone where it can film you from the side.</p>`}
    <a class="btn main big wide" href="#/check/${d.main}">${icon('play')}Start</a><div class="row"><a class="btn grow" href="#/session/${d.main}">Look inside</a><button class="btn" data-act="move" data-k="${d.main}">Move it</button></div>${late()&&!b.test&&html`<p class="mut">Evening session: the 20 minute version leaves more time to wind down.</p>`}</section>`;
  }
  const e=d&&d.extra&&STRETCHES.find(x=>x.id===d.extra);
  const n=v.days.find(x=>x.date>t&&x.main);
  return html`<section class="card gap3"><span class="eyebrow">Today</span><h2>Rest day</h2><p>Rest is when you get stronger.${n?` Next: session ${n.main}, ${niceDate(n.date)}.`:''}</p>${e&&!d.extraDone&&html`<a class="btn" href="#/flow/${e.id}">Optional: ${e.name.toLowerCase()}</a>`}</section>`;
}
export function home(){
  const s=S(),t=today(),m=map(),v=weekView(s,t),h=hour(),sum=weekSummary(s,mondayOf(t)),gap=gapFor(s,t),sug=suggestions(s,m);
  const mob=s.logs.some(l=>l.date===t&&l.kind==='mobility'),tip=ADVICE[(diffDays('2026-01-01',t)%ADVICE.length+ADVICE.length)%ADVICE.length];
  const since=s.settings.lastBackup||s.firstUse,oldBackup=s.logs.length>=5&&since&&diffDays(since,t)>=30;
  return html`<div class="stack"><header class="top"><div class="grow"><small>${niceDate(t)}</small><h1>${h<5||h>=18?'Good evening':h<12?'Good morning':'Good afternoon'}</h1></div><a class="icon" href="#/settings" aria-label="Settings">${icon('gear')}</a></header>
  ${(store.saveFailed||store.blocked)&&html`<section class="card bad gap2"><h2>Your phone is not saving</h2><p>Storage is full or blocked. Save a backup, then free some space.</p><button class="btn" data-act="export">Save a backup</button></section>`}
  ${store.damaged&&html`<section class="card warn gap2"><h2>Saved data could not be read</h2><p>The app started fresh and kept the old data aside. If you have a backup, you can bring it back in Settings.</p></section>`}
  ${s.draft&&html`<section class="card soft gap3"><span class="eyebrow">Unfinished</span><h2>${s.draft.title}</h2><div class="row"><a class="btn main grow" href="#/play">Carry on</a><button class="btn" data-act="discardAsk">Discard</button></div></section>`}
  ${gap&&html`<section class="card gap3"><h2>It has been a while</h2><p>The last session was ${gap.days} days ago. Count that time as a break? The program picks up where you left it, with ${gap.days<=21?'one gentle week':'two gentle weeks and a short retest'} first.</p><div class="row"><button class="btn main grow" data-act="gapBreak">Count as a break</button><button class="btn" data-act="gapSkip" data-v="${gap.last}">Carry on</button></div></section>`}
  ${h<13||!s.sleep[t]&&h<16||ui.sleepEdit?sleepCard(t):''}
  ${!v?html`<section class="card gap3"><h2>No program running</h2><p>Pick one, or simply log what you do.</p><a class="btn main" href="#/programs">Choose a program</a></section>`:s.draft&&s.draft.kind==='program'&&s.draft.date===t?'':todayCard(v,t)}
  <section class="card"><a class="item" href="#/flow/morning"><span class="grow"><b>Morning mobility</b><small>${mob?'Done today':'10 minutes, any time of day'}</small></span>${mob?html`<span class="tag">Done</span>`:chev}</a></section>
  ${sug.slice(0,2).map(g=>suggestionCard(g,m))}
  ${lighterHint(s,m,t)&&v&&v.clock.status==='running'&&html`<section class="card gap3"><h2>Take a lighter week?</h2><p>The last few days look tiring. One set less everywhere until Sunday usually fixes it.</p><div class="row"><button class="btn main grow" data-act="ease">Yes, lighter</button><button class="btn" data-act="easeNo">Keep going</button></div></section>`}
  ${v&&html`<section class="card gap3"><div class="row between"><h2>This week</h2><a href="#/program">Plan</a></div>${weekStrip(v,t)}<p class="mut">${sum.main||sum.other?`${plural(sum.main,'session')}${sum.other?`, ${plural(sum.other,'other activity').replace('activitys','activities')}`:''}, ${sum.minutes} min so far.`:'Dashed circles are optional stretching.'}</p></section>`}
  <a class="btn wide" href="#/log">${icon('plus')}Log something</a>
  ${mobilityDue(s,t)&&v&&v.clock.status==='running'&&v.clock.week>1&&html`<section class="card"><a class="item" href="#/mobcheck"><span class="grow"><b>Mobility check</b><small>${s.mobility.checks.length?'Four weeks since the last one':'Sets your starting point'} · 5 min</small></span>${chev}</a></section>`}
  ${oldBackup&&html`<section class="card gap3"><h2>Time for a backup</h2><p>Your log lives only on this phone. Save a copy somewhere safe.</p><button class="btn" data-act="export">Save a backup</button></section>`}
  <section class="card soft gap2"><span class="eyebrow">${tip.tag}</span><p>${tip.tip}</p><a href="#/advice">Why, and more advice</a></section></div>`;
}
on({
  sleepH:e=>{const f=ui.sleep;f.hours=Math.max(0,Math.min(14,f.hours+Number(e.v)*.5));redraw()},
  sleepQ:e=>{ui.sleep.quality=Number(e.v);redraw()},
  sleepSave:()=>{save(s=>{s.sleep[today()]={hours:ui.sleep.hours,quality:ui.sleep.quality}});ui.sleepEdit=false;toast('Sleep saved');redraw()},
  sleepEdit:()=>{ui.sleep={...S().sleep[today()]};ui.sleepEdit=true;redraw()},
  accept:e=>{const x=map()[e.k];save(s=>{if(e.v==='stop')s.stopped.push(e.k);else s.levels[e.k]=Math.max(0,Math.min(x.steps.length-1,stepOf(x)+(e.v==='up'?1:-1)))});toast(e.v==='stop'?`${x.name} is left out for now`:`Next time: ${x.steps[stepOf(x)].n}`);redraw();if(e.v==='stop')go('#/ex/'+e.k)},
  wait:e=>{save(s=>{s.waited[e.k]=e.v});redraw()},
  ease:()=>{save(s=>{s.easeWeeks.push(mondayOf(today()))});toast('Lighter until Sunday');redraw()},
  easeNo:()=>{save(s=>{s.waited.ease=mondayOf(today())});redraw()},
  gapBreak:()=>{const g=gapFor(S(),today());save(s=>{s.active.breaks.push({from:g.from,to:today()})});toast('Welcome back');redraw()},
  gapSkip:e=>{save(s=>{s.waited.gap=e.v});redraw()},
  startNow:()=>{save(s=>{s.active.start=mondayOf(today())});redraw()},
  move:e=>{const v=weekView(S(),today()),from=weekday(today()),free=v.days.map((d,i)=>[i,d]).filter(([i,d])=>i>=from&&!d.done&&d.main!==e.k);
    sheet(html`<div class="stack"><h2>Move session ${e.k}</h2><p class="mut">The rest of the week adjusts itself.</p><div class="gap2">${free.map(([i,d])=>html`<button class="btn wide" data-act="moveTo" data-k="${e.k}" data-v="${i}">${niceDate(d.date)}</button>`)}</div>${!free.length&&html`<p>No free day left this week.</p>`}<button class="btn wide plain" data-act="close">Cancel</button></div>`)},
  moveTo:e=>{const want=Number(e.v),mon=weekView(S(),today()).monday,had=S().moves[mon];
    save(s=>{s.moves[mon]={...(had||{}),[e.k]:want}});closeSheet();
    const v=weekView(S(),today()),d=v.days.findIndex(x=>x.main===e.k);
    toast(d===want?`Moved to ${dayName(v.days[d].date)}`:d<0?'It does not fit this week. The other sessions stay.':`Moved to ${dayName(v.days[d].date)}, to keep A and C apart and leave a rest day`);redraw()},
});

// Check-in before training
export function check(ref){
  const s=S(),t=today(),f=ui.check&&ui.check.ref===ref?ui.check:(ui.check={ref,mood:null,energy:null,soreness:0,pain:0,ill:false,version:30,hours:null,cycle:'',done:false});
  const b=build(ref);if(!b)return html`${top0()}`;
  const z=s.sleep[t];
  if(!f.done)return html`<div class="stack"><header class="top"><a class="icon" href="#/" aria-label="Back">${icon('back')}</a><h1>Quick check-in</h1></header>
   ${!z&&html`<fieldset><legend>Sleep last night</legend>${stepper('ckH',f.hours==null?'–':`${f.hours} h`,'Hours of sleep','sm')}</fieldset>`}
   ${choose('Energy','ck',[1,2,3,4,5].map(n=>[n,n]),f.energy,{k:'energy',scale:true,ends:['Empty','Full']})}
   ${choose('Mood','ck',[1,2,3,4,5].map(n=>[n,n]),f.mood,{k:'mood',scale:true,ends:['Low','Great']})}
   ${choose('Sore muscles','ck',[[0,'No'],[1,'A bit'],[2,'Very']],f.soreness,{k:'soreness'})}
   ${choose('Pain in a joint','ck',[[0,'No'],[1,'Mild'],[2,'Strong']],f.pain,{k:'pain'})}
   <label class="check"><input type="checkbox" data-in="ckIll" ${f.ill?html`checked`:''}>I feel ill</label>
   ${s.settings.cycle&&html`<label class="field">Cycle note (private, optional)<input data-in="ckCycle" maxlength="120" value="${f.cycle}"><small>Never changes your training.</small></label>`}
   <button class="btn main big" data-act="ckDone">See my session</button><button class="btn plain" data-act="ckSkip">Skip the check-in</button></div>`;
  const r=f.result,vb=n=>minutesOf(build(ref,{version:n,light:r.light}));
  const red=r.light==='red';
  return html`<div class="stack"><header class="top"><button class="icon" data-act="ckAgain" aria-label="Back">${icon('back')}</button><h1>${red?'Go gently today':r.light==='orange'?'A lighter session':'Good to go'}</h1></header>
  <section class="card gap2 ${red?'bad':r.light==='orange'?'warn':'soft'}">${light(r.light)}<p>${r.reasons.length?`Because of: ${r.reasons.join(', ')}. `:''}${red?(f.pain>=2?'Do not train through strong pain. If it lasts or worries you, see a doctor or physiotherapist.':f.ill?'Rest until you feel better.':'Training hard would cost more than it gives today.'):r.light==='orange'?(b.test?'Results on a tired day read low. You can still test, or move it.':'One set less and a bit more in reserve. It will not count against you.'):'Your planned session, as it is.'}</p></section>
  ${r.choice&&!red&&html`<section class="card gap2"><h2>Low mood today?</h2><p>Your call: the full session, something short, or something gentle. All three count.</p></section>`}
  ${red?html`${f.pain<2&&!f.ill&&html`<button class="btn main big" data-act="begin" data-k="gentle">Gentle 15 minutes</button>`}<button class="btn big" data-act="restToday" data-k="${ref}">Rest and move the session</button>`
  :html`${!b.test&&choose('How long?','ckV',[30,20,10].map(n=>[n,`${n} min`]),f.version)}<p class="mut">${b.test?'About 30 minutes. Rest as long as you like between tests.':`About ${vb(f.version)} minutes. ${{30:'Everything planned.',20:'Skill work, the main pair and the finisher.',10:'A short warm-up, some skill work and one pair.'}[f.version]}`}</p>
   <button class="btn main big" data-act="begin" data-k="${ref}">${icon('play')}Start</button><button class="btn" data-act="begin" data-k="gentle">Gentle 15 minutes instead</button>`}</div>`;
}
const top0=()=>html`<header class="top"><a class="icon" href="#/" aria-label="Back">${icon('back')}</a><h1>Not found</h1></header>`;
const conclude=()=>{const f=ui.check,z=S().sleep[today()],hours=z?z.hours:f.skipped?null:f.hours;
  f.result=f.skipped?{light:'green',reasons:[],choice:false}:assess({sleep:hours,quality:z?.quality??null,mood:f.mood,energy:f.energy,soreness:f.soreness,pain:f.pain,ill:f.ill});
  if(f.result.choice&&f.mood<=2&&f.version===30&&late())f.version=20;f.done=true;
  if(!f.skipped)save(s=>{if(!z&&hours!=null)s.sleep[today()]={hours,quality:null};s.checks[today()]={mood:f.mood,energy:f.energy,soreness:f.soreness,pain:f.pain,ill:f.ill,light:f.result.light,...(f.cycle?{cycle:f.cycle}:{})}});
  redraw()};
onInput({ckIll:e=>{ui.check.ill=e.checked},ckCycle:e=>{ui.check.cycle=e.value}});
export function begin(session,meta){
  const go2=()=>{save(s=>{s.draft=startDraft(session,{date:today(),title:session.name,light:'green',...meta},Date.now())});ui.play={};go('#/play')};
  if(S().draft){ui.pending=go2;sheet(html`<div class="stack"><h2>Replace the unfinished session?</h2><p>“${S().draft.title}” is not finished. Starting a new one discards it.</p><button class="btn main wide" data-act="replaceDraft">Start the new one</button><button class="btn wide" data-act="close">Cancel</button></div>`)}else go2();
}
on({
  ck:e=>{ui.check[e.k]=Number(e.v);redraw()},ckH:e=>{const f=ui.check;f.hours=f.hours==null?7:Math.max(0,Math.min(14,f.hours+Number(e.v)*.5));redraw()},
  ckV:e=>{ui.check.version=Number(e.v);redraw()},ckDone:conclude,ckSkip:()=>{ui.check.skipped=true;conclude()},ckAgain:()=>{ui.check.done=false;ui.check.skipped=false;redraw()},
  begin:e=>{const f=ui.check,s=S(),b=build(e.k,{version:f.version,light:f.result.light}),p=programOf(s);
    begin(b,{kind:e.k==='gentle'?'gentle':'program',ref:e.k,program:p.id,test:b.test,light:f.result.light,reentry:easeNow(s,today()),wrists:['A','C'].includes(e.k)});ui.check=null},
  replaceDraft:()=>{closeSheet();const f=ui.pending;ui.pending=null;if(f)f()},
  restToday:e=>{const v=weekView(S(),today()),i=weekday(today());ui.check=null;
    if(i<6)save(s=>{s.moves[v.monday]={...(s.moves[v.monday]||{}),[e.k]:i+1}});
    const d=i<6&&weekView(S(),today()).days.find(x=>x.main===e.k);toast(d&&d.date>today()?`Rest well. Session ${e.k} is now on ${dayName(d.date)}`:'Rest well. The program carries on next week.');go('#/')},
  discardAsk:()=>sheet(html`<div class="stack"><h2>Discard this session?</h2><p>The sets you logged in it will be lost.</p><button class="btn danger wide" data-act="discard">Discard</button><button class="btn wide" data-act="close">Keep it</button></div>`),
  discard:()=>{save(s=>{s.draft=null});closeSheet();redraw()},
});

export function welcome(){
  const t=today(),mon=mondayOf(t),nxt=addDays(mon,7),f=ui.wel||(ui.wel={start:weekday(t)<=1?mon:nxt});
  return html`<div class="stack"><div style="max-width:220px;margin:0 auto">${fig('handstand')}</div><h1 class="center">Train steadily</h1><p>Your program, your mobility and everything else you do, in one place. The app adapts to how you feel and to what you log.</p>
  ${choose('When does week 1 start?','welS',[[mon,`This week (${niceDate(mon)})`],[nxt,`Next week (${niceDate(nxt)})`]],f.start)}
  <section class="card gap2"><h2>Good to know</h2><ul class="dots"><li>Week 1 starts with two short test days that set your steps.</li><li>Your log stays on this phone. Nothing is sent anywhere.</li><li>Resting is never counted against you.</li></ul></section>
  <section class="card warn gap2"><h2>Safety first</h2><p>${SAFETY}</p></section>
  <button class="btn main big" data-act="welGo">I understand, let’s start</button><button class="btn plain" data-act="welImport">I have a backup</button></div>`;
}
on({welS:e=>{ui.wel.start=e.v;redraw()},welGo:()=>{save(s=>{s.firstUse=today();s.active={programId:'calisthenics12',start:ui.wel.start,weeks:12,breaks:[]}});if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});go('#/')},welImport:()=>go('#/settings')});
