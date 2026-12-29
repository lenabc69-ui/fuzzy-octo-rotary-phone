// Reading a training plan out of a PDF, tested on lines of text.
import {test,eq,ok} from './harness.js';
import {readPlan,doseOf,planToShare,likeOf} from '../app/js/engine/pdfplan.js';
import {linesOf} from '../app/js/engine/pdflines.js';
import {known} from '../app/js/content/names.js';
import {MOVES} from '../app/js/content/moves.js';
import {EXERCISES} from '../app/js/content/exercises.js';
import {readShare} from '../app/js/engine/share.js';
import {buildSession} from '../app/js/engine/session.js';
import {exerciseMap} from '../app/js/content/exercises.js';
import {fresh,validate} from '../app/js/store.js';
let id=0;const newId=()=>'t'+(++id);
// "20|Title" is a line with letters of size 20. Cells are split by " | " and stand at fixed places.
const page=t=>{let y=800;return t.trim().split('\n').map(l=>{const m=/^(\d+)\|(.*)$/.exec(l),h=m?Number(m[1]):10,cells=(m?m[2]:l).split(' | ').map((c,i)=>({x:50+i*110,t:c.trim(),parts:[[50+i*110,c.trim()]]})).filter(c=>c.t);y-=m?30:l.startsWith('  ')?13:22;return {y,h,cells}}).filter(l=>l.cells.length)};
const d=t=>{const {sets,lo,hi,unit,rest,side,kg}=doseOf(t);return [sets,lo,hi,unit,rest,!!side,kg]};
const short=s=>s.rows.map(r=>`${r.name}: ${r.sets}x${r.lo}-${r.hi} ${r.unit} ${r.rest}`);

test('amounts in English and French',()=>{
  eq(d('3 x 10'),[3,10,10,'reps',undefined,false,undefined]);eq(d('3×8–12, 60 s rest'),[3,8,12,'reps',60,false,undefined]);eq(d('4 sets of 10 to 12'),[4,10,12,'reps',undefined,false,undefined]);
  eq(d('3 séries de 8 à 10, repos 1 min 30'),[3,8,10,'reps',90,false,undefined]);eq(d('2 x 30 s / côté'),[2,30,30,'s',undefined,true,undefined]);eq(d('45 sec'),[undefined,45,45,'s',undefined,false,undefined]);
  eq(d('2 min'),[undefined,120,120,'s',undefined,false,undefined]);eq(d('x 15'),[undefined,15,15,'reps',undefined,false,undefined]);eq(d('12 répétitions'),[undefined,12,12,'reps',undefined,false,undefined]);
  eq(d('3 x 10 each side 12 kg'),[3,10,10,'reps',undefined,true,12]);eq(d('1:30'),[undefined,90,90,'s',undefined,false,undefined]);eq(d('Bascules 90/90 × 6'),[undefined,6,6,'reps',undefined,false,undefined]);eq(d('Breathe calmly'),[undefined,undefined,undefined,undefined,undefined,false,undefined])});
test('exercise names in both languages find a drawing',()=>{for(const [n,k] of [['Pompes','pushups'],['Push-ups','pushups'],['Fentes marchées','wlunge'],['Goblet squat','goblet'],['Squats sautés','sqjump'],['Soulevé de terre roumain','rdl'],['Chien tête en bas','downdog'],['Posture de l’enfant','child'],['Gainage latéral','sideplank'],['Planche','plank'],['Swing kettlebell','swing'],['Pont fessier','bridge'],['L-sit sur blocs','e:lsit'],['Shoulder press','press'],['Something else',null]])eq(known(n),k,n)});
test('every name leads to a movement that exists',()=>{for(const w of 'handstand l-sit pike push,wall push,thruster,halo,burpee,skater,boat,cobra,camel,wheel pose,swan,the saw,savasana,breathing,shadow box,walk,jog,superman,y-raise,renegade,step-up,copenhagen,pull-up,face pull,ab wheel,cable row,straight arm pull'.split(',')){const k=known(w);ok(k&&(k.startsWith('e:')?EXERCISES.some(e=>e.id===k.slice(2)):MOVES[k]),w+' '+k);ok(likeOf(w).like,w)}});

