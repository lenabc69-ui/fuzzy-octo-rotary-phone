// Weights, and learning from what was really done.
import {test,eq,ok} from './harness.js';
import * as P from '../app/js/engine/player.js';
import {personal,review,keep,rewrite,nextWorkout} from '../app/js/engine/adapt.js';
import {kgFor,suggestedKg,heavy,base,keyOf,kgLevel} from '../app/js/engine/weight.js';
import {MOVES} from '../app/js/content/moves.js';
import {DISCIPLINES} from '../app/js/content/workouts.js';
import {workoutById} from '../app/js/engine/compose.js';
import {fresh,validate} from '../app/js/store.js';
const S=o=>({...fresh(),...o}),LOG=o=>({date:'2027-01-06',light:'green',effort:5,from:'w-kettlebell-base-1-20',level:1,...o}),did=(title,plan,n,o)=>({title,plan,n,unit:'reps',cap:20,...o});

test('movement names are unique, so a weight always finds its movement',()=>{const t=Object.values(MOVES).map(m=>m.title);eq(t.filter((x,i)=>t.indexOf(x)!==i),[])});
test('every weight movement has a suggestion from 2 to 18 kg that grows with the level',()=>{for(const m of Object.values(MOVES).filter(m=>m.need==='weight')){const l=[1,2,3].map(n=>suggestedKg(m.key,n));ok(l[0]>=2&&l[2]<=18&&l[0]<l[1]&&l[1]<l[2],m.key)}});
test('your own weight counts, and a harder level never falls below an easier one',()=>{eq(kgFor({},'goblet',1),6);eq(kgFor({goblet:{1:12}},'goblet',1),12);eq(kgFor({goblet:{1:12}},'goblet',2),12);eq(kgFor({goblet:{1:5}},'goblet',2),10);eq(kgFor({goblet:{3:40}},'goblet',3),18);eq(kgFor({goblet:{3:9}},'goblet',3),9)});
test('every kettlebell workout says how heavy, and bodyweight ones do not',()=>{for(const d of DISCIPLINES.filter(d=>d.style!=='outside'))for(const t of d.themes)for(const l of [1,2,3])for(const i of personal(workoutById(`w-${d.id}-${t.id}-${l}-20`).items,S(),l))eq(!!i.kg,!!i.main&&heavy(i.title),`${d.id} ${t.id} ${i.title}`)});
test('Tabata starts one level lighter',()=>eq([1,2,3].map(l=>kgLevel(l,'tabata')),[1,1,2]));

const items=[{t:'timed',main:true,title:'Goblet squats',sec:30,reps:10,kg:8,pose:'goblet',note:''},{t:'timed',title:'Rest',sec:20,pose:'stand',note:''},{t:'timed',main:true,title:'Goblet squats',sec:30,reps:10,kg:8,pose:'goblet',note:''},{t:'timed',main:true,title:'Plank',sec:40,pose:'pushup',note:''},{t:'timed',title:'Slow breathing',sec:60,pose:'savasana',note:''}];
const draft=()=>P.startDraft({name:'x',items},{date:'2027-01-06',kind:'sport',level:1,flow:'w-kettlebell-base-1-20'},0);
test('the session notes what was done next to the plan',()=>{const d=draft();P.counted(d,1000,13);P.tick(d,21000);P.setKg(d,'Goblet squats',9);P.counted(d,30000);P.tick(d,70000);const l=P.finish(d,70000);eq(l.did.map(x=>[x.title,x.plan,x.n,x.kg]),[['Goblet squats',10,[13,10],9],['Plank',40,[40],undefined]]);eq([l.level,l.reps],[1,23])});
test('a hold you leave early counts for what it lasted, a step you skip at once does not count',()=>{const d=draft();P.skip(d,0);P.skip(d,0);P.skip(d,0);eq(d.phase,'run');P.skip(d,22000);eq(P.finish(d,22000).did.map(x=>[x.title,x.n]),[['Plank',[22]]])});
test('every minute on the minute: reps early, rest until the minute is over',()=>{const d=P.startDraft({name:'x',items:[{t:'timed',main:true,clock:true,title:'Kettlebell swings',sec:60,reps:12,work:24,kg:10,pose:'hinge',note:''},{t:'timed',main:true,clock:true,title:'Goblet squats',sec:60,reps:8,work:24,kg:10,pose:'goblet',note:''}]},{date:'2027-01-06',kind:'sport',wait:3},0);
  eq([d.phase,d.endAt],['run',60000]);P.hit(d,15);eq([d.phase,d.i,d.endAt],['run',0,60000]);P.tick(d,60000);eq([d.i,d.hit,d.endAt],[1,undefined,120000]);P.tick(d,120000);const l=P.finish(d,120000);eq(l.did.map(x=>x.n),[[15],[8]]);eq([l.reps,l.moves],[23,2])});

