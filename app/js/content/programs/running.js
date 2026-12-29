// Level 1 uses the intervals of the public NHS Couch to 5K plan. Levels 2 and 3 were put together for this app from general training rules.
import {program} from './kit.js';
const M=60,go={run:['Run','run','Slow enough to talk in full sentences.'],steady:['Steady run','run','A little faster. A few words at a time.'],fast:['Quick run','run','Quick and light, never a sprint.'],walk:['Walk','walk','Shake out your arms.']};
const s=(kind,sec)=>({title:go[kind][0],sec,pose:go[kind][1],note:go[kind][2]}),run=m=>s('run',m*M),walk=m=>s('walk',m*M);
// n quick parts with an easy part between them
const reps=(n,on,off,kind='steady',easy='walk')=>Array.from({length:n},(_,i)=>i<n-1?[s(kind,on*M),s(easy,off*M)]:[s(kind,on*M)]).flat();
const alt=(...m)=>m.map((n,i)=>i%2?walk(n):run(n)),same=l=>[l,l,l];
export const NHS=[same(reps(8,1,1.5,'run')),same(reps(6,1.5,2,'run')),same(alt(1.5,1.5,3,3,1.5,1.5,3)),same(alt(3,1.5,5,2.5,3,1.5,5)),
 [alt(5,3,5,3,5),alt(8,5,8),alt(20)],[alt(5,3,8,3,5),alt(10,3,10),alt(25)],same(alt(25)),same(alt(28)),same(alt(30))];
const EASY=[null,[22,24,26,20,28,30,30,24,28],[30,32,35,28,38,40,42,32,25]],LONG=[null,[28,31,34,26,36,39,42,32,45],[42,46,50,40,54,58,62,48,65]];
const warmish=(m,rest,end=5)=>[run(m),...rest,run(end)];
const QUICK=[null,[warmish(12,reps(6,.5,1,'fast')),warmish(10,reps(5,1,1.5)),warmish(10,reps(6,1,1)),[run(20)],warmish(8,reps(4,3,2)),warmish(8,reps(3,5,2)),warmish(8,reps(3,6,2)),[run(22)],warmish(8,reps(2,8,3))],
 [warmish(15,reps(6,.5,1,'fast')),warmish(12,reps(6,2,1.5)),warmish(12,reps(6,3,1.5)),[run(28)],warmish(10,reps(5,4,2)),warmish(10,reps(3,8,2.5)),warmish(10,reps(3,10,2.5)),warmish(15,reps(5,1,1.5)),warmish(12,reps(6,.5,1,'fast'))]];
const at=d=>(week,level)=>{
  const w=Math.max(1,Math.min(9,week))-1,main=level===1?NHS[w][d]:d===1?QUICK[level-1][w]:[run((d?LONG:EASY)[level-1][w])];
  return [{kind:'warm',items:[{...s('walk',5*M),title:'Brisk walk',note:'To warm up. Swing your arms.'}]},{kind:'run',items:main},{kind:'cool',items:[{...s('walk',5*M),title:'Easy walk',note:'Let your breath come down.'}]}];
};
export const RUNNING=program({id:'running9',name:'Running',disc:'running',weeks:9,pose:'run',phases:['Start','Build','Arrive'],needs:[],rules:{maxRow:1},
 about:'Three outings a week with a rest day in between. Easy takes you from walking to 30 minutes of running, Medium to 45 minutes, Hard prepares you for 10 km.',
 levelText:{1:'From walking to 30 minutes of running. The intervals are those of the NHS Couch to 5K.',2:'You already run 20 minutes without stopping. Goal: 45 minutes.',3:'You run 30 to 40 minutes easily. Goal: 10 km in one go.'},
 guide:['Too fast is the usual mistake. You should be able to talk.','A week felt too hard? Move its last session to next week, or stay on easy runs.','Pain that changes how you run means stop. If it stays, see a professional.'],
 sources:['nhs','who'],checkWeeks:[1,5,9],
 checks:[{id:'run',name:'Longest run without walking',unit:'min',how:'Your longest easy run this week, in minutes.',step:1,max:180},{id:'talk',name:'How hard it felt, from 1 to 10',unit:'',how:'For that same run. 1 is a stroll, 10 is everything you have.',step:1,max:10,less:true}],
 sessions:[{id:'A',name:'First run',day:0,load:{legs:1,cardio:1},at:at(0)},{id:'B',name:'Second run',day:2,load:{legs:2,cardio:2},at:at(1)},{id:'C',name:'Long run',day:5,load:{legs:2,cardio:2},at:at(2)}]});
