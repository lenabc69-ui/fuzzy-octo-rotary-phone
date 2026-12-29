// Two small charts, one colour each. Tap a point or a bar to read it.
import {html,on} from './dom.js';
import {ui,redraw} from './ctx.js';
import {niceDate} from '../engine/dates.js';
const W=320,H=132,B=108,T=22;
const short=d=>niceDate(d).slice(4);
const pick=k=>(ui.pick||(ui.pick={}))[k];
export function barChart(rows,key,unit){
  const max=Math.max(1,...rows.map(r=>r.v)),step=W/rows.length,w=Math.min(24,step-8),sel=pick(key)??rows.length-1;
  return html`<svg class="chart" viewBox="0 0 ${W} ${H}" role="group" aria-label="Bar chart"><line class="g" x1="0" x2="${W}" y1="${B}" y2="${B}"/>${rows.map((r,i)=>{const h=r.v?Math.max(4,(B-T)*r.v/max):0,x=i*step+(step-w)/2,y=B-h,q=Math.min(4,h);
    return html`${h>0&&html`<path class="m" d="M${x} ${B}V${y+q}q0 ${-q} ${q} ${-q}h${w-2*q}q${q} 0 ${q} ${q}V${B}z"/>`}${i===sel&&html`<text class="v" x="${x+w/2}" y="${y-6}" text-anchor="middle">${r.v} ${unit}</text>`}${(i%2===rows.length%2-1||i===rows.length-1||i%2===1)&&html`<text x="${x+w/2}" y="${B+16}" text-anchor="middle">${short(r.d)}</text>`}<rect class="hit" x="${i*step}" y="0" width="${step}" height="${H}" data-act="pick" data-k="${key}" data-v="${i}" tabindex="0" role="button" aria-label="${short(r.d)}: ${r.v} ${unit}"/>`})}</svg>`;
}
export function lineChart(rows,key){
  const max=Math.max(1,...rows.map(r=>r.v))*1.1,x=i=>14+(W-28)*(rows.length<2?.5:i/(rows.length-1)),y=v=>B-(B-T)*v/max,sel=Math.min(rows.length-1,pick(key)??rows.length-1),c=rows[sel],hw=(W-28)/Math.max(1,rows.length-1);
  return html`<svg class="chart" viewBox="0 0 ${W} ${H}" role="group" aria-label="Line chart"><line class="g" x1="0" x2="${W}" y1="${B}" y2="${B}"/><line class="g" x1="${x(sel)}" x2="${x(sel)}" y1="${T}" y2="${B}"/><polyline class="ln" points="${rows.map((r,i)=>`${x(i)},${y(r.v)}`).join(' ')}"/>${rows.map((r,i)=>html`<circle class="pt" cx="${x(i)}" cy="${y(r.v)}" r="${i===sel?6:4}"/>`)}<text class="v" x="${Math.max(16,Math.min(W-16,x(sel)))}" y="${y(c.v)-11}" text-anchor="middle">${c.v}</text><text x="0" y="${B+16}">${short(rows[0].d)}</text><text x="${W}" y="${B+16}" text-anchor="end">${short(rows[rows.length-1].d)}</text>${rows.map((r,i)=>html`<rect class="hit" x="${x(i)-hw/2}" y="0" width="${hw}" height="${H}" data-act="pick" data-k="${key}" data-v="${i}" tabindex="0" role="button" aria-label="${short(r.d)}: ${r.v}, ${r.note}"/>`)}</svg><p class="mut" style="font-size:.86rem">${short(c.d)}: ${c.note}</p>`;
}
// A curve over months. b is an earlier year, dashed. Months without data have no point.
export function curve(rows,key,say,names){
  const all=rows.flatMap(r=>[r.a,r.b]).filter(v=>v!=null),max=Math.max(1,...all)*1.1,n=rows.length,x=i=>14+(W-28)*i/(n-1),y=v=>B-(B-T)*v/max;
  const has=i=>rows[i]&&(rows[i].a!=null||rows[i].b!=null),last=rows.findLastIndex(r=>r.a!=null),p=pick(key),sel=has(p)?p:Math.max(0,last),c=rows[sel],hw=(W-28)/(n-1);
  const line=(k,cls)=>{const q=rows.map((r,i)=>r[k]==null?null:[x(i),y(r[k])]).filter(Boolean);return html`${k==='a'&&q.length>1&&html`<polygon class="under" points="${[[q[0][0],B],...q,[q[q.length-1][0],B]].map(o=>o.join()).join(' ')}"/>`}<polyline class="ln ${cls}" points="${q.map(o=>o.join()).join(' ')}"/>${q.map(o=>html`<circle class="pt ${cls}" cx="${o[0]}" cy="${o[1]}" r="${o[0]===x(sel)?6:4}"/>`)}`};
  const words=r=>[r.a!=null&&`${names?names[0]+': ':''}${say(r.a)}`,r.b!=null&&`${names[1]}: ${say(r.b)}`].filter(Boolean).join(', ')||'nothing yet';
  return html`${names&&names[1]&&html`<p class="legend"><span><i class="key"></i>${names[0]}</span><span><i class="key old"></i>${names[1]}</span></p>`}<svg class="chart" viewBox="0 0 ${W} ${H}" role="group" aria-label="Curve by month"><line class="g" x1="0" x2="${W}" y1="${B}" y2="${B}"/><line class="g" x1="${x(sel)}" x2="${x(sel)}" y1="${T-8}" y2="${B}"/>${line('b','old')}${line('a','')}${rows.map((r,i)=>html`${i%2===(n-1)%2&&html`<text x="${x(i)}" y="${B+16}" text-anchor="middle">${r.label}</text>`}<rect class="hit" x="${x(i)-hw/2}" y="0" width="${hw}" height="${H}" data-act="pick" data-k="${key}" data-v="${i}" tabindex="0" role="button" aria-label="${r.long}: ${words(r)}"/>`)}</svg><p aria-live="polite"><b>${c.long}</b><br>${words(c)}</p>`;
}
on({pick:e=>{(ui.pick||(ui.pick={}))[e.k]=Number(e.v);redraw()}});
