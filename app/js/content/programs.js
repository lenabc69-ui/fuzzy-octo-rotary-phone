// The ready-made programs. Add one here and it appears in the app.
import {CALISTHENICS} from './program.js';
import {timed} from '../engine/compose.js';
import {STRENGTH} from './programs/strength.js';
import {RUNNING} from './programs/running.js';
import {CARDIO} from './programs/cardio.js';
import {YOGA} from './programs/yoga.js';
import {PILATES} from './programs/pilates.js';
import {SUPPLE} from './programs/mobility.js';
const x=(ex,sets,rest)=>({ex,sets,rest}),m=(list,sec=40)=>list.trim().split(/\s+/).flatMap(k=>timed(k,sec));
const item=(title,sec,pose,note='')=>({title,sec,pose,note});
// A quiet quarter of an hour that suits everyone.
export const GENTLE=[item('Spine waves',90,'fours'),item('Shoulder circles',60,'mountain'),item('Hip flow, side to side',120,'seated'),item('Deep squat and ankles',75,'squat','Hold on to something if you like.'),item('Easy bridge',60,'bridge'),item('Rest',45,'child'),item('Low lunge, left',45,'lunge'),item('Low lunge, right',45,'lunge'),item('Forward fold',60,'pikesit'),item('Lying twist, left',45,'twist'),item('Lying twist, right',45,'twist'),item('Slow breathing',150,'savasana','In for 4, out for 6.')];
const breath=item('Slow breathing',60,'savasana','Long breaths out.');
const warmA=m('march catcow squatreach shcircle',35),warmB=[...m('catcow rollbridge',35),...m('lungerot',25),...m('shcircle',35)];

