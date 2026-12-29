// The ten disciplines and their themes; engine/compose.js turns them into 10, 20, 30 or 45 minutes at three levels.
// How to read a theme. One line is one block, one word is one place in it:
//   squat/tempo/pistolbox:r8/10/8   easy, medium and hard version of the movement (see moves.js), then 8, 10 or 8 reps
//   plank:s30/40/50                 seconds instead of reps. No numbers: 8/10/12 reps, or the seconds of the discipline
//   a:r|b:r                         the part after the bar belongs to the other version of the workout
//   +a                              only when there is time for it (longer flows)
// Large movements come first, and two neighbours never ask for the same muscles. tests/workouts.test.js checks all of it.
import {EXTRA} from './formats.js';
export const LEVELS={1:'Easy',2:'Medium',3:'Hard'};
export const MINUTES=[10,20,30,45];
export const KITS={any:'Any',body:'Bodyweight',weights:'Weights',mixed:'Mixed'};
const w=t=>t.trim().split(/\s+/);
export const DISCIPLINES=[
{id:'yoga',name:'Yoga',style:'flow',warm:w('child catcow thread'),cool:w('lietwist still'),themes:[
 {id:'hips',name:'Hips and spine',pose:'pigeon',about:'Slow and low to the ground.',main:`
  downdog lunge/lunge/lizard|highlunge/lizard/lizard +halfsplit/lungerot/halfsplit sphinx/cobra/camel|puppy/puppy/cobra
  fig4/pigeon/pigeon|butterfly/butterfly/pigeon +squathold hip90/hip90/pancake|squathold/frog/frog
  bridgehold/bridgehold/wheel +seattwist/boat/splits seatfold|pancake`},
 {id:'flow',name:'Standing flow',pose:'warrior2',about:'On your feet, one breath per move.',main:`
  reach downdog|fold/downdog/downdog warrior2 triangle/triangle/sideangle|warrior1/sideangle/triangle
  chair/chair/crow|crescent/chair/crow tree/warrior1/warrior3|tree/highlunge/halfmoon
  +crescent/highlunge/highlunge|triangle +child/plank/plank +fold/cobra/halfmoon|sphinx/cobra/sideplank`},
 {id:'morning',name:'Morning salutations',pose:'downdog',about:'To wake up. Always the same loop, so it soon flows.',warm:w('reach catcow'),main:`
  fold downdog/plank/plank|catcow/plank/dolphin sphinx/cobra/cobra downdog
  lunge/highlunge/highlunge|crescent/lunge/lizard +warrior1/warrior1/warrior2|warrior2/warrior2/sideangle chair|squathold
  +child/downdog/sideplank +bridgehold/bridgehold/wheel +halfsplit/halfsplit/halfmoon`},
 {id:'balance',name:'Balance and focus',pose:'tree',about:'One leg at a time. A wall nearby is welcome.',main:`
  reach tree/tree/eagle|crescent/eagle/tree squathold/warrior3/warrior3
  highlunge/eagle/halfmoon|warrior1/highlunge/halfmoon downdog +warrior1/triangle/sideplank
  +boatbent/boat/boat +crescent/halfmoon/crow fold|squathold +seatfold`},
 {id:'back',name:'Open chest and back',pose:'camel',about:'Gentle backbends, each one followed by rest.',main:`
  sphinx/cobra/cobra|puppy/sphinx/cobra downdog/downdog/dolphin lunge/crescent/highlunge|lunge/highlunge/lizard
  superman/superman/camel:s20/30/30 child +puppy bridgehold/bridgehold/wheel
  +openbook +tabletop/tabletop/couch seattwist/pigeon/pigeon|openbook/seattwist/seattwist +seatfold`},
 {id:'evening',name:'Slow evening',pose:'child',about:'Close to the floor, dim light, long breaths out.',warm:w('breath neck'),cool:w('legsup still'),main:`
  child butterfly/puppy/puppy|seattwist/butterfly/butterfly fig4/fig4/pigeon|fig4/pigeon/pigeon
  seatfold/seatfold/pancake +sphinx/sphinx/lizard|thread +openbook/halfsplit/halfsplit
  +happy/happy/frog lietwist +bridgehold/hamfloor/splits|bridgehold`}]},
{id:'pilates',name:'Pilates',style:'flow',warm:w('breath catcow rollbridge'),cool:w('mermaid happy still'),themes:[
 {id:'core',name:'Centre and back',pose:'hundred',about:'Small, precise work for your trunk.',main:`
  hundredeasy/hundred/hundred:s40/50/60 toetaps/legstretch/dblstretch:r10/12/12|heeltap/scissors/dblstretch:r10/12/12 halfroll/rollup/teaser:r5/6/6
  swan:r5/6/6|superman/swim/swim:s25/35/45 +birddog/crisscross/crisscross:r8/12/16 fplank/plank/legpull:s20/30/40
  +heeltap/scissors/scissors:r12/14/18|toetaps/crisscross/revcrunch:r10/12/12 +child spinestretch/saw/saw:r5/6/6`},
 {id:'legs',name:'Hips and legs',pose:'sidekick',about:'Side-lying and bridge work. Kind to your wrists.',main:`
  rollbridge/bridge/bridge1:r6/10/8 legcircle:r6/8/10|clam/legcircle/legcircle:r10/8/10 clam/sidekick/sidekick:r10/12/15
  sidelift:r10/12/15|sidekick/sidelift/sidelift:r8/12/15 swim/swim/longbridge:s25/35/45|swan:r5/6/8 +toetaps/scissors/teaser:r10/12/5
  +spinestretch/legraise1/legraise1:r5/8/10 +fig4/fig4/pigeon:s30/30/35 +legstretch/legstretch/dblstretch:r10/14/12`},
 {id:'classic',name:'Classic mat',pose:'teaser',about:'The traditional order, from the hundred to the seal of the back.',main:`
  hundredeasy/hundred/hundred:s40/50/60 halfroll/rollup/rollup:r5/6/8 legcircle:r5/6/8 legstretch/legstretch/dblstretch:r10/12/12|toetaps/dblstretch/crisscross:r10/10/16
  spinestretch/saw/saw:r5/6/6 +swan:r4/5/6 +rollbridge/bridge1/bridge1:r6/8/10|sidekick:r8/10/12
  +sidelift/sidekick/teaser:r8/10/6 +child/sideknee/hipdips:s25/20/25 mermaid/swim/legpull:s25/30/40|swim/plank/legpull:s25/30/40`},
 {id:'posture',name:'Back and posture',pose:'swan',about:'For shoulders that round and backs that sit all day.',main:`
  catcow/spinewave/rolldown:r6/6/5 swan:r5/6/8|superman/suppull/suppull:r6/8/10 birddog/swim/swim:s30/35/45
  scappush/ytraise/ytraise:r6/8/10|wallslide/ytraise/ytraise:r8/8/10 child openbook/thread/thread:r5/5/6 +rollbridge/bridge/longbridge:r6/10/10
  +halfroll/halfroll/rollup:r5/6/6 +spinestretch/saw/saw:r5/6/6 +mermaid/tabletop/dolphin:s25/25/35`},
 {id:'arms',name:'Arms and waist',pose:'pushup',about:'Plank work and turns. Rest your wrists whenever you like.',strong:true,main:`
  bear/plank/legpull:s20/35/40 child wallpush/kneepush/closepush:r8/8/8|scappush/scappush/pushups:r8/10/8 sideknee/sideplank/hipdips:s20/30/30
  toetaps/crisscross/ribtwist:r10/14/20|heeltap/ribtwist/crisscross:r12/16/20 +birddog/updown/updown:r8/6/8 +tabletop
  +spinestretch/saw/saw:r5/6/6 +halfroll/boat/teaser:s20/25/30 +mermaid:s25`}]},
{id:'calisthenics',name:'Calisthenics',style:'sets',warm:w('march shcircle catcow squatreach'),cool:w('hipflex chestwall breath'),themes:[
 {id:'full',name:'Whole body',pose:'pushup',about:'Your own weight, at your own pace.',main:`
  sitstand/squat/splitslow:r8/12/8|squat/splitsq/pistolbox:r8/8/6 wallpush/kneepush/pushups:r8/8/10|tablepush/pushups/closepush:r6/6/8 bridge/longbridge/bridge1:r12/12/12|bridge/bridge1/hamslide:r12/8/8 invrow/rowslow/suppull:r8/10/12
  revlunge/stepup/lungeknee:r8/10/12 toetaps/fplank/plankreach:s25/35/45
  birddog/shtaps/bearwalk:s30/35/45 calf:r12/15/20 superman/ytraise/ytraise:r6/8/12|suppull/superman/rowslow:r8/10/10`},
 {id:'upper',name:'Push and shoulders',pose:'pike',about:'Arms, shoulders and a steady trunk.',strong:true,main:`
  tablepush/kneepush/pushups:r6/8/10|wallpush/slowpush/declpush:r8/6/8 invrow/invrow/rowslow:r8/10/10 bear/shtaps/plankreach:s20/30/40
  wallpush/pikepush/pikepush:r8/6/8|tablepush/pikepush/closepush:r6/6/8 superman/ytraise/suppull:r6/8/12 birddog/updown/updown:r8/6/10
  fplank/plank/legpull:s20/35/45|sideknee/sideplank/hipdips:s20/30/35 ytraise/suppull/ytraise:r6/8/12 scappush/closepush/slowpush:r6/6/8`},
 {id:'legs',name:'Legs and seat',pose:'split',about:'Strong legs without any weight. Slow on the way down.',main:`
  sitstand/squat/pistolbox:r8/12/6|squat/tempo/splitslow:r8/8/8 bridge/bridge1/bridge1:r12/8/12 revlunge/splitsq/splitslow:r8/8/8|stepup/revlunge/pistolbox:r6/12/6
  longbridge/hamslide/hamslide:r8/6/10 widesquat/widesquat/cossack:r10/12/10 toetaps/deadbug/hollow:s25/35/35
  wallsit/wallsit/splitpulse:s20/35/30|wallsit/sidelunge/cossack:s20/40/45 birddog/longbridge/longbridge:r8/12/15 calf:r12/15/20`},
 {id:'pull',name:'Back and posture',pose:'invrow',about:'The muscles behind you. A door frame, a towel and the floor.',main:`
  invrow/invrow/rowslow:r8/10/12 bridge/bridge1/bridge1:r10/8/12 suppull/suppull/ytraise:r8/12/12 toetaps/fplank/shtaps:s25/35/40
  superman/ytraise/suppull:r6/8/15|ytraise/superman/superman:r6/8/12 squat/revlunge/splitslow:r8/10/8 birddog/bear/bearwalk:s30/30/40
  ytraise/rowslow/invrow:r6/8/15 sideknee/dolphin/plankreach:s20/30/40|heeltap/boatbent/hollow:s25/30/35`},
 {id:'skills',name:'Handstand and L-sit basics',pose:'pike',about:'Skills come from shapes held well. Rest fully, stay fresh.',strong:true,rest:{1:[30,60],2:[30,55],3:[25,50]},main:`
  bear/crow/crow:s15/20/30 invrow/invrow/rowslow:r8/10/10 wallpush/pikepush/pikepush:r8/6/10
  boatbent/boat/hollow:s15/25/30|toetaps/boatbent/hollowrock:s20/25/25 squat/widesquat/pistolbox:r8/12/6 plank/plank/legpull:s20/35/40|fplank/dolphin/updown:s20/30/40
  tablepush/kneepush/pushups:r6/8/10|scappush/kneepush/closepush:r6/8/10 ytraise/suppull/suppull:r6/8/12 bridge/longbridge/hamslide:r10/12/8 dolphin/shtaps/plankreach:s20/30/40`},
 {id:'stand',name:'All standing',pose:'squat',about:'No floor and no wrists. For a hotel room, a garden or a pair of jeans.',main:`
  squat/tempo/splitslow:r8/8/8|widesquat/splitsq/pistolbox:r8/8/6 wallpush:r8/12/15 revlunge/revlunge/lungeknee:r8/10/14 invrow/invrow/rowslow:r8/10/12
  sidelunge/sidelunge/cossack:r6/10/10|sitstand/stepup/stepup:r8/8/12 crescent/kneedrive/kneedrive:s20/40/50 calf:r12/15/20
  widesquat/pulsesquat/pulsesquat:r8/15/20 wallslide/warrior3/warrior3:s30/20/30 wallsit/wallsit/splitpulse:s20/35/30`}]},
{id:'weights',name:'Weights',style:'sets',rest:{1:[25,60],2:[20,50],3:[15,45]},warm:w('march shcircle catcow squatreach'),cool:w('hipflex chestwall breath'),need:'a kettlebell or dumbbells',themes:[
 {id:'full',name:'Whole body with weights',pose:'goblet',about:'One or two weights are enough.',main:`
  goblet/goblet/thruster:r8/10/10|goblet/glunge/bulgw:r8/12/8 floorpress/press/press:r8/8/10|press/floorpress/kneepress:r8/12/8 dead/rdl/rdl1:r10/8/8|rdl/dead/dead:r6/12/15 row1/rowboth/rowboth:r8/10/12
  wlunge/wlunge/stepw:r8/10/8 carry/suitcase/suitcase:s30/30/40 wbridge/wbridge/bridgew1:r10/12/10
  curl:r8/10/12 wcalf:r12/12/15 marchw/weightturn/renegade:s30/30/40`},
 {id:'legs',name:'Legs and back',pose:'hinge',about:'Hips, thighs and a strong back.',main:`
  goblet/goblet/bulgw:r8/12/8|gobhold/wsplit/glunge:r8/8/14 rdl/rdl/rdl1:r6/8/8|dead/rdl1/dead:r10/6/15 row1/rowboth/rowboth:r8/10/12
  wsplit/stepw/wsplit:r6/8/10|glunge/stepw/wsplit:r8/8/10 wbridge/wbridge/bridgew1:r10/15/10 carry/suitcase/suitcase:s30/30/40
  gobhold/gobhold/glunge:s20/30/45 sumo/sumo/rdl:r8/12/12 wcalf:r12/15/20`},
 {id:'upper',name:'Upper body',pose:'press',about:'Pushing and pulling in turn, so one side rests while the other works.',main:`
  floorpress/floorpress/press:r8/12/12|press/press/kneepress:r6/8/8 row1/rowboth/rowboth:r8/10/12|rowboth/row1/renegade:r8/10/10 marchw/suitcase/weightturn:s30/30/40
  press1/kneepress/kneepress:r6/6/8|floorpress/press1/press1:r8/8/10 pullover:r8/10/12 latraise:r8/10/12 curl:r8/10/12
  triext:r8/10/12 revfly:r8/10/12 toetaps/halo/halo:r8/8/10`},
 {id:'push',name:'Chest, shoulders, arms',pose:'floorpress',about:'Presses first, small muscles last.',main:`
  floorpress/floorpress/press:r8/12/12|press/press1/floorpress:r6/6/15 dead/rdl/rdl:r8/6/10 press1/kneepress/kneepress:r6/6/8|floorpress/press1/press1:r8/8/10
  latraise:r8/10/12 toetaps/weightturn/weightturn:s25/30/40 triext:r8/10/12
  wallpush/kneepush/pushups:r8/8/10|tablepush/closepush/closepush:r6/6/8 goblet/goblet/thruster:r8/10/10 press/press/cleanpress:r6/10/6 marchw/halo/suitcase:s30/40/40`},
 {id:'pull',name:'Back and arms',pose:'bentrow',about:'Rows, pullovers and curls, with your hips helping in between.',main:`
  row1/rowboth/rowboth:r8/10/12|rowboth/row1/renegade:r8/10/10 wbridge/rdl/rdl1:r10/8/8 pullover:r8/10/12 gobhold/wlunge/bulgw:s25/35/40
  curl:r8/10/12 suitcase/suitcase/suitcase:s30/30/40 revfly:r8/10/12
  superman/ytraise/suppull:r6/8/12|ytraise/suppull/superman:r6/8/12 dead/dead/rdl:r8/12/10 rowboth/row1/renegade:r8/10/12|curl marchw/weightturn/halo:s30/35/40`},
 {id:'mix',name:'Half weights, half bodyweight',pose:'goblet',about:'Heavy moves with weights, the rest with your own body.',main:`
  goblet/goblet/bulgw:r8/12/8|squat/glunge/glunge:r8/10/14 wallpush/kneepush/pushups:r8/8/10|tablepush/slowpush/closepush:r6/6/8 dead/rdl/rdl1:r10/8/8 superman/ytraise/suppull:r6/8/12
  revlunge/splitsq/splitslow:r8/8/8 row1/rowboth/renegade:r8/10/10|invrow/row1/rowboth:r8/8/12 bridge/bridge1/hamslide:r12/8/8 press:r6/8/10
  toetaps/fplank/plankreach:s25/35/45|birddog/shtaps/hollow:s25/35/35 calf/calf/calf:r12/15/20 carry/suitcase/suitcase:s30/30/40`}]},
{id:'kettlebell',name:'Kettlebell',style:'sets',rest:{1:[25,60],2:[20,50],3:[15,45]},warm:w('march hipcircle catcow squatreach'),cool:w('hipflex chestwall breath'),need:'a kettlebell',themes:[
 {id:'base',name:'Foundations',pose:'hinge',about:'Hinge, squat, press and carry. Learn these well, all the others follow.',main:`
  dead/rdl/swing:r10/8/15|suitdead/swing/swing1:r6/12/12 press1/press1/kneepress:r6/8/8 gobhold:s20/30/40 row1:r8/10/12
  halo:r6/8/10 goblet/glunge/thruster:r8/10/10|glunge/stepw/bulgw:r8/8/8 wbridge/suitdead/rdl1:r10/8/8 carry/suitcase/suitcase:s30/30/40
  floorpress/floorpress/press:r8/10/10 marchw/getuphalf/getuphalf:s30/40/50|weightturn/marchw/windmill:s25/40/40`},
 {id:'full',name:'Whole body, one bell',pose:'kbrack',about:'Everything with one kettlebell, both sides equal.',main:`
  goblet/glunge/thruster:r8/10/12|sumo/goblet/bulgw:r8/12/8 row1:r8/10/12 sumo/swing/swing1:r10/15/15|rdl/swing/clean:r6/15/10 press1/press1/cleanpress:r6/8/6|floorpress/kneepress/kneepress:r8/6/8
  halo/weightturn/windmill:r6/16/5 wlunge/wlunge/stepw:r8/10/8 pullover:r8/10/12
  wbridge/bridgew1/bridgew1:r10/8/12 marchw/suitcase/suitcase:s30/30/40 highpull/highpull/highpull:r6/10/12`},
 {id:'swings',name:'Swing intervals',pose:'hinge',about:'Short bursts from the hips, real rests. Easy uses deadlifts until your hinge is ready for speed.',rest:{1:[30,60],2:[30,45],3:[25,40]},main:`
  sumo/swing/swing:s25/30/40 marchw/suitcase/suitcase:s30/30/40|halo/marchw/halo:s30/35/40 suitdead/clean/swing1:s20/25/30
  goblet/goblet/thruster:r8/12/10|gobhold/glunge/glunge:s20/40/45 rdl/dead/clean:s25/35/30 row1/row1/highpull:r8/10/12
  wbridge/rdl/snatch:s30/40/30 carry/weightturn/windmill:s30/35/40 wlunge/wlunge/bulgw:s25/35/40`},
 {id:'press',name:'Clean and press',pose:'kbover',about:'From the floor to overhead, one arm at a time.',main:`
  suitdead/clean/clean:r6/6/10|dead/swing/swing1:r10/12/12 press1/press1/cleanpress:r6/8/6 goblet/goblet/thruster:r8/10/10 row1/rowboth/rowboth:r8/10/12
  kneepress/kneepress/kneepress:r5/6/8 suitcase/suitcase/windmill:s25/30/35 highpull/highpull/highpull:r6/8/12|rowboth/highpull/renegade:r8/8/10
  triext/triext/press:r8/10/10 sumo/rdl/swing1:r8/8/12 halo/halo/getuphalf:r6/10/5 wsplit/wsplit/bulgw:r6/8/8`},
 {id:'getup',name:'Get-ups and control',pose:'getup',about:'Slow and exact. A light weight teaches more here than a heavy one.',rest:{1:[30,60],2:[25,50],3:[20,45]},main:`
  halo/getuphalf/getup:r6/4/1 gobhold/goblet/goblet:s20/40/50 suitdead/suitdead/rdl1:r6/8/8|rdl/rdl1/rdl1:r6/6/8 row1/row1/renegade:r8/10/10
  marchw/windmill/windmill:s30/30/40 press1/kneepress/kneepress:r6/6/8 bridgew1/bridgew1/bridgew1:r6/8/12 weightturn/suitcase/suitcase:s25/30/45|carry/weightturn/marchw:s30/40/50
  press/press1/press1:r6/8/10 glunge/wsplit/bulgw:r8/8/8 pullover/pullover/highpull:r8/10/12`},
 {id:'mix',name:'Kettlebell and bodyweight',pose:'goblet',about:'One bell, the floor, and short rests.',main:`
  goblet/goblet/thruster:r8/12/10|squat/glunge/bulgw:r10/10/8 wallpush/kneepush/pushups:r8/8/10|tablepush/kneepush/closepush:r6/8/8 dead/swing/swing1:r10/15/12 superman/suppull/ytraise:r6/10/12
  toetaps/fplank/plankreach:s25/35/45|birddog/bear/hollow:s25/30/35 revlunge/lungeknee/lungeknee:r8/10/14 row1/row1/renegade:r8/10/10
  bridge/bridge1/hamslide:r12/8/8 halo/weightturn/windmill:s30/35/40 squat/widesquat/pulsesquat:r10/12/20|calf:r12/15/20`}]},
{id:'stretching',name:'Stretching',style:'flow',hold:[30,45,60],warm:w('catcow squatreach'),cool:w('legsup still'),themes:[
 {id:'legs',name:'Legs and hips',pose:'pancake',about:'Calm holds. Tension 5 out of 10.',main:`
  hipflex/hipflex/couch hamfloor/halfsplit/halfsplit|hamactive/hamfloor/hamfloor:r8/10/10 butterfly/frog/frog calfst|ankle/calfst/calfst
  fig4/fig4/pigeon seatfold/pancake/pancake|seatfold +quad/lizard/lizard +legraise1:r6/8/10 +squathold/goodfold/splits`},
 {id:'back',name:'Back and shoulders',pose:'puppy',about:'For after a day at a desk.',main:`
  neck/puppy/puppy|child/thread/thread chestwall thread/thread/dolphin|openbook latst/latst/tabletop
  sphinx/cobra/camel +upperback +wristst/wristst/palmlift|wristrock +openbook/seattwist/seattwist child/seatfold/pancake`},
 {id:'full',name:'Head to toe',pose:'latst',about:'One stretch for each big area, in one go.',main:`
  latst/crescent/crescent|neck/latst/latst hipflex/lunge/lizard|quad/hipflex/couch hamfloor/halfsplit/halfsplit chestwall/puppy/tabletop|thread
  fig4/pigeon/pigeon +calfst +butterfly/butterfly/frog lietwist/lietwist/seattwist +sphinx/cobra/camel +seatfold/seatfold/pancake`},
 {id:'splits',name:'Towards the splits',pose:'splits',about:'Hamstrings and hip flexors, with a little strength so the range stays yours.',main:`
  hipflex/lizard/lizard hamactive:r6/8/10 halfsplit/halfsplit/splits legraise1:r6/8/10
  butterfly/frog/pancake|fig4/pigeon/pigeon quad/couch/couch +goodfold:r5/8/10 +leglifts:r6/10/14 +seatfold +hamfloor`},
 {id:'middle',name:'Wide legs',pose:'pancake',about:'Inner thighs and hips, for a wide fold with a long back.',main:`
  butterfly/butterfly/frog goodfold/goodfold/leglifts:r5/8/14 sidelunge/sidelunge/cossack:r6/8/10 pancake
  squathold/squathold/prying fig4/pigeon/pigeon|hip90:r6/8/10 +leglifts/leglifts/legraise1:r6/10/10 +hamfloor/halfsplit/halfsplit +child/frog/lizard +seatfold`},
 {id:'evening',name:'Before bed',pose:'legsup',about:'Lying and sitting only. Nothing to achieve.',warm:w('breath'),main:`
  neck/neck/thread child|upperback hamfloor|openbook fig4/fig4/pigeon
  butterfly lietwist +upperback/sphinx/sphinx +seatfold/seatfold/pancake|latst +openbook/puppy/puppy +happy/frog/frog`}]},
{id:'mobility',name:'Mobility',style:'flow',hold:[25,35,45],warm:w('catcow shcircle'),cool:w('child breath'),themes:[
 {id:'hips',name:'Hips and ankles',pose:'squat',about:'Moving, not holding. For easier squats.',main:`
  hip90:r6/8/10 ankle:r6/8/10 squatfold/squatreach/prying:r5/8/8 lungerot/lungerot/cossack:r4/6/8|legswing/sidelunge/cossack:r8/8/10
  hipcircle/hipcircle/hamactive:r5/6/8 +legswing/legswing/leglifts:r8/12/14 +squathold +halfsplit/lizard/lizard +spinewave/inchworm/inchworm:r5/4/6`},
 {id:'spine',name:'Shoulders and spine',pose:'twist',about:'Loosens your back, shoulders and wrists.',main:`
  spinewave:r5/6/8 openbook/thread/thread:r5/6/8 pass/pass/pass:r6/8/10 wristrock/scappush/scappush:r6/8/10
  wallslide/wallslide/ytraise:r6/8/10 puppy/puppy/tabletop +crescent/lungerot/lungerot:s20/30/40 +rolldown:r3/4/5 +wristst/palmlift/palmlift:s25/30/35`},
 {id:'full',name:'Every joint',pose:'mountain',about:'From your neck to your ankles, once through.',main:`
  neck/rolldown/rolldown:s20/35/45 pass:r6/8/10 spinewave/inchworm/inchworm:r5/4/6 hip90:r6/8/10
  lungerot:r4/5/6 squatfold/squatreach/prying:r5/6/8 ankle:r6/8/10 +wristrock/palmlift/palmlift:r6/8/10 +openbook/thread/tabletop:s25/30/40 +legswing/hipcircle/hipcircle:r8/6/8|crescent/cossack/cossack:s20/35/45`},
 {id:'shoulders',name:'Overhead and handstand',pose:'pike',about:'Shoulders and wrists that open fully and stay strong there.',main:`
  wristrock/wristrock/palmlift:r8/10/10 pass:r6/8/10 wallslide/ytraise/ytraise:r6/8/10 puppy/puppy/dolphin
  scappush:r6/8/10 +chestwall +thread/openbook/tabletop +wristst/bear/crow:s20/20/25 +spinewave/downdog/downdog:s25/35/45 latst/latst/wheel:s20/25/25`},
 {id:'squat',name:'A comfortable deep squat',pose:'squat',about:'Ankles, hips and back, then time at the bottom.',main:`
  ankle:r8/10/12 squatfold/squatfold/squatreach:r5/6/8 calfst/calfst/couch hip90/hip90/cossack:r6/8/8
  squathold +prying/prying/prying:r5/6/8 +butterfly/frog/frog +sitstand/widesquat/tempo:r6/10/8 +lungerot/lizard/lizard +tabletop/tabletop/inchworm:s20/30/45`},
 {id:'warm',name:'Before you train',pose:'lunge',about:'Gets everything warm without tiring anything.',warm:w('march shcircle'),cool:w('reach breath'),main:`
  spinewave/inchworm/inchworm:r5/4/6 squat/squatreach/sqreach:r6/8/12 lungerot/lungerot/lungeknee:r4/5/10 birddog/scappush/scappush:r6/8/10
  legswing:r8/10/14 +bridge/bridge/bridge1:r8/12/8 +wristrock/wristrock/palmlift:r6/8/10 +ankle +hip90/sidelunge/cossack:r6/8/10 +kneedrive/kneedrive/shtaps:s25/35/40`}]},
{id:'cardio',name:'Cardio at home',style:'sets',rest:{1:[25,45],2:[20,40],3:[15,35]},warm:w('march shcircle sidestep'),cool:w('march quad breath'),themes:[
 {id:'quiet',name:'Quiet cardio',pose:'highknee',about:'No jumping. Your neighbours will not notice.',main:`
  march/stepjack/sqreach:s30/40/45|sidestep/kneedrive/squatpunch:s30/40/45 box:s30/40/45|ribtwist:s25/35/45 squat/lungeknee/lungeknee:r8/12/16
  sidestep/sideshuffle/sideshuffle:s30/40/45 stepjack/stepback/climbslow:s30/40/45|kneedrive/climbslow/bearwalk:s30/35/45 kneedrive/squatpunch/squatpunch:s30/35/45
  sitstand/revlunge/bearwalk:r8/12/10 calf/halfjack/halfjack:s25/40/50 birddog/plankreach/stepback:s30/30/45|toetaps/deadbug/shtaps:s30/35/45`},
 {id:'quick',name:'Quick intervals',pose:'jack',about:'Short efforts, real rests.',rest:{1:[30,50],2:[25,45],3:[20,40]},main:`
  stepjack/jacks/jacks:s25/30/40|halfjack/heelkick/hiknees:s25/30/40 box:s25/30/40 squat/squat/sqjump:r8/15/12|sitstand/lungeknee/squatpunch:r8/12/12
  march/jog/hiknees:s30/35/40|sidestep/skip/jacks:s30/35/40 kneedrive/skater/skater:s25/30/40 toetaps/climbslow/climber:s25/30/40
  sqreach/squatpunch/burpee:r8/8/8 sideshuffle/fastfeet/fastfeet:s25/25/35 calf/heelkick/lungejump:s25/30/30`},
 {id:'box',name:'Punches and footwork',pose:'jack',about:'Light on your feet, hands up, breathe out on every punch.',main:`
  box:s30/40/50 march/kneedrive/hiknees:s30/40/40 squatpunch:r6/8/12 sidestep/sideshuffle/skater:s30/40/45|stepjack/halfjack/jacks:s30/40/45
  ribtwist/ribtwist/crisscross:s20/30/40 lungeknee:r6/10/14 plank/shtaps/climber:s20/30/40
  heeltap/updown/updown:s25/30/40 sidelunge/fastfeet/fastfeet:s25/30/40 calf/heelkick/skip:s25/35/45`},
 {id:'steps',name:'Step by step',pose:'stepup',about:'A stair or a solid chair, and a steady rhythm.',main:`
  stepup/stepup/stepup:r6/10/14 box:s30/40/45|sidelunge:s30/40/45 calf/heelkick/skip:s25/35/45|march/jog/hiknees:s30/40/45
  sitstand/squatpunch/sqjump:r8/8/10 sidestep/sideshuffle/skater:s30/40/45 tablepush/tablepush/declpush:r5/8/6|heeltap/crunch/crisscross:r12/10/20
  kneedrive/lungeknee/lungejump:s30/40/35 stepjack/halfjack/jacks:s30/40/45 toetaps/climbslow/climber:s25/30/40`},
 {id:'sweat',name:'Cardio and strength',pose:'squat',about:'One move for your breath, one for your muscles, in turn.',main:`
  stepjack/halfjack/jacks:s30/35/40|march/sideshuffle/hiknees:s30/35/40 squat/tempo/splitslow:r8/8/8 box:s30/35/45 wallpush/kneepush/pushups:r8/8/10
  kneedrive/skater/sqjump:s30/30/35|sidestep/heelkick/skater:s30/35/40 bridge/bridge/bridge1:r12/15/12 sqreach/stepback/burpee:s30/35/35 superman/suppull/ytraise:r6/10/12
  march/jog/climber:s30/40/40 revlunge/revlunge/lungejump:r8/12/12 fplank/fplank/plankreach:s20/35/45`}]},
{id:'core',name:'Core',style:'sets',rest:{1:[20,40],2:[15,35],3:[10,30]},warm:w('catcow rollbridge spinewave'),cool:w('child lietwist breath'),themes:[
 {id:'front',name:'Front and sides',pose:'hollow',about:'Steady and slow beats fast.',main:`
  toetaps/hundred/hollow:s25/35/35|toetaps/scissors/hollowrock:s25/30/30 sideknee/sideplank/hipdips:s20/30/35 crunch/crunch/legraise:r8/12/12
  fplank/plank/legpull:s20/35/45 boatbent/boat/boat:s15/25/35|crunch/revcrunch/revcrunch:r8/10/12 heeltap/crisscross/crisscross:r12/16/24
  deadbug/deadbug/climbslow:r6/10/20 bridge/ribtwist/ribtwist:r12/16/24 birddog/updown/plankreach:s25/30/45`},
 {id:'deep',name:'Back and deep core',pose:'birddog',about:'For posture. Gentle on your neck.',main:`
  birddog/birddog/bearwalk:r6/10/10 bridge/bridge1/bridge1:r10/8/12|rollbridge/longbridge/hamslide:r6/10/8 toetaps/deadbug/deadbug:r8/10/14
  superman/swim/swim:s20/30/40 sideknee/sideplank/sideplank:s20/30/40|clam/sideknee/hipdips:r10/8/12 fplank/shtaps/plankreach:s20/30/40|crunch/updown/legpull:s25/30/40
  swan/swan/suppull:r4/6/10 bear/bear/dolphin:s15/25/35 heeltap/scissors/hollow:r12/14/12`},
 {id:'planks',name:'Planks, all around',pose:'forearm',about:'Front, side and back. Several shorter holds build more than one long one.',main:`
  fplank/fplank/plankreach:s20/35/45|bear/plank/legpull:s15/35/45 sideknee/sideplank/hipdips:s20/30/40 bridgehold/bridge1/bridge1:s25/30/40
  bear/shtaps/updown:s15/30/40 superman/tabletop/tabletop:s20/25/35 birddog/bearwalk/bearwalk:s30/30/40|toetaps/legpull/climbslow:s30/30/40
  toetaps/hollow/hollow:s25/25/35 sidelift/sidekick/sidekick:r8/10/15 dolphin/dolphin/plank:s15/25/45`},
 {id:'turns',name:'Waist and turns',pose:'crunch',about:'Turning, and resisting the turn. Both matter for your back.',main:`
  heeltap/crisscross/crisscross:r12/16/24 sideknee/hipdips/hipdips:s20/25/35 ribtwist:r8/16/24
  birddog/shtaps/plankreach:s25/35/45|deadbug/plankreach/bearwalk:s25/30/45 saw/saw/scissors:r4/6/20 bridge/bridge1/bridge1:r10/8/12
  toetaps/legstretch/dblstretch:r8/14/12 kneedrive/climbslow/climbslow:s25/35/45 superman/swim/swim:s20/30/40`},
 {id:'stand',name:'Standing core',pose:'highknee',about:'No floor, no crunches. With one weight if you have it.',main:`
  kneedrive/kneedrive/lungeknee:s25/40/45 crescent:s20/25/30|sidestep/sidelunge/cossack:s25/35/45 suitcase:s25/30/40
  marchw:s25/40/50|march/halo/halo:s30/40/50 squat/warrior3/warrior3:s25/20/30 halo/weightturn/windmill:s25/35/40
  sqreach/lungerot/squatpunch:r8/6/12 tree/eagle/halfmoon:s20/25/30 carry/suitdead/suitdead:s30/25/30`}]},
{id:'running',name:'Running and walking',style:'outside',themes:[
 {id:'run',name:'Run and walk',pose:'run',about:'Timed intervals. Keep the phone in a pocket and follow the sounds.',
  1:{on:['Easy run',60,'run','You could still talk.'],off:['Walk',120,'walk','Relax your shoulders.']},
  2:{on:['Easy run',180,'run','You could still talk.'],off:['Walk',60,'walk','Relax your shoulders.']},
  3:{on:['Strong run',120,'run','Hard, but not flat out.'],off:['Easy run',120,'run','Let your breathing settle.']}},
 {id:'walk',name:'Brisk walk',pose:'walk',about:'Changes of pace, nothing else to think about.',
  1:{on:['Brisk walk',60,'walk','Swing your arms.'],off:['Easy walk',120,'walk','Look around you.']},
  2:{on:['Brisk walk',180,'walk','Swing your arms.'],off:['Easy walk',60,'walk','Look around you.']},
  3:{on:['Very fast walk, or uphill',180,'walk','Short, quick steps.'],off:['Brisk walk',60,'walk','Keep moving.']}},
 {id:'easy',name:'Easy and steady',pose:'run',about:'One pace, the whole way. Most of a runner’s week looks like this.',
  1:{steady:['Brisk walk',0,'walk','A pace where you can talk in full sentences.']},
  2:{on:['Easy run',480,'run','You can talk in full sentences.'],off:['Walk',60,'walk','A short break, then on.']},
  3:{steady:['Easy run',0,'run','You can talk in full sentences, the whole way.']}},
 {id:'ladder',name:'Up and down the ladder',pose:'run',about:'Efforts that grow, then shrink. Time passes quickly.',
  1:{on:[['Easy run',30,'run','Light feet.'],['Easy run',60,'run','Light feet.'],['Easy run',90,'run','Light feet.'],['Easy run',60,'run','Light feet.']],off:['Walk',90,'walk','Breathe out slowly.']},
  2:{on:[['Steady run',60,'run','A little faster than easy.'],['Steady run',120,'run','A little faster than easy.'],['Steady run',180,'run','A little faster than easy.'],['Steady run',120,'run','A little faster than easy.']],off:['Walk',60,'walk','Breathe out slowly.']},
  3:{on:[['Strong run',60,'run','Hard, but in control.'],['Strong run',120,'run','Hard, but in control.'],['Strong run',180,'run','Hard, but in control.'],['Strong run',120,'run','Hard, but in control.']],off:['Easy run',60,'run','Slow right down.']}},
 {id:'hills',name:'Hills or stairs',pose:'run',about:'Short climbs, easy ways down. Strength for your legs, softer on your joints than sprints.',
  1:{on:['Walk uphill, fast',45,'walk','Lean from your ankles.'],off:['Walk back down',90,'walk','Take your time.']},
  2:{on:['Run uphill',30,'run','Short steps, quick arms.'],off:['Walk back down',75,'walk','Take your time.']},
  3:{on:['Run uphill, strong',45,'run','Short steps, quick arms.'],off:['Jog back down',75,'run','Loose and slow.']}}]},
];
for(const d of DISCIPLINES)d.themes.push(...EXTRA[d.id]||[]);
