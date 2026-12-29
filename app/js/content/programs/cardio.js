import {program,moving} from './kit.js';
export const CARDIO=program({id:'cardio8',name:'Cardio and core',disc:'cardio',weeks:8,pose:'skater',phases:['Find your rhythm','Turn it up'],needs:[],jumps:true,
 about:'Three sessions a week: intervals, legs and lungs, then core with an engine. Every jump has a quiet version, one tap away.',
 guide:['Easy parts: you can talk. Hard parts: a few words at a time.','Land softly, or switch jumping off on the Program page.','Dizzy, chest pain or unusual breathlessness: stop and get medical help.'],
 sources:['who','hiit','core'],checkWeeks:[1,5,8],
 checks:[{id:'sit',name:'Chair stands in one minute',unit:'reps',how:'Stand up fully, sit down lightly, arms crossed. Count the full ones.',step:1,max:80},{id:'plank',name:'Forearm plank',unit:'s',how:'Stop as soon as your back sags.',step:5,max:180}],
 sessions:[
 {id:'A',name:'Intervals',day:0,load:{legs:1,cardio:2},at:moving({warm:'march:s40 shcircle:r8 squatreach:r6 sidestep:s30',cool:'calfst quad breath:s60',parts:[
  [{r:[3,3,4],t:'march/jog/jog:s30/40/45 sidestep/stepjack/jacks:s30/40/45 sqreach:s30/40/45 box:s30/40/45 +kneedrive/kneedrive/hiknees:s40/45',gap:[20,20,15],rest:[60,45,45]}],
  [{r:[3,4,4],t:'stepjack/jacks/jacks:s35/40/45 squatpunch/squatpunch/sqjump:s35/40/35 march/hiknees/hiknees:s35/40/45 sideshuffle/skater/skater:s35/40/45 +stepback/stepback/burpee:s35/40',gap:[20,20,15],rest:[60,45,45]}]]})},
 {id:'B',name:'Legs and lungs',day:2,load:{legs:2,cardio:1},at:moving({warm:'march:s40 legswing:r12 squatreach:r6',cool:'hipflex calfst breath:s60',parts:[
  [{r:[3,3,3],t:'sitstand/squat/squat:r8/12/15 march/jog/skip:s30/40/45 bridge/longbridge/bridge1:r12/12/8 box:s30/40/45',rest:[45,45,30]},{r:[2,2,3],t:'revlunge/revlunge/lungeknee:r8/10/12 sidestep/heelkick/heelkick:s30/40/45 calf:r12/15/20 +stepjack/jacks/jacks:s35/40',rest:[45,45,30]}],
  [{r:[3,3,3],t:'squat/widesquat/sqjump:r12/14/10 stepjack/skip/jacks:s35/40/45 bridge/bridge1/bridge1:r14/8/10 sideshuffle/skater/skater:s35/40/40',rest:[45,30,30]},{r:[2,3,3],t:'revlunge/lungeknee/lungejump:r10/12/10 kneedrive/hiknees/hiknees:s35/40/45 calf:r15/18/20 squatpunch:s35/40/40',rest:[45,30,30]}]]})},
 {id:'C',name:'Core and engine',day:4,load:{core:2,cardio:1},at:moving({warm:'march:s40 catcow:r6 inchworm:r4',cool:'child sphinx openbook:r5 breath:s60',parts:[
  [{r:[3,3,3],t:'toetaps/deadbug/deadbug:r10/8/10 march/jog/jog:s30/40/45 fplank:s20/30/40 birddog:r8/10/10 box:s30/40/45',rest:[45,30,30]},{r:[2,2,3],t:'heeltap/crisscross/crisscross:r12/14/18 sideknee/sideplank/sideplank:s20/25/30 climbslow/climbslow/climber:s20/30/30 +stepjack/heelkick/heelkick:s35/40',rest:[45,30,30]}],
  [{r:[3,3,3],t:'deadbug/legstretch/hollowrock:r8/14/16 stepjack/jacks/jacks:s35/40/45 fplank/shtaps/plankreach:s30/30/35 kneedrive/skip/fastfeet:s35/40/40 boatbent/boat/boat:s20/25/35',rest:[45,30,30]},{r:[2,2,3],t:'scissors:r12/16/20 sideknee/sideplank/hipdips:s25/30/30 climbslow/climber/climber:s25/30/40 superman/swim/swim:s20/30/35',rest:[45,30,30]}]]})}]});
