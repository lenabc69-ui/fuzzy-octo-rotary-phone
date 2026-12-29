import {program,moving} from './kit.js';
export const SUPPLE=program({id:'supple6',name:'Mobility and flexibility',disc:'mobility',weeks:8,pose:'halfsplit',phases:['Open up','Own it'],needs:[],rules:{maxRow:4},
 about:'Four short sessions a week: hips and legs, shoulders and spine, strength through the full range, then long holds. Each large muscle gets about ten minutes a week.',
 guide:['Stretch to a clear pull, never to pain.','Warm muscles stretch better: do not skip the first minutes.','Range you can control stays. That is why one session is strength.'],
 sources:['stretch','stretchlong','who'],checkWeeks:[1,4,8],
 checks:[{id:'fold',name:'Fingertips to the floor',unit:'cm',how:'Stand on your heels and fold with straight legs, no forcing. Measure the gap. Touching is 0.',step:1,max:60,less:true},{id:'hands',name:'Gap between your hands behind your back',unit:'cm',how:'One arm over your shoulder, one from below. Take the wider side. Touching is 0.',step:1,max:50,less:true},{id:'squat',name:'Deep squat hold',unit:'s',how:'Heels down, relaxed breath. Hold on to something if you need it, the same way each time.',step:10,max:180}],
 sessions:[
 {id:'A',name:'Hips and legs',day:0,load:{},at:moving({hold:[45,55,60],warm:'catcow:r6 squatreach:r6 legswing:r12',cool:'fig4 breath:s60',parts:[
  ['hip90:r8 lunge/lunge/couch halfsplit frog/frog/pancake +pigeon sidelunge/sidelunge/cossack:r8 squathold seatfold hamfloor butterfly calfst:s30'],
  ['hip90:r10 lunge/couch/couch halfsplit/halfsplit/splits pigeon/pigeon/lizard frog/pancake/pancake cossack/cossack/cossack:r6/8/10 goodfold:r6/6/8 squathold butterfly hamfloor calfst:s30/35/40']]})},
 {id:'B',name:'Shoulders and spine',day:1,load:{},at:moving({hold:[40,50,60],warm:'shcircle:r8 spinewave:r6 wristrock:r8',cool:'child breath:s60',parts:[
  ['wallslide:r8 pass:r8 thread:r5 chestwall puppy openbook:r5 latst sphinx/cobra/cobra scappush:r6/8/10 upperback ++tabletop:s30 seattwist neck:s25'],
  ['pass:r10 wallslide:r10 puppy tabletop:s20/25/35 chestwall thread:r6 latst sphinx/cobra/camel openbook:r6 +bridgehold upperback neck:s25/30/30 seattwist']]})},
 {id:'C',name:'Strength through the range',day:3,load:{legs:1,core:1},at:moving({warm:'catcow:r6 lungerot:r6 squatfold:r5',cool:'pigeon/pigeon/pigeon:s30 breath:s60',parts:[
  [{r:[2,2,3],t:'prying:r8/10/10 legraise1:r6/8/8 wallslide/ytraise/ytraise:r8/8/10 sidelunge/sidelunge/cossack:r8/10/8 leglifts:r8/10/12 superman:s20/25/30',rest:[40,30,30]},'hamactive:r6/8/8 bridge/longbridge/hamslide:r10/12/8 squathold:s30/40/50 thread:r5'],
  [{r:[2,3,3],t:'sidelunge/cossack/cossack:r8/8/10 hamactive:r6/8/8 ytraise/suppull/suppull:r6/8/10 leglifts:r10/12/14 hamslide/hamslide/bridge1:r6/8/10 ++dolphin:s30 tabletop:s20/25/30',rest:[40,30,30]},'squathold:s40/50/60 legraise1:r6/8/10 openbook:r5']]})},
 {id:'D',name:'Long holds, whole body',day:5,load:{},at:moving({hold:[50,60,60],warm:'child spinewave:r6 hipcircle:r5',cool:'legsup:s60 breath:s60',parts:[
  ['lunge halfsplit fig4 frog puppy latst:s35/40/45 +pigeon ++couch sphinx:s40 lietwist:s40'],
  ['lizard halfsplit pigeon pancake puppy chestwall:s40 +couch:s50 butterfly ++latst sphinx/cobra/camel:s35 lietwist:s40']]})}]});
