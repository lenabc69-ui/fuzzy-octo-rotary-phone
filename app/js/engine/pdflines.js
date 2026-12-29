// Turns the loose pieces of text of a PDF page into lines, and each line into cells where there is a wide gap.
export function linesOf(items){
  const bits=items.filter(i=>typeof i.str==='string'&&i.str.trim()&&i.transform).map(i=>({t:i.str,x:i.transform[4],y:i.transform[5],w:i.width||0,h:Math.abs(i.transform[3])||Math.abs(i.transform[1])||10}));
  bits.sort((a,b)=>b.y-a.y||a.x-b.x);
  const rows=[];
  for(const b of bits){const r=rows.at(-1);if(r&&Math.abs(r.y-b.y)<=Math.max(2,Math.min(r.h,b.h)*.45)){r.bits.push(b);r.h=Math.max(r.h,b.h)}else rows.push({y:b.y,h:b.h,bits:[b]})}
  return rows.map(r=>{
    r.bits.sort((a,b)=>a.x-b.x);const cells=[];let end=null;
    for(const b of r.bits){const gap=end==null?0:b.x-end,c=cells.at(-1);if(c&&gap<r.h*1.1)c.t+=(gap>r.h*.15&&!/\s$/.test(c.t)?' ':'')+b.t,c.parts.push([Math.round(b.x),b.t]);else cells.push({x:Math.round(b.x),t:b.t,parts:[[Math.round(b.x),b.t]]});end=b.x+b.w}
    return {y:Math.round(r.y),h:Math.round(r.h*10)/10,cells:cells.map(c=>({...c,t:c.t.replace(/\s+/g,' ').trim()})).filter(c=>c.t)};
  }).filter(r=>r.cells.length);
}
