// Every movement used in the workouts, once. key | title | drawing | how | flags
// Flags: s = one side at a time, w = loads the wrists, j = jumping, e:... = what you need.
const LIST=`
child|Child’s pose|child|Knees wide, forehead down, slow breaths.
catcow|Cat-cow|fours|One vertebra at a time. Breathe out as you round.
downdog|Down dog|downdog|Long back first. Knees can stay bent.|w
fold|Standing fold|fold|Soft knees, heavy head.
reach|Stand tall, reach up|mountain|Grow taller as you breathe in.
crescent|Standing side bend|reachside|Reach up, then over. Both feet heavy.|s
lunge|Low lunge|lunge|Back knee down, tuck your tailbone.|s
highlunge|High lunge|split|Back leg long, front knee over your ankle.|s
halfsplit|Half split|halfsplit|Hips over the back knee, long back.|s
warrior1|Warrior 1|warrior1|Back heel down, arms up.|s
warrior2|Warrior 2|warrior2|Front knee over your ankle, shoulders low.|s
warrior3|Warrior 3|hinge1|Hips level. A wall is fine.|s
triangle|Triangle|triangle|Long on both sides. Hand on your shin.|s
chair|Chair pose|chair|Sit back, weight in your heels.
tree|Tree|tree|Foot on your calf or thigh, never on the knee.|s
cobra|Cobra|cobra|Shoulders away from your ears. Lift only a little.
sphinx|Sphinx|cobra|Forearms down. No pinch in your lower back.
bridgehold|Bridge|bridge|Push through your heels, ribs down.
pigeon|Pigeon|pigeon|Hips level. If your knee complains, do it on your back.|s
butterfly|Butterfly|butterfly|Soles together. Let your knees be heavy.
seatfold|Seated forward fold|pikesit|Tip from the hips, relax your neck.
seattwist|Seated twist|seated|Grow tall, then turn.|s
lietwist|Lying twist|twist|Knees to one side, both shoulders down.|s
happy|Knees to chest|crunch|Hug your knees and rock gently. Head down.
fig4|Figure four|figure4|Ankle over the other knee, pull gently.|s
legsup|Legs up the wall|legraise|Nothing to do. Just breathe.
still|Lie still|savasana|Long breaths out.
breath|Slow breathing|savasana|In for 4, out for 6.
squathold|Deep squat|squat|Knees out, heels down. Hold on to something if you like.
crow|Deep squat, or crow if you know it|squat|Stay low and calm.|w
plank|Plank|pushup|One straight line. Knees down is fine.|w
fplank|Forearm plank|forearm|Ribs in, glutes tight. Knees down is fine.
sideplank|Side plank|sideplank|One straight line. Bottom knee down is fine.|s
sideknee|Side plank, knees down|sideplank|Lift your hips, breathe.|s
boat|Boat|boat|Chest lifted. Bend your knees if your back rounds.
boatbent|Bent-knee boat|boat|Shins level, hands behind your thighs if needed.
puppy|Puppy stretch|puppy|Hips over knees, chest melts down.
thread|Thread the needle|fours|Rest your shoulder on the floor.|s
hundred|The hundred|hundred|Pump your arms: in for 5, out for 5.
hundredeasy|The hundred, feet down|crunch|Pump your arms: in for 5, out for 5.
rollup|Roll-up|pikesit|Peel off the floor bit by bit. Bend your knees if you jerk.
halfroll|Half roll-back|boat|Roll halfway down, tuck your tailbone, come back.
legstretch|Single-leg stretch|singleleg|Swap legs slowly. Your trunk stays still.
dblstretch|Double-leg stretch|hollow|Reach long, circle back in. Lower back down.
crisscross|Criss-cross|crunch|Turn your ribs, not your elbow.
legcircle|Leg circles|hamsupine|Small circles. Your hips stay heavy.|s
rollbridge|Shoulder bridge, rolling|bridge|Up and down one vertebra at a time.
swan|Swan|cobra|Lengthen forwards, then lift a little.
swim|Swimming|superman|Small, quick flutters. Look at the floor.
sidekick|Side kicks|sidekick|Hips stacked, swing from the hip.|s
sidelift|Side leg lifts|sidekick|Long leg, toes forwards.|s
clam|Clam|clam|Feet together, open the top knee. Hips still.|s
teaser|Teaser|teaser|Roll up to a V. One leg bent is fine.
saw|Saw|pancake|Turn, then reach past your little toe.
mermaid|Mermaid|sidebend|Both hips heavy, long side.|s
spinestretch|Spine stretch|pancake|Round up and over, as if over a ball.
toetaps|Toe taps|deadbug|Lower back heavy. One foot at a time.
deadbug|Dead bug|deadbug|Opposite arm and leg, slowly.
wallpush|Wall push-ups|wallpush|Body in one line, elbows back.
tablepush|Push-ups on a chair|tablepush|Chair against the wall. Lower slowly.|e:a sturdy chair
kneepush|Knee push-ups|kneepush|Hips forward, one line from knees to head.|w
pushups|Push-ups|pushup|2 seconds down. Knees when it gets messy.|w
pikepush|Pike push-ups|pike|Hips high, head towards the floor.|w
shtaps|Shoulder taps|pushup|Hips still, feet wide.|w
sitstand|Sit to stand|chairsit|Stand up without your hands if you can.|e:a sturdy chair
squat|Squats|squat|Sit back, whole foot on the floor.
tempo|Slow squats|squat|3 seconds down, pause, stand up.
revlunge|Reverse lunges|lunge|Alternate. Step back softly.
splitsq|Split squats|split|Straight down, front heel heavy.|s
bridge|Glute bridges|bridge|Squeeze at the top for a second.
bridge1|Single-leg bridge|bridge1|Hips level. Push through your heel.|s
wallsit|Wall sit|wallsit|Thighs as low as feels fine.
calf|Calf raises|calfraise|Slow down, tall up.
stepup|Step-ups|stepup|Alternate. Chair or stair, against the wall.|e:a sturdy chair or stair
hollow|Hollow hold|hollow|Lower back on the floor. Bend your knees to make it easier.
superman|Superman holds|superman|Lift a few centimetres, neck long.
bear|Bear hold|bear|Knees 5 cm off the floor, back flat.|w
bearwalk|Bear crawl|bear|Small steps, quiet hips.|w
invrow|Doorway row|invrow|Hold a solid door frame, pull your chest in.|e:a solid door frame
birddog|Bird dog|birddog|Opposite arm and leg. Reach long, stay level.
crunch|Slow crunches|crunch|Ribs to hips, chin off your chest.
legraise|Leg lowers|legraise|Lower only as far as your back stays down.
heeltap|Heel reaches|crunch|Reach for your heels, side to side.
hipflex|Hip flexor stretch|lunge|Back knee down, tuck your tailbone.|s
hamfloor|Hamstring stretch, on your back|hamsupine|Band or towel round your foot.|s
quad|Thigh stretch, standing|tree|Hold your foot behind you, or a wall in front.|s
calfst|Calf stretch at the wall|wallpush|Back heel down, back knee straight.|s
pancake|Wide-leg fold|pancake|Tip from the hips, long back.
frog|Frog|child|Knees wide, rock gently back.
chestwall|Chest stretch at the wall|wallchest|Turn away until you feel it. Easy.|s
latst|Side and back stretch|sidebend|Reach long over your head.|s
neck|Neck stretch|seated|Ear to shoulder, the other arm heavy.|s
wristst|Wrist stretch|fours|Palms down, then backs of the hands. Very light.
wristtable|Wrist stretch on a table|wallpush|Palms flat on the table, lean in a little. Then the backs of the hands.
upperback|Hug and round|seated|Hug yourself, spread your shoulder blades.
wristrock|Wrist rocks|fours|Fingers forwards, then towards your knees. No pain.
shcircle|Shoulder circles|mountain|Slow and big. The rest of you stays still.
wallslide|Wall slides|mountain|Back to the wall, W to Y, ribs in.
openbook|Open book|twist|On your side, follow your hand with your eyes.|s
hip90|90/90 switches|seated|Slow, no hands if you can.
hipcircle|Hip circles on all fours|birddog|Big, slow circles. Back still.|s
ankle|Ankle rocks|lunge|Knee past your toes, heel down.|s
squatreach|Deep squat, reach up|squat|One hand, then the other.
lungerot|Lunge, turn and reach|lunge|Elbow to foot, then arm to the sky.|s
legswing|Leg swings|legswing|Hold a wall. Loose and easy.|s
tabletop|Reverse tabletop|tabletop|Hands behind you, open your chest.|w
spinewave|Spine waves|fours|Round, then ripple forwards.
scappush|Shoulder blade push-ups|pushup|Straight arms. Only your shoulder blades move.|w
inchworm|Inchworm|downdog|Walk your hands out to a plank and back.|w
squatfold|Squat to standing fold|fold|Hold your toes, straighten your legs a little.
goblet|Goblet squats|goblet|Weight at your chest, elbows inside your knees.|e:weight
dead|Deadlifts|hinge|Push your hips back, flat back, stand tall.|e:weight
rdl1|Single-leg deadlifts|hinge1|Hips level. Toes of the back foot can touch.|se:weight
swing|Kettlebell swings|hinge|Snap your hips. Arms are ropes. No kettlebell: do deadlifts.|e:weight
row1|One-arm rows|bentrow|Flat back, elbow to your hip.|se:weight
press|Overhead press|press|Ribs down, push straight up.|e:weight
floorpress|Floor press|floorpress|Lower until your arms touch the floor.|e:weight
curl|Curls|curl|Elbows still, slow down.|e:weight
wlunge|Reverse lunges with weight|lungew|Alternate. Step back softly.|e:weight
wbridge|Weighted bridges|bridge|Weight on your hips. Squeeze at the top.|e:weight
carry|Carry and walk|carry|Weights by your sides. Walk tall.|e:weight
sqpress|Squat and press|press|Stand up and let your legs help.|e:weight
march|March on the spot|highknee|Knees to hip height, swing your arms.
sidestep|Side steps|skater|Low and quick, touch behind you.
stepjack|Step jacks|jack|Step out instead of jumping.
box|Quick punches|box|Light feet, turn from your hips.
kneedrive|Standing knee to elbow|highknee|Alternate. Stand tall between reps.
sqreach|Squat and reach|mountain|Down with control, up with energy.
stepback|Step-back to plank|climber|Hands down, step back, step in, stand up.|w
climber|Mountain climbers|climber|Hips low, quick knees.|w
climbslow|Slow mountain climbers|climber|One knee at a time, hips still.|w
jacks|Jumping jacks|jack|Land softly.|j
hiknees|High knees|highknee|Quick, light feet.|j
skater|Skaters|skater|Jump side to side, land on a soft knee.|j
sqjump|Squat jumps|goblet|Small jumps, quiet landings.|j
burpee|Burpees|climber|Your own rhythm. Step instead of jumping any time.|wj
lizard|Lizard|lizard|Both hands inside your foot. Forearms down only if it is easy.|s
sideangle|Extended side angle|sideangle|Forearm on your thigh, long line from heel to hand.|s
eagle|Eagle|eagle|Cross your thighs, sit back a little. Toes on the floor is fine.|s
halfmoon|Half moon|halfmoon|Bottom hand on a block or a chair. Hips stacked.|s
camel|Camel|camel|Hands on your lower back first. Lift your chest, do not drop back.
wheel|Full bridge, or an easy bridge|wheel|Only if your wrists and shoulders like it. The easy bridge counts just as much.|w
dolphin|Dolphin|dolphin|Forearms down, hips high. Bend your knees if you round.
splits|Front splits, hands on blocks|splits|Hips face forwards. Stop well before pain.|s
sidelunge|Side lunges|sidelunge|Sit into one hip, the other leg stays long.
cossack|Side lunges, low and slow|sidelunge|As low as your heel stays down. Hold on to something if you like.
couch|Thigh stretch at the wall|lunge|Back foot up the wall, cushion under your knee, tuck your tailbone.|s
leglifts|Seated leg lifts|pikesit|Lift your heels 2 cm, lower slowly.
hamactive|Hamstring extensions|halfsplit|Bend and straighten your front knee. Long back.|s
legraise1|Straight-leg lifts, on your back|hamsupine|Lift with your own strength, lower slowly.|s
pass|Towel pass-throughs|mountain|Wide grip, straight arms. Only as far as it is easy.
rolldown|Standing roll-down|fold|One vertebra at a time, down and up.
goodfold|Wide-leg fold, in and out|pancake|Tip forwards for a breath, come back tall.
palmlift|Palm lifts|fours|Fingers stay down, palms peel off.|w
prying|Deep squat, side to side|squat|Shift your weight slowly. Heels down.
scissors|Scissors|scissors|Long legs, small pulses. Your trunk stays still.
legpull|Plank with leg lifts|pushup|Lift one leg a few centimetres, then the other. Hips still.|w
hipdips|Side plank with hip dips|sideplank|Lower your hip a little, lift again. Bottom knee down is fine.|s
updown|Forearm to straight-arm plank|forearm|One arm at a time. Swap the leading arm halfway.|w
ribtwist|Seated turns, feet light|boat|Turn your ribs, not just your arms. Heels can stay down.
revcrunch|Reverse curls|crunch|Knees to your chest, roll your tailbone up a little.
closepush|Close push-ups|pushup|Hands under your shoulders, elbows along your ribs. Knees are fine.|w
widesquat|Wide squats|squat|Feet wide, toes out, knees follow your toes.
pulsesquat|Squat pulses|squat|Small and low.
splitpulse|Split squat pulses|split|Small range, front heel heavy.|s
longbridge|Glute bridges, heels further away|bridge|You feel the back of your thighs. Closer if they cramp.
ytraise|Y and T raises|superman|Thumbs up, forehead down, slowly.
wsplit|Split squats with weight|lungew|Weights by your sides, straight down.|se:weight
sumo|Wide deadlifts|hinge|Feet wide, weight between them, flat back.|e:weight
rowboth|Bent-over rows|bentrow|Flat back, both elbows to your hips.|e:weight
pullover|Pullovers|pullover|Ribs down, arms long, slowly over your head.|e:weight
latraise|Side raises|latraise|Light weights, up to shoulder height.|e:weight
suitcase|Carry on one side|carry|One weight. Stay tall, do not lean.|se:weight
wcalf|Calf raises with weight|calfraise|Slow down, tall up.|e:weight
heelkick|Heel kicks|highknee|Heels towards your seat, light feet.|j
jog|Jog on the spot|run|Easy, on the balls of your feet.|j
fastfeet|Fast feet|run|Tiny quick steps. March quickly for no impact.|j
skip|Skipping without a rope|calfraise|Small hops. Rise onto your toes for no impact.|j
lungejump|Lunge jumps|lunge|Land softly. Step back instead any time.|j
squatpunch|Squat, then punches|box|One squat, four punches.
lungeknee|Reverse lunge and knee lift|lunge|Alternate. Hold a wall if you wobble.
sideshuffle|Wide side steps, low|skater|Stay low, touch the floor if you can.
halfjack|Half jacks|jack|Arms to shoulder height, step out one side at a time.
slowpush|Slow push-ups|pushup|Three seconds down, one second up.|w
declpush|Push-ups, feet raised|pushup|Feet on the chair, body in one line.|we:a sturdy chair
pistolbox|Single-leg sit to stand|pistol|Sit down slowly on one leg, stand up. Touch the wall if you need to.|se:a sturdy chair
splitslow|Slow split squats|split|Three seconds down, a short stop, then up.|s
hamslide|Hamstring slides|bridge|Heels on a towel or in socks. Hips up, slide out, pull back in.
suppull|Lying pull-downs|superman|Chest just off the floor, pull your elbows down to your ribs.
rowslow|Doorway row, slow|invrow|Three seconds back, squeeze your shoulder blades.|e:a solid door frame
plankreach|Plank, reach forward|pushup|One hand forwards, then the other. Hips stay still.|w
hollowrock|Hollow rocks|hollow|Small rocks, your shape does not change.
swing1|One-arm swings|hinge|Hips do the work. The other arm swings along.|se:weight
clean|Cleans|kbrack|Close to your body, it lands softly on your forearm.|se:weight
press1|One-arm press|kbrack|Squeeze your seat and ribs down, then press straight up.|se:weight
cleanpress|Clean and press|kbover|One clean, one press, back down with control.|se:weight
snatch|Snatches|kbover|In one move from between your legs to overhead. Only once cleans feel easy.|se:weight
halo|Halos|halo|A slow circle around your head, change direction halfway.|e:weight
windmill|Windmills|windmill|Eyes on the weight, push your hip out, back long. Start very light.|se:weight
getuphalf|Half get-ups|getup|From lying to sitting tall, arm straight up. Slowly back.|se:weight
getup|Turkish get-ups|getup|Lying to standing and back, one clear step at a time. Eyes on the weight.|se:weight
highpull|High pulls|kbrack|Hips snap, elbow high, the weight stays close.|e:weight
suitdead|Suitcase deadlifts|hinge|Weight beside one foot. Stand up without leaning.|se:weight
rdl|Slow deadlifts|hinge|Push your hips back for three seconds, soft knees.|e:weight
gobhold|Goblet squat hold|goblet|Sit low, chest up, elbows inside your knees.|e:weight
glunge|Goblet reverse lunges|lungew|Weight at your chest. Step back, stand tall.|e:weight
thruster|Goblet squat, press up|goblet|Use the push of your legs to send it overhead.|e:weight
weightturn|Seated turns with a weight|boat|Turn your ribs, the weight just follows. Heels can stay down.|e:weight
renegade|Plank rows|pushup|Feet wide, hips still, pull your elbow to your hip.|swe:weight
triext|Lying triceps extensions|floorpress|Upper arms stay still, only your elbows bend.|e:weight
revfly|Reverse flies|hinge|Lean forwards, open your arms with light weights.|e:weight
stepw|Step-ups with weight|stepup|On a sturdy chair or step. Whole foot on it.|se:weight
bulgw|Split squats, back foot raised|split|Weight in one hand, back foot on a chair.|se:weight
kneepress|Half-kneeling press|kbpress|Ribs down, seat tight, press up without leaning.|se:weight
marchw|Marching with a weight|kbrack|Hold it at your shoulder, lift your knees slowly, stay tall.|e:weight
bridgew1|Single-leg bridge with weight|bridge1|Weight on your hip bone, press through your heel.|se:weight
`;
export const MOVES=Object.fromEntries(LIST.trim().split('\n').map(l=>{
  const [k,title,pose,note,f='']=l.split('|'),[flags,need]=f.includes('e:')?[f.slice(0,f.indexOf('e:')),f.slice(f.indexOf('e:')+2)]:[f,null];
  return [k,{key:k,title,pose,note,side:flags.includes('s'),wrists:flags.includes('w'),jump:flags.includes('j'),need}];
}));

