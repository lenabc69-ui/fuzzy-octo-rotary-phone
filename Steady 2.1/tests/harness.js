let pass=0,fail=0;const out=typeof print==='function'?print:console.log;
export function test(name,fn){try{fn();pass++}catch(e){fail++;out('FAIL  '+name+'\n      '+(e.message||e))}}
export function eq(a,b,m=''){const x=JSON.stringify(a),y=JSON.stringify(b);if(x!==y)throw new Error(`${m} got ${x}, expected ${y}`)}
export function ok(v,m='not true'){if(!v)throw new Error(m)}
export function done(){out(`${pass} passed, ${fail} failed`);if(fail)throw new Error('tests failed')}
