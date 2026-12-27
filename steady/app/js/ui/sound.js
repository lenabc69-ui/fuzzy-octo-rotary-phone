// Beeps, vibration and keeping the screen on.
import {S} from './ctx.js';
let ac=null,lock=null;
export function unlock(){if(!S().settings.sound)return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume()}catch{}}
function tone(f,at,len){const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;o.connect(g);g.connect(ac.destination);const t=ac.currentTime+at;g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.25,t+.02);g.gain.exponentialRampToValueAtTime(0.0001,t+len);o.start(t);o.stop(t+len+.02)}
export function cue(kind){
  const s=S().settings;
  if(s.sound&&ac&&ac.state==='running'){if(kind==='count')tone(520,0,.12);else if(kind==='end'){tone(520,0,.18);tone(660,.2,.18);tone(780,.4,.3)}else{tone(780,0,.18);tone(980,.2,.25)}}
  if(s.vibrate&&navigator.vibrate)try{navigator.vibrate(kind==='count'?60:kind==='end'?[150,80,150,80,250]:[200,100,200])}catch{}
}
export async function awake(want){
  try{if(want&&!lock&&navigator.wakeLock&&document.visibilityState==='visible'){lock=await navigator.wakeLock.request('screen');lock.addEventListener('release',()=>{lock=null})}
    else if(!want&&lock){await lock.release();lock=null}}catch{lock=null}
}
