/* ═══ 2027 · Estado, sincronización y pantallas ═══ */
const LS={get(k,d){ try{ const v=localStorage.getItem(k); return v==null?d:JSON.parse(v); }catch(e){ return d; } },
  set(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); return true; }catch(e){ toast("No queda espacio en el móvil: guarda una copia."); return false; } }};
let S27=Object.assign(emptyState(),LS.get("rs27-state",{})), META=Object.assign({rev:0,pushed:0,ver:0,at:""},LS.get("rs27-meta",{})), CFG=LS.get("rs27-cfg",{url:"",key:""});
if(META.ver&&!LS.get("rs27-state",null)) META={rev:0,pushed:0,ver:0,at:""};   // se perdió el estado: no fiarse de la meta
S27=clean27(S27);
let sync27={msg:"",remote:null,busy:false};
function touch27(){ META.rev++; LS.set("rs27-meta",META); queuePush(); }
function setState(s){ S27=s; LS.set("rs27-state",S27); touch27(); }
const cloudOn=()=>!!(CFG.url&&CFG.key);
async function api27(path,opt){
  const r=await fetch(CFG.url.replace(/\/+$/,"")+path,Object.assign({cache:"no-store",credentials:"omit"},opt||{},{headers:Object.assign({Authorization:"Bearer "+CFG.key},opt&&opt.body?{"Content-Type":"application/json"}:{})}));
  let j=null; try{ j=await r.json(); }catch(e){} return {status:r.status,ok:r.ok,j};
}
/* Lo que llega de una copia o del almacenamiento se limpia antes de usarse. */
function clean27(s){
  const D=/^\d{4}-\d\d-\d\d$/, o=emptyState(), z=s.adapt;
  Object.keys(s.marks||{}).forEach(k=>{ const a=/^\w+$/.test(k)&&Array.isArray(s.marks[k])?s.marks[k].filter(m=>m&&Number.isFinite(m.v)&&D.test(m.d)).map(m=>({v:m.v,d:m.d})):[]; if(a.length) o.marks[k]=a; });
  o.days=mergeDays(o,s.days||{}).days; o.man={};
  Object.keys(s.man||{}).forEach(d=>{ if(D.test(d)&&o.days[d]) o.man[d]=(s.man[d]||[]).filter(k=>HFIELDS.includes(k)); });
  if(z&&["rodilla","lumbar","hombro"].includes(z.zone)&&D.test(z.from)&&D.test(z.to)) o.adapt={zone:z.zone,from:z.from,to:z.to};
  if(s.deload&&D.test(s.deload.from)&&D.test(s.deload.to)) o.deload={from:s.deload.from,to:s.deload.to};
  return o;
}
function cleanLogs(l){ const o={}; Object.keys(l||{}).forEach(k=>{ const d=l[k]; if(!/^\d+-[A-Z]{3}$/.test(k)||!d||typeof d!=="object") return;
    if(!d.st||!/^(draft|sending|sent|error)$/.test(d.st.s)) return;
    if(d.logs&&(!Array.isArray(d.logs)||!d.logs.every(x=>x&&/^\w+$/.test(x.id)&&/^(single|rounds)$/.test(x.type)&&Array.isArray(x.mvs)))) return; o[k]=d; }); return o; }
const fullCopy=()=>({state:S27,done,rev:META.rev,logs:slimDrafts(true)});
let _pT=0;
function queuePush(){ if(!cloudOn()) return; clearTimeout(_pT); _pT=setTimeout(()=>pushBackup(),2500); }
async function pushBackup(force){
  if(!cloudOn()||(!force&&(META.pushed===META.rev||sync27.remote))) return;
  const rev=META.rev;
  try{ const r=await api27("/backup"+(force?"?force=1":""),{method:"PUT",body:exportAll(Object.assign(fullCopy(),{base:META.ver}))});
    if(r.ok){ META.pushed=rev; META.ver=(r.j&&r.j.ver)||META.ver+1; META.at=today(); LS.set("rs27-meta",META); sync27.remote=null; sync27.msg="Copia guardada en tu nube"; }
    else if(r.status===409){ sync27.remote="new"; sync27.msg="La copia de la nube no es la de este móvil. Elige en la portada con cuál te quedas."; }
    else sync27.msg="La copia no se guardó: "+((r.j&&r.j.error)||"HTTP "+r.status);
  }catch(e){ sync27.msg="Sin conexión con tu nube. Se reintentará."; }
  soft27();
}
async function pullDays(){
  if(!cloudOn()) return; const ds=Object.keys(S27.days).sort(), last=ds[ds.length-1];
  const from=last?addDays(last<today()?last:today(),-10):"2027-01-01";
  try{ const r=await api27("/days?from="+from);
    if(r.ok&&r.j&&r.j.days){ const inc=clone27(r.j.days); Object.keys(S27.man||{}).forEach(d=>{ if(inc[d]) S27.man[d].forEach(k=>delete inc[d][k]); });
      S27=mergeDays(S27,inc); LS.set("rs27-state",S27); const n=Object.keys(r.j.days).length; sync27.msg=n?"Salud al día · "+Object.keys(r.j.days).sort().pop():"Conectado, pero aún no ha llegado ningún dato de Salud."; }
    else sync27.msg=r.status===401?"Clave incorrecta.":"No se pudo leer Salud: "+((r.j&&r.j.error)||"HTTP "+r.status);
  }catch(e){ sync27.msg="Sin conexión con tu nube."; }
  soft27();
}
async function getRemote(){ const r=await api27("/backup"); if(r.status===404) return null; if(!r.ok) throw new Error((r.j&&r.j.error)||"HTTP "+r.status); return importAll(JSON.stringify(r.j)); }
function restore27(o){
  S27=clean27(o.state); done={}; Object.keys(o.done||{}).forEach(k=>{ if(/^\d+-[A-Z]{3}$/.test(k)) done[k]=1; }); drafts=cleanLogs(o.logs); saveDrafts(true);
  META.rev++; META.pushed=META.rev; if(o.ver) META.ver=o.ver; META.at=today();
  LS.set("rs27-state",S27); LS.set("rs27-done",done); LS.set("rs27-meta",META); sync27.remote=null;
}
async function startSync(){
  if(!cloudOn()) return;
  if(!META.ver){ try{ if(await getRemote()) sync27.remote="new"; }catch(e){} }
  await pullDays(); if(!sync27.remote) await pushBackup();
}
/* repinta portada, marcador o salud sin interrumpir a quien escribe */
function soft27(){ const a=document.activeElement; if(a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName)) return; if(["home","board","health"].includes(view.v)){ const y=window.scrollY; render(); window.scrollTo(0,y); } }

