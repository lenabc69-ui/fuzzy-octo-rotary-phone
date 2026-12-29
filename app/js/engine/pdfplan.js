// Reads a training plan out of the lines of a PDF, in English or French. Pure: it gets lines and gives back sessions.
// Whatever it is not certain about is marked, so the person can check it before anything is saved.
import {known,plain} from '../content/names.js';
import {MOVES} from '../content/moves.js';
import {EXERCISES} from '../content/exercises.js';
const DAYS=['lundi|monday|mon','mardi|tuesday|tue','mercredi|wednesday|wed','jeudi|thursday|thu','vendredi|friday|fri','samedi|saturday|sat','dimanche|sunday|sun'].map(w=>new RegExp(`(^|[^a-z])(${w})s?(?![a-z])`));
const dayOf=t=>{const p=plain(t),i=DAYS.findIndex(r=>r.test(p));return i<0?null:i};
const clean=t=>String(t||'').replace(/[×✕✖∗]/g,'x').replace(/[‐‑‒–—−]/g,'-').replace(/[’‘]/g,"'").replace(/\s+/g,' ').replace(/([a-zà-ÿ])- (?=[a-zà-ÿ])/gi,'$1-').replace(/(\d)- (?=\d)/g,'$1-').trim();
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));

// Amounts
const U={s:'(?:s|sec|secs|secondes?|seconds?|"|\'\')(?![a-z])',m:'(?:min|mins|minutes?|mn|\')(?![a-z])'};
const N='(\\d{1,3})(?:\\s*(?:-|a|à|to|/)\\s*(\\d{1,3}))?',re=t=>new RegExp(t,'i');
const SETS=re(`(?:^|[^\\d/.,])([1-9]|10)\\s*(?:x|sets?\\s*(?:of|x)|s[ée]ries?\\s*(?:de|x))\\s*${N}\\s*(${U.s}|${U.m})?`);
const CLOCK=/(?:^|[^\d:])(\d{1,2}):([0-5]\d)(?![\d:])/,SECS=re(`${N}\\s*(${U.s}|${U.m})`),REPS=re(`(?:x\\s*${N}|${N}\\s*(?:reps?|r[ée]p(?:s|\\.|[ée]titions?)?|repetitions?|fois|times|tours?|rounds?)(?![a-z]))`);
const REST=re(`(?:repos|rest|r[ée]cup(?:[ée]ration)?|pause)\\s*(?:de|of|:|=)?\\s*${N}\\s*(${U.s}|${U.m})?|${N}\\s*(${U.s}|${U.m})\\s*(?:de\\s+|of\\s+)?(?:repos|rest|r[ée]cup)`);
const SIDE=/(?:\/|par|per|each|chaque|de chaque)\s*(?:c[oô]t[ée]|side|leg|arm|jambe|bras)|each side|chaque c[oô]t[ée]|c[oô]t[ée]s?\b|(?:^|\s)(?:e\/s|p\/s)\b/i;
const KG=/(?:\d{1,3}\s*-\s*(?=\d+\s*k))?(\d{1,3}(?:[.,]\d)?)\s*(?:kg|kgs|kilos?)(?![a-z])/i;
const inSec=(n,u)=>/^(?:min|mn|m|'(?!'))/i.test(u||'')?n*60:n;
// "3 x 8-12, 60 s rest" -> {sets,lo,hi,unit,rest,side,kg}, plus the text without those numbers.
export function doseOf(text){
  let t=clean(text).replace(/(\d{1,2})\s*min(?:utes?)?\s*([1-5]\d)(?:\s*(?:s|sec|secondes|seconds))?(?!\s*[a-z\d])/gi,(_,a,b)=>`${a*60+Number(b)} s`);const d={};let m;
  if(m=REST.exec(t)){const n=Number(m[1]||m[4]),u=m[3]||m[6];d.rest=clamp(inSec(n,u||(n<=5?'min':'s')),0,300);t=t.replace(m[0],' ')}
  if(m=KG.exec(t)){d.kg=Math.round(Number(m[1].replace(',','.')));t=t.replace(m[0],' ')}
  if(SIDE.test(t)){d.side=true;t=t.replace(SIDE,' ')}
  if(m=SETS.exec(t)){const a=Number(m[2]),b=Number(m[3]||m[2]);d.sets=clamp(Number(m[1]),1,10);if(m[4]){d.unit='s';d.lo=inSec(a,m[4]);d.hi=inSec(b,m[4])}else{d.unit='reps';d.lo=a;d.hi=b}t=t.replace(m[0],' ')}
  else if(m=SECS.exec(t)){d.unit='s';d.lo=inSec(Number(m[1]),m[3]);d.hi=inSec(Number(m[2]||m[1]),m[3]);t=t.replace(m[0],' ')}
  else if(m=REPS.exec(t)){d.unit='reps';d.lo=Number(m[1]||m[3]);d.hi=Number(m[2]||m[4]||d.lo);t=t.replace(m[0],' ')}
  else if(m=CLOCK.exec(t)){d.unit='s';d.lo=d.hi=Number(m[1])*60+Number(m[2]);t=t.replace(m[0],' ')}
  if(d.lo!=null){d.lo=clamp(d.lo,1,5400);d.hi=clamp(Math.max(d.lo,d.hi),1,5400);if(d.unit==='reps'&&d.hi>100)delete d.lo,delete d.hi,delete d.unit}
  return {...d,rest:d.rest,left:t};
}
const CODE=/^\s*(?:[-•*–▪●○·✓☐□]+\s*|\(?\d{1,2}[.)]\s+|([A-F])\s?\d{1,2}\s*[.):\-]?\s+|([A-F])[.)]\s+)/;
const nameOf=t=>{let s=clean(t).replace(CODE,'').replace(/\(\s*[,;:]*\s*\)/g,'').replace(/^(?:puis|then|et|and)\s+/i,'').replace(/\s+([,;:.)])/g,'$1').replace(/^[\s,;:.\-+/|x@]+|[\s,;:.\-+/|(@]+$/g,'').replace(/\s+/g,' ');
  if((s.match(/\(/g)||[]).length>(s.match(/\)/g)||[]).length)s+=')';return s?s[0].toUpperCase()+s.slice(1):''};
