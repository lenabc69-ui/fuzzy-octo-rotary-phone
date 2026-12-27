import {test,eq,ok} from './harness.js';
import {addDays,diffDays,mondayOf,isoToday,niceDate} from '../app/js/engine/dates.js';
import {evaluate,levelName,nextTarget,lighterWeekSuggested} from '../app/js/engine/levels.js';
import {assess} from '../app/js/engine/readiness.js';
import {clock,reentryWeeks,undeclaredGap} from '../app/js/engine/clock.js';
import {planWeek,allowed} from '../app/js/engine/schedule.js';

// dates
test('adding days crosses a year',()=>eq(addDays('2026-12-31',1),'2027-01-01'));
test('adding days crosses the clock change',()=>{eq(addDays('2027-03-27',2),'2027-03-29');eq(diffDays('2027-03-27','2027-03-29'),2)});
test('monday of a sunday is six days earlier',()=>eq(mondayOf('2026-12-27'),'2026-12-21'));
test('today uses the local calendar day',()=>eq(isoToday(new Date(2026,11,27,23,59)),'2026-12-27'));
test('dates read nicely',()=>eq(niceDate('2026-12-28'),'Mon 28 Dec'));

// levels
const pike={id:'pike',steps:[{lo:5,hi:8,unit:'reps'},{lo:5,hi:8,unit:'reps'},{lo:5,hi:8,unit:'reps'}],expected:[1,2,2]};
const hs={id:'hs',steps:[{lo:20,hi:30,unit:'s',need:3},{lo:30,hi:45,unit:'s',need:3}],expected:[0,1,1]};
const ls={id:'ls',steps:[{lo:10,hi:20,unit:'s',total:60,within:4},{lo:10,hi:20,unit:'s'}],expected:[0,1,1]};
const e=(sets,o={})=>({date:'2026-12-01',step:1,planned:sets.length,sets,rir:2,pain:0,light:'green',sleep:8,reentry:false,...o});
test('one great session is not enough',()=>eq(evaluate(pike,1,[e([8,8,8])]).move,'stay'));
test('two great sessions propose harder',()=>eq(evaluate(pike,1,[e([8,8,8]),e([8,8,8])]).move,'up'));
test('one rep left is not enough',()=>eq(evaluate(pike,1,[e([8,8,8]),e([8,8,8],{rir:1})]).move,'stay'));
test('unknown effort never moves up',()=>eq(evaluate(pike,1,[e([8,8,8]),e([8,8,8],{rir:null})]).move,'stay'));
test('unfinished sets do not count as all sets',()=>eq(evaluate(pike,1,[e([8,8,8]),e([8,8],{planned:3})]).move,'stay'));
test('a single planned set never moves up',()=>eq(evaluate(pike,1,[e([8]),e([8])]).move,'stay'));
test('sessions on another step do not count',()=>eq(evaluate(pike,1,[e([8,8,8],{step:0}),e([8,8,8])]).move,'stay'));
test('top of the ladder stays',()=>eq(evaluate(pike,2,[e([8,8,8],{step:2}),e([8,8,8],{step:2})]).move,'stay'));
test('below the range twice proposes easier',()=>eq(evaluate(pike,1,[e([4,4,4]),e([5,4,3])]).move,'down'));
test('losing two reps twice proposes easier',()=>eq(evaluate(pike,1,[e([8,8,8],{rir:1}),e([6,6,6]),e([6,6,5])]).move,'down'));
test('first step has nothing easier',()=>eq(evaluate(pike,0,[e([3,3],{step:0}),e([3,3],{step:0})]).move,'stay'));
test('good Monday then a short night stays',()=>{const r=evaluate(pike,1,[e([8,8,8]),e([8,8,7],{rir:0,sleep:5})]);eq(r.move,'stay');ok(/night/.test(r.reason),r.reason)});
test('orange sessions are not held against you',()=>eq(evaluate(pike,1,[e([4,4,4]),e([4,4],{light:'orange'})]).move,'stay'));
test('re-entry sessions are not held against you',()=>eq(evaluate(pike,1,[e([4,4,4]),e([4,4],{reentry:true})]).move,'stay'));
test('pain once proposes easier',()=>eq(evaluate(pike,1,[e([8,8,8]),e([8,8,8],{pain:1})]).move,'down'));
test('pain in two of three stops the exercise',()=>eq(evaluate(pike,1,[e([8,8,8],{pain:1}),e([8,8,8]),e([8,8,8],{pain:1})]).move,'stop'));
test('handstand needs three holds at the top, not all five',()=>eq(evaluate(hs,0,[e([30,30,30,20,20],{step:0}),e([30,30,30,25,20],{step:0})]).move,'up'));
test('hold time down 20% twice proposes easier',()=>eq(evaluate(hs,1,[e([40,40,40],{step:1,rir:1}),e([32,32,32],{step:1}),e([31,32,32],{step:1})]).move,'down'));
test('L-sit moves on 60 seconds in four sets',()=>eq(evaluate(ls,0,[e([15,15,15,15],{step:0}),e([20,15,15,10],{step:0})]).move,'up'));
test('L-sit 60 seconds in six sets is not yet enough',()=>eq(evaluate(ls,0,[e([10,10,10,10,10,10],{step:0}),e([10,10,10,10,10,10],{step:0})]).move,'stay'));
test('no history stays',()=>eq(evaluate(pike,1,[]).move,'stay'));
test('level names compare with the plan for the phase',()=>{eq(levelName(pike,0,1),'Easier');eq(levelName(pike,1,1),'Expected');eq(levelName(pike,2,1),'Harder')});
test('target starts at the bottom',()=>eq(nextTarget(pike,1,[]),5));
test('target adds one rep',()=>eq(nextTarget(pike,1,[e([6,6,6])]),7));
test('target does not rise after an all-out set',()=>eq(nextTarget(pike,1,[e([6,6,6],{rir:0})]),6));
test('target stops at the top',()=>eq(nextTarget(pike,1,[e([8,8,8])]),8));
test('hold target adds five seconds',()=>eq(nextTarget(hs,0,[e([20,20,20],{step:0})]),25));
test('three exercises dropping suggests a lighter week',()=>ok(lighterWeekSuggested({drops:3,tired:0})));
test('two tired sessions suggest a lighter week',()=>ok(lighterWeekSuggested({drops:0,tired:2})));
test('one bad evening does not',()=>ok(!lighterWeekSuggested({drops:1,tired:1})));

