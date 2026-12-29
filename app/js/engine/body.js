// Draws the figure: the stickman's even lines, with rounded joints, a far side in a softer tone and a fine light
// along every line. Pure: the same drawing always gives the same shapes.
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),pts=l=>Array.from({length:l.length/2},(_,i)=>[l[2*i],l[2*i+1]]);
const r=n=>Math.round(n*10)/10,len=p=>p.slice(1).reduce((a,q,i)=>a+dist(p[i],q),0);
const nearLine=(p,a,b)=>Math.max(0,Math.min(1,((p[0]-a[0])*(b[0]-a[0])+(p[1]-a[1])*(b[1]-a[1]))/(dist(a,b)**2||1)));

// Reads one drawing: which line holds the trunk, which are arms and legs, which are on the far side, and which hand
// holds what. It holds for every drawing of the same movement, because their lines match.
// spine: how many pieces the back has (two when it rounds). main: the line of the trunk, when it is known.
export function rig(f,{spine=1,main:known}={}){
  const L=f.l.map(pts);let m=0,s=0,best=1e9;
  L.forEach((p,i)=>known!=null&&i!==known||p.forEach((q,k)=>{const d=dist(q,f.h)+(i?3:0);if(d<best){best=d;m=i;s=k}}));
  const main=L[m],all=main.map((_,i)=>i),down=main.length-s>=s+1,path=down?all.slice(s):all.slice(0,s+1).reverse(),arm=down?all.slice(0,s+1).reverse():all.slice(s);
  const n=Math.min(spine,path.length-1),limbs=[],top=main[path[0]],hip=main[path[n]];
  if(path.length>n+1)limbs.push({leg:true,line:m,at:path.slice(n)});
  if(arm.length>1)limbs.push({leg:false,line:m,at:arm});
  L.forEach((p,i)=>{if(i===m)return;const a=dist(p[0],hip),b=dist(p[p.length-1],hip),near=Math.min(a,b),leg=near<7&&(nearLine(p[0],top,hip)>.72||near<3),at=p.map((_,k)=>k);
    limbs.push({leg,line:i,at:leg&&b<a?at.reverse():at})});
  let legs=0,arms=0;for(const x of limbs)x.far=x.leg?legs++>0:arms++>0;
  const ends=L.flatMap((p,i)=>[[i,0],[i,p.length-1]]);
  const hold=(f.c||[]).map(c=>ends.reduce((a,e)=>dist(L[e[0]][e[1]],c)<dist(L[a[0]][a[1]],c)?e:a));
  return {main:m,trunk:path.slice(0,n+1),limbs,hold};
}
// A line whose corners are softly rounded, like a real knee or elbow.
function soft(p,q=3.2){
  let d=`M${r(p[0][0])} ${r(p[0][1])}`;
  for(let i=1;i<p.length-1;i++){const a=p[i-1],b=p[i],c=p[i+1],u=Math.min(q,dist(a,b)/2)/(dist(a,b)||1),v=Math.min(q,dist(b,c)/2)/(dist(b,c)||1);
    d+=`L${r(b[0]+(a[0]-b[0])*u)} ${r(b[1]+(a[1]-b[1])*u)}Q${r(b[0])} ${r(b[1])} ${r(b[0]+(c[0]-b[0])*v)} ${r(b[1]+(c[1]-b[1])*v)}`}
  const e=p[p.length-1];return `${d}L${r(e[0])} ${r(e[1])}`;
}
// The part of a line between two shares of its length.
function part(p,from,to){
  const L=len(p),out=[];let at=0;const on=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k];
  for(let i=1;i<p.length;i++){const s=dist(p[i-1],p[i])||.001,x=(from*L-at)/s,y=(to*L-at)/s;
    if(x<1&&y>0){if(!out.length)out.push(on(p[i-1],p[i],Math.max(0,x)));out.push(on(p[i-1],p[i],Math.min(1,y)))}at+=s}
  return out.length>1?out:[p[0],p[1]];
}
const lit=p=>soft(part(p,.08,.92).map(([x,y])=>[x-.8,y-.9]));
// The lines from back to front: [what it is, its path]. Number and order never change within a movement.
export function shapes(R,f){
  const L=f.l.map(pts),of=x=>x.at.map(k=>L[x.line][k]),out=[],trunk=R.trunk.map(k=>L[R.main][k]);
  const limb=x=>{const p=of(x),far=x.far?' far':'';out.push(['line'+far,soft(p)]);out.push(['lit'+far,lit(p)])};
  R.limbs.filter(x=>x.far).forEach(limb);
  R.limbs.filter(x=>!x.far&&x.leg).forEach(limb);
  out.push(['line',soft(trunk)],['lit',lit(trunk)]);
  R.limbs.filter(x=>!x.far&&!x.leg).forEach(limb);
  const [x,y]=f.h.map(r);out.push(['head',`M${r(x-7)} ${y}a7 7 0 1 1 14 0a7 7 0 1 1 -14 0Z`],['lit',`M${r(x-4.4)} ${r(y-.6)}Q${r(x-3.9)} ${r(y-4)} ${r(x-.4)} ${r(y-4.6)}`]);
  return out;
}
// Where each weight is and how it is turned: a kettlebell hangs from the hand, a dumbbell sits in it.
export function weights(R,f,tool){
  return (f.c||[]).map((c,i)=>{const [n,k]=R.hold[i],h=pts(f.l[n])[k],kind=tool||(f.c.length>1?'dumb':'bell');
    if(kind==='dumb')return [kind,`translate(${r(h[0])} ${r(h[1])})`];
    const turn=kind==='bell'&&c[2]<6?Math.atan2(h[1]-c[1],h[0]-c[0])*180/Math.PI+90:0;
    return [kind,`translate(${r(c[0])} ${r(c[1])}) rotate(${r(turn)}) scale(${r(c[2]/5)})`]});
}
// Each tool as [outline only or filled, path].
export const TOOLS={bell:[['h','M-2.8 -2.4L-2.2 -6.4Q-2 -7.8 0 -7.8Q2 -7.8 2.2 -6.4L2.8 -2.4'],['m','M0 -3.4A4.4 4.4 0 1 0 0 5.4A4.4 4.4 0 1 0 0 -3.4Z']],dumb:[['h','M-3.4 0H3.4'],['e','M-4.4 -2.4V2.4M4.4 -2.4V2.4']],wheel:[['h','M0 -4.4A4.4 4.4 0 1 0 0 4.4A4.4 4.4 0 1 0 0 -4.4Z'],['m','M0 -1A1 1 0 1 0 0 1A1 1 0 1 0 0 -1Z']]};
