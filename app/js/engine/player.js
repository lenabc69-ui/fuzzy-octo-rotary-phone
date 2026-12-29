// The live workout, as plain data. Times are clock times in milliseconds, so a sleeping phone cannot distort them.
// Phases: count (a step with reps: as long as you need; with `clock`, reps inside a minute that runs on), ready, prep (get ready for a hold), set (get into position), run, confirm, rest, end.
import {nextTarget} from './levels.js';
import {base,perRep} from './weight.js';
const IDLE=180000;
// Seconds to get ready before a hold: never less than five.
export const prepOf=d=>Math.max(5,d.wait||0);
export const current=d=>d.items[d.i];

// Reading the summary is not training, so the clock stands still there. A running step counts for all of its time,
// anything without a running clock for three minutes at most.
function touch(d,now){if(d.phase==='end')return;d.active+=Math.max(0,Math.min(d.endAt?Math.max(IDLE,d.endAt-d.seen):IDLE,now-d.seen));d.seen=now}
function enter(d,now,ready){
  Object.assign(d,{side:1,first:null,value:null,left:null,endAt:null});delete d.hit;
  const it=current(d);
  if(!it){d.phase='end';return}
  if(it.t==='timed'&&it.reps&&!it.clock)d.phase='count';
  else if(it.t==='timed'){const w=!ready&&!it.clock&&it.title!=='Rest'&&d.wait||0;d.phase=w?'set':'run';d.endAt=now+(w||it.sec)*1000}else d.phase='ready';
}
export function startDraft(session,meta,now){
  const d={...meta,title:session.name,version:session.version,items:session.items,i:0,res:{},tests:{},active:0,seen:now,startedAt:now};
  enter(d,now);return d;
}
// ready: there was a rest just before, long enough to get into position.
function next(d,now,ready){d.i++;enter(d,now,ready)}
// What was really done, movement by movement, next to the plan. Rests, warm-up and cool-down are left out.
function note(d,it,n){
  if(!it?.main||it.title==='Rest'||n==null)return;const title=base(it.title),unit=it.reps?'reps':'s',l=d.did||=[];
  const plan=it.reps||it.sec;let x=l.find(o=>o.title===title&&o.unit===unit&&o.plan===plan);
  if(!x)l.push(x={title,unit,plan,n:[],...(it.fixed?{fixed:true}:{}),...(it.reps?{cap:Math.floor((it.clock?45:60)/perRep(it))}:{})});
  x.n.push(Math.round(n));if(it.kg)x.kg=it.kg;mark(d,{did:[title,unit,plan]});
}
// What a step added, so that going back can take it out again.
function mark(d,o){(d.undo||={})[d.i]={...d.undo[d.i],...o}}
const add=(d,n)=>{d.counted=(d.counted||0)+n;mark(d,{reps:n})};
function undo(d){
  const u=d.undo?.[d.i];if(!u)return;delete d.undo[d.i];
  if(u.reps)d.counted-=u.reps;if(u.moved)d.moved=d.moved.filter(t=>t!==u.moved);
  if(u.did){const x=d.did.find(o=>o.title===u.did[0]&&o.unit===u.did[1]&&o.plan===u.did[2]);if(x){x.n.pop();if(!x.n.length)d.did=d.did.filter(o=>o!==x)}}
}
// Another weight, from here to the end of the session.
export function setKg(d,title,kg){const t=base(title);d.items=d.items.map((x,k)=>k>=d.i&&x.kg&&base(x.title)===t?{...x,kg}:x)}
// The reps of a step are done.
export function counted(d,now,n){touch(d,now);const it=current(d);if(d.phase!=='count')return;if(n!==0){moved(d,it.title);note(d,it,n??it.reps)}add(d,n??it.reps);next(d,now)}
// Reps inside a running minute: note them, the minute goes on as rest.
export function hit(d,n){const it=current(d);if(it?.clock&&d.phase==='run')d.hit=n??it.reps}
export function start(d,now){touch(d,now);d.phase='prep';d.endAt=now+prepOf(d)*1000;d.left=null}

