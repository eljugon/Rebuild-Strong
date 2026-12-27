/* ═══ 2027 · Modo adaptación y descarga: capas sobre el plan, nunca lo modifican ═══ */
const ZONE_BAD={
  rodilla:/squat|sentadilla|zancada|step-?up|step-over|box|salto|jump|wall ball|snatch|clean|thruster|burpee|carrera|split|comba|devil|sled|cuádriceps/i,
  lumbar:/deadlift|peso muerto|pendlay|clean|snatch|swing|squat|good morning|devil|slam|windmill|saco|sorensen/i,
  hombro:/strict press|push press|dominada|snatch|clean|jerk|en pino|pino contra|toes|t2b|thruster|wall ball|burpee|overhead|colgado|fondo|devil|windmill|turkish|lanzamiento|pases|slam|pica|jalón|pullover|ring rows|remo en anillas|bench|banca|flexion|empuje/i};
const ZONE_ALT={
  rodilla:{squat:["Hip thrust con barra","4×8 a RIR 2 · 2:00 de descanso"],oly:["Tirón de cargada desde bloques","4×3 con carga cómoda · 2:00 de descanso"],jump:["Pase de pecho con balón medicinal","4×4 pases a la pared con 6 kg · 45\" entre series"],line:["Hip thrust con mancuerna","10–12 a RIR 2"]},
  lumbar:{hinge:["Hip thrust con barra","4×8 a RIR 2 · 2:00 de descanso"],squat:["Prensa a 45°","4×8 a RIR 2 · 2:00 de descanso"],oly:["Remo con apoyo de pecho","4×8 a RIR 2 · 2:00 de descanso"],line:["Remo con apoyo de pecho","10–12 a RIR 2"],sq:["Prensa a 45°","8–10 a RIR 2"]},
  hombro:{vpush:["Press inclinado neutro con mancuernas","4×8 a RIR 2 · 2:00 de descanso"],vpull:["Remo con apoyo de pecho","4×8 a RIR 2 · 2:00 de descanso"],hpull:["Remo con apoyo de pecho","4×8 a RIR 2 · 2:00 de descanso"],oly:["Tirón de fuerza desde bloques","4×3 con carga cómoda · 2:00 de descanso"],jump:["Salto al cajón","4×3 saltos al cajón · 45\" entre series"],line:["Press inclinado neutro con mancuernas","10–12 a RIR 2"],pull:["Remo con apoyo de pecho","10–12 a RIR 2"]}};
const ZONE_WOD={
  rodilla:{wod:"10 calorías Ski Erg\n10 flexiones\n12 remos en anillas",home:"10 flexiones\n20 puentes de glúteo\n20 dead bugs"},
  lumbar:{wod:"12 calorías bici\n10 flexiones\n12 dead bugs",home:"10 flexiones\n20 puentes de glúteo\n12 dead bugs"},
  hombro:{wod:"12 calorías Bike Erg\n12 zancadas sin peso\n15 sit-ups",home:"20 air squats\n20 zancadas alternas\n20 sit-ups"}};
const HOME_ALT={rodilla:"Puente de glúteo a una pierna · 12+12",lumbar:"Puente de glúteo a una pierna · 12+12",hombro:"Puente de glúteo a una pierna · 12+12"};
const cp=o=>JSON.parse(JSON.stringify(o));
function setAdapt(state,zone,from,to){ const s=cp(state); s.adapt={zone,from,to}; return s; }
function clearAdapt(state){ const s=cp(state); s.adapt=null; return s; }
const adaptOn=(state,iso)=>!!(state.adapt&&iso>=state.adapt.from&&iso<=state.adapt.to);
const marksFrom=s=>s.blocks.filter(b=>b.test).map(b=>b.test);

