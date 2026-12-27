/* ═══ 2027 · Calendario, tests pendientes y marcador ═══ */
if(typeof module!=="undefined"){ Object.assign(globalThis,require("./loads.js")); globalThis.T27=require("./t27.json"); globalThis.H27=require("./health.js"); }
const START27="2027-01-11", DAYS27=["LUN","MAR","MIE","JUE","VIE","SAB","DOM"], LASTW=48;
function addDays(iso,n){ const d=new Date(iso+"T12:00:00Z"); d.setUTCDate(d.getUTCDate()+n); return d.toISOString().slice(0,10); }
function daysBetween(a,b){ return Math.round((Date.parse(b+"T12:00:00Z")-Date.parse(a+"T12:00:00Z"))/864e5); }
function dateOf(w,day){ return addDays(START27,w*7+DAYS27.indexOf(day)); }
function currentWeek(iso){ return Math.max(0,Math.min(LASTW,Math.floor(daysBetween(START27,iso)/7))); }
const blockStart=iso=>{ const w=Math.max(1,currentWeek(iso)); return Math.floor((w-1)/12)*12+1; };
function schedule(id){ const t=T27.find(x=>x.id===id); return t?[0,1,2,3].map(c=>dateOf(c*12+t.cw,t.day)):[]; }
/* Tests cuyo día ya pasó en este bloque de 12 semanas y siguen sin resultado. */
function pending(state,iso){
  const b=blockStart(iso), out=[], early=b>1&&iso<addDays(dateOf(b,"LUN"),7);   // la 1.ª semana aún arrastra el bloque anterior
  (early?[b-12,b]:[b]).forEach(b0=>T27.forEach(t=>{ const d=dateOf(b0-1+t.cw,t.day); if(!(d<iso)) return;
    const from=addDays(d,-6);
    if(!t.fields.some(f=>(state.marks[f]||[]).some(m=>m.d>=from&&m.d<=iso))) out.push(Object.assign({date:d},t)); }));
  return out.sort((a,b)=>a.date<b.date?-1:1);
}