/* ── sesión resuelta: plan → adaptación → descarga → kilos ── */
function stateBW(iso){ const v=avg7(S27,"peso",addDays(iso,-1)); return v==null?S27:Object.assign({},S27,{marks:Object.assign({},S27.marks,{BW:[{v,d:"2000-01-01"}]})}); }
const nearMark=(f,date)=>(S27.marks[f]||[]).filter(m=>{ const n=daysBetween(date,m.d); return n>=-6&&n<78; })[0]||null   /* hasta el test del bloque siguiente */;
function sOf(n,day){
  const base=P[n].sessions.find(x=>x.day===day), date=dateOf(n,day), st=stateBW(date<today()?date:today());
  let s=applyAdapt(base,S27,date);
  if(S27.deload&&date>=S27.deload.from&&date<=S27.deload.to) s=applyDeload(s);
  if(s===base) s=clone27(base);
  s.date=date;
  s.blocks.forEach(b=>{
    if(b.auto){ const z=worstZones(S27); if(z){ b.seq=[].concat(...z.map(k=>ZONES27[k].seq)); b.n="Estiramiento largo · "+z.map(k=>ZONES27[k].n).join(" · "); b.t=b.seq.map(x=>`${x[0]} · ${mmss(x[1])}${x[2]?" por lado":""}`).join("\n"); } }
    const f=x=>resolve(x,st,date,/^TEST/.test(b.tag||"")).replace(/\b1 reps\b/g,"1 rep");
    b.t=f(b.t); if(b.bo) b.bo=b.bo.map(f); if(b.note) b.note=f(b.note);
    if(b.test){ const t=T27.find(x=>x.id===b.test); b.fields=t.fields; b.tk=t.kind; b.res=t.fields.map(x=>{ const m=nearMark(x,date); return m?m.v:null; }); }
  });
  return s;
}
const hash27=s=>{ let h=5381; for(let i=0;i<s.length;i++) h=((h*33)^s.charCodeAt(i))>>>0; return h.toString(36); };
const draftBody=d=>JSON.stringify([d.logs,d.note,d.warm,d.date]);
/* Un borrador sin tocar se rehace si cambian las cargas o el día; uno editado o enviado no se toca. */
function getDraft(n,day){
  const k=key(n,day), s=sOf(n,day), sig=hash27(JSON.stringify(s.blocks)); let d=drafts[k];
  const ok=d&&Array.isArray(d.logs), clean=ok&&d.st&&d.st.s==="draft"&&!d.rev&&d.h===hash27(draftBody(d));
  if(!ok||(clean&&(d.sig!==sig||d.made!==today()))){
    const p=d&&!ok?d:{}; d=drafts[k]={v:1,date:p.date||(Math.abs(daysBetween(s.date,today()))<=6?today():s.date),note:p.note||"",warm:false,logs:proposeLogs(s),st:p.st||{s:"draft",msg:""},rev:p.rev||0,sig,made:today()};
    if(p.sentRev!=null) d.sentRev=p.sentRev; if(s.adapted) d.note="Sesión adaptada ("+s.adapted+")"; d.h=hash27(draftBody(d));
  }
  return d;
}
/* Solo se guardan los borradores editados o enviados; los enviados de hace más de 3 semanas se quedan en su estado. */
function slimDrafts(copy){ const o={}; Object.keys(drafts).forEach(k=>{ const d=drafts[k]; if(!d) return;
    if(d.st&&d.st.s==="draft"&&!d.rev&&d.h&&d.h===hash27(draftBody(d))) return;
    const viejo=d.st&&d.st.s==="sent"&&d.date&&daysBetween(d.date,today())>21;
    if(copy||viejo){ o[k]=Object.assign({},d); delete o[k].payload; if(viejo&&d.logs) o[k].logs=d.logs.map(l=>Object.assign({},l,{rx:""})); } else o[k]=d; }); return o; }
/* El resultado de un test y su log van siempre juntos, aunque el log ya estuviera editado o enviado. */
function syncLog(n,day,s){
  const d=getDraft(n,day); let ch=false;
  s.blocks.filter(b=>b.test).forEach(b=>{ const l=d.logs.find(x=>x.tid===b.test); if(!l) return; const rm=/^\drm$/.test(b.tk), v=b.res[0];
    if(rm){ if(v==null) return; const kg=(fieldInfo(b.fields[0]).plus?"+":"")+fmtN(v), r=l.mvs[0].rows[0]; if(num(r.kg)!==v){ r.kg=kg; ch=true; } }
    else { const t=resText(b); if(t&&l.score!==t){ l.score=t; ch=true; } } });
  if(ch){ if(d.st.s==="sent") d.st={s:"draft",msg:""}; saveDrafts(true); }
  return ch;
}
/* Al aceptar: guarda lo escrito en «Resultado» y, si el kilo solo está en el log, también lo anota. */
function flushResults(n,day){
  const s=sOf(n,day), old=S27; let st=S27, k=0;
  try{ s.blocks.filter(b=>b.fields).forEach(b=>b.fields.forEach((f,j)=>{ const e=app.querySelector(`[data-rf="${f}"]`); let t=e?e.value.trim():"";
      if(!t&&/^\drm$/.test(b.tk)&&b.res[0]==null){ const l=getDraft(n,day).logs.find(x=>x.tid===b.test); if(l&&l.on) t=String(l.mvs[0].rows[0].kg||"").trim(); }
      if(!t||t===(b.res[j]==null?"":fmtVal(fieldInfo(f),b.res[j],true))) return; S27=st; st=saveField(f,t,s.date); k++; })); }
  catch(e){ S27=old; toast(e.message); return false; }
  S27=old; if(k){ setState(st); syncLog(n,day,sOf(n,day)); } return true;
}
function resText(b){ return (b.fields||[]).map((f,i)=>{ if(b.res[i]==null) return ""; const x=fieldInfo(f); return x.label+": "+fmtVal(x,b.res[i]); }).filter(Boolean).join(" · "); }
function testLog27(b,base){
  const name=headOf(b.n), rm={ "1rm":1,"3rm":3,"5rm":5 }[b.tk];
  if(rm){ const v=b.res&&b.res[0], kg=v==null?"":(fieldInfo(b.fields[0]).plus?"+":"")+fmtN(v);
    return [mkLog("single",name+` · ${rm}RM`,[{name,rows:[Object.assign(R0(),{lbl:rm+"RM",sets:"1",reps:String(rm),kg})]}],Object.assign({},base,{test:rm===1,cond:true,tid:b.test}))]; }
  return [mkLog("single",b.n,[{name,rows:[freeRow(b.t.split("\n").join(" · "))]}],Object.assign({},base,{cond:true,score:resText(b),tid:b.test}))];
}

