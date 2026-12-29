// Everything the app remembers lives here, in this browser only. One entry per profile, plus a small list of profiles.
const OLD='training.v1',LIST='steady.profiles',PRE='steady.p.',VERSION=1;
export const fresh=()=>({v:VERSION,settings:{sound:true,vibrate:true,theme:'auto',cycle:false,lastBackup:null,film:true,kcal:true,kg:null,motion:true,volume:2,wait:{all:3,by:{running:0}}},
  active:null,levels:{},stopped:[],swaps:{},waited:{},programs:[],exercises:[],logs:[],sleep:{},checks:{},tests:[],moves:{},easeWeeks:[],
  mobility:{stage:1,focus:'wrists',checks:[]},links:[],draft:null,firstUse:null,
  workouts:[],finder:{min:20,level:1,disc:'all',kit:'any'},about:{},tuned:{},kg:{},paths:{},seen:null,planned:[],progress:[],videos:{fav:[],hidden:[],sections:[],place:{},disc:'all',len:'all'}});
const isObj=x=>x&&typeof x==='object'&&!Array.isArray(x);
const DATE=/^\d{4}-\d{2}-\d{2}$/;

export function validate(d){
  if(!isObj(d))throw new Error('This is not a backup from this app.');
  if(d.v>VERSION)throw new Error('This backup comes from a newer version of the app. Update the app first.');
  const base=fresh(),out={...base,...d};
  for(const k in base){
    const b=base[k];
    if(Array.isArray(b)&&!Array.isArray(out[k])||isObj(b)&&!isObj(out[k]))throw new Error(`This backup is damaged (${k}).`);
    if(isObj(b)&&['settings','mobility','finder','videos'].includes(k))out[k]={...b,...out[k]};
  }
  if(!out.logs.every(l=>isObj(l)&&DATE.test(l.date)&&(!l.items||Array.isArray(l.items))))throw new Error('This backup is damaged (logs).');
  if(out.active&&!(DATE.test(out.active.start)&&Array.isArray(out.active.breaks)))throw new Error('This backup is damaged (program).');
  const all=(k,f)=>{if(!out[k].every(x=>isObj(x)&&f(x)))throw new Error(`This backup is damaged (${k}).`)},nums=a=>Array.isArray(a)&&a.every(n=>Number.isFinite(n)),str=x=>typeof x==='string';
  const steps=x=>Array.isArray(x)&&x.length>0&&x.every(q=>isObj(q)&&Number.isFinite(q.lo)&&Number.isFinite(q.hi));
  all('logs',l=>(l.items||[]).every(i=>isObj(i)&&str(i.ex)&&nums(i.sets)));
  const plain=(o,keys)=>isObj(o)&&Object.entries(o).every(([k,n])=>keys.includes(k)&&Number.isFinite(n));
  if(!Object.values(out.tuned).every(o=>plain(o,['reps','sec']))||!Object.values(out.kg).every(o=>plain(o,['1','2','3'])))throw new Error('This backup is damaged (amounts).');
  if(!Object.values(out.paths).every(p=>isObj(p)&&[1,2,3].includes(p.stage)&&(p.since==null||DATE.test(p.since))))throw new Error('This backup is damaged (paths).');
  all('logs',l=>!l.did||Array.isArray(l.did)&&l.did.every(x=>isObj(x)&&str(x.title)&&Number.isFinite(x.plan)&&nums(x.n)));
  const session=x=>isObj(x)&&str(x.id)&&Array.isArray(x.blocks)&&x.blocks.every(b=>isObj(b)&&Array.isArray(b.items)&&b.items.every(isObj));
  all('programs',p=>str(p.id)&&str(p.name)&&Number.isFinite(p.weeks)&&Array.isArray(p.sessions)&&p.sessions.every(session));
  all('workouts',w=>str(w.name)&&session(w));
  all('exercises',x=>str(x.id)&&str(x.name)&&steps(x.steps)&&['expected','how','avoid','swaps'].every(k=>Array.isArray(x[k])));
  all('tests',t=>DATE.test(t.date)&&isObj(t.results));
  if(!Array.isArray(out.mobility.checks)||!out.mobility.checks.every(c=>isObj(c)&&DATE.test(c.date)&&isObj(c.values))||![1,2,3].includes(out.mobility.stage)||!['wrists','hips','shoulders'].includes(out.mobility.focus))throw new Error('This backup is damaged (mobility).');
  if(out.active&&!(Number.isFinite(out.active.weeks)&&out.active.breaks.every(b=>isObj(b)&&DATE.test(b.from)&&(!b.to||DATE.test(b.to)))))throw new Error('This backup is damaged (program).');
  if(out.active&&![undefined,1,2,3].includes(out.active.level))throw new Error('This backup is damaged (program).');
  all('progress',x=>DATE.test(x.date)&&str(x.program)&&isObj(x.values)&&Object.values(x.values).every(Number.isFinite));
  if(out.active&&out.active.rebuilt!=null){const days=x=>Number.isInteger(x)&&x>=0&&x<7,ids=x=>Array.isArray(x)&&x.every(str);
    if(!isObj(out.active.rebuilt)||!Object.entries(out.active.rebuilt).every(([d,r])=>DATE.test(d)&&isObj(r)&&isObj(r.plan)&&Object.values(r.plan).every(days)&&ids(r.carry)&&ids(r.skip)&&Number.isFinite(r.per)&&Array.isArray(r.free)&&r.free.every(f=>isObj(f)&&days(f.at)&&Number.isFinite(f.min))))throw new Error('This backup is damaged (week).')}
  const vid=out.videos;if(![vid.fav,vid.hidden].every(a=>Array.isArray(a)&&a.every(str))||!isObj(vid.place)||!Array.isArray(vid.sections)||!vid.sections.every(x=>isObj(x)&&str(x.id)&&str(x.name)))throw new Error('This backup is damaged (videos).');
  all('links',x=>str(x.title)&&str(x.url));
  all('planned',x=>DATE.test(x.date)&&str(x.id)&&str(x.title)&&(x.load==null||isObj(x.load)));
  if(out.draft&&!(isObj(out.draft)&&Array.isArray(out.draft.items)&&isObj(out.draft.res)&&isObj(out.draft.tests)))throw new Error('This backup is damaged (open session).');
  return out;
}
export const exportText=(s,name)=>JSON.stringify({app:'training',profile:name,saved:new Date().toISOString(),data:s},null,1);
function readBackup(t){
  let j;try{j=JSON.parse(t)}catch{throw new Error('This is not a backup from this app.')}
  if(!isObj(j)||j.app!=='training')throw new Error('This is not a backup from this app.');
  return j;
}
export const importText=t=>validate(readBackup(t).data);
export const cleanName=n=>String(n??'').replace(/\s+/g,' ').trim().slice(0,30);
export const backupName=t=>cleanName(readBackup(t).profile)||'Restored';

