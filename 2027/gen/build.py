"""Une base v18 + datos + módulos → 2027/index.html. Cada sustitución se comprueba antes."""
import json, pathlib, re, sys
R = pathlib.Path(__file__).resolve().parents[1]
sys.path.insert(0, str(R / 'gen'))
from sessions import build_year
from plan import TESTS
import pools


def main():
    s = (R / 'base.html').read_text()

    def r(a, b, n=1):
        nonlocal s
        assert s.count(a) == n, (s.count(a), a)
        s = s.replace(a, b)

    Y = build_year()
    for w in Y:
        for x in w['sessions']:
            for b in x['blocks']:
                for k in ('sets', 'lifts', 'pats'): b.pop(k, None)
    t27 = [dict(id=t.id, day=t.day, label=t.label, kind=t.kind, fields=t.fields, cw=cw) for cw, ts in TESTS.items() for t in ts]
    (R / 'js/t27.json').write_text(json.dumps(t27, ensure_ascii=False))
    zones = {k: dict(n=n, seq=[list(x) for x in p]) for k, (n, p) in pools.ZONES.items()}
    dump = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
    js = lambda f: re.sub(r'^if\(typeof module!=="undefined"\).*$', '', (R / 'js' / f).read_text(), flags=re.M)

    m = re.search(r"const P = (\[.*?\]);\n", s, re.S); assert m
    lib = "\n".join(js(f) for f in ('loads.js', 'health.js', 'board.js', 'timer.js', 'adapt.js'))
    s = s[:m.start()] + "const P = " + dump(Y) + ";\nconst T27 = " + dump(t27) + ";\nconst ZONES27 = " + dump(zones) + ";\nconst H27 = {avg7:(...a)=>avg7(...a),monthly:(...a)=>monthly(...a)};\n" + lib + s[m.end():]

    # identidad y rutas
    r('content="12W v18"', 'content="RS 2027"'); r('<title>Programa 12 Semanas · v18</title>', '<title>Rebuild Strong 2027</title>')
    r('id="tt">Programa 12 Semanas<', 'id="tt">Rebuild Strong 2027<'); r('<div class="ver">v18</div>', '<div class="ver">27</div>')
    s = s.replace('href="icons/', 'href="../icons/'); s = s.replace('url(fonts/', 'url(../fonts/')
    r('name:"Programa 12 Semanas v18",short_name:"12W v18"', 'name:"Rebuild Strong 2027",short_name:"RS 2027"')
    r('abs("icons/icon-192.png")', 'abs("../icons/icon-192.png")'); r('abs("icons/icon-512.png")', 'abs("../icons/icon-512.png")')
    r('"p12w-v18"', '"rs27-done"', 2); r('"p12w-v18-logs-v1"', '"rs27-logs"'); r('"p16w-vita-outbox"', '"rs27-outbox"'); r('ob.slice(-40)', 'ob.slice(-10)')
    r('JSON.stringify(done)); }catch(e){} };', 'JSON.stringify(done)); }catch(e){} touch27(); };')
    r('`P18W${', '`P27W${'); r('program:"Programa 12 Semanas v18"', 'program:"Rebuild Strong 2027"'); r('"v18 · envío 2026-11-26"', '"RS 2027 · envío v1"')

    # portada y semana nuevas; la sesión se resuelve antes de dibujar y de proponer logs
    a, b = s.index("/* ─────────── HOME"), s.index("/* ─────────── SESIÓN"); s = s[:a] + s[b:]
    r('const w=P[n-1], s=w.sessions.find(x=>x.day===day);', 'const w=P[n], s=sOf(n,day);')
    r('const w=P[n-1], s=w.sessions.find(x=>x.day===day), d=getDraft', 'const w=P[n], s=sOf(n,day), d=getDraft')
    a = s.index("function getDraft(n,day){\n  const k=key(n,day);\n  if("); b = s.index("/* ── formato legible ── */"); s = s[:a] + s[b:]
    assert 'P[n-1]' not in s
    r('localStorage.setItem(LOGS_KEY,JSON.stringify(drafts)); }catch(e){} };', 'const j=JSON.stringify(slimDrafts()); if(j===_dJ) return; const first=_dJ==null; _dJ=j; localStorage.setItem(LOGS_KEY,j); if(!first||j!=="{}") touch27(); }catch(e){} };')
    r('let _dT=0;', 'let _dT=0, _dJ=localStorageGet(LOGS_KEY);\nfunction localStorageGet(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }')
    r('    const d=this.d(), n=this.n, day=this.day, k=key(n,day), act=', '    if(!resend&&!flushResults(this.n,this.day)) return;\n    const d=this.d(), n=this.n, day=this.day, k=key(n,day), act=')
    r('let h=`<div class="card"><div class="budget">', 'let h=sessTop(s,n)+`<div class="card"><div class="budget">')
    r('s.blocks.forEach(b=>{\n    const kc', 's.blocks.forEach((b,bi)=>{\n    const kc')
    r('if(b.note) h+=`<div class="note">${esc(b.note)}</div>`;\n', 'if(b.note) h+=`<div class="note">${esc(b.note)}</div>`;\n    h+=sessBlock(b,bi);\n')
    r('  LogUI.mount(n,day);\n', '  bindSess(n,day,s);\n  LogUI.mount(n,day);\n')
    r('if(/TEST/.test(b.tag||"")&&b.kind!=="cond"&&b.kind!=="wod") return testLogs(b,base);', 'if(b.test) return testLog27(b,base);')
    r('`${r.reps} reps`:r.reps', '`${r.reps} rep${r.reps==="1"?"":"s"}`:r.reps')
    r('else if((m=L.match(/(\\d+(?:\\+\\d+)*)\\s*reps/)))', 'else if((m=L.match(/(\\d+(?:\\+\\d+)*)\\s*reps?\\b/)))')
    r('"yoga":"Yoga"};', '"yoga":"Yoga","split jerk":"Split Jerk","squat snatch":"Squat Snatch","dominadas estrictas":"Strict Pull-up","fondos estrictos":"Strict Dip"};')
    r('strong:"Strongman"', 'pow:"Potencia",strong:"Strongman"'); r('yoga:"Yoga"}', 'yoga:"Movilidad"}'); r(': (KL[b.kind]||b.kind);', ': b.tag==="MEDICIÓN" ? "Test" : (KL[b.kind]||b.kind);')
    r('--warm:#3a3a3a;', '--warm:#3a3a3a;--pow:#f97316;')

    # rutas de navegación
    r('function hashOf(v){ return "#"+(v.v==="home"?"":v.v==="week"?"w"+v.w:"w"+v.w+"-"+v.d); }', 'function hashOf(v){ return "#"+(v.v==="home"?"":v.v==="week"?"w"+v.w:v.v==="sess"?"w"+v.w+"-"+v.d:v.v==="ind"?"i-"+v.id:v.v==="tm"?"w"+v.w+"-"+v.d:v.v); }')
    r('history.pushState(v,"","#"+(v.v==="home"?"":v.v==="week"?"w"+v.w:"w"+v.w+"-"+v.d));', 'history.pushState(v,"",hashOf(v));')
    a = s.index('  if(view.v==="home") home();'); b = s.index('}', s.index('else sess(view.w,view.d);', a)); s = s[:a] + '  if(view.v!=="tm") tmStop();\n  (VIEWS27[view.v]||home)(view);\n' + s[b:]
    r('(function boot(){', js('ui27.js') + '\n(function boot(){')
    r('  else view={v:"home"};\n', '  else if(/^(board|health|set)$/.test(m)) view={v:m};\n  else if(/^i-\\w+$/.test(m)&&INDICATORS.some(i=>i.id===m.slice(2))) view={v:"ind",id:m.slice(2)};\n  else view={v:"home"};\n  if(view.w!=null&&(!P[view.w]||(view.d&&!DAYS27.includes(view.d)))) view={v:"home"};\n')
    r('  render();\n})();', '  render(); startSync();\n})();')
    a = s.rindex('</style>'); s = s[:a] + (R / 'js/ui27.css').read_text() + s[a:]
    assert '{{' in s and 'P18W' not in s and 'p12w' not in s
    (R / 'index.html').write_text(s)
    code = s[s.index('<script>') + 8:s.rindex('</script>')]
    pathlib.Path('/tmp/app27.js').write_text(code)
    print('index.html', round(len(s.encode()) / 1024), 'KB')


main()
