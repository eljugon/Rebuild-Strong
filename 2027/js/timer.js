/* ═══ 2027 · Temporizador de movilidad (cálculo puro) ═══ */
function timeline(x){
  const out=[]; let t=0;
  (Array.isArray(x)?x:[x]).forEach(b=>(b.seq||[]).forEach(([label,sec,sided,desc])=>{
    (sided?["izq","dcha"]:[null]).forEach(side=>{ out.push({label,side,start:t,end:t+sec,desc:desc||""}); t+=sec; }); }));
  return out;
}
function stateAt(tl,el){
  const i=tl.findIndex(s=>el<s.end);
  return i<0?{i:tl.length-1,left:0,done:true}:{i,left:tl[i].end-el,done:false};
}
if(typeof module!=="undefined") module.exports={timeline,stateAt};
