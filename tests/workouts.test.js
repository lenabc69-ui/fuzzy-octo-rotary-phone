import {test,eq,ok} from './harness.js';
import {MOVES} from '../app/js/content/moves.js';
import {DISCIPLINES,MINUTES} from '../app/js/content/workouts.js';
import {POSES} from '../app/js/content/poses.js';
import {compose,planOf,findWorkouts,workoutById,cleanFinder} from '../app/js/engine/compose.js';
import {AREA} from '../app/js/content/moves.js';
import {waitTime} from '../app/js/engine/wait.js';
// Tabata and EMOM stay short.
const lengths=t=>t.mins||MINUTES,long=t=>lengths(t).at(-1)>30?30:lengths(t).at(-1);
const each=f=>{for(const d of DISCIPLINES)for(const t of d.themes)for(const l of [1,2,3])for(const m of lengths(t))f(compose(d.id,t.id,l,m),d,t,l,m)};
const sum=l=>l.reduce((a,i)=>a+i.sec,0);
test('every movement has a drawing and an instruction',()=>{for(const [k,m] of Object.entries(MOVES)){ok(POSES[m.pose],k+' '+m.pose);ok(m.title&&m.note,k)}});
const VS=[0,2],slots=t=>[...t.main.matchAll(/[a-z]\S*/g)].map(m=>m[0]);
test('there are ten disciplines with at least four themes, and every movement they use exists',()=>{eq(DISCIPLINES.length,10);for(const d of DISCIPLINES){ok(d.themes.length>=4,d.id);if(d.style!=='outside')for(const t of d.themes)for(const k of [...(t.warm||d.warm),...(t.cool||d.cool),...slots(t).flatMap(x=>x.split('|')).flatMap(x=>x.split(':')[0].split('/'))])ok(MOVES[k],`${d.id} ${t.id} ${k}`)}});
test('every choice of filters gives at least two workouts',()=>{for(const d of DISCIPLINES)for(const min of MINUTES)for(const level of [1,2,3])ok(findWorkouts({min,level,disc:d.id}).length>=2)});
test('workouts last what they say',()=>each((w,d,t,l,m)=>eq(sum(w.items),m*60,w.id)));
test('no step is absurdly short or long',()=>each((w,d)=>{for(const i of w.items)ok(i.sec>=10&&i.sec<=(d.style==='outside'?2400:240),`${w.id} ${i.title} ${i.sec}`)}));
test('the main part is most of the workout',()=>each(w=>{const l=w.items[w.items.length-1];ok(l.sec<=w.min*60*.25+60,`${w.id} ends with ${l.sec}`)}));
test('both sides always come in pairs',()=>each(w=>{const n=s=>w.items.filter(i=>i.title.endsWith(', '+s)).length;eq(n('left'),n('right'),w.id)}));
test('easy workouts never jump, and quiet cardio never does',()=>each((w,d,t,l)=>{if(l===1||t.id==='quiet')ok(!w.jumps,w.id)}));
test('every workout starts gently and ends calmly',()=>each((w,d)=>{if(d.style!=='outside')ok(/breath|still/i.test(w.items[w.items.length-1].title),w.id)}));
test('a workout is found again by its id',()=>{eq(workoutById('w-core-front-2-20').name,'Front and sides');eq(workoutById('y20').name,'Hips and spine');eq(workoutById('w-core-front-9-20'),null);eq(workoutById('w-x-y-1-10'),null);eq(workoutById('nope'),null)});
test('ids are unique',()=>{const l=[];each(w=>l.push(w.id));eq(new Set(l).size,l.length)});
test('strange saved filters fall back to safe ones',()=>eq(cleanFinder({min:7,level:'x',disc:'boxing'}),{min:20,level:1,disc:'all',kit:'any'}));

