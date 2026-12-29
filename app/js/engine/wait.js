// The time to get into position before a timed exercise: one setting for all, and one of its own for any discipline.
export const WAITS=[0,3,5,10];
export function waitFor(settings,disc){
  const w=settings&&settings.wait,ok=n=>WAITS.includes(n),own=w&&w.by&&disc&&w.by[disc];
  return ok(own)?own:w&&ok(w.all)?w.all:3;
}
// A rest already gives that time, so nothing is added after it. Steps with reps start when you start.
export const waits=(it,before)=>!!it&&it.t==='timed'&&!it.reps&&it.title!=='Rest'&&!(before&&(before.title==='Rest'||before.t==='set'));
export const waitTime=(items,wait)=>wait?wait*items.filter((it,k)=>waits(it,items[k-1])).length:0;
