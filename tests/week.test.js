import {test,eq,ok} from './harness.js';
import {fresh,validate,exportText,importText} from '../app/js/store.js';
import {weekView} from '../app/js/engine/today.js';
import {clock} from '../app/js/engine/clock.js';
import {yearDays} from '../app/js/engine/calendar.js';
import {options,applyWeek,clash,arrange} from '../app/js/engine/reschedule.js';
import {loadOf,loadOfActivity,loadOfWorkout} from '../app/js/engine/load.js';
import {exerciseMap} from '../app/js/content/exercises.js';
import {programsOf} from '../app/js/engine/today.js';
import {addDays} from '../app/js/engine/dates.js';
const map=exerciseMap([]),M='2027-01-04'; // a Monday
const S=(o={})=>({...fresh(),active:{programId:'calisthenics12',start:M,weeks:12,breaks:[]},...o});
const L=(date,ref,o={})=>({id:date+ref,date,kind:'program',ref,minutes:30,...o});
const D=(n,min=30)=>({date:addDays(M,n),min}),days=(...n)=>n.map(x=>D(x));
const main=v=>v.days.map(d=>d.main||'-').join('');
const pick=(o,mode)=>o.options.find(x=>x.mode===mode);
const use=(s,today,mon,free,mode)=>{const o=options(s,today,mon,free,map),x=mode?pick(o,mode):o.options[0];applyWeek(s,mon,x);return x};

