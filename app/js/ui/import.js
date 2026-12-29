// A training plan from a PDF. The file is read on this device and never sent anywhere.
import {html,top,fig,icon,choose,stepper,on,onInput,toast,sheet,closeSheet,plural} from './dom.js';
import {S,save,ui,redraw,go,newId} from './ctx.js';
import {linesOf} from '../engine/pdflines.js';
import {readPlan,planToShare,likeOf} from '../engine/pdfplan.js';
import {readShare} from '../engine/share.js';
const MB=20,PAGES=80,WAIT=30000,LIB=new URL('../../vendor/pdfjs/',import.meta.url).href;
const DAY=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'],PART=[['warm','Warm-up'],['main','Main part'],['cool','Cool-down']];
const say=m=>Object.assign(new Error(m),{told:true});

async function linesFrom(file){
  if(file.size>MB*1048576)throw say(`This file is bigger than ${MB} MB. Export only the pages with the sessions and try again.`);
  const data=await file.arrayBuffer();
  if(!/%PDF-/.test(String.fromCharCode(...new Uint8Array(data.slice(0,1024)))))throw say('This is not a PDF.');
  let lib;try{lib=await import(LIB+'pdf.min.js')}catch{throw say('The PDF reader has to be downloaded once. Connect to the internet and try again.')}
  lib.GlobalWorkerOptions.workerSrc=LIB+'pdf.worker.min.js';
  const task=lib.getDocument({data,isEvalSupported:false,disableFontFace:true,useSystemFonts:false});let clock;
  const read=(async()=>{
    const doc=await task.promise;if(doc.numPages>PAGES)throw say(`This PDF has ${doc.numPages} pages. Steady reads up to ${PAGES}: export only the pages with the sessions.`);
    const out=[];for(let n=1;n<=doc.numPages;n++){const page=await doc.getPage(n);out.push(linesOf((await page.getTextContent()).items));page.cleanup()}return out;
  })();
  try{return await Promise.race([read,new Promise((_,no)=>{clock=setTimeout(()=>no(say('Reading this PDF took too long. Try with fewer pages.')),WAIT)})])}
  catch(x){read.catch(()=>{});if(x.told)throw x;if(x?.name==='PasswordException')throw say('This PDF is locked with a password. Save a copy without it, then try again.');throw say('This PDF is damaged, or it is a kind Steady cannot read.')}
  finally{clearTimeout(clock);task.destroy().catch(()=>{})}
}
const amount=r=>`${r.sets>1?`${r.sets} × `:''}${r.lo===r.hi?r.lo:`${r.lo} to ${r.hi}`} ${r.unit==='s'?'s':'reps'}${r.side?', each side':''}${r.kg?`, ${r.kg} kg`:''}${r.part==='main'&&r.sets>1?`, ${r.rest} s rest`:''}`;
const doubts=p=>p.sessions.reduce((a,s)=>a+s.rows.filter(r=>!r.sure).length,0);

