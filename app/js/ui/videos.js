// Videos: filters on top, sections below, and your own.
import {okUrl,html,top,choose,fig,icon,on,onInput,sheet,closeSheet,toast,plural} from './dom.js';
import {S,save,ui,redraw,today,newId} from './ctx.js';
import {findVideos,allVideos,sectionsOf,picture,LENGTHS} from '../engine/videos.js';
import {DISCIPLINES,LEVELS} from '../content/workouts.js';
import {loadOfWorkout} from '../engine/load.js';
import {askDay} from './week.js';
const POSE={yoga:'downdog',pilates:'hundred',weights:'goblet',kettlebell:'hinge',cardio:'jack',core:'hollow',stretching:'pancake',mobility:'fours',calisthenics:'pushup',running:'run'};
const F=()=>{const v=S().videos,ok=v.disc==='all'||v.disc==='fav'&&v.fav.length||sectionsOf(S()).some(x=>x.id===v.disc);return {disc:ok?v.disc:'all',len:LENGTHS[v.len]?v.len:'all'}};
const row=v=>{const p=picture(v.url),fav=S().videos.fav.includes(v.id);return html`<li class="row"><a class="item grow" href="${okUrl(v.url)}" target="_blank" rel="noopener noreferrer"><span class="pic">${fig(POSE[v.disc]||'stand')}${p&&html`<img src="${p}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" width="320" height="180">`}${v.min&&html`<i>${v.min} min</i>`}</span><span class="grow"><b>${v.title}</b><small>${v.by}${fav?', favourite':''}</small>${!v.own&&html`<small>${LEVELS[v.level]}${v.needs?`, ${v.needs.toLowerCase()}`:''}</small>`}</span></a><button class="icon" data-act="vdMore" data-k="${v.id}" aria-label="More for ${v.title}">${icon('more')}</button></li>`};
export function videos(){
  const s=S(),f=F(),list=findVideos(s,f),v=s.videos,n=new Set(list.flatMap(x=>x.items.map(i=>i.id))).size;
  return html`<div class="stack">${top('Videos','#/workouts',html`<button class="icon solid" data-act="vdNew" aria-label="Add a video">${icon('plus')}</button>`)}
  ${choose('Minutes','vdSet',Object.entries(LENGTHS),f.len,{k:'len',seg:true})}
  ${choose('Section','vdSet',[['all','All'],...(v.fav.length?[['fav','Favourites']]:[]),...sectionsOf(s).map(x=>[x.id,x.name])],f.disc,{k:'disc',slide:true})}
  <p class="mut">${plural(n,'video')}. They open YouTube and need internet, and so do the pictures.</p>
  ${list.map(x=>html`<section class="card"><h2>${x.name}</h2><ul class="list">${x.items.map(row)}</ul></section>`)}
  ${!n&&html`<section class="card gap3"><p>Nothing here with this length.</p><button class="btn" data-act="vdSet" data-k="len" data-v="all">Show every length</button></section>`}
  <section class="card gap2"><h2>Your sections</h2>${v.sections.map(x=>html`<div class="row between"><span>${x.name}</span><button class="btn plain" data-act="vdSecDel" data-k="${x.id}" aria-label="Remove the section ${x.name}">Remove</button></div>`)}<button class="btn" data-act="vdSecNew">${icon('plus')}Make a section</button>${v.hidden.length>0&&html`<button class="btn plain" data-act="vdShow">Show the ${plural(v.hidden.length,'hidden video')} again</button>`}</section></div>`;
}
const find=id=>allVideos(S()).find(v=>v.id===id);
const nameForm=(title,act,k='')=>sheet(html`<div class="stack"><h2>${title}</h2><label class="field">Name<input id="secName" maxlength="30" autocomplete="off"></label><button class="btn main wide" data-act="${act}" data-k="${k}">Save</button><button class="btn wide plain" data-act="close">Cancel</button></div>`);
const addForm=()=>{const f=ui.link;sheet(html`<div class="stack"><h2>Add a video</h2><label class="field">Title<input data-in="lkT" maxlength="80" value="${f.title}"></label><label class="field">Link<input data-in="lkU" type="url" inputmode="url" placeholder="https://" value="${f.url}"></label><label class="field">Section<select data-in="lkD"><option value="">Added by you</option>${DISCIPLINES.map(d=>html`<option value="${d.id}" ${f.disc===d.id?html`selected`:''}>${d.name}</option>`)}</select></label><label class="field">Minutes (optional)<input data-in="lkM" inputmode="numeric" maxlength="3" value="${f.min}"></label><button class="btn main wide" data-act="linkSave">Add video</button><button class="btn wide plain" data-act="close">Cancel</button></div>`)};
onInput({lkT:e=>{ui.link.title=e.value},lkU:e=>{ui.link.url=e.value},lkD:e=>{ui.link.disc=e.value},lkM:e=>{ui.link.min=e.value}});
on({
  vdSet:e=>{save(s=>{s.videos[e.k]=e.v});redraw()},
  vdNew:()=>{ui.link={title:'',url:'',disc:'',min:''};addForm()},
  linkSave:()=>{const f=ui.link,u=okUrl(f.url.trim()),t=f.title.trim(),n=Math.round(Number(f.min));if(!t||!u){toast(!t?'Give the video a title':'The link must start with https://');return}
    if(f.min.trim()&&!(n>0&&n<=300)){toast('Minutes: a number up to 300');return}
    save(s=>{s.links.push({id:newId(),title:t,url:u,...(f.disc?{disc:f.disc}:{}),...(n>0?{min:n}:{})});s.videos.disc='all';s.videos.len='all'});ui.link=null;closeSheet();toast('Video added');redraw()},
  vdMore:e=>{const v=find(e.k),fav=S().videos.fav.includes(v.id);sheet(html`<div class="stack"><h2>${v.title}</h2><div class="gap2"><button class="btn wide" data-act="vdFav" data-k="${v.id}">${fav?'Remove from favourites':'Add to favourites'}</button><button class="btn wide" data-act="vdPut" data-k="${v.id}">Put it on a day</button><button class="btn wide" data-act="vdLog" data-k="${v.id}">I did it: log it</button><button class="btn wide" data-act="vdMove" data-k="${v.id}">Move to another section</button><button class="btn wide ${v.own?'danger':''}" data-act="${v.own?'linkDel':'vdHide'}" data-k="${v.id}">${v.own?'Remove this video':'Hide it'}</button><button class="btn wide plain" data-act="close">Close</button></div></div>`)},
  vdFav:e=>{const was=S().videos.fav.includes(e.k);save(s=>{const v=s.videos;v.fav=was?v.fav.filter(x=>x!==e.k):[...v.fav,e.k]});closeSheet();toast(was?'Removed from favourites':'Added to favourites');redraw()},
  vdHide:e=>{save(s=>{s.videos.hidden.push(e.k)});closeSheet();toast('Hidden. You can bring it back at the bottom.');redraw()},
  vdShow:()=>{save(s=>{s.videos.hidden=[]});redraw()},
  linkDel:e=>{save(s=>{s.links=s.links.filter(l=>String(l.id)!==e.k);s.videos.fav=s.videos.fav.filter(x=>x!==e.k);delete s.videos.place[e.k]});closeSheet();toast('Video removed');redraw()},
  vdMove:e=>{const v=find(e.k);sheet(html`<div class="stack"><h2>Move “${v.title}” to</h2><div class="gap2">${sectionsOf(S()).filter(x=>x.id!=='own').map(x=>html`<button class="btn wide" data-act="vdPlace" data-k="${v.id}" data-v="${x.id}">${x.name}</button>`)}<button class="btn wide" data-act="vdSecFor" data-k="${v.id}">${icon('plus')}A new section</button><button class="btn wide plain" data-act="close">Cancel</button></div></div>`)},
  vdPlace:e=>{save(s=>{s.videos.place[e.k]=e.v});closeSheet();toast('Moved');redraw()},
  vdSecNew:()=>nameForm('New section','vdSecAdd'),vdSecFor:e=>nameForm('New section','vdSecAdd',e.k),
  vdSecAdd:e=>{const n=(document.querySelector('#secName')?.value||'').replace(/\s+/g,' ').trim();if(!n){toast('Give it a name');return}const id='s'+newId();save(s=>{s.videos.sections.push({id,name:n});if(e.k)s.videos.place[e.k]=id});closeSheet();toast(e.k?`Moved to ${n}`:'Section ready. Move videos into it with the three dots.');redraw()},
  vdSecDel:e=>{save(s=>{const v=s.videos;v.sections=v.sections.filter(x=>x.id!==e.k);for(const k in v.place)if(v.place[k]===e.k)delete v.place[k];if(v.disc===e.k)v.disc='all'});toast('Section removed. Its videos went back.');redraw()},
  vdPut:e=>{const v=find(e.k);askDay({kind:'video',ref:v.id,url:okUrl(v.url),title:v.title,min:v.min||20,load:v.disc?loadOfWorkout(`w-${v.disc}-video-${v.level}-`):{},sport:v.disc||undefined})},
  vdLog:e=>{const v=find(e.k);closeSheet();ui.log={kind:'sport',title:v.title,preset:true,ref:null,minutes:v.min||20,effort:[3,3,5,8][v.level],wrists:false,note:'',date:today(),from:v.id,sport:v.disc||undefined};location.hash='#/log'},
});