test('nothing changes until a week is rebuilt',()=>{const s=S();eq(main(weekView(s,M)),'AB-C-D-');eq(clock(s.active,M).end,'2027-03-28')});
test('when every session fits there is one answer, on the days ticked',()=>{const s=S(),o=options(s,M,M,days(0,2,4,6),map);eq([o.options.length,o.options[0].mode,o.options[0].left],[1,'fits',[]]);use(s,M,M,days(0,2,4,6));eq(main(weekView(s,M)).replace(/[A-D]/g,'x'),'x-x-x-x')});
test('sessions keep the order of the program when nothing speaks against it',()=>{const s=S();use(s,M,M,days(0,2,4,6));eq(main(weekView(s,M)),'A-B-C-D')});
test('two sessions that load the wrists are not put on neighbouring days when it can be avoided',()=>{const s=S({logs:[L(M,'B')]});const x=use(s,addDays(M,1),M,days(3,4,5));const w=main(weekView(s,addDays(M,1)));ok(!/AC|CA/.test(w),w);eq(x.left,[])});
test('too few days gives two answers: move on, or keep the most useful',()=>{const o=options(S(),M,M,days(2,5),map);eq(o.options.map(x=>x.mode),['carry','keep']);eq(pick(o,'carry').left,['C','D']);eq(pick(o,'carry').end,'2027-04-04');eq(pick(o,'keep').left.length,2);eq(pick(o,'keep').end,'2027-03-28')});
test('moving on puts the rest first next week and shifts everything behind it',()=>{
  const s=S();use(s,M,M,days(2,5),'carry');eq(main(weekView(s,M)),'--A--B-');
  const n=weekView(s,M,'2027-01-11');eq(n.days.filter(d=>d.main).map(d=>d.main),['C','D','A','B']);eq([n.weekOf.C,n.weekOf.A],[1,2]);
  const last=weekView(s,'2027-03-29');eq([last.clock.status,last.days.filter(d=>d.main).map(d=>d.main),last.weekOf.C],['running',['C','D'],12]);
  eq(weekView(s,'2027-04-05').clock.status,'finished');
});
test('test days stay with their own session',()=>{const s=S();use(s,M,M,days(4),'carry');eq(weekView(s,M).tests.A,'T1');const n=weekView(s,M,'2027-01-11');eq([n.tests.B,n.tests.A],['T2',undefined])});
test('every session of the program is done once, also after two changes',()=>{
  const s=S();use(s,M,M,days(2,5),'carry');use(s,'2027-01-11','2027-01-11',[{date:'2027-01-13',min:30}],'carry');
  const seen=[];for(let m=M,k=0;k<16;k++,m=addDays(m,7)){const v=weekView(s,m>M?m:M,m);if(v.clock.status==='finished')break;for(const d of v.days)if(d.main)seen.push(d.main+v.weekOf[d.main])}
  eq(seen.length,48);eq(new Set(seen).size,48);
});
test('keeping the end date leaves sessions out and next week is normal',()=>{const s=S();const x=use(s,M,M,days(2,5),'keep');eq(weekView(s,M).days.filter(d=>d.main).length,2);eq(main(weekView(s,M,'2027-01-11')),'AB-C-D-');ok(!weekView(s,M).days.some(d=>x.left.includes(d.main)))});
test('the most useful ones are test days first, then most of the body',()=>{eq(pick(options(S(),M,M,days(2,5),map),'keep').left,['C','D']);const s=S();const o=options(s,'2027-01-11','2027-01-11',[{date:'2027-01-12',min:30}],map);eq(pick(o,'keep').left.length,3)});
test('sessions already done never move',()=>{const s=S({logs:[L(M,'A')]});use(s,'2027-01-06',M,days(3,4,6));const v=weekView(s,'2027-01-06');eq([v.days[0].main,v.days[0].done],['A',true]);eq(v.days.filter(d=>d.main).length,4)});
test('days already gone cannot be used',()=>{const o=options(S(),'2027-01-08',M,days(0,1,5),map);eq(pick(o,'carry').items.map(i=>i.date),['2027-01-09'])});
test('no day at all: the whole week moves on, or is left out',()=>{const o=options(S(),M,M,[],map);eq(o.options.map(x=>[x.mode,x.left.length]),[['carry',4],['keep',4]]);const s=S();applyWeek(s,M,pick(o,'carry'));eq(main(weekView(s,M)),'-------');eq(main(weekView(s,M,'2027-01-11')),'AB-C-D-');eq(weekView(s,M).clock.end,'2027-04-04')});
test('a short day carries its minutes to the session, and test days get a long one',()=>{const s=S();use(s,M,M,[D(0,10),D(2),D(4),D(5,20)]);const v=weekView(s,M);eq(v.days[0].min,10);ok(!v.tests[v.days[0].main],'test on a 10-minute day')});
test('rebuilding again starts from the same week',()=>{const s=S();use(s,M,M,days(2,5),'carry');use(s,M,M,days(0,1,3,4));eq(main(weekView(s,M)).replace(/[A-D]/g,'x'),'xx-xx--');eq(clock(s.active,M).end,'2027-03-28');eq(main(weekView(s,M,'2027-01-11')),'AB-C-D-')});
test('a break in between loses nothing',()=>{const s=S();use(s,M,M,days(2,5),'carry');s.active.breaks=[{from:'2027-01-11',to:'2027-01-18'}];const v=weekView(s,'2027-01-18');eq(v.days.filter(d=>d.main).map(d=>d.main),['C','D','A','B'])});
test('across the end of a month and a year',()=>{const s=S({active:{programId:'calisthenics12',start:'2026-12-28',weeks:12,breaks:[]}});use(s,'2026-12-28','2026-12-28',[{date:'2027-01-01',min:30},{date:'2027-01-03',min:30}],'carry');eq(weekView(s,'2026-12-28').days.filter(d=>d.main).map(d=>d.date),['2027-01-01','2027-01-03'])});
test('a missed day goes to the next ticked day, never to another',()=>{const s=S();use(s,M,M,days(0,2,4,6));const v=weekView(s,'2027-01-05');ok(v.days.every((d,i)=>!d.main||[2,4,6].includes(i)));eq(v.dropped.length,1)});
test('a session moved on but done anyway does not come back',()=>{const s=S();use(s,M,M,days(2,5),'carry');s.logs.push(L('2027-01-08','C'));eq(weekView(s,'2027-01-11').days.filter(d=>d.main).map(d=>d.main),['D','A','B','C'])});
test('moving one session by hand still works in a rebuilt week',()=>{const s=S();use(s,M,M,days(0,2,4,6));s.moves[M]={B:3};eq(weekView(s,M).days[3].main,'B')});
test('on a pause or without a program there is nothing to rebuild',()=>{eq(options(fresh(),M,M,days(1),map),null);const s=S();s.active.breaks=[{from:M,to:null}];eq(options(s,M,M,days(1),map),null)});
test('easing back in adds no debt',()=>{const s=S();s.active.breaks=[{from:'2027-01-11',to:'2027-01-25'}];const o=options(s,'2027-01-25','2027-01-25',[{date:'2027-01-26',min:30}],map);eq(o.options.map(x=>x.mode),['keep'])});
test('four days in a row is allowed and said',()=>{const o=options(S(),M,M,days(0,1,2,3),map);eq(o.options[0].left,[]);ok(o.options[0].notes.some(n=>/in a row/.test(n)))});
test('the calendar shows the rebuilt weeks',()=>{const s=S();use(s,M,M,days(2,5),'carry');const y=yearDays(s,M,2027);eq(Object.values(y).filter(x=>x.plan).length,48);ok(y['2027-03-29'].plan)});
test('a rebuilt week survives a backup, a damaged one is refused',()=>{const s=S();use(s,M,M,days(2,5),'carry');s.planned=[{id:'x',date:M,kind:'flow',ref:'y20',title:'Yoga',min:20,load:{}}];eq(importText(exportText(s,'Me')).active.rebuilt,s.active.rebuilt);for(const bad of [{[M]:null},{[M]:{plan:{},free:[],carry:'x',skip:[],per:4}},{x:{plan:{},free:[],carry:[],skip:[],per:4}}]){let no=false;try{validate({...S(),active:{...S().active,rebuilt:bad}})}catch{no=true}ok(no,JSON.stringify(bad))}let no=false;try{validate({...fresh(),planned:[{date:'soon'}]})}catch{no=true}ok(no)});

