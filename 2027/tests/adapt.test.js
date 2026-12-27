const test=require('node:test'),assert=require('node:assert/strict');
const L=require('../js/loads.js'),A=require('../js/adapt.js');const {setAdapt,clearAdapt,applyAdapt,applyDeload,marksFrom}=A;
const {execFileSync}=require('node:child_process');const path=require('node:path');
const Y=JSON.parse(execFileSync('python3',['-c','import sys,json;sys.path.insert(0,"gen");from sessions import build_year;print(json.dumps(build_year()))'],{cwd:path.join(__dirname,'..'),maxBuffer:1e8}));
const s=(w,d)=>Y[w].sessions.find(x=>x.day===d),S0=L.emptyState(),lun=s(3,'LUN'),testBS=s(11,'LUN');
const D='2027-02-01',on=z=>setAdapt(S0,z,'2027-02-01','2027-02-07');
test('apagado por defecto',()=>assert.deepEqual(applyAdapt(lun,S0,D),lun));
test('solo en sus fechas',()=>{const x=on('rodilla');assert.notDeepEqual(applyAdapt(lun,x,D),lun);assert.deepEqual(applyAdapt(lun,x,'2027-02-08'),lun);assert.deepEqual(applyAdapt(lun,clearAdapt(x),D),lun);});
test('no cambia el plan original',()=>{const c=structuredClone(lun);applyAdapt(lun,on('rodilla'),D);assert.deepEqual(lun,c);});
test('una sesión adaptada no crea marcas de lo sustituido',()=>{assert.equal(marksFrom(testBS).length,1);assert.equal(marksFrom(applyAdapt(testBS,on('rodilla'),D)).length,0);});
const BAD={rodilla:/squat|sentadilla|zancada|step-?up|box jump|salto|wall ball|snatch|clean|thruster|burpee|carrera|split|comba/i,
 lumbar:/deadlift|peso muerto|pendlay|clean|snatch|swing|back squat|front squat/i, hombro:/strict press|push press|dominada|snatch|clean|jerk|pino|toes|thruster|wall ball|burpee|overhead|colgado|bench|flexion|fondo/i};
for(const z of Object.keys(BAD)) test('todo el año limpio: '+z,()=>{const x=setAdapt(S0,z,'2027-01-01','2027-12-31');
  for(const w of Y) for(const q of w.sessions){const r=applyAdapt(q,x,D);assert.equal(r.total,q.total);
    for(const b of r.blocks) if(b.kind!=='warmup'&&b.kind!=='mob'&&b.kind!=='yoga'&&!b.test) assert.ok(!BAD[z].test(b.n+' '+b.t+' '+(b.bo||[]).join(' ')),`S${w.week} ${q.day}: ${b.n} | ${b.t}`);}});
test('descarga recorta series y no toca minutos por encima',()=>{const r=applyDeload(lun);const n=b=>+(b.t.match(/(\d+) rondas/)||[0,0])[1];
  lun.blocks.forEach((b,i)=>{if(n(b)>1)assert.ok(n(r.blocks[i])<n(b));});assert.ok(r.total<=lun.total);assert.equal(r.total,r.blocks.reduce((a,b)=>a+b.min,0));});

test('con dolor no quedan tests máximos de esa zona',()=>{for(const z of ['rodilla','lumbar','hombro']){const x=setAdapt(S0,z,'2027-01-01','2027-12-31');for(const w of Y)for(const q of w.sessions)for(const b of applyAdapt(q,x,D).blocks){
  if(b.kind==='cond'&&b.test)assert.equal(b.test,'Z2',z);if(z==='hombro')assert.ok(!['JK','SN','CL','PP','SP','BP','WPU','DIP5','DIP3','DIPR','PEN5','PEN3','PULL','RROW','HSPU','PU','T2B','HSH'].includes(b.test),b.test);if(z==='lumbar'&&b.kind==='cond')assert.ok(!/remo/i.test(b.t),b.t);}}});
test('descarga también recorta el front squat emparejado',()=>{const v=Y[9].sessions[4],b=applyDeload(v).blocks.find(x=>/Front Squat/.test(x.n));assert.match(b.t,/Front Squat · 2×/);});
