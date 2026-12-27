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
`;
export const MOVES=Object.fromEntries(LIST.trim().split('\n').map(l=>{
  const [k,title,pose,note,f='']=l.split('|'),[flags,need]=f.includes('e:')?[f.slice(0,f.indexOf('e:')),f.slice(f.indexOf('e:')+2)]:[f,null];
  return [k,{key:k,title,pose,note,side:flags.includes('s'),wrists:flags.includes('w'),jump:flags.includes('j'),need}];
}));
