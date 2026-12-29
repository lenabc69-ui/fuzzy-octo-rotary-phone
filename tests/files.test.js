import {test,eq,ok} from './harness.js';
// Every file of the app must at least be readable, screens included.
const files=[...readFile('app/sw.js').matchAll(/'(js\/[^']+\.js)':/g)].map(m=>m[1]);
test('every file can be read by the browser',()=>{const bad=[];for(const f of files)try{checkModuleSyntax(readFile('app/'+f))}catch(e){bad.push(`${f}: ${e.message}`)}eq(bad,[]);eq(files.length>50,true)});
test('every import points to a file and a name that exist',()=>{
  const src=Object.fromEntries(files.map(f=>[f,readFile('app/'+f)])),bad=[];
  const names=f=>{const s=src[f].replace(/;\s*export /g,';\nexport '),o=new Set([...s.matchAll(/export\s+(?:async\s+)?(?:function|class)\s+(\w+)/g)].map(m=>m[1]));
    for(const m of s.matchAll(/export\s*\{([^}]+)\}/g))m[1].split(',').forEach(x=>o.add(x.trim().split(' as ').pop().trim()));
    for(const m of s.matchAll(/export\s+(?:const|let)\s+([\s\S]*?)(?=\n(?:export|import|function|const|let|\/\/|on\(|onInput)|$)/g))for(const n of m[1].matchAll(/(?:^|[,}\]);]\s*)([\w$]+)\s*=/g))o.add(n[1]);return o};
  const path=(from,to)=>{const p=from.split('/').slice(0,-1);for(const x of to.split('/'))if(x==='..')p.pop();else if(x!=='.')p.push(x);return p.join('/')};
  for(const f of files)for(const m of src[f].matchAll(/import\s*\{([^}]+)\}\s*from\s*'([^']+)'/g)){const t=path(f,m[2]);if(!src[t]){bad.push(`${f} -> ${m[2]}`);continue}const have=names(t);for(const n of m[1].split(','))if(!have.has(n.trim().split(' as ')[0].trim()))bad.push(`${f}: ${n.trim()} is not in ${t}`)}
  eq(bad,[]);
});
test('no two buttons share a name',()=>{const seen={},twice=[];for(const f of files.filter(f=>f.startsWith('js/ui/')||f==='js/app.js')){const s=readFile('app/'+f);
  for(const part of s.split(/\non\(\{/).slice(1))for(const m of part.split(/\n\}\);|\}\}\);\n/)[0].matchAll(/(?:^|[\n,])\s*(\w+):(?:async\s*)?(?:e|\(\)|\(e\)|conclude)(?:=>|,)/g)){if(seen[m[1]])twice.push(`${m[1]}: ${seen[m[1]]} and ${f}`);seen[m[1]]=f}}
  eq(twice,[]);ok(Object.keys(seen).length>90,Object.keys(seen).length)});
