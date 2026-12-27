/* ═══ 2027 · Salud: datos diarios, avisos y copia ═══ */
const HFIELDS=["fc","hrv","sueno","peso","magra","grasa","musc"];
const HRANGE={fc:[30,120],hrv:[5,250],sueno:[0,16],peso:[60,140],magra:[50,120],grasa:[3,50],musc:[30,97],vo2w:[15,80]};
const HLABEL={fc:"FC en reposo",hrv:"HRV",sueno:"Sueño (h)",peso:"Peso (kg)",magra:"Masa magra (kg)",grasa:"Grasa (%)",musc:"Músculo (%)"};
const hShift=(iso,n)=>{ const d=new Date(iso+"T12:00:00Z"); d.setUTCDate(d.getUTCDate()+n); return d.toISOString().slice(0,10); };
const hMean=a=>a.reduce((x,y)=>x+y,0)/a.length;
function mergeDays(state,days){
  const s=JSON.parse(JSON.stringify(state)); s.days=s.days||{};
  Object.keys(days||{}).forEach(d=>{ if(!/^\d{4}-\d\d-\d\d$/.test(d)) return; const o={};
    Object.keys(days[d]||{}).forEach(k=>{ const v=days[d][k], r=HRANGE[k]; if(r&&typeof v==="number"&&v>=r[0]&&v<=r[1]) o[k]=v; });
    if(Object.keys(o).length) s.days[d]=Object.assign({},s.days[d],o); });
  return s;
}
function importHealth(text,state){
  let s=state, added=0; const errors=[];
  String(text).split("\n").map(x=>x.trim()).filter(Boolean).forEach(l=>{
    const p=l.split(";"); if(!/^\d{4}-\d\d-\d\d$/.test(p[0])){ errors.push("Línea no válida: "+l); return; }
    const o={}; let bad=false;
    HFIELDS.forEach((k,i)=>{ const t=(p[i+1]||"").trim(); if(!t) return; const v=parseFloat(t.replace(",",".")), r=HRANGE[k];
      if(!/^\d+(?:[.,]\d+)?$/.test(t)||v<r[0]||v>r[1]){ bad=true; errors.push(HLABEL[k]+" no válido: "+t); } else o[k]=v; });
    if(bad||!Object.keys(o).length) return;
    s=mergeDays(s,{[p[0]]:o}); s.man=s.man||{}; s.man[p[0]]=[...new Set((s.man[p[0]]||[]).concat(Object.keys(o)))]; added++;   // lo escrito a mano manda sobre la nube
  });
  return {state:s,added,errors};
}
function monthly(state,field,ym,min){
  const a=Object.keys(state.days||{}).filter(d=>d.startsWith(ym)&&state.days[d][field]!=null).map(d=>state.days[d][field]);
  return a.length>=(min||8)?hMean(a):null;
}
function win(state,field,to,n){ const a=[]; for(let i=0;i<n;i++){ const x=(state.days||{})[hShift(to,-i)]; if(x&&x[field]!=null) a.push(x[field]); } return a; }
function avg7(state,field,iso){ const a=win(state,field,iso,7); return a.length?hMean(a):null; }
function dayAdvice(state,iso){ const d=(state.days||{})[iso]; return d&&((d.fc!=null&&d.fc>59)||(d.sueno!=null&&d.sueno<6))?"suave":"normal"; }
/* 14 días seguidos con la media de 7 días de HRV baja y la de FC alta, frente a los 60 días anteriores. */
function deloadSignal(state,iso){
  const base=hShift(iso,-20), H=win(state,"hrv",base,60), F=win(state,"fc",base,60);
  if(H.length<30||F.length<30) return false;
  const mh=hMean(H), sd=Math.sqrt(hMean(H.map(x=>(x-mh)**2))), mf=hMean(F);
  for(let i=0;i<14;i++){ const t=hShift(iso,-i), h=win(state,"hrv",t,7), f=win(state,"fc",t,7);
    if(h.length<4||f.length<4||!(hMean(h)<mh-.5*sd)||!(hMean(f)>=mf+3)) return false; }
  return true;
}
function exportAll(o){ return JSON.stringify(Object.assign({app:"rs27"},o)); }
function importAll(json){
  let o; try{ o=JSON.parse(json); }catch(e){ throw new Error("La copia no se puede leer"); }
  if(!o||o.app!=="rs27"||!o.state||typeof o.state.marks!=="object") throw new Error("Esto no es una copia de Rebuild Strong 2027");
  delete o.app; return o;
}
if(typeof module!=="undefined") module.exports={HFIELDS,HLABEL,HRANGE,mergeDays,importHealth,monthly,avg7,dayAdvice,deloadSignal,exportAll,importAll};
