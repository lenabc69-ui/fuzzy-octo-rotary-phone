// Small helpers for drawing screens. Everything put into a page is made safe first, unless it is html`` itself.
import {POSES} from '../content/poses.js';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const put=v=>v==null||v===false||v===true?'':Array.isArray(v)?v.map(put).join(''):v.h!=null&&v.safe?v.h:esc(v);
export const html=(s,...v)=>({safe:true,h:s.reduce((a,x,i)=>a+x+(i<v.length?put(v[i]):''),'')});
export const $=q=>document.querySelector(q);

const PATHS={home:'M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z',plan:'M4 5h16v16H4zM4 10h16M8 2v5M16 2v5',body:'M12 7a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM4 11c5 2 11 2 16 0M12 12v4l-4 6M12 16l4 6',moves:'M4 9v6M7 6v12M17 6v12M20 9v6M7 12h10',dice:'M5 5h14v14H5zM9 9h.01M15 15h.01M12 12h.01',share:'M12 15V3M8 7l4-4 4 4M5 12v8h14v-8',up:'M6 15l6-6 6 6',down:'M6 9l6 6 6-6',user:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c1-5 4-7 8-7s7 2 8 7',moon:'M20 14A8 8 0 1 1 10 4a7 7 0 0 0 10 10z',edit:'M4 20h4L19 9l-4-4L4 16z',next:'M5 12h14M13 6l6 6-6 6',chart:'M4 20V10M10 20V4M16 20v-8M22 20H2',gear:'M4 7h10M18 7h2M4 17h2M10 17h10M16 4.5v5M8 14.5v5',back:'M15 5l-7 7 7 7',close:'M6 6l12 12M18 6L6 18',more:'M5 12h.01M12 12h.01M19 12h.01',pause:'M8 5v14M16 5v14',play:'M7 4l13 8-13 8z',skip:'M6 5l9 7-9 7zM19 5v14',plus:'M12 5v14M5 12h14',check:'M5 13l5 5 9-11'};
export const icon=n=>html`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${PATHS[n]}"/></svg>`;
export const chev=html`<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>`;

export function fig(pose,cls=''){
  const p=POSES[pose]||POSES.mountain,pts=a=>a.join(' ');
  return html`<svg class="fig ${cls}" viewBox="0 -8 120 88" aria-hidden="true"><path class="f" d="M4 76H116"/>${(p.p||[]).map(a=>html`<polyline class="p" points="${pts(a)}"/>`)}${p.l.map(a=>html`<polyline class="b" points="${pts(a)}"/>`)}${(p.c||[]).map(c=>html`<circle class="o" cx="${c[0]}" cy="${c[1]}" r="${c[2]}"/>`)}<circle class="hd" cx="${p.h[0]}" cy="${p.h[1]}" r="7"/></svg>`;
}
export const top=(title,backTo,right)=>html`<header class="top">${backTo&&html`<a class="icon" href="${backTo}" aria-label="Back">${icon('back')}</a>`}<h1>${title}</h1>${right}</header>`;
const same=(a,b)=>String(a)===String(b);
// A question with one answer, as buttons. act gets data-v.
export const choose=(q,act,opts,value,extra={})=>html`<fieldset><legend>${q}</legend><div class="${extra.scale?'scale':extra.seg?'seg':extra.slide?'chips slide':'chips'}">${opts.map(([v,l])=>html`<button type="button" class="chip" data-act="${act}" data-v="${v}" data-k="${extra.k}" aria-pressed="${same(v,value)?'true':'false'}">${l}</button>`)}</div>${extra.ends&&html`<div class="ends"><span>${extra.ends[0]}</span><span>${extra.ends[1]}</span></div>`}</fieldset>`;
export const stepper=(act,value,label,cls='',k='')=>html`<div class="stepper ${cls}" role="group" aria-label="${label}"><button type="button" data-act="${act}" data-v="-1" data-k="${k}" aria-label="Less">−</button><output aria-live="polite">${value}</output><button type="button" data-act="${act}" data-v="1" data-k="${k}" aria-label="More">+</button></div>`;
export const light=(l,text)=>html`<span class="light ${l}"><i aria-hidden="true"></i>${text||{green:'Green',orange:'Orange',red:'Red'}[l]}</span>`;

// The landscape: sky, sun or moon, hills, and a figure training in it.
const HILLS=html`<svg class="hills" viewBox="0 0 300 120" preserveAspectRatio="none" aria-hidden="true"><path class="h1" d="M0 46Q80-14 160 34T300 10V120H0Z"/><path class="h2" d="M0 72Q90 30 190 60T300 42V120H0Z"/><path class="h3" d="M0 98Q120 56 300 86V120H0Z"/></svg>`;
// Words like L-sit stay on one line.
const whole=t=>String(t).replace(/-/g,'\u2011');
export const hero=({eyebrow,title,sub,pose,foot,cls='',tag='h2'})=>html`<section class="hero ${cls}"><i class="sun" aria-hidden="true"></i>${HILLS}${pose&&fig(pose)}<div class="words">${eyebrow&&html`<small>${eyebrow}</small>`}${tag==='h1'?html`<h1>${whole(title)}</h1>`:html`<h2>${whole(title)}</h2>`}${sub&&html`<p>${sub}</p>`}</div>${foot&&html`<div class="foot2">${foot}</div>`}</section>`;
const markOf=e=>e&&e.dataset?[e.dataset.act||e.dataset.in,e.dataset.k,e.dataset.v]:null;
export function sheet(content){const d=$('#sheet'),m=d.open&&d.contains(document.activeElement)?markOf(document.activeElement):null;d.innerHTML=content.h;
  if(m&&m[0]){const e=[...d.querySelectorAll('[data-act],[data-in]')].find(x=>String(markOf(x))===String(m));if(e){e.focus({preventScroll:true});return}}d.setAttribute('aria-label',d.querySelector('h2')?.textContent||'Options');if(!d.open)d.showModal();d.scrollTop=0}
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