function applyAdapt(session,state,iso){
  if(!adaptOn(state,iso)) return session;
  const z=state.adapt.zone, bad=ZONE_BAD[z], alt=ZONE_ALT[z], s=cp(session); let ch=false;
  s.blocks.forEach(b=>{
    if(["warmup","mob","yoga"].includes(b.kind)) return;
    if(b.kind==="cond"){                                // con dolor no hay tests máximos; el remo pasa a bici si molesta lumbar u hombro
      if(b.test&&b.test!=="Z2"){ ch=true; delete b.test; b.sys="co"; b.tag="ADAPTADO"; b.n="Bike Erg suave"; b.t=(b.min-4)+"' de Bike Erg a 125–140 ppm"; b.note="El test pasa a la repesca."; }
      else if(z!=="rodilla"&&/remo/i.test(b.n+b.t)){ ch=true; b.n=b.n.replace(/Remo/g,"Bike Erg"); b.t=b.t.replace(/Remo al 90–95% de tu mejor minuto/g,"Bike Erg fuerte").replace(/Remo/g,"Bike Erg"); }
      return; }
    if(b.bo) b.bo=b.bo.map(x=>x.replace(/ · tras cada serie.*$/,""));
    const maxPull=z==="hombro"&&b.test&&/^[hv]p(ush|ull)$/.test(b.pattern);
    if(!maxPull&&!bad.test([b.n,b.t].concat(b.bo||[]).join("\n"))) return;
    ch=true; b.tag="ADAPTADO"; b.note="Sesión adaptada ("+z+"). Rango cómodo, sin dolor por encima de 3/10.";
    if(b.kind==="wod"||b.kind==="home"){ const m=b.min-(b.kind==="home"?5:4); b.n=(b.kind==="home"?"WOD en casa":"WOD")+" · AMRAP "+m+"'"; b.t=ZONE_WOD[z][b.kind]; return; }
    if(/^\s*[A-Z]\)/m.test(b.t)){                       // superseries: solo cambian las líneas afectadas
      const names=[], keepA=!bad.test((b.t.match(/^\s*A\)(.*)$/m)||["",""])[1]), home=/casa/i.test(b.n);
      let drop=false;
      b.t=b.t.split("\n").map(l=>{ if(/^\s+\d+×/.test(l)) return drop?null:l; drop=false; const m=l.match(/^(\s*)([A-Z])\)\s*(.+)$/);
        if(!m) return /^FASE/.test(l)?l.replace(/ · (el front squat|en dos barras|back-off del).*$/,"").replace(/^FASE 1 · alternando.*/,"FASE 1 · alternando"):l;
        let nm=m[3].split(" · ")[0], r=l;
        if(bad.test(m[3])){ drop=true; const pull=/dominada|pendlay|toes|remo|ring|jalón|pullover|colgado/i.test(m[3]), sq=/squat|sentadilla/i.test(m[3]);
          const a=home?HOME_ALT[z].split(" · "):(z==="hombro"&&pull?alt.pull:z==="lumbar"&&sq?alt.sq:alt.line); nm=a[0]; r=m[1]+m[2]+") "+a[0]+" · "+a[1]; }
        if(!names.includes(nm)) names.push(nm); return r; }).filter(l=>l!=null).join("\n");
      if(!keepA) delete b.bo;
      b.n=(home?"Fuerza en casa · ":"Superserie · ")+names.join(" ⇄ "); return;
    }
    const a=alt[b.pattern]||(/oly/.test(b.pattern)?alt.oly:/jump|throw/.test(b.pattern)&&alt.jump)||[alt.line[0],"3×"+alt.line[1]+" · 1:30 de descanso"];
    b.n=a[0]; b.t=a[1]; delete b.bo; delete b.test; if(b.kind==="oly") b.kind="str";
  });
  if(ch) s.adapted=z;
  return s;
}
/* −40 % de series durante la descarga. No toca tests, acondicionamiento ni movilidad. */
function applyDeload(session){
  const s=cp(session), cut=n=>Math.max(1,Math.round(n*.6));
  s.blocks.forEach(b=>{ if(!["main","ss","oly","str"].includes(b.kind)||b.test) return; let saved=0;
    b.t=b.t.replace(/(\d+) rondas/,(_,n)=>{ saved+=(n-cut(+n))*3; return cut(+n)+" rondas"; }).replace(/(\d+) series de \(/,(_,n)=>{ saved+=(n-cut(+n))*2; return cut(+n)+" series de ("; }).replace(/(Front Squat · )(\d+)×/,(_,a,n)=>a+cut(+n)+"×");
    if(b.bo) b.bo=b.bo.map(x=>x.replace(/: (\d+)×/,(_,n)=>{ saved+=(n-cut(+n))*3; return ": "+cut(+n)+"×"; }));
    b.min=Math.max(5,b.min-saved); });
  s.total=s.blocks.reduce((a,b)=>a+b.min,0); s.deload=true; return s;
}
if(typeof module!=="undefined") module.exports={setAdapt,clearAdapt,adaptOn,applyAdapt,applyDeload,marksFrom};
