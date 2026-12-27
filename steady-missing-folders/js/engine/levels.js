// Decides whether an exercise should get harder, stay, or get easier.
const mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
const fair=e=>e.light==='green'&&!e.reentry&&!(e.sleep!=null&&e.sleep<6);

function topped(step,e){
  if(!e||e.planned<2||e.rir==null||e.rir<2||e.pain)return false;
  if(step.total){
    const best=[...e.sets].sort((a,b)=>b-a).slice(0,step.within);
    return best.reduce((a,b)=>a+b,0)>=step.total;
  }
  return e.sets.filter(n=>n>=step.hi).length>=(step.need||e.planned);
}
function weak(step,e,ref){
  if(!e.sets.length)return false;
  const m=mean(e.sets);
  if(m<step.lo)return true;
  if(!ref||!ref.sets.length)return false;
  const r=mean(ref.sets);
  return step.unit==='s'?m<=r*0.8:m<=r-2;
}

export function evaluate(ex,stepIndex,entries){
  const step=ex.steps[stepIndex],last=entries[entries.length-1];
  const stay=reason=>({move:'stay',reason});
  if(!last)return stay('No sessions logged yet.');
  const sore=last.pain&&last.step<=stepIndex; // pain at a harder step was already dealt with
  if(sore&&entries.slice(-3).filter(e=>e.pain).length>=2)
    return {move:'stop',reason:'Pain in 2 of the last 3 sessions. Leave this exercise out and see a doctor or physiotherapist.'};
  if(sore)
    return stepIndex>0?{move:'down',reason:'It hurt last time. An easier version lets the joint settle.'}
      :{move:'stay',reason:'It hurt last time. Swap this exercise if it still does.'};
  const run=[];
  for(let i=entries.length-1;i>=0&&entries[i].step===stepIndex;i--)run.unshift(entries[i]);
  const two=run.slice(-2);
  if(two.length===2&&two.every(e=>topped(step,e))){
    if(stepIndex>=ex.steps.length-1)return stay('You are at the top of this ladder. Keep it clean.');
    return {move:'up',reason:'Top of the range two sessions in a row, with at least 2 left.'};
  }
  if(run.length&&!fair(last)){
    if(last.sleep!=null&&last.sleep<6)return stay('Short night before the last session, so it is not held against you.');
    return stay('The last session was a lighter one, so it is not held against you.');
  }
  const fairRun=run.filter(fair),pair=fairRun.slice(-2),ref=fairRun[fairRun.length-3];
  if(pair.length===2&&pair.every(e=>weak(step,e,ref))){
    if(stepIndex===0)return stay('This is the easiest version. Take more rest between sets, or swap it.');
    return {move:'down',reason:'Below the target two sessions in a row. A step back usually gets you moving again.'};
  }
  if(topped(step,last)&&run.length)return stay('Great session. Once more like that and you can move up.');
  return stay('On track. Add a rep or a few seconds when it feels clean.');
}

export function levelName(ex,stepIndex,phase){
  const want=ex.expected[Math.min(phase,ex.expected.length)-1];
  return stepIndex<want?'Easier':stepIndex>want?'Harder':'Expected';
}

export function nextTarget(ex,stepIndex,entries){
  const s=ex.steps[stepIndex],last=entries[entries.length-1];
  if(!last||last.step!==stepIndex||!last.sets.length)return s.lo;
  const low=Math.min(...last.sets),inc=s.unit==='s'&&s.hi>=20?5:1;
  const next=last.pain||last.rir===0||last.rir==null?low:low+inc;
  return Math.max(s.lo,Math.min(s.hi,next));
}

export const lighterWeekSuggested=({drops,tired})=>drops>=3||tired>=2;
