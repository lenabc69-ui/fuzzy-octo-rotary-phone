// Easy sessions. They fill the week when someone wants more days than the program has, so hard sessions keep their rest.
import {STRETCHES} from './mobility.js';
const DAY={E1:2,E2:4,E3:6},POSE={E1:'pikesit',E2:'pigeon',E3:'child'};
export const EASY=[...STRETCHES.map(e=>({id:e.id,name:e.name,pose:POSE[e.id],day:DAY[e.id]})),
 {id:'E4',name:'Brisk walk',pose:'walk',day:5,work:'w-running-walk-1-20'},
 {id:'E5',name:'Shoulders and spine',pose:'twist',day:1,work:'w-mobility-spine-1-20'},
 {id:'E6',name:'Easy yoga, hips and spine',pose:'pigeon',day:3,work:'w-yoga-hips-1-20'}];
export const easyById=id=>EASY.find(e=>e.id===id)||null;
