// Everything the app remembers lives here, in this browser only.
const KEY='training.v1',VERSION=1;
export const fresh=()=>({v:VERSION,settings:{sound:true,vibrate:true,theme:'auto',cycle:false,lastBackup:null,film:true},
  active:null,levels:{},stopped:[],swaps:{},waited:{},programs:[],exercises:[],logs:[],sleep:{},checks:{},tests:[],moves:{},easeWeeks:[],
  mobility:{stage:1,focus:'wrists',checks:[]},links:[],draft:null,firstUse:null});
const isObj=x=>x&&typeof x==='object'&&!Array.isArray(x);
const DATE=/^\d{4}-\d{2}-\d{2}$/;

export function validate(d){
  if(!isObj(d))throw new Error('This is not a backup from this app.');
  if(d.v>VERSION)throw new Error('This backup comes from a newer version of the app. Update the app first.');
  const base=fresh(),out={...base,...d};
  for(const k in base){
    const b=base[k];
    if(Array.isArray(b)&&!Array.isArray(out[k])||isObj(b)&&!isObj(out[k]))throw new Error(`This backup is damaged (${k}).`);
    if(isObj(b)&&['settings','mobility'].includes(k))out[k]={...b,...out[k]};
  }
  if(!out.logs.every(l=>isObj(l)&&DATE.test(l.date)&&(!l.items||Array.isArray(l.items))))throw new Error('This backup is damaged (logs).');
  if(out.active&&!(DATE.test(out.active.start)&&Array.isArray(out.active.breaks)))throw new Error('This backup is damaged (program).');
  const all=(k,f)=>{if(!out[k].every(x=>isObj(x)&&f(x)))throw new Error(`This backup is damaged (${k}).`)},nums=a=>Array.isArray(a)&&a.every(n=>Number.isFinite(n)),str=x=>typeof x==='string';
  const steps=x=>Array.isArray(x)&&x.length>0&&x.every(q=>isObj(q)&&Number.isFinite(q.lo)&&Number.isFinite(q.hi));
  all('logs',l=>(l.items||[]).every(i=>isObj(i)&&str(i.ex)&&nums(i.sets)));
  all('programs',p=>str(p.id)&&str(p.name)&&Number.isFinite(p.weeks)&&Array.isArray(p.sessions)&&p.sessions.every(x=>isObj(x)&&str(x.id)&&Array.isArray(x.blocks)&&x.blocks.every(b=>isObj(b)&&Array.isArray(b.items)&&b.items.every(isObj))));
  all('exercises',x=>str(x.id)&&str(x.name)&&steps(x.steps)&&['expected','how','avoid','swaps'].every(k=>Array.isArray(x[k])));
  all('tests',t=>DATE.test(t.date)&&isObj(t.results));
  if(!Array.isArray(out.mobility.checks)||!out.mobility.checks.every(c=>isObj(c)&&DATE.test(c.date)&&isObj(c.values))||![1,2,3].includes(out.mobility.stage)||!['wrists','hips','shoulders'].includes(out.mobility.focus))throw new Error('This backup is damaged (mobility).');
  if(out.active&&!(Number.isFinite(out.active.weeks)&&out.active.breaks.every(b=>isObj(b)&&DATE.test(b.from)&&(!b.to||DATE.test(b.to)))))throw new Error('This backup is damaged (program).');
  if(out.draft&&!(isObj(out.draft)&&Array.isArray(out.draft.items)&&isObj(out.draft.res)&&isObj(out.draft.tests)))throw new Error('This backup is damaged (open session).');
  return out;
}
export const exportText=s=>JSON.stringify({app:'training',saved:new Date().toISOString(),data:s},null,1);
export function importText(t){
  let j;try{j=JSON.parse(t)}catch{throw new Error('This is not a backup from this app.')}
  if(!isObj(j)||j.app!=='training')throw new Error('This is not a backup from this app.');
  return validate(j.data);
}
export function createStore(box){
  const st={damaged:false,saveFailed:false};let s=fresh();
  const raw=box.getItem(KEY);
  if(raw)try{s=validate(JSON.parse(raw))}catch{st.damaged=true;try{box.setItem(KEY+'.damaged',raw)}catch{}}
  const save=()=>{try{box.setItem(KEY,JSON.stringify(s));st.saveFailed=false}catch{st.saveFailed=true}};
  const reload=()=>{const r=box.getItem(KEY);try{s=r?validate(JSON.parse(r)):fresh()}catch{}};
  return Object.assign(st,{reload,get:()=>s,update(f){f(s);save()},replace(n){s=validate(n);save()},clear(){s=fresh();box.removeItem(KEY);box.removeItem(KEY+'.damaged')}});
}
