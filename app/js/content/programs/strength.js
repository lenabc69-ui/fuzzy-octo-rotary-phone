import {program,steps,phaseAt,x} from './kit.js';
// Weeks 1, 4, 8 and 12 are lighter: engine/session.js takes the sets off.
const WARM={A:'march:s35 catcow:r6 squatreach:r6 shcircle:r8',B:'catcow:r6 rollbridge:r5 lungerot:r6 shcircle:r8',C:'march:s35 spinewave:r6 legswing:r10 wallslide:r8'},COOL={A:'hipflex breath:s60',B:'chestwall breath:s60',C:'fig4 breath:s60'};
// Four main lifts stay the whole way, so you can see them grow. The smaller work around them changes with each phase.
const MAIN={A:[['w-goblet','w-row'],['w-floor','w-bridge']],B:[['w-dead','w-press'],['w-lunge','yt']],C:[['w-goblet','w-floor'],['w-dead','w-row']]};
const BARE={A:[['b-squat','b-row'],['b-push','glutebridge']],B:[['b-split','b-push'],['glutebridge','yt']],C:[['b-squat','b-row'],['b-split','b-push']]};
const EXTRA={A:[['b-calf','b-toetap'],['b-calf','hollow'],['b-split','hollow']],B:[['b-birddog','b-calf'],['deadbug','b-calf'],['deadbug','b-squat']],C:[['b-calf','b-birddog'],['b-calf','deadbug'],['b-calf','b-toetap']]};
const HARDBARE={A:['pistol','arch'],B:['pike','arch'],C:['pistol','pike']};
const END={A:'b-plank',B:'sideplank',C:'w-carry'};
const at=id=>(week,level,{bare}={})=>{
  const ph=phaseAt(week),[one,two]=(bare?BARE:MAIN)[id],big=[2,3,3][level-1]+(ph>1&&level!==2||ph>2&&level===2?1:0),mid=[2,2,3][level-1]+(ph>1&&level===2?1:0),used=new Set([...one,...two]);
  const extra=(bare&&level===3?HARDBARE[id]:EXTRA[id][ph-1]).filter(e=>!used.has(e)),rest=level===3?60:45;
  return [{kind:'warm',items:steps(WARM[id],level)},{kind:'super',items:one.map(e=>x(e,big,rest))},{kind:'super',items:two.map(e=>x(e,mid,rest))},
    ...(level>1||ph>1?[{kind:'super',items:extra.map(e=>x(e,2,30))}]:[]),
    {kind:'finish',items:[x(bare&&END[id]==='w-carry'?'b-plank':END[id],level===1?1:2,30)]},{kind:'cool',items:steps(COOL[id],level)}];
};
export const STRENGTH=program({id:'strength12',name:'Strength',disc:'strength',weeks:12,waves:true,pose:'goblet',phases:['Learn','Build','Grow'],needs:['weights'],bareOk:true,rules:{maxRow:2},
 about:'The whole body three times a week, with weights or without. Four main lifts stay with you for twelve weeks, so you can see them grow.',
 guide:['Stop with two or three good repetitions left. Going to the very end is not needed.','When every set reaches the top of its range, the app suggests the next step.','Three seconds down, one second up is a good speed.'],
 sources:['acsm','rest','speed','deload','supersets'],checkWeeks:[1,6,12],
 checks:[{id:'push',name:'Push-ups in a row',unit:'reps',how:'The version you can do well: wall, chair, knees or feet. The same one every time.',step:1,max:80},{id:'sit',name:'Chair stands in one minute',unit:'reps',how:'Stand up fully, sit down lightly, arms crossed.',step:1,max:80},{id:'plank',name:'Forearm plank',unit:'s',how:'Stop as soon as your back sags.',step:5,max:240}],
 sessions:[{id:'A',name:'Squat and row',day:0,at:at('A')},{id:'B',name:'Lift and press',day:2,at:at('B')},{id:'C',name:'Everything together',day:4,at:at('C')}]});
