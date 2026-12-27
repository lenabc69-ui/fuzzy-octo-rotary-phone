// How the figure moves. Each movement is a list of key drawings; engine/motion.js draws everything in between.
// The figure goes there and back, or round and round with loop. s: seconds from one drawing to the next.
// flat: the figure moves towards you, so its limbs are allowed to look shorter.
import {POSES} from './poses.js';

// A limb from (x,y) to (X,Y) with two bones a and b. side says which way the joint bends.
export function limb(x,y,X,Y,a,b,side=1){
  const d=Math.hypot(X-x,Y-y)||.01,u=(X-x)/d,v=(Y-y)/d,m=d>=a+b?d*a/(a+b):(a*a-b*b+d*d)/(2*d),h=Math.sqrt(Math.max(0,d>=a+b?0:a*a-m*m))*side;
  return [x,y,x+u*m-v*h,y+v*m+u*h,X,Y];
}
const J=limb,P=k=>POSES[k],f=(h,l,c,p)=>({h,l,c,p});
const swap=(a,list)=>({...a,l:a.l.map((x,i)=>a.l[list[i]])});
const turn=(a,cx,cy,deg,dx)=>{const r=deg*Math.PI/180,c=Math.cos(r),s=Math.sin(r),go=q=>q.map((_,i)=>i%2?cy+(q[i-1]-cx)*s+(q[i]-cy)*c:cx+(q[i]-cx)*c-(q[i+1]-cy)*s+dx);return {h:go(a.h),l:a.l.map(go)}};

const legUp=J(51,33,50,72,20.5,20.9),squatUp=(arm,c)=>f([51,-1],[[53,7,...legUp],arm],c);
const lungeUp=c=>f([42,1],[[42,9,...J(42,35,38,72,20,18)],J(42,35,56,72,26.9,20),[42,13,40,31]],c),lungeDown=c=>f([56,20],[P('lunge').l[0],P('lunge').l[1],[56,31,50,49]],c);
const plank=[34,50,62,58,102,70],armUp=J(34,50,34,72,11,11);
const tall=[60,24,60,46,54,72],tall2=[60,46,66,72];
const onBack=[32,68,62,68],T=[62,68,64,48,82,48],up=[35,67,37,42];
const bug=(a,b,c,d)=>f([24,64],[onBack,a,b,c,d]);
const kneel=[52,38,52,58,48,72,30,72],band=(x,y,side,ax=80,ay=0)=>f([52,30],[kneel,J(52,41,x,y,15.7,14.6,side)],[],[[x,y,ax,ay]]);
const pressLegs=[[60,30,60,50,57,61,54,72],[60,50,63,61,66,72]];
const tuck=[60,69,62,48,80,54],reach=[60,69,78.5,61,97,53];
const ball=f([62,38],[[64,46,72,69,84,50,92,70],[65,49,86,60]]);
const fours=[36,46,72,46,72,72,92,72],hand=[36,46,36,72];