// Seconds one repetition usually takes, when it is not three.
export const TEMPO={tempo:5,slowpush:5,splitslow:5,rowslow:4,pikepush:4,birddog:4,deadbug:4,toetaps:3,legraise:4,crunch:4,squatfold:5,lungerot:5,thread:5,openbook:5,hip90:4,catcow:5,spinewave:5,spinestretch:6,saw:5,mermaid:6,swan:5,rollup:6,teaser:6,halfroll:5,rollbridge:6,legcircle:4,clam:3,sidelift:3,sidekick:3,inchworm:8,rolldown:8,wallslide:4,shcircle:4,ankle:4,legswing:2,hipcircle:4,scappush:4,wristrock:4,squatreach:4,palmlift:3,pass:5,prying:4,goodfold:5,hamactive:4,legraise1:4,leglifts:2,sidelunge:4,cossack:5,frog:5,puppy:5,crescent:5,
  swing:2,swing1:2,clean:3,snatch:3,cleanpress:5,halo:5,windmill:7,getuphalf:7,getup:30,rdl:5,thruster:4,weightturn:3,renegade:4,suitdead:4,bulgw:4,kneepress:4,press1:4,floorpress:4,triext:4,hamslide:5,calf:2,wcalf:3,jacks:1,box:1,hiknees:1,climber:1,march:1,burpee:4,sqjump:3,skater:2,stepback:5,squatpunch:4,lungeknee:4,legstretch:2,dblstretch:4,crisscross:2,scissors:2,heeltap:2,revcrunch:3,ribtwist:2,hipdips:3,updown:4,legpull:3,shtaps:2,plankreach:3,hollowrock:2,pulsesquat:2,splitpulse:2,widesquat:3,longbridge:4,ytraise:4,suppull:4};
