import sys, pathlib, json, re
sys.path.insert(0, str(pathlib.Path(__file__).parents[1] / 'gen'))
from plan import TESTS, cycle
from sessions import build_year, weekly_sets, t_main
import pools
Y=build_year(); S=[(w,s) for w in Y for s in w['sessions']]

def test_size(): assert len(Y)==49 and len(S)==343
def test_minutes():
    for w,s in S:
        assert s['total']==sum(b['min'] for b in s['blocks'])
        assert s['total']<=75 and (s['day']!='DOM' or s['total']==45),(w['week'],s['day'],s['total'])
def test_jerk_weekly():
    for w in Y: assert any('jerk' in b['n'].lower() for s in w['sessions'] for b in s['blocks']),w['week']
def test_no_fixed_kg_on_lifts():
    for w,s in S:
        for b in s['blocks']:
            if b['kind'] in('main','oly'): assert '{{' in b['t'] and not re.search(r'\d kg',b['t'].replace('+2,5 kg por intento','')),b
def test_banned():
    txt=json.dumps(Y,ensure_ascii=False).lower()
    for x in ('tempo','lesión','rodilla izquierda','fran','murph','cindy','helen','gvt','tabata this'):
        assert not re.search(r'\b'+x+r'\b',txt), x
def test_run_only_air_runner():
    for w,s in S:
        for b in s['blocks']:
            for l in b['t'].split('\n'): assert 'carrera' not in l or 'Air Runner' in l
def test_z2():
    for w in Y:
        b=[b for b in w['sessions'][2]['blocks'] if b.get('sys')in('co','cpi')]; assert len(b)==1 and "Bike Erg" in b[0]['t'] and b[0]['min']>=40
def test_tests_placed():
    for w in range(1,49):
        want={(t.day,t.id) for t in TESTS[cycle(w)[1]]}
        got={(s['day'],b['test']) for s in Y[w]['sessions'] for b in s['blocks'] if b.get('test')}
        assert want==got,(w,want^got)
def test_week0_has_no_tests():
    assert not [b for s in Y[0]['sessions'] for b in s['blocks'] if b.get('test')]
def test_hypertrophy_volume():
    for bl in range(4):
        vs=[weekly_sets(Y[w]) for w in range(1+bl*12,13+bl*12)]
        for g in vs[0]:
            assert sum(v[g] for v in vs)/12>=12,(bl+1,g,sum(v[g] for v in vs)/12)
            assert min(v[g] for v in vs)>=8,(bl+1,g,[v[g] for v in vs])
def test_no_main_lift_twice_a_week():
    for w in Y:
        seen={}
        for s in w['sessions']:
            for b in s['blocks']:
                for l in b.get('lifts',[]): seen.setdefault(l,set()).add(s['day'])
        assert all(len(d)==1 for d in seen.values()),(w['week'],seen)
def test_all_blocks_present():
    for w,s in S:
        if s['day'] in('LUN','MAR','JUE','VIE'):
            k=[b['kind'] for b in s['blocks']]
            assert k[0]=='warmup' and k[-1]=='mob' and any(x in k for x in('cond','wod')),(w['week'],s['day'],k)
def test_wods_do_not_repeat_within_24_weeks():
    last={}
    for w,s in S:
        for b in s['blocks']:
            if b['kind'] in('wod','home') and b['tag'] in('WOD','GPP','CASA'):
                k=(b['tag'],b['n'],b['t']); assert w['week']-last.get(k,-99)>=24,k; last[k]=w['week']
def test_mobility_seconds():
    for z,(n,p) in pools.ZONES.items(): assert sum(s*(2 if sd else 1) for _,s,sd,_ in p)==480,z
    for w in Y:
        d=w['sessions'][6]
        if not any(b.get('test') for b in d['blocks']):
            assert sum(x[1]*(2 if x[2] else 1) for b in d['blocks'] for x in b['seq'])==2700
def test_time_model_matches_v18():
    assert t_main(1,2)==18 and t_main(1,3)==21

def test_technique_matches_load():
    for w,s in S:
        for b in s['blocks']:
            for l in b['t'].split('\n'):
                m=re.search(r'carga de (\d+)RM',l)
                if not m: continue
                rm=int(m[1])
                if '1×15–20' in l or '15–20 con' in l: assert rm>=20,l
                elif '12–15' in l: assert rm>=15,l
                if 'peso corporal' in l: assert '25%' not in l,l
def test_block3_has_speed_work():
    p=lambda bl:{b['t'] for w in Y if w['block']==bl for s in w['sessions'] for b in s['blocks'] if b['kind']=='pow' and not b.get('test')}
    assert not p(3)&(p(1)|p(2))
    assert any('velocidad' in x for w in Y if w['block']==3 for s in w['sessions'] for b in s['blocks'] for x in b.get('bo',[]))
