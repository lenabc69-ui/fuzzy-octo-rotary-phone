// What a session amounts to: time, sets, reps, seconds held, and an estimate of the calories.
// Calories = METs x body weight in kg x hours. It is an estimate, never a goal.
import {MET,NAMED} from '../content/energy.js';
import {plain} from '../content/names.js';
// The energy value of an activity somebody typed: the sport if it is a known one, a general value if not.
export const metNamed=name=>{const t=plain(name);return NAMED.find(x=>x.re.test(t))?.met||null};
import {addDays,diffDays,mondayOf} from './dates.js';
export const DEFAULT_KG=70;
export const kgOf=set=>{const k=set?.kg;return Number.isFinite(k)&&k>=30&&k<=250?k:DEFAULT_KG};

export function metOf(l){
  const how=l.effort==null?1:l.effort<=3?0:l.effort<=6?1:2,name=String(l.title||'').toLowerCase();
  if(l.sport==='other')return (metNamed(l.title)||MET.other)[how];
  const key=l.sport==='running'&&/walk/.test(name)&&!/run/.test(name)?'walking'
    :MET[l.sport]?l.sport
    :l.kind==='program'?(l.program==='supple6'?'mobility':'strength')
    :['gentle','mobility','stretch'].includes(l.kind)?'stretching'
    :MET[name]?name:'strength';
  return MET[key][how];
}
const raw=(l,kg)=>metOf(l)*kg*(l.minutes||0)/60;
const near5=n=>Math.round(n/5)*5;
export const kcalOf=(l,kg)=>near5(raw(l,kg));

// Reps and seconds are logged for one side, so work done on each side counts twice.
export function numbers(l,map){
  const n={sets:0,reps:Number.isFinite(l.reps)?l.reps:0,held:0};
  for(const i of l.items||[]){
    const x=map[i.ex],st=x?.steps[i.step],sum=i.sets.reduce((a,b)=>a+b,0)*((st?.side??x?.side)?2:1);
    n.sets+=i.sets.length;if(st)n[st.unit==='s'?'held':'reps']+=sum;
  }
  return n;
}
// Everything from one day up to, but not including, another.
export function totals(logs,map,kg,from='',to='9999'){
  const t={n:0,min:0,kcal:0,sets:0,reps:0,held:0};
  for(const l of logs){
    if(l.date<from||l.date>=to)continue;
    const c=numbers(l,map);t.n++;t.min+=l.minutes||0;t.kcal+=raw(l,kg);t.sets+=c.sets;t.reps+=c.reps;t.held+=c.held;
  }
  t.kcal=near5(t.kcal);return t;
}

const later=(month,n)=>{const [y,m]=month.split('-').map(Number),k=y*12+m-1+n;return `${Math.floor(k/12)}-${String(k%12+1).padStart(2,'0')}-01`};
const firstDay=logs=>logs.reduce((a,l)=>l.date<a?l.date:a,'9999');
// One month. Before the first entry and after today there is nothing to show, which is not the same as zero.
const month=(logs,map,kg,d,today,first)=>({d,t:d>today||later(d,1)<=first?null:totals(logs,map,kg,d,later(d,1))});
export function lastMonths(logs,map,kg,today,n=12){
  const f=firstDay(logs);return Array.from({length:n},(_,i)=>month(logs,map,kg,later(today,i-n+1),today,f));
}
export function yearMonths(logs,map,kg,year,today){
  const f=firstDay(logs);return Array.from({length:12},(_,i)=>month(logs,map,kg,later(`${year}-01-01`,i),today,f));
}
export const yearsLogged=logs=>[...new Set(logs.map(l=>Number(l.date.slice(0,4))))].sort((a,b)=>b-a);
// This week, month or year so far, beside the same number of days of the one before.
export function sameDays(logs,map,kg,by,today){
  const end=addDays(today,1),y=Number(today.slice(0,4));let from,old,to;
  if(by==='week'){from=mondayOf(today);old=addDays(from,-7);to=addDays(end,-7)}
  else if(by==='month'){from=later(today,0);old=later(today,-1);to=addDays(old,diffDays(from,end));if(to>from)to=from}
  else{from=`${y}-01-01`;old=`${y-1}-01-01`;to=today.endsWith('-02-29')?`${y-1}-03-01`:addDays(`${y-1}${today.slice(4)}`,1)}
  return {now:totals(logs,map,kg,from,end),before:firstDay(logs)<to?totals(logs,map,kg,old,to):null};
}
