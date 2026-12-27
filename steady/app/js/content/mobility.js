// Morning flow and stretching. Both change with your mobility stage (1, 2 or 3).
const i=(title,sec,pose,note='')=>({title,sec,pose,note});
const sides=(title,sec,pose,note)=>[i(`${title}, left`,sec,pose,note),i(`${title}, right`,sec,pose,note)];
const HOLD={1:30,2:45,3:60};
const METHOD={1:'Tension 5 to 6 out of 10. Breathe slowly.',2:'Press gently for 5 seconds, relax, then go a little further.',3:'Finish by holding the last 5 seconds with your own muscles.'};
export const STAGES=['Learn the moves','Add control','Own the range'];
export const FOCUS={wrists:'Wrists and shoulders',hips:'Hips and hamstrings',shoulders:'Back and shoulders'};

export function morningFlow(stage=1,focus='wrists'){
  const s2=stage>=2,s3=stage>=3;
  const block={
   wrists:[i('Rocks, fingers out',30,'fours','Small circles, no pain.'),i('Wall slides, W to Y',30,'mountain','Ribs in.'),s3?i('L-shape at the wall',30,'lwall','Push your shoulders up.'):i('Plank: hollow and round',30,'pushup','Shoulder blades apart.')],
   hips:[i('Seated leg lifts',40,'pikesit','Lift your heels 2 cm, lower slowly.'),...sides('Hamstring extensions',30,'fours','Extend your knee, hip bent.')],
   shoulders:[i('Reverse tabletop',40,'bridge','Hands behind you, open your chest.'),...sides('Open book',30,'twist','Lie on your side, follow your hand.')]}[focus];
  return [
   i('Cat-cow',35,'fours','One vertebra at a time. Breathe out as you round.'),...sides('Chest opener',20,'fours','Hand behind your head, elbow to the ceiling.'),i('Child’s pose',15,'child'),
   i('Wrist rocks, fingers forwards',25,'fours'),i('Fingers towards your knees',20,'fours'),i('Backs of the hands',20,'fours','Very light.'),i('Palm lifts',25,'fours','Fingers stay down.'),
   ...sides('Shoulder circles',25,'mountain',s2?'Pause for 2 seconds at the hardest point.':'Slow. The rest of your body stays still.'),i('Down dog to plank',40,'downdog','Push the floor away.'),
   i('90/90 switches',40,'seated',s2?'Lift the back knee for 3 seconds on each side.':'Slow, no hands if you can.'),...sides('Lunge, rotate and reach',25,'lunge','Elbow to foot, then arm to the sky.'),i('Hip circles',30,'birddog','Hips level. Switch sides halfway.'),
   i('Deep squat',30,'squat',s2?'Lift one hand, then the other.':'Knees out, heels down. Put a block under your heels if needed.'),...sides('Ankle rocks',15,'lunge','Knee past your toes, heel down.'),i('Squat to standing fold',30,'fold',s3?'Link every move to your breath.':''),
   ...block];
}
const reps=(n,list)=>Array.from({length:n},()=>list).flat();
const hold=(title,pose,st,n,side,note='')=>reps(n,side?sides(title,HOLD[st]+10,pose,(note?note+' ':'')+METHOD[st]):[i(title,HOLD[st]+10,pose,(note?note+' ':'')+METHOD[st])]);
export const STRETCHES=[
 {id:'E1',name:'Hamstrings and pancake',build:st=>[i('Spine waves and slow squats',120,'fours','To warm up.'),...hold('Seated forward fold','pikesit',st,3,false,'Tip from the hips.'),...hold('Hamstring with band, on your back','savasana',st,2,true),...hold('Pancake','pancake',st,3,false,st===3?'2 kg in your hands if it feels good.':'Hands on blocks.'),...reps(3,[i('Seated leg lifts',45,'pikesit',st===1?'8 lifts, then rest.':'10 lifts, then rest.')]),...reps(2,[i('Frog',55,'child','Forearms down, rock gently back.')]),i('Relaxed fold, then breathing',120,'fold','Knees soft.')]},
 {id:'E2',name:'Hips and splits',build:st=>[i('Lunge and reach, 90/90 switches',120,'lunge','To warm up.'),...hold('Hip flexor stretch at the wall','lunge',st,2,true,'Cushion under your knee, tuck your tailbone.'),...hold('Half split','pikesit',st,2,true,'Hands on blocks, long back.'),...hold('Lunge sliding towards the split','pigeon',st,2,true,'Hips face forwards.'),...sides('Pigeon',70,'pigeon','No knee pain. Otherwise do it on your back.'),...reps(2,sides('Active knee lifts in a lunge',25,'lunge','Lift the front foot 2 cm.')),i('Butterfly on your back',60,'savasana')]},
 {id:'E3',name:'Shoulders and back',build:st=>[i('Shoulder circles and spine waves',120,'fours','To warm up.'),...hold('Puppy stretch, forearms on a chair','child',st,3,false,'Chair against the wall, ribs in.'),...reps(3,[i('Shoulder extension, hands behind you on a chair',st===1?30:40,'bridge','Tiny range. Stop at any pain in the front of your shoulder.')]),...hold('Chest at the wall','wallchest',st,2,true),...reps(2,[i('Upper back over a block',70,'savasana','Block flat, arms overhead.')]),...reps(2,[i('Band pass-throughs',40,'mountain','Wide grip, straight arms.')]),...reps(2,[i('Sphinx',40,'cobra','No lower back pain.')]),i('Wrist stretches',60,'fours')]},
];