// Long names lose what stands in brackets, then whole words at the end.
const brief=(t,n)=>{if(t.length>n)t=t.replace(/\s*\([^)]*\)?/g,'').trim();if(t.length<=n)return t;t=t.slice(0,n+1);return t.slice(0,Math.max(t.lastIndexOf(' '),20)).replace(/[\s,;:\-(]+$/,'')};
const LETTER=/[a-zà-ÿ]{3}/i;

// Tables
const HEAD=[['ex',/^(exercices?|exercises?|mouvements?|movements?|nom|name|postures?|poses?|asanas?|etirements?|stretch(es)?|activity|activite)\b/],['dose',/^(series? (x|et|\/)|sets? (x|and|&|\/)|volume|dose|duree|duration|temps(?! de repos)|time|prescription|series\/)/],['sets',/^(series?|sets?|tours|rounds)$/],['reps',/^(reps?\.?|repetitions?|nb|nombre)\b/],['rest',/^(repos|rest|recup|temps de repos|pause)/],['part',/^(blocs?|block|partie|part|section)\b/],['day',/^(jours?|days?)$/],['kg',/^(charge|poids|weight|load|kg)\b/]];
const headOf=line=>{
  const cols=line.cells.map(c=>{const p=plain(clean(c.t)),h=HEAD.find(([,r])=>r.test(p));return {x:c.x,k:h?h[0]:'other'}}),has=k=>cols.some(c=>c.k===k);
  if(line.cells.length>1&&line.cells.every(c=>c.t.length<32&&!/^\d/.test(c.t))){
    if(has('ex')&&(has('dose')||has('sets')||has('reps')))return {cols,good:true};
    if(cols.filter(c=>c.k!=='other').length&&line.cells.length>2&&line.cells.every(c=>c.t.length<26))return {cols,good:false};
  }
  return null;
};
const colOf=(cols,x)=>{let i=0;for(let n=0;n<cols.length;n++)if(cols[n].x<=x+5)i=n;return i};
const WARM=/echauffement|warm|activation|preparation|mobility|mobilite/,COOL=/retour au calme|cool|stretch|etirement|relax|souplesse/;
const partOf=t=>{const p=plain(t);return COOL.test(p)?'cool':WARM.test(p)?'warm':'main'};

