import test from 'node:test';import assert from 'node:assert/strict';import worker,{toDays} from '../worker/worker.js';
const kv=()=>{const m=new Map();return{m,get:async(k,t)=>{const v=m.get(k);return v==null?null:t==='json'?JSON.parse(v):v;},put:async(k,v)=>{m.set(k,v);}};};
const env=()=>({KEY:'clave-larga-de-prueba-123',DB:kv()});
const rq=(p,o={})=>new Request('https://w.test'+p,{method:o.method||'GET',body:o.body,headers:{Authorization:'Bearer clave-larga-de-prueba-123',Origin:'https://eljugon.github.io',...(o.headers||{})}});
const hae={data:{metrics:[
 {name:'resting_heart_rate',units:'count/min',data:[{date:'2027-01-20 00:00:00 +0100',qty:54,source:'Watch'}]},
 {name:'heart_rate_variability',units:'ms',data:[{date:'2027-01-20 03:00:00 +0100',qty:60},{date:'2027-01-20 05:00:00 +0100',qty:70}]},
 {name:'sleep_analysis',units:'hr',data:[{date:'2027-01-20 00:00:00 +0100',totalSleep:6.42,asleep:0},{date:'2027-01-20 14:00:00 +0100',totalSleep:.5}]},
 {name:'weight_body_mass',units:'kg',data:[{date:'2027-01-20 21:00:00 +0100',qty:94.6},{date:'2027-01-20 07:10:00 +0100',qty:93.2}]},
 {name:'body_fat_percentage',units:'%',data:[{date:'2027-01-20 07:10:00 +0100',qty:9.3}]},
 {name:'lean_body_mass',units:'kg',data:[{date:'2027-01-20 07:10:00 +0100',qty:84.5}]},
 {name:'step_count',units:'count',data:[{date:'2027-01-20 00:00:00 +0100',qty:9000}]}]}};
const post=()=>rq('/ingest',{method:'POST',body:JSON.stringify(hae)});
test('sin clave o clave mala → 401',async()=>{const e=env();for(const h of ['','Bearer mala'])assert.equal((await worker.fetch(rq('/days?from=2027-01-01',{headers:{Authorization:h}}),e)).status,401);});
test('sin KEY configurada nunca abre',async()=>assert.equal((await worker.fetch(rq('/days',{headers:{Authorization:'Bearer undefined'}}),{DB:kv()})).status,500));
test('convierte el día',()=>assert.deepEqual(toDays(hae),{'2027-01-20':{fc:54,hrv:65,sueno:6.4,peso:93.2,grasa:9.3,magra:84.5}}));
test('enviar dos veces no duplica; métrica desconocida se ignora',async()=>{const e=env();
  assert.equal((await worker.fetch(post(),e)).status,200);const a=[...e.DB.m];await worker.fetch(post(),e);assert.deepEqual([...e.DB.m],a);
  const d=await (await worker.fetch(rq('/days?from=2027-01-01'),e)).json();assert.deepEqual(d.days['2027-01-20'].peso,93.2);assert.ok(!('step_count' in d.days['2027-01-20']));});
test('from filtra y cruza meses',async()=>{const e=env();const h=(d,q)=>JSON.stringify({data:{metrics:[{name:'resting_heart_rate',data:[{date:d+' 00:00:00 +0100',qty:q}]}]}});
  for(const [d,q] of [['2027-01-31',54],['2027-02-01',55]])await worker.fetch(rq('/ingest',{method:'POST',body:h(d,q)}),e);
  assert.deepEqual(Object.keys((await (await worker.fetch(rq('/days?from=2027-01-01'),e)).json()).days),['2027-01-31','2027-02-01']);
  assert.deepEqual(Object.keys((await (await worker.fetch(rq('/days?from=2027-02-01'),e)).json()).days),['2027-02-01']);});
test('CORS solo para la app',async()=>{const e=env();const r=await worker.fetch(rq('/days',{method:'OPTIONS'}),e);assert.equal(r.headers.get('access-control-allow-origin'),'https://eljugon.github.io');
  const x=await worker.fetch(rq('/days',{method:'OPTIONS',headers:{Origin:'https://otro.com'}}),e);assert.equal(x.headers.get('access-control-allow-origin'),null);});
test('solo se pisa la copia que este móvil conocía',async()=>{const e=env();const put=(base,marks,q='')=>worker.fetch(rq('/backup'+q,{method:'PUT',body:JSON.stringify({app:'rs27',rev:1,base,state:{marks}})}),e);
  assert.equal((await (await put(0,{a:1})).json()).ver,1);assert.equal((await (await put(1,{a:2})).json()).ver,2);
  assert.equal((await put(1,{})).status,409);assert.equal((await put(0,{})).status,409);assert.equal((await put(undefined,{})).status,409);
  const b=await (await worker.fetch(rq('/backup'),e)).json();assert.deepEqual([b.ver,b.state.marks],[2,{a:2}]);
  assert.equal((await put(0,{a:3},'?force=1')).status,200);assert.ok([...e.DB.m.keys()].some(k=>k.startsWith('backup:previa')));});
test('copia vacía → 404; basura → 400',async()=>{const e=env();assert.equal((await worker.fetch(rq('/backup'),e)).status,404);
  assert.equal((await worker.fetch(rq('/backup',{method:'PUT',body:'x'}),e)).status,400);assert.equal((await worker.fetch(rq('/ingest',{method:'POST',body:'{}'}),e)).status,400);});
