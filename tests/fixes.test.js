// Found in the review before 3.0. Each of these went wrong once.
import {test,eq,ok} from './harness.js';
import {startDraft,tick,counted,skip,back,finish,wake,pause,resume,hit} from '../app/js/engine/player.js';
import {review,rewrite} from '../app/js/engine/adapt.js';
import {gentleSession} from '../app/js/engine/session.js';
import {clampKg} from '../app/js/engine/weight.js';
import {planToShare} from '../app/js/engine/pdfplan.js';
import {readShare} from '../app/js/engine/share.js';
import {fresh} from '../app/js/store.js';
const go=(items,o={})=>startDraft({name:'x',version:30,items},{date:'2027-01-04',kind:'flow',...o},0);
const run=(sec,o={})=>({t:'timed',title:'Run',sec,pose:'run',main:true,...o}),reps=(n,o={})=>({t:'timed',title:'Squats',sec:n*3,reps:n,pose:'squat',main:true,...o});
const LOG=o=>({id:'1',date:'2027-01-04',kind:'own',effort:5,...o});

test('a long run counts in full',()=>{const d=go([run(1200),run(1200)]);tick(d,1200e3);tick(d,2400e3);eq(finish(d,2400e3).minutes,40)});
test('a locked phone keeps the time of the step, and nothing after it',()=>{const d=go([run(1200),run(60)]);wake(d,600e3);eq([d.active,d.left],[600e3,600e3]);resume(d,900e3);wake(d,9e6);eq([d.active,d.left,d.i],[1200e3,0,0]);resume(d,9e6);tick(d,9e6);eq([d.i,d.active],[1,1200e3])});
test('a rest that ended while away does not add the time away',()=>{const d=go([{t:'set',ex:'pike',step:0,set:1,of:2,rest:60,target:5},run(30)]);d.phase='rest';d.endAt=60e3;d.res={};wake(d,3600e3);eq([d.i,d.active,d.endAt],[1,60e3,null])});
test('reading without a running clock still stops counting after three minutes',()=>{const d=go([reps(10)]);counted(d,3600e3);eq(d.active,180e3)});

test('going back takes the step out before it is done again',()=>{const d=go([reps(10),reps(10,{title:'Lunges'})]);counted(d,30e3);back(d,31e3);eq([d.did.length,d.counted,d.moved],[0,0,[]]);counted(d,60e3,12);counted(d,90e3);const l=finish(d,90e3);eq([l.reps,l.moves,l.did.map(x=>x.n)],[22,2,[[12],[10]]])});
test('back over a step left early, and back twice',()=>{const d=go([run(40,{title:'Plank'}),run(40,{title:'Plank'}),run(40,{title:'Side'})]);tick(d,40e3);skip(d,46e3);back(d,46e3);eq(d.did[0].n,[40]);back(d,46e3);eq(d.did,[]);tick(d,86e3);tick(d,126e3);eq(d.did[0].n,[40,40])});
test('back in an every-minute step gives its reps back',()=>{const d=go([{...reps(10),sec:60,clock:true},run(30)]);hit(d,8);tick(d,60e3);eq(d.counted,8);back(d,61e3);eq([d.counted,d.did],[0,[]])});

test('two lengths under one title are compared each with its own plan',()=>{const d=go([run(720),run(300)]);tick(d,720e3);tick(d,1020e3);eq(d.did.map(x=>[x.plan,x.n]),[[720,[720]],[300,[300]]]);eq(review(LOG({did:d.did}),fresh()),null)});
test('one movement gives one line at most, and only when its rounds agree',()=>{const x=(plan,n)=>({title:'Squats',unit:'reps',plan,n}),r=l=>review(LOG({did:l}),fresh());eq(r([x(10,[13]),x(8,[11])]).rows.length,1);eq(r([x(10,[13]),x(8,[5])]),null)});
test('running is never suggested in seconds',()=>{const l=LOG({sport:'running',effort:3,did:[{title:'Quick run',unit:'s',plan:30,n:[30,30]}]});eq((review(l,fresh())||{rows:[]}).rows,[])});
test('long steps are never shortened by five seconds',()=>eq(review(LOG({did:[{title:'Hold',unit:'s',plan:600,n:[300]}]}),fresh()),null));
test('a kept change touches only the steps with that amount',()=>{const b=[{kind:'straight',items:[{title:'Squats',reps:10,sec:30},{title:'Squats',reps:6,sec:18},{title:'Plank',sec:40},{title:'Plank',sec:20}]}];rewrite(b,[{title:'Squats',field:'reps',from:10,to:12},{title:'Plank',field:'sec',from:20,to:25}]);eq(b[0].items.map(i=>i.reps||i.sec),[12,6,40,25])});

test('every program has its gentle fifteen minutes',()=>{ok(gentleSession({}).items.length>4);ok(gentleSession({gentle:[]}).items.length>4)});
test('a weight above 18 kg from a plan is not cut',()=>{eq(clampKg(25,24),24);eq(clampKg(23,24),23);eq(clampKg(25),18)});
test('long sets and long runs from a PDF keep their length',()=>{let n=0;const row=o=>({name:'Rowing machine',sets:2,lo:600,hi:600,unit:'s',rest:60,side:false,kg:null,part:'main',group:'',sure:true,...o}),x=readShare(planToShare({name:'P',weeks:4,sessions:[{name:'A',day:0,rows:[row(),row({name:'Easy run',sets:1,lo:2700,hi:2700})]}]}),()=>'k'+(++n));eq(x.exercises[0].steps[0].lo,600);eq(x.item.sessions[0].blocks.flatMap(b=>b.items).find(i=>i.sec).sec,2700)});
