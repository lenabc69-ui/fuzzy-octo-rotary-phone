// Which way a change of screen should move, from the old and the new address.
const DEPTH={'':0,program:0,mobility:0,workouts:0,sports:0,progress:0,check:2,after:3,play:4,edit:2,newex:2,entry:2,ex:2,mobcheck:1,week:2};
const deep=h=>{const n=String(h||'').replace(/^#\/?/,'').split('/')[0];return DEPTH[n]??1};
export function kindOf(from,to){
  const a=deep(from),b=deep(to);
  if(b===4)return 'open';if(b===3)return 'forward';
  return a===b?'tab':a<b?'forward':'back';
}
