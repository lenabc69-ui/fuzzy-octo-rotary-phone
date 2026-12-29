// The list of videos: which ones, in which section, in what order.
import {VIDEOS} from '../content/videos.js';
import {DISCIPLINES} from '../content/workouts.js';
export function videoId(url){
  const m=/^https:\/\/(?:(?:www|m|music)\.)?(youtube\.com|youtu\.be)\/([^?#]*)(?:\?([^#]*))?/i.exec(String(url||''));if(!m)return null;
  const part=m[2].split('/'),v=/(?:^|&)v=([^&]*)/.exec(m[3]||'');
  const id=m[1].toLowerCase()==='youtu.be'?part[0]:part[0]==='watch'?v&&v[1]:['shorts','live','embed'].includes(part[0])?part[1]:null;
  return /^[\w-]{11}$/.test(id||'')?id:null;
}
export const picture=url=>{const id=videoId(url);return id?`https://i.ytimg.com/vi/${id}/mqdefault.jpg`:null};
export const LENGTHS={all:'Any',short:'Up to 15',mid:'16 to 25',long:'26 and more'};
const fits=(v,len)=>len==='all'||v.min!=null&&(len==='short'?v.min<=15:len==='mid'?v.min>15&&v.min<=25:v.min>25);
export const allVideos=s=>[...VIDEOS,...s.links.map(l=>({id:String(l.id),title:l.title,url:l.url,by:'Added by you',disc:l.disc||null,min:l.min||null,level:l.level||1,own:true}))];
export const sectionsOf=s=>[...s.videos.sections,...DISCIPLINES.filter(d=>VIDEOS.some(v=>v.disc===d.id)||s.links.some(l=>l.disc===d.id)||Object.values(s.videos.place).includes(d.id)).map(d=>({id:d.id,name:d.name})),...(s.links.some(l=>!l.disc)?[{id:'own',name:'Added by you'}]:[])];
export function findVideos(s,{disc='all',len='all'}={}){
  const v=s.videos,sections=sectionsOf(s),has=id=>sections.some(x=>x.id===id),at=x=>has(v.place[x.id])?v.place[x.id]:x.disc&&has(x.disc)?x.disc:'own';
  const list=allVideos(s).filter(x=>!v.hidden.includes(x.id)&&fits(x,len)).sort((a,b)=>(a.min??99)-(b.min??99)),fav=list.filter(x=>v.fav.includes(x.id));
  if(disc==='fav')return [{id:'fav',name:'Favourites',items:fav}];
  const out=sections.filter(x=>disc==='all'||x.id===disc).map(x=>({...x,items:list.filter(y=>at(y)===x.id)}));
  if(disc!=='all'){ // one section: by who made them, favourites on top
    const l=out[0]?out[0].items:[];return [...new Set(l.map(x=>x.by))].map(by=>({id:by,name:by,items:l.filter(x=>x.by===by).sort((a,b)=>v.fav.includes(b.id)-v.fav.includes(a.id))}));
  }
  return [...(fav.length?[{id:'fav',name:'Favourites',items:fav}]:[]),...out].filter(x=>x.items.length);
}
