import {test,eq,ok} from './harness.js';
import {fresh,validate} from '../app/js/store.js';
import {waitFor} from '../app/js/engine/wait.js';
import {estimate} from '../app/js/engine/session.js';
import {startDraft,tick,start,pause,resume,skip,back,wake,finish,done,prepOf} from '../app/js/engine/player.js';
const t=(title,sec=30)=>({t:'timed',title,sec,pose:'fours'}),set=(o={})=>({t:'set',ex:'pike',step:1,set:1,of:1,lo:5,hi:8,unit:'reps',target:6,rest:60,last:false,...o});
const go=(items,wait=3)=>startDraft({name:'F',version:10,items},{kind:'sport',date:'2027-01-04',wait},0);
test('each timed exercise waits, then says go and runs its full time',()=>{
  const d=go([t('Lunge, left'),t('Lunge, right')]);eq([d.phase,d.endAt],['set',3000]);
  eq(tick(d,3000),['go']);eq([d.phase,d.endAt],['run',33000]);
  eq(tick(d,33000),['set']);eq([d.i,d.phase,d.endAt],[1,'set',36000]);
});
test('a rest is not followed by more waiting, and does not wait itself',()=>{
  const d=go([t('Squat'),t('Rest',20),t('Lunge')]);tick(d,3000);tick(d,33000);eq([d.i,d.phase],[1,'run']);
  eq(tick(d,53000),['next']);eq([d.i,d.phase],[2,'run']);
  const s=go([set(),t('Stretch')]);done(s,6,0);tick(s,60000);eq([s.i,s.phase],[1,'run']);
});
test('skipping a rest early still gives the time to set up',()=>{const d=go([t('Rest',20),t('Lunge')]);skip(d,2000);eq([d.i,d.phase],[1,'set'])});
test('zero means no waiting, and so does a session opened in 2.1',()=>{eq(go([t('Lunge')],0).phase,'run');const d=startDraft({name:'F',items:[t('Lunge')]},{},0);eq(d.phase,'run')});
test('pause, back and skip work during the waiting',()=>{
  const d=go([t('A'),t('B')]);pause(d,1000);eq(d.left,2000);tick(d,99000);eq(d.phase,'set');resume(d,100000);eq(d.endAt,102000);
  skip(d,100500);eq([d.i,d.phase],[1,'set']);back(d,101000);eq([d.i,d.phase,d.endAt],[0,'set',104000]);
});
test('a phone that slept during the waiting does not run on',()=>{const d=go([t('A',30),t('B')]);wake(d,500000);eq([d.i,d.phase,d.endAt,d.left],[0,'set',null,0]);resume(d,500100);tick(d,500100);eq([d.i,d.phase,d.endAt],[0,'run',530100])});
test('the waiting counts as time spent, not as a move done',()=>{const d=go([t('A',57),t('B',57)]);tick(d,3000);tick(d,60000);const l=finish(d,60000);eq([l.minutes,l.moves],[1,1])});
test('holds in strength sessions keep at least five seconds',()=>{eq([prepOf({wait:3}),prepOf({wait:10}),prepOf({})],[5,10,5]);const d=go([set({unit:'s',target:20})],10);start(d,0);eq(d.endAt,10000)});
test('one setting for everything, and one of its own for a discipline',()=>{
  const s=fresh().settings;eq([waitFor(s),waitFor(s,'yoga'),waitFor(s,'running')],[3,3,0]);
  s.wait={all:10,by:{yoga:5}};eq([waitFor(s,'yoga'),waitFor(s,'pilates'),waitFor(s,'running')],[5,10,10]);
});
test('odd values fall back to three seconds',()=>{for(const wait of [null,{},{all:'x'},{all:4,by:{yoga:-1}},[1]])eq(waitFor({wait},'yoga'),3);const s=fresh();delete s.settings.wait;eq(waitFor(validate(s).settings,'yoga'),3)});
test('the minutes shown include the waiting',()=>{const s={items:[t('A'),t('B'),t('Rest',20),t('C'),set()]};eq(estimate(s),110+84);eq(estimate(s,3),110+84+6)});
test('beep volume: middle by default, also after 2.1',()=>{const s=fresh();delete s.settings.volume;eq(validate(s).settings.volume,2)});
import {compose} from '../app/js/engine/compose.js';
import {DISCIPLINES,MINUTES} from '../app/js/content/workouts.js';
test('20 minutes stay 20 minutes with the waiting',()=>{const bad=[];for(const d of DISCIPLINES)for(const t of d.themes)for(const l of [1,2,3])for(const m of t.mins||MINUTES)for(const w of [3,5,10]){
  const c=compose(d.id,t.id,l,m,w),e=estimate({items:c.items.map(i=>({t:'timed',...i}))},w);if(Math.abs(e-m*60)>30||c.items.some(i=>i.sec<10))bad.push(`${c.id} ${w}: ${e-m*60} ${Math.min(...c.items.map(i=>i.sec))}`)}eq(bad,[])});
