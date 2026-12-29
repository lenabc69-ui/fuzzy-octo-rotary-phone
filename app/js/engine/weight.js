// The weight in the hand, in kg: a suggestion for each movement and level, and your own choice on top of it.
import {MOVES} from '../content/moves.js';
export const KG=[2,18];
// Careful starting points for someone new to weights (easy, medium, hard). Per hand when there are two.
const TABLE=[
  [[8,12,16],'dead sumo rdl suitdead swing wbridge carry'],
  [[6,10,14],'goblet gobhold glunge wlunge wsplit stepw rdl1 bridgew1 wcalf suitcase'],
  [[6,8,12],'row1 rowboth swing1 highpull clean floorpress'],
  [[4,8,12],'bulgw'],
  [[4,6,8],'press press1 kneepress cleanpress thruster sqpress snatch renegade marchw pullover halo weightturn windmill getuphalf getup'],
  [[3,5,7],'curl'],[[2,3,5],'latraise triext revfly']];
const OF=Object.fromEntries(TABLE.flatMap(([l,k])=>k.split(' ').map(x=>[x,l])));
const BY_TITLE=Object.fromEntries(Object.values(MOVES).map(m=>[m.title,m.key]));
// Seconds one repetition takes; inside a running minute, three unless the workout says so.
export const perRep=i=>i.work?i.work/i.reps:i.clock?3:i.sec/i.reps;
// "Squats, left" and "Squats, right" are one movement.
export const base=t=>String(t||'').replace(/, (left|right)$/,'');
export const keyOf=title=>BY_TITLE[base(title)]||null;
export const heavy=title=>MOVES[keyOf(title)]?.need==='weight';
// A plan of your own can hold more than 18 kg: top is what it has now.
export const clampKg=(n,top=0)=>Math.max(KG[0],Math.min(Math.max(KG[1],top),Math.round(n)));
export const suggestedKg=(k,level)=>(OF[k]||OF.press)[level-1];
// What you lift at an easier level is never less at a harder one.
export function kgFor(own,k,level){
  const mine=own?.[k]||{};if(mine[level])return clampKg(mine[level]);
  return clampKg(Math.max(suggestedKg(k,level),...[1,2,3].filter(l=>l<level&&mine[l]).map(l=>mine[l])));
}
// Tabata leaves no time to recover, so it starts one level lighter.
export const kgLevel=(level,format)=>format==='tabata'?Math.max(1,level-1):level;
