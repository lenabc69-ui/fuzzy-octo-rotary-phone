// How the detailed programs are written. Each session changes with the week, the level (1 to 3) and what you have at home.
// One word is one movement: squat/tempo/pistolbox:r8/10/8 is the easy, medium and hard version with 8, 10 or 8 reps; :s30/40/50 is seconds.
// + is for medium and hard only, ++ for hard only. rest:s20 is a break.
import {TEMPO} from '../moves.js';
import {timed} from '../../engine/compose.js';
const pick=(l,level)=>l[Math.min(level,l.length)-1],r5=n=>Math.round(n/5)*5;
export const REST='Rest';
const rest=(sec,note='Shake it out.')=>({title:REST,sec,pose:'stand',note});
// The same work without jumping.
export const QUIET={jacks:'stepjack',hiknees:'march',skater:'sideshuffle',sqjump:'tempo',burpee:'stepback',heelkick:'sidestep',jog:'march',fastfeet:'kneedrive',skip:'calf',lungejump:'lungeknee'};
export function steps(text,level,{up=0,soft=false,hold=[30,40,50],quiet=false}={}){
  return text.trim().split(/\s+/).flatMap(word=>{
    const from=/^\+*/.exec(word)[0].length;if(level<=from)return [];
    const [moves,dose='']=word.slice(from).split(':'),k0=pick(moves.split('/'),level),k=quiet&&QUIET[k0]||k0,n=dose.slice(1)?pick(dose.slice(1).split('/').map(Number),level):pick(hold,level);
    if(k==='rest')return [rest(n)];
    if(dose[0]==='r')return timed(k,0,undefined,Math.min(Math.floor(60/(TEMPO[k]||3)),soft?Math.max(3,Math.round(n*.75)):n+up*(n>7?2:1)));
    return timed(k,soft?Math.max(15,r5(n*.75)):Math.min(60,n+up*5));
  });
}
const withGaps=(items,gap)=>gap?items.flatMap((x,i)=>i<items.length-1?[x,rest(gap)]:[x]):items;
// Four weeks make a phase: three that build, then a lighter one. A session gives its warm-up, one plan per phase, and its cool-down.
export const phaseAt=week=>Math.min(3,Math.ceil(week/4));
export function moving({warm,parts,cool,hold},soft=[4,8]){
  return (week,level,{quiet}={})=>{
    const ph=phaseAt(week),light=soft.includes(week),o={up:light?0:(week-1)%4,soft:light,hold,quiet},plan=parts[Math.min(ph,parts.length)-1];
    return [{kind:'warm',items:steps(warm,level,{quiet,hold:[35,35,35]})},
      ...plan.map(b=>typeof b==='string'?{kind:'flow',items:steps(b,level,o)}
        :{kind:'circuit',rounds:Math.max(1,pick(b.r,level)-(light?1:0)),rest:pick(b.rest||[45,30,30],level),items:withGaps(steps(b.t,level,o),b.gap&&pick(b.gap,level))}),
      {kind:'cool',items:steps(cool,level,{hold:[30,30,35]})}];
  };
}
export const x=(ex,sets,rest)=>({ex,sets,rest});
// A program of this kind: its usual week is written out too, for everything that only wants a look at it.
export function program({sessions,...p}){
  return {builtIn:true,levels:true,extras:[],rules:{maxRow:3},...p,sessions:sessions.map(({at,...s})=>({...s,at,blocks:at(Math.min(6,p.weeks),2,{})}))};
}
