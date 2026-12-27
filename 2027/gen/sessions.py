"""Monta las 7 sesiones de cada semana y ajusta los minutos."""
import math, re
from plan import TESTS, NAMES, cycle, phase
import pools as K

BLOCKS = {0: "Readaptación", 1: "Bloque 1 · Masa muscular", 2: "Bloque 2 · Fuerza", 3: "Bloque 3 · VO2 max y velocidad", 4: "Bloque 4 · Potencia y récords"}
DAYNAMES = {'LUN': "Lunes", 'MAR': "Martes", 'MIE': "Miércoles", 'JUE': "Jueves", 'VIE': "Viernes", 'SAB': "Sábado", 'DOM': "Domingo"}
GROUPS = ('pecho', 'espalda', 'hombro', 'biceps', 'triceps', 'cuadriceps', 'isquios')

# distancia al test -> (reps, % top, RPE, reps back-off, % back-off)
TOP = {1: (8, .71, '7,5', 10, .65), 2: (8, .73, '8', 10, .67), 3: (7, .75, '8', 8, .69), 4: (6, .78, '8', 8, .71), 5: (6, .80, '8', 8, .72),
       6: (5, .81, '8', 7, .73), 7: (4, .84, '8', 6, .75), 8: (4, .86, '8,5', 6, .77), 9: (3, .88, '8,5', 5, .78),
       10: (2, .91, '8,5', 5, .74), 11: (1, .94, '8,5', 4, .75)}
CREDIT = {  # series -> crédito por grupo muscular
 'BS': {'cuadriceps': 1, 'isquios': .5}, 'FS': {'cuadriceps': 1}, 'DL': {'isquios': 1, 'cuadriceps': .5, 'espalda': .5},
 'BP': {'pecho': 1, 'triceps': .5, 'hombro': .5}, 'SP': {'hombro': 1, 'triceps': .5}, 'PP': {'hombro': 1, 'triceps': .5},
 'WPU': {'espalda': 1, 'biceps': .5}, 'PEN': {'espalda': 1, 'biceps': .5}, 'DIP': {'pecho': 1, 'triceps': .5},
 'PULLBW': {'espalda': 1, 'biceps': 1}, 'PUSHBW': {'pecho': 1, 'triceps': .5, 'hombro': .5},
 'row': {'espalda': 1, 'biceps': .5}, 'tri': {'triceps': 1}, 'bi': {'biceps': 1}, 'lat': {'hombro': 1}, 'trap': {'espalda': .5}, 'uni': {'cuadriceps': 1}, 'ham': {'isquios': 1},
 'hamhome': {'isquios': 1}, 'pushhome': {'pecho': 1, 'triceps': .5}, 'leghome': {'cuadriceps': 1}, 'calf': {}, 'core': {}}
PAT = {'BS': 'squat', 'FS': 'squat', 'DL': 'hinge', 'BP': 'hpush', 'SP': 'vpush', 'PP': 'vpush', 'WPU': 'vpull', 'PEN': 'hpull', 'DIP': 'hpush',
       'PULLBW': 'vpull', 'PUSHBW': 'vpush', 'row': 'hpull', 'tri': 'arms', 'bi': 'arms', 'lat': 'delt', 'trap': 'arms', 'uni': 'knee', 'ham': 'arms', 'calf': 'calf',
       'hamhome': 'core', 'pushhome': 'hpush', 'leghome': 'knee', 'core': 'core'}


def t_main(top, backoff):
    return {0: 12, 1: 15, 2: 18, 3: 21, 4: 24}[backoff] - (0 if top else 3)


def tok(id, p):
    return '{{%s*%.3f}}' % (id, p)


def pc(p):
    return '%d%%' % round(p * 100)


def cond_min(work, rests):
    return math.ceil((work + rests) / 60 + 4)


