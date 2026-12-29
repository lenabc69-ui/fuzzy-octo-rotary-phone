// Names of activities that are not in the app's own list.
export const cleanName=t=>{const s=String(t||'').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g,' ').replace(/\s+/g,' ').trim().slice(0,40).trim();return s?s[0].toUpperCase()+s.slice(1):''};
// The ones used before, latest first, to pick again.
export const usedNames=s=>[...new Set(s.logs.filter(l=>l.sport==='other'&&l.title!=='Other').sort((a,b)=>a.date<b.date?1:-1).map(l=>l.title))].slice(0,12);
