import {html,fig,scene,hero,icon,chev,choose,light,on,onInput,sheet,closeSheet,toast,plural,stepper} from './dom.js';
import {waitOf,S,save,today,late,hour,map,ui,redraw,go,build,minutesOf,store,stepOf,addDays} from './ctx.js';
import {longDay,niceDate,dayName,mondayOf,diffDays,weekday} from '../engine/dates.js';
import {weekView,gapFor,sportWarning,mobilityDue,lighterHint,easeNow,programOf,weekMix} from '../engine/today.js';
import {suggestions,weekSummary} from '../engine/insight.js';
import {assess} from '../engine/readiness.js';
import {ADVICE,SAFETY} from '../content/advice.js';
import {startDraft} from '../engine/player.js';
import {easyById} from '../content/easy.js';
import {VERSION,NEWS} from '../version.js';
import {updateReady} from './update.js';
import {sumOf,kcalText,lasted} from './stats.js';
import {plannedToday} from './week.js';
import {checkRow} from './plans.js';
import {PROGRAMS,GOALS,GEAR,recommend,startingLevels,startOf} from '../content/programs.js';
import {DISCIPLINES,LEVELS} from '../content/workouts.js';

export function weekStrip(v,t){
  return html`<div class="week" role="list">${v.days.map(d=>{const k=d.main||d.extra,dn=d.main?d.done:d.extraDone;
    const extra=(d.planned||[]).length,what=!k?extra?'':'rest':d.main?`session ${k}${dn?', done':''}`:`${d.easy?'easy session':'stretching'} ${k}${dn?', done':d.easy?'':', optional'}`;
    return html`<div role="listitem" class="${d.date===t?'now':''}" aria-label="${niceDate(d.date)}: ${[what,...(d.planned||[]).map(p=>p.title+(p.done?', done':', planned by you'))].filter(Boolean).join('; ')}"><span aria-hidden="true">${dayName(d.date)}</span><b aria-hidden="true" class="${!k?extra?d.planned.every(p=>p.done)?'done':'':'none':dn?'done':d.main||d.easy?'':'ex'} ${k&&extra?'plus':''}">${k||(extra?'+':'·')}</b></div>`})}</div>`;
}
export function suggestionCard(g,m){
  const x=m[g.ex],st=stepOf(x),to=g.move==='up'?st+1:st-1;
  const head={up:'Ready for more',down:'A step back could help',stop:'Give this one a break'}[g.move];
  return html`<section class="card gap3 ${g.move==='stop'?'bad':''}"><div class="row"><div class="grow gap2"><span class="eyebrow">${head}</span><h2>${x.name}</h2></div>${fig(x.pose,'thumb')}</div><p>${g.reason}</p>${g.move!=='stop'&&html`<p><b>${x.steps[st].n}</b> → <b>${x.steps[to].n}</b></p>`}${g.move==='up'&&x.steps[st].gate&&html`<p class="mut">Check first: ${x.steps[st].gate}</p>`}<div class="row"><button class="btn main grow" data-act="accept" data-k="${g.ex}" data-v="${g.move}">${{up:'Move up',down:'Step back',stop:'Leave it out'}[g.move]}</button><button class="btn" data-act="wait" data-k="${g.ex}" data-v="${g.last}">Not yet</button></div></section>`;
}
const QUALITY=['','very badly','badly','okay','well','very well'];
const sleepSheet=()=>{const f=ui.sleep;sheet(html`<div class="stack"><h2>How did you sleep?</h2>${stepper('sleepH',`${f.hours} h`,'Hours of sleep','sm')}${choose('Quality','sleepQ',[1,2,3,4,5].map(n=>[n,n]),f.quality,{scale:true,ends:['Very bad','Very good']})}<button class="btn main wide" data-act="sleepSave">Save</button><button class="btn wide plain" data-act="close">Cancel</button></div>`)};