export function importPdf(){
  const f=ui.pdf||(ui.pdf={step:'start'}),back=top(f.step==='check'?'Check your plan':'Import a PDF','#/programs');
  if(f.step==='busy')return html`<div class="stack">${back}<section class="card gap3" aria-live="polite"><h2>Reading your plan</h2><p>This takes a few seconds.</p></section></div>`;
  if(f.step!=='check')return html`<div class="stack">${back}
  ${f.error&&html`<section class="card warn gap2" role="alert"><h2>That did not work</h2><p>${f.error} Nothing was changed.</p></section>`}
  <section class="card gap3"><h2>Turn a plan into a program</h2><p>Choose a PDF in English or French. Steady looks for sessions, exercises, sets, reps, seconds and rest. You check everything before it is saved.</p><label class="field">Your PDF<input type="file" accept="application/pdf,.pdf" data-in="pdFile"></label><p class="mut">The file stays on this device.</p></section>
  <section class="card gap2"><h2>What works best</h2><ul><li>One title per session, such as “Session A” or “Monday”.</li><li>One exercise per line or table row, with its amount: “Squats 3 x 10, 60 s rest”.</li><li>Text you can select. A photo or a scan has no text to read.</li></ul></section></div>`;
  const p=f.plan,n=doubts(p),rows=p.sessions.reduce((a,s)=>a+s.rows.length,0);
  return html`<div class="stack">${back}
  <section class="card soft gap2"><p><b>${plural(p.sessions.length,'session')} and ${plural(rows,'exercise')} found.</b> ${n?`${n} marked “Check”: Steady was not sure about ${n===1?'it':'them'}.`:'Look through them once before saving.'}</p>${p.laterWeeks?html`<p>The plan changes from week to week. Steady took week 1, and you can edit the program as you go.</p>`:''}${p.dropped?html`<p>${plural(p.dropped,'more session')} left out: a week has room for seven.</p>`:''}</section>
  <label class="field">Name<input data-in="pdName" maxlength="60" value="${p.name}"></label>
  <div class="card row between"><span>Weeks</span>${stepper('pdWeeks',p.weeks,'Weeks','sm')}</div>
  ${p.sessions.map((s,si)=>html`<section class="card gap3"><label class="field">Session ${'ABCDEFG'[si]}<input data-in="pdS" data-k="${si}" maxlength="60" value="${s.name}"></label><label class="field">Usual day<select data-in="pdDay" data-k="${si}">${DAY.map((d,k)=>html`<option value="${k}" ${k===s.day?html`selected`:''}>${d}</option>`)}</select></label>
   ${PART.map(([k,title])=>s.rows.some(r=>r.part===k)&&html`<div><small class="eyebrow">${title}</small><ul class="list">${s.rows.map((r,ri)=>r.part===k&&html`<li><button class="item" data-act="pdRow" data-k="${si}.${ri}">${fig(likeOf(r.name).pose,'thumb')}<span class="grow"><b>${r.name}</b><small>${amount(r)}</small></span>${r.sure?html`<span class="mut ico">${icon('edit')}</span>`:html`<span class="tag">Check</span>`}</button></li>`)}</ul></div>`)}
   <button class="btn" data-act="pdAdd" data-k="${si}">${icon('plus')}Add an exercise</button>${p.sessions.length>1&&html`<button class="btn plain" data-act="pdRmS" data-k="${si}">Remove session ${'ABCDEFG'[si]}</button>`}</section>`)}
  <button class="btn main big" data-act="pdSave">Save as my program</button><button class="btn wide plain" data-act="pdAgain">Choose another PDF</button></div>`;
}
const at=k=>{const [a,b]=k.split('.').map(Number);return ui.pdf.plan.sessions[a].rows[b]};
function rowSheet(k){
  const r=at(k),by=r.unit==='s'?' s':'';
  sheet(html`<div class="stack"><h2>${r.name||'New exercise'}</h2><label class="field">Name<input data-in="pdRowName" data-k="${k}" maxlength="60" value="${r.name}"></label>
  ${choose('Where?','pdPart',PART,r.part,{k,seg:true})}${choose('Count','pdUnit',[['reps','Reps'],['s','Seconds']],r.unit,{k,seg:true})}
  <div class="row between"><span>Sets</span>${stepper('pdSets',r.sets,'Sets','sm',k)}</div><div class="row between"><span>From</span>${stepper('pdLo',r.lo+by,'From','sm',k)}</div><div class="row between"><span>To</span>${stepper('pdHi',r.hi+by,'To','sm',k)}</div>${r.part==='main'&&html`<div class="row between"><span>Rest</span>${stepper('pdRest',`${r.rest} s`,'Rest in seconds','sm',k)}</div>`}
  ${choose('Sides','pdSide',[['0','Both together'],['1','One, then the other']],r.side?'1':'0',{k,seg:true})}
  <button class="btn danger wide" data-act="pdRm" data-k="${k}">Remove</button><button class="btn main wide" data-act="pdOk" data-k="${k}">Looks right</button></div>`);
}
const lim=(n,a,b)=>Math.max(a,Math.min(b,n)),nudge=(e,f)=>{const r=at(e.k);f(r,Number(e.v));redraw();rowSheet(e.k)};
const step=(r,n,v)=>v+n*(r.unit==='s'?(v+n>60?15:5):1);
on({
  pdAgain:()=>{ui.pdf={step:'start'};redraw()},pdRow:e=>rowSheet(e.k),
  pdWeeks:e=>{ui.pdf.plan.weeks=lim(ui.pdf.plan.weeks+Number(e.v),1,52);redraw()},
  pdPart:e=>{at(e.k).part=e.v;redraw();rowSheet(e.k)},pdSide:e=>{at(e.k).side=e.v==='1';redraw();rowSheet(e.k)},
  pdUnit:e=>nudge({k:e.k,v:0},r=>{if(r.unit===e.v)return;r.unit=e.v;[r.lo,r.hi]=e.v==='s'?[r.lo*3,r.hi*3]:[Math.ceil(r.lo/3),Math.ceil(r.hi/3)]}),
  pdSets:e=>nudge(e,(r,n)=>{r.sets=lim(r.sets+n,1,10)}),pdRest:e=>nudge(e,(r,n)=>{r.rest=lim(r.rest+15*n,0,300)}),
  pdLo:e=>nudge(e,(r,n)=>{r.lo=lim(step(r,n,r.lo),1,r.unit==='s'?(r.sets>1?1800:5400):100);r.hi=Math.max(r.hi,r.lo)}),pdHi:e=>nudge(e,(r,n)=>{r.hi=lim(step(r,n,r.hi),1,r.unit==='s'?(r.sets>1?1800:5400):100);r.lo=Math.min(r.lo,r.hi)}),
  pdOk:e=>{const r=at(e.k);if(!r.name.trim()){toast('Give it a name first');return}r.sure=true;closeSheet();redraw()},
  pdRm:e=>{const [a,b]=e.k.split('.').map(Number);ui.pdf.plan.sessions[a].rows.splice(b,1);closeSheet();redraw()},
  pdRmS:e=>{ui.pdf.plan.sessions.splice(Number(e.k),1);redraw()},
  pdAdd:e=>{const l=ui.pdf.plan.sessions[e.k].rows;l.push({name:'',sets:3,lo:10,hi:10,unit:'reps',rest:60,side:false,kg:null,part:'main',group:'',sure:false});redraw();rowSheet(`${e.k}.${l.length-1}`)},
  pdSave:()=>{
    const p=ui.pdf.plan,plan={...p,name:p.name.trim()||'My plan',sessions:p.sessions.map(s=>({...s,name:s.name.trim()||'Session',rows:s.rows.filter(r=>r.name.trim())})).filter(s=>s.rows.length)};
    if(!plan.sessions.length){toast('There is nothing to save yet');return}
    let r;try{r=readShare(planToShare(plan),newId)}catch{toast('Something in this plan could not be saved. Check the names and amounts.');return}
    save(s=>{s.exercises.push(...r.exercises);s.programs.push(r.item)});ui.pdf=null;toast('Saved to your programs');go('#/edit/'+r.item.id);
  },
});
onInput({
  pdName:e=>{ui.pdf.plan.name=e.value},pdS:e=>{ui.pdf.plan.sessions[e.dataset.k].name=e.value},pdDay:e=>{ui.pdf.plan.sessions[e.dataset.k].day=Number(e.value)},
  pdRowName:(e,ev)=>{at(e.dataset.k).name=e.value;if(ev.type==='change')redraw()},
  pdFile:async(e,ev)=>{
    const file=ev.type==='change'&&e.files[0];if(!file)return;const mine=ui.pdf={step:'busy'};redraw();
    const show=next=>{if(ui.pdf!==mine)return;ui.pdf=next;if(location.hash.startsWith('#/import')){redraw();scrollTo(0,0)}};
    try{
      const plan=readPlan(await linesFrom(file));
      if(plan.empty)throw say('There is no text in this PDF. It is probably a scan or a photo.');
      if(!plan.sessions.length)throw say('Steady found no exercises with sets, reps or seconds in it. You can still build the program by hand.');
      show({step:'check',plan:{...plan,weeks:plan.weeks||4}});
    }catch(x){show({step:'start',error:x.told?x.message:'This PDF could not be read.'})}
  },
});
