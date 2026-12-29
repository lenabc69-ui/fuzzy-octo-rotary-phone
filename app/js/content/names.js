// Words that name an exercise in a plan, in English and French, and the movement drawn for them.
// The most precise words come first. No accents, lower case. e: exercise from the library, otherwise a movement.
const T=`
e:handstand|handstand|atr|equilibre sur les mains|poirier
e:lsit|l-sit|l sit|equerre
e:planchelean|planche lean|appui penche|pseudo planche
e:abwheel|ab wheel|ab roller|rollout|roulette|roue abdominale|roue a genoux
e:copenhagen|copenhagen|copenhague
e:facepull|face pull|tirage vers le visage|tirage visage
e:straightarm|straight-arm pull|straight arm pull|pull-over a l'elastique|pullover a l'elastique
e:pulldown|pulldown|pull-down|lat pull|tirage vertical|traction|pull-up|pull up|chin-up|chin up
e:bandrow|band row|cable row|rowing elastique|tirage horizontal a l'elastique
pikepush|pike push|pompes pike|pompe pike|pike
declpush|decline push|feet raised push|pompes declinees|pieds sureleves
closepush|close push|diamond push|close-grip push|pompes serrees|pompes diamant
wallpush|wall push|pompes au mur|pompes contre le mur
tablepush|incline push|push-ups on a|pompes inclinees|mains surelevees
kneepush|knee push|push-ups on knees|pompes sur les genoux|pompes a genoux
scappush|scapular push|scap push|pompes scapulaires
slowpush|tempo push|slow push
pushups|push-up|push up|pushup|press-up|pompes|pompe
floorpress|floor press|bench press|developpe couche|chest press|developpe au sol
e:kbpress|half-kneeling press|half kneeling press|un genou au sol
cleanpress|clean and press|clean & press|epaule-jete
thruster|thruster
sqpress|squat to press|squat and press|squat press
press|overhead press|shoulder press|military press|arnold press|developpe militaire|developpe epaules|developpe kettlebell|developpe halteres
latraise|lateral raise|side raise|elevation laterale|elevations laterales
revfly|reverse fly|rear delt|oiseau
triext|triceps extension|skull crusher|extension triceps|extensions triceps|barre au front
curl|biceps curl|bicep curl|hammer curl|curl biceps|curls|curl
renegade|renegade|plank row
row1|one-arm row|single-arm row|one arm row|dumbbell row|row kb|kb row|row kettlebell|row haltere|kettlebell row|rowing un bras|rowing unilateral|rowing haltere
rowboth|bent-over row|bent over row|barbell row|rowing barre|rowing buste penche|rowing|tirage horizontal
invrow|inverted row|bodyweight row|australian|rowing inverse
ytraise|y-t|y-raise|t-raise|ytw|y raise
suitdead|suitcase deadlift
rdl1|single-leg deadlift|single leg deadlift|single-leg rdl|souleve de terre unilateral|souleve de terre sur une jambe
rdl|romanian|rdl|good morning|hip hinge|charniere de hanche|roumain|jambes tendues
sumo|sumo deadlift|souleve de terre sumo
dead|deadlift|souleve de terre
swing1|one-arm swing|single-arm swing|swing a un bras|swing un bras
swing|swing
snatch|snatch|arrache
clean|power clean|cleans|clean
halo|halo
windmill|windmill|moulin
getup|turkish|get-up|getup|releve turc
suitcase|suitcase carry
carry|farmer|carry|marche du fermier|marche fermier
bulgw|bulgarian|bulgare
pistolbox|pistol
e:pistol|single-leg squat|squat une jambe|squat unilateral
goblet|goblet
splitsq|split squat|squat fendu
sqjump|jump squat|squat jump|squat saute|squats sautes
lungejump|jump lunge|jumping lunge|fentes sautees|fente sautee
sidelunge|side lunge|lateral lunge|fentes laterales|fente laterale
cossack|cossack|cosaque
wlunge|walking lunge|fentes marchees|fente marchee
stepup|step-up|step up|montee sur|montees sur
wallsit|wall sit|chaise au mur|chaise contre le mur|la chaise
squathold|deep squat|squat profond|squat hold|malasana
squat|air squat|squat
hipflex|hip flexor|flechisseurs de hanche|flechisseur de hanche|psoas
lungerot|world's greatest|greatest stretch
revlunge|reverse lunge|lunge|fentes|fente arriere
bridge1|single-leg bridge|single-leg glute|single leg glute|pont fessier une jambe|pont unilateral
bridge|hip thrust|glute bridge|pont fessier|bridge|pont
hamslide|hamstring curl|leg curl|ischios glisse
calf|calf raise|heel raise|extensions mollets|mollets debout|mollet
hollowrock|hollow rock
hollow|hollow
superman|superman|arch hold|arch body
deadbug|dead bug|deadbug
birddog|bird dog|bird-dog
hipdips|hip dip
sideplank|side plank|gainage lateral|planche laterale
shtaps|shoulder tap|touches d'epaules|epaule tapee
bear|bear hold
bearwalk|bear crawl|marche de l'ours
climber|mountain climber|grimpeur
ribtwist|russian twist|rotation russe
crisscross|bicycle crunch|criss-cross|criss cross|crunch velo
revcrunch|reverse crunch|crunch inverse
legraise|leg raise|leg lower|releve de jambes|releves de jambes
leglifts|compression|seated leg lift|levers de jambes assis|lever de jambes assis
crunch|crunch|sit-up|sit up|abdos
boat|boat|navasana|bateau
fplank|forearm plank|elbow plank|planche sur les avant-bras|gainage ventral|gainage
plank|plank|planche|phalakasana
burpee|burpee
jacks|jumping jack|star jump
hiknees|high knee|montees de genoux|genoux hauts
heelkick|butt kick|heel kick|talons-fesses|talons fesses
skip|jump rope|skipping|corde a sauter
skater|skater|patineur
box|shadow box|punches
jog|jog|run|course|footing|courir
march|march|walk|marche rapide|marche
downdog|downward dog|down dog|downward-facing|chien tete en bas|adho mukha
cobra|cobra|upward dog|chien tete en haut|bhujangasana
sphinx|sphinx
puppy|puppy|chiot
child|child's pose|childs pose|posture de l'enfant|enfant|balasana
catcow|cat-cow|cat cow|cat/cow|chat-vache|chat vache|dos rond
warrior1|warrior 1|warrior i|guerrier 1|guerrier i
warrior3|warrior 3|warrior iii|guerrier 3|guerrier iii
warrior2|warrior|guerrier|virabhadrasana
triangle|triangle|trikonasana
tree|tree|arbre|vrksasana
chair|chair pose|utkatasana|posture de la chaise
halfsplit|half split|demi-ecart|demi ecart|demi grand ecart
splits|front split|splits|grand ecart|l'ecart
pigeon|pigeon
lizard|lizard|lezard
frog|frog|grenouille
butterfly|butterfly|papillon|baddha
couch|couch stretch
hip90|90/90
pancake|pancake|straddle|ecart lateral
seatfold|seated forward|seated fold|pince assise|flexion assise|pike assis|paschimottanasana
fold|forward fold|standing fold|flexion debout|pince debout|uttanasana
hamfloor|hamstring|ischio
seattwist|seated twist|torsion assise
lietwist|supine twist|lying twist|torsion allongee|torsion
fig4|figure four|figure 4
happy|happy baby|knees to chest|bebe heureux|genoux poitrine
openbook|open book|livre ouvert
thread|thread the needle|aiguille
camel|camel|chameau|ustrasana
wheel|wheel pose|full bridge|grand pont|pont complet
quad|quad stretch|quadriceps
calfst|calf stretch|etirement mollet|etirement des mollets
chestwall|chest stretch|pectoraux|pec stretch
latst|lat stretch|side bend|grand dorsal|inclinaison laterale
pass|pass-through|pass through|dislocate|dislocations|ecartes d'elastique|pull-apart|pull apart
shcircle|shoulder circle|arm circle|cercles d'epaules|cercles de bras|rotations d'epaules
wristrock|wrist|poignet
ankle|ankle|cheville|genou au mur
legswing|leg swing|balance de jambe|balances de jambe
hundred|hundred|les cent|le cent
rollup|roll-up|roll up
teaser|teaser
swan|swan|cygne
clam|clam|coquillage|huitre
legcircle|leg circle|cercles de jambe
sidekick|side kick
swim|swimming|la nage
saw|the saw|la scie
mermaid|mermaid|sirene
legsup|legs up the wall|jambes au mur
still|savasana|corpse|shavasana
breath|breathing|respiration|respirer`;
export const plain=t=>String(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’‘`]/g,"'").replace(/œ/g,'oe').replace(/[‐‑‒–—]/g,'-').replace(/\s+/g,' ').trim();
const LIST=T.trim().split('\n').map(l=>{const [k,...w]=l.split('|');return {k,w}});
const esc=w=>w.replace(/[.*+?^${}()|[\]\\/]/g,'\\$&'),TEST=LIST.map(({k,w})=>[k,new RegExp(`(^|[^a-z0-9])(${w.map(esc).join('|')})(e?s|x)?(?![a-z0-9])`)]);
// The earliest word counts first in the list, not in the text: "goblet split squat" is a goblet squat.
export function known(name){const t=plain(name);for(const [k,re] of TEST)if(re.test(t))return k;return null}