export const MOTIONS={
pushup:{s:1.6,f:[f([24,47],[plank,armUp]),f([24,61],[[34,63,63,66,102,70],J(34,63,34,72,11,11,-1)])]},
kneepush:{s:1.6,f:[f([24,47],[[34,50,56,58,76,71,94,60],armUp]),f([24,61],[[34,62,55.5,63.5,76,71,94,60],J(34,62,34,72,11,11,-1)])]},
tablepush:{s:1.6,f:[f([35,20],[[42,28,66,48,96,72],J(42,28,44,46,9.5,9.5,-1)]),f([32,31],[[40,38,66,53,96,72],J(40,38,44,46,9.5,9.5,-1)])]},
wallpush:{s:1.6,f:[f([70,21],[[66,29,58,50,46,72],J(66,31,90,32,12,12)]),f([80,23],[[75,31,63.5,51,46,72],J(75,33,90,32,12,12)])]},
pike:{s:1.6,f:[f([38,60],[[44,50,66,22,92,72],J(44,50,28,72,13.6,13.6,-1)]),f([35,67],[[41,58,61,27,92,72],J(41,58,28,72,13.6,13.6,-1)])]},
taps:{s:.9,f:[f([24,47],[plank,armUp,J(34,50,37,72,11,11)]),f([24,47],[plank,armUp,J(34,51,31,53,11,11,-1)])]},
blades:{s:1.4,f:[f([24,44],[[34,48,62,58,102,70],[34,48,34,72]]),f([24,50],[[34,52.5,62,58,102,70],[34,52.5,34,72]])]},
kbpress:{s:1.4,f:[f([56,24],[P('kbpress').l[0],P('kbpress').l[1],J(56,34,66,35,11.2,11.2)],[[67,29,5]]),f([56,24],[P('kbpress').l[0],P('kbpress').l[1],J(56,34,60,12,11.2,11.2)],[[60,6,5]])]},
lean:{s:1.8,f:[f([31,42],[[42,72,41,46,73,52,112,70]]),P('planchelean')]},
pulldown:{s:1.4,f:[band(67,15,1),band(63,38,1)]},
straightarm:{s:1.5,f:[band(73,19,1),band(61,70,1)]},
bandrow:{s:1.4,f:[band(81,45,1,114,45),band(61,47,1,114,45)]},
facepull:{s:1.4,f:[band(81,34,-1,114,26),band(61,30,-1,114,26)]},
invrow:{s:1.5,f:[f([46,20],[[51,27,64,48,80,72],J(51,30,90,30,19.5,19.5)]),f([70,12],[[72,20,76,45,80,72],J(72,23,90,30,19.5,19.5)])]},
row:{s:1.4,f:[f([27,34],[...P('row').l.slice(0,3),J(42,39,44,62,13.5,11.7,-1)],[[44,67,5]]),f([27,34],[...P('row').l.slice(0,3),J(42,39,51,47,13.5,11.7,-1)],[[51,52,5]])]},
bentrow:{s:1.4,f:[f([29,29],[P('bentrow').l[0],J(42,35,44,63,14.2,18.1,-1)],[[44,68,5]]),P('bentrow')]},
yt:{s:1.6,f:[f([28,62],[[36,67,70,69,104,70],[38,67,14,69]]),f([28,59],[[36,65,70,69,104,70],[38,65,15,55]])]},
swim:{s:.4,loop:true,f:[f([28,58],[[36,64,70,68,103,60],[70,68,104,69],[38,64,14,67],[38,64,15,54]]),f([28,58],[[36,64,70,68,104,69],[70,68,103,60],[38,64,15,54],[38,64,14,67]])]},
split:{s:1.6,f:[f([48,8],[[49,16,...J(52,40,40,72,16.1,18)],J(52,40,88,55,22.8,21.9),[49,21,43,28]],[[41,32,5]]),f([53,25],[[54,33,...J(57,57,40,72,16.1,18)],J(57,57,88,55,22.8,21.9),[54,38,48,45]],[[46,49,5]])]},
splitfloor:{s:1.6,f:[f([59,10],[[60,18,...J(61,44,40,72,17,18.5)],J(61,44,84,72,20,20),[60,23,58,42]],[],[]),f([58,20],[[59,27,...J(60,53,40,72,17,18.5)],J(60,53,84,72,20,20),[59,32,57,51]],[],[])]},
pistol:{s:1.7,f:[f([48,4],[[50,12,...J(52,37,50,72,16.1,19.7)],[52,37,22,54],[50,16,28,18]]),P('pistol')]},
deadlift:{s:1.5,f:[f([62,5],[[63,13,...J(65,41,64,72,15.2,16.5)],[63,16,61,36]],[[61,42,5]]),P('hinge')]},
swing:{s:.7,f:[f([33,28],[P('hinge').l[0],[42,34,57,48]],[[61,52,5]]),f([62,5],[[63,13,...J(65,41,64,72,15.2,16.5)],[63,16,43,18]],[[37,18,5]])]},
hinge1:{s:1,f:[f([63,3],[[64,11,65,42,64,72],[65,42,77,74],[64,14,62,30]],[[62,35,5]]),f([38,13],[[43.5,20,65.5,42,64,72],[65.5,42,96,61],[46,23,46,44]],[[46,49,5]]),P('hinge1')]},
bridge:{s:1.4,f:[f([20,65],[[28,68,...J(60,69,78,72,20.4,26,-1)],[29,69,50,71]]),P('bridge')]},
bridge1:{s:1.4,f:[f([20,65],[[28,68,...J(60,69,78,72,20.4,26,-1)],[60,69,98,47],[29,69,50,71]]),P('bridge1')]},
abwheel:{s:2,f:[f([47,40],[[54,45,80,47,78,72,98,72],[54,45,47,65]],[[45,66,6]]),f([25,57],[[33,61,60,55,78,72,98,72],[33,61,13,66]],[[11,66,6]])]},
dblstretch:{s:1.6,f:[f([32,49],[[40,56,...J(60,69,80,58,21,21,-1)],[40,57,66,51]]),f([30,52],[[38,58,...J(60,69,100,56,21,21,-1)],[38,58,14,46]])]},
catcow:{s:2.2,f:[f([27,53],[[36,47,54,37,72,47,72,72,92,72],[36,47,36,72]]),f([25,36],[[36,46,54,53,72,45,72,72,92,72],[36,46,36,72]])]},
thread:{s:2,f:[f([25,41],[fours,J(36,46,34,72,13,13),[36,46,38,72]]),f([31,66],[[38,62,72,46,72,72,92,72],J(38,62,34,72,13,13),[38,63,62,71]])]},
wristrock:{s:1.5,f:[f([27,41],[[38,46,74,46,72,72,92,72],[38,46,36,72]]),f([17,43],[[28,48,64,47.5,72,72,92,72],[28,48,36,72]])]},
opener:{s:1.6,f:[f([25,41],[fours,hand,[36,46,31,58,25,49]]),f([26,38],[[36,45,72,46,72,72,92,72],[36,45,36,72],[36,45,29,34,24,43]])]},
hamext:{s:1.5,f:[f([70,30],[[63,36,46,54,46,71,28,72],J(46,54,78,72,25.6,25.6,-1),[62,38,66,64]]),f([70,30],[[63,36,46,54,46,71,28,72],J(46,54,94,72,25.6,25.6,-1),[62,38,66,64]])]},
walkout:{s:2,f:[f([57,61],[[36,72,60,48,80,20,108,72]]),f([13,34],[[22,72,22,38,54,49,108,72]])]},
squat:{s:1.4,f:[squatUp([53,12,47,28]),P('squat')]},
pulse:{s:.7,f:[P('squat'),f([49,18],[[51,26,...J(60,50,50,72,20.5,20.9)],[52,30,37,38]])]},
squathand:{s:1.5,f:[P('squat'),f([49,24],[P('squat').l[0],[53,36,50,19]])]},
squatreach:{s:1.3,f:[P('squat'),squatUp([53,12,45,-3])]},
squatfold:{s:2,f:[f([43,43],[[...J(64,72,76,62,22,22,-1),50,50],[51,52,55,70]]),f([47,64],[[...J(64,72,64,28,22,22,-1),51,56],[52,53,55,70]])]},
revlunge:{s:1.5,f:[lungeUp([]),lungeDown([])]},
wlunge:{s:1.5,f:[lungeUp([[40,36,5]]),lungeDown([[50,54,5]])]},
anklerock:{s:1.3,f:[P('lunge'),f([51,22],[[51,30,52,56,30.5,56,38,72],[52,56,78,72,98,72],[51,33,41,47]])]},
lungerot:{s:1.8,f:[f([29,38],[[36,42,58,54,38,54,38,72],[58,54,78,72,98,72],[36,43,28,68],[36,43,34,68]]),f([31,33],[[38,38,58,54,38,54,38,72],[58,54,78,72,98,72],[38,39,28,63],[38,39,46,15]])]},
hip90:{s:1.8,f:[f([56,26],[[56,34,58,64],[58,64,38,58,45,73],[58,64,74,54,83,70],[56,38,46,56]]),f([56,26],[[56,34,58,64],[58,64,42,54,33,70],[58,64,78,58,71,73],[56,38,46,56]])]},
nod:{s:2,f:[P('seated'),f([48,33],[[54,37,58,64,38,58,34,71],P('seated').l[1],[54,40,45,57]])]},
neck:{s:2,f:[P('seated'),f([50,28],P('seated').l)]},
armraise:{s:1.8,f:[f([60,16],[tall,tall2,[60,28,48,49],[60,28,72,49]]),P('mountain')]},
wallslide:{s:1.6,f:[f([60,16],[tall,tall2,[60,28,47,33,43,20],[60,28,73,33,77,20]]),f([60,16],[tall,tall2,[60,28,50,18,44,6],[60,28,70,18,76,6]])]},
spine:{s:2,flat:true,f:[f([60,33],[[60,41,60,66,18,72],[60,66,102,72],[60,45,46,60],[60,45,74,60]]),f([60,51],[[60,55,60,66,18,72],[60,66,102,72],[60,57,40,67],[60,57,80,67]])]},
saw:{s:1.8,flat:true,f:[f([60,33],[[60,41,60,66,18,72],[60,66,102,72],[60,45,38,45],[60,45,82,45]]),f([46,46],[[51,51,60,66,18,72],[60,66,102,72],[51,53,31,63],[51,53,71,42]])]},
rollup:{s:1.4,f:[f([12,65],[[20,68,46,68,100,68],[21,67,49,65]]),f([31,36],[[34,45,46,68,100,68],[35,48,62,55]]),f([66,38],[[60,46,46,68,100,68],[59,49,84,62]])]},
leglift:{s:1.2,f:[f([55,38],[P('pikesit').l[0],[49,49,60,67]]),f([54,38],[[49,46,36,68,89,58],[49,49,60,67]])]},
openbook:{s:2,f:[f([22,64],[P('twist').l[0],[34,67,52,61]]),f([22,63],[P('twist').l[0],[34,67,16,61]])]},
birddog:{s:1.7,f:[f([25,41],[fours,hand,J(36,46,38,72,13,13.4),[72,46,72,72,92,72]]),f([25,41],[fours,hand,[36,46,23,43,10,40],[72,46,97,44,115,42]])]},
hipcircle:{s:1.5,loop:true,f:[f([25,41],[fours,hand,[72,46,75,71,94,71]]),f([25,41],[fours,hand,[72,46,92,61,111,57]]),f([25,41],[fours,hand,[72,46,96,49,113,41]]),f([25,41],[fours,hand,[72,46,86,66,105,62]])]},
hundred:{s:.35,f:[f([29,50],[P('hundred').l[0],[38,58,64,61]]),f([29,50],[P('hundred').l[0],[38,58,63,52]])]},
hundredeasy:{s:.35,f:[f([34,53],[P('crunch').l[0],[41,59,64,62]]),f([34,53],[P('crunch').l[0],[41,59,64,54]])]},
singleleg:{s:1,loop:true,f:[f([31,51],[[38,58,60,69],tuck,reach,[39,58,62,54]]),f([31,51],[[38,58,60,69],reach,tuck,[39,58,62,54]])]},
crisscross:{s:1,loop:true,f:[f([31,51],[[38,58,60,69],tuck,reach,[38,58,46,49,34,45]]),f([31,51],[[38,58,60,69],reach,tuck,[38,58,43,47,32,46]])]},
crunch:{s:1.3,f:[f([28,66],[[37,68,62,70,76,50,86,72],[38,67,62,64]]),P('crunch')]},
heeltap:{s:.8,f:[P('crunch'),f([36,54],[[42,60,62,70,76,50,86,72],[43,60,65,67]])]},
kneehug:{s:1.6,f:[f([24,65],[[32,68,60,69,56,48,76,49],[34,67,54,52]]),f([25,63],[[33,67,60,68,48,51,68,48],[35,66,47,50]])]},
teaser:{s:2.2,f:[f([14,65],[[23,68,56,69,109,67],[25,67,58,63]]),P('teaser')]},
ball:{s:.45,f:[0,-25,-50,-75].map(a=>turn(ball,74,58,a,a*.26))},
halfroll:{s:1.8,f:[f([48,28],[[52,36,58,67,78,50,88,71],[53,40,78,47]]),f([27,41],[[34,47,58,67,78,50,88,71],[36,50,62,51]])]},
sidekick:{s:1,f:[f([21,57],[P('sidekick').l[0],[62,67,107,61],P('sidekick').l[2]]),P('sidekick')]},
clam:{s:1.2,flat:true,f:[f([22,61],[P('clam').l[0],[60,68,80,60,94,70],P('clam').l[2]]),f([22,61],[P('clam').l[0],[60,68,74,47,94,69],P('clam').l[2]])]},
mermaid:{s:2,f:[f([62,30],[[62,66,62,38],P('sidebend').l[1],P('sidebend').l[2],[62,41,66,11],[62,41,51,57]]),P('sidebend')]},
jack:{s:.5,f:[f([60,8],[[60,16,60,40,57,72],[60,40,63,72],[60,22,50,50],[60,22,70,50]]),P('jack')]},
legcircle:{s:1.1,f:[f([24,65],[onBack.concat(104,70),[62,68,56,30],[34,68,54,72]]),f([24,65],[onBack.concat(104,70),[62,68,85,37],[34,68,54,72]])]},
deadbug:{s:1.2,loop:true,f:[bug(T,T,up,up),bug(T,[62,68,81,62,99,60],up,[35,67,12,57]),bug(T,T,up,up),bug([62,68,81,62,99,60],T,[35,67,12,57],up)]},
toetaps:{s:1,loop:true,f:[bug(T,T,up,up),bug(T,[62,68,76,54,84,70],up,up),bug(T,T,up,up),bug([62,68,76,54,84,70],T,up,up)]},
legraise:{s:1.7,f:[P('legraise'),f([26,65],[[34,68,64,68,100,58],[34,68,54,72]])]},
goblet:{s:1.5,f:[f([52,-1],[[53,7,...J(51,34,48,72,22,20.9)],[54,12,46,24,40,15]],[[39,11,6]]),P('goblet')]},
sqjump:{s:.45,f:[f([49,24],[P('squat').l[0],[53,36,66,45]]),squatUp([53,12,49,29]),f([51,-13],[[53,-5,51,21,50,41,50,62],[53,0,49,17]])]},
press:{s:1.4,f:[f([60,22],[...pressLegs,[60,34,48,43,45,23],[60,34,72,43,75,23]],[[45,18,5],[75,18,5]]),f([60,22],[...pressLegs,...P('press').l.slice(2)],P('press').c)]},
sqpress:{s:1.3,f:[f([60,29],[[60,37,60,57,48,62,54,72],[60,57,72,62,66,72],[60,41,48,50,45,30],[60,41,72,50,75,30]],[[45,25,5],[75,25,5]]),f([60,22],[...pressLegs,...P('press').l.slice(2)],P('press').c)]},
curl:{s:1.3,f:[f([60,14],[P('curl').l[0],P('curl').l[1],[60,26,50,42,46,55],[60,26,70,42,74,55]],[[45,60,5],[75,60,5]]),P('curl')]},
floorpress:{s:1.4,f:[f([26,65],[P('floorpress').l[0],[37,67,49,70,47,58]],[[47,53,5]]),f([26,65],[P('floorpress').l[0],[37,67,39,55,41,43]],[[41,38,5]])]},
stepup:{s:1.3,f:[P('stepup'),f([75,-8],[[75,0,...J(75,22,76,54,16.1,16,-1)],J(75,22,70,54,20.6,18.4,-1),[75,5,82,18]])]},
calfraise:{s:1.2,f:[f([60,14],[[60,22,60,46,54,71,60,72],[60,46,66,71,72,72],[60,27,50,42],[60,27,70,42]]),P('calfraise')]},
legswing:{s:.8,f:[P('legswing'),f([58,12],[P('legswing').l[0],[58,46,37,67],P('legswing').l[2]])]},
sitstand:{s:1,f:[P('chairsit'),f([80,18],[[74,25,...J(62,46,78,72,22,19,-1)],[73,29,93,38]]),f([77,0],[[76,8,...J(75,32,78,72,22,19,-1)],[76,13,82,34]])]},
skater:{s:.7,f:[f([45,18],[[48,26,56,48,38,58,50,72],[56,48,76,62,94,58],[49,31,64,42],[49,31,34,38]]),f([75,18],[[72,26,64,48,44,62,26,58],[64,48,82,58,70,72],[71,31,86,38],[71,31,56,42]])]},
march:{s:.55,loop:true,f:(a=>[a,swap(a,[0,2,1,4,3])])(f([58,12],[[58,20,58,46],J(58,46,57,72,15,14,-1),[58,46,73,45,72,59],[58,26,68,36,77,28],[58,26,48,35,41,45]]))},
run:{s:.34,loop:true,f:(a=>[a,swap(a,[0,2,1,4,3])])(f([68,14],[[65,22,56,46],[56,46,76,50,72,66],[56,46,46,60,28,60],P('run').l[2],P('run').l[3]]))},
walk:{s:.6,loop:true,f:(a=>[a,swap(a,[0,2,1,4,3])])(f([61,14],[[60,22,58,46],[58,46,68,58,74,72],[58,46,52,60,42,72],P('walk').l[2],P('walk').l[3]]))},
carry:{s:.65,loop:true,f:(a=>[a,swap(a,[0,2,1,3,4])])(f([61,14],[[60,22,58,46],[58,46,68,58,74,72],[58,46,52,60,42,72],P('carry').l[2],P('carry').l[3]],P('carry').c))},
climber:{s:.45,loop:true,f:(a=>[a,swap(a,[0,2,1])])(f([24,45],[[34,72,34,49,66,52],[66,52,85,61,104,70],[66,52,48,62,62,72]]))},
bear:{s:.7,loop:true,f:(a=>[a,swap(a,[0,2,1,4,3])])(f([26,42],[[36,47,70,44],[70,44,80,61,92,71],[70,44,70,63,82,72],[36,47,30,72],[36,47,42,72]]))},
box:{s:.35,loop:true,f:(a=>[a,swap(a,[0,1,3,2])])(f([56,16],[P('box').l[0],P('box').l[1],[56,29,69,28.5,82,28],P('box').l[3]]))},
stepback:{s:.9,f:[f([62,0],[[62,8,...J(62,34,62,72,20,20)],J(62,11,60,33,11,11)]),f([37,57],[[46,60,...J(68,50,64,72,20,20)],J(46,60,40,72,11,11)]),f([30,46],[[40,50,66,53,84,61.5,102,70],J(40,50,40,72,11,11)])]},
frog:{s:1.8,f:[f([30,65],[P('child').l[0],J(38,62,12,71,14.6,14.6)]),f([22,63],[[30,59,62,51.5,58,72,86,72],J(30,60,12,71,14.6,14.6)])]},
swan:{s:1.9,f:[f([24,55],[[32,60,62,68,104,71],J(33,61,39,71,12.2,12.2,-1)]),f([27,38],[P('cobra').l[0],J(36,47,39,71,12.2,12.2,-1)])]},
};