// Movements that change sides on their own, one rep after the other.
export const ALT=new Set('birddog deadbug toetaps revlunge shtaps climber climbslow legstretch crisscross scissors heeltap glunge wlunge kneedrive lungeknee skater sidelunge cossack hip90 plankreach legpull updown lungejump ribtwist weightturn hiknees march marchw box lungerot thread openbook ankle legcircle'.split(' ').filter(k=>MOVES[k]&&!MOVES[k].side));
// The part of the body each movement asks most of. Used to alternate muscles within a workout.
const G={push:'scappush wallpush tablepush kneepush pushups slowpush closepush declpush pikepush press press1 kneepress floorpress sqpress triext latraise cleanpress',
  pull:'wallslide invrow rowslow row1 rowboth renegade suppull ytraise pullover curl revfly highpull superman',
  legs:'sitstand squat tempo widesquat pulsesquat splitsq splitslow splitpulse revlunge lungeknee stepup pistolbox wallsit calf wcalf sidelunge cossack sqjump goblet gobhold glunge wlunge wsplit bulgw stepw thruster skater sqreach lungejump',
  hinge:'warrior3 bridge bridge1 longbridge hamslide wbridge bridgew1 dead rdl rdl1 sumo suitdead swing swing1 clean snatch',
  core:'crescent kneedrive plank fplank sideplank sideknee hipdips updown legpull plankreach shtaps hollow hollowrock boat boatbent ribtwist crunch revcrunch legraise heeltap crisscross scissors toetaps deadbug birddog bear bearwalk carry suitcase weightturn halo windmill getuphalf getup marchw climbslow crow dolphin'};
