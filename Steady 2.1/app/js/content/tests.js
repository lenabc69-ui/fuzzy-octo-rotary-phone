// The retest. day 1: upper body and skills. day 2: legs, core and mobility.
const n=(id,day,name,unit,how,o={})=>({id,day,name,unit,how,...o});
export const TESTS=[
 n('plank',1,'Straight-arm plank','s','Hold up to 60 seconds. Stop when your lower back sags.',{max:60,pose:'pushup'}),
 n('pushups',1,'Push-ups','reps','2 seconds down, 1 second up. Stop at the first rep that is not clean.',{pose:'pushup'}),
 n('pike',1,'Pike push-ups','reps','Feet on the floor, forehead 5 cm from the floor.',{pose:'pike'}),
 n('row',1,'Kettlebell row, 16 kg','reps','Your weaker side counts. Pause for 1 second at the top.',{pose:'row'}),
 n('support',1,'Support on blocks','s','Straight arms, shoulders down, feet on the floor. Up to 60 seconds.',{max:60,pose:'lsit'}),
 n('lsit',1,'L-sit: hardest version held 10 seconds','choice','Work up from the easiest.',{choices:['Feet on the floor','One foot lifted','Tuck, both feet up','One leg straight','Both legs, slightly bent','Full L-sit'],pose:'lsit'}),
 n('handstand',1,'Handstand facing the wall','s','Only if your plank reached 45 seconds and your wrists feel fine. Up to 60 seconds. Film from the side.',{max:60,pose:'handstand',film:true}),
 n('boxpistol',2,'Single-leg squat to a chair','choice','5 on each side, sitting down slowly.',{choices:['Not yet','Yes, with some momentum','Yes, 5 clean on each side'],pose:'pistol'}),
 n('bulgarian',2,'Bulgarian split squat, 12 kg','reps','Your weaker side counts.',{pose:'split'}),
 n('hollow',2,'Hollow hold','s','Lower back on the floor. Up to 60 seconds.',{max:60,pose:'hollow'}),
 n('sideplank',2,'Side plank','s','Your weaker side counts. Up to 60 seconds.',{max:60,pose:'sideplank'}),
 n('abwheel',2,'Ab wheel, kneeling, full range','reps','Count only reps with a flat back. Zero is a fine answer.',{pose:'abwheel'}),
 n('compress',2,'Seated leg lift','choice','Straight legs, hands by your knees.',{choices:['One leg at a time','Both legs, for a moment','Both legs, for 10 seconds'],pose:'pikesit'}),
 n('sit',2,'Seated reach','cm','Fingertips past your toes. Use a minus if you do not reach them.',{better:'more',mobility:true,signed:true,pose:'pikesit'}),
 n('pancake',2,'Pancake: chin to floor','cm','Legs wide, long back.',{better:'less',mobility:true,pose:'pancake'}),
 n('kneeL',2,'Knee to wall, left','cm','Toe to wall, heel down, knee touching.',{better:'more',mobility:true,pose:'lunge'}),
 n('kneeR',2,'Knee to wall, right','cm','Toe to wall, heel down, knee touching.',{better:'more',mobility:true,pose:'lunge'}),
 n('lunge',2,'Low lunge: hips to floor','cm','Hands on blocks. Your tighter side counts.',{better:'less',mobility:true,pose:'lunge'}),
 n('overhead',2,'Arms overhead: thumbs to wall','cm','Back against the wall. 0 means you touch it.',{better:'less',mobility:true,pose:'mountain'}),
];
const band=(v,cuts)=>cuts.filter(c=>v>=c).length;
// Starting steps from results. Cautious on purpose: moving up takes two good sessions.
export function placement(r){
  const p={},has=k=>r[k]!=null&&r[k]!=='';
  if(has('pushups'))p.pushup=band(r.pushups,[9,16]);
  if(has('pike'))p.pike=band(r.pike,[7,14]);
  if(has('row'))p.row=band(r.row,[5,8,12]);
  if(has('lsit'))p.lsit=has('support')&&r.support<20?0:Math.min(5,Number(r.lsit));
  if(has('handstand'))p.handstand=(has('plank')&&r.plank<45)?0:band(r.handstand,[20]);
  if(has('boxpistol'))p.pistol=Number(r.boxpistol)===2?1:0;
  if(has('bulgarian'))p.bulgarian=band(r.bulgarian,[6,12,16]);
  if(has('hollow'))p.hollow=band(r.hollow,[25,50]);
  if(has('sideplank'))p.sideplank=band(r.sideplank,[25,50]);
  if(has('abwheel'))p.abwheel=band(r.abwheel,[6]);
  if(has('compress'))p.compression=Number(r.compress)===2?1:0;
  return p;
}
