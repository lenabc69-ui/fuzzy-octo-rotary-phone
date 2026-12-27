// Builds a workout of the length asked for from a theme's list of movements.
import {MOVES} from '../content/moves.js';
import {DISCIPLINES,MINUTES} from '../content/workouts.js';
import {FLOWS} from '../content/sports.js';
const sum=l=>l.reduce((a,i)=>a+i.sec,0),r5=n=>Math.floor(n/5)*5;
export const timed=(k,sec,note)=>{const m=MOVES[k],o={k,title:m.title,sec,pose:m.pose,note:note??m.note};return m.side?[{...o,title:`${m.title}, left`},{...o,title:`${m.title}, right`}]:[o]};
const spread=(list,n)=>n>=list.length?list:Array.from({length:n},(_,i)=>list[Math.round(i*(list.length-1)/Math.max(1,n-1))]);
// The last step (lying still, breathing, walking home) takes up what is left, so the total is exact.
function close(items,total,cool=0){
  const n=items.length-1,rest=()=>total-sum(items.slice(0,n));items=items.map(i=>({...i}));
  for(let k=0;k<4&&cool>1&&rest()>130+cool*10;k++)for(let j=n-cool+1;j<n;j++)items[j].sec+=10;
  items[n].sec=Math.max(20,rest());return items;
}