// Headings
const STRONG=/^(seances?|sessions?|workouts?|entrainements?|jour|day|circuit|seance|e\d|upper|lower|push|pull|legs?|full[ -]?body|haut du corps|bas du corps|corps entier|wod)\b/;
const WEEK=/^(semaine|week|sem\.?|wk)\s*(\d{1,2})\b/,SUB=/^(echauffement|warm|bloc|block|circuit|superset|superserie|finisher|retour|cool|etirement|stretch|main|partie|corps de|gainage|core|abs)/;
export function readPlan(pages){
  const lines=[],count={};
  // The same words on many pages are a header or footer. Only at the very top or bottom may their numbers differ.
  const keyOf=(p,i)=>{const t=p[i].cells.map(c=>c.t).join(' '),q=plain(t);return (i===0||i===p.length-1)&&!STRONG.test(q)&&!WEEK.test(q)&&dayOf(t)==null?t.replace(/\d+/g,'#'):t};
  pages.forEach((p,pi)=>p.forEach((l,i)=>{(count[keyOf(p,i)]??=new Set).add(pi)}));
  const often=k=>pages.length>2&&count[k].size>=Math.max(3,pages.length*.4);
  pages.forEach((p,pi)=>p.forEach((l,i)=>{const text=l.cells.map(c=>c.t).join(' '),k=keyOf(p,i),head=headOf(l);if(often(k)&&!head||/^(page\s*)?\d+\s*(of|sur|\/)\s*\d+$|^page \d+$/i.test(text.trim()))return;lines.push({...l,text,p:pi,head})}));
  if(!lines.length)return {name:'',weeks:null,sessions:[],empty:true,dropped:0,laterWeeks:false};
  const sizes=lines.map(l=>l.h).sort((a,b)=>a-b),body=sizes[Math.floor(sizes.length/2)];
  // The biggest words on the first page are the title.
  const first=pages[0]||[],big=Math.max(...first.map(l=>l.h),0),title=clean(first.filter(l=>l.h>=big-.5&&!doseOf(l.cells.map(c=>c.t).join(' ')).sets).slice(0,3).map(l=>l.cells.map(c=>c.t).join(' ')).join(' ')).slice(0,60);
  const wk=/(\d{1,2})\s*[- ]?\s*(semaines|weeks|week)\b/i.exec(lines.slice(0,80).map(l=>l.text).join(' '));
  const sessions=[];let cur=null,table=null,row=null,last=null,part='main',week=1,later=false,pending=null;
  const open=(name,strong,h,day)=>{cur={name:brief(nameOf(name.replace(/\([^)]*\)?\s*$/,'')),60)||'Session',strong,h,day:day??null,rows:[],lists:[]};sessions.push(cur);part='main'};
  const need=()=>{if(!cur)open(pending||title||'Session',false,0,pending?dayOf(pending):null);return cur};
  const flush=()=>{if(row){const r=row;row=null;need().rows.push(...rowsFrom(r))}};
  for(const l of lines){
    const fresh=last&&last.p===l.p?last.y-l.y:Infinity;last=l;
    if(l.head){flush();table=l.head.good?{cols:l.head.cols,h:l.h,first:true}:{skip:true,x:l.cells[0].x};continue}
    const p=plain(l.text),one=l.cells.length===1,short=l.text.length<=90&&one&&!/[=→]/.test(l.text),dose=doseOf(l.text);
    const wm=WEEK.exec(p);if(wm&&short&&p.length<40&&dose.sets==null){flush();table=null;week=Number(wm[2]);if(week>1)later=true;if(week>1)cur=null;continue}
    const isHead=short&&(l.h>body*1.12||STRONG.test(p)||dayOf(l.text)!=null&&p.split(' ').length<=6)&&dose.sets==null&&!/^[-•*]/.test(l.text)&&!(table&&!table.skip&&l.h<=body*1.05&&fresh<l.h*1.7);
    if(isHead){
      const strong=STRONG.test(p)||dayOf(l.text)!=null,sub=SUB.test(p)&&dayOf(l.text)==null&&!/^(seance|session|workout|jour|day)/.test(p);
      flush();table=null;
      if(sub&&cur){part=partOf(l.text);continue}
      if(strong){if(week>1){cur={rows:[],lists:[],off:true};continue}if(/repos|rest day|\boff\b/.test(p)&&p.length<40){cur={rows:[],lists:[],off:true};continue}open(l.text,true,l.h,dayOf(l.text));continue}
      if(cur&&cur.strong&&l.h<cur.h-.4)continue; // a small title inside the session
      if(cur?.strong&&l.h>=cur.h-.4)cur=null;
      pending=l.text;if(cur&&!cur.strong)cur=null;continue;
    }
    if(week>1)continue;
    if(table?.skip){if(l.cells.length>1||fresh<l.h*2.6)continue;table=null}
    if(table){
      if(one&&l.cells[0].x<=table.cols[0].x-3&&l.h>=table.h*1.15){flush();table=null}
      else{
        const got=table.cols.map(()=>'');for(const c of l.cells)for(const [x,t] of c.parts||[[c.x,c.t]]){const i=colOf(table.cols,x);got[i]+=(got[i]?' ':'')+t}
        const by=k=>clean(table.cols.map((c,i)=>c.k===k?got[i]:'').filter(Boolean).join(' '));
        const now={ex:by('ex'),dose:by('dose'),sets:by('sets'),reps:by('reps'),rest:by('rest'),part:by('part'),kg:by('kg'),day:by('day')};
        if(table.first&&!now.ex&&!/\d/.test(now.dose+now.sets+now.reps)){continue} // second line of the header
        const done=row&&/\d/.test(row.dose+row.reps)&&!/[-x+/]$/.test(row.dose.trim()),starts=!row||fresh>l.h*1.75||now.ex&&done&&/\d/.test(now.dose+now.reps);
        // A block name stands once, next to its first exercise.
        if(starts){flush();if(now.part)part=now.part;row={...now,part}}
        else{for(const k of ['ex','dose','sets','reps','rest','kg'])if(now[k])row[k]+=(row[k]?' ':'')+now[k];if(now.part){part=part+' '+now.part;row.part=part}}
        table.first=false;continue;
      }
    }
    // A plain list: "Squats 3 x 10", "3 x 10 squats", "- Plank 45 s"
    if(cur?.off)continue;
    const listed=CODE.test(l.text)||l.cells.length>1,words=nameOf(dose.left).split(' ').length;
    if(dose.lo!=null&&!/[=≈]/.test(l.text)&&LETTER.test(nameOf(dose.left))&&words<=(listed?14:9)&&(dose.sets||listed||known(dose.left))&&!/^(calcul|total|note|nb|tip|conseil)/.test(p))need().lists.push(...rowsFrom({ex:l.cells.map(c=>c.t).join(' '),dose:'',sets:'',reps:'',rest:'',part,kg:''}));
    else if(short&&p.length<34&&SUB.test(p))part=partOf(l.text);
    else if(short&&listed&&known(l.text)&&words<=6&&cur)cur.lists.push({...blank(nameOf(l.text)),part:partOf(part),sure:false});
  }
  flush();
  let out=sessions.map(s=>({name:s.name,strong:s.strong,day:s.day,rows:s.rows.length?s.rows:s.lists,table:s.rows.length>0})).filter(s=>s.rows.length);
  if(out.some(s=>s.strong))out=out.filter(s=>s.strong);if(out.some(s=>s.table))out=out.filter(s=>s.table||out.filter(x=>x.table).length<2&&s.strong);
  // "Same as session A" brings that part of session A along.
  for(const s of out)s.rows=s.rows.flatMap(r=>{const m=/(identique|idem|comme|same).*(seance|session|workout|jour|day)\s+([a-g\d])\b/.exec(plain(r.name)),o=m&&out.find(x=>x!==s&&new RegExp(`^(seance|session|workout|jour|day)\\s+${m[3]}\\b`).test(plain(x.name)));return o?o.rows.filter(x=>x.part===r.part).map(x=>({...x})):[r]});
  // The same session again further on, for example under another week: the first one counts.
  const names=new Set;out=out.filter(s=>{const k=plain(s.name);if(names.has(k)&&k!=='session')return false;names.add(k);return true});
  const dropped=Math.max(0,out.length-7);out=out.slice(0,7);
  const used=new Set(out.map(s=>s.day).filter(d=>d!=null)),free=[0,2,4,1,3,5,6].filter(d=>!used.has(d)),seen=new Set;
  for(const s of out)if(s.day==null||seen.has(s.day))s.day=free.shift()??0;else seen.add(s.day);
  return {name:nameOf(title.replace(/[-,:(]*\s*\d+\s*[- ]?\s*(semaines|weeks|week)\b\)?/i,''))||'My plan',weeks:wk?clamp(Number(wk[1]),1,52):null,sessions:out.map(({name,day,rows})=>({name,day,rows:rows.slice(0,40)})),dropped,laterWeeks:later};
}
const blank=name=>({name,sets:1,lo:10,hi:10,unit:'reps',rest:60,side:false,kg:null,part:'main',group:'',sure:true});
// One line of a table can hold several moves: "wrists 60 s → push-ups x 10, then plank 30 s".
function rowsFrom(r){
  const group=(CODE.exec(clean(r.ex))||[])[1]||'',where=partOf(r.part||''),own=doseOf([r.sets&&/^\d+$/.test(r.sets.trim())&&r.reps?`${r.sets} x ${r.reps}`:'',r.dose,r.sets&&!r.reps&&!r.dose?`${r.sets} sets`:'',!r.sets&&r.reps?/[a-z"]/i.test(r.reps)?r.reps:`${r.reps} reps`:'',r.kg&&/\d/.test(r.kg)?(/kg/i.test(r.kg)?r.kg:`${r.kg} kg`):''].filter(Boolean).join(' ')),rest=r.rest?doseOf(`rest ${r.rest}`).rest:undefined;
  const once=/^1\s*(tour|round|x|set|serie)/i.test(plain(r.dose))&&!own.unit||own.unit==='reps'&&own.lo===1&&/tour|round/i.test(r.dose),plainRow=own.lo!=null&&!once;
  const pieces=plainRow?[r.ex]:clean(r.ex).split(/→|->|;|\s\+\s|,?\s+(?:puis|then)\s+/).map(x=>x.trim()).filter(x=>LETTER.test(x));
  return pieces.slice(0,8).map(t=>{
    const d=plainRow?{...doseOf(t),...Object.fromEntries(Object.entries(own).filter(([,v])=>v!=null))}:doseOf(t),name=brief(nameOf(plainRow?t:d.left),60),b=blank(name);
    const side=!!(own.side||d.side),part=/^(etirement|stretch|respiration|breathing)/.test(plain(name))?'cool':where;
    const o={...b,part,group,side,kg:d.kg??null,rest:clamp(rest??d.rest??60,0,300)};
    if(d.lo==null)return {...o,...(r.sets&&/^\d+$/.test(r.sets.trim())?{sets:clamp(Number(r.sets),1,10)}:{}),sure:false};
    return {...o,sets:d.sets||1,lo:d.lo,hi:d.hi,unit:d.unit,sure:!!known(name)};
  }).filter(x=>LETTER.test(x.name));
}

// From the checked rows to a program in the same form as a shared file, so it is cleaned by the same rules.
const BY_ID=Object.fromEntries(EXERCISES.map(e=>[e.id,e]));
// The library exercise with the same drawing gives its instructions.
const TWINS={pushups:'pushup',kneepush:'pushup',tablepush:'pushup',pikepush:'pike',row1:'row',rowboth:'row',swing:'swing',swing1:'swing',rdl1:'rdl',bridge:'glutebridge',hollow:'hollow',deadbug:'deadbug',sideplank:'sideplank',bulgw:'bulgarian',splitsq:'bulgarian',superman:'arch',ytraise:'yt',leglifts:'compression',pistolbox:'pistol'};
export function likeOf(name){
  const k=known(name);if(!k)return {pose:'mountain',like:'',how:[],avoid:[]};
  if(k.startsWith('e:')){const e=BY_ID[k.slice(2)];return {pose:e.pose,like:e.name,how:e.how,avoid:e.avoid}}
  const m=MOVES[k],e=BY_ID[TWINS[k]];return {pose:m.pose,like:m.title,how:e?e.how:[m.note],avoid:e?e.avoid:[]};
}
const secondsOf=r=>r.unit==='s'?Math.round((r.lo+r.hi)/2):Math.round((r.lo+r.hi)/2)*3;
export function planToShare(plan){
  const exercises=[],byKey=new Map;
  const exOf=r=>{
    const key=plain(r.name)+r.unit+r.lo+r.hi+r.side;if(byKey.has(key))return byKey.get(key);
    const id='x'+(exercises.length+1),l=likeOf(r.name);byKey.set(key,id);
    exercises.push({id,name:r.name,like:l.like,pose:l.pose,side:r.side,how:l.how,avoid:l.avoid,steps:[{n:r.kg?`${r.kg} kg`:'As in the plan',lo:Math.min(r.unit==='s'?1800:300,r.lo),hi:Math.min(r.unit==='s'?1800:300,r.hi),unit:r.unit}]});return id;
  };
  const step=r=>{
    const l=likeOf(r.name),sec=clamp(secondsOf(r),5,5400),o={title:r.name,like:l.like,sec,pose:l.pose,note:l.how[0]||'',...(r.unit==='reps'?{reps:clamp(Math.round((r.lo+r.hi)/2),1,100)}:{}),...(r.kg?{kg:r.kg}:{})},both=r.side?[{...o,title:`${r.name}, left`},{...o,title:`${r.name}, right`}]:[o];
    return Array.from({length:Math.min(5,r.sets)},()=>both).flat();
  };
  const sessions=plan.sessions.map((s,i)=>{
    const blocks=[],into=(kind,item,group='')=>{const b=blocks.at(-1);if(b&&b.kind===kind&&(b.group||'')===group)b.items.push(...item);else blocks.push({kind,group,items:[...item]})};
    const rank={warm:0,main:1,cool:2},rows=s.rows.map((r,n)=>[r,n]).sort((a,b)=>rank[a[0].part]-rank[b[0].part]||a[1]-b[1]).map(x=>x[0]),mates=g=>g&&rows.filter(r=>r.group===g&&r.part==='main'&&r.sets>1).length>1;
    for(const r of rows){
      if(r.part!=='main')into(r.part,step(r));
      else if(r.sets>1||r.unit==='reps'&&r.lo>0)into(mates(r.group)&&r.sets>1?'super':'straight',[{ex:exOf(r),sets:r.sets,rest:r.rest}],mates(r.group)&&r.sets>1?r.group:'');
      else into('straight',step(r));
    }
    // An exercise twice in one list would share its sets, so blocks keep it once.
    const seen=new Set;for(const b of blocks)b.items=b.items.filter(x=>!x.ex||!seen.has(x.ex)&&seen.add(x.ex));
    return {id:'ABCDEFG'[i],name:s.name,day:s.day,blocks:blocks.filter(b=>b.items.length).slice(0,20).map(({kind,items})=>({kind,items}))};
  });
  return JSON.stringify({app:'steady-share',v:1,kind:'program',item:{name:plan.name,weeks:plan.weeks,about:'Read from a PDF. Check it against the original.',maxRow:3,sessions},exercises});
}
