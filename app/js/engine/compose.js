// Builds a workout of the length asked for from a theme. The level chooses the movements, the reps or seconds and the rest;
// the length chooses how many blocks and rounds. The total is always exact.
import {MOVES,TEMPO,ALT,TWIN,HOLDS,AREA} from '../content/moves.js';
import {DISCIPLINES,MINUTES,KITS} from '../content/workouts.js';
import {FLOWS} from '../content/sports.js';
import {waitTime} from './wait.js';
const sum=l=>l.reduce((a,i)=>a+i.sec,0),r5=n=>Math.max(10,Math.round(n/5)*5);
const tempo=k=>TEMPO[k]||3;
// One movement as a step, or as two: left, then right. With reps, its time is the reps at their usual speed.
export function timed(k,sec,note,reps){
  const m=MOVES[k],o={k,title:m.title,sec:reps?r5(reps*tempo(k)):sec,...(reps?{reps}:{}),pose:m.pose,note:note??(reps&&ALT.has(k)&&!/alternat|other|each/i.test(m.note)?`${m.note} Change sides each time.`:m.note)};
  return m.side?[{...o,title:`${m.title}, left`},{...o,title:`${m.title}, right`}]:[o];
}
const REPS=[8,10,12],HOLD=[30,40,50];
// 'squat/tempo:r8/10' is squats at level 1, slow squats from level 2, with 8 then 10 reps. A bar gives the other version.
// The other version: a relative that asks the same of you and is not in the workout yet.
function swaps(k,reps,{taken,sets}){
  const b=TWIN[k];return b&&!taken.has(b)&&!(reps&&HOLDS.has(b))&&MOVES[b].need===MOVES[k].need&&(!MOVES[b].jump||MOVES[k].jump)&&(!sets||AREA[b]===AREA[k])?b:null;
}
function readSlot(text,level,v,hold,twin){
  const early=/^\++/.exec(text)?.[0].length||0,all=text.slice(early).split('|'),[moves,dose='s']=(v>1&&all[1]||all[0]).split(':'),at=l=>l[Math.min(level,l.length)-1];
  const own=at(moves.split('/')),k=twin&&swaps(own,dose[0]==='r',twin)||own,n=dose.slice(1)?dose.slice(1).split('/').map(Number):dose[0]==='r'?REPS:hold,most=n=>Math.min(n,Math.floor(60/tempo(k)));
  return {k,early,alt:!!all[1],steps:dose[0]==='r'?timed(k,0,undefined,most(at(n))):timed(k,at(n))};
}
const cache={};
const holdOf={},setsOf=new Set;for(const d of DISCIPLINES)for(const t of d.themes)if(t.main){holdOf[t.main]=t.hold||d.hold||HOLD;if(d.style==='sets')setsOf.add(t.main)}
function blocksOf(t,level,v){
  const id=`${t.main}${level}${v>1?2:1}`;if(cache[id])return cache[id];
  const lines=t.main.trim().split('\n').map(l=>l.trim().split(/\s+/)),hold=holdOf[t.main]||t.hold||HOLD,plain=lines.map(b=>b.map(x=>readSlot(x,level,0,hold)));
  if(v<2)return cache[id]=plain;
  const first=new Set(plain.flat().map(x=>x.k)),taken=new Set(first),keep=k=>taken.has(k)?false:!!taken.add(k);let fresh=0;
  const chosen=lines.map(b=>b.map(x=>{const s=readSlot(x,level,2,hold);return s.alt&&keep(s.k)&&++fresh?s:null}));
  // A relative must also fit the other levels: never fewer reps or seconds than an easier level gives.
  const amount=x=>x.steps[0].reps||x.steps[0].sec,unit=x=>!!x.steps[0].reps,near=[1,2,3].filter(l=>l!==level).flatMap(l=>[...blocksOf(t,l,0),...(l<level?blocksOf(t,l,2):[])].flat().map(x=>[l,x]));
  const fits=s=>near.every(([l,x])=>x.k!==s.k||unit(x)===unit(s)&&(l<level?amount(x)<=amount(s):amount(x)>=amount(s)));
  const half=Math.ceil(first.size*.45); // the written alternatives first, then relatives until about half is new
  const out=lines.map((b,bi)=>b.map((x,i)=>{
    if(chosen[bi][i])return chosen[bi][i];
    const p=plain[bi][i];if(fresh>=half)return p;
    const s=readSlot(x,level,0,hold,{taken,sets:setsOf.has(t.main)});if(s.k===p.k||!fits(s))return p;
    taken.add(s.k);fresh++;return s;
  }));
  return cache[id]=out;
}
const themeOf=(d,id)=>DISCIPLINES.find(x=>x.id===d)?.themes.find(x=>x.id===id);
export const planOf=(d,id,level,v=0)=>blocksOf(themeOf(d,id),level,v).map(b=>b.flatMap(x=>x.steps));