// The largest panel: what matters today, in one glance.
function todayHero(v,t){
  const s=S();
  if(s.draft)return hero({eyebrow:'Unfinished',title:s.draft.title,sub:'Your sets are saved.',pose:(i=>i&&(i.pose||map()[i.ex]?.pose))(s.draft.items[s.draft.i])||'stand',foot:html`<a class="btn main" href="#/play">${icon('play')}Carry on</a><button class="btn" data-act="discardAsk">Discard</button>`});
  if(!v)return hero({eyebrow:'Today',title:'What do you feel like?',sub:'No program is running.',pose:'stand',foot:html`<a class="btn main" href="#/workouts">Find a workout</a><a class="btn" href="#/programs">Programs</a>`});
  const c=v.clock,d=v.days.find(x=>x.date===t),p=v.program;
  if(c.status==='before')return hero({eyebrow:`Starts ${niceDate(s.active.start)}`,title:p.name,sub:p.testWeeks?'Week 1 opens with two short test days.':'Until then, move however you like.',pose:'walk',foot:html`<button class="btn main" data-act="startNow">Start this week</button>`});
  if(c.status==='paused')return hero({eyebrow:'Program paused',title:'Enjoy your break',sub:`Frozen at week ${c.week}. Nothing is missed.`,pose:'savasana',foot:html`<button class="btn main" data-act="backNow">I’m back</button><a class="btn" href="#/workouts">Move a little</a>`});
  if(c.status==='finished')return hero({eyebrow:`${plural(p.weeks,'week')} behind you`,title:'Program complete',sub:'See how far your steps have moved.',pose:'jack',foot:html`<a class="btn main" href="#/progress">See progress</a><a class="btn" href="#/programs">What’s next</a>`});
  if(d&&d.main&&d.done)return hero({eyebrow:'Done today',title:p.sessions.find(x=>x.id===d.main).name,sub:'Eat, rest, sleep. That is part of the work.',pose:'savasana'});
  if(d&&d.main){const b=build(d.main,{version:d.min||30});
    return hero({eyebrow:`Today, week ${c.week} of ${p.weeks}`,title:b.name,sub:`About ${minutesOf(b)} min${easeNow(s,t)?', lighter week':''}`,pose:b.items.find(i=>i.t!=='timed')?.pose||map()[b.items.find(i=>i.t==='set')?.ex]?.pose||b.items.find(i=>i.pose)?.pose,foot:html`<a class="btn main big" href="#/check/${d.main}">${icon('play')}Start</a><button class="icon solid" data-act="todayMore" data-k="${d.main}" aria-label="Look inside or move it">${icon('more')}</button>`})}
  const e=d&&d.extra&&easyById(d.extra),n=v.days.find(x=>x.date>t&&x.main);
  if(e&&d.easy)return d.extraDone?hero({eyebrow:'Done today',title:e.name,sub:'An easy day well spent.',pose:'savasana'}):hero({eyebrow:'Today, easy session',title:e.name,sub:'Under half an hour. Skip it if you want rest.',pose:e.pose,foot:html`<a class="btn main big" href="#/flow/${e.id}">Open</a>`});
  return hero({eyebrow:'Today',title:'Rest day',sub:n?`Next: session ${n.main}, ${niceDate(n.date)}.`:'Rest is when you get stronger.',pose:'child',foot:e&&!d.extraDone?html`<a class="btn main" href="#/flow/${e.id}">Stretch a little</a>`:html`<a class="btn main" href="#/workouts">Something light</a>`});
}
function todayNotes(v,t){
  const s=S(),d=v&&!s.draft&&v.clock.status!=='before'&&v.days.find(x=>x.date===t);if(!d||!d.main||d.done||!['running','reentry'].includes(v.clock.status))return '';
  const b=build(d.main),w=v.program.rules?.apart&&sportWarning(s.logs,t,d.main);
  return html`${w&&html`<section class="card warn gap2"><p>Your ${w.title.toLowerCase()} on ${niceDate(w.date)} was hard on wrists and shoulders, and so is this session.</p><button class="btn" data-act="move" data-k="${d.main}">Move it</button></section>`}${b.test&&s.settings.film?html`<p class="mut">Test day: put your phone where it can film you from the side.</p>`:late()&&!b.test?html`<p class="mut">Evening session: a shorter version leaves more time to wind down.</p>`:''}`;
}
export function home(){
  const s=S(),t=today(),m=map(),v=weekView(s,t),h=hour(),sum=weekSummary(s,mondayOf(t)),wk=sumOf(mondayOf(t),addDays(mondayOf(t),7)),gap=gapFor(s,t),sug=suggestions(s,m),z=s.sleep[t];
  const mob=s.logs.some(l=>l.date===t&&l.kind==='mobility'),tip=ADVICE[(diffDays('2026-01-01',t)%ADVICE.length+ADVICE.length)%ADVICE.length];
  const since=s.settings.lastBackup||s.firstUse,oldBackup=s.logs.length>=5&&since&&diffDays(since,t)>=30,many=store.profiles().length>1;
  return html`<div class="stack"><header class="top"><div class="grow"><small>${longDay(t)}${many?`, ${store.current().name}`:''}</small><h1>${h<5||h>=18?'Good evening':h<12?'Good morning':'Good afternoon'}</h1></div><a class="icon" href="#/settings" aria-label="Settings">${icon('gear')}</a></header>
  ${(store.saveFailed||store.blocked)&&html`<section class="card bad gap2"><h2>Your phone is not saving</h2><p>Storage is full or blocked. Save a backup, then free some space.</p><button class="btn" data-act="export">Save a backup</button></section>`}
  ${store.damaged&&html`<section class="card warn gap2"><h2>Saved data could not be read</h2><p>The app started fresh and kept the old data aside. If you have a backup, you can bring it back in Settings.</p></section>`}
  ${updateReady()&&!s.draft&&html`<section class="card soft row"><p class="grow"><b>A new version is ready.</b> Your data stays.</p><button class="btn main" data-act="updateNow">Update now</button></section>`}
  ${s.seen!==VERSION&&s.logs.length+Object.keys(s.levels).length>0&&html`<section class="card soft gap3"><h2>New in Steady ${VERSION}</h2><ul class="dots">${NEWS.slice(0,3).map(x=>html`<li>${x}</li>`)}</ul>${NEWS.length>3&&html`<details><summary>Everything new</summary><ul class="dots">${NEWS.slice(3).map(x=>html`<li>${x}</li>`)}</ul></details>`}<button class="btn" data-act="newsOk">Got it</button></section>`}
  ${gap&&!s.draft&&html`<section class="card gap3"><h2>It has been a while</h2><p>The last session was ${gap.days} days ago. Count that time as a break? The program picks up where you left it, with ${gap.days<=21?'one gentle week':'two gentle weeks'} first.</p><div class="row"><button class="btn main grow" data-act="gapBreak">Count as a break</button><button class="btn" data-act="gapSkip" data-v="${gap.last}">Carry on</button></div></section>`}
  <div class="gold"><div class="g1">${todayHero(v,t)}</div>
   <a class="tile g2" href="#/flow/morning"><h2>Mobility</h2><small>${mob?'Done today':'10 min'}</small>${scene('downdog')}</a>
   <a class="tile g4" href="#/log"><b>${icon('plus')}Log</b></a>
   <button class="tile g3" data-act="sleepEdit">${z?html`<small>Slept</small><span class="num">${z.hours} h</span><small>${z.quality?QUALITY[z.quality]:''}</small>`:html`${icon('moon')}<b>Sleep</b><small>Add it</small>`}</button></div>
  ${v&&html`<section class="gap2"><div class="row between"><h2>${v.clock.status==='before'?'First week':'This week'}</h2><span class="row">${['running','before','reentry'].includes(v.clock.status)&&html`<a class="link" href="#/week">Change</a>`}<a class="link" href="#/year">Year</a><a class="link" href="#/program">Plan</a></span></div>${weekStrip(v,t)}${(sum.main||sum.other)>0&&html`<p class="mut">${`${plural(sum.main,'session')}${sum.other?`, ${sum.other} other ${sum.other===1?'activity':'activities'}`:''}${kcalText(wk.kcal)?`, ${lasted(sum.minutes)}, ${kcalText(wk.kcal)}`:`, ${lasted(sum.minutes)}`} so far.`}</p>`}</section>`}
  ${plannedToday()}
  ${todayNotes(v,t)}
  ${sug.slice(0,2).map(g=>suggestionCard(g,m))}
  ${lighterHint(s,m,t)&&v&&v.clock.status==='running'&&html`<section class="card gap3"><h2>Take a lighter week?</h2><p>The last few days look tiring. One set less everywhere until Sunday usually fixes it.</p><div class="row"><button class="btn main grow" data-act="ease">Yes, lighter</button><button class="btn" data-act="easeNo">Keep going</button></div></section>`}
  ${mobilityDue(s,t)&&v&&v.program.testWeeks&&v.clock.status==='running'&&v.clock.week>1&&html`<section class="card"><a class="item" href="#/mobcheck"><span class="grow"><b>Mobility check</b><small>${s.mobility.checks.length?'Four weeks since the last one':'Sets your starting point'}, 5 min</small></span>${chev}</a></section>`}
  ${!s.draft&&checkRow()}
  ${oldBackup&&html`<section class="card gap3"><h2>Time for a backup</h2><p>Your log lives only on this phone. Save a copy somewhere safe.</p><button class="btn" data-act="export">Save a backup</button></section>`}
  <section class="card soft gap2"><span class="eyebrow">${tip.tag}</span><p>${tip.tip}</p><a class="link" href="#/advice">Why, and more advice</a></section></div>`;
}
on({
  sleepH:e=>{const f=ui.sleep;f.hours=Math.max(0,Math.min(14,f.hours+Number(e.v)*.5));sleepSheet()},
  sleepQ:e=>{ui.sleep.quality=Number(e.v);sleepSheet()},
  sleepSave:()=>{save(s=>{s.sleep[today()]={hours:ui.sleep.hours,quality:ui.sleep.quality}});closeSheet();toast('Sleep saved');redraw()},
  newsOk:()=>{save(s=>{s.seen=VERSION});redraw()},
  todayMore:e=>sheet(html`<div class="stack"><h2>${build(e.k).name}</h2><a class="btn wide" href="#/session/${e.k}">Look inside</a><button class="btn wide" data-act="move" data-k="${e.k}">Move it to another day</button><a class="btn wide" href="#/week">Change my whole week</a><button class="btn wide plain" data-act="close">Close</button></div>`),
  sleepEdit:()=>{ui.sleep={hours:7,quality:null,...S().sleep[today()]};sleepSheet()},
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
    toast(d===want?`Moved to ${dayName(v.days[d].date)}`:d<0?'It does not fit this week. The other sessions stay.':`Moved to ${dayName(v.days[d].date)}, to leave enough rest`);redraw()},
});