export function createStore(box){
  const st={damaged:false,saveFailed:false};let list,cur,s,listed=false;
  const get=k=>box.getItem(k),drop=k=>{try{box.removeItem(k)}catch{}};
  const readList=()=>{try{const j=JSON.parse(get(LIST));return isObj(j)&&Array.isArray(j.list)&&j.list.length&&j.list.every(p=>isObj(p)&&/^p\d+$/.test(p.id)&&typeof p.name==='string')?j:null}catch{return null}};
  const found=()=>Array.from({length:box.length||0},(_,i)=>box.key(i)).filter(k=>/^steady\.p\.p\d+$/.test(k)).map(k=>k.slice(PRE.length)).sort((a,b)=>a.slice(1)-b.slice(1));
  const first=()=>({v:1,last:'p1',list:[{id:'p1',name:'Me'}]});
  // The entry goes first, the list second: a list never points at something that was not saved.
  const saveList=()=>{box.setItem(LIST,JSON.stringify(list));listed=true};
  const save=()=>{try{box.setItem(PRE+cur,JSON.stringify(s));if(!listed)saveList();st.saveFailed=false}catch{st.saveFailed=true}};
  const tryList=()=>{try{saveList()}catch{st.saveFailed=true}};
  function load(id,quiet){
    const raw=get(PRE+id);cur=id;if(!quiet)st.damaged=false;s=fresh();
    if(raw)try{s=validate(JSON.parse(raw))}catch{if(!quiet){st.damaged=true;try{box.setItem(PRE+id+'.damaged',raw)}catch{}}}
  }
  const has=id=>list.list.some(p=>p.id===id);
  const free=(name,own)=>{const used=n=>list.list.some(p=>p!==own&&p.name.toLowerCase()===n.toLowerCase());let n=name,i=2;while(used(n))n=`${name.slice(0,26)} ${i++}`;return n};

  list=readList();listed=!!list;
  if(list)load(has(list.last)?list.last:list.list[0].id);
  else{
    const ids=get(LIST)?found():[],raw=get(OLD);
    list=first();
    if(ids.length){list.list=ids.map((id,i)=>({id,name:i?`Profile ${i+1}`:'Me',...(!i&&raw?{old:true}:{})}));list.last=ids[0];tryList();load(ids[0])}
    else if(raw){ // first start after version 1.0
      list.list[0].old=true;cur='p1';
      try{box.setItem(PRE+'p1',raw);saveList();load('p1')}
      catch{st.saveFailed=true;try{s=validate(JSON.parse(raw))}catch{st.damaged=true;s=fresh()}}
    }else load('p1');
  }
  return Object.assign(st,{
    get:()=>s,
    profiles:()=>list.list.map(({id,name})=>({id,name})),
    current:()=>{const p=list.list.find(x=>x.id===cur);return {id:p.id,name:p.name}},
    update(f){f(s);save()},
    replace(n){s=validate(n);save()},
    reload(){
      const l=readList();if(!l){if(!get(LIST)&&listed){list=first();listed=false;load('p1',true)}return}
      list=l;listed=true;load(has(cur)?cur:has(l.last)?l.last:l.list[0].id,true);
    },
    switchTo(id){if(!has(id)||id===cur)return;list.last=id;tryList();load(id)},
    rename(id,name){const n=cleanName(name),p=list.list.find(x=>x.id===id);if(!n||!p)return;p.name=free(n,p);tryList()},
    add(name,data){
      if(!listed)save();
      let n=1;while(has('p'+n)||get(PRE+'p'+n))n++;
      const id='p'+n;list.list.push({id,name:free(cleanName(name)||`Profile ${n}`)});list.last=id;
      cur=id;st.damaged=false;s=data?validate(data):fresh();listed=false;save();return id;
    },
    remove(id){
      const p=list.list.find(x=>x.id===id);if(!p)return;
      list.list=list.list.filter(x=>x!==p);
      if(!list.list.length)list=first();
      if(cur===id||!has(list.last))list.last=list.list[0].id;
      tryList();drop(PRE+id);drop(PRE+id+'.damaged');if(p.old){drop(OLD);drop(OLD+'.damaged')}
      if(cur===id)load(list.last);
    },
    clear(){this.remove(cur)}
  });
}
