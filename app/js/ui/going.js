// Moves from one screen to the next. Without support, or with movement off, the new screen simply appears.
import {S} from './ctx.js';
import {kindOf} from '../engine/going.js';
const root=document.documentElement,calm=matchMedia('(prefers-reduced-motion:reduce)');
export const smooth=()=>S().settings.motion!==false&&!calm.matches;
// The landscape of one screen grows into the landscape of the next.
const tag=(on)=>{document.querySelectorAll('.hero').forEach((h,i)=>{h.style.viewTransitionName=on&&!i?'scene':''})};
let running=null;
export function goTo(draw,from,to){
  if(!document.startViewTransition||!smooth()||document.visibilityState!=='visible'){draw();return}
  if(running)running.skipTransition();
  root.dataset.go=kindOf(from,to);tag(true);
  const t=running=document.startViewTransition(()=>{draw();tag(true)});
  t.ready.catch(()=>{});
  t.finished.catch(()=>{}).then(()=>{if(running===t){running=null;tag(false);delete root.dataset.go}});
}