function edges(d,t,min){
  const warm=(t.warm||d.warm).slice(0,min<=10?2:min<=20?3:9),cool=(t.cool||d.cool).slice(min<=10?-1:min<=20?-2:-9),sec=min<=10?25:min<=20?30:40;
  return [warm.flatMap(k=>timed(k,MOVES[k].side?20:sec)),cool.flatMap((k,i,a)=>timed(k,i===a.length-1?Math.max(20,min*3):MOVES[k].side?30:40))];
}
const REST={1:[20,60],2:[15,45],3:[10,40]};
const flat=b=>b.flatMap(x=>x.steps);
// Blocks of two or three movements, one after the other with a short rest, then the round again.
function sets(d,t,level,min,room,v){
  const [short,long]=(t.rest||d.rest||REST)[level],B=blocksOf(t,level,v),one=b=>sum(flat(b))+short*(b.length-1),pause=Math.max(short,long);
  let best=null;
  for(let n=1;n<=B.length;n++)for(let r=1;r<=5;r++)for(let extra=0;extra<n;extra++){
    const rounds=B.slice(0,n).map((_,i)=>r+(i<extra?1:0)),time=B.slice(0,n).reduce((a,b,i)=>a+rounds[i]*(one(b)+pause),0)-pause,left=room-time;
    if(left<0&&!(n===1&&r===1&&!extra))continue;
    const score=Math.max(0,left)+(B.length-n)*(min>=30?70:18)+(r===1&&min>10?80:0)+Math.max(0,r-3)*90+(extra?6:0);
    if(!best||score<best.score)best={rounds,score,left};
  }
  const out=[];
  best.rounds.forEach((R,bi)=>{for(let r=1;r<=R;r++)B[bi].forEach((x,i)=>{
    x.steps.forEach(s=>out.push({...s,round:r,rounds:R,main:true}));
    const end=i===B[bi].length-1,last=end&&r===R;if(last&&bi===best.rounds.length-1)return;
    out.push({title:'Rest',sec:end?pause:short,pose:'stand',note:last?'New exercises next.':end?`Round ${r+1} of ${R} is next.`:'Shake it out.'});
  })});
  // Room for a few more movements, but not for a whole round: take them from the next block.
  const used=best.rounds.length,more=B[used]||B[0];let spareTime=room-sum(out),n=0;
  for(const x of more){const cost=sum(x.steps)+(n?short:pause);if(spareTime<100||cost>spareTime)break;
    out.push({title:'Rest',sec:n?short:pause,pose:'stand',note:n?'Shake it out.':'A few more to finish.'},...x.steps.map(s=>({...s,main:true})));spareTime-=cost;n++}
  // A little time left over becomes rest, never more than a quarter longer.
  const rests=out.filter(i=>i.title==='Rest'),spare=room-sum(out);
  if(spare>=rests.length*5&&rests.length){const add=Math.min(level===3?5:10,Math.floor(spare/rests.length/5)*5);rests.forEach(i=>{i.sec+=add})}
  return out;
}
// Tabata: eight intervals to a block, a longer rest between blocks. What does not fill a block becomes half a block.
function tabata(d,t,level,room,v){
  const [off,pause]=t.rest[level],B=blocksOf(t,level,v),every=20+off,out=[];let left=room;
  const block=(b,n)=>{const l=flat(b),reps=n/l.length;for(let k=0;k<n;k++){out.push({...l[k%l.length],round:Math.floor(k/l.length)+1,rounds:reps,main:true});if(k<n-1)out.push({title:'Rest',sec:off,pose:'stand',note:'Shake it out.'})}};
  for(let n=0;n<B.length;n++)for(const size of [8,4]){
    const cost=size*every-off+(n?pause:0);if(cost>left)continue;
    if(n)out.push({title:'Rest',sec:pause,pose:'stand',note:'New exercises next. Walk around.'});
    block(B[n],size);left-=cost;break;
  }
  const long=out.filter(i=>i.sec===pause&&i.title==='Rest'),add=long.length?Math.min(40,Math.floor(left/long.length/5)*5):0;long.forEach(i=>{i.sec+=add});
  return out;
}
// Every minute on the minute: the step lasts its whole minute, the reps come first.
function emom(d,t,level,min,room,v){
  const B=blocksOf(t,level,v).slice(0,{10:1,20:2}[min]||3).map(flat),pause=60,ready=10,minutes=Math.floor((room-ready-pause*(B.length-1))/60),rounds=B.map(()=>0);let left=minutes;
  for(let k=0,miss=0;miss<B.length;k=(k+1)%B.length)if(B[k].length<=left){rounds[k]++;left-=B[k].length;miss=0}else miss++;
  const out=[{title:'Rest',sec:ready,pose:'stand',note:'The minute clock starts next.'}],one=(i,o)=>({...i,work:i.sec,sec:60,clock:true,main:true,...o});
  B.forEach((b,n)=>{if(!rounds[n])return;if(n)out.push({title:'Rest',sec:pause,pose:'stand',note:'New exercises next.'});for(let r=1;r<=rounds[n];r++)b.forEach(i=>out.push(one(i,{round:r,rounds:rounds[n]})))});
  // Minutes left over: the first movements once more, both sides together.
  const b=B[0];for(let at=0;at<b.length;){const n=/, left$/.test(b[at].title)?2:1;if(n>left)break;b.slice(at,at+n).forEach(i=>out.push(one(i)));left-=n;at+=n}
  return out;
}
// One movement after the other, without rests. Longer sessions add movements first, then go round again.
function flow(d,t,level,min,room,v){
  const B=blocksOf(t,level,v),have=new Set(B.flat().map(x=>x.k)),seen=new Set(have);
  // A long session borrows what is new in the other version rather than going round once more.
  const extra=blocksOf(t,level,v>1?0:2).flat().filter(x=>!seen.has(x.k)&&seen.add(x.k));let best=null;
  for(let p=0;p<=3;p++)for(let r=1;r<=5;r++)for(let k=.8;k<=1.31;k+=.05){
    const slots=p===3?[...B.flat(),...extra]:B.flatMap(b=>b.filter(x=>x.early<=p));
    const list=flat(slots).map(i=>i.reps?withReps(i,Math.min(Math.floor(60/tempo(i.k)),Math.max(3,Math.round(i.reps*k)))):{...i,sec:Math.min(60,r5(i.sec*k))});
    const left=room-r*sum(list);if(best&&left<0&&left<best.left)continue;
    const score=Math.abs(left)*(left<0?20:1)+Math.abs(k-1)*160+(p===3?15:(2-p)*(min>=30?120:min>=20&&p===0?60:0))+(r-1)*(p===3?60:25)+Math.max(0,r-2)*60;
    if(!best||score<best.score)best={slots,list,r,score,left};
  }
  // Ten minutes with long holds: fewer movements rather than rushed ones.
  while(best.left<0&&best.slots.length>(min<10?2:3)){const cut=best.slots[best.slots.length-1].steps.length;best.slots=best.slots.slice(0,-1);best.list=best.list.slice(0,-cut);best.left=room-best.r*sum(best.list)}
  const out=Array.from({length:best.r},(_,n)=>best.list.map(i=>({...i,main:true,...(best.r>1?{round:n+1,rounds:best.r}:{})}))).flat();
  // Minutes left, but not enough for a whole round: the first movements once more, instead of a very long rest at the end.
  if(best.left>=110)for(let at=0;at<best.list.length;){const n=/, left$/.test(best.list[at].title)?2:1,x=best.list.slice(at,at+n);if(best.left-sum(x)<30)break;x.forEach(i=>out.push({...i,main:true}));best.left-=sum(x);at+=n}
  return out;
}
const withReps=(i,reps)=>({...i,reps,sec:r5(reps*tempo(i.k))});
function outside(t,level,min,total){
  const s=([title,sec,pose,note])=>({title,sec,pose,note}),edge={10:120,20:180,30:300,45:300}[min],o=t[level],out=[{title:'Easy walk',sec:edge,pose:'walk',note:'Start slower than you think.'}],room=total-2*edge;
  if(o.steady)out.push({...s(o.steady),sec:room,main:true});
  else{
    const on=o.on.length&&Array.isArray(o.on[0])?o.on:[o.on],off=o.off;let left=room,n=0;
    while(left>=on[n%on.length][1]){const x=on[n++%on.length];out.push({...s(x),main:true});left-=x[1];if(left>=off[1]+on[n%on.length][1]){out.push(s(off));left-=off[1]}else break}
    if(left>=20)out.push({...s(off),sec:left});else out[0].sec+=left;
  }
  out.push({title:'Easy walk',sec:edge,pose:'walk',note:'Let your breathing come down.'});return out;
}
// What is left goes to the calm end: a little to each stretch, the rest to the last step.
function close(items,total,cool){
  const n=items.length-1,rest=()=>total-sum(items.slice(0,n));items=items.map(i=>({...i}));
  for(let k=0;k<3&&cool>1&&rest()>110+cool*10;k++)for(let j=n-cool+1;j<n;j++)if(items[j].sec<60)items[j].sec+=10;
  items[n].sec=Math.max(20,rest());return items;
}
// The time to get into position is part of the length asked for: 20 minutes stay 20 minutes.
function fill(d,t,level,min,wait,v){
  if(d.style==='outside'){const lost=l=>waitTime(l.map(i=>({t:'timed',...i})),wait);let l=outside(t,level,min,min*60);for(let n=0;n<3&&wait;n++)l=outside(t,level,min,min*60-lost(l));const last=l.length-1;l[last].sec+=min*60-lost(l)-sum(l);return l}
  const [warm,cool]=edges(d,t,min),lost=l=>waitTime(l.map(i=>({t:'timed',...i})),wait);
  // In Tabata and circuits the clock is the same for every station, so those seconds never change.
  const lock=['tabata','circuit'].includes(t.format)?l=>l.map(i=>i.main?{...i,fixed:true}:i):l=>l;
  const make=room=>[...warm,...lock((t.format==='tabata'?tabata(d,t,level,room,v):t.format==='emom'?emom(d,t,level,min,room,v):(d.style==='flow'?flow:sets)(d,t,level,min,room,v))),...cool],full=min*60-sum(warm)-sum(cool);
  let list=make(full);for(let n=0;n<4&&wait;n++)list=make(full-lost(list));
  for(let room=full-lost(list);sum(list)+lost(list)>min*60&&room>60;room-=30)list=make(room);
  return close(list,min*60-lost(list),cool.length);
}
// A flow from anywhere else, such as a mobility routine: 5 minutes and up.
export const timeFlow=(t,level,min,wait=0)=>fill({style:'flow'},t,level,min,wait,0);
const EFFORT={1:3,2:5,3:7};
// What a theme needs at a level: nothing, weights for nearly everything, or a mix of both.
function kitOf(d,t,level,v){
  if(d.style==='outside')return 'body';
  const l=blocksOf(t,level,v).flat(),n=l.filter(x=>MOVES[x.k].need==='weight').length/l.length;return n===0?'body':n>=.7?'weights':'mixed';
}
export function compose(discId,themeId,level,min,wait=0,v=0){
  const d=DISCIPLINES.find(x=>x.id===discId),t=d&&d.themes.find(x=>x.id===themeId);if(!t||![1,2,3].includes(level)||!MINUTES.includes(min)||v>1&&d.style==='outside'||t.mins&&!t.mins.includes(min))return null;
  const items=fill(d,t,level,min,wait,v),keys=[...new Set(items.map(i=>i.k).filter(Boolean))],kit=kitOf(d,t,level,v);
  const need=[...new Set([...(kit==='body'?[]:[t.need||d.need||'a kettlebell or dumbbells']),...keys.map(k=>MOVES[k].need).filter(n=>n&&n!=='weight')])];
  return {id:`w-${discId}-${themeId}-${level}-${min}${v>1?'-v2':''}`,disc:discId,theme:themeId,...(t.format?{format:t.format}:{}),level,min,v:v>1?2:1,versions:d.style==='outside'?1:2,kit,name:t.name,about:t.about,pose:t.pose,effort:EFFORT[level],
    wrists:!!t.strong||keys.filter(k=>MOVES[k].wrists).length>=4,jumps:keys.some(k=>MOVES[k].jump),need,items};
}
// The hand-written yoga and Pilates flows from version 1.0 stay in the same list.
const older=f=>({...f,disc:f.sport,kit:'body',level:f.effort<=3?1:f.effort>=7?3:2,need:[],jumps:false,about:f.effort>=7?'Strong. Give your wrists and shoulders a day before a push session.':f.effort<=3?'Slow and quiet. Good before bed.':'Steady, for any day.',pose:{y10a:'child',y10b:'warrior2',y20:'pigeon',y30:'warrior1',p10:'hundred',p20:'bridge',p30:'teaser'}[f.id]||'fours'});
export function findWorkouts({min,level,disc,kit='any'}){
  return [...DISCIPLINES.filter(d=>disc==='all'||d.id===disc).flatMap(d=>d.themes.map(t=>compose(d.id,t.id,level,min)).filter(Boolean)),
    ...FLOWS.map(older).filter(f=>f.min===min&&f.level===level&&(disc==='all'||f.disc===disc))].filter(w=>kit==='any'||w.kit===kit);
}
export function workoutById(id,wait=0){
  const f=FLOWS.find(x=>x.id===id);if(f)return older(f);
  const m=/^w-([a-z]+)-([a-z]+)-([123])-(\d+)(-v2)?$/.exec(id);return m?compose(m[1],m[2],Number(m[3]),Number(m[4]),wait,m[5]?2:0):null;
}
export const discName=id=>DISCIPLINES.find(d=>d.id===id)?.name||'';
export const cleanFinder=f=>({min:MINUTES.includes(f?.min)?f.min:20,level:[1,2,3].includes(f?.level)?f.level:1,disc:DISCIPLINES.some(d=>d.id===f?.disc)?f.disc:'all',kit:Object.hasOwn(KITS,f?.kit)?f.kit:'any'});
