// The 12-week program. Times are seconds. To add another program, copy this shape or use the editor in the app.
const w=(title,sec,pose,note='')=>({title,sec,pose,note});
const upperWarm=[w('Wrist circles and rocks',60,'fours','Fingers forwards, then towards your knees. No pain.'),w('Shoulder blade push-ups',30,'pushup','Straight arms: only your shoulder blades move.'),w('Band pull-aparts',35,'pulldown','Slow and controlled.'),w('Down dog to plank',35,'downdog','Push the floor away.'),w('L-shape at the wall, 2 short holds',45,'lwall','15 seconds, rest, 15 seconds.')];
const x=(ex,sets,rest)=>({ex,sets,rest});

export const CALISTHENICS={
 id:'calisthenics12',name:'Calisthenics at home',weeks:12,builtIn:true,
 about:'Handstand and L-sit first, with full-body strength around them. Four sessions of 30 minutes a week.',
 phases:['Foundations','Build','Consolidate'],
 rules:{apart:[['A','C']],maxRow:2},
 extras:[{id:'E1',day:2},{id:'E2',day:4},{id:'E3',day:6}],
 testWeeks:{1:{A:'T1',B:'T2'},4:{C:'T1',D:'T2'},8:{C:'T1',D:'T2'},12:{C:'T1',D:'T2'}},
 sessions:[
 {id:'A',name:'Push and handstand',short:'push',day:0,blocks:[
  {kind:'warm',items:upperWarm},{kind:'skill',items:[x('handstand',5,60)]},
  {kind:'super',items:[x('pike',3,40),x('pulldown',3,60)]},{kind:'super',items:[x('kbpress',2,30),x('yt',2,30)]},
  {kind:'finish',items:[x('hollow',2,20)]},{kind:'cool',items:[w('Wrist stretch',45,'fours','Palms down, then palms up. Gentle.')]}]},
 {id:'B',name:'Legs and L-sit',short:'legs',day:1,blocks:[
  {kind:'warm',items:[w('Cat-cow',35,'fours','One vertebra at a time.'),w('90/90 hip switches',35,'seated','Slow, without your hands if you can.'),w('Deep squat',30,'squat','Push your knees out with your elbows.'),w('Glute bridges',35,'bridge'),w('Reverse lunges',40,'lunge','4 on each side.'),w('Support on blocks, 2 short holds',35,'lsit','Shoulders down, long neck.')]},
  {kind:'skill',items:[x('lsit',6,40)]},{kind:'finish',items:[x('compression',2,30)]},
  {kind:'super',items:[x('bulgarian',3,30),x('abwheel',3,45)]},{kind:'super',items:[x('pistol',2,20),x('sideplank',2,30)]},
  {kind:'cool',items:[w('Hip flexor stretch, left',45,'lunge','Tuck your tailbone.'),w('Hip flexor stretch, right',45,'lunge','Tuck your tailbone.'),w('Seated forward fold',60,'pikesit','Relax. 5 out of 10 at most.')]}]},
 {id:'C',name:'Push, row and handstand',short:'push and row',day:3,blocks:[
  {kind:'warm',items:upperWarm},{kind:'warm2',items:[w('Cartwheel practice',120,'cartwheel','3 on each side, then step out of the L-shape at the wall. This is your safe way out of a handstand.')]},
  {kind:'skill',items:[x('handstand',4,45)]},{kind:'super',items:[x('pushup',3,30),x('row',3,25)]},{kind:'super',items:[x('planchelean',3,15),x('facepull',3,40)]},
  {kind:'finish',items:[x('arch',2,20)]},{kind:'cool',items:[w('Chest stretch at the wall, left',30,'wallchest'),w('Chest stretch at the wall, right',30,'wallchest')]}]},
 {id:'D',name:'Back of the body and skills',short:'hinge',day:5,blocks:[
  {kind:'warm',items:[w('Wrist circles and rocks',45,'fours'),w('Cat-cow',30,'fours'),w('Hip hinges',35,'hinge','Hands on your hips, flat back.'),w('Glute bridges',35,'bridge'),w('Light kettlebell deadlifts',40,'hinge'),w('Shoulder blade push-ups',35,'pushup')]},
  {kind:'skill',items:[x('lsit',4,40)]},{kind:'skill',items:[x('handstand',3,40)]},
  {kind:'super',items:[x('swing',3,45),x('straightarm',3,65)]},{kind:'super',items:[x('rdl',2,30),x('copenhagen',2,15)]},
  {kind:'cool',items:[w('Breathing, feet on a chair',60,'savasana','Long breaths out.'),w('Relaxed standing fold',60,'fold')]}]}],
 gentle:[w('Spine waves',90,'fours'),w('Wrist flow',90,'fours'),w('Shoulder circles',90,'mountain'),w('Hip flow',120,'seated'),w('Deep squat and ankles',90,'squat'),w('L-shape at the wall, easy',30,'lwall','Skip this if anything hurts.'),w('Rest',45,'child'),w('Support on blocks, feet down',30,'lsit','Skip this if anything hurts.'),w('Rest',45,'child'),w('Slow breathing',150,'savasana','In for 4, out for 6.')]
};