const i27=(pillar,id,label,unit,u,dir,start,goal,x)=>Object.assign({pillar,id,label,unit,u,dir,start,goal,star:false},x||{});
const ST={star:true};
const INDICATORS=[
  i27("Físico","PESO","Peso","kg","kg","up",93,97,{star:true,wk:"peso"}),
  i27("Físico","GRASA","Grasa corporal","num","%","max",null,10,{star:true,mo:"grasa",strict:true}),
  i27("Físico","MAGRA","Masa magra","kg","kg","up",null,87.5,{star:true,mo:"magra"}),
  i27("Físico","WAIST","Cintura","num","cm","max",null,null,{star:true,manual:true,lim:f=>Math.min(f+2,96)}),
  i27("Físico","IMC","IMC","num","","up",24.97,26.04,{calc:"imc"}),
  i27("Físico","VSHAPE","Hombros ÷ cintura","num","","trend",null,null,{calc:"vshape",dec:2}),
  i27("Físico","SHLD","Hombros","num","cm","trend",null,null,{manual:true}),
  i27("Físico","CHEST","Pecho","num","cm","trend",null,null,{manual:true}),
  i27("Físico","ARM","Brazo","num","cm","trend",null,null,{manual:true}),
  i27("Físico","THIGH","Muslo","num","cm","trend",null,null,{manual:true}),
  i27("Físico","MUSC","% de músculo (Withings)","num","%","trend",null,null,{mo:"musc"}),
  i27("Salud","RHR","FC en reposo","num","ppm","down",54,50,{star:true,wk:"fc"}),
  i27("Salud","SUENO","Sueño","num","h","up",null,7,{wk:"sueno"}),
  i27("Salud","HRV","HRV","num","ms","trend",null,null,{wk:"hrv"}),
  i27("Salud","VO2","VO2 max estimado","num","","up",40,44,{calc:"vo2"}),
  i27("Salud","VO2W","VO2 max del Apple Watch","num","","trend",null,null,{mo:"vo2w",min:1}),
  i27("Motor","R2K","Remo 2.000 m","time","","down",465,440,ST),
  i27("Motor","ACAL","Aláctico 6×10\"","num","cal","up",57,66),
  i27("Motor","ADROP","Caída entre sprints","num","%","max",null,10),
  i27("Motor","LMIN","Láctico · mejor minuto","num","m","up",291,305),
  i27("Motor","LTOT","Láctico · total 5×1'","num","m","up",1411,1480),
  i27("Motor","THR","Umbral · Bike Erg 10'","num","m","up",null,null,{rel:1.05}),
  i27("Motor","HRR","Caída de FC en 1'","num","ppm","up",20,30),
  i27("Motor","Z2M","Base · ritmo a 135 ppm","num","m/min","up",425,460),
  i27("Motor","Z2DR","Base · deriva de FC","num","%","max",null,5,{strict:true}),
  i27("Fuerza y potencia","BS","Back squat","kg","kg","up",145,155,ST),
  i27("Fuerza y potencia","DL","Peso muerto","kg","kg","up",180,190,ST),
  i27("Fuerza y potencia","BP","Banca","kg","kg","up",125,130,ST),
  i27("Fuerza y potencia","VJ","Salto vertical","num","cm","up",null,null,{star:true,rel:1.10}),
  i27("Fuerza y potencia","FS","Front squat","kg","kg","up",128,135),
  i27("Fuerza y potencia","SP","Press estricto","kg","kg","up",75,80),
  i27("Fuerza y potencia","PP","Push press","kg","kg","up",98,105),
  i27("Fuerza y potencia","CL","Clean","kg","kg","up",110,117.5),
  i27("Fuerza y potencia","JK","Jerk","kg","kg","up",110,115,{assumed:true}),
  i27("Fuerza y potencia","SN","Snatch","kg","kg","up",77,82,{assumed:true}),
  i27("Fuerza y potencia","WPU","Dominada lastrada","kg","kg","up",37.5,45,{plus:true}),
  i27("Fuerza y potencia","PEN5","Pendlay 5RM","kg","kg","up",90,100),
  i27("Fuerza y potencia","PEN3","Pendlay 3RM","kg","kg","up",96,107.5,{assumed:true}),
  i27("Fuerza y potencia","DIP5","Fondos 5RM","kg","kg","up",44,52,{plus:true}),
  i27("Fuerza y potencia","DIP3","Fondos 3RM","kg","kg","up",49,60,{plus:true,assumed:true}),
  i27("Fuerza y potencia","BJ","Salto horizontal","num","cm","up",null,null,{rel:1.10}),
  i27("Fuerza y potencia","MBT","Balón medicinal sentado","num","cm","up",null,null,{rel:1.10}),
  i27("Fuerza y potencia","QSYM","Simetría de cuádriceps","num","%","up",null,90,{calc:"qsym"}),
  i27("Peso corporal","PULL","Dominadas estrictas","num","reps","up",14,20,ST),
  i27("Peso corporal","PU","Flexiones","num","reps","up",35,60),
  i27("Peso corporal","HSPU","Flexiones en pino","num","reps","up",6,12),
  i27("Peso corporal","DIPR","Fondos","num","reps","up",20,28),
  i27("Peso corporal","RROW","Ring rows","num","reps","up",20,30),
  i27("Peso corporal","T2B","Toes-to-bar estrictos","num","reps","up",20,25),
  i27("Peso corporal","LSIT","L-sit","sec","","up",20,60),
  i27("Peso corporal","HANG","Colgado en barra","sec","","up",82,120),
  i27("Peso corporal","PLK","Plancha frontal","sec","","up",null,180),
  i27("Peso corporal","SPL","Plancha lateral","sec","","up",null,100,{sides:true}),
  i27("Peso corporal","SOR","Sorensen","sec","","up",null,150),
  i27("Peso corporal","HSH","Pino en la pared","sec","","up",60,90),
  i27("Peso corporal","GRIP","Agarre","num","kg","up",null,61,{sides:true}),
  i27("Peso corporal","HEEL","Elevación de talón a una pierna","num","reps","up",null,35,{sides:true}),
  i27("Peso corporal","BAL","Equilibrio, ojos cerrados","sec","","up",null,30,{sides:true}),
  i27("Peso corporal","SRT","Sentarse y levantarse del suelo","num","/10","up",null,10),
  i27("Movilidad","ANK","Tobillo · rodilla a la pared","num","cm","up",null,12,{star:true,sides:true}),
  i27("Movilidad","FOLD","Dedos por debajo del suelo","num","cm","up",null,15),
  i27("Movilidad","THOM","Flexor de cadera · lo que falta","num","cm","down",null,0,{sides:true}),
  i27("Movilidad","ADD","Apertura de aductores","num","cm","up",null,null,{rel:1.10}),
  i27("Movilidad","THOR","Rotación torácica","num","°","up",null,50,{sides:true}),
  i27("Movilidad","SHO","Hombro · lo que falta a la pared","num","cm","down",null,0),
  i27("Movilidad","DSQ","Sentadilla profunda","sec","","up",null,120)
];
const PILLARS=["Físico","Salud","Motor","Fuerza y potencia","Peso corporal","Movilidad"];
const FIELD_EXTRA={QUAD:{label:"Extensión 10RM",unit:"kg",u:"kg"}};
function fieldInfo(f){ const m=f.match(/^(.+)_([ID])$/), b=m?m[1]:f, i=INDICATORS.find(x=>x.id===b)||FIELD_EXTRA[b]||{label:b,unit:"num",u:""};
  return {id:f,label:i.label+(m?(m[2]==="I"?" · izquierda":" · derecha"):""),unit:i.unit,u:i.u,plus:i.plus,neg:b==="FOLD"}; }