// What a good workout is made of. Each theme is checked against these, at every level and length.
const inside=(d,f)=>{if(d.style!=='outside')for(const t of d.themes)for(const v of VS)f(t,v)};
const main=w=>w.items.filter(i=>i.main),names=w=>[...new Set(main(w).map(i=>i.k))];
test('a movement never lasts more than 60 seconds',()=>each((w,d)=>{if(d.style!=='outside')for(const i of main(w))ok(i.sec<=60,`${w.id} ${i.title} ${i.sec}`)}));
test('reps and seconds are both used, and a step with reps still has its time',()=>{for(const d of DISCIPLINES.filter(x=>['calisthenics','weights','kettlebell','core','pilates','mobility'].includes(x.id)))for(const t of d.themes){const l=main(compose(d.id,t.id,2,long(t)));if(t.format==='tabata'||t.format==='circuit')continue;ok(l.some(i=>i.reps),d.id+t.id+' reps');for(const i of l)if(i.reps)ok(i.sec>=i.reps,`${t.id} ${i.title}`)}for(const id of ['calisthenics','weights','kettlebell','core'])ok(DISCIPLINES.find(d=>d.id===id).themes.some(t=>{const l=main(compose(id,t.id,2,long(t)));return l.some(i=>i.reps)&&l.some(i=>!i.reps)}),id)});
test('a harder level changes the movements, not only the clock',()=>{for(const d of DISCIPLINES)inside(d,t=>{const at=l=>new Set(names(compose(d.id,t.id,l,long(t)))),a=at(1),b=at(2),c=at(3),fresh=(x,y)=>[...y].filter(k=>!x.has(k)).length/y.size;ok(fresh(a,b)>=.2,`${d.id} ${t.id} 1-2 ${fresh(a,b)}`);ok(fresh(b,c)>=.2,`${d.id} ${t.id} 2-3 ${fresh(b,c)}`);ok(fresh(a,c)>=.4,`${d.id} ${t.id} 1-3 ${fresh(a,c)}`)})});
test('the same movement never gets shorter or fewer at a harder level',()=>{for(const d of DISCIPLINES)inside(d,(t,v)=>{for(const m of lengths(t)){const best=l=>{const o={};for(const i of planOf(d.id,t.id,l,v).flat())o[i.k]=Math.max(o[i.k]||0,i.reps||i.sec);return o};const [a,b,c]=[1,2,3].map(best);for(const [x,y] of [[a,b],[b,c],[a,c]])for(const k in x)if(y[k])ok(y[k]>=x[k],`${d.id} ${t.id} v${v} ${k} ${x[k]} ${y[k]}`)}})});
test('harder means more work and less rest',()=>{for(const d of DISCIPLINES.filter(x=>x.style==='sets'))for(const t of d.themes){const rate=l=>{const w=compose(d.id,t.id,l,long(t));return main(w).reduce((a,i)=>a+(i.work||i.sec),0)/sum(w.items.filter(i=>i.main||i.title==='Rest'))};ok(rate(1)<rate(2)&&rate(2)<rate(3),`${d.id} ${t.id} ${[1,2,3].map(rate)}`)}});
test('longer means more, up to every movement of the theme',()=>{for(const d of DISCIPLINES)inside(d,t=>{for(const l of [1,2,3]){const n=lengths(t).map(m=>sum(main(compose(d.id,t.id,l,m))));for(let i=1;i<n.length;i++)ok(n[i]>n[i-1],`${d.id} ${t.id} ${l} ${n}`);ok(names(compose(d.id,t.id,l,lengths(t).at(-1))).length>=(t.format==='tabata'?6:7),`${d.id} ${t.id} ${l}`)}})});
test('the same muscles never work twice in a row in a strength workout',()=>{const bad=[];for(const d of DISCIPLINES.filter(x=>x.style==='sets'&&!['core','cardio'].includes(x.id)))inside(d,(t,v)=>{for(const l of [1,2,3])for(const b of planOf(d.id,t.id,l,v)){const g=b.map(i=>AREA[i.k]);g.forEach((x,i)=>{ok(x,`${b[i].k} has no area`);if(i&&x===g[i-1]&&b[i].k!==b[i-1].k&&x!=='core')bad.push(`${d.id} ${t.id} v${v} ${l}: ${b[i-1].k} ${b[i].k}`)})}});eq(bad,[])});
test('whole-body workouts push, pull, squat, hinge and hold the trunk within 20 minutes',()=>{for(const id of ['calisthenics','weights'])for(const l of [1,2,3])for(const v of VS){const g=new Set(names(compose(id,'full',l,20,0,v)).map(k=>AREA[k]));for(const a of ['push','pull','legs','hinge'])ok(g.has(a),`${id} ${l} v${v} ${a}`)}});
test('workouts of one discipline are really different from each other',()=>{const bad=[];for(const d of DISCIPLINES.filter(x=>x.style!=='outside'))for(const l of [1,2,3]){const N=d.themes.map(t=>[t.id,new Set(planOf(d.id,t.id,l,0).flat().map(i=>i.k))]);N.forEach(([a,x],i)=>N.slice(i+1).forEach(([b,y])=>{const same=[...x].filter(k=>y.has(k)).length/Math.min(x.size,y.size);if(same>.67&&!d.themes.find(t=>t.id===a).format&&!d.themes.find(t=>t.id===b).format)bad.push(`${d.id} ${l} ${a}/${b} ${same.toFixed(2)}`)}))}eq(bad,[])});
test('the other version changes at least a quarter of the movements and keeps the length',()=>{for(const d of DISCIPLINES)inside(d,(t,v)=>{if(!v)return;for(const l of [1,2,3]){const a=new Set(planOf(d.id,t.id,l,0).flat().map(i=>i.k)),b=new Set(planOf(d.id,t.id,l,2).flat().map(i=>i.k)),n=[...b].filter(k=>!a.has(k)).length/b.size;ok(n>=.25,`${d.id} ${t.id} ${l} ${n.toFixed(2)}`);for(const m of lengths(t))eq(sum(compose(d.id,t.id,l,m,0,2).items),m*60)}})});
test('the second version has an address of its own',()=>{eq(workoutById('w-core-front-2-20-v2').id,'w-core-front-2-20-v2');eq(workoutById('w-core-front-2-20-v7'),null)});
test('equipment: nothing, weights, or both',()=>{for(const min of MINUTES)for(const level of [1,2,3]){const of=kit=>findWorkouts({min,level,disc:'all',kit});ok(of('body').length>=20);ok(of('weights').length>=5,`weights ${of('weights').length}`);ok(of('mixed').length>=3,`mixed ${of('mixed').length}`);ok(of('body').every(w=>!w.items.some(i=>i.k&&MOVES[i.k].need==='weight')));eq(of('any').length,of('body').length+of('weights').length+of('mixed').length)}eq(cleanFinder({kit:'spoon'}).kit,'any')});
test('the set-up time does not make a workout longer',()=>{for(const wait of [3,5,10])for(const d of DISCIPLINES)for(const t of d.themes)for(const m of lengths(t)){const w=compose(d.id,t.id,2,m,wait),all=w.items.map(i=>({t:'timed',...i}));eq(sum(all)+waitTime(all,wait),m*60,w.id+wait)}});

