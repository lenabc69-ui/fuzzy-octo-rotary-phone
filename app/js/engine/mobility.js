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