function heldFor(d,sec,now){
  const it=current(d);
  if(it.side&&d.side===1){d.first=sec;d.side=2;d.phase='prep';d.endAt=now+prepOf(d)*1000;return 'side'}
  d.value=it.side?Math.min(d.first,sec):sec;d.phase='confirm';d.endAt=null;return 'held';
}
// Stop a hold early.
export function record(d,now){
  touch(d,now);if(d.phase!=='run'||current(d).t!=='set')return;
  const left=d.endAt?d.endAt-now:d.left;d.left=null;
  heldFor(d,Math.max(0,Math.round(current(d).target-left/1000)),now);
}
// After a change of version, sets already done stay logged at the step they were done at.
const earlierSets=(d,ex)=>Object.values(d.res).filter(r=>r.earlier&&r.ex===ex).reduce((a,r)=>a+r.sets.length,0);
function keepEarlier(d,it){
  const r=d.res[it.ex];if(!r||r.step===it.step)return;
  const sets=r.sets.slice(0,it.set-1).filter(n=>n!=null),k=`${it.ex}@${r.step}`,o=d.res[k];
  if(sets.length||r.pain){const all=[...(o?o.sets:[]),...sets];d.res[k]={...r,sets:all,planned:all.length,earlier:true}}
  delete d.res[it.ex];
}
export function done(d,value,now){
  touch(d,now);const it=current(d);
  keepEarlier(d,it);
  const r=d.res[it.ex]||(d.res[it.ex]={ex:it.ex,step:it.step,planned:it.of,sets:[],rir:null,pain:0});
  r.sets[it.set-1]=value;r.step=it.step;r.planned=it.of-earlierSets(d,it.ex);d.value=value;d.phase='rest';d.left=null;d.endAt=now+(it.rest||0)*1000;
}
export const correct=(d,value)=>{d.res[current(d).ex].sets[current(d).set-1]=value};
export const answer=(d,ex,o)=>Object.assign(d.res[ex],o);
export const addRest=(d,sec)=>{if(d.endAt)d.endAt+=sec*1000;else d.left=(d.left||0)+sec*1000};
const asks=d=>{const it=current(d);return it.last&&d.res[it.ex]&&d.res[it.ex].rir==null};
export const unanswered=d=>Object.values(d.res).filter(r=>r.rir==null&&!r.earlier&&r.sets.some(n=>n!=null)).map(r=>r.ex);

// Timed moves done to the end, each named once: left and right are one move.
function moved(d,title){const n=String(title||'').replace(/, (left|right)$/,'');if(n&&n!=='Rest'&&!(d.moved||=[]).includes(n)){d.moved.push(n);mark(d,{moved:n})}}

export function tick(d,now){
  if(!d.endAt||now<d.endAt)return [];
  const it=current(d);
  if(d.phase==='set'){touch(d,now);d.phase='run';d.endAt=now+it.sec*1000;return ['go']}
  if(d.phase==='prep'){touch(d,now);d.phase='run';d.endAt=now+it.target*1000;return ['go']}
  if(d.phase==='run'&&it.t==='set'){touch(d,now);return [heldFor(d,it.target,now)]}
  if(d.phase==='rest'&&asks(d))return [];
  const from=d.phase;touch(d,now);if(it.t==='timed'){const n=it.clock?d.hit??it.reps:1;if(n){moved(d,it.title);note(d,it,it.clock?n:it.sec)}if(it.clock)add(d,n)}next(d,now,from==='rest'||it.title==='Rest');
  return [d.phase==='end'?'end':d.phase==='set'?'set':from==='rest'?'restOver':'next'];
}
export function pause(d,now){if(!d.endAt)return;touch(d,now);d.left=Math.max(0,d.endAt-now);d.endAt=null}
export function resume(d,now){if(d.left==null)return;d.seen=now;d.endAt=now+d.left;d.left=null}
export function skip(d,now){
  touch(d,now);const it=current(d);
  // Leaving a timed step early still counts for the seconds it lasted.
  if(it?.t==='timed'&&d.phase==='run'){if(it.clock){if(d.hit){moved(d,it.title);note(d,it,d.hit);add(d,d.hit)}}else{const n=it.sec-(d.endAt?d.endAt-now:d.left||0)/1000;if(n>=5)note(d,it,n)}}
  next(d,now)}