// Which name moves how. The first match wins. A name that is not here is a hold: the figure only breathes.
export const NAMES=[
[/plank: hollow|shoulder blade/i,'blades'],[/shoulder taps/i,'taps'],[/down dog to plank|inchworm/i,'walkout'],[/step-back|burpee/i,'stepback'],
[/knee push-ups/i,'kneepush'],[/push-ups on a chair|push-up, step/i,'tablepush'],[/wall push-ups/i,'wallpush'],[/pike push-ups/i,'pike'],[/push-ups/i,'pushup'],
[/half-kneeling press/i,'kbpress'],[/planche lean/i,'lean'],[/squat and press/i,'sqpress'],[/overhead press/i,'press'],[/floor press/i,'floorpress'],
[/straight-arm pulldown/i,'straightarm'],[/band pulldown/i,'pulldown'],[/band row/i,'bandrow'],[/face pull|pull-aparts/i,'facepull'],[/doorway row/i,'invrow'],[/kettlebell row/i,'row'],[/one-arm row/i,'bentrow'],[/curls/i,'curl'],
[/y and t raises/i,'yt'],[/^swimming$/i,'swim'],[/^swan$/i,'swan'],
[/bulgarian/i,'split'],[/split squat/i,'splitfloor'],[/single-leg squat/i,'pistol'],[/single-leg deadlift/i,'hinge1'],[/kettlebell swing/i,'swing'],[/deadlift|hip hinges/i,'deadlift'],
[/one-leg bridge|single-leg bridge/i,'bridge1'],[/glute bridge|weighted bridge|shoulder bridge|pelvic curl/i,'bridge'],
[/ab wheel/i,'abwheel'],[/double-leg stretch/i,'dblstretch'],[/single-leg stretch/i,'singleleg'],[/criss-cross/i,'crisscross'],[/toe taps to dead bug|dead bug/i,'deadbug'],[/toe taps/i,'toetaps'],[/slow crunches/i,'crunch'],[/heel reaches/i,'heeltap'],[/leg lowers/i,'legraise'],[/seated leg lift/i,'leglift'],[/the hundred, feet down/i,'hundredeasy'],[/the hundred/i,'hundred'],[/roll-up/i,'rollup'],[/half roll-back/i,'halfroll'],[/rolling like a ball/i,'ball'],[/teaser/i,'teaser'],
[/cat-cow|spine waves/i,'catcow'],[/thread the needle/i,'thread'],[/wrist (rocks|circles|flow|stretch)|fingers (out|towards)|backs of the hands|palm lifts/i,'wristrock'],[/chest opener/i,'opener'],[/hamstring extensions/i,'hamext'],[/bird dog/i,'birddog'],[/hip circles/i,'hipcircle'],[/bear crawl/i,'bear'],[/^frog/i,'frog'],
[/goblet/i,'goblet'],[/squat jumps/i,'sqjump'],[/squat pulses/i,'pulse'],[/squat to standing fold/i,'squatfold'],[/deep squat, reach/i,'squathand'],[/squat and reach/i,'squatreach'],[/^(slow )?squats?$/i,'squat'],[/sit to stand/i,'sitstand'],
[/reverse lunge.*weight/i,'wlunge'],[/reverse lunge/i,'revlunge'],[/ankle rocks|knee to wall/i,'anklerock'],[/lunge(, turn|, rotate| and reach)/i,'lungerot'],[/step-ups/i,'stepup'],[/calf raise/i,'calfraise'],[/leg swings/i,'legswing'],
[/90\/90|hip flow/i,'hip90'],[/hug and round/i,'nod'],[/neck stretch/i,'neck'],[/wall slides/i,'wallslide'],[/shoulder circles|pass-through|reach up|arms overhead/i,'armraise'],
[/^saw$/i,'saw'],[/spine stretch/i,'spine'],[/open book/i,'openbook'],[/side kicks|side leg lifts/i,'sidekick'],[/clam/i,'clam'],[/mermaid/i,'mermaid'],[/leg circles/i,'legcircle'],[/knees to chest/i,'kneehug'],
[/jacks/i,'jack'],[/march|high knees|knee to elbow/i,'march'],[/side steps|skaters/i,'skater'],[/mountain climbers/i,'climber'],[/punches/i,'box'],[/carry/i,'carry'],[/\brun\b|\bjog|\bfast\b|\bstride/i,'run'],[/walk/i,'walk'],
];
// Exercises you make yourself have their own names: counted ones move like their drawing.
export const BY_POSE={pushup:'pushup',kneepush:'kneepush',tablepush:'tablepush',wallpush:'wallpush',pike:'pike',kbpress:'kbpress',pulldown:'pulldown',row:'row',superman:'yt',split:'split',pistol:'pistol',hinge:'deadlift',hinge1:'hinge1',bridge:'bridge',bridge1:'bridge1',abwheel:'abwheel',hollow:'dblstretch',fours:'catcow',squat:'squat',lunge:'revlunge',mountain:'armraise',birddog:'birddog',sidekick:'sidekick',jack:'jack',highknee:'march',run:'run',walk:'walk',climber:'climber',deadbug:'deadbug',crunch:'crunch',legraise:'legraise',singleleg:'singleleg',goblet:'goblet',press:'press',curl:'curl',bentrow:'bentrow',floorpress:'floorpress',lungew:'wlunge',carry:'carry',skater:'skater',stepup:'stepup',calfraise:'calfraise',legswing:'legswing',clam:'clam',bear:'bear',box:'box',chairsit:'sitstand',invrow:'invrow',teaser:'teaser',pikesit:'leglift'};
