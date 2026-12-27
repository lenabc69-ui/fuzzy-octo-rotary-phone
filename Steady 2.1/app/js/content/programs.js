// The ready-made programs. Add one here and it appears in the app.
import {CALISTHENICS} from './program.js';
import {timed} from '../engine/compose.js';
const x=(ex,sets,rest)=>({ex,sets,rest}),m=(list,sec=40)=>list.trim().split(/\s+/).flatMap(k=>timed(k,sec));
const item=(title,sec,pose,note='')=>({title,sec,pose,note});
// A quiet quarter of an hour that suits everyone.
export const GENTLE=[item('Spine waves',90,'fours'),item('Shoulder circles',60,'mountain'),item('Hip flow, side to side',120,'seated'),item('Deep squat and ankles',75,'squat','Hold on to something if you like.'),item('Easy bridge',60,'bridge'),item('Rest',45,'child'),item('Low lunge, left',45,'lunge'),item('Low lunge, right',45,'lunge'),item('Forward fold',60,'pikesit'),item('Lying twist, left',45,'twist'),item('Lying twist, right',45,'twist'),item('Slow breathing',150,'savasana','In for 4, out for 6.')];
const breath=item('Slow breathing',60,'savasana','Long breaths out.');
const warmA=m('march catcow squatreach shcircle',35),warmB=[...m('catcow rollbridge',35),...m('lungerot',25),...m('shcircle',35)];

export const PROGRAMS=[CALISTHENICS,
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
// The setup for new people.
export const GOALS={start:'Get moving again',strong:'Get stronger',supple:'Move more freely',skills:'Learn a handstand or L-sit'};
export const GEAR={weights:'Dumbbells or a kettlebell',band:'Resistance band',wheel:'Ab wheel',blocks:'Yoga blocks'};
export function recommend({goal='start',level=1,days=3,eq=[]}={}){
  const all=['weights','band','wheel','blocks'].every(k=>eq.includes(k));
  let id='gentle8',why='No equipment needed. Each exercise starts at a step that suits your level.';
  if(goal==='supple'){id='supple6';why='Mostly movement and stretching, with a little core work.'}
  else if(goal==='skills'&&level>=2&&all){id='calisthenics12';why='Handstand and L-sit first, with strength around them. Week 1 tests set your steps.'}
  else if(goal!=='start'&&eq.includes('weights')){id='strength12';why=goal==='skills'?'A solid base first. The 12-week calisthenics program is a good next step.':'Your weights are enough. The app suggests when to go heavier.'}
  else if(goal==='skills')why='A base without equipment first. The 12-week calisthenics program needs a kettlebell, a band, an ab wheel and blocks.';
  const p=PROGRAMS.find(q=>q.id===id);return {id,why,perWeek:Math.max(2,Math.min(7,days))};
}
// Starting steps from the level someone gives. Steps they already have are never touched.
export function startingLevels(p,level,map,have={}){
  const out={};for(const s of p.sessions)for(const b of s.blocks)for(const i of b.items){const e=map[i.ex];if(e&&e.by&&have[e.id]==null)out[e.id]=e.by[level-1]}
  return out;
}
