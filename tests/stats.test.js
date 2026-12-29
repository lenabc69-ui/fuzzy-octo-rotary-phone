import {test,eq,ok} from './harness.js';
import {fresh,validate} from '../app/js/store.js';
import {metOf,kcalOf,kgOf,numbers,totals,lastMonths,yearMonths,sameDays,yearsLogged} from '../app/js/engine/stats.js';
import {MET} from '../app/js/content/energy.js';
import {DISCIPLINES} from '../app/js/content/workouts.js';
import {ACTIVITIES} from '../app/js/content/sports.js';
import {exerciseMap} from '../app/js/content/exercises.js';
import * as P from '../app/js/engine/player.js';
const map=exerciseMap([]),L=o=>({date:'2027-01-05',kind:'sport',minutes:30,effort:5,...o});

test('calories are METs times weight times hours, to the nearest 5',()=>{
  eq(kcalOf(L({sport:'yoga',minutes:60}),60),160); // 2.7 x 60 x 1 = 162
  eq(kcalOf(L({sport:'cardio',effort:8}),70),265); // 7.5 x 70 x 0.5 = 262.5
});
test('a harder session never costs less than an easier one',()=>{
  for(const [k,v] of Object.entries(MET))ok(v.length===3&&v[0]<=v[1]&&v[1]<=v[2]&&v[0]>=1.8&&v[2]<=11,k);
});
test('every discipline and every activity has its own value',()=>{
  for(const d of DISCIPLINES)ok(MET[d.id],d.id);
  for(const a of ACTIVITIES)ok(MET[a.toLowerCase()],a);
});
test('no answer about effort counts as a normal session',()=>eq(metOf(L({sport:'pilates',effort:null})),MET.pilates[1]));
test('walking is not counted as running, whichever way it was logged',()=>{
  eq(metOf(L({sport:'running',title:'Brisk walk'})),MET.walking[1]);
  eq(metOf(L({sport:'running',title:'Run and walk'})),MET.running[1]);
  eq(metOf(L({title:'Walking'})),MET.walking[1]);
  eq(metOf(L({kind:'stretch',sport:'running',title:'Brisk walk'})),MET.walking[1]);
});
test('program, gentle, mobility and home-made sessions are all covered',()=>{
  eq(metOf(L({kind:'program',ref:'A'})),MET.strength[1]);
  eq(metOf(L({kind:'program',program:'supple6'})),MET.mobility[1]);
  for(const kind of ['gentle','mobility','stretch'])eq(metOf(L({kind})),MET.stretching[1],kind);
  eq(metOf(L({title:'My workout'})),MET.strength[1]);
});
test('without a weight, 70 kg is used, and odd weights are ignored',()=>{
  eq([kgOf({}),kgOf({kg:58}),kgOf({kg:0}),kgOf({kg:900}),kgOf({kg:'60'}),kgOf({kg:NaN})],[70,58,70,70,70,70]);
});
test('sets, reps and seconds held; both sides count',()=>{
  const l=L({items:[{ex:'pushup',step:0,sets:[8,7]},{ex:'hollow',step:0,sets:[20,20]},{ex:'b-split',step:0,sets:[6]}]}),n=numbers(l,map);
  eq([n.sets,n.reps,n.held],[5,8+7+12,40]);
});
test('unknown exercises and missing steps do not break the numbers',()=>{
  eq(numbers(L({items:[{ex:'gone',step:9,sets:[5]},{ex:'pushup',step:99,sets:[4]}]}),map).sets,2);
  eq(numbers(L({}),map),{sets:0,reps:0,held:0});
});
test('totals keep to their dates',()=>{
  const logs=[L({date:'2027-01-03',sport:'yoga'}),L({sport:'yoga'}),L({date:'2027-01-10',sport:'yoga'}),L({date:'2027-01-11',sport:'yoga'})];
  const t=totals(logs,map,60,'2027-01-04','2027-01-11');eq([t.n,t.min,t.kcal],[2,60,160]);
  eq(totals(logs,map,60).n,4);eq(totals([],map,60),{n:0,min:0,kcal:0,sets:0,reps:0,held:0});
});
test('older entries without minutes count as nothing, not as an error',()=>eq(totals([L({minutes:undefined})],map,70).kcal,0));
test('a 2.1 profile opens with calories shown and no weight',()=>{
  const old=fresh();delete old.settings.kcal;delete old.settings.kg;const s=validate(JSON.parse(JSON.stringify(old)));
  eq([s.settings.kcal,s.settings.kg],[true,null]);
});
test('a backup with a strange weight is still accepted',()=>{const s=fresh();s.settings.kg='<b>';eq(kgOf(validate(s).settings),70)});