// Check-in before training
export function check(ref){
  const s=S(),t=today(),f=ui.check&&ui.check.ref===ref?ui.check:(ui.check={ref,mood:null,energy:null,soreness:0,pain:0,ill:false,version:weekView(s,t)?.days.find(d=>d.date===t&&d.main===ref)?.min||30,hours:null,cycle:'',done:false});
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
  const r=f.result,vb=n=>minutesOf(build(ref,{version:n,light:r.light}),b.disc);
  const red=r.light==='red';
  return html`<div class="stack"><header class="top"><button class="icon" data-act="ckAgain" aria-label="Back">${icon('back')}</button><h1>${red?'Go gently today':r.light==='orange'?'A lighter session':'Good to go'}</h1></header>
  <section class="card gap2 ${red?'bad':r.light==='orange'?'warn':'soft'}">${light(r.light)}<p>${r.reasons.length?`Because of: ${r.reasons.join(', ')}. `:''}${red?(f.pain>=2?'Do not train through strong pain. If it lasts or worries you, see a doctor or physiotherapist.':f.ill?'Rest until you feel better.':'Training hard would cost more than it gives today.'):r.light==='orange'?(b.test?'Results on a tired day read low. You can still test, or move it.':`${b.disc&&b.disc!=='strength'?'About a quarter shorter':'One set less'} and a bit more in reserve. It will not count against you.`):'Your planned session, as it is.'}</p></section>
  ${r.choice&&!red&&html`<section class="card gap2"><h2>Low mood today?</h2><p>Your call: the full session, something short, or something gentle. All three count.</p></section>`}
  ${red?html`${f.pain<2&&!f.ill&&html`<button class="btn main big" data-act="begin" data-k="gentle">Gentle 15 minutes</button>`}<button class="btn big" data-act="restToday" data-k="${ref}">Rest and move the session</button>`
  :html`${!b.test&&choose('How long?','ckV',[[30,'All of it'],[20,'Shorter'],[10,'Short']].map(([n,l])=>[n,`${l}, ${vb(n)} min`]).filter(([n],i,a)=>n!==20||vb(20)<vb(30)),f.version)}<p class="mut">${b.test?'About 30 minutes. Rest as long as you like between tests.':{30:'Everything planned.',20:b.disc&&b.disc!=='strength'?'The same session with a shorter main part.':'The main work and the finisher.',10:'A short warm-up and the most useful part.'}[f.version]}</p>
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
  const go2=()=>{save(s=>{s.draft=startDraft(session,{date:today(),title:session.name,light:'green',wait:waitOf(meta.disc||meta.sport),...meta},Date.now())});ui.play={};go('#/play')};
  if(S().draft){ui.pending=go2;sheet(html`<div class="stack"><h2>Replace the unfinished session?</h2><p>“${S().draft.title}” is not finished. Starting a new one discards it.</p><button class="btn main wide" data-act="replaceDraft">Start the new one</button><button class="btn wide" data-act="close">Cancel</button></div>`)}else go2();
}
on({
  ck:e=>{ui.check[e.k]=Number(e.v);redraw()},ckH:e=>{const f=ui.check;f.hours=f.hours==null?7:Math.max(0,Math.min(14,f.hours+Number(e.v)*.5));redraw()},
  ckV:e=>{ui.check.version=Number(e.v);redraw()},ckDone:conclude,ckSkip:()=>{ui.check.skipped=true;conclude()},ckAgain:()=>{ui.check.done=false;ui.check.skipped=false;redraw()},
  begin:e=>{const f=ui.check,s=S(),b=build(e.k,{version:f.version,light:f.result.light}),p=programOf(s);
    begin(b,{kind:e.k==='gentle'?'gentle':'program',ref:e.k,program:p.id,test:b.test,light:f.result.light,...(b.disc?{disc:b.disc,sport:b.disc,level:b.level}:{}),reentry:easeNow(s,today()),wrists:!!p.rules?.apart&&['A','C'].includes(e.k)});ui.check=null},
  replaceDraft:()=>{closeSheet();const f=ui.pending;ui.pending=null;if(f)f()},
  restToday:e=>{const v=weekView(S(),today()),i=weekday(today());ui.check=null;
    if(i<6)save(s=>{s.moves[v.monday]={...(s.moves[v.monday]||{}),[e.k]:i+1}});
    const d=i<6&&weekView(S(),today()).days.find(x=>x.main===e.k);toast(d&&d.date>today()?`Rest well. Session ${e.k} is now on ${dayName(d.date)}`:'Rest well. The program carries on next week.');go('#/')},
  discardAsk:()=>sheet(html`<div class="stack"><h2>Discard this session?</h2><p>The sets you logged in it will be lost.</p><button class="btn danger wide" data-act="discard">Discard</button><button class="btn wide" data-act="close">Keep it</button></div>`),
  discard:()=>{save(s=>{s.draft=null});closeSheet();redraw()},
});