// readiness
const good={sleep:8,quality:4,mood:4,energy:4,soreness:0,pain:0,ill:false};
const L=o=>assess({...good,...o});
test('all good is green',()=>eq(L({}).light,'green'));
test('nothing filled in is green',()=>eq(assess({}).light,'green'));
test('low mood alone stays green and offers a choice',()=>{const r=L({mood:1});eq(r.light,'green');eq(r.choice,true)});
test('low energy is orange',()=>eq(L({energy:2}).light,'orange'));
test('five and a half hours is orange',()=>eq(L({sleep:5.5}).light,'orange'));
test('exactly five hours is orange, not red',()=>eq(L({sleep:5}).light,'orange'));
test('under five hours is red',()=>eq(L({sleep:4.5}).light,'red'));
test('very sore is orange',()=>eq(L({soreness:2}).light,'orange'));
test('strong pain is red',()=>eq(L({pain:2}).light,'red'));
test('ill is red',()=>eq(L({ill:true}).light,'red'));
test('three low signals are red',()=>eq(L({energy:1,quality:2,soreness:2}).light,'red'));
test('low mood does not add up to red',()=>eq(L({energy:1,quality:2,mood:1}).light,'orange'));

// clock
const A={start:'2027-01-04',breaks:[],weeks:12};
test('first day is week one',()=>eq(clock(A,'2027-01-04').week,1));
test('before the start',()=>eq(clock(A,'2027-01-02').status,'before'));
test('week and phase move on',()=>{const c=clock(A,'2027-02-02');eq([c.week,c.phase],[5,2])});
test('finished after twelve weeks',()=>eq(clock(A,'2027-03-29').status,'finished'));
test('end date without breaks',()=>eq(clock(A,'2027-01-04').end,'2027-03-28'));
test('re-entry length',()=>eq([5,7,8,21,22].map(reentryWeeks),[0,0,1,1,2]));
const H={...A,breaks:[{from:'2027-02-08',to:'2027-02-22'}]};
test('paused during the break',()=>eq(clock(H,'2027-02-10').status,'paused'));
test('re-entry week after two weeks away',()=>eq(clock(H,'2027-02-23').status,'reentry'));
test('week six waits',()=>{const c=clock(H,'2027-03-02');eq([c.status,c.week],['running',6])});
test('two weeks away moves the end by three',()=>eq(clock(H,'2027-03-02').end,'2027-04-18'));
test('five days away changes nothing',()=>eq(clock({...A,breaks:[{from:'2027-02-10',to:'2027-02-13'}]},'2027-02-16').week,7));
test('open break stays paused',()=>eq(clock({...A,breaks:[{from:'2027-02-08',to:null}]},'2027-06-01').status,'paused'));
test('I feel fine skips the re-entry',()=>eq(clock({...A,breaks:[{from:'2027-02-08',to:'2027-02-22',skipReentry:true}]},'2027-02-23').status,'running'));
test('a month away asks for a retest',()=>eq(clock({...A,breaks:[{from:'2027-02-01',to:'2027-03-08'}]},'2027-03-09').retest,true));
test('a silent gap of ten days is offered as a break',()=>eq(undeclaredGap(A,'2027-01-12','2027-01-22'),{from:'2027-01-13',days:9}));
test('a week without training is not flagged',()=>eq(undeclaredGap(A,'2027-01-12','2027-01-19'),null));
test('declared breaks are not offered again',()=>eq(undeclaredGap(H,'2027-02-07','2027-02-23'),null));