const lastV=(s,id)=>{ const a=s.marks[id]; return a&&a.length?a[a.length-1]:null; };
const firstV=(s,id)=>{ const a=s.marks[id]; return a&&a.length?a[0]:null; };
function fromDays(state,ind){
  const ds=Object.keys(state.days||{}).filter(d=>state.days[d][ind.wk||ind.mo]!=null).sort(); if(!ds.length) return null;
  const d=ds[ds.length-1];
  if(ind.wk){ const v=H27.avg7(state,ind.wk,d); return v==null?null:{v,d}; }
  for(let m=d.slice(0,7),i=0;i<14;i++){ const v=H27.monthly(state,ind.mo,m,ind.min); if(v!=null) return {v,d:m}; m=addDays(m+"-01",-1).slice(0,7); }
  return null;
}
/* Punto de partida: la primera media semanal o mensual con datos. */
function firstDays(state,ind){
  const ds=Object.keys(state.days||{}).filter(d=>state.days[d][ind.wk||ind.mo]!=null).sort(); if(!ds.length) return null;
  if(ind.wk) return H27.avg7(state,ind.wk,addDays(ds[0],6));
  for(const m of [...new Set(ds.map(d=>d.slice(0,7)))]){ const v=H27.monthly(state,ind.mo,m,ind.min); if(v!=null) return v; }
  return null;
}
/* {value,date,start,goal,first,sides} · value null si no hay dato */
function current(ind,state){
  let v=null,d=null,sides=null,first=null;
  if(ind.sides){ const a=lastV(state,ind.id+"_I"), b=lastV(state,ind.id+"_D"); sides=[a&&a.v,b&&b.v];
    const xs=[a,b].filter(Boolean); if(xs.length){ v=(ind.dir==="down"?Math.max:Math.min)(...xs.map(x=>x.v)); d=xs[0].d; }
    const f=[firstV(state,ind.id+"_I"),firstV(state,ind.id+"_D")].filter(Boolean); if(f.length) first=(ind.dir==="down"?Math.max:Math.min)(...f.map(x=>x.v)); }
  else if(ind.calc){
    const bw=()=>{ const p=fromDays(state,{wk:"peso"}); return p?p.v:START_MARKS.BW; };
    if(ind.calc==="imc"){ const p=fromDays(state,{wk:"peso"}); if(p){ v=p.v/(1.93*1.93); d=p.d; } }
    if(ind.calc==="vo2"){ const r=lastV(state,"R2K"); if(r){ v=estVO2(r.v,bw()); d=r.d; } }
    if(ind.calc==="vshape"){ const a=lastV(state,"SHLD"), b=lastV(state,"WAIST"); if(a&&b){ v=a.v/b.v; d=a.d; } }
    if(ind.calc==="qsym"){ const a=lastV(state,"QUAD_I"), b=lastV(state,"QUAD_D"); if(a&&b){ v=Math.min(a.v,b.v)/Math.max(a.v,b.v)*100; d=a.d; sides=[a.v,b.v]; } }
  } else {
    const m=lastV(state,ind.id); if(m){ v=m.v; d=m.d; first=firstV(state,ind.id).v; }
    else if(ind.wk||ind.mo){ const x=fromDays(state,ind); if(x){ v=x.v; d=x.d; first=firstDays(state,ind); } }
  }
  const start=ind.start!=null?ind.start:first;
  let goal=ind.goal!=null?ind.goal:null;
  if(goal==null&&ind.rel&&first!=null) goal=Math.round(first*ind.rel*10)/10;
  if(goal==null&&ind.lim&&first!=null) goal=ind.lim(first);
  return {value:v,date:d,start:start==null?null:start,goal,first,sides};
}
function progress(ind,state){
  const c=current(ind,state); if(c.value==null||c.goal==null) return 0;
  if(ind.dir==="max") return (ind.id==="WAIST"?c.value<=c.goal&&c.value<96:c.value<c.goal)?1:0;
  const hit=ind.dir==="down"?c.value<=c.goal:c.value>=c.goal; if(hit) return 1;
  if(c.start==null||c.start===c.goal) return 0;
  return Math.max(0,Math.min(1,(c.value-c.start)/(c.goal-c.start)));
}
function vsPrevious(id,state){ const a=state.marks[id]||[]; return a.length<2?null:Math.round((a[a.length-1].v-a[a.length-2].v)*100)/100; }
/* Bloque 4: las 3 zonas con peor nota. Hacen falta al menos 4 medidas. */
function worstZones(state){
  const c=id=>current(INDICATORS.find(i=>i.id===id),state), g=(id,f)=>{ const x=c(id); return x.value==null?null:f(x.value,x); };
  const z={tobillo:g("ANK",v=>v/12),flexor:g("THOM",v=>1-v/10),isquios:g("FOLD",v=>(v+15)/30),aductores:g("ADD",(v,x)=>v/x.goal),toracica:g("THOR",v=>v/50),hombro:g("SHO",v=>1-v/15)};
  const e=Object.entries(z).filter(x=>x[1]!=null); if(e.length<4) return null;
  return e.sort((a,b)=>a[1]-b[1]).slice(0,3).map(x=>x[0]);
}
const mmss=s=>Math.floor(Math.round(s)/60)+":"+String(Math.round(s)%60).padStart(2,"0");
function fmtVal(ind,v,noUnit){ if(v==null) return "—";
  if(ind.unit==="time"||ind.unit==="sec") return mmss(v);
  const n=ind.dec?v.toFixed(ind.dec).replace(".",","):fmtN(v);
  return (ind.plus&&v>0?"+":"")+n+(noUnit||!ind.u?"":(/^[%°/]/.test(ind.u)?"":" ")+ind.u); }
if(typeof module!=="undefined") module.exports={T27,INDICATORS,PILLARS,addDays,daysBetween,dateOf,currentWeek,schedule,pending,current,progress,vsPrevious,worstZones,fmtVal,fieldInfo,mmss};