// First start: safety, a few questions, one suggestion. Everything can be skipped.
export function welcome(){
  const f=ui.wel||(ui.wel={page:0,goal:'start',level:1,days:3,eq:[],likes:[]}),t=today(),mon=mondayOf(t),nxt=addDays(mon,7),many=store.profiles().length>1;
  if(f.page===0)return html`<div class="stack">${hero({eyebrow:many?`Hello ${store.current().name}`:'Steady',title:'Train steadily',sub:'Your program, your mobility and everything else you do, in one calm place.',pose:'handstand',tag:'h1',cls:'tall'})}
   <section class="card gap2"><h2>Good to know</h2><ul class="dots"><li>Your log stays on this phone. Nothing is sent anywhere.</li><li>The app suggests, you decide.</li><li>Resting is never counted against you.</li></ul></section>
   <section class="card warn gap2"><h2>Safety first</h2><p>${SAFETY}</p></section>
   <button class="btn main big" data-act="welP" data-v="1">I understand, let’s start</button><button class="btn plain" data-act="welImport">I have a backup</button>${many&&html`<button class="btn plain" data-act="pfOpen">Change profile</button>`}</div>`;
  if(f.page===1)return html`<div class="stack"><header class="top"><button class="icon" data-act="welP" data-v="0" aria-label="Back">${icon('back')}</button><h1>A few questions</h1><button class="btn plain" data-act="welSkip">Skip</button></header>
   ${choose('What would you like most?','wel',Object.entries(GOALS),f.goal,{k:'goal'})}
   ${choose('How does exercise feel right now?','wel',[[1,'New or rusty'],[2,'Fairly regular'],[3,'Strong and used to it']],f.level,{k:'level'})}
   ${choose('How many days a week?','wel',[2,3,4,5,6,7].map(n=>[n,n]),f.days,{k:'days',seg:true})}
   ${many2('What do you have at home?','eq',Object.entries(GEAR),f.eq,'Nothing is fine too.')}
   ${many2('What do you enjoy?','likes',DISCIPLINES.map(d=>[d.id,d.name]),f.likes,'Workouts open on the first one you pick.')}
   <button class="btn main big" data-act="welP" data-v="2">See my suggestion</button></div>`;
  const r=recommend(f),p=PROGRAMS.find(x=>x.id===(f.pick||r.id)),per=f.days;f.start=f.start||(weekday(t)<=1?mon:nxt);
  return html`<div class="stack"><header class="top"><button class="icon" data-act="welP" data-v="1" aria-label="Back">${icon('back')}</button><h1>${f.pick&&f.pick!==r.id?'Your choice':'My suggestion'}</h1></header>
   ${hero({eyebrow:`${plural(p.weeks,'week')}, ${per} a week`,title:p.name,pose:poseOf(p)})}<p>${p.about}</p>${p.levels&&html`<p>${`Level: ${LEVELS[f.level].toLowerCase()}. You can change it any time.`}</p>`}${weekMix(p,per)&&html`<p>${weekMix(p,per)}</p>`}${p.id===r.id&&html`<p class="mut">${r.why}</p>`}
   ${choose('When does week 1 start?','welS',[[mon,`This week (${niceDate(mon)})`],[nxt,`Next week (${niceDate(nxt)})`]],f.start)}
   <button class="btn main big" data-act="welGo" data-k="${p.id}">Start this program</button>
   ${choose('Or another one','welPick',PROGRAMS.map(q=>[q.id,q.name]),p.id)}
   <button class="btn" data-act="welSkip">No program, just workouts</button></div>`;
}
const many2=(q,k,opts,have,hint)=>html`<fieldset><legend>${q}</legend><div class="chips">${opts.map(([v,l])=>html`<button type="button" class="chip" data-act="welMany" data-k="${k}" data-v="${v}" aria-pressed="${have.includes(v)?'true':'false'}">${l}</button>`)}</div><small>${hint}</small></fieldset>`;
export const poseOf=p=>p.pose||{calisthenics12:'handstand',gentle8:'squat',strength12:'goblet',supple6:'halfsplit'}[p.id]||'stand';
function settle(){
  const f=ui.wel;save(s=>{s.firstUse=today();s.seen=VERSION;if(f.page>0){s.about={goal:f.goal,level:f.level,days:f.days,eq:f.eq,likes:f.likes};s.finder={min:20,level:f.level,disc:f.likes[0]||'all',kit:'any'}}});
  if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
}
on({welS:e=>{ui.wel.start=e.v;redraw()},welP:e=>{ui.wel.page=Number(e.v);redraw();scrollTo(0,0)},wel:e=>{const f=ui.wel;f[e.k]=e.k==='goal'?e.v:Number(e.v);f.pick=null;redraw()},welPick:e=>{ui.wel.pick=e.v;redraw()},
  welMany:e=>{const l=ui.wel[e.k],i=l.indexOf(e.v);if(i<0)l.push(e.v);else l.splice(i,1);redraw()},
  welSkip:()=>{settle();ui.wel=null;go('#/workouts')},
  welGo:e=>{const f=ui.wel,p=PROGRAMS.find(x=>x.id===e.k);settle();save(s=>{const o={level:f.level,bare:!f.eq.includes('weights')};Object.assign(s.levels,startingLevels(p,f.level,map(),s.levels,o));s.active=startOf(p,f.start,{...o,perWeek:f.days})});ui.wel=null;go('#/')},
  welImport:()=>go('#/settings')});
