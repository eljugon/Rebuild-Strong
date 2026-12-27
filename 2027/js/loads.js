/* ═══ 2027 · Marcas y cargas automáticas ═══ */
const START_MARKS={BS:145,FS:128,DL:180,BP:125,SP:75,PP:98,CL:110,JK:110,SN:77,WPU:37.5,DIP5:44,PEN5:90,BW:93,
  PU:35,HSPU:6,DIPR:20,PULL:14,RROW:20,T2B:20};
const ADDED=["WPU","DIP5"], ASSUMED=["JK","SN"];
function emptyState(){ return {v:1,marks:{},days:{},adapt:null,deload:null}; }
const clone27=o=>JSON.parse(JSON.stringify(o));
const fmtN=v=>String(Math.round(v*10)/10).replace(".",",");

function parseMark(text,unit){
  const t=String(text==null?"":text).trim().replace(/\s*(kg|cm|m|s|"|'|rep(s|eticiones)?|cal|ppm|h|%)$/i,"").trim();
  if(!t) return null;
  const m=t.match(/^(\d{1,3}):(\d{2})$/);
  if(unit==="time"||(unit==="sec"&&m)){ if(!m||+m[2]>59) return null; return +m[1]*60+ +m[2]; }
  if(unit==="num"&&/^\d{1,3}(?:\.\d{3})+$/.test(t)) return +t.replace(/\./g,"");      // 1.450 m
  if(!/^[+-]?\d+(?:[.,]\d+)?$/.test(t)) return null;
  const v=parseFloat(t.replace(",","."));
  if(v<0&&unit!=="num") return null;
  return v;
}
function addMark(state,id,value,dateISO){
  const s=clone27(state), a=(s.marks[id]||[]).filter(x=>x.d!==dateISO);
  a.push({v:value,d:dateISO}); a.sort((x,y)=>x.d<y.d?-1:1); s.marks[id]=a; return s;
}
function editMark(state,id,i,value){
  const s=clone27(state), a=s.marks[id]||[]; if(!a[i]) return s;
  if(value==null) a.splice(i,1); else a[i].v=value;
  if(!a.length) delete s.marks[id];
  return s;
}
function lastMark(state,id,dateISO,strict){
  const a=(state.marks[id]||[]).filter(x=>strict?x.d<dateISO:x.d<=dateISO); return a.length?a[a.length-1]:null;
}
function anchor(state,id,dateISO,strict){ const m=lastMark(state,id,dateISO,strict); return m?m.v:(id in START_MARKS?START_MARKS[id]:null); }
const r25=v=>Math.round(v/2.5)*2.5;
/* {{BS*0.83}} → "120 kg" · {{WPU*0.9}} → "+25 kg" · {{#PULL*0.6}} → "8".
   Solo cuentan las marcas ANTERIORES al día de la sesión. */
function resolve(text,state,dateISO,plain){
  return String(text).replace(/\{\{(#?)(\w+)\*([\d.]+)\}\}/g,(_,n,id,p)=>{
    const a=anchor(state,id,dateISO,true);
    if(a==null) return "?";
    if(n) return String(Math.max(1,Math.round(a*p)));
    if(ADDED.includes(id)){ const bw=anchor(state,"BW",dateISO,true), k=r25((bw+a)*p-bw); return k>0?"+"+fmtN(k)+" kg":"peso corporal"; }
    const kg=fmtN(r25(a*p))+" kg";
    return ASSUMED.includes(id)&&!plain&&!lastMark(state,id,dateISO,true)?"por RPE, techo "+kg:kg;
  });
}
/* Concept2, remeros no especialistas */
function estVO2(sec2k,kg){ return (10.7-0.9*sec2k/60)*1000/kg; }

if(typeof module!=="undefined") module.exports={START_MARKS,emptyState,clone27,fmtN,parseMark,addMark,editMark,lastMark,anchor,resolve,estVO2};