class Wk:
    def __init__(s, w):
        s.w = w
        s.bl, s.cw = cycle(w) if w else (0, 0)
        s.ease = .95 if w in (1, 2) else 1
        s.tests = {t.id: t for t in TESTS.get(s.cw, [])}

    def ph(s, l):
        return ('0', 0) if s.w == 0 else phase(l, s.cw)

    def pick(s, pool, off=0):
        """Rotación cada 6 semanas, con desfase por grupo."""
        return pool[((max(s.w, 1) - 1 + off) // 6) % len(pool)]


def top_line(k, l):
    if k.w == 0:
        return "3×5 @ %s (60%%) · RPE 6–7 · 2:00 de descanso" % tok(l, .60)
    ph, d = k.ph(l)
    r, p, rpe, _, _ = TOP[d]
    if l in ('BS', 'DL', 'FS'): p *= k.ease
    return "Top set: %d reps @ RPE %s · guía %s (%s)" % (r, rpe, tok(l, p), pc(p))


def bo_n(k, l, base=2):
    if k.w == 0: return 0
    ph, _ = k.ph(l)
    n = base if ph in 'VI' else 1
    if k.bl == 2 and ph in 'IP': n += 1
    return n


def bo_line(k, l, n):
    _, d = k.ph(l)
    _, _, _, r, p = TOP[d]
    if l in ('BS', 'DL', 'FS'): p *= k.ease
    x = ""
    if k.bl == 3: x = " · cada repetición a máxima velocidad; corta si se frena"
    if k.bl == 4 and k.ph(l)[0] in 'IP':
        x = " · tras cada serie, " + {'BS': "3 saltos verticales", 'DL': "3 saltos horizontales", 'BP': "4 pases de pecho con balón de 6 kg"}.get(l, "3 lanzamientos")
    return "Back-off · hipertrofia: %d×%d @ %s (%s) · 2:00 de descanso · RIR 2%s" % (n, r, tok(l, p), pc(p), x)


NOTES = {'BS': "Top set a RPE, no a porcentaje: si la guía sale por encima, quédate ahí y baja el back-off 5 kg.\nSiempre dentro del rack y con pines a la altura del paralelo.",
         'BP': "Con pines o rack de seguridad. Escápulas retraídas y pies firmes.",
         'DL': "Barra pegada, espalda neutra. Si pierdes la posición, la serie acaba ahí."}


def test_1rm(k, l, mins=16):
    first = k.w <= 12 and l in ('JK', 'SN', 'PP', 'FS')
    extra = {'JK': " (desde el rack)", 'CL': " (con jerk)"}.get(l, "")
    t = ("Rampa: 3@50%% · 2@65%% · 1@75%% · 1@%s (85%%) · 1@%s (93%%)\n"
         "Intentos desde tu marca (%s): +2,5 kg por intento\n"
         "3:00 entre intentos. Máximo 3 intentos." % (tok(l, .85), tok(l, .93), tok(l, 1)))
    note = "Anota el resultado abajo: las cargas siguientes salen de esta marca."
    if first: note = "Máximo técnico a RPE 9, no récord: aún no hay ola completa detrás.\n" + note
    if l == 'CL': note = "Cada intento es clean & jerk completo. Si la cargada es válida y el jerk falla, la cargada cuenta.\n" + note
    return dict(kind='oly' if l in ('JK', 'SN', 'CL') else 'main', n="%s · TEST 1RM%s" % (NAMES[l], extra), t=t, tag='TEST', min=mins, note=note,
                test=l, pattern='oly' if l in ('JK', 'SN', 'CL') else PAT[l], sets={l: 2} if l in CREDIT else {}, lifts=[l])


def main_block(k, l):
    if k.ph(l)[0] == 'T': return test_1rm(k, l)
    b = dict(kind='main', tag='M%d' % k.bl if k.bl else 'M0', note=NOTES.get(l, ''), pattern=PAT[l], lifts=[l])
    if k.w == 0:
        return dict(b, n=NAMES[l] + ' · Readaptación', t=top_line(k, l) + "\nSube en rampa: 5@30% · 5@45% · series.", min=14, sets={l: 3})
    n = bo_n(k, l)
    b.update(n=NAMES[l] + ' · Top set + back-off', t=top_line(k, l) + "\nSube en rampa: 5@40% · 3@55% · 2@70% · top set.", _bo=(l, n), _top=l)
    return b


def ss_top(k, l):
    """(línea de top set, línea de rondas) para levantamientos emparejados."""
    _, d = k.ph(l)
    r, p, rpe, r2, p2 = TOP[d]
    q = (lambda x: "") if l == 'WPU' else (lambda x: " (%s)" % pc(x))   # en la dominada el % es sobre peso corporal + lastre
    return "%d @ RPE %s · guía %s%s" % (r, rpe, tok(l, p), q(p)), "%d @ %s%s" % (min(r2, 8), tok(l, p2), q(p2))


def pair_lun(k):
    A, B = 'PP', 'WPU'
    if k.w == 0:
        t = "3 rondas alternando · descanso 1:30 al cerrar la ronda\n  A) Push Press · 5 @ %s\n  B) Dominada estricta lastrada · 5 con %s" % (tok(A, .6), tok(B, .72))
        return [dict(kind='ss', n="Superserie · Push Press ⇄ Dominada estricta lastrada", t=t, tag='SS ANTAG', min=14, pats=['vpush', 'vpull'], pattern='vpush', sets={A: 3, B: 3}, lifts=[A, B])]
    for l, o in ((A, B), (B, A)):
        if k.ph(l)[0] == 'T':
            top, rnd = ss_top(k, o)
            return [test_1rm(k, l, 15), dict(kind='ss', n="%s · entre intentos" % NAMES[o], t="FASE 1 · top set, en los descansos del test\n  A) %s · %s\nFASE 2 · 2 rondas\n  A) %s · %s" % (NAMES[o], top, NAMES[o], rnd),
                                             tag='SS ANTAG', min=8, pats=[PAT[o]], pattern=PAT[o], sets={o: 3}, lifts=[o], note="Antagonista: no resta al intento. Haz el top set en la rampa del test.")]
    a1, a2 = ss_top(k, A); b1, b2 = ss_top(k, B)
    return [dict(kind='ss', n="Superserie · Push Press ⇄ Dominada estricta lastrada", tag='SS ANTAG', _ssr=2 if 'P' in (k.ph(A)[0], k.ph(B)[0]) else 3,
                 _sst=("FASE 1 · top sets alternados · descanso completo antes de la fase 2\n  A) Push Press · %s\n  B) Dominada estricta lastrada · %s\nFASE 2 · {r} rondas alternando · descanso 1:30 al cerrar la ronda\n  A) Push Press · %s\n  B) Dominada estricta lastrada · %s" % (a1, b1, a2, b2)),
                 pats=['vpush', 'vpull'], pattern='vpush', _ssl=(A, B), lifts=[A, B], note="Escápula deprimida antes de tirar. El lastre sale de tu peso corporal más la marca.")]


def pair_vie(k):
    A, B = 'SP', 'FS'
    if k.w == 0:
        return [dict(kind='main', n="Básico emparejado · Strict Press ⇄ Front Squat", t="FASE 1 · 3 rondas alternando en dos barras · descanso 1:30\n  A) Strict Press · 3×5 @ %s (60%%)\n  B) Front Squat · 3×5 @ %s (60%%)" % (tok(A, .6), tok(B, .6)),
                     tag='SS · BÁSICO', min=18, pats=['vpush', 'squat'], pattern='vpush', sets={A: 3, B: 3}, lifts=[A, B])]
    def straight(l):
        _, d = k.ph(l); _, _, _, r, p = TOP[d]
        r = min(r, 8)
        if l == 'FS': p = min(p + .03, .82) * k.ease
        return r, p
    for l, o in ((A, B), (B, A)):
        if k.ph(l)[0] == 'T':
            r, p = straight(o)
            return [test_1rm(k, l), dict(kind='main', n="%s · entre intentos" % NAMES[o], t="3×%d @ %s (%s) · en los descansos de la rampa" % (r, tok(o, p), pc(p)), tag='SS · BÁSICO', min=8,
                                         pattern=PAT[o], sets={o: 3}, lifts=[o], note="Segunda barra montada. Termina estas series antes del 93 % del test.")]
    r, p = straight(B)
    t = "FASE 1 · alternando en dos barras · el front squat cae dentro de los descansos del press\n  A) Strict Press · %s\n  B) Front Squat · 4×%d @ %s (%s)\nFASE 2 · back-off del Strict Press, ya sin alternar" % (top_line(k, A), min(r, 6), tok(B, p), pc(p))
    phB, dB = k.ph(B)
    if phB == 'P':
        rr, pp, rpe, _, _ = TOP[dB]; pp *= k.ease
        t = t.replace("4×%d @ %s (%s)" % (min(r, 6), tok(B, p), pc(p)), "3×%d @ %s (%s)\n     1×5 @ %s (74%%)" % (rr, tok(B, pp), pc(pp), tok(B, .74)))
    return [dict(kind='main', n="Básico emparejado · Strict Press ⇄ Front Squat", t=t, tag='SS · BÁSICO', _bo=(A, bo_n(k, A, 3)), _top=A, _pair=(B, 4), pats=['vpush', 'squat'],
                 pattern='vpush', lifts=[A, B], note="Dos barras montadas: el front squat no alarga la sesión.\nLa serie acaba cuando aparece arqueo lumbar.")]


def oly_cj(k):
    if k.w == 0:
        return dict(kind='oly', n="Olímpico · Power Clean + Push Jerk", t="3 series de (2 power clean + 1 push jerk) · ~60%% · barra %s · descanso 2:00 entre series" % tok('CL', .6), tag='C&J', min=13, pattern='oly', note="Posiciones y velocidad. Nada pesado.")
    if 'JK' in k.tests: return test_1rm(k, 'JK')
    if 'CL' in k.tests: return test_1rm(k, 'CL')
    b = dict(kind='oly', tag='C&J', min=13, pattern='oly')
    if 2 <= k.cw <= 5:   # manda el clean
        ph, d = k.ph('CL')
        if ph == 'P':
            p = .88 if d == 10 else .92
            p *= k.ease
            return dict(b, n="Olímpico · Squat Clean + Split Jerk · Singles", t="3 series de (1 squat clean + 1 split jerk) · ~%s · barra %s · descanso 2:00 entre series" % (pc(p), tok('CL', p)), note="Singles limpios: si la recepción se rompe, baja 5 kg.")
        p = {8: .80, 9: .84}[d] * k.ease
        return dict(b, n="Olímpico · Squat Clean + Split Jerk", t="3 series de (2 squat clean + 1 split jerk) · ~%s · barra %s · descanso 2:00 entre series" % (pc(p), tok('CL', p)), note="El jerk es siempre real, aunque la barra la marque el clean.")
    ph, d = k.ph('JK')   # manda el jerk, desde el rack
    ramp = "\nDe camino: 2 series de (1 clean pull + 1 hang power clean + 1 push jerk) con barra ligera, al 60–65% del clean"
    if ph == 'P':
        p = .88 if d == 10 else .92
        return dict(b, n="Olímpico · Split Jerk desde el rack · Singles", t="3 series de (1 split jerk) · ~%s · barra %s · descanso 2:00 entre series" % (pc(p), tok('JK', p)) + ramp, note="Dip vertical y pies rápidos.")
    p = {6: .78, 7: .80, 8: .82, 9: .84}[d]
    return dict(b, n="Olímpico · Split Jerk desde el rack", t="3 series de (2 split jerk) · ~%s · barra %s · descanso 2:00 entre series" % (pc(p), tok('JK', p)) + ramp, note="Dip vertical y pies rápidos.")


SN_V = [("Power Snatch + Overhead Squat", "2 power snatch + 1 overhead squat"), ("Hang Squat Snatch", "2 hang squat snatch"), ("Snatch pull + Squat Snatch", "1 snatch pull + 1 squat snatch"),
        ("Snatch desde bloques", "2 snatch desde bloques"), ("Power Snatch + Hang Squat Snatch", "1 power snatch + 1 hang squat snatch")]


def oly_sn(k):
    if k.w == 0:
        return dict(kind='oly', n="Olímpico · Muscle Snatch + Snatch Balance", t="3 series de (3 muscle snatch + 2 snatch balance) · ~55%% · barra %s · descanso 2:00 entre series" % tok('SN', .55), tag='SNATCH', min=13, pattern='oly', note="Técnica y movilidad.")
    if 'SN' in k.tests: return test_1rm(k, 'SN', 15)
    ph, d = k.ph('SN')
    b = dict(kind='oly', tag='SNATCH', min=13, pattern='oly', note="Técnica primero: si se rompe la posición, baja 5 kg y termina las series.")
    if ph == 'V':
        n, c = SN_V[(d - 1 + k.bl) % 5]; p = .70 + .0125 * (d - 1)
    elif ph == 'I':
        n, c, p = "Squat Snatch · Dobles", "2 squat snatch", {6: .78, 7: .80, 8: .82, 9: .84}[d]
    else:
        n, c, p = "Squat Snatch · Singles", "1 squat snatch", .88 if d == 10 else .92
    p *= k.ease
    return dict(b, n="Olímpico · " + n, t="3 series de (%s) · ~%s · barra %s · descanso 2:00 entre series" % (c, pc(p), tok('SN', p)))


DIP = {1: (8, .86), 2: (8, .87), 3: (8, .88), 4: (7, .91), 5: (6, .94), 7: (6, .94), 8: (5, .96), 9: (5, .97), 10: (4, .99), 11: (3, 1.02)}
BWP = [.55, .55, .6, .6, .65, .65, .65, .7, .7, .75, .75, .6]


def bw_reps(k, id, base=None):
    return '{{#%s*%.2f}}' % (id, base if base else BWP[k.cw - 1] if k.w else .45)


def jue_dips(k):
    pull = K.PULL_BW[(k.w // 3) % 4]
    pr = "%s · %s" % (pull, bw_reps(k, 'PULL') + ("\n  C) Toes-to-bar · " + bw_reps(k, 'T2B', .5) if k.w % 2 else "\n  C) Remo en anillas · " + bw_reps(k, 'RROW', .5)))
    out, lead = [], 'DIP'
    if k.w == 0:
        return [dict(kind='ss', n="Superserie · Fondo estricto ⇄ Tracción con peso corporal", t="3 rondas alternando · descanso 1:00 al cerrar la ronda\n  A) Fondo estricto · 8\n  B) Dominadas supinas estrictas · 6",
                     tag='SS ANTAG', min=12, pats=['hpush', 'vpull'], pattern='hpush', sets={'DIP': 3, 'PULLBW': 3})]
    heavy = None
    for id, reps, mult in (('DIP5', 5, .96), ('DIP3', 3, 1.03)):
        if id in k.tests:
            heavy = dict(kind='str', n="Fondo estricto lastrado · TEST %dRM" % reps, t="Rampa: 5 sin lastre · 3 con %s · 2 con %s · %d con %s · luego +2,5 kg por intento\nMáximo 3 intentos · 3:00 entre intentos." % (tok('DIP5', .8), tok('DIP5', .9), reps, tok('DIP5', mult)),
                         tag='TEST %dRM' % reps, min=11, test=id, pattern='hpush', sets={'DIP': 2}, note="Hombro por debajo del codo en cada repetición. Anota solo el lastre.")
    if 'DIPR' in k.tests:
        heavy = dict(kind='str', n="Fondos estrictos · TEST máximas repeticiones", t="1 serie al máximo · sin pausa abajo ni balanceo", tag='MEDICIÓN', min=6, test='DIPR', pattern='hpush', sets={'DIP': 1}, note="Después de 5' de descanso tras el peso muerto. Último dato: 20.")
    ptest = None
    if 'PULL' in k.tests: ptest = dict(kind='str', n="Dominadas estrictas · TEST máximas repeticiones", t="1 serie al máximo · pronas, brazos extendidos abajo, barbilla sobre la barra", tag='MEDICIÓN', min=5, test='PULL', pattern='vpull', sets={'PULLBW': 1}, note="Hazla antes de los fondos.")
    if 'RROW' in k.tests: ptest = dict(kind='str', n="Ring rows · TEST máximas repeticiones", t="1 serie al máximo · pies en cajón de 50 cm, cuerpo recto, pecho a las anillas", tag='MEDICIÓN', min=5, test='RROW', pattern='hpull', sets={'PULLBW': 1})
    r, p = DIP.get(k.cw, (8, .86))
    p2 = .84 if k.cw <= 6 or k.cw == 12 else .87
    title = "Superserie · Fondo estricto lastrado ⇄ Tracción con peso corporal"
    note = "Profundidad completa. Deja 2–3 repeticiones en recámara en la tracción."
    if ptest: out.append(ptest)
    if heavy:
        out.append(heavy)
        if ptest: return out   # dos tests el mismo día: sustituyen al bloque entero
        t = "{r} rondas alternando · descanso 1:00 al cerrar la ronda\n  A) Fondo estricto lastrado · 8 con %s\n  B) %s" % (tok('DIP5', p2), pr)
        out.append(dict(kind='ss', n=title, _sst=t, _ssr=2, _ssl=('DIP', 'PULLBW'), _ssbase=2, tag='SS ANTAG', pats=['hpush', 'vpull'], pattern='hpush', note=note))
    else:
        t = "FASE 1 · top set · descanso completo antes de la fase 2\n  A) Fondo estricto lastrado · %d @ RPE 8 · guía %s\nFASE 2 · {r} rondas alternando · descanso 1:00 al cerrar la ronda\n  A) Fondo estricto lastrado · 8 con %s\n  B) %s" % (r, tok('DIP5', p), tok('DIP5', p2), pr)
        out.append(dict(kind='ss', n=title, _sst=t, _ssr=2 if ptest else 3, _ssl=('DIP', 'PULLBW'), _ssbase=8, tag='SS ANTAG', pats=['hpush', 'vpull'], pattern='hpush', note=note))
    return out


def acc(k, slots, title, techslot, rest='45"', rounds=3, lead=None, slotkey=0):
    """slots: [(pool, crédito, desfase, técnica?)] · lead: línea A propia (nombre, texto, crédito)."""
    names, lines, pats, cr = [], [], [], []
    tn = None
    L = 'ABCD'
    if lead:
        names.append(lead[0]); lines.append("  A) %s · %s" % (lead[0], lead[1])); pats.append(PAT[lead[2]]); cr.append(lead[2])
    ti = (k.w + slotkey) % 4
    for pool, c, off, how in slots:
        nm, load = k.pick(K.ACC[pool], off)
        if how == 'T': tn, tx = K.TECH[ti]; txt = K.tech_text(tn, tx, load)
        else: txt = how.format(c=load)
        i = len(names)
        names.append(nm); lines.append("  %s) %s · %s" % (L[i], nm, txt)); pats.append(PAT[c]); cr.append(c)
    t = "{r} rondas alternando · descanso %s al cerrar la ronda · sin descanso entre estaciones\n%s" % (rest, "\n".join(lines))
    note = K.DOUBLE + ("\n" + K.TECH_NOTE[tn] if tn else "")
    if k.bl == 1: rounds += 1
    if k.w == 0: rounds = 2
    return dict(kind='ss', n=title + " · " + ("Brazos y deltoides" if title.startswith("Hip") else " ⇄ ".join(names)), _acc=t, _r=rounds, _cr=cr, tag='ACC' + (" · " + tn if tn else ""), pats=pats, pattern=pats[0], note=note)


ESD_NOTE = "Banda al pecho: las zonas se controlan por pulsaciones, no por sensaciones."


def esd_lun(k):
    c = dict(kind='cond', pattern='cond')
    if 'ALAC' in k.tests:
        return dict(c, sys='test', n="Test aláctico · Assault Bike", t="6×10\" Assault Bike máximo · 2:00 de descanso\nAnota las calorías de cada sprint: total y caída del mejor al peor.", tag='TEST ESD', test='ALAC', min=cond_min(60, 600), note="Último dato: 57 cal en total.")
    if k.w and k.cw in (1, 2):
        n = 5 if k.cw == 1 else 5
        return dict(c, sys='alac', n="Capacidad aláctica", t="2 series de %d×10\" Assault Bike máximo · 30\" entre sprints · 2:00 entre series" % (4 if k.cw == 1 else 5), tag='ALÁCTICO', min=11 if k.cw == 1 else 12, note=ESD_NOTE)
    n = 5 if k.w == 0 else 6 + (k.cw - 4) // 3
    return dict(c, sys='hri', n="High-Resistance Intervals", t="%d×10\" Echo/Assault Bike a máxima fuerza por pedalada · 60\" suaves o hasta bajar de 135 ppm\nPico de pulsaciones por debajo de ~165 ppm." % n, tag='HRI', min=cond_min(10 * n, 60 * (n - 1)),
                note="Máxima fuerza, cadencia baja. Si el pulso no baja de 135 en 90\", corta la serie: ya no es aeróbico.\n" + ESD_NOTE)


def esd_jue(k):
    c = dict(kind='cond', pattern='cond')
    if k.w == 0: return dict(c, sys='z2', n="Aeróbico · Vuelta al ritmo", t="3×3:00 Bike Erg a 140–150 ppm · 1:30 suaves", tag='ESD', min=16, note=ESD_NOTE)
    if 'LACT' in k.tests: return dict(c, sys='test', n="Test láctico · Remo 5×1'", t="5×1:00 Remo máximo · 2:30 de descanso\nAnota metros totales y mejor minuto.", tag='TEST ESD', test='LACT', min=19, note="Último dato: 1.411 m en total, mejor minuto 291 m. Sin máscara.")
    if 'THR' in k.tests: return dict(c, sys='test', n="Test de umbral · Bike Erg 10'", t="2' progresivos + 10' Bike Erg a máxima distancia sostenible\nAnota metros y FC media de los últimos 5'.", tag='TEST ESD', test='THR', min=16, note="Mismo ajuste de resistencia cada vez. Sin máscara.")
    if k.cw in (2, 3, 4):
        n, s, r, rt = {2: (5, 40, 140, "2:20"), 3: (6, 40, 120, "2:00"), 4: (4, 60, 150, "2:30")}[k.cw]
        return dict(c, sys='lactic', n="Láctico · Remo", t="%d×%d:%02d Remo al 90–95%% de tu mejor minuto · %s suaves" % (n, s // 60, s % 60, rt), tag='LÁCTICO', min=cond_min(n * s, (n - 1) * r), note="Todos los intervalos dentro del 3 % del mejor.\n" + ESD_NOTE)
    if k.cw in (6, 8, 9):
        n, m, r, rt = {6: (3, 4, 90, "1:30"), 8: (2, 6, 120, "2:00"), 9: (2, 7, 120, "2:00")}[k.cw]
        return dict(c, sys='thr', n="Threshold intervals", t="%d×%d:00 Bike Erg a 160–170 ppm · %s suaves" % (n, m, rt), tag='THRESHOLD', min=cond_min(n * m * 60, (n - 1) * r), note="Ritmo constante: el último intervalo igual que el primero.\n" + ESD_NOTE)
    n, s = {10: (5, 60), 11: (4, 75), 12: (4, 90), 1: (4, 60)}[k.cw]
    return dict(c, sys='cpi', n="Cardiac Power Intervals", t="%d×%d:%02d Bike Erg a 175–185 ppm al final del intervalo · 2:00 suaves o hasta bajar de 130 ppm" % (n, s // 60, s % 60), tag='CPI', min=cond_min(n * s, (n - 1) * 120), note=ESD_NOTE)


def wod(k, pool, kind, n, tag):
    f, m, lines = K.EASY[pool] if k.w == 0 else {'CF': K.CF, 'GPP': K.GPP, 'HOME': K.HOME}[pool][(k.w - 1) % 24]
    return dict(kind=kind, n=n + " · " + f, t=lines.replace("|", "\n"), tag=tag, min=m + (5 if kind == 'home' else 4), pattern='cond',
                note="Sin material." if kind == 'home' else "Si escalas, anota la carga real." if tag == 'WOD' else "Intensidad mantenida, no máxima.")


def seq(p): return [[n, s, sd, d] for n, s, sd, d in p]
def seqtxt(p): return "\n".join("%s · %s%s" % (n, "%d:%02d" % (s // 60, s % 60), " por lado" if sd else "") for n, s, sd, _ in p)


def mob(k, day):
    z = K.BLOCK_ZONES[k.bl]
    i = ['LUN', 'MAR', 'MIE', 'JUE', 'VIE'].index(day)
    if day == 'MIE':
        a, b = K.ZONES[z[2]][1][0], K.ZONES[z[k.w % 2]][1][1]
        p = [(a[0], 105, 1, a[3]), (b[0], 90, 1, b[3]), K.HANG, (K.HANG[0] + " · 2.ª serie", 45, 0, K.HANG[3])]
        return dict(kind='mob', n="Movilidad post-sesión", t=seqtxt(p), seq=seq(p), min=8, pattern='mob')
    j = i if i < 2 else i - 1
    zz = K.ZONES[z[j % 3]]; x = zz[1][(k.w + j) % 2]
    y = K.ZONES[z[(j + 1) % 3]][1][k.w % 2]
    p = [(x[0], 90, 1, x[3]), (y[0], 60, 1, y[3])]
    return dict(kind='mob', n="Movilidad post-sesión", t=seqtxt(p), seq=seq(p), min=5, pattern='mob')


WARM = {'LUN': "4' bici suave + movilidad de tobillo y cadera + 2×10 air squats + 2×8 band pull-apart + rampa vacía", 'MAR': "4' remo suave + movilidad torácica y de muñeca + 2×10 barra vacía (clean pull + front rack) + 10 band pull-apart",
        'JUE': "4' remo suave + bisagra de cadera con PVC + 2×10 good morning con barra vacía + 10 hollow rocks + rampa de peso muerto", 'VIE': "4' bici suave + movilidad de hombro y muñeca + 2×8 snatch grip pass-through + overhead squat con barra vacía 2×5"}


def warm(day, m): return dict(kind='warmup', n="Calentamiento", t=WARM[day], min=m, pattern='mob')


def power(k, day):
    if 'POW' in k.tests and day == 'LUN':
        return dict(kind='pow', n="Saltos y balón medicinal · TEST", t="3 intentos de salto vertical, manos en la cadera\n3 intentos de salto horizontal a dos pies\n3 pases de pecho sentado con balón de 6 kg\n30–45\" entre intentos. Vale el mejor de cada uno.", tag='MEDICIÓN', min=8, test='POW', pattern='jump', note="Con la app del móvil para el vertical. Mismo calzado y mismo balón siempre.")
    n, t = (K.SPEED if k.bl == 3 else K.POWER)[day][((k.w - 1) // 3) % 4 if k.w else 0]
    return dict(kind='pow', n="Potencia en fresco · " + n, t=t, tag='POTENCIA', min=5, pattern='jump' if day == 'LUN' else 'throw', note="Máxima intención en cada repetición. Si pierdes velocidad, para.")


# ── Ajuste a 75' ──
def realize(b):
    if '_bo' in b:
        l, n = b['_bo']; paired = '_pair' in b
        b['min'] = {1: 16, 2: 18, 3: 21}[min(n, 3)] if paired else t_main(1, n)
        b['bo'] = [b['_bol'](n)] if n else []
        b['sets'] = {b['_top']: 1 + n}
        if paired: b['sets'][b['_pair'][0]] = b['_pair'][1]
    if '_sst' in b:
        r = b['_ssr']; b['t'] = b['_sst'].replace('{r}', str(r)); base = b.get('_ssbase', 10); b['min'] = base + 3 * r
        b['sets'] = {l: r + (1 if 'FASE 1' in b['_sst'] else 0) for l in b['_ssl']}
        if 'PULLBW' in b['sets']: b['sets']['PULLBW'] = r
    if '_acc' in b:
        r, n = b['_r'], len(b['_cr'])
        b['t'] = b['_acc'].replace('{r}', str(r)); b['min'] = math.ceil(r * {2: 3.5, 3: 4.4, 4: 4.8}[n] + 2.4)
        s = {}
        for c in b['_cr']: s[c] = s.get(c, 0) + r
        b['sets'] = s


def fit(k, blocks, cap=75):
    for b in blocks:
        if '_bo' in b: b['_bol'] = lambda n, l=b['_bo'][0]: bo_line(k, l, n)
        realize(b)
    tot = lambda: sum(b['min'] for b in blocks)
    steps = ([('_r', 3)] + [('_ssr', 2)] + [('_bo', 2)] + [('_r', 2)] + [('_bo', 1)] + [('_ssr', 1)])
    for f, lo in steps:
        while tot() > cap:
            c = [b for b in blocks if f in b and (b[f][1] if f == '_bo' else b[f]) > lo]
            if not c: break
            b = max(c, key=lambda x: x['min'])
            if f == '_bo': b[f] = (b[f][0], b[f][1] - 1)
            else: b[f] -= 1
            realize(b)
    assert tot() <= cap, (k.w, [(b['n'], b['min']) for b in blocks])
    return blocks


def session(k, day, focus, blocks):
    blocks = fit(k, [b for b in blocks if b])
    out = []
    for b in blocks:
        b = {x: v for x, v in b.items() if not x.startswith('_')}
        if not b.get('note'): b.pop('note', None)
        if not b.get('bo'): b.pop('bo', None)
        out.append(b)
    return dict(day=day, dayname=DAYNAMES[day], focus=focus, total=sum(b['min'] for b in out), work=sum(b['kind'] not in ('warmup', 'mob') for b in out), blocks=out)


def lun(k):
    pair, bs = pair_lun(k), [main_block(k, 'BS')]
    rank = {'T': 3, 'P': 2, 'I': 1, 'V': 0, '0': 0}
    first = pair + bs if max(rank[k.ph('PP')[0]], rank[k.ph('WPU')[0]]) > rank[k.ph('BS')[0]] else bs + pair
    is1rm = any(l in k.tests for l in ('PP', 'WPU', 'BS'))
    a = acc(k, [('esp', 'row', 0, '10–12 con {c} a RIR 1'), ('tri_lun', 'tri', 2, 'T'), ('calf', 'calf', 4, '12–15 con {c} · 2" abajo')], "Superserie", 0)
    q = None
    if 'QSYM' in k.tests:
        q = dict(kind='str', n="Simetría de cuádriceps · TEST", t="Extensión de cuádriceps a una pierna · 10RM por lado\nEmpieza por el lado más flojo · 2 intentos por lado · 60\" entre intentos", tag='MEDICIÓN', min=8, test='QSYM', pattern='knee', sets={'uni': 2}, note="Mismo ajuste de máquina cada vez.")
        a['_r'] = 2
    return session(k, 'LUN', "Sentadilla · Push Press · " + ("Test" if is1rm or 'ALAC' in k.tests else "HRI" if not k.w or k.cw > 3 else "Aláctico"),
                   [warm('LUN', 7), None if is1rm or q else power(k, 'LUN')] + first + [q, a, esd_lun(k), mob(k, 'LUN')])


PEN = {1: (6, .86), 2: (5, .90), 3: (8, .78), 4: (8, .78), 5: (8, .80), 6: (7, .83), 7: (6, .87), 8: (8, .78), 9: (8, .80), 10: (8, .82), 11: (6, .86), 12: (6, .88)}


def mar(k):
    out = [warm('MAR', 8), oly_cj(k), main_block(k, 'BP')]
    slots = [('lat', 'lat', 0, 'T'), ('trap', 'trap', 4, '12 con {c} · 2" de pausa arriba')]
    for id, reps, m in (('PEN5', 5, 1), ('PEN3', 3, 1.07)):
        if id in k.tests:
            out.append(dict(kind='str', n="Pendlay Row · TEST %dRM" % reps, t="Rampa: 5 con %s · 3 con %s · 2 con %s · %d @ %s · luego +2,5 kg por intento\nMáximo 3 intentos · 2:30 entre intentos · barra muerta en el suelo cada rep." % (tok('PEN5', .5), tok('PEN5', .7), tok('PEN5', .85), reps, tok('PEN5', m)),
                            tag='TEST %dRM' % reps, min=10, test=id, pattern='hpull', sets={'PEN': 3}, note="Torso paralelo al suelo. La rep con impulso de cadera no cuenta."))
            out.append(acc(k, slots, "Superserie", 1, '1:00', slotkey=1)); break
    else:
        r, p = PEN[k.cw] if k.w else (8, .70)
        out.append(acc(k, slots, "Superserie", 1, '1:00', slotkey=1, lead=("Pendlay Row", "%d @ %s · barra muerta en el suelo cada rep" % (r, tok('PEN5', p)), 'PEN')))
    if 'ROW2K' in k.tests:
        out.append(dict(kind='cond', sys='test', n="Test · Remo 2.000 m", t="2.000 m Remo a máxima velocidad\nAl acabar, para en seco y anota la FC al terminar y 1' después.", tag='TEST ESD', test='ROW2K', min=14, pattern='cond', note="Sin máscara. Objetivo del año: 7:20. Los primeros 500 m, 2\" más lentos que tu media."))
    else:
        out.append(wod(k, 'CF', 'wod', "WOD CrossFit", 'WOD'))
    lead = "Jerk" if k.w and not 2 <= k.cw <= 6 else "Clean & Jerk"
    return session(k, 'MAR', lead + " · Bench Press · " + ("Test" if any(t.day == 'MAR' for t in k.tests.values()) else "WOD"), out + [mob(k, 'MAR')])


def mie(k):
    if 'Z2' in k.tests:
        z = dict(kind='cond', sys='co', n="Test de base · Bike Erg 45' a 135 ppm", t="45' de Bike Erg fijando 135 ppm\nAnota m/min medios y deriva de FC (FC media de los últimos 10' menos la de los primeros 10', en %).", tag='TEST ESD', test='Z2', min=46, pattern='cond', note="Último dato: unos 425 m/min. Mismo ajuste de resistencia cada vez.")
    elif k.bl == 3:
        z = dict(kind='cond', sys='cpi', n="VO2 max 4×4' + Zona 2", t="4×4:00 Bike Erg a 175–185 ppm · 3:00 suaves · después, sin parar, 20' de Bike Erg a 125–145 ppm", tag='4×4', min=46, pattern='cond', note="Tarda 1–2' en subir el pulso: no salgas a tope. Los cuatro al mismo ritmo.\n" + ESD_NOTE)
    else:
        m = 460 if k.bl == 4 else 0
        z = dict(kind='cond', sys='co', n="Cardiac Output · Bike Erg continuo", t="%d' de Bike Erg a 125–145 ppm · techo 150 ppm · cadencia 85–95 rpm\nDebes poder hablar en frases completas." % (45 if k.w else 40), tag='CO', min=46 if k.w else 41, pattern='cond',
                 note="Progresa el ritmo a las mismas pulsaciones, no el tiempo.%s\n%s" % (" Referencia del bloque: %d m/min." % m if m else "", ESD_NOTE))
    a = acc(k, [('bi_mie', 'bi', 3, 'T'), ('tri_mie', 'tri', 5, 'T'), ('delt', 'lat', 1, '15–20 con {c} a RIR 1')], "Hipertrofia", 2, slotkey=2)
    fin = mob(k, 'MIE')
    if 'GRIP' in k.tests:
        fin = dict(kind='str', n="Agarre y colgado · TEST", t="Dinamómetro: 3 intentos por mano, 60\" entre intentos\nColgado pasivo en barra: 1 intento al máximo, sin magnesio ni straps", tag='MEDICIÓN', min=8, test='GRIP', pattern='grip', note="Último dato de colgado: 1:22 (2019).")
    return session(k, 'MIE', "Zona 2 · Brazos y deltoides" if k.bl != 3 or 'Z2' in k.tests else "4×4' · Brazos y deltoides", [dict(kind='warmup', n="Calentamiento", t="5' de Bike Erg progresivos subiendo pulsaciones hasta 125 ppm", min=5, pattern='mob'), z, a, fin])


def jue(k):
    a = acc(k, [('uni', 'uni', 2, '8+8 · {c} a RIR 2'), ('ham', 'ham', 0, 'T')], "Superserie", 3, slotkey=3)
    return session(k, 'JUE', "Peso muerto · Fondos · " + ("Test" if any(t.day == 'JUE' for t in k.tests.values()) else esd_jue(k)['n'].split(' · ')[0].replace(' intervals', '').replace(' Intervals', '')),
                   [warm('JUE', 8), main_block(k, 'DL')] + jue_dips(k) + [a, esd_jue(k), mob(k, 'JUE')])


def vie(k):
    is1rm = any(l in k.tests for l in ('SN', 'FS', 'SP'))
    nm, id, f = K.PUSH_BW[(k.w // 2) % 3]
    hs = 'HSPU' not in k.tests
    ln = ("%s flexiones en pino estrictas (o pica a cajón) + " % bw_reps(k, 'HSPU', .5 if k.w else .4) if hs else "") + "%s %s" % (bw_reps(k, id, f if k.w else .35), nm)
    extra = []
    a = acc(k, [('bi_vie', 'bi', 3, 'T')], "Superserie", 0, slotkey=0, lead=("Empuje con peso corporal", ln, 'PUSHBW'))
    if 'HSPU' in k.tests:
        extra.append(dict(kind='str', n="Flexiones en pino estrictas · TEST", t="1 serie al máximo · cabeza al suelo, brazos bloqueados arriba", tag='MEDICIÓN', min=5, test='HSPU', pattern='vpush', sets={'PUSHBW': 1}, note="Último dato: 6 (2022)."))
    p = None if is1rm or 'HSPU' in k.tests else power(k, 'VIE')
    if 'T2B' in k.tests:
        p = dict(kind='str', n="Toes-to-bar estrictos · TEST", t="1 serie al máximo · sin balanceo, pies a la barra", tag='MEDICIÓN', min=5, test='T2B', pattern='core', note="Último dato: 20 (2022). Va al principio, con el agarre fresco.")
    pr = pair_vie(k)
    return session(k, 'VIE', "Snatch · Strict Press · Front Squat · " + ("Test" if any(t.day == 'VIE' for t in k.tests.values()) else "GPP"),
                   [warm('VIE', 7), p, oly_sn(k)] + pr + extra + [a, wod(k, 'GPP', 'wod', "WOD GPP", 'GPP'), mob(k, 'VIE')])


HOME_T = {
 'PU': ("Flexiones · TEST máximas repeticiones", "1 serie al máximo · pecho a 5 cm del suelo, cuerpo recto, sin parar arriba más de 1\"", 5, 'hpush', "Último dato: 35 (2019)."),
 'CORE': ("Plancha y L-sit · TEST", "Plancha frontal sobre antebrazos: 1 intento al máximo\n3' de descanso\nL-sit: mejor de 3 intentos", 10, 'core', "Corta la plancha cuando la cadera caiga. L-sit: último dato 20\"."),
 'CORE2': ("Plancha lateral y Sorensen · TEST", "Plancha lateral: 1 intento al máximo por lado · 2' entre lados\nSorensen: tronco en el aire, pies sujetos, 1 intento al máximo", 12, 'core', "Sorensen en la cama o el sofá, con alguien o algo que sujete los pies."),
 'HSH': ("Pino contra la pared · TEST", "Mejor de 2 intentos · pecho a la pared, cuerpo recto · 3' entre intentos", 7, 'vpush', "Último dato: 60\".")}


def sab(k):
    i = max(k.w - 1, 0) // 3
    ts = [t for t in k.tests.values() if t.day == 'SAB']
    tb = []
    for t in ts:
        n, x, m, p, note = HOME_T[t.id]
        tb.append(dict(kind='str', n=n, t=x, tag='MEDICIÓN', min=m, test=t.id, pattern=p, note=note))
    core = K.CORE_HOME[k.w % 4] + (K.CORE_PROG[k.bl] if k.bl > 1 else "")
    leg = K.LEG_HOME[k.w % 4]
    t = ("{r} rondas alternando · descanso 45\" al cerrar la ronda\n  A) %s · %s\n  B) Curl femoral deslizante con calcetines · 10–12\n  C) %s · 10+10 a RIR 1\n  D) %s"
         % (K.PUSH_HOME[i % 4], bw_reps(k, 'PU', [.45, .45, .28, .45][i % 4]), leg[0], core))
    a = dict(kind='ss', n="Fuerza en casa · Empuje ⇄ Isquios ⇄ Pierna ⇄ Core", _acc=t, _r=4 if k.w else 2, _cr=['pushhome', 'hamhome', leg[1], 'core'], tag='CASA · FUERZA', pats=['hpush', 'arms', 'knee', 'core'], pattern='hpush', note="Sin material. Si llegas sobrado a las reps, baja más lento o acerca al fallo.".replace("baja más lento o acerca al fallo", "acércate a 1 repetición del fallo"))
    return session(k, 'SAB', "En casa · peso corporal" + (" · Test" if ts else ""), [dict(kind='warmup', n="Calentamiento", t="3' de movilidad articular general + 20 air squats + 10 flexiones + 10 rotaciones de hombro", min=5, pattern='mob')] + tb + [a, wod(k, 'HOME', 'home', "WOD en casa", 'CASA')])


DOM_T = {
 'MOBA': "Tobillo, rodilla a la pared: cm del dedo gordo a la pared con el talón apoyado, por lado\nTest de Thomas: tumbado al borde de la camilla o la cama, cm que le faltan al muslo para quedar horizontal, por lado\nSentadilla profunda con talones apoyados: segundos cómodo, máximo 2:00",
 'MOBB': "De pie, piernas rectas: cm por debajo (+) o por encima (−) del suelo que alcanzan los dedos, subido a un escalón\nApertura sentado contra la pared: cm entre talones",
 'MOBC': "Rotación torácica sentado: grados por lado, con la app de nivel del móvil en el pecho\nEspalda en la pared, brazos arriba: cm que le faltan a las muñecas para tocar",
 'MOBD': "Sentarse y levantarse del suelo: 10 puntos, menos 1 por cada mano o rodilla que apoyes\nEquilibrio a una pierna con ojos cerrados: segundos por lado, mejor de 3\nElevación de talón a una pierna: repeticiones por lado hasta perder altura"}


def dom(k):
    v = k.w % 2
    zs = K.BLOCK_ZONES[k.bl]
    b1 = dict(kind='mob', n="Respiración y movilidad suave", t=seqtxt(K.SOFT[v]), seq=seq(K.SOFT[v]), min=5, pattern='mob')
    t = next((t for t in k.tests.values() if t.day == 'DOM'), None)
    if t: b2 = dict(kind='str', n="Mediciones de movilidad · TEST", t=DOM_T[t.id], tag='MEDICIÓN', min=12, test=t.id, pattern='mob', note="Mide después de la movilidad suave y siempre igual.")
    else: b2 = dict(kind='yoga', n="Movilidad activa", t=seqtxt(K.ACTIVE[v]), seq=seq(K.ACTIVE[v]), tag='ACTIVA', min=12, pattern='mob', note="Control en los rangos finales. Lento y sin dolor.")
    p = [x for z in zs for x in K.ZONES[z][1]]
    b3 = dict(kind='yoga', n="Estiramiento largo · " + " · ".join(K.ZONES[z][0] for z in zs), t=seqtxt(p), seq=seq(p), tag='LARGO', min=24, pattern='mob', note="Intensidad 6–7 de 10, respirando por la nariz.")
    if k.bl == 4: b3['auto'] = 1
    b4 = dict(kind='mob', n="Relajación", t=seqtxt(K.CLOSE), seq=seq(K.CLOSE), min=4, pattern='mob')
    return session(k, 'DOM', "Movilidad · " + (" · ".join(K.ZONES[z][0] for z in zs) if k.bl != 4 else "tus 3 peores zonas"), [b1, b2, b3, b4])


def weekly_sets(week):
    v = {g: 0 for g in GROUPS}
    for s in week['sessions']:
        for b in s['blocks']:
            for x, n in (b.get('sets') or {}).items():
                for g, c in CREDIT[x].items(): v[g] += n * c
    return v


def build_year():
    out = []
    for w in range(49):
        k = Wk(w)
        out.append(dict(week=w, block=k.bl, blocklabel=BLOCKS[k.bl], cw=k.cw, sessions=[f(k) for f in (lun, mar, mie, jue, vie, sab, dom)]))
    return out


if __name__ == '__main__':
    import sys
    Y = build_year()
    for w in map(int, sys.argv[1:]):
        print('\n######## S%d %s cw%s' % (w, Y[w]['blocklabel'], Y[w]['cw']), weekly_sets(Y[w]))
        for s in Y[w]['sessions']:
            print('\n##', s['day'], s['total'], s['focus'])
            for b in s['blocks']: print(" [%d'] %s {%s}%s\n     %s" % (b['min'], b['n'], b.get('tag', ''), ' T:' + b['test'] if b.get('test') else '', "\n     ".join((b['t'].split('\n')) + b.get('bo', []))))
