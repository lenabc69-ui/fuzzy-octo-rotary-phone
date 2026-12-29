// How much energy each activity takes, compared with sitting still (METs): easy, right, hard.
// From the 2024 Adult Compendium of Physical Activities, pacompendium.com. The code of each value is beside it.
export const MET={
  strength:[3,3.5,5],          // 02056 02054 02052
  weights:[3.5,3.5,5],         // 02054 02054 02052
  kettlebell:[3.5,5,7.5],      // 02054 02035 02040
  calisthenics:[2.8,3.8,6],    // 02024 02022 02032
  cardio:[3.5,5,7.5],          // 02034 02035 02040
  core:[2.8,3.8,3.8],          // 02024 02022 02022
  yoga:[2.3,2.7,4],            // 02150 02185 02160
  pilates:[1.8,2.8,2.8],       // 02103 02105 02105
  stretching:[2.3,2.3,2.3],    // 02101
  mobility:[2.3,2.3,2.8],      // 02101 02101 02024
  running:[6,7.5,8],           // 12010 12020 12150
  walking:[3,3.8,4.8],         // 17170 17190 17200
  swimming:[5.8,6,9.8],        // 18240 18310 18230
  cycling:[4,6.8,8],           // 01010 01020 01030
  climbing:[5.8,7.3,8],        // 15537 15535 15533
  dance:[3.8,5,6.8],           // 03070 03010 03012
  'team sport':[4,7,9.5],      // 15710 15610 15605
  other:[2.5,4,6],             // 02140 02143 02145
};

// Sports you name yourself, in English or French: words to look for | easy, right, hard. Same source, codes beside them.
export const NAMED=`
badminton|5.5 7 9|15030 15020 15025
basket(ball)?|6 7.5 8|15050 15055 15040
kick ?boxing|5.3 7.3 10.3|15425 15457 15430
box(e|ing)|5.8 7.8 9.3|15110 15120 15125
judo|5.3 10.3 11.3|15425 15430 15433
karate|taekwondo|martial|jiu.?jitsu|jujitsu|mma|muay|5.3 10.3 10.3|15425 15430
escrime|fencing|6 6 9.8|15200 15203
beach.?volley|3 4 8|15720 15710 15725
volley(ball)?|3 4 6|15720 15710 15711
handball|8 8 8|15330
field hockey|hockey sur gazon|7.8 7.8 7.8|15350
hockey|8 8 10|15360 15362
rugby|6.3 8.3 8.3|15562 15560
futsal|7.8 7.8 7.8|15195
foot(ball)?|soccer|7 7 9.5|15610 15605
squash|7.3 7.3 12|15652 15650
table tennis|ping.?pong|tennis de table|4 4 4|15660
tennis|5 6.8 8|15695 15675 15690
golf|3.5 4.5 4.5|15290 15255
horse ?riding|horseback|equitation|cheval|3.8 5.5 7.3|15400 15370 15395
gym(nastics|nastique)|3.8 3.8 3.8|15300
roller(s|blad.*)?|inline|7 7.5 9.8|15590 15591 15592
skateboard(ing)?|skate|5 5 6|15580 15582
patin.*|ice ?skat.*|skating|5.5 7 9|19020 19030 19040
trampoline|6.3 6.3 10.3|15700 15702
tai.?chi|qi.?gong|3.3 3.3 6|15670 15674
frisbee|3 3 8|15240 15250
cross.?country ski(ing)?|ski de fond|6.8 8.5 11.3|19080 19090 19100
ski(ing)?|snowboard(ing)?|4.3 6.3 8|19150 19160 19170
raquettes?|snow.?shoe.*|5.3 5.3 10|19190 19192
paddle ?board(ing)?|stand.?up paddle|sup|3.8 6.5 9.8|18226 18224 18228
padel|paddle|5 6.8 8|counted like tennis: padel has no value of its own
kayak(ing)?|5 5 9|18100 18106
canoe(ing)?|aviron|rowing|2.8 3.5 5.8|18040 18070 18050
surf(ing)?|3 3 5|18220 18222
voile|sailing|2 3.3 4.5|18142 18140 18130
plongee|scuba|diving|5.3 6.8 6.8|18202 18208
snorkel.*|5 5 5|18210
aqua ?gym|water aerobics|aquabike|3.8 5.5 7.5|18356 18355 18358
water ?polo|10 10 10|18360
orienteering|course d.orientation|9 9 9|15480
corde a sauter|jump.?rope|skipping|8.3 11.8 12.3|15552 15551 15550
natation|nage|swim(ming)?|5.8 6 9.8|18240 18310 18230
velo|vtt|bike|biking|cycl(ing|isme)|4 6.8 8|01010 01020 01030
escalade|bloc|boulder(ing)?|climb(ing)?|5.8 7.3 8|15537 15535 15533
danse|danc(e|ing)|zumba|3.8 5 6.8|03070 03010 03012
marche|walk(ing)?|3 3.8 4.8|17170 17190 17200
course|running|run|jogging|footing|6 7.5 8|12010 12020 12150`.trim().split('\n').map(l=>{const p=l.split('|'),n=p.findIndex(x=>/^\d+(\.\d+)? \d/.test(x));return {re:new RegExp(`(^|[^a-z])(${p.slice(0,n).join('|')})(?![a-z])`),met:p[n].split(' ').map(Number)}});
