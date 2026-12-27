import sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).parents[1] / 'gen'))
from datetime import date, timedelta
from plan import week_date, cycle, phase, TESTS, LIFTS

def test_dates():
    assert week_date(0)==date(2027,1,11) and week_date(1)==date(2027,1,18)
    assert week_date(48)+timedelta(6)==date(2027,12,19)
    assert cycle(13)==(2,1) and cycle(48)==(4,12)

def test_wave_rules():
    for cw in range(1,13):
        heavy=[d for l,(t,d) in LIFTS.items() if phase(l,cw)[0] in 'PT']
        assert len(heavy)<=3 and len(set(heavy))==len(heavy)
        assert sum(phase(l,cw)[0]=='T' for l in LIFTS)<=1

def test_rm_not_on_1rm_day():
    for cw,ts in TESTS.items():
        d1={t.day for t in ts if t.kind=='1rm'}; assert len(d1)<=1
        assert not d1 & {t.day for t in ts if t.kind in('3rm','5rm')}

def test_every_indicator_once():
    ids=[t.id for ts in TESTS.values() for t in ts]
    assert len(ids)==len(set(ids))
    f=[x for ts in TESTS.values() for t in ts for x in t.fields]
    assert len(f)==len(set(f))

def test_1rm_matches_lifts():
    got={t.id:(cw,t.day) for cw,ts in TESTS.items() for t in ts if t.kind=='1rm'}
    assert got==LIFTS