// schedule
const S=[{id:'A',day:0},{id:'B',day:1},{id:'C',day:3},{id:'D',day:5}],X=[{id:'E1',day:2},{id:'E2',day:4},{id:'E3',day:6}];
const R={apart:[['A','C']],maxRow:2};
const P=o=>planWeek({monday:'2027-01-04',today:'2027-01-04',sessions:S,extras:X,moves:{},done:[],prior:[],rules:R,...o});
const M=p=>p.days.map(d=>d.main||'-').join('');
test('default week',()=>eq(M(P({})),'AB-C-D-'));
test('stretching fills the free days',()=>eq(P({}).days.map(d=>d.extra||'-').join(' '),'- - E1 - E2 - E3'));
test('a missed Monday slides and keeps the rules',()=>{const p=P({today:'2027-01-05'});eq(M(p).replace(/-/g,'').split('').sort().join(''),'ABCD');ok(allowed(p.days.filter(d=>d.main).map(d=>({id:d.main,date:d.date})),R))});
test('nothing is planned in the past',()=>ok(P({today:'2027-01-07'}).days.slice(0,3).every(d=>!d.main)));
test('what cannot fit is dropped without fuss',()=>eq(P({today:'2027-01-10'}).dropped.length,3));
test('done sessions stay on the day they were done',()=>{const p=P({today:'2027-01-06',done:[{id:'A',date:'2027-01-05'}]});eq(p.days[1].main,'A');eq(p.days[1].done,true)});
test('A and C on consecutive days is refused',()=>ok(!allowed([{id:'A',date:'2027-01-04'},{id:'C',date:'2027-01-05'}],R)));
test('three in a row is refused',()=>ok(!allowed([{id:'A',date:'2027-01-04'},{id:'B',date:'2027-01-05'},{id:'D',date:'2027-01-06'}],R)));
test('two on one day is refused',()=>ok(!allowed([{id:'A',date:'2027-01-04'},{id:'B',date:'2027-01-04'}],R)));
test('last week counts too',()=>ok(P({prior:[{id:'C',date:'2027-01-03'}]}).days[0].main!=='A'));
test('a chosen day is respected',()=>eq(P({moves:{D:6}}).days[6].main,'D'));
