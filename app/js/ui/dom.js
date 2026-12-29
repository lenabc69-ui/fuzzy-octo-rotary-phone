// Small helpers for drawing screens. Everything put into a page is made safe first, unless it is html`` itself.
import {rig,shapes,weights,TOOLS} from '../engine/body.js';
import {POSES} from '../content/poses.js';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const put=v=>v==null||v===false||v===true?'':Array.isArray(v)?v.map(put).join(''):v.h!=null&&v.safe?v.h:esc(v);
export const html=(s,...v)=>({safe:true,h:s.reduce((a,x,i)=>a+x+(i<v.length?put(v[i]):''),'')});
export const $=q=>document.querySelector(q);

const PATHS={home:'M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z',plan:'M4 5h16v16H4zM4 10h16M8 2v5M16 2v5',body:'M12 7a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM4 11c5 2 11 2 16 0M12 12v4l-4 6M12 16l4 6',moves:'M4 9v6M7 6v12M17 6v12M20 9v6M7 12h10',dice:'M5 5h14v14H5zM9 9h.01M15 15h.01M12 12h.01',share:'M12 15V3M8 7l4-4 4 4M5 12v8h14v-8',up:'M6 15l6-6 6 6',down:'M6 9l6 6 6-6',user:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c1-5 4-7 8-7s7 2 8 7',moon:'M20 14A8 8 0 1 1 10 4a7 7 0 0 0 10 10z',edit:'M4 20h4L19 9l-4-4L4 16z',next:'M5 12h14M13 6l6 6-6 6',chart:'M4 20V10M10 20V4M16 20v-8M22 20H2',gear:'M4 7h10M18 7h2M4 17h2M10 17h10M16 4.5v5M8 14.5v5',back:'M15 5l-7 7 7 7',close:'M6 6l12 12M18 6L6 18',more:'M5 12h.01M12 12h.01M19 12h.01',pause:'M8 5v14M16 5v14',play:'M7 4l13 8-13 8z',skip:'M6 5l9 7-9 7zM19 5v14',plus:'M12 5v14M5 12h14',check:'M5 13l5 5 9-11'};
export const icon=n=>html`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${PATHS[n]}"/></svg>`;
export const chev=html`<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>`;

// One drawing: things behind, far side, near side, head, weights.
export function figure(f,R,{cls='',film,top=-8,tool}={}){
  return html`<svg class="fig ${cls}" ${film?html`data-film="${film}"`:''} viewBox="0 ${top} 120 ${80-top}" aria-hidden="true"><path class="f" d="M4 76H116"/>${(f.p||[]).map(a=>html`<polyline class="p" points="${a.map(n=>Math.round(n*10)/10).join(' ')}"/>`)}${shapes(R,f).map(([k,d])=>html`<path class="b ${k}" d="${d}"/>`)}${weights(R,f,tool).map(([k,t])=>html`<g class="o" transform="${t}">${TOOLS[k].map(([q,d])=>html`<path class="${q}" d="${d}"/>`)}</g>`)}</svg>`;
}
const RIGS={};
export function fig(pose,cls=''){const k=POSES[pose]?pose:'mountain',f=POSES[k];return figure(f,RIGS[k]||(RIGS[k]=rig(f)),{cls,tool:f.tool})}
export const top=(title,backTo,right)=>html`<header class="top">${backTo&&html`<a class="icon" href="${backTo}" aria-label="Back">${icon('back')}</a>`}<h1>${title}</h1>${right}</header>`;
const same=(a,b)=>String(a)===String(b);
// A question with one answer, as buttons. act gets data-v.
export const choose=(q,act,opts,value,extra={})=>html`<fieldset><legend>${q}</legend><div class="${extra.scale?'scale':extra.seg?'seg':extra.slide?'chips slide':'chips'}">${opts.map(([v,l])=>html`<button type="button" class="chip" data-act="${act}" data-v="${v}" data-k="${extra.k}" aria-pressed="${same(v,value)?'true':'false'}">${l}</button>`)}</div>${extra.ends&&html`<div class="ends"><span>${extra.ends[0]}</span><span>${extra.ends[1]}</span></div>`}</fieldset>`;
export const stepper=(act,value,label,cls='',k='')=>html`<div class="stepper ${cls}" role="group" aria-label="${label}"><button type="button" data-act="${act}" data-v="-1" data-k="${k}" aria-label="Less">−</button><output aria-live="polite">${value}</output><button type="button" data-act="${act}" data-v="1" data-k="${k}" aria-label="More">+</button></div>`;
export const light=(l,text)=>html`<span class="light ${l}"><i aria-hidden="true"></i>${text||{green:'Green',orange:'Orange',red:'Red'}[l]}</span>`;

// The landscape: sky, sun or moon, hills, and a figure training in it.
// Each hill is a few points; a slow wave runs through them. The scene follows the clock, so a new screen never makes it jump.
const LAND=[{k:'h1',p:[46,80,-14,160,34,300,10],a:5,sec:17,x:1.1},{k:'h2',p:[72,90,30,190,60,300,42],a:4.5,sec:13,x:1.4},{k:'h3',p:[98,120,56,300,86],a:4,sec:21,x:.9}],BEATS=8;
const ridge=({p,a,x},beat)=>{
  const y=(px,py)=>Math.round(10*(py+(beat==null?0:a*Math.sin(2*Math.PI*(beat/BEATS+x*px/300)))))/10,[s,cx,cy,mx,my,ex,ey]=p;
  return `M0 ${y(0,s)}Q${cx} ${y(cx,cy)} ${mx} ${y(mx,my)}${ex?`T${ex} ${y(ex,ey)}`:''}V120H0Z`;
};
const WAVES=LAND.map(l=>Array.from({length:BEATS+1},(_,b)=>ridge(l,b)).join(';')),since=sec=>(performance.now()/1000%sec).toFixed(2);
const hills=live=>html`<svg class="hills" viewBox="0 0 300 120" preserveAspectRatio="none" aria-hidden="true">${LAND.map((l,i)=>html`<path class="${l.k}" d="${ridge(l,live?0:null)}">${live&&html`<animate attributeName="d" dur="${l.sec}s" begin="-${since(l.sec)}s" repeatCount="indefinite" values="${WAVES[i]}"/>`}</path>`)}</svg>`;
// moving.js brings the figure to life; until then, and with less movement, it is a drawing.
let live=null;export const bringToLife=f=>{live=f};
export const scene=(pose,cls='')=>live?live(pose,cls):fig(pose,cls);
// Words like L-sit stay on one line.
const whole=t=>String(t).replace(/-/g,'\u2011');
export const hero=({eyebrow,title,sub,pose,foot,cls='',tag='h2'})=>html`<section class="hero ${cls}"><i class="sun" aria-hidden="true" style="--at:-${since(48)}s"></i>${hills(!!live&&live.on())}${pose&&scene(pose)}<div class="words">${eyebrow&&html`<small>${eyebrow}</small>`}${tag==='h1'?html`<h1>${whole(title)}</h1>`:html`<h2>${whole(title)}</h2>`}${sub&&html`<p>${sub}</p>`}</div>${foot&&html`<div class="foot2">${foot}</div>`}</section>`;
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
// Only ordinary web links are ever opened.
export const okUrl=u=>{try{const x=new URL(u);return x.protocol==='https:'?x.href:null}catch{return null}};