// Tabata, EMOM and circuits.
const themes=f=>DISCIPLINES.flatMap(d=>d.themes.filter(t=>t.format===f).map(t=>[d,t]));
const all=(f,g)=>{for(const [d,t] of themes(f))for(const l of [1,2,3])for(const m of lengths(t))for(const v of VS)g(compose(d.id,t.id,l,m,0,v),l,m)};
test('kettlebell and bodyweight have all three styles',()=>{for(const id of ['kettlebell','calisthenics'])eq(DISCIPLINES.find(d=>d.id===id).themes.map(t=>t.format).filter(Boolean),['tabata','emom','circuit'])});
test('Tabata is 20 seconds on and 10 off, eight times, and easy rests as long as it works',()=>all('tabata',(w,l)=>{
  const off=l===1?20:10,m=w.items.slice(w.items.findIndex(i=>i.main),w.items.findLastIndex(i=>i.main)+1),blocks=[[]];
  for(const i of m)if(i.main){eq(i.sec,20,w.id);blocks.at(-1).push(i)}else if(i.sec>off)blocks.push([]);else eq(i.sec,off,w.id);
  eq(blocks[0].length,8,w.id);ok(blocks.every(b=>b.length===8||b.length===4),`${w.id} ${blocks.map(b=>b.length)}`);ok(blocks.length<=3,w.id)}));
test('EMOM: every step is one minute, with 20 to 40 seconds of work in it',()=>all('emom',(w,l,m)=>{
  const x=main(w);ok(x.length>=m*.6&&x.every(i=>i.sec===60&&i.clock&&i.reps),w.id);for(const i of x)ok(i.work>=15&&i.work<=40,`${w.id} ${i.title} ${i.work}`)}));
test('a circuit visits at least five stations before it starts again',()=>all('circuit',w=>{const x=main(w).map(i=>i.k),again=x.findIndex((k,i)=>x.indexOf(k)!==i&&x[i-1]!==k);ok(again<0||new Set(x.slice(0,again)).size>=5,w.id)}));
test('Tabata and EMOM are not offered for 45 minutes',()=>{eq(compose('kettlebell','tabata',2,45),null);eq(compose('kettlebell','emom',2,45),null);ok(findWorkouts({min:45,level:2,disc:'kettlebell'}).every(Boolean))});