function edges(d,min){
  const n=min<=10?1:min<=20?2:9,sec=d.style==='flow'?40:min<=10?30:40;
  return [spread(d.warm,d.style==='flow'?n:n+1).flatMap(k=>timed(k,MOVES[k].side?25:sec)),(min<=10?d.cool.slice(-1):min<=20?d.cool.slice(-2):d.cool).flatMap((k,i,a)=>timed(k,i===a.length-1?min*3:MOVES[k].side?30:40))];
}
function flow(d,t,level,min){
  const [warm,cool]=edges(d,min),room=min*60-sum(warm)-sum(cool),one=k=>timed(k,MOVES[k].side?Math.max(30,d.sec[level]-5):d.sec[level]);
  let main=t[level].flatMap(one);const all=sum(main);
  // Longer sessions hold each position longer before going round again.
  if(room>=all*.95){const p=Math.ceil(room/(all*1.9));main=Array.from({length:p},()=>main).flat()}
  else for(let n=1;n<=t[level].length;n++){const l=spread(t[level],n).flatMap(one);if(n===1||sum(l)<=room*1.12)main=l}
  const k=room/sum(main);
  main=main.map(i=>({...i,sec:r5(i.sec*k)}));
  // Hand out the seconds lost in rounding, always to both sides.
  let spare=room-sum(main);
  for(let n=0;n<main.length&&spare>=5;n++){const pair=main[n].title.endsWith(', left');if(pair&&spare<10)continue;main[n].sec+=5;spare-=5;if(pair){main[++n].sec+=5;spare-=5}}
  return [...warm,...main,...cool];
}
function work(d,t,level,min){
  const [warm,cool]=edges(d,min),[on,off]=d.work[level],room=min*60-sum(warm)-sum(cool),keys=t[level];
  const slots=l=>l.flatMap(k=>timed(k,on));
  const parts=min>=30?[keys.filter((_,i)=>i%2===0),keys.filter((_,i)=>i%2===1)]:[keys];
  const share=room/parts.length,out=[];
  parts.forEach((p,pi)=>{
    let best=null;
    for(let n=Math.min(3,p.length);n<=p.length;n++)for(let r=1;r<=6;r++){
      const s=slots(spread(p,n)).length,sec=r*s*(on+off)+(r-1)*(45-off);
      const score=share-sec+(p.length-n)*45+Math.max(0,r-3)*70; // full circuits, up to three rounds, little time left over
      if(sec<=share&&(!best||score<best.score))best={n,r,score};
    }
    const list=slots(spread(p,best.n));
    for(let r=1;r<=best.r;r++)list.forEach((i,k)=>{
      const end=k===list.length-1,last=end&&r===best.r;
      out.push({...i,round:r,rounds:best.r});
      if(!(last&&pi===parts.length-1))out.push({title:'Rest',sec:end?45:off,pose:'stand',note:end&&!last?`Round ${r+1} of ${best.r} is next.`:last?'New set of exercises next.':'Shake it out.',rest:true});
    });
  });
  // Too much time left over becomes longer rests, not a long cool-down.
  const spare=room-sum(out),rests=out.filter(i=>i.rest);
  if(spare>30&&rests.length){const add=Math.min(15,Math.floor(spare/rests.length/5)*5);rests.forEach(i=>{i.sec+=add})}
  return [...warm,...out.map(({rest,...i})=>i),...cool];
}
function outside(t,level,min){
  const s=([title,sec,pose,note])=>({title,sec,pose,note}),edge={10:120,20:180,30:300,45:300}[min],{on,off}=t[level];
  const out=[{title:'Easy walk',sec:edge,pose:'walk',note:'Start slower than you think.'}];
  while(min*60-sum(out)-edge>=on[1]){out.push(s(on));if(min*60-sum(out)-edge>=off[1])out.push(s(off))}
  const left=min*60-sum(out)-edge;if(left>=60)out.push({...s(on),sec:left});
  out.push({title:'Easy walk',sec:edge,pose:'walk',note:'Let your breathing come down.'});return out;
}
const EFFORT={1:3,2:5,3:7};
export function compose(discId,themeId,level,min){
  const d=DISCIPLINES.find(x=>x.id===discId),t=d&&d.themes.find(x=>x.id===themeId);if(!t||![1,2,3].includes(level)||!MINUTES.includes(min))return null;
  const items=close(d.style==='flow'?flow(d,t,level,min):d.style==='work'?work(d,t,level,min):outside(t,level,min),min*60,d.style==='outside'?0:edges(d,min)[1].length);
  const keys=[...new Set(items.map(i=>i.k).filter(Boolean))],need=[...new Set([...(d.need?[d.need]:[]),...keys.map(k=>MOVES[k].need).filter(n=>n&&n!=='weight'&&!(d.need&&n===d.need))])];
  return {id:`w-${discId}-${themeId}-${level}-${min}`,disc:discId,level,min,name:t.name,about:t.about,pose:t.pose,effort:EFFORT[level],wrists:!!t.strong||keys.filter(k=>MOVES[k].wrists).length>=4,jumps:keys.some(k=>MOVES[k].jump),need,items};
}
// The hand-written yoga and Pilates flows from version 1.0 stay in the same list.
const older=f=>({...f,disc:f.sport,level:f.effort<=3?1:f.effort>=7?3:2,need:[],jumps:false,about:f.effort>=7?'Strong. Give your wrists and shoulders a day before a push session.':f.effort<=3?'Slow and quiet. Good before bed.':'Steady, for any day.',pose:{y10a:'child',y10b:'warrior2',y20:'pigeon',y30:'warrior1',p10:'hundred',p20:'bridge',p30:'teaser'}[f.id]||'fours'});
export function findWorkouts({min,level,disc}){
  return [...FLOWS.map(older).filter(f=>f.min===min&&f.level===level&&(disc==='all'||f.disc===disc)),
    ...DISCIPLINES.filter(d=>disc==='all'||d.id===disc).flatMap(d=>d.themes.map(t=>compose(d.id,t.id,level,min)))];
}
export function workoutById(id){
  const f=FLOWS.find(x=>x.id===id);if(f)return older(f);
  const m=/^w-([a-z]+)-([a-z]+)-([123])-(\d+)$/.exec(id);return m?compose(m[1],m[2],Number(m[3]),Number(m[4])):null;
}
export const discName=id=>DISCIPLINES.find(d=>d.id===id)?.name||'';
export const cleanFinder=f=>({min:MINUTES.includes(f?.min)?f.min:20,level:[1,2,3].includes(f?.level)?f.level:1,disc:DISCIPLINES.some(d=>d.id===f?.disc)?f.disc:'all'});