/* ── piezas ── */
const DNAME={LUN:"Lunes",MAR:"Martes",MIE:"Miércoles",JUE:"Jueves",VIE:"Viernes",SAB:"Sábado",DOM:"Domingo"}, MES=["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];
const dstr=iso=>+iso.slice(8,10)+" "+MES[+iso.slice(5,7)-1];
const todayPos=()=>{ const t=today(), w=currentWeek(t), i=t<START27?0:t>dateOf(LASTW,"DOM")?6:daysBetween(dateOf(w,"LUN"),t); return {w,d:DAYS27[i]}; };
const box=(cls,html)=>`<div class="al ${cls}">${html}</div>`;
const ask=(m)=>{ try{ return confirm(m); }catch(e){ return true; } };
function bind(root,map){ root.querySelectorAll("[data-x]").forEach(e=>{ const f=map[e.dataset.x]; if(f) e.onclick=()=>f(e); }); }
function indRow(i){
  const c=current(i,S27), p=progress(i,S27), arrow=i.dir==="max"?"≤ ":"";
  const g=c.goal==null?(i.dir==="trend"?"tendencia":"tras 1.ª medida"):arrow+fmtVal(i,c.goal,true);
  const from=c.value==null&&i.start!=null?fmtVal(i,i.start)+(i.assumed?"*":""):fmtVal(i,c.value);
  const reached=c.value!=null&&c.goal!=null&&p>=1;
  return `<button class="ir ${c.value==null?"nd":""}" data-x="ind" data-id="${i.id}"><span class="il">${esc(i.label)}</span><span class="iv">${from}</span><span class="ig">${reached?"✓ ":""}${g}</span>
    <span class="ib"><i style="width:${Math.round(p*100)}%"></i></span></button>`;
}

/* ── portada ── */
function home(){
  tt.textContent="Rebuild Strong 2027"; back.style.display="none";
  const t=today(), pos=todayPos(), s=P[pos.w].sessions.find(x=>x.day===pos.d), pre=daysBetween(t,START27), pend=pending(S27,t);
  const nd=Object.keys(done).filter(k=>/^\d+-[A-Z]{3}$/.test(k)).length, tot=P.length*7;
  const over=t>dateOf(LASTW,"DOM");
  let h=`<h1>${over?"2027, completado":pre>0?"Empieza en "+pre+(pre===1?" día":" días"):"Semana "+pos.w}</h1><p class="sub">${esc(P[pos.w].blocklabel)}${pre>0?" · 11 de enero":""}</p>`;
  if(sync27.remote==="new") h+=box("w",`En tu nube hay una copia que no es la de este móvil. Hasta que elijas, este móvil no guarda copias.<div class="alb"><button class="chip on" data-x="rest">Usar la de la nube</button>${META.rev?`<button class="chip" data-x="force">Quedarme con la de este móvil</button>`:""}</div>`);
  if(dayAdvice(S27,t)==="suave"){ const d=S27.days[t]; h+=box("w",`<b>Hoy, suave.</b> ${d.fc>59?"FC en reposo "+fmtN(d.fc)+". ":""}${d.sueno!=null&&d.sueno<6?"Has dormido "+fmtN(d.sueno)+" h. ":""}Cambia la sesión por 40' de Bike Erg a 125–140 ppm o por movilidad.`); }
  const dl=S27.deload;
  if(dl&&t>=dl.from&&t<=dl.to) h+=box("w",`<b>Descarga activa</b> hasta el ${dstr(dl.to)}: 40 % menos de series.<div class="alb"><button class="chip" data-x="dlOff">Quitarla</button></div>`);
  else if(!(dl&&t<=addDays(dl.to,14))&&deloadSignal(S27,t)) h+=box("w",`<b>Llevas dos semanas acumulando fatiga</b> (HRV baja y FC alta). ¿Recorto un 40 % de las series durante 5 días?<div class="alb"><button class="chip on" data-x="dlOn">Sí, recortar</button></div>`);
  if(adaptOn(S27,t)) h+=box("w",`<b>Modo adaptación: ${S27.adapt.zone}</b>, hasta el ${dstr(S27.adapt.to)}.<div class="alb"><button class="chip" data-x="set">Cambiar</button></div>`);
  h+=`<div class="sec">${over?"Última sesión":pre>0?"Primera sesión":"Hoy"}</div><div class="card tap" data-x="today"><div class="dayrow"><div class="dcode">${pos.d}</div><div class="dmain"><div class="dname">${s.dayname} ${dstr(dateOf(pos.w,pos.d))} ${done[key(pos.w,pos.d)]?'<span class="chk">✓</span>':""}</div><div class="dfocus">${esc(s.focus)}</div></div><div class="dmeta"><div class="dmin">${s.total}'</div></div></div></div>`;
  if(pend.length) h+=`<div class="card tap" data-x="board"><div class="pad"><b>${pend.length} test${pend.length===1?"":"s"} sin resultado</b><div class="dfocus">${esc(pend.map(x=>x.label).join(" · "))}</div></div></div>`;
  h+=`<div class="tabs"><button class="btn" data-x="board">Marcador</button><button class="btn" data-x="health">Salud</button><button class="btn" data-x="set">Ajustes</button></div>
  <div class="sec">Tus 12 titulares</div><div class="card">${INDICATORS.filter(i=>i.star).map(indRow).join("")}</div>
  <div class="sec">Progreso · ${nd} de ${tot} sesiones</div><div class="track"><div class="seg" style="width:${nd/tot*100}%;background:var(--vo2)"></div></div>`;
  [0,1,2,3,4].forEach(b=>{ const ws=P.filter(w=>w.block===b); if(!ws.length) return;
    h+=`<div class="sec">${esc(ws[0].blocklabel)} · ${dstr(dateOf(ws[0].week,"LUN"))} – ${dstr(dateOf(ws[ws.length-1].week,"DOM"))}</div><div class="wgrid">`;
    ws.forEach(w=>{ const dn=w.sessions.filter(x=>done[key(w.week,x.day)]).length, rm=w.sessions.some(x=>x.blocks.some(y=>y.tag==="TEST"));
      h+=`<div class="wk ${dn===7?"done":""} ${w.week===pos.w&&pre<=0?"now":""}" data-x="week" data-w="${w.week}"><div class="bar b${b||2}"></div><div class="n">${w.week}</div><div class="b">${dn?dn+"/7":dstr(dateOf(w.week,"LUN"))}${rm?" ·RM":""}</div></div>`; });
    h+=`</div>`; });
  h+=`<div class="foot">2027 · Los kilos salen de tu última marca<br>* marca asumida, pendiente de test</div>`;
  app.innerHTML=h;
  bind(app,{today:()=>go({v:"sess",w:pos.w,d:pos.d}),board:()=>go({v:"board"}),health:()=>go({v:"health"}),set:()=>go({v:"set"}),week:e=>go({v:"week",w:+e.dataset.w}),ind:e=>go({v:"ind",id:e.dataset.id}),
    dlOn:()=>{ setState(Object.assign({},S27,{deload:{from:t,to:addDays(t,4)}})); render(); },dlOff:()=>{ setState(Object.assign({},S27,{deload:{from:dl.from,to:addDays(t,-1)}})); render(); },
    rest:async()=>{ try{ const o=await getRemote(); if(o&&ask("¿Sustituir los datos de este móvil por la copia de la nube?")){ restore27(o); toast("Copia restaurada"); render(); } }catch(e){ toast(e.message); } },
    force:()=>{ if(ask("La copia de la nube se sustituirá por la de este móvil. ¿Seguro?")){ sync27.remote=null; pushBackup(true); render(); } }});
  window.scrollTo(0,0);
}
/* ── semana ── */
function week(n){
  const w=P[n], pos=todayPos(); tt.textContent=`Semana ${n} · ${w.blocklabel}`; back.style.display="block";
  let h=`<h1>Semana ${n}</h1><p class="sub">${esc(w.blocklabel)} · ${dstr(dateOf(n,"LUN"))} – ${dstr(dateOf(n,"DOM"))}</p>`;
  w.sessions.forEach(b=>{ const s=sOf(n,b.day), d=done[key(n,s.day)], ts=s.blocks.filter(x=>x.test).map(x=>T27.find(t=>t.id===x.test).label);
    h+=`<div class="card tap ${pos.w===n&&pos.d===s.day?"nowc":""}" data-x="s" data-d="${s.day}"><div class="dayrow"><div class="dcode">${s.day}</div><div class="dmain"><div class="dname">${s.dayname} ${dstr(s.date)} ${d?'<span class="chk">✓</span>':""}</div>
      <div class="dfocus">${esc(s.focus)}</div>${ts.length?`<div class="tst">Test: ${esc(ts.join(" · "))}</div>`:""}${s.adapted?`<div class="tst">Adaptada: ${s.adapted}</div>`:""}</div>
      <div class="dmeta"><div class="dmin">${s.total}'</div><div class="dblk">${s.work} bloques</div></div></div></div>`; });
  if(P[n].cw===12){ const p=pending(S27,today()); if(p.length&&currentWeek(today())===n) h+=`<div class="sec">Repesca</div><div class="card"><div class="pad">Haz estos tests en lugar del bloque equivalente y anótalos en el Marcador:<br><b>${esc(p.map(x=>x.label).join(" · "))}</b></div></div>`;
    else h+=`<div class="sec">Repesca</div><div class="card"><div class="pad">Esta semana recoge los tests del bloque que se hayan quedado sin hacer.</div></div>`; }
  h+=`<div class="actions">${n>0?`<button class="btn" data-x="p">‹ Semana ${n-1}</button>`:""}${n<LASTW?`<button class="btn" data-x="n">Semana ${n+1} ›</button>`:""}</div>`;
  app.innerHTML=h;
  bind(app,{s:e=>go({v:"sess",w:n,d:e.dataset.d}),p:()=>go({v:"week",w:n-1}),n:()=>go({v:"week",w:n+1})}); window.scrollTo(0,0);
}
/* ── añadidos en la sesión ── */
function sessTop(s,n){
  let h=`<p class="sub sdate">${s.dayname}, ${dstr(s.date)} · semana ${n}</p>`;
  if(s.adapted) h+=box("w",`<b>Adaptada: ${s.adapted}.</b> El plan original no cambia. Si algo pasa de 3/10 de dolor, quítalo.${s.adapted==="rodilla"?" Si la bici molesta, haz el acondicionamiento en Ski Erg.":""}`);
  if(s.deload) h+=box("w","<b>Descarga:</b> 40 % menos de series.");
  if(s.date===today()&&dayAdvice(S27,s.date)==="suave") h+=box("w","<b>Hoy, suave.</b> Mejor 40' de Bike Erg a 125–140 ppm o movilidad.");
  if(s.day==="DOM"&&s.blocks.some(b=>b.seq)) h+=`<button class="btn pri tmb" data-tm="all">▶ Empezar temporizador</button>`;
  return h;
}
function sessBlock(b,i){
  let h="";
  if(b.fields){ h+=`<div class="rs"><div class="lcap">Resultado</div>`;
    b.fields.forEach((f,j)=>{ const x=fieldInfo(f), pv=lastV(S27,f), hint=x.unit==="time"||x.unit==="sec"?"m:ss":x.plus?"solo el lastre":x.u;
      h+=`<label class="rf"><span>${esc(b.fields.length>1?x.label:x.label)}</span><input class="li" data-rf="${f}" inputmode="${x.unit==="time"||x.unit==="sec"||x.neg?"text":"decimal"}" value="${b.res[j]==null?"":fmtVal(x,b.res[j],true)}" placeholder="${pv?"antes "+fmtVal(x,pv.v,true):hint}"><em>${hint}</em></label>`; });
    h+=`<button class="btn pri" data-rs="${i}">Guardar resultado</button></div>`; }
  if(b.seq) h+=`<div class="lbtns tmr"><button class="chip" data-tm="${i}">▶ Temporizador</button></div>`;
  return h;
}
function checkVal(f,text){
  const x=fieldInfo(f), v=parseMark(text,x.unit==="num"&&!x.neg?"num":x.unit); if(v==null||(v<0&&!x.neg)) throw new Error(`${x.label}: «${text}» no es válido. ${x.unit==="time"||x.unit==="sec"?"Escríbelo como 7:20.":"Escribe un número, por ejemplo 82,5."}`);
  const i=INDICATORS.find(q=>q.id===f.replace(/_[ID]$/,"")), ref=anchor(S27,f,"2099-01-01")||(i&&i.start), k=x.unit==="kg"?[.6,1.35]:[.4,2.5];
  if(ref>0&&!x.neg&&(v>ref*k[1]||v<ref*k[0])&&!ask(`${x.label}: ${fmtVal(x,v)} queda lejos de tu dato anterior (${fmtVal(x,ref)}). ¿Es correcto?`)) throw new Error("No se ha guardado.");
  return v;
}
function saveField(f,text,date,exact){
  const v=checkVal(f,text);
  const old=exact?null:nearMark(f,date), t=today(), gap=daysBetween(date,t), d=exact?date:old?old.d:gap<78?t:date;
  return addMark(S27,f,v,d);
}
function bindSess(n,day,s){
  app.querySelectorAll("[data-rs]").forEach(e=>e.onclick=()=>{ const b=s.blocks[+e.dataset.rs]; let k=0;
    try{ const old=S27; let st=S27;
      b.fields.forEach(f=>{ const t=app.querySelector(`[data-rf="${f}"]`).value.trim(); if(!t) return; st=saveField(f,t,s.date); S27=st; k++; }); S27=old;
      if(!k) return toast("Escribe el resultado primero.");
      setState(st); const was=getDraft(n,day).st.s=="sent", up=syncLog(n,day,sOf(n,day)); toast(was&&up?"Guardado. El log ha cambiado: vuelve a aceptarlo para corregir BTWB.":"Guardado. Las próximas cargas ya salen de aquí."); const y=window.scrollY; sess(n,day); window.scrollTo(0,y);
    }catch(err){ S27=LS.get("rs27-state",S27); toast(err.message); } });
  app.querySelectorAll("[data-tm]").forEach(e=>e.onclick=()=>go({v:"tm",w:n,d:day,b:e.dataset.tm}));
}
/* ── marcador ── */
function board(){
  tt.textContent="Marcador"; back.style.display="block"; const p=pending(S27,today()), nx=nextTests();
  let h=`<h1>Marcador</h1><p class="sub">Dato actual y objetivo de diciembre. Toca cualquiera para ver su historial o corregirlo.</p>`;
  if(p.length) h+=`<div class="sec">Tests sin resultado</div><div class="card">${p.map(t=>`<button class="ir2" data-x="go" data-w="${currentWeek(t.date)}" data-d="${t.day}"><span>${esc(t.label)}</span><em>${dstr(t.date)}</em></button>`).join("")}</div>`;
  h+=`<div class="sec">Próximos tests</div><div class="card">${nx.map(t=>`<button class="ir2" data-x="go" data-w="${t.w}" data-d="${t.day}"><span>${esc(t.label)}</span><em>${dstr(t.date)}</em></button>`).join("")||'<div class="pad">No quedan tests este año.</div>'}</div>
  <div class="sec">12 titulares</div><div class="card">${INDICATORS.filter(i=>i.star).map(indRow).join("")}</div>`;
  PILLARS.forEach(q=>{ const a=INDICATORS.filter(i=>i.pillar===q&&!i.star); h+=`<details class="card"><summary>${q}<em>${a.length}</em></summary>${a.map(indRow).join("")}</details>`; });
  app.innerHTML=h; bind(app,{ind:e=>go({v:"ind",id:e.dataset.id}),go:e=>go({v:"sess",w:+e.dataset.w,d:e.dataset.d})}); window.scrollTo(0,0);
}
function nextTests(){ const t=today(), out=[]; T27.forEach(x=>schedule(x.id).forEach((d,c)=>{ if(d>=t) out.push(Object.assign({date:d,w:c*12+x.cw},x)); })); return out.sort((a,b)=>a.date<b.date?-1:1).slice(0,4); }
function spark(a){ if(a.length<2) return ""; const vs=a.map(m=>m.v), lo=Math.min(...vs), hi=Math.max(...vs), W=300,H=70, x=i=>8+i*(W-16)/(a.length-1), y=v=>H-10-(hi===lo?.5:(v-lo)/(hi-lo))*(H-20);
  return `<svg class="spk" viewBox="0 0 ${W} ${H}" role="img" aria-label="Evolución"><polyline points="${a.map((m,i)=>x(i)+","+y(m.v)).join(" ")}" fill="none" stroke="var(--green)" stroke-width="2"/>${a.map((m,i)=>`<circle cx="${x(i)}" cy="${y(m.v)}" r="3" fill="var(--pink)"/>`).join("")}</svg>`; }
function indView(id){
  const i=INDICATORS.find(x=>x.id===id); tt.textContent=i.label; back.style.display="block"; const c=current(i,S27);
  const fs=i.sides?[id+"_I",id+"_D"]:i.calc==="qsym"?["QUAD_I","QUAD_D"]:i.calc||i.wk||i.mo?[]:[id], dif=fs.length===1?vsPrevious(id,S27):null;
  const src=i.wk?"Media de los últimos 7 días. Llega desde Salud.":i.mo?"Media del mes, con 8 lecturas como mínimo.":i.calc==="vo2"?"Calculado con tu remo de 2.000 m y tu peso.":i.calc==="imc"?"Calculado con tu peso medio y 193 cm.":i.calc==="vshape"?"Hombros dividido entre cintura.":i.sides?"Cuenta el peor lado.":"";
  let h=`<h1>${esc(i.label)}</h1><p class="sub">${c.value!=null?`Ahora <b>${fmtVal(i,c.value)}</b>${c.sides?` (izq ${fmtVal(i,c.sides[0],true)} · dcha ${fmtVal(i,c.sides[1],true)})`:""}`:"Sin medir en 2027"}${c.goal!=null?` · objetivo ${i.dir==="max"?"≤ ":""}${fmtVal(i,c.goal)}`:""}${dif!=null?`<br>${dif>0?"+":""}${i.unit==="time"?fmtN(dif)+" s":fmtN(dif)} respecto al test anterior`:""}${i.start!=null?`<br>Punto de partida: ${fmtVal(i,i.start)}${i.assumed?" (asumido)":""}`:""}${src?"<br>"+src:""}</p>`;
  if(i.wk||i.mo){ const f=i.wk||i.mo, ds=Object.keys(S27.days).filter(d=>S27.days[d][f]!=null).sort().slice(-60).map(d=>({d,v:S27.days[d][f]})); h+=`<div class="card">${spark(ds)||'<div class="pad">Todavía no hay suficientes datos.</div>'}</div><button class="btn" data-x="health">Abrir Salud</button>`; }
  fs.forEach(f=>{ const x=fieldInfo(f), a=S27.marks[f]||[];
    h+=`<div class="sec">${esc(x.label)}</div><div class="card">${spark(a)}${a.map((m,j)=>`<div class="hr"><span>${dstr(m.d)} ${m.d.slice(0,4)}</span><input class="li" data-e="${f}" data-j="${j}" value="${fmtVal(x,m.v,true)}" aria-label="Marca"><button class="chip" data-x="ed" data-f="${f}" data-j="${j}">Guardar</button><button class="rx" data-x="del" data-f="${f}" data-j="${j}" aria-label="Borrar marca">×</button></div>`).slice().reverse().join("")||'<div class="pad">Sin marcas en 2027.</div>'}
      <div class="hr"><input type="date" class="li" data-nd="${f}" value="${today()}" aria-label="Fecha"><input class="li" data-nv="${f}" placeholder="${x.unit==="time"||x.unit==="sec"?"m:ss":x.u||"valor"}" aria-label="Valor"><button class="chip on" data-x="add" data-f="${f}">Añadir</button></div></div>`; });
  app.innerHTML=h;
  const again=()=>indView(id);
  bind(app,{health:()=>go({v:"health"}),
    ed:e=>{ const f=e.dataset.f,j=+e.dataset.j,v0=app.querySelector(`[data-e="${f}"][data-j="${j}"]`).value; let v; try{ v=checkVal(f,v0); }catch(err){ return toast(err.message); } setState(editMark(S27,f,j,v)); toast("Corregido. Las cargas ya usan este valor."); again(); },
    del:e=>{ if(ask("¿Borrar esta marca?")){ setState(editMark(S27,e.dataset.f,+e.dataset.j,null)); again(); } },
    add:e=>{ const f=e.dataset.f; try{ setState(saveField(f,app.querySelector(`[data-nv="${f}"]`).value,app.querySelector(`[data-nd="${f}"]`).value||today(),true)); again(); }catch(err){ toast(err.message); } }});
  window.scrollTo(0,0);
}
/* ── salud ── */
const HITOS=[["2027-04-11",94,85],["2027-07-04",95,86],["2027-09-26",96,86.7],["2027-12-19",97,87.5]];
function healthView(){
  tt.textContent="Salud"; back.style.display="block"; const t=today(), d=S27.days[t]||{}, ds=Object.keys(S27.days).sort().reverse().slice(0,14), hit=HITOS.find(x=>x[0]>=t)||HITOS[3];
  const w=avg7(S27,"peso",t), g=monthly(S27,"grasa",t.slice(0,7)), W=(S27.marks.WAIST||[]).slice(-1)[0];
  let h=`<h1>Salud</h1><p class="sub">Próximo hito, ${dstr(hit[0])}: <b>${fmtN(hit[1])} kg</b>, ${fmtN(hit[2])} kg de masa magra y menos del 10 % de grasa.${w!=null?`<br>Ahora: ${fmtN(w)} kg de media semanal.`:""}${g!=null?` Grasa del mes: ${fmtN(g)} %.`:""}</p>`;
  if(g!=null&&g>=10) h+=box("w","<b>Grasa en el 10 % o más:</b> −200 kcal al día hasta volver.");
  h+=box("",`<b>Cada 4 semanas:</b> si el peso va por debajo del hito, +150 kcal al día. Si la grasa llega al 10 % o la cintura sube 1 cm en el mes, −200. Proteína: 170–210 g al día.`);
  h+=`<div class="sec">Cada semana y cada mes</div><div class="card">${["WAIST","SHLD","CHEST","ARM","THIGH"].map(id=>indRow(INDICATORS.find(i=>i.id===id))).join("")}</div>
  <div class="sec">Escribir a mano</div><div class="card pad"><input type="date" class="li" id="hd" value="${t}" aria-label="Fecha"><div class="lf hf">${HFIELDS.map(k=>`<label><span class="lcap">${HLABEL[k]}</span><input class="li" data-h="${k}" inputmode="decimal" value="${d[k]!=null?fmtN(d[k]):""}"></label>`).join("")}</div><button class="btn pri" data-x="save">Guardar día</button></div>
  <div class="sec">Últimos días</div><div class="card hs"><table><tr><th></th><th>FC</th><th>HRV</th><th>Sueño</th><th>Peso</th><th>Magra</th><th>Grasa</th></tr>${ds.map(x=>{ const o=S27.days[x], q=k=>o[k]==null?"·":fmtN(o[k]); return `<tr><td>${dstr(x)}</td><td>${q("fc")}</td><td>${q("hrv")}</td><td>${q("sueno")}</td><td>${q("peso")}</td><td>${q("magra")}</td><td>${q("grasa")}</td></tr>`; }).join("")||'<tr><td colspan="7">Aún no hay datos.</td></tr>'}</table></div>
  <p class="sub">${cloudOn()?esc(sync27.msg||"Conectado a tu nube."):"Sin conexión automática todavía. Se configura en Ajustes."}</p>
  <div class="actions"><button class="btn" data-x="set">Ajustes</button>${cloudOn()?`<button class="btn pri" data-x="sync">Actualizar</button>`:""}</div>`;
  app.innerHTML=h;
  document.getElementById("hd").onchange=e=>{ const o=S27.days[e.target.value]||{}; app.querySelectorAll("[data-h]").forEach(i=>i.value=o[i.dataset.h]!=null?fmtN(o[i.dataset.h]):""); };
  bind(app,{ind:e=>go({v:"ind",id:e.dataset.id}),set:()=>go({v:"set"}),sync:()=>{ toast("Actualizando…"); pullDays(); },
    save:()=>{ const r=importHealth([document.getElementById("hd").value].concat([...app.querySelectorAll("[data-h]")].map(i=>i.value.trim())).join(";"),S27); if(r.errors.length) return toast(r.errors[0]); if(!r.added) return toast("Escribe al menos un dato."); setState(r.state); toast("Día guardado"); healthView(); }});
  window.scrollTo(0,0);
}
/* ── ajustes ── */
function settings(){
  tt.textContent="Ajustes"; back.style.display="block"; const a=S27.adapt, t=today(), on=a&&a.to>=t;
  let h=`<h1>Ajustes</h1><div class="sec">Modo adaptación</div><div class="card pad"><p class="p0">Cambia solo los ejercicios afectados durante unos días. El plan y tus marcas no se tocan.</p>
    ${on?`<p><b>Activo: ${a.zone}</b>, del ${dstr(a.from)} al ${dstr(a.to)}.</p><button class="btn" data-x="off">Desactivar</button>`:`<div class="lbtns zn">${["rodilla","lumbar","hombro"].map((z,i)=>`<button class="chip ${i?"":"on"}" data-z="${z}">${z[0].toUpperCase()+z.slice(1)}</button>`).join("")}</div>
    <div class="lf"><label><span class="lcap">Desde</span><input type="date" class="li" id="af" value="${t<START27?START27:t}"></label><label><span class="lcap">Hasta</span><input type="date" class="li" id="at" value="${addDays(t<START27?START27:t,6)}"></label></div><button class="btn pri" data-x="on">Activar</button>
    <p class="p1">Úsalo si el dolor pasa de 3/10 o empeora a la mañana siguiente. Si la zona se bloquea, falla o se inflama, ve al fisio antes de seguir cargándola.</p>`}</div>
  <div class="sec">Salud automática y copia</div><div class="card pad"><label><span class="lcap">Dirección de tu Worker</span><input class="li" id="cu" type="url" autocapitalize="off" autocorrect="off" spellcheck="false" value="${escA(CFG.url)}" placeholder="https://…workers.dev"></label>
    <label><span class="lcap">Clave</span><input class="li" id="ck" type="password" autocomplete="off" placeholder="${CFG.key?"guardada en este móvil":"la que pusiste en Cloudflare"}"></label><button class="btn pri" data-x="con">${cloudOn()?"Guardar y probar":"Conectar"}</button>
    <p class="p1">${cloudOn()?esc(sync27.msg||"Conectado."):"La clave se queda en este móvil: no viaja en las copias ni en el código."}${META.at?`<br>Última copia: ${dstr(META.at)}.`:""}</p>${cloudOn()?`<div class="lbtns"><button class="chip" data-x="rem">Restaurar desde la nube</button><button class="chip" data-x="dis">Desconectar</button></div>`:""}</div>
  <div class="sec">Copia a mano</div><div class="card pad"><div class="lbtns"><button class="chip on" data-x="exp">Copiar todo</button><button class="chip" data-x="dl">Descargar archivo</button></div>
    <textarea class="li" id="im" rows="3" placeholder="Pega aquí una copia para recuperarla"></textarea><button class="btn" data-x="imp">Recuperar esta copia</button></div>`;
  app.innerHTML=h; let zone="rodilla";
  app.querySelectorAll("[data-z]").forEach(e=>e.onclick=()=>{ zone=e.dataset.z; app.querySelectorAll("[data-z]").forEach(x=>x.classList.toggle("on",x===e)); });
  const v=id=>document.getElementById(id).value;
  bind(app,{on:()=>{ if(!v("af")||!v("at")||v("at")<v("af")) return toast("Revisa las fechas."); setState(setAdapt(S27,zone,v("af"),v("at"))); toast("Modo adaptación activo"); settings(); },off:()=>{ setState(clearAdapt(S27)); toast("Vuelves al plan original"); settings(); },
    con:async()=>{ const u=v("cu").trim(), k=v("ck").trim()||CFG.key; if(!/^https:\/\/[^\s]+$/.test(u)||!k) return toast("Faltan la dirección (https) o la clave."); CFG={url:u,key:k}; LS.set("rs27-cfg",CFG); toast("Probando…"); await startSync(); toast(sync27.msg||"Conectado"); if(view.v==="set") sync27.remote?go({v:"home"}):settings(); },
    dis:()=>{ CFG={url:"",key:""}; LS.set("rs27-cfg",CFG); sync27={msg:"",remote:null}; settings(); },
    rem:async()=>{ try{ const o=await getRemote(); if(!o) return toast("No hay copia en la nube."); if(ask("¿Sustituir los datos de este móvil por la copia de la nube?")){ restore27(o); toast("Copia restaurada"); go({v:"home"}); } }catch(e){ toast(e.message); } },
    exp:()=>copyText(exportAll(fullCopy())).then(()=>toast("Copiado. Pégalo en Notas."),()=>toast("No se pudo copiar.")),
    dl:()=>{ const l=document.createElement("a"); l.href=URL.createObjectURL(new Blob([exportAll(fullCopy())],{type:"application/json"})); l.download="rebuild-strong-2027-copia-"+today()+".json"; l.click(); },
    imp:()=>{ try{ const o=importAll(v("im")); if(ask("¿Sustituir los datos de este móvil por esta copia?")){ const r=Math.max(META.rev,o.rev||0)+1; restore27(o); META.rev=r; META.pushed=0; LS.set("rs27-meta",META); queuePush(); toast("Copia recuperada"); go({v:"home"}); } }catch(e){ toast(e.message); } }});
  window.scrollTo(0,0);
}
/* ── temporizador ── */
const TM={id:"",t0:0,acc:0,run:false,iv:0,ctx:null,lock:null,last:-1,tl:[]};
const tmEl=()=>TM.acc+(TM.run?(Date.now()-TM.t0)/1000:0);
function beep(f,d){ try{ if(!TM.ctx) return; const o=TM.ctx.createOscillator(), g=TM.ctx.createGain(); o.frequency.value=f; g.gain.setValueAtTime(.25,TM.ctx.currentTime); g.gain.exponentialRampToValueAtTime(.001,TM.ctx.currentTime+d); o.connect(g).connect(TM.ctx.destination); o.start(); o.stop(TM.ctx.currentTime+d); }catch(e){} }
async function wake(on){ try{ if(on&&navigator.wakeLock) TM.lock=await navigator.wakeLock.request("screen"); else if(TM.lock){ TM.lock.release(); TM.lock=null; } }catch(e){} }
function tmStop(){ clearInterval(TM.iv); TM.iv=0; if(TM.run){ TM.acc=tmEl(); TM.run=false; } wake(false); }
function timerView(v){
  const s=sOf(v.w,v.d), id=[v.w,v.d,v.b].join("-"); tt.textContent="Temporizador"; back.style.display="block";
  if(TM.id!==id){ tmStop(); Object.assign(TM,{id,acc:0,run:false,last:-1,tl:timeline(v.b==="all"?s.blocks:s.blocks[+v.b])}); }
  app.innerHTML=`<div class="tm"><div class="tms" id="ts"></div><h1 id="tn"></h1><div class="tmc" id="tc"></div><p class="sub" id="td"></p><p class="sub" id="tx"></p><div class="track"><div class="seg" id="tp" style="background:var(--green)"></div></div>
    <div class="actions"><button class="btn" id="tb">‹ Anterior</button><button class="btn pri" id="tg"></button><button class="btn" id="tf">Siguiente ›</button></div></div>`;
  const $=i=>document.getElementById(i), draw=()=>{ if(view.v!=="tm"||!$("tc")) return tmStop();
    const e=tmEl(), st=stateAt(TM.tl,e), x=TM.tl[st.i], tot=TM.tl[TM.tl.length-1].end;
    if(TM.run&&TM.last!==st.i&&TM.last>=0&&!st.done){ beep(880,.35); if(navigator.vibrate) navigator.vibrate(120); } TM.last=st.i;
    $("ts").textContent=st.done?"":x.side?"Lado "+(x.side==="izq"?"izquierdo":"derecho"):"\u00a0"; $("tn").textContent=st.done?"Hecho":x.label; $("tc").textContent=st.done?"0:00":mmss(Math.ceil(st.left)); $("td").textContent=st.done?"":x.desc;
    const nx=TM.tl[st.i+1]; $("tx").textContent=st.done||!nx?"":"Después: "+nx.label+(nx.side?" ("+nx.side+")":""); $("tp").style.width=Math.min(100,e/tot*100)+"%"; $("tg").textContent=st.done?"Repetir":TM.run?"Pausa":e>0?"Seguir":"Empezar";
    if(st.done&&TM.run){ TM.run=false; TM.acc=tot; clearInterval(TM.iv); beep(660,.9); wake(false); } };
  $("tg").onclick=()=>{ if(stateAt(TM.tl,tmEl()).done){ TM.acc=0; TM.last=-1; }
    if(TM.run){ tmStop(); } else { try{ TM.ctx=TM.ctx||new (window.AudioContext||window.webkitAudioContext)(); TM.ctx.resume(); }catch(e){} TM.t0=Date.now(); TM.run=true; beep(880,.2); wake(true); clearInterval(TM.iv); TM.iv=setInterval(draw,250); } draw(); };
  const jump=k=>{ const st=stateAt(TM.tl,tmEl()), i=Math.max(0,Math.min(TM.tl.length-1,st.i+k)); TM.acc=TM.tl[i].start; TM.t0=Date.now(); TM.last=i; draw(); };
  $("tb").onclick=()=>jump(-1); $("tf").onclick=()=>jump(1);
  if(TM.run){ clearInterval(TM.iv); TM.iv=setInterval(draw,250); } draw(); window.scrollTo(0,0);
}
document.addEventListener("visibilitychange",()=>{ if(!document.hidden){ if(TM.run) wake(true); if(_day27!==today()){ _day27=today(); soft27(); } if(cloudOn()){ if(view.v==="home") pullDays(); pushBackup(); } } });
let _day27=today();
const VIEWS27={home,week:v=>week(v.w),sess:v=>sess(v.w,v.d),board,health:healthView,set:settings,ind:v=>indView(v.id),tm:timerView};
Object.assign(RebuildStrong,{state:()=>S27,sOf,currentWeek,progress});
