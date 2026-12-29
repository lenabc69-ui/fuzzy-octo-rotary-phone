// Starts the app and shows the right screen for the address (#/...).
import {html,$,icon,actions,inputs,on,closeSheet} from './ui/dom.js';
import {S,ui,setDraw,store} from './ui/ctx.js';
import {home,check,welcome} from './ui/home.js';
import {play,after,heartbeat,sleepDraft,watch} from './ui/play.js';
import {quickLog,entry} from './ui/log.js';
import {importPdf} from './ui/import.js';
import {mobility,mobCheck,path,advice} from './ui/body.js';
import {workouts,flow,workout} from './ui/workouts.js';
import {watchUpdates,lookForUpdate} from './ui/update.js';
import {program,session,exercise,exercises,programs,editor,newExercise} from './ui/program.js';
import {plan,progressCheck} from './ui/plans.js';
import {videos} from './ui/videos.js';
import {week} from './ui/week.js';
import {progress} from './ui/progress.js';
import {year} from './ui/year.js';
import {settings,applyTheme} from './ui/settings.js';
import {awake} from './ui/sound.js';
import {goTo} from './ui/going.js';

// To add a section: write a screen function, add it here, and add a tab below if it needs one.
const SCREENS={'':home,check,play,after,log:quickLog,entry,mobility,mobcheck:mobCheck,path,flow,workouts,sports:workouts,workout,advice,program,session,ex:exercise,exercises,programs,import:importPdf,plan,pcheck:progressCheck,edit:editor,week,videos,newex:newExercise,progress,year,settings};
const TABS=[['','Home','home',['check','log','settings','advice','after','year']],['program','Program','plan',['session','programs','import','plan','pcheck','edit','week']],['mobility','Mobility','body',['mobcheck','path']],['workouts','Workouts','moves',['sports','flow','workout','videos']],['progress','Progress','chart',['entry','ex','exercises','newex']]];
const parts=()=>{const [a='',...r]=location.hash.replace(/^#\/?/,'').split('/');return [a,...r.map(x=>{try{return decodeURIComponent(x)}catch{return x}})]};

let shown=null;
function draw(){
  const [name,...args]=parts(),started=S().active||S().firstUse||S().logs.length,first=!started&&name!=='settings'&&name!=='advice';
  const screen=first?welcome:SCREENS[name]||home,app=$('#app'),key=location.hash,same=shown===key;
  if(!same&&shown==='#/play')sleepDraft();
  if(!same){ui.check=ui.mob=ui.brk=ui.week=ui.pcheck=null;if(name!=='log')ui.log=null;if(name!=='program')ui.undo=null}
  if(!name||name==='progress')ui.cal=null;
  const f=document.activeElement,mark=same&&f&&app.contains(f)&&f.dataset?[f.dataset.act||f.dataset.in,f.dataset.k,f.dataset.v]:null,y=scrollY,opened=same?[...app.querySelectorAll('details')].map(d=>d.open):[],slid=same?app.querySelector('.slide')?.scrollLeft:null;
  let out;try{out=screen(...args)}catch(e){console.error(e);out=html`<div class="stack"><h1>Something went wrong</h1><p>Your data is safe. Go back home, and if it happens again, save a backup in Settings.</p><a class="btn main" href="#/">Home</a><a class="btn" href="#/settings">Settings</a></div>`}
  app.innerHTML=out.h;app.classList.toggle('enter',!same);if(shown!==null)app.classList.remove('dawn');
  const bare=first||['play','check','after'].includes(name);document.body.classList.toggle('bare',bare);
  $('#tabs').innerHTML=bare?'':TABS.map(([id,l,i,sub])=>html`<a href="#/${id}" ${id===name||sub.includes(name)?html`aria-current="page"`:''}>${icon(i)}${l}</a>`.h).join('');
  if(slid)app.querySelector('.slide').scrollLeft=slid;
  if(same){app.querySelectorAll('details').forEach((d,i)=>{if(name!=='play'&&opened[i])d.open=true});
    if(mark){const e=[...app.querySelectorAll('[data-act],[data-in]')].find(x=>(x.dataset.act||x.dataset.in)===mark[0]&&x.dataset.k===mark[1]&&x.dataset.v===mark[2]);(e||app).focus({preventScroll:true})}
    scrollTo(0,y)}
  else{closeSheet();scrollTo(0,0);if(shown!==null)app.focus({preventScroll:true})}
  document.title=(app.querySelector('h1,h2')?.textContent||'Steady')+' · Steady';shown=key;awake(name==='play'&&!!S().draft);
}
setDraw(draw);
on({close:()=>closeSheet()});
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b||b.disabled)return;const f=actions[b.dataset.act];if(f)f({k:b.dataset.k,v:b.dataset.v,el:b})});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('svg [data-act]')){e.preventDefault();actions[e.target.dataset.act]({k:e.target.dataset.k,v:e.target.dataset.v})}});
for(const t of ['input','change'])document.addEventListener(t,e=>{const b=e.target.closest('[data-in]');if(b&&inputs[b.dataset.in])inputs[b.dataset.in](b,e)});
$('#sheet').addEventListener('click',e=>{if(e.target===e.currentTarget)closeSheet()});
$('#sheet').addEventListener('close',()=>{if(ui.play&&ui.play.stale){ui.play.stale=false}if(parts()[0]==='play')draw()});
addEventListener('hashchange',()=>{if(shown===null||shown===location.hash)draw();else goTo(draw,shown,location.hash)});
// A picture that cannot load, without internet for example, leaves the drawing underneath.
document.addEventListener('error',e=>{if(e.target.matches&&e.target.matches('.pic img'))e.target.remove()},true);
addEventListener('storage',()=>{store.reload();draw()});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')lookForUpdate();const p=parts()[0]==='play';if(document.visibilityState==='visible'){if(p){sleepDraft();draw()}else if(!$('#sheet').open&&!parts()[0])draw()}});
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',applyTheme);
setInterval(()=>{if(parts()[0]==='play'){heartbeat();watch()}},200);
// Called by start.js once every file of this version is in place.
export function start(reg){watchUpdates(reg);applyTheme();sleepDraft();$('#app').classList.add('dawn');draw()}