const LIST=[page(`20|My strength plan
An 8 weeks plan for home.
14|Monday - Upper body
Warm-up
- Shoulder circles 30 s
- Cat-cow x 8
Main part
- Push-ups 3 x 8-12, 60 s rest
- Dumbbell row 3 x 10 each side
- Plank 45 s
Total: about 25 min, rest when you need it.
14|Wednesday - Legs
1. Goblet squat 4 x 8 12 kg
2. Reverse lunges 3 x 10 per leg
3. Glute bridge 3 x 15
Cool-down
- Hamstring stretch 2 x 30 s per side
14|Friday: rest day
Go for a walk, 30 min.`)];
test('an English list',()=>{const p=readPlan(LIST);eq([p.name,p.weeks,p.sessions.length],['My strength plan',8,2]);eq(p.sessions.map(s=>[s.name,s.day]),[['Monday - Upper body',0],['Wednesday - Legs',2]]);
  eq(short(p.sessions[0]),['Shoulder circles: 1x30-30 s 60','Cat-cow: 1x8-8 reps 60','Push-ups: 3x8-12 reps 60','Dumbbell row: 3x10-10 reps 60','Plank: 1x45-45 s 60']);eq(p.sessions[0].rows.map(r=>r.part),['warm','warm','main','main','main']);
  eq(p.sessions[1].rows.map(r=>[r.name,r.sets,r.kg,r.side,r.part]),[['Goblet squat',4,12,false,'main'],['Reverse lunges',3,null,true,'main'],['Glute bridge',3,null,false,'main'],['Hamstring stretch',2,null,true,'cool']]);ok(p.sessions.every(s=>s.rows.every(r=>r.sure)))});
const TABLE=[page(`18|Programme force — 6 semaines
14|Séance A — Haut du corps (lundi)
Bloc | Exercice | Séries × volume | Repos
Échauffement | Poignets 60 s → pompes scapulaires × 10 | 1 tour | 
Bloc 1 | A1 Pompes pike, | 3 × 5– | 40 s
   | pieds au sol | 8 | 
 | A2 Tirage vertical | 3 × 10–15 | 1 min
14|Séance B — Bas du corps (jeudi)
Bloc | Exercice | Séries × volume | Repos
Échauffement | Identique à la séance A | | 
Bloc 1 | Fentes arrière | 3 × 10 / côté | 45 s
Retour au calme | Étirement mollet | 2 × 30 s / côté | `)];
test('a French table with wrapped cells, chains and "same as session A"',()=>{const p=readPlan(TABLE);eq([p.name,p.weeks],['Programme force',6]);eq(p.sessions.map(s=>[s.name,s.day]),[['Séance A - Haut du corps',0],['Séance B - Bas du corps',3]]);
  eq(short(p.sessions[0]),['Poignets: 1x60-60 s 60','Pompes scapulaires: 1x10-10 reps 60','Pompes pike, pieds au sol: 3x5-8 reps 40','Tirage vertical: 3x10-15 reps 60']);eq(p.sessions[0].rows.map(r=>r.group),['','','A','A']);
  eq(p.sessions[1].rows.map(r=>[r.name,r.part,r.side]),[['Poignets','warm',false],['Pompes scapulaires','warm',false],['Fentes arrière','main',true],['Étirement mollet','cool',true]])});
