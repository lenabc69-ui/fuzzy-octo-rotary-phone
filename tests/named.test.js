import {test,eq,ok} from './harness.js';
import {metOf,metNamed} from '../app/js/engine/stats.js';
import {NAMED,MET} from '../app/js/content/energy.js';
import {cleanName,usedNames} from '../app/js/engine/named.js';
test('a named sport gets its own energy value, in English and French',()=>{for(const [n,m] of [['Tennis',[5,6.8,8]],['tennis de table',[4,4,4]],['Table tennis',[4,4,4]],['Équitation',[3.8,5.5,7.3]],['Ski de fond',[6.8,8.5,11.3]],['Ski',[4.3,6.3,8]],['Boxe',[5.8,7.8,9.3]],['Kickboxing',[5.3,7.3,10.3]],['Beach volley',[3,4,8]],['Padel with Sam',[5,6.8,8]],['Hockey',[8,8,10]]])eq(metNamed(n),m,n);eq(metNamed('Gardening'),null);eq(metNamed('Boxer walk')?.[0],3)});
test('how hard it was decides which value counts',()=>{const l=e=>metOf({kind:'sport',sport:'other',title:'Tennis',effort:e});eq([l(3),l(5),l(8),l(null)],[5,6.8,8,6.8]);eq([3,5,8].map(e=>metOf({kind:'sport',sport:'other',title:'Gardening',effort:e})),MET.other)});
test('values rise with effort and stay within reason',()=>{for(const {re,met} of NAMED)ok(met.length===3&&met[0]<=met[1]&&met[1]<=met[2]&&met[0]>=1.5&&met[2]<=13,String(re))});
test('names are tidied, and offered again',()=>{eq(cleanName('  paddle\u0000 \n tennis '),'Paddle tennis');eq(cleanName('   '),'');eq(cleanName('x'.repeat(90)).length,40);eq(usedNames({logs:[{date:'2027-01-01',sport:'other',title:'Padel'},{date:'2027-01-03',sport:'other',title:'Surf'},{date:'2027-01-04',sport:'other',title:'Padel'},{date:'2027-01-05',sport:'other',title:'Other'},{date:'2027-01-05',title:'Yoga'}]}),['Padel','Surf'])});
