import {program,moving} from './kit.js';
const hold=[40,45,50];
export const YOGA=program({id:'yoga10',name:'Yoga, step by step',disc:'yoga',weeks:10,pose:'warrior2',phases:['Learn the shapes','Link them','Let it flow'],needs:[],
 about:'Three sessions a week: one strong, one for balance, one long and slow. The shapes come first, then they join up.',
 guide:['Breathe through your nose if you can. If your breath gets short, come out of the pose.','A block, a book or a chair makes a pose better, not easier.','Wrists tired? Do down dog and plank on your forearms.'],
 sources:['yoga','who'],checkWeeks:[1,5,10],
 checks:[{id:'tree',name:'Balance on one leg',unit:'s',how:'Eyes open, hands on your hips. Take your less steady side. Stop at 60 seconds.',step:5,max:60},{id:'fold',name:'Fingertips to the floor',unit:'cm',how:'Stand on your heels and fold with straight legs, no forcing. Measure the gap. Touching is 0.',step:1,max:60,less:true},{id:'plank',name:'Forearm plank',unit:'s',how:'Stop as soon as your back sags.',step:5,max:180}],
 sessions:[
 {id:'A',name:'Strong and grounded',day:0,load:{legs:1,core:1,wrists:1},at:moving({hold,warm:'child catcow:r6 squatreach:r6',cool:'lietwist still:s60',parts:[
  ['reach crescent chair warrior2 downdog lunge/highlunge/highlunge triangle/triangle/sideangle warrior1 plank:s20/30/45 ++halfmoon sphinx/cobra/cobra child +goodfold:r6 bridgehold fig4 seatfold'],
  [{r:[2,2,3],t:'reach:s15 fold:s20 downdog:s30 plank:s15/20/30 sphinx/cobra/cobra:s20 downdog:s20',rest:[20,15,15]},'warrior1 warrior2 sideangle/sideangle/triangle chair +highlunge ++warrior3 goodfold:r5 child bridgehold/bridgehold/wheel seatfold'],
  [{r:[2,3,3],t:'reach:s15 fold:s15 lunge/highlunge/highlunge:s20 downdog:s20 plank:s20/25/30 cobra:s20 downdog:s20',rest:[15,15,15]},'warrior1 warrior2 triangle +sideangle ++halfmoon chair/chair/crow squathold child bridgehold/bridgehold/wheel seatfold']]})},
 {id:'B',name:'Balance and centre',day:2,load:{core:1,legs:1},at:moving({hold,warm:'breath catcow:r6 shcircle:r8',cool:'happy still:s60',parts:[
  ['rolldown:r4 crescent tree squathold highlunge/highlunge/warrior3 warrior2 downdog boatbent/boat/boat:s20/30/35 birddog:r6/8/8 sideknee/sideplank/sideplank:s20/25/30 +eagle +triangle ++halfmoon superman:s20/25/30 child bridgehold fig4 seattwist'],
  ['rolldown:r4 tree/tree/eagle warrior1 eagle/warrior3/warrior3 fplank/dolphin/dolphin:s20/30/35 boat:s20/30/40 sideknee/sideplank/hipdips:s25/30/35 crescent downdog +triangle +tabletop:s25/30/35 ++halfmoon birddog:r6/8/10 child fig4 seattwist'],
  ['rolldown:r4 tree/eagle/eagle warrior3 triangle/halfmoon/halfmoon chair/chair/crow plank:s20/30/45 sideplank/sideplank/hipdips:s25/30/40 boat:s25/35/45 crescent downdog +dolphin +highlunge ++warrior1 tabletop:s25/30/35 child fig4 seattwist']]})},
 {id:'C',name:'Long and slow',day:4,load:{},at:moving({hold:[45,50,60],warm:'breath neck',cool:'legsup:s60 breath:s60',parts:[
  ['child butterfly thread:s30 lunge halfsplit fig4 puppy +latst ++pancake seatfold sphinx openbook:r5 hamfloor lietwist +chestwall'],
  ['puppy fig4/pigeon/pigeon lunge/lizard/lizard halfsplit frog latst +chestwall:s30 +thread:s30 ++camel:s30 sphinx/cobra/cobra:s30 butterfly seatfold hamfloor lietwist'],
  ['puppy/puppy/camel:s35 lunge/lizard/couch halfsplit/halfsplit/splits fig4/pigeon/pigeon butterfly/frog/pancake thread:s30 sphinx latst +chestwall ++puppy seatfold hamfloor lietwist']]})}]});