test('what a session loads comes from its exercises',()=>{const p=programsOf(fresh())[0],l=id=>loadOf(p.sessions.find(x=>x.id===id),map);ok(l('A').push===2&&l('A').wrists===2&&!l('A').legs);ok(l('B').legs===2);eq(loadOfActivity('Running').legs,2);eq(loadOfActivity('Walking').legs||0,0);ok(loadOfWorkout('w-weights-legs-3-30').legs===2)});
test('a hard leg workout beside a leg session gets a better day proposed',()=>{const s=S(),p={date:'2027-01-06',load:{legs:2}};const c=clash(s,M,p,map);eq([c.with,!!c.better],['B',true]);ok(!clash(s,M,{...p,date:c.better},map))});
test('an easy or different workout is left alone',()=>{eq(clash(S(),M,{date:'2027-01-06',load:{legs:1}},map),null);eq(clash(S(),M,{date:'2027-01-06',load:{cardio:2}},map),null)});
test('planned workouts are on their day, and done when logged',()=>{const s=S({planned:[{id:'x',date:'2027-01-06',kind:'flow',ref:'y20',title:'Hips',min:20,load:{}}]});eq(weekView(s,M).days[2].planned.map(p=>[p.id,p.done]),[['x',false]]);eq(yearDays(s,M,2027)['2027-01-06'].planned.length,1);s.logs=[{id:'l',date:'2027-01-06',kind:'sport',from:'y20',minutes:20}];eq(weekView(s,'2027-01-06').days[2].planned[0].done,true)});
test('seven sessions on seven days are arranged fast',()=>{const t=Date.now(),r=arrange({items:'ABCDEFG'.split('').map(id=>({id,load:{legs:1}})),days:days(0,1,2,3,4,5,6),fixed:[],rules:{}});eq(Object.keys(r).length,7);ok(Date.now()-t<800)});