test('separate columns for sets, reps and rest',()=>{const p=readPlan([page(`16|Workout 1
Exercise | Sets | Reps | Rest
Squats | 4 | 12 | 90 s
Bench press | 3 | 8-10 | 2 min
Plank | 3 | 40 s | 30 s`)]);eq(short(p.sessions[0]),['Squats: 4x12-12 reps 90','Bench press: 3x8-10 reps 120','Plank: 3x40-40 s 30'])});
test('a plan that changes every week gives week 1 and says so',()=>{const p=readPlan([page(`14|Week 1\n14|Day 1\nSquats 3 x 10\n14|Day 2\nPush-ups 3 x 8\n14|Week 2\n14|Day 1\nSquats 4 x 10\n14|Day 2\nPush-ups 4 x 8`)]);eq(p.laterWeeks,true);eq(p.sessions.map(short),[['Squats: 3x10-10 reps 60'],['Push-ups: 3x8-8 reps 60']])});
test('unclear lines are kept but marked',()=>{const r=readPlan([page(`14|Session A\n- Zorblax 3 x 10\n- Squats 3 x 10`)]).sessions[0].rows;eq(r.map(x=>x.sure),[false,true])});
test('nonsense, an essay and an empty file give no sessions',()=>{eq(readPlan([]).empty,true);eq(readPlan([[],[]]).empty,true);eq(readPlan([page(`20|The history of Rome\nIn 45 BC the calendar changed, and 30 min later nobody remembered.\nChapter 2 covers the years 100 to 200.`)]).sessions,[]);eq(readPlan([page('%%% ### |||\n<script>alert(1)</script>\n١٢٣ 𝔘')]).sessions,[])});
test('at most seven sessions, forty rows each',()=>{const p=readPlan([page(Array.from({length:9},(_,i)=>`14|Session ${i+1}\n${Array.from({length:60},()=>'- Squats 3 x 10').join('\n')}`).join('\n'))]);eq([p.sessions.length,p.dropped,p.sessions[0].rows.length],[7,2,40]);eq(new Set(p.sessions.map(s=>s.day)).size,7)});
test('headers and page numbers repeated on each page are ignored',()=>{const p=readPlan([1,2,3].map(n=>page(`My plan squats 3 x 10\n14|Session ${n}\n- Push-ups 3 x 1${n}\nPage ${n} of 3`)));eq(p.sessions.map(s=>s.rows.length),[1,1,1])});
test('a read plan becomes a program that can be trained and backed up',()=>{for(const src of [LIST,TABLE]){const plan=readPlan(src),r=readShare(planToShare({...plan,weeks:plan.weeks||4}),newId),s=fresh();s.programs.push(r.item);s.exercises.push(...r.exercises);validate(JSON.parse(JSON.stringify(s)));
  for(const x of r.item.sessions){const b=buildSession(r.item,x.id,{map:exerciseMap(r.exercises),levels:{},history:()=>[]});ok(b.items.length>=4,x.name);const sets=b.items.filter(i=>i.t==='set');ok(sets.length,x.name)}}
  const r=readShare(planToShare({...readPlan(TABLE)}),newId),pike=r.exercises.find(e=>e.name.startsWith('Pompes pike'));eq([pike.steps[0].lo,pike.steps[0].hi,pike.like],[5,8,MOVES.pikepush.title]);eq(r.item.sessions[0].blocks.map(b=>b.kind),['warm','super'])});
test('loose pieces of text become lines and cells',()=>{const i=(str,x,y,width,h=10)=>({str,width,transform:[h,0,0,h,x,y]});eq(linesOf([i('10',210,700,12),i('Squ',50,700,18),i('ats',68,700.4,14),i('3 x',160,700,16),i('Plank',50,680,30),i(' ',90,680,3)]).map(l=>l.cells.map(c=>c.t)),[['Squats','3 x','10'],['Plank']]);eq(linesOf([{str:'x'},{}]),[])});
test('a plan without a title is not named after its first exercise',()=>{const p=readPlan([page('- Squats 3 x 10\n- Lunges 3 x 8')]);eq(p.name,'My plan');eq(p.sessions[0].rows.length,2)});
