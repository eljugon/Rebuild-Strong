const test=require('node:test'),assert=require('node:assert/strict');
const {parseMark,addMark,editMark,anchor,resolve,estVO2,emptyState}=require('../js/loads.js');
const S0=emptyState();
test('kilos',()=>assert.equal(resolve('4 @ {{BS*0.83}}',S0,'2027-02-01'),'4 @ 120 kg'));
test('lastre',()=>assert.equal(resolve('{{WPU*0.90}}',S0,'2027-02-01'),'+25 kg'));
test('lastre nunca negativo',()=>assert.equal(resolve('8 con {{WPU*0.5}}',S0,'2027-02-01'),'8 con peso corporal'));
test('nueva marca solo afecta desde su fecha',()=>{
  const s=addMark(S0,'BS',155,'2027-04-01');
  assert.equal(resolve('{{BS*0.83}}',s,'2027-03-31'),'120 kg');
  assert.equal(resolve('{{BS*0.83}}',s,'2027-04-01'),'120 kg');
  assert.equal(resolve('{{BS*0.83}}',s,'2027-04-02'),'127,5 kg');});
test('corregir una marca recalcula',()=>{
  const s=editMark(addMark(S0,'BS',255,'2027-04-01'),'BS',0,155);
  assert.equal(anchor(s,'BS','2027-04-02'),155);});
test('borrar una marca vuelve a la anterior',()=>{
  const s=editMark(addMark(S0,'BS',255,'2027-04-01'),'BS',0,null);
  assert.equal(anchor(s,'BS','2027-04-02'),145);});
test('mismo test, misma fecha: sustituye',()=>{
  const s=addMark(addMark(S0,'BS',150,'2027-04-01'),'BS',152.5,'2027-04-01');
  assert.equal(s.marks.BS.length,1);assert.equal(anchor(s,'BS','2027-04-02'),152.5);});
test('marcas desordenadas',()=>{
  const s=addMark(addMark(S0,'BS',160,'2027-06-01'),'BS',150,'2027-03-01');
  assert.equal(anchor(s,'BS','2027-04-01'),150);assert.equal(anchor(s,'BS','2027-07-01'),160);});
test('entradas',()=>{assert.equal(parseMark('82,5','kg'),82.5);assert.equal(parseMark('82.5','kg'),82.5);assert.equal(parseMark('+40 kg','kg'),40);
  assert.equal(parseMark('7:20','time'),440);assert.equal(parseMark('abc','kg'),null);assert.equal(parseMark('7','time'),null);
  assert.equal(parseMark('1:22','sec'),82);assert.equal(parseMark('82','sec'),82);assert.equal(parseMark('7:75','time'),null);
  assert.equal(parseMark('-3','num'),-3);assert.equal(parseMark('-3','kg'),null);assert.equal(parseMark('','kg'),null);});
test('jerk sin marca',()=>{assert.match(resolve('{{JK*0.72}}',S0,'2027-01-20'),/RPE.*80 kg/);
  assert.equal(resolve('{{JK*0.72}}',S0,'2027-01-20',true),'80 kg');
  assert.equal(resolve('{{JK*0.80}}',addMark(S0,'JK',110,'2027-01-19'),'2027-01-26'),'87,5 kg');});
test('repeticiones según tu máximo',()=>{assert.equal(resolve('{{#PULL*0.6}}',S0,'2027-02-01'),'8');
  assert.equal(resolve('{{#PULL*0.6}}',addMark(S0,'PULL',18,'2027-02-25'),'2027-03-01'),'11');});
test('peso corporal nuevo mueve el lastre',()=>assert.equal(resolve('{{WPU*0.90}}',addMark(S0,'BW',97,'2027-01-20'),'2027-02-01'),'+25 kg'));
test('vo2',()=>assert.equal(estVO2(465,93).toFixed(1),'40.1'));
test('no muta',()=>{addMark(S0,'BS',1,'2027-01-01');assert.deepEqual(S0,emptyState());});
test('punto de miles solo en metros y similares',()=>{assert.equal(parseMark('1.450','num'),1450);assert.equal(parseMark('1.450 m','num'),1450);assert.equal(parseMark('93.5','num'),93.5);});
