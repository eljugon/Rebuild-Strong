"""Calendario 2027: fechas, olas escalonadas y tests rotativos."""
from collections import namedtuple
from datetime import date, timedelta

START = date(2027, 1, 11)
Test = namedtuple('Test', 'id day label kind fields')

# levantamiento -> (semana de ciclo del 1RM, día)
LIFTS = {'JK': (1, 'MAR'), 'SN': (2, 'VIE'), 'PP': (4, 'LUN'), 'FS': (5, 'VIE'), 'CL': (6, 'MAR'),
         'WPU': (7, 'LUN'), 'SP': (8, 'VIE'), 'DL': (9, 'JUE'), 'BP': (10, 'MAR'), 'BS': (11, 'LUN')}
NAMES = {'JK': 'Split Jerk', 'SN': 'Snatch', 'PP': 'Push Press', 'FS': 'Front Squat', 'CL': 'Squat Clean',
         'WPU': 'Dominada estricta lastrada', 'SP': 'Strict Press', 'DL': 'Deadlift', 'BP': 'Bench Press', 'BS': 'Back Squat'}


def week_date(w):
    return START + timedelta(weeks=w)


def cycle(w):
    return ((w - 1) // 12 + 1, (w - 1) % 12 + 1)


def phase(lift, cw):
    d = (cw - LIFTS[lift][0]) % 12
    return ('T' if d == 0 else 'V' if d <= 5 else 'I' if d <= 9 else 'P', d)


def _t(id, day, label, kind, *fields):
    return Test(id, day, label, kind, list(fields) or [id])


TESTS = {
    1: [_t('JK', 'MAR', 'Jerk 1RM', '1rm'), _t('QSYM', 'LUN', 'Simetría de cuádriceps', 'cuerpo', 'QUAD_I', 'QUAD_D'),
        _t('Z2', 'MIE', 'Base Z2', 'motor', 'Z2M', 'Z2DR'), _t('PU', 'SAB', 'Flexiones', 'cuerpo')],
    2: [_t('SN', 'VIE', 'Snatch 1RM', '1rm'), _t('DIPR', 'JUE', 'Fondos a repeticiones', 'cuerpo'),
        _t('MOBA', 'DOM', 'Tobillo, flexor de cadera y sentadilla profunda', 'movilidad', 'ANK_I', 'ANK_D', 'THOM_I', 'THOM_D', 'DSQ')],
    3: [_t('POW', 'LUN', 'Saltos y balón medicinal', 'potencia', 'VJ', 'BJ', 'MBT'), _t('PEN3', 'MAR', 'Pendlay 3RM', '3rm'),
        _t('ALAC', 'LUN', 'Aláctico 6×10"', 'motor', 'ACAL', 'ADROP'), _t('CORE', 'SAB', 'Plancha y L-sit', 'cuerpo', 'PLK', 'LSIT')],
    4: [_t('PP', 'LUN', 'Push press 1RM', '1rm'), _t('MOBB', 'DOM', 'Isquios y aductores', 'movilidad', 'FOLD', 'ADD')],
    5: [_t('FS', 'VIE', 'Front squat 1RM', '1rm'), _t('LACT', 'JUE', "Láctico 5×1'", 'motor', 'LTOT', 'LMIN'),
        _t('GRIP', 'MIE', 'Agarre y colgado', 'cuerpo', 'GRIP_I', 'GRIP_D', 'HANG')],
    6: [_t('CL', 'MAR', 'Clean 1RM', '1rm'), _t('DIP5', 'JUE', 'Fondos lastrados 5RM', '5rm'), _t('PULL', 'JUE', 'Dominadas', 'cuerpo')],
    7: [_t('WPU', 'LUN', 'Dominada lastrada 1RM', '1rm'), _t('THR', 'JUE', "Umbral 10'", 'motor'),
        _t('CORE2', 'SAB', 'Plancha lateral y Sorensen', 'cuerpo', 'SPL_I', 'SPL_D', 'SOR')],
    8: [_t('SP', 'VIE', 'Press estricto 1RM', '1rm'), _t('PEN5', 'MAR', 'Pendlay 5RM', '5rm'),
        _t('MOBC', 'DOM', 'Torácica y hombro', 'movilidad', 'THOR_I', 'THOR_D', 'SHO')],
    9: [_t('DL', 'JUE', 'Peso muerto 1RM', '1rm'), _t('ROW2K', 'MAR', 'Remo 2.000 m y caída de FC', 'motor', 'R2K', 'HRR'),
        _t('HSPU', 'VIE', 'Flexiones en pino', 'cuerpo')],
    10: [_t('BP', 'MAR', 'Banca 1RM', '1rm'), _t('T2B', 'VIE', 'Toes-to-bar', 'cuerpo'), _t('HSH', 'SAB', 'Pino en la pared', 'cuerpo')],
    11: [_t('BS', 'LUN', 'Back squat 1RM', '1rm'), _t('RROW', 'JUE', 'Ring rows', 'cuerpo')],
    12: [_t('DIP3', 'JUE', 'Fondos lastrados 3RM', '3rm'),
         _t('MOBD', 'DOM', 'Suelo, equilibrio y talones', 'movilidad', 'SRT', 'BAL_I', 'BAL_D', 'HEEL_I', 'HEEL_D')],
}
