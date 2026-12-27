// Turns a program session into the list of things to do, one after the other.
import {nextTarget} from './levels.js';
const LIGHT_WEEKS={1:'cap',4:'minus',8:'cap',12:'cap'};

export function setCount(base,{week=5,light='green',ease=false}={}){
  let n=base;
  if(LIGHT_WEEKS[week]==='cap')n=Math.min(n,2);
  if(LIGHT_WEEKS[week]==='minus')n-=1;
  if(light==='orange'||ease)n=Math.min(n,base-1);
  return Math.max(1,n);
}
function skillSets(base,{week=5,light='green',ease=false}={}){
  return week===8||light==='orange'||ease?Math.max(2,Math.ceil(base*2/3)):base;
}
export function rirGoal(week,safe,light='green'){
  const g=week<=2?3:week===8||week===12?3:week===11?(safe?1:2):2;
  return light==='orange'?Math.min(4,g+1):g;
}
const VERSION={30:{warm:1,flow:1,skill:9,rounds:9,supers:9,finish:true,cool:1},20:{warm:0.8,flow:.7,skill:4,rounds:3,supers:1,finish:true,cool:1},10:{warm:0.35,flow:.4,skill:2,rounds:2,supers:1,finish:false,cool:0}};

function trim(items,share){
  if(share>=1)return items;
  const max=items.reduce((a,i)=>a+i.sec,0)*share,out=[];let t=0;
  for(const i of items){if(out.length&&t+i.sec>max+5)break;out.push(i);t+=i.sec}
  return out;
}

// Never stop between a left and a right side.
const pairs=l=>l.length&&(l[l.length-1].title||'').endsWith(', left')?l.slice(0,-1):l;
export function buildSession(program,id,o){
  const s=program.sessions.find(x=>x.id===id);
  if(!s)return null;
  const v=VERSION[o.version||30],week=(program.testWeeks||program.waves)&&o.week||5,mod={week,light:o.light,ease:o.ease},items=[];
  const timed=i=>items.push({t:'timed',...i});
  const own=new Set(s.blocks.flatMap(b=>b.items.map(i=>i.ex)));
  const pick=e=>{const w=(o.swaps||{})[e],k=w&&!own.has(w)?w:e;return (o.stopped||[]).includes(k)?null:o.map[k]};
  const make=(item,set,of,rest)=>{
    const ex=pick(item.ex);if(!ex)return;
    const step=Math.max(0,Math.min(ex.steps.length-1,o.levels[ex.id]??ex.start??0)),d=ex.steps[step];
    items.push({t:'set',ex:ex.id,from:item.ex,step,set,of,lo:d.lo,hi:d.hi,unit:d.unit,side:d.side??!!ex.side,
      target:nextTarget(ex,step,o.history(ex.id)),rir:rirGoal(week,!!ex.safe,o.light),tempo:ex.tempo,setup:ex.setup,last:set===of,rest});
  };
  let supers=0,skills=0;
  for(const b of s.blocks){
    if(b.kind==='warm')trim(b.items,v.warm).forEach(timed);
    else if(b.kind==='flow')pairs(trim(b.items,v.flow)).forEach(timed);
    else if(b.kind==='warm2'){if(v.warm>=1)b.items.forEach(timed)}
    else if(b.kind==='cool'){if(v.cool)trim(b.items,v.cool).forEach(timed)}
    else if(b.kind==='skill'){
      if(++skills>1&&v.supers===1)continue;
      for(const i of b.items){const n=Math.min(v.skill,skillSets(i.sets,mod));for(let k=1;k<=n;k++)make(i,k,n,i.rest)}
    }else if(b.kind==='super'){
      if(++supers>v.supers)continue;
      const n=b.items.map(i=>Math.min(v.rounds,setCount(i.sets,mod)));
      for(let k=1;k<=Math.max(...n);k++)b.items.forEach((i,j)=>{if(k<=n[j])make(i,k,n[j],i.rest)});
    }else{ // finish, straight
      if(b.kind==='finish'&&!v.finish)continue;
      for(const i of b.items){if(!i.ex){timed(i);continue}let n=setCount(i.sets,mod);if(b.kind==='straight')n=Math.min(n,v.rounds);for(let k=1;k<=n;k++)make(i,k,n,i.rest)}
    }
  }
  if(program.custom&&v.supers===1)limitStraight(items,o.version);
  return {id,name:s.name,version:o.version||30,items:items.filter(Boolean)};
}
// Programs made in the app: whole exercises and timed steps, in order, until the time is used up.
function limitStraight(items,minutes){
  const keep=new Set(),out=[];let t=0;
  for(const i of items){
    t+=seconds(i);const fits=t<=minutes*66;
    if(i.ex){if(fits||!keep.size&&!out.some(x=>x.ex))keep.add(i.ex);if(!keep.has(i.ex))break}else if(!fits)break;
    out.push(i);
  }
  items.splice(0,items.length,...pairs(out));
}
export function gentleSession(program){
  return {id:'gentle',name:'Gentle 15 minutes',version:15,gentle:true,items:(program.gentle||[]).map(i=>({t:'timed',...i}))};
}
const TEMPO=4;
export function seconds(i){
  if(i.t==='timed')return i.sec;
  const work=i.unit==='s'?i.target:i.target*(i.tempo||TEMPO);
  return work*(i.side?2:1)+(i.rest||0)+(i.setup||0);
}
export const estimate=s=>s.items.reduce((a,i)=>a+seconds(i),0);
