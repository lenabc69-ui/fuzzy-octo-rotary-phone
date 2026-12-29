// Short mobility routines by moment and by body part, and four long goals in three stages.
// The lines are read as in workouts.js; the three values are the three mobility stages.
const w=t=>t.trim().split(/\s+/);
export const ROUTINE_MIN=[5,10,15,20];
export const MOMENTS=[
 {id:'wake',name:'Slow start',pose:'fours',about:'For the first minutes of the day, before you feel like moving.',warm:w('child catcow'),cool:w('reach'),hold:[25,30,40],main:`
  spinewave:r4/5/6 squatfold/squatreach/prying:r4/6/8 lungerot:r3/4/6 wristrock/palmlift/palmlift:r6/8/10
  downdog +hip90:r6/8/10 +openbook:r4/5/6 +ankle:r6/8/10 +puppy +squathold`},
 {id:'desk',name:'Desk break',pose:'mountain',about:'Standing or on a chair. No mat, no change of clothes.',warm:w('shcircle neck'),cool:w('latst crescent reach'),hold:[25,30,40],main:`
  upperback wallslide:r6/8/10 chestwall quad
  wristtable +rolldown:r3/4/5 +calfst +kneedrive:r8/10/14 +squathold`},
 {id:'before',name:'Before training',pose:'legswing',about:'Moving, never long holds. You should feel awake, not tired.',warm:w('march shcircle'),cool:w('reach'),hold:[20,25,30],main:`
  legswing:r8/10/12 inchworm:r3/4/5 lungerot:r3/4/5 squatreach:r5/6/8 scappush:r6/8/10
  +ankle:r6/8/10 +hipcircle:r5/6/8 +bridge/bridge/bridge1:r8/12/8 +wristrock:r6/8/10 +lungeknee:r6/8/12`},
 {id:'after',name:'After training',pose:'pigeon',about:'Calm holds while you are still warm.',warm:w('child'),cool:w('legsup'),hold:[30,45,60],main:`
  hipflex/couch/couch fig4/fig4/pigeon seatfold/seatfold/halfsplit chestwall
  latst +calfst +butterfly/frog/frog +puppy +lietwist +upperback`},
 {id:'bed',name:'Before bed',pose:'legraise',about:'Lying and sitting only, with long breaths out.',warm:w('breath'),cool:w('still'),hold:[35,50,60],main:`
  neck child fig4/fig4/pigeon lietwist
  butterfly +happy +hamfloor +openbook +upperback +legsup`}];
export const AREAS=[
 {id:'hips',name:'Hips',pose:'pigeon',about:'For sitting low, long steps and an easier lower back.',warm:w('catcow'),cool:w('child'),hold:[30,40,50],main:`
  hip90:r6/8/10 hipflex/lizard/lizard fig4/pigeon/pigeon squathold
  hipcircle:r5/6/8 +butterfly/frog/frog +lungerot:r4/5/6 +sidelunge/cossack/cossack:r6/8/10 +puppy`},
 {id:'hamstrings',name:'Hamstrings',pose:'halfsplit',about:'Half long holds, half active lifts: that is what makes the range stay.',warm:w('squatfold'),cool:w('happy'),hold:[30,45,60],main:`
  hamactive:r6/8/10 hamfloor/halfsplit/halfsplit seatfold legraise1:r6/8/10
  goodfold:r5/6/8 +calfst +pancake +leglifts:r6/10/14 +downdog`},
 {id:'shoulders',name:'Shoulders',pose:'puppy',about:'Arms overhead without your back helping.',warm:w('shcircle'),cool:w('child'),hold:[30,40,50],main:`
  pass:r6/8/10 wallslide/ytraise/ytraise:r6/8/10 puppy/puppy/dolphin chestwall
  openbook:r5/6/8 +latst +scappush:r6/8/10 +thread:r4/5/6 +tabletop +upperback`},
 {id:'wrists',name:'Wrists',pose:'fours',about:'Very light and often. Shake them out between moves.',warm:w('shcircle'),cool:w('child'),hold:[20,30,40],main:`
  wristrock:r8/10/12 palmlift:r8/10/12 wristst/wristst/tabletop scappush:r6/8/10
  bear +pass:r6/8/10 +downdog +tabletop/tabletop/wristst +upperback +wallslide:r6/8/10`},
 {id:'spine',name:'Spine',pose:'twist',about:'Round, arch, bend and turn, each within what feels easy.',warm:w('catcow'),cool:w('happy'),hold:[25,35,45],main:`
  spinewave:r5/6/8 openbook:r5/6/8 sphinx/cobra/camel seattwist
  crescent +rolldown:r3/4/5 +thread:r4/5/6 +swan:r4/5/6 +bridgehold +lietwist`},
 {id:'ankles',name:'Ankles',pose:'calfraise',about:'The quiet reason why deep squats feel hard.',warm:w('march'),cool:w('calfst fold legsup'),hold:[25,35,45],main:`
  ankle:r8/10/12 calfst squathold calf:r10/12/15
  prying:r5/6/8 +squatfold:r5/6/8 +tree +legswing:r8/10/12 +downdog`}];
