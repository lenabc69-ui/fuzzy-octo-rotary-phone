// The figures shown after a session, on a saved entry and in the overview.
import {html,choose,on} from './dom.js';
import {S,map,ui,today,redraw,addDays} from './ctx.js';
import {barChart,curve} from './charts.js';
import {mondayOf,niceDate,MONTH_NAMES} from '../engine/dates.js';
import {kcalOf,kgOf,numbers,totals,lastMonths,yearMonths,yearsLogged,sameDays,DEFAULT_KG} from '../engine/stats.js';
const big=n=>String(n).replace(/\B(?=(\d{3})+$)/g,'\u202f');
export const lasted=min=>min<60?`${min} min`:`${Math.floor(min/60)} h${min%60?` ${String(min%60).padStart(2,'0')}`:''}`;
const secs=s=>s<60?`${s} s`:`${Math.floor(s/60)} min${s%60?` ${s%60} s`:''}`;
export const showsKcal=()=>S().settings.kcal!==false;
export const kcalText=n=>showsKcal()&&n>0?`about ${big(n)} kcal`:'';
const tiles=rows=>html`<dl class="stats">${rows.filter(Boolean).map(([k,v])=>html`<div><dt>${k}</dt><dd>${v}</dd></div>`)}</dl>`;
const work=n=>[n.sets>0&&['Sets',big(n.sets)],n.reps>0&&['Reps',big(n.reps)],n.held>0&&['Time held',secs(n.held)]];

export function sessionStats(l){
  const n=numbers(l,map());
  return tiles([['Time',lasted(l.minutes||0)],showsKcal()&&['Calories, about',`${big(kcalOf(l,kgOf(S().settings)))} kcal`],...work(n),!n.sets&&l.moves>1&&['Moves',l.moves]]);
}
export function periodStats(from,to){
  const s=S(),t=totals(s.logs,map(),kgOf(s.settings),from,to);
  return tiles([['Entries',big(t.n)],['Time',lasted(t.min)],showsKcal()&&['Calories, about',`${big(t.kcal)} kcal`],...work(t)]);
}
export const sumOf=(from,to)=>totals(S().logs,map(),kgOf(S().settings),from,to);
export const kcalNote=()=>{const s=S().settings,own=kgOf(s)===s.kg;return showsKcal()&&html`<p class="mut">Calories are an estimate${own?'':` for ${DEFAULT_KG} kg`}. <a href="#/settings">${own?'Change your weight':'Use my weight'}</a></p>`};

// How it moves over time: by week, by month, or one year beside another.
const SAY={min:lasted,kcal:n=>`${big(n)} kcal`,n:n=>`${n} ${n===1?'entry':'entries'}`};
const NAME={week:['This week so far','Last week, same days'],month:['This month so far','Last month, same days'],year:['This year so far','Last year, same days']};
export function progression(){
  const s=S(),t=today(),m=map(),kg=kgOf(s.settings),logs=s.logs.filter(l=>l.date<=t),kc=showsKcal(),by=ui.over||'week',what=ui.what==='kcal'&&!kc?'min':ui.what||'min',say=SAY[what];
  const y=Number(t.slice(0,4)),olds=yearsLogged(logs).filter(q=>q<y),old=olds.includes(ui.old)?ui.old:olds[0];
  const cols=[['min','Time'],...(kc?[['kcal','kcal']]:[]),['n','Entries']],cell=(q,k)=>!q?'–':k==='min'?lasted(q.min):big(q[k]);
  const name=d=>MONTH_NAMES[Number(d.slice(5,7))-1],same=sameDays(logs,m,kg,by,t);let chart,rows,head;
  if(by==='week'){
    const w=Array.from({length:8},(_,i)=>{const d=addDays(mondayOf(t),7*(i-7));return {d,t:totals(logs,m,kg,d,addDays(d,7))}});
    chart=barChart(w.map(q=>({d:q.d,v:q.t[what]})),'weeks',{min:'min',kcal:'kcal',n:''}[what]);head='Week of';rows=w.map(q=>[niceDate(q.d),q.t]);
  }else if(by==='month'){
    const r=lastMonths(logs,m,kg,t);
    chart=curve(r.map(q=>({label:name(q.d).slice(0,3),long:`${name(q.d)} ${q.d.slice(0,4)}`,a:q.t&&q.t[what]})),'months',say);head='Month';rows=r.filter(q=>q.t).map(q=>[`${name(q.d)} ${q.d.slice(0,4)}`,q.t]);
  }else{
    const a=yearMonths(logs,m,kg,y,t),b=old&&yearMonths(logs,m,kg,old,t);
    chart=curve(a.map((q,i)=>({label:name(q.d).slice(0,3),long:name(q.d),a:q.t&&q.t[what],b:b&&b[i].t?b[i].t[what]:null})),'years',say,old?[y,old]:null);
    head='Year';rows=[y,...olds].reverse().map(q=>[q,totals(logs,m,kg,`${q}-01-01`,`${q+1}-01-01`)]);
  }
  return html`<section class="card gap3"><h2>Progression</h2>${choose('Show','stWhat',[['min','Time'],...(kc?[['kcal','Calories']]:[]),['n','Entries']],what)}${choose('Compare','stOver',[['week','Weeks'],['month','Months'],['year','Years']],by)}
  ${by==='year'&&olds.length>1&&choose('With','stOld',olds.map(q=>[q,q]),old)}${chart}
  ${tiles([[NAME[by][0],say(same.now[what])],same.before&&[NAME[by][1],say(same.before[what])]])}
  ${by==='year'&&!old&&html`<p class="mut">Next year, this year will appear beside it.</p>`}
  <details><summary>Show as a table</summary><table><thead><tr><th>${head}</th>${cols.map(c=>html`<th class="n">${c[1]}</th>`)}</tr></thead><tbody>${rows.map(([k,q])=>html`<tr><td>${k}</td>${cols.map(c=>html`<td class="n">${cell(q,c[0])}</td>`)}</tr>`)}</tbody></table></details></section>`;
}
on({stWhat:e=>{ui.what=e.v;redraw()},stOver:e=>{ui.over=e.v;redraw()},stOld:e=>{ui.old=Number(e.v);redraw()}});