const flow=()=>P.startDraft({name:'F',version:10,items:[{t:'timed',title:'Lunge, left',sec:30},{t:'timed',title:'Lunge, right',sec:30},{t:'timed',title:'Rest',sec:30},{t:'timed',title:'Plank',sec:30}]},{date:'2027-01-05',kind:'sport'},0);
test('time on the summary screen is not training time',()=>{
  const d=flow();for(const t of [30000,60000,90000,120000])P.tick(d,t);
  eq(d.phase,'end');eq(P.finish(d,120000+170000).minutes,2);
});
test('moves are counted once for both sides, without rests or skipped ones',()=>{
  const d=flow();for(const t of [30000,60000,90000])P.tick(d,t);eq(P.finish(d,90000).moves,1);
  P.skip(d,95000);eq(P.finish(d,95000).moves,1);
});

const D=(date,minutes=30)=>L({date,minutes,sport:'yoga'}),mins=a=>a.map(x=>x&&x.min);
test('the last months end with this one, and stay empty before the first entry',()=>{
  const r=lastMonths([D('2026-11-30'),D('2027-01-01'),D('2027-01-31',10)],map,60,'2027-01-31',4);
  eq(r.map(x=>x.d),['2026-10-01','2026-11-01','2026-12-01','2027-01-01']);
  eq(r.map(x=>x.t&&x.t.min),[null,30,0,40]);
});
test('a month still to come is empty, not zero',()=>{
  const r=yearMonths([D('2027-02-10')],map,60,2027,'2027-04-02');
  eq(r.length,12);eq(r.map(x=>x.t&&x.t.min),[null,30,0,0,null,null,null,null,null,null,null,null]);
});
test('comparisons use the same number of days',()=>{
  const logs=[D('2027-02-01',10),D('2027-02-20',99),D('2027-03-01',20),D('2027-03-05',5)];
  const m=sameDays(logs,map,60,'month','2027-03-05');eq(mins([m.now,m.before]),[25,10]);
  const w=sameDays([D('2027-03-01',7),D('2027-03-04',50),D('2027-03-08',8)],map,60,'week','2027-03-09');eq(mins([w.now,w.before]),[8,7]);
});
test('the 31st is compared with the whole of a shorter month',()=>{
  const m=sameDays([D('2027-02-28',10),D('2027-03-01',20)],map,60,'month','2027-03-31');eq(mins([m.now,m.before]),[20,10]);
});
test('29 February is compared with a year that has none',()=>{
  const y=sameDays([D('2027-02-28',10),D('2027-03-01',99),D('2028-02-29',20)],map,60,'year','2028-02-29');eq(mins([y.now,y.before]),[20,10]);
});
test('January is compared with December of the year before',()=>{
  const m=sameDays([D('2026-12-02',10),D('2027-01-03',20)],map,60,'month','2027-01-04');eq(mins([m.now,m.before]),[20,10]);
});
test('nothing to compare with gives nothing, not zero',()=>{
  eq(sameDays([D('2027-03-02')],map,60,'year','2027-03-05').before,null);
  eq(sameDays([D('2027-03-02')],map,60,'month','2027-03-05').before,null);
});
test('years with entries, newest first',()=>eq(yearsLogged([D('2026-12-30'),D('2028-01-01'),D('2026-01-01')]),[2028,2026]));
