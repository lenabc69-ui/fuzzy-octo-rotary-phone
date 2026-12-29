import {DISCIPLINES} from '../content/workouts.js';
import {AREA} from '../content/moves.js';
import {planOf} from './compose.js';
// What a session asks of the body, from 0 to 2: legs, push, pull, core, wrists, cardio.
// Used to keep hard days for the same muscles apart.
const BY_AREA={Push:['push','wrists'],Skill:['push','wrists'],Pull:['pull'],Legs:['legs'],Core:['core']};
const BY_ID={lsit:['core','wrists'],'w-goblet':['legs'],'w-dead':['legs'],'w-lunge':['legs'],'w-bridge':['legs'],'w-row':['pull'],'w-press':['push'],'w-floor':['push'],'w-carry':['core']};
export const HARD=2;
const level=n=>n>=5?2:n>=2?1:0;
export function loadOf(session,map){
  if(session.load)return session.load;
  const n={};for(const b of session.blocks||[])for(const i of b.items||[]){const x=i.ex&&map[i.ex];if(x)for(const g of BY_ID[i.ex]||BY_AREA[x.area]||[])n[g]=(n[g]||0)+(i.sets||1)}
  return Object.fromEntries(Object.entries(n).map(([g,k])=>[g,level(k)]).filter(([,k])=>k));
}
// Workouts from the finder: their discipline, or a value of their own. Level 1 is never a hard day.
const WORKOUT={yoga:{core:1},pilates:{core:2},stretching:{},mobility:{},cardio:{legs:1,cardio:2},core:{core:2},'running-run':{legs:2,cardio:2},running:{legs:2,cardio:2},'running-walk':{cardio:1}};
// Strength workouts are measured: how much of their time goes to each part of the body.
function measured(disc,theme,level){
  const d=DISCIPLINES.find(x=>x.id===disc),t=d?.themes.find(x=>x.id===theme);if(!t||d.style!=='sets'||['cardio','core'].includes(disc))return null;
  const n={},plan=planOf(disc,theme,level).flat(),all=plan.reduce((a,i)=>a+i.sec,0),l={};
  for(const i of plan){const g=AREA[i.k]==='hinge'?'legs':AREA[i.k];n[g]=(n[g]||0)+i.sec}
  for(const g in n){const q=n[g]/all;if(q>=.12)l[g]=q>=.3?2:1}
  if(t.strong)l.wrists=2;return l;
}
export function loadOfWorkout(id){
  const m=/^w-([a-z]+)-([a-z]+)-([123])-/.exec(id||'');
  if(!m)return {y30:{push:1,legs:1,wrists:2},y10b:{legs:1,wrists:1},p10:{core:1},p20:{core:1},p30:{core:2,wrists:1}}[id]||{};
  const l=measured(m[1],m[2],Number(m[3]))||WORKOUT[`${m[1]}-${m[2]}`]||WORKOUT[m[1]]||{};
  return m[3]==='1'?Object.fromEntries(Object.entries(l).map(([g,n])=>[g,Math.min(1,n)])):l;
}
const ACTIVITY={Yoga:{core:1},Pilates:{core:1},Running:{legs:2,cardio:2},Walking:{cardio:1},Swimming:{pull:2,push:1,cardio:2},Cycling:{legs:2,cardio:2},Climbing:{pull:2,wrists:2},Dance:{legs:1,cardio:1},'Team sport':{legs:2,cardio:2}};
export const loadOfActivity=name=>ACTIVITY[name]||{};
// How much two neighbouring days ask of the same muscles. Four and more is worth a word.
export const overlap=(a={},b={})=>Object.keys(a).filter(g=>g!=='cardio').reduce((n,g)=>n+(Math.min(a[g]||0,b[g]||0)>=HARD?4:a[g]&&b[g]?.5:0),0);
export const sharedOf=(a={},b={})=>Object.keys(a).filter(g=>g!=='cardio'&&a[g]>=HARD&&(b[g]||0)>=HARD);
export const MUSCLES={legs:'legs',push:'chest and shoulders',pull:'back',core:'core',wrists:'wrists'};
