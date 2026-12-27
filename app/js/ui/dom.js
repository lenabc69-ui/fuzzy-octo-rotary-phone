// Small helpers for drawing screens. Everything put into a page is made safe first, unless it is html`` itself.
import {POSES} from '../content/poses.js';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const put=v=>v==null||v===false||v===true?'':Array.isArray(v)?v.map(put).join(''):v.h!=null&&v.safe?v.h:esc(v);
export const html=(s,...v)=>({safe:true,h:s.reduce((a,x,i)=>a+x+(i<v.length?put(v[i]):''),'')});
export const $=q=>document.querySelector(q);

const PATHS={home:'M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z',plan:'M4 5h16v16H4zM4 10h16M8 2v5M16 2v5',body:'M12 7a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM4 11c5 2 11 2 16 0M12 12v4l-4 6M12 16l4 6',sport:'M12 21c-5-3-9-7-9-11 3 0 6 1 9 5 3-4 6-5 9-5 0 4-4 8-9 11zM12 15c-3-4-3-8 0-12 3 4 3 8 0 12z',chart:'M4 20V10M10 20V4M16 20v-8M22 20H2',gear:'M4 7h10M18 7h2M4 17h2M10 17h10M16 4.5v5M8 14.5v5',back:'M15 5l-7 7 7 7',close:'M6 6l12 12M18 6L6 18',more:'M5 12h.01M12 12h.01M19 12h.01',pause:'M8 5v14M16 5v14',play:'M7 4l13 8-13 8z',skip:'M6 5l9 7-9 7zM19 5v14',plus:'M12 5v14M5 12h14',check:'M5 13l5 5 9-11'};
export const icon=n=>html`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${PATHS[n]}"/></svg>`;
export const chev=html`<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>`;

export function fig(pose,cls=''){
  const p=POSES[pose]||POSES.mountain,pts=a=>a.join(' ');
  return html`<svg class="fig ${cls}" viewBox="0 -8 120 88" aria-hidden="true"><path class="f" d="M4 76H116"/>${(p.p||[]).map(a=>html`<polyline class="p" points="${pts(a)}"/>`)}${p.l.map(a=>html`<polyline class="b" points="${pts(a)}"/>`)}${(p.c||[]).map(c=>html`<circle class="o" cx="${c[0]}" cy="${c[1]}" r="${c[2]}"/>`)}<circle class="hd" cx="${p.h[0]}" cy="${p.h[1]}" r="7"/></svg>`;
}
export const top=(title,backTo,right)=>html`<header class="top">${backTo&&html`<a class="icon" href="${backTo}" aria-label="Back">${icon('back')}</a>`}<h1>${title}</h1>${right}</header>`;
const same=(a,b)=>String(a)===String(b);
// A question with one answer, as buttons. act gets data-v.
export const choose=(q,act,opts,value,extra={})=>html`<fieldset><legend>${q}</legend><div class="${extra.scale?'scale':'chips'}">${opts.map(([v,l])=>html`<button type="button" class="chip" data-act="${act}" data-v="${v}" data-k="${extra.k}" aria-pressed="${same(v,value)?'true':'false'}">${l}</button>`)}</div>${extra.ends&&html`<div class="ends"><span>${extra.ends[0]}</span><span>${extra.ends[1]}</span></div>`}</fieldset>`;
export const stepper=(act,value,label,cls='',k='')=>html`<div class="stepper ${cls}" role="group" aria-label="${label}"><button type="button" data-act="${act}" data-v="-1" data-k="${k}" aria-label="Less">−</button><output aria-live="polite">${value}</output><button type="button" data-act="${act}" data-v="1" data-k="${k}" aria-label="More">+</button></div>`;
export const light=(l,text)=>html`<span class="light ${l}"><i aria-hidden="true"></i>${text||{green:'Green',orange:'Orange',red:'Red'}[l]}</span>`;

export function sheet(content){const d=$('#sheet');d.innerHTML=content.h;d.setAttribute('aria-label',d.querySelector('h2')?.textContent||'Options');if(!d.open)d.showModal();d.scrollTop=0}
export const closeSheet=()=>{const d=$('#sheet');if(d.open)d.close()};
// Ask before something that cannot be undone. The confirm button runs a registered action.
export const ask=(title,text,yes,act,data={},danger)=>sheet(html`<div class="stack"><h2>${title}</h2><p>${text}</p><button class="btn wide ${danger?'danger':'main'}" data-act="${act}" data-v="${data.v}" data-k="${data.k}">${yes}</button><button class="btn wide" data-act="close">Cancel</button></div>`);
let tt;export function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),3200)}
export const say=t=>{$('#say').textContent=t};
export const plural=(n,w)=>`${n} ${w}${n===1?'':'s'}`;
export const mmss=s=>s>=60?`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`:String(s);

export const actions={},inputs={};
export const on=o=>Object.assign(actions,o);
export const onInput=o=>Object.assign(inputs,o);