const stage=(name,check,main)=>({name,check,main});
export const PATHS=[
 {id:'splits',name:'Front splits',pose:'splits',about:'Two or three times a week. Some bodies need months, some years, and hips differ: progress is what counts.',hold:[45],warm:w('squatfold legswing'),cool:w('happy breath'),stages:[
  stage('Open both ends','Half split for 30 seconds on each side: front leg straight, back long.',`
   hipflex hamactive:r6 halfsplit legraise1:r6 butterfly +hamfloor +fig4 +quad +seatfold +leglifts:r6`),
  stage('Slide down','Splits with your hands on blocks or books, 30 seconds on each side, hips facing forwards.',`
   couch lizard hamactive:r8 splits:s40 legraise1:r8 +halfsplit +pigeon +leglifts:r10 +seatfold`),
  stage('Settle in','Splits with your hips less than a hand’s height from the floor, 30 seconds on each side.',`
   couch lizard hamactive:r10 splits:s60 leglifts:r14 +halfsplit:s60 +pigeon:s60 +legraise1:r10 +pancake`)]},
 {id:'squat',name:'Resting in a deep squat',pose:'squat',about:'Ankles, hips, then time at the bottom. A little every day works better than a lot once.',hold:[40],warm:w('march catcow'),cool:w('happy breath'),stages:[
  stage('Get there','Deep squat for 30 seconds holding a door frame, heels on the floor.',`
   ankle:r8 calfst squatfold:r5 hip90:r6 squathold:s30 +butterfly +goodfold:r5 +lungerot:r4 +fig4`),
  stage('Let go','Deep squat for 45 seconds without holding on, heels on the floor.',`
   ankle:r10 prying:r6 sidelunge:r8 squathold:s45 tempo:r6 +frog +squatreach:r6 +couch +calfst:s50`),
  stage('Rest there','Two minutes in a deep squat, breathing calmly, heels on the floor.',`
   ankle:r12 prying:r10 cossack:r8 squathold:s60 squatreach:r8 +tempo:r8 +frog:s60 +lizard +pigeon`)]},
 {id:'shoulders',name:'Open shoulders',pose:'pike',about:'For arms straight overhead: handstands, presses, and a taller back.',hold:[40],warm:w('shcircle catcow'),cool:w('child breath'),stages:[
  stage('Space','Back against a wall, ribs down: your thumbs come within a hand’s width of the wall above your head.',`
   wallslide:r6 puppy chestwall pass:r6 openbook:r5 +latst +thread:r5 +scappush:r6 +upperback`),
  stage('Control','Your thumbs touch the wall above your head, and your back does not arch.',`
   pass:r8 ytraise:r8 puppy:s50 dolphin:s30 wallslide:r8 +chestwall:s50 +tabletop +scappush:r8 +latst:s50`),
  stage('Strength at the end','Lying on your front, arms long: lift a towel held wide off the floor for 10 seconds.',`
   pass:r10 dolphin:s45 ytraise:r12 puppy:s60 suppull:r12 +tabletop:s50 +scappush:r12 +chestwall:s60 +latst:s60`)]},
 {id:'bridge',name:'Full bridge',pose:'wheel',about:'Hips and shoulders do the opening, so your lower back does not have to. Skip it if your back or wrists hurt.',hold:[35],warm:w('catcow wristrock'),cool:w('happy child breath'),stages:[
  stage('Hips and chest','Reverse tabletop for 30 seconds with your hips level.',`
   hipflex bridgehold cobra puppy scappush:r6 +chestwall +bridge:r10 +tabletop:s20 +palmlift:r8`),
  stage('Longer bends','Reverse tabletop for 45 seconds, and camel for 30 seconds without any pinch.',`
   couch bridgehold:s45 camel:s30 puppy:s45 tabletop:s35 +chestwall:s45 +pass:r8 +dolphin:s30 +bridge1:r8`),
  stage('Push up','Full bridge for 10 seconds, no pinch in your lower back, shoulders or wrists.',`
   couch:s45 camel:s40 dolphin:s40 wheel:s20 child:s40 +tabletop:s45 +puppy:s60 +pass:r10 +bridge1:r10`)]}];