const [GENTLE8,OLD_STRENGTH,OLD_SUPPLE]=[
{id:'gentle8',name:'Gentle start',weeks:8,builtIn:true,waves:true,needs:[],
 about:'Whole-body basics without equipment, for a first time or after a long pause. Three sessions a week, 15 to 20 minutes each.',
 rules:{maxRow:2},extras:[],gentle:GENTLE,sessions:[
 {id:'A',name:'Squat and push',day:0,blocks:[{kind:'warm',items:warmA},{kind:'super',items:[x('b-squat',2,40),x('b-push',2,50)]},{kind:'super',items:[x('glutebridge',2,30),x('b-birddog',2,40)]},{kind:'finish',items:[x('b-plank',2,30)]},{kind:'cool',items:[...m('hipflex',30),breath]}]},
 {id:'B',name:'Legs and back',day:2,blocks:[{kind:'warm',items:warmB},{kind:'super',items:[x('b-split',2,40),x('b-row',2,50)]},{kind:'super',items:[x('b-calf',2,30),x('b-toetap',2,40)]},{kind:'finish',items:[x('arch',2,30)]},{kind:'cool',items:[...m('chestwall',30),breath]}]},
 {id:'C',name:'Everything, lightly',day:4,blocks:[{kind:'warm',items:warmA},{kind:'super',items:[x('b-squat',2,40),x('b-row',2,50)]},{kind:'super',items:[x('b-push',2,40),x('b-birddog',2,40)]},{kind:'finish',items:[x('sideplank',1,20)]},{kind:'cool',items:[...m('fig4',30),breath]}]}]},
{id:'strength12',name:'Strength at home',weeks:12,builtIn:true,waves:true,needs:['weights'],phases:['Learn','Build','Settle'],
 about:'Whole-body strength with dumbbells or a kettlebell. Three sessions a week, about 25 minutes each and shorter in the lighter weeks. You add weight when the app suggests it.',
 rules:{maxRow:2},extras:[],gentle:GENTLE,sessions:[
 {id:'A',name:'Squat, row and press',day:0,blocks:[{kind:'warm',items:warmA},{kind:'super',items:[x('w-goblet',3,45),x('w-row',3,45)]},{kind:'super',items:[x('w-floor',3,40),x('w-bridge',3,40)]},{kind:'finish',items:[x('b-plank',2,30)]},{kind:'cool',items:[...m('hipflex',30),breath]}]},
 {id:'B',name:'Lift and reach',day:2,blocks:[{kind:'warm',items:warmB},{kind:'super',items:[x('w-dead',3,45),x('w-press',3,45)]},{kind:'super',items:[x('w-lunge',3,40),x('yt',3,35)]},{kind:'finish',items:[x('sideplank',2,20)]},{kind:'cool',items:[...m('chestwall',30),breath]}]},
 {id:'C',name:'Everything together',day:4,blocks:[{kind:'warm',items:warmA},{kind:'super',items:[x('w-goblet',3,40),x('w-floor',3,40)]},{kind:'super',items:[x('w-dead',3,40),x('w-row',3,40)]},{kind:'finish',items:[x('w-carry',2,40)]},{kind:'cool',items:[...m('fig4',30),breath]}]}]},
{id:'supple6',name:'Mobility and core',weeks:6,builtIn:true,needs:[],
 about:'Looser hips and shoulders with a steadier centre. Four sessions a week, 15 to 20 minutes each, no equipment.',
 rules:{maxRow:4},extras:[],gentle:GENTLE,sessions:[
 {id:'A',name:'Hips and centre',day:0,blocks:[{kind:'warm',items:m('catcow squatreach')},{kind:'flow',items:m('hip90 lungerot ankle hipcircle halfsplit frog squatfold',40)},{kind:'super',items:[x('b-toetap',2,25),x('glutebridge',2,30)]},{kind:'cool',items:[...m('fig4',30),breath]}]},
 {id:'B',name:'Shoulders and sides',day:1,blocks:[{kind:'warm',items:m('spinewave shcircle')},{kind:'flow',items:m('wristrock openbook wallslide thread puppy chestwall crescent',45)},{kind:'super',items:[x('sideplank',2,25),x('b-birddog',2,30)]},{kind:'cool',items:[...m('child',45),breath]}]},
 {id:'C',name:'Spine and back',day:3,blocks:[{kind:'warm',items:m('catcow rollbridge')},{kind:'flow',items:m('spinewave openbook sphinx thread seattwist latst puppy',50)},{kind:'super',items:[x('arch',2,25),x('b-plank',2,30)]},{kind:'cool',items:[...m('lietwist',30),breath]}]},
 {id:'D',name:'Whole-body reset',day:5,blocks:[{kind:'warm',items:m('shcircle squatreach')},{kind:'flow',items:m('legswing lungerot inchworm hip90 pancake tabletop squathold downdog pigeon',50)},{kind:'super',items:[x('b-toetap',2,25),x('b-plank',2,30)]},{kind:'cool',items:[...m('legsup',60),breath]}]}]},
];
const mine=(p,legacy)=>({...p,gentle:GENTLE,...(legacy?{legacy}:{})});
// The detailed programs. Two of them replace an older one: whoever is in the middle of that one can finish it.
export const PROGRAMS=[CALISTHENICS,GENTLE8,mine(STRENGTH,OLD_STRENGTH),mine(YOGA),mine(PILATES),mine(SUPPLE,OLD_SUPPLE),mine(RUNNING),mine(CARDIO)];
// The setup for new people.
export const GOALS={start:'Get moving again',strong:'Get stronger',supple:'Move more freely',run:'Run, or run further',fit:'Get fitter and sweat',calm:'Yoga or Pilates',skills:'Learn a handstand or L-sit'};
export const GEAR={weights:'Dumbbells or a kettlebell',band:'Resistance band',wheel:'Ab wheel',blocks:'Yoga blocks'};
export function recommend({goal='start',level=1,days=3,eq=[],likes=[]}={}){
  const has=eq.includes('weights'),all=['weights','band','wheel','blocks'].every(k=>eq.includes(k)),mat=likes.includes('pilates')&&!likes.includes('yoga');
  const [id,why]={
    supple:()=>['supple6','Four short sessions: stretching, and strength through the full range.'],
    run:()=>['running9',level===1?'It starts with one minute of running at a time.':'It starts from what you already run, and builds from there.'],
    fit:()=>['cardio8','Intervals and core, no equipment. Jumping is optional.'],
    calm:()=>mat?['pilates10','You like Pilates: this one builds up to the whole mat.']:['yoga10','The shapes first, then they join up into a flow.'],
    strong:()=>['strength12',has?'Your weights are enough. The app suggests when to go heavier.':'It has a version without weights, and you can switch the day you get some.'],
    skills:()=>level>=2&&all?['calisthenics12','Handstand and L-sit first, with strength around them. Week 1 tests set your steps.']:has?['strength12','A solid base first. The 12-week calisthenics program is a good next step.']:['strength12','A base without equipment first. The 12-week calisthenics program needs a kettlebell, a band, an ab wheel and blocks.'],
    start:()=>['gentle8','No equipment needed. Each exercise starts at a step that suits your level.'],
  }[goal]();
  return {id,why,perWeek:Math.max(2,Math.min(7,days)),bare:id==='strength12'&&!has};
}
// Every exercise with steps that a program can ask for.
export function exercisesOf(p,o={}){
  const blocks=p.sessions.flatMap(s=>s.at?Array.from({length:p.weeks},(_,w)=>s.at(w+1,o.level||2,o)).flat():s.blocks);
  return [...new Set(blocks.flatMap(b=>b.items.map(i=>i.ex)).filter(Boolean))];
}
// Starting steps from the level someone gives. Steps they already have are never touched.
export function startingLevels(p,level,map,have={},o={}){
  const out={};for(const id of exercisesOf(p,{level,...o})){const e=map[id];if(e&&e.by&&have[id]==null)out[id]=e.by[level-1]}
  return out;
}
// What the app remembers about a program that starts.
export const startOf=(p,start,{level=2,bare=false,quiet=false,perWeek}={})=>({programId:p.id,start,weeks:p.weeks,breaks:[],perWeek,v:3,...(p.levels?{level,bare:!!p.bareOk&&bare,quiet:!!p.jumps&&quiet}:{})});
