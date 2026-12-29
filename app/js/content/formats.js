// Three popular ways to organise the same movements. Read the lines as in workouts.js.
// Tabata: 20 seconds on, 10 off, eight times (easy: 20 off). Studied for its intensity, so 10 and 20 minutes only.
// EMOM: every minute on the minute. Reps that take 20 to 40 seconds, the rest of the minute is rest.
// Circuit: every station once, then round again. Easy rests as long as it works, hard works twice to three times as long.
const TABATA='20 seconds on, 10 off, eight times: that is one block. Very hard on purpose, so once or twice a week is plenty. Easy rests 20 seconds.';
const EMOM='A few reps at the start of every minute, then rest until the next one starts.';
const CIRCUIT='One station after the other with short rests, then round again.';
const tabata=(name,pose,main)=>({id:'tabata',format:'tabata',mins:[10,20],hold:[20,20,20],rest:{1:[20,60],2:[10,70],3:[10,50]},name,pose,about:TABATA,main});
const emom=(name,pose,main)=>({id:'emom',format:'emom',mins:[10,20,30],name,pose,about:EMOM,main});
const circuit=(name,pose,main)=>({id:'circuit',format:'circuit',hold:[30,40,45],rest:{1:[30,60],2:[20,60],3:[15,45]},name,pose,about:CIRCUIT,main});
export const FORMATS={tabata:'Tabata',emom:'Every minute',circuit:'Circuit'};
export const BASIS={tabata:['tabata','tabatafun'],emom:['emom'],circuit:['circuit']};
export const EXTRA={
 kettlebell:[
  tabata('Kettlebell Tabata','hinge',`
  dead/swing/swing goblet/goblet/thruster
  floorpress/press/press|press/floorpress/floorpress rowboth/rowboth/highpull
  gobhold/wlunge/wlunge|glunge/glunge/goblet weightturn/weightturn/halo|halo/halo/weightturn`),
  emom('Kettlebell EMOM','hinge',`
  dead/swing/swing:r8/12/15|sumo/sumo/clean:r8/10/10 goblet/goblet/thruster:r6/8/8 press1:r5/6/8|kneepress:r5/6/8
  row1:r6/8/10 glunge/wlunge/wlunge:r8/10/12 halo/weightturn/weightturn:r4/12/14
  suitdead/clean/snatch:r6/8/10 floorpress:r6/8/10 bulgw/bulgw/stepw:r5/6/12|wsplit/wsplit/wsplit:r6/8/10`),
  circuit('Kettlebell circuit','kbrack',`
  goblet/glunge/thruster|sumo/goblet/goblet floorpress/press/press|press/floorpress/floorpress dead/swing/swing|rdl/rdl/highpull rowboth/rowboth/highpull|pullover/pullover/rowboth marchw/halo/weightturn|halo/marchw/marchw wallpush/kneepush/pushups
  wlunge/gobhold/wlunge pullover/pullover/renegade sumo/wbridge/rdl carry/suitcase/suitcase|weightturn/carry/carry squat/revlunge/cossack toetaps/fplank/plankreach`)],
 calisthenics:[
  tabata('Bodyweight Tabata','squat',`
  squat/squat/sqjump|widesquat wallpush/kneepush/pushups|scappush/closepush/closepush
  kneedrive/lungeknee/lungejump|toetaps/revlunge/revlunge heeltap/shtaps/climbslow
  bridge/longbridge/hamslide superman/suppull/ytraise`),
  emom('Bodyweight EMOM','pushup',`
  squat/widesquat/tempo:r8/10/7 wallpush/kneepush/pushups:r8/8/10 bridge/longbridge/hamslide:r8/8/8 birddog/shtaps/updown:r6/14/9
  revlunge/lungeknee/cossack:r8/8/8 superman/suppull/ytraise:r8/8/9 toetaps/deadbug/legpull:r8/8/12 scappush/closepush/slowpush:r5/8/8
  invrow/invrow/rowslow:r8/10/10 sidelunge/splitsq/splitslow:r6/8/7 heeltap/crisscross/ribtwist:r12/16/20`),
  circuit('Bodyweight circuit','pushup',`
  squat/revlunge/lungeknee|widesquat/squat/pulsesquat wallpush/kneepush/pushups bridge/longbridge/hamslide superman/suppull/ytraise|ytraise/superman/suppull toetaps/fplank/plankreach|heeltap/plank/legpull calf/sidelunge/cossack
  sitstand/widesquat/pulsesquat|sidelunge/tempo/tempo scappush/closepush/closepush birddog/shtaps/bearwalk invrow/invrow/rowslow kneedrive/deadbug/hollow|kneedrive/crisscross/scissors`)],
 weights:[
  emom('Weights EMOM','goblet',`
  goblet/glunge/thruster:r8/10/9 floorpress/press/press:r6/8/10|press/floorpress/floorpress:r8/8/10 dead/rdl/rdl:r8/6/8 rowboth:r8/10/12
  wlunge/wlunge/stepw:r8/10/10|glunge:r8/10/12 curl:r8/10/12|revfly:r8/10/12 weightturn/weightturn/halo:r8/12/7 latraise:r8/10/12|triext:r6/8/9
  sumo/wbridge/rdl1:r8/10/10 triext:r6/8/9 pullover:r8/10/12 wcalf:r8/10/12`),
  circuit('Weights circuit','press',`
  goblet/goblet/thruster|gobhold/glunge/goblet floorpress/press/press|press/floorpress/floorpress dead/rdl/rdl|sumo/dead/dead rowboth|curl marchw/carry/weightturn|carry/marchw/marchw wcalf/wlunge/wlunge
  sumo/glunge/glunge latraise/latraise/triext curl/pullover/pullover|revfly weightturn/weightturn/halo wbridge`)],
 cardio:[
  tabata('Cardio Tabata','jack',`
  stepjack/jacks/jacks|halfjack/heelkick/heelkick squat/squat/sqjump
  kneedrive/skater/skater box/box/climber
  sideshuffle/fastfeet/hiknees|sidestep/jog/jog lungeknee/lungeknee/squatpunch|sqreach/sqreach/lungejump`)],
 core:[
  tabata('Core Tabata','forearm',`
  toetaps/crisscross/hollow|deadbug/scissors/hollowrock fplank/fplank/plankreach|bear/plank/updown
  heeltap/scissors/scissors|crunch/revcrunch/revcrunch birddog/shtaps/climbslow
  deadbug/deadbug/legpull bridge/ribtwist/ribtwist`)]};