export function back(d,now){touch(d,now);d.i=Math.max(0,d.phase==='rest'?d.i:d.i-1);undo(d);enter(d,now)}
// Reopening the app: never run on through steps nobody saw.
export function wake(d,now){
  if(!d.endAt)return;
  d.active+=Math.max(0,Math.min(now,d.endAt)-d.seen);d.seen=now;
  if(d.phase==='rest'){if(now>=d.endAt&&!asks(d)){next(d,now);if(d.phase==='run'||d.phase==='set')pause(d,now)}}
  else{d.left=Math.max(0,d.endAt-now);d.endAt=null}
}
export function swapTo(d,from,to,map,levels,history){
  const ex=map[to];if(!ex)return;
  const start=d.phase==='rest'?d.i+1:d.i,left=d.items.filter((x,k)=>k>=start&&x.ex===from).length;let n=0;
  const step=Math.max(0,Math.min(ex.steps.length-1,levels[to]??ex.start??0)),s=ex.steps[step];
  d.items=d.items.map((x,k)=>k<start||x.ex!==from?x:{...x,ex:to,step,set:++n,of:left,last:n===left,lo:s.lo,hi:s.hi,unit:s.unit,side:s.side??!!ex.side,target:nextTarget(ex,step,history(to)),tempo:ex.tempo,setup:ex.setup});
  if(d.phase!=='rest')enter(d,d.seen);
}
export function finish(d,now){
  touch(d,now);
  const items=Object.values(d.res).map(({earlier,...r})=>({...r,sets:r.sets.filter(n=>n!=null)})).filter(r=>r.sets.length||r.pain);
  return {id:`${d.date}-${d.startedAt}`,date:d.date,kind:d.kind,ref:d.ref,program:d.program,test:d.test,title:d.title,version:d.version,light:d.light||'green',reentry:!!d.reentry,wrists:d.wrists,sport:d.sport,...(d.flow||d.own?{from:d.flow||d.own}:{}),...(d.own?{own:d.own}:{}),minutes:Math.max(1,Math.round(d.active/60000)),moves:(d.moved||[]).length,...(d.counted?{reps:d.counted}:{}),...(d.did?.length?{did:d.did}:{}),...(d.level?{level:d.level}:{}),items};
}
const from=d=>d.phase==='rest'?d.i+1:d.i;
export function hurt(d,ex,pain){
  const it=d.items.find(x=>x.ex===ex);
  const r=d.res[ex]||(d.res[ex]={ex,step:it.step,planned:it.of,sets:[],rir:null,pain:0});r.pain=pain;
}
export function dropEx(d,ex,now){
  touch(d,now);const s=from(d);
  d.items=d.items.filter((x,k)=>k<s||x.ex!==ex);
  if(d.phase!=='rest')enter(d,now);
}
export function changeStep(d,ex,step,map){
  const s=map[ex].steps[step],b=from(d);
  d.items=d.items.map((x,k)=>k<b||x.ex!==ex?x:{...x,step,lo:s.lo,hi:s.hi,unit:s.unit,side:s.side??!!map[ex].side,target:s.lo});
}
export function addSet(d,ex){
  let k=d.items.length-1;while(k>=0&&d.items[k].ex!==ex)k--;if(k<0)return;
  const n=d.items[k].of+1;
  d.items.splice(k+1,0,{...d.items[k],set:n});
  d.items=d.items.map(x=>x.ex===ex?{...x,of:n,last:x.set===n}:x);
}
export function stop(d,now){touch(d,now);d.i=d.items.length;enter(d,now)}
export function saveTest(d,value,now){d.tests[current(d).id]=value;skip(d,now)}