test('two reps more than planned: two more next time',()=>{const v=review(LOG({did:[did('Squats',10,[13,12]),did('Bridge',10,[10])]}),S());eq(v.rows.map(r=>[r.title,r.dir,r.field,r.from,r.to]),[['Squats','up','reps',10,12]])});
test('one rep more is not enough, nor one good round out of three',()=>{eq(review(LOG({did:[did('Squats',10,[11,11])]}),S()),null);eq(review(LOG({did:[did('Squats',10,[14,9,9])]}),S()),null)});
test('fewer reps: fewer next time, never below three',()=>{eq(review(LOG({did:[did('Squats',10,[7,8])]}),S()).rows[0].to,8);eq(review(LOG({did:[did('Squats',5,[1])]}),S()).rows[0].to,3)});
test('after more reps comes more weight, and the reps start again',()=>{const s=S({tuned:{'Goblet squats':{reps:2}}}),l=LOG({did:[did('Goblet squats',10,[12],{kg:8})]}),r=review(l,s).rows;eq([r[0].field,r[0].from,r[0].to],['kg',8,9]);keep(s,r,1);eq([s.tuned,s.kg],[{}, {goblet:{1:9}}])});
test('18 kg is the most it suggests',()=>{const s=S({tuned:{'Goblet squats':{reps:2}}});eq(review(LOG({did:[did('Goblet squats',10,[12],{kg:18})]}),s).rows[0].field,'reps')});
test('too heavy: a little lighter rather than fewer reps',()=>{const r=review(LOG({did:[did('Goblet squats',10,[6,7],{kg:10})]}),S()).rows[0];eq([r.field,r.to],['kg',9])});
test('hard day with more reps, tired day, or a day after a break: no raise',()=>{const x=[did('Squats',10,[13])];eq(review(LOG({effort:8,did:x}),S()),null);eq(review(LOG({light:'orange',did:x}),S()),null);eq(review(LOG({reentry:true,did:x}),S()),null)});
test('an easy day with everything done gives five seconds more, except in Tabata',()=>{const h=o=>({title:'Plank',unit:'s',plan:40,n:[40],...o});eq(review(LOG({effort:3,did:[h()]}),S()).rows[0].to,45);eq(review(LOG({effort:3,did:[h({fixed:true})]}),S()),null);eq(review(LOG({effort:5,did:[h()]}),S()),null)});
test('amounts stay within four reps and fifteen seconds of the plan, and 60 seconds',()=>{const s=S();for(let n=0;n<6;n++)keep(s,[{title:'Squats',field:'reps',from:10,to:12},{title:'Plank',field:'sec',from:40,to:45}]);eq(s.tuned,{Squats:{reps:4},Plank:{sec:15}});const i=personal([{main:true,title:'Squats',sec:30,reps:10},{main:true,title:'Plank',sec:50},{title:'Plank',sec:50},{main:true,fixed:true,title:'Plank',sec:20}],s,1);eq(i.map(x=>[x.reps,x.sec]),[[14,42],[undefined,60],[undefined,50],[undefined,20]])});
test('once settled it does not ask again',()=>eq(review(LOG({settled:true,did:[did('Squats',10,[13])]}),S()),null));
test('mostly more than planned: a harder version, then an interval style, then a longer one',()=>{
  const v=review(LOG({did:[did('Squats',10,[13]),did('Bridge',10,[12])]}),S());eq([v.next.id,v.next.dir],['w-kettlebell-base-2-20',1]);
  eq(nextWorkout('w-kettlebell-base-3-20',1).format,'circuit');eq(nextWorkout('w-kettlebell-circuit-3-20',1).format,'emom');eq(nextWorkout('w-yoga-hips-3-20',1).id,'w-yoga-hips-3-30');eq(nextWorkout('w-yoga-hips-1-20',-1),null);eq(nextWorkout('y20',1),null);
  eq(review(LOG({from:'w-kettlebell-base-2-20',effort:8,did:[did('Squats',10,[6]),did('Bridge',10,[7])]}),S()).next.id,'w-kettlebell-base-1-20')});
test('in a workout of your own the plan itself changes, warm-up excepted',()=>{const b=[{kind:'warm',items:[{title:'Squats',sec:30,reps:10}]},{kind:'straight',items:[{title:'Squats',sec:30,reps:10},{title:'Goblet squats, left',sec:30,reps:10,kg:8},{ex:'pushup',sets:3}]}];rewrite(b,[{title:'Squats',field:'reps',from:10,to:12},{title:'Goblet squats',field:'kg',to:9}]);eq(b[0].items[0].reps,10);eq([b[1].items[0].reps,b[1].items[0].sec,b[1].items[1].kg],[12,36,9])});
test('amounts and weights survive a backup, damaged ones are refused',()=>{const s=S({tuned:{Squats:{reps:2}},kg:{goblet:{1:9}}});eq(validate(JSON.parse(JSON.stringify(s))).kg,{goblet:{1:9}});const old=fresh();delete old.tuned;delete old.kg;eq(validate(old).tuned,{});for(const o of [{tuned:{Squats:{reps:'2'}}},{kg:{goblet:{4:9}}},{kg:[]}])ok((()=>{try{validate(S(o));return false}catch{return true}})(),JSON.stringify(o))});