export const AREA=Object.fromEntries(Object.entries(G).flatMap(([a,l])=>l.split(' ').map(k=>[k,a])));

// A close relative of the same difficulty, for the other version of a workout. Reps stay reps, holds stay holds.
export const TWIN=Object.fromEntries(`child happy,puppy thread,thread openbook,openbook seattwist,seattwist lietwist,lietwist openbook,seatfold hamfloor,butterfly happy,crescent latst,latst crescent,sphinx cobra,cobra sphinx,chestwall upperback,fig4 butterfly,frog pancake,pancake frog,halfsplit hamfloor,hamfloor legsup,couch lizard,lizard couch,hipflex quad,quad hipflex,calfst ankle,lunge hipflex,highlunge warrior1,warrior1 highlunge,warrior2 sideangle,triangle sideangle,sideangle triangle,warrior3 eagle,eagle tree,tree eagle,halfmoon warrior3,chair squathold,squathold chair,camel tabletop,pigeon fig4,fold squathold,happy child,upperback neck,neck upperback,wristst palmlift,
wallpush tablepush,tablepush wallpush,kneepush closepush,pushups slowpush,closepush slowpush,slowpush closepush,bridge longbridge,longbridge bridge,bridge1 hamslide,hamslide bridge1,squat widesquat,widesquat squat,revlunge splitsq,splitsq revlunge,tempo splitslow,splitslow tempo,superman suppull,ytraise suppull,suppull ytraise,invrow rowslow,rowslow invrow,wallsit chair,calf stepup,
clam sidelift,sidelift clam,sidekick sidelift,legcircle legraise1,legraise1 legcircle,toetaps heeltap,heeltap toetaps,crisscross scissors,scissors crisscross,ribtwist crisscross,saw spinestretch,spinestretch saw,halfroll rolldown,rollbridge bridge,legstretch scissors,dblstretch revcrunch,swan suppull,mermaid latst,hundred legstretch,hundredeasy toetaps,rollup halfroll,teaser rollup,crunch revcrunch,revcrunch crunch,legraise revcrunch,deadbug legraise,updown shtaps,
fplank bear,bear fplank,plank fplank,sideplank hipdips,hipdips sideplank,sideknee clam,hollow boat,boat hollow,boatbent toetaps,birddog bear,shtaps plankreach,plankreach shtaps,legpull updown,swim superman,dolphin fplank,bearwalk climbslow,climbslow bearwalk,bridgehold bridge,hollowrock hollow,
goblet glunge,glunge wlunge,wlunge glunge,dead sumo,sumo dead,rdl dead,rowboth row1,row1 rowboth,press press1,press1 press,kneepress press1,pullover curl,carry suitcase,suitcase carry,marchw carry,swing1 swing,wbridge suitdead,suitdead wbridge,bridgew1 rdl1,rdl1 bridgew1,triext floorpress,floorpress triext,weightturn halo,halo weightturn,wsplit stepw,stepw wsplit,bulgw wsplit,gobhold goblet,windmill getuphalf,getuphalf windmill,wcalf stepw,latraise triext,clean swing1,thruster glunge,
march sidestep,sidestep stepjack,stepjack sidestep,jacks heelkick,heelkick jog,jog heelkick,hiknees fastfeet,fastfeet hiknees,skater sideshuffle,squatpunch sqreach,sqreach squatpunch,sideshuffle halfjack,halfjack sideshuffle,lungeknee revlunge,skip jacks,box march,kneedrive march,climber fastfeet,stepback climbslow,sitstand squat,stepup revlunge,
hip90 legswing,legswing hipcircle,hipcircle legswing,ankle legswing,pass shcircle,shcircle pass,wallslide pass,lungerot sidelunge,spinewave catcow,squatfold squatreach,squatreach prying,prying squatreach,scappush palmlift,palmlift wristrock,wristrock palmlift,inchworm rolldown,rolldown squatfold,cossack sidelunge,sidelunge lungerot,goodfold leglifts,leglifts goodfold,hamactive legraise1,tabletop downdog,downdog dolphin`.split(',').map(x=>x.trim().split(' ')));
// Shapes you hold: never counted in reps.
export const HOLDS=new Set('child puppy happy hamfloor legsup crescent latst sphinx cobra upperback neck butterfly fig4 pigeon frog pancake halfsplit couch lizard hipflex quad lunge highlunge warrior1 warrior2 warrior3 sideangle triangle eagle tree halfmoon chair squathold tabletop seattwist lietwist seatfold fold downdog dolphin plank fplank sideplank sideknee hollow boat boatbent bear bearwalk hundred hundredeasy swim plank wallsit gobhold carry suitcase wristst wristtable calfst chestwall climbslow camel wheel splits bridgehold'.split(' '));
