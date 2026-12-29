import {test,eq,ok} from './harness.js';
import {kindOf} from '../app/js/engine/going.js';
import {fresh,validate} from '../app/js/store.js';
const css=readFile('app/css/app.css'),sw=readFile('app/sw.js');
const vars=block=>Object.fromEntries([...block.matchAll(/--([a-z0-9]+):(#[0-9A-Fa-f]{3,8})\b/g)].map(m=>[m[1],m[2]]));
const day=vars(css.split(':root[data-theme=dark]')[0]),night={...day,...vars(css.split(':root[data-theme=dark]')[1].split('}')[0])};
const lum=h=>{h=h.slice(1);if(h.length===3)h=[...h].map(c=>c+c).join('');const [r,g,b]=[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*r+.7152*g+.0722*b};
const ratio=(a,b)=>{const [x,y]=[lum(a),lum(b)].sort((p,q)=>q-p);return (x+.05)/(y+.05)};
const TEXT=['ink bg','ink card','ink soft','mut bg','mut card','mut soft','acc bg','acc card','acc soft','on acc','warn warnbg','ink warnbg','bad badbg','ink badbg','bad card','skyink sky','skyink h1','goink go','softink soft','bg ink'];
const SHAPES=['line card','line bg','acc card','acc soft'];
for(const [n,t] of [['day',day],['night',night]]){
  test(`text can be read by ${n}`,()=>{for(const p of TEXT){const [a,b]=p.split(' '),r=ratio(t[a],t[b]);ok(r>=4.5,`${p} ${r.toFixed(2)}`)}});
  test(`buttons and lines can be seen by ${n}`,()=>{for(const p of SHAPES){const [a,b]=p.split(' '),r=ratio(t[a],t[b]);ok(r>=3,`${p} ${r.toFixed(2)}`)}});
}
test('the font is in the app, for use without internet',()=>{for(const f of ['fonts/hanken-latin.woff2','fonts/hanken-latin-ext.woff2']){ok(sw.includes(`'${f}'`),f+' not packed');ok(css.includes('../'+f),f+' not used')}ok(!/https?:/.test(css))});
test('the browser bar has the colours of the app',()=>{const all=readFile('app/index.html')+readFile('app/manifest.webmanifest')+readFile('app/js/ui/settings.js');ok(all.includes(day.bg)&&readFile('app/js/ui/settings.js').includes(night.bg));ok(!all.includes('#F7F0E2'))});
test('screens slide the way you go',()=>{
  eq(kindOf('#/','#/program'),'tab');eq(kindOf('','#/progress'),'tab');
  eq(kindOf('#/program','#/session/A'),'forward');eq(kindOf('#/session/A','#/program'),'back');
  eq(kindOf('#/session/A','#/check/A'),'forward');eq(kindOf('#/check/A','#/play'),'open');eq(kindOf('#/flow/y30','#/play'),'open');
  eq(kindOf('#/play','#/after/x'),'forward');eq(kindOf('#/after/x','#/'),'back');eq(kindOf('#/session/A','#/session/B'),'tab');
});
test('movement is on until switched off, also after 2.1',()=>{const s=fresh();delete s.settings.motion;eq(validate(s).settings.motion,true)});
test('no sound or video file is played, so other music goes on',()=>{for(const f of ['js/ui/sound.js','js/ui/play.js','index.html'])ok(!/<audio|<video|new Audio/.test(readFile('app/'+f)),f)});
