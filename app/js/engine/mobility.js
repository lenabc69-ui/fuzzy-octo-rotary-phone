// Decides whether the mobility stage moves on after a check.
const MORE=['sit','kneeL','kneeR'];
export const change=(id,prev,next)=>(MORE.includes(id)?1:-1)*(next-prev); // positive is better
export function mobilityReview({stage,flows,prev,next}){
  if(!prev)return {move:'stay',reason:'Starting point saved. The next check will compare with it.'};
  const both=Object.keys(next).filter(k=>prev[k]!=null&&next[k]!=null);
  if(stage>=3)return {move:'stay',reason:'You are at the last stage. Keep what you have built.'};
  if(!both.length)return {move:'stay',reason:'Nothing to compare yet. Fill in at least one measure next time.'};
  if(both.some(k=>change(k,prev[k],next[k])<-1))return {move:'stay',reason:'One measure is a little tighter than last time. Stay here and focus on it.'};
  if(flows<10)return {move:'stay',reason:`${flows} flows since the last check. After 10, the next stage opens.`};
  return {move:'up',reason:'Regular practice and nothing tighter than before.'};
}

// Routines by moment and body part, and the paths towards a goal.
import {MOMENTS,AREAS,PATHS,ROUTINE_MIN} from '../content/routines.js';
import {timeFlow} from './compose.js';
const make=(t,level,min,wait)=>timeFlow(t,level,min,wait);
export const PATH_MIN=15,PRACTICES=6;
export const pathById=id=>PATHS.find(p=>p.id===id);
export const pathOf=(s,id)=>({stage:1,since:null,done:false,...(s.paths?.[id]||{})});
export function routineById(id,s,wait=0){
  let m=/^m-([a-z]+)-(\d+)$/.exec(id);
  if(m){const t=[...MOMENTS,...AREAS].find(x=>x.id===m[1]),min=Number(m[2]);if(!t||!ROUTINE_MIN.includes(min))return null;return {id,name:t.name,pose:t.pose,about:t.about,min,items:make(t,s.mobility.stage,min,wait)}}
  m=/^p-([a-z]+)-([123])$/.exec(id);if(!m)return null;
  const p=pathById(m[1]);if(!p)return null;const n=Number(m[2]),g=p.stages[n-1];
  return {id,name:`${p.name}, stage ${n}`,pose:p.pose,about:`${g.name}. ${p.about}`,min:PATH_MIN,path:p.id,items:make({...p,main:g.main},1,PATH_MIN,wait)};
}
// How often this stage was practised, for five minutes or more. A few weeks of it come before the next one.
export const practices=(s,id)=>{const st=pathOf(s,id);return s.logs.filter(l=>l.from===`p-${id}-${st.stage}`&&(l.minutes||0)>=5&&(!st.since||l.date>=st.since)).length};
