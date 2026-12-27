"""Bibliotecas: accesorios, WODs, ESD y movilidad."""

# ── WODs · (formato, minutos, líneas). Sin nombres propios. Carrera solo en Air Runner. ──
CF = [
 ("AMRAP 8'", 8, "10 wall balls 9 kg a 3 m|10 box jumps 60 cm|10 calorías remo"),
 ("EMOM 9' alternando", 9, "1) 12 calorías Assault Bike|2) 12 kettlebell swings 32 kg|3) 8 burpees sobre barra"),
 ("AMRAP 8'", 8, "5 power clean 60 kg|10 toes to bar|30 dobles saltos de comba"),
 ("3 rondas por tiempo (cap 9')", 9, "250 m remo|12 peso muerto 80 kg|9 burpees"),
 ("4 rondas por tiempo (cap 9')", 9, "10 snatch alternos con mancuerna 22,5 kg|12 calorías bici|10 goblet squats 24 kg"),
 ("AMRAP 8'", 8, "8 push press con mancuernas 2×20 kg|8+8 step-ups a cajón con mancuernas 2×15 kg|8 burpees"),
 ("Por tiempo (cap 9')", 9, "40 wall balls 9 kg|30 calorías remo|20 kettlebell swings 24 kg|10 dominadas pecho-barra"),
 ("EMOM 9' alternando", 9, "1) 3 clean & jerk 70 kg|2) 15 calorías Assault Bike|3) 12 toes to bar"),
 ("AMRAP 8'", 8, "6 dominadas|12 kettlebell swings 24 kg|200 m carrera en Air Runner"),
 ("21-15-9 por tiempo (cap 8')", 8, "Calorías Assault Bike|Box jumps 60 cm"),
 ("5 rondas por tiempo (cap 9')", 9, "8 hang power clean 50 kg|8 burpees sobre barra|30 dobles saltos de comba"),
 ("AMRAP 8'", 8, "8 thrusters con mancuernas 2×17,5 kg|10 toes to bar|12 calorías Bike Erg"),
 ("EMOM 8' alternando", 8, "1) 14 calorías Ski Erg|2) 12 wall balls 9 kg a 3 m"),
 ("4 rondas por tiempo (cap 9')", 9, "200 m carrera en Air Runner|10 dominadas pecho-barra|12 zancadas con kettlebells 2×16 kg"),
 ("AMRAP 8'", 8, "6 power snatch 40 kg|8 burpees sobre barra|10 calorías remo"),
 ("Por tiempo (cap 9')", 9, "30 calorías Ski Erg|30 box step-overs con mancuernas 2×15 kg|30 toes to bar"),
 ("3 rondas por tiempo (cap 9')", 9, "15 calorías Assault Bike|12 devil press con mancuernas 2×15 kg|30 dobles saltos de comba"),
 ("EMOM 9' alternando", 9, "1) 10 thrusters 40 kg|2) 14 calorías remo|3) 10 burpees al cajón 60 cm"),
 ("AMRAP 8'", 8, "10 kettlebell clean & jerk 20 kg (5+5)|10 wall balls 9 kg a 3 m|10 calorías Echo Bike"),
 ("6 rondas por tiempo (cap 9')", 9, "5 hang squat clean 50 kg|7 dominadas|9 calorías bici"),
 ("AMRAP 8'", 8, "20 m sled push 80 kg|10 burpees|10 kettlebell swings 32 kg"),
 ("Por tiempo (cap 9')", 9, "500 m remo|30 wall balls 9 kg a 3 m|20 burpees sobre remo|10 power clean 70 kg"),
 ("EMOM 8' alternando", 8, "1) 12 box jumps 60 cm + 4 flexiones|2) 14 calorías Echo Bike"),
 ("4 rondas por tiempo (cap 9')", 9, "12 calorías Ski Erg|10 snatch alternos con mancuerna 25 kg|10 toes to bar"),
]
GPP = [
 ("3 rondas (cap 8')", 8, "300 m carrera en Air Runner|12 goblet squats 24 kg|15 sit-ups"),
 ("AMRAP 8'", 8, "20 m farmer carry 2×32 kg|8+8 step-ups a cajón con mancuernas 2×15 kg|10 calorías Bike Erg"),
 ("EMOM 9' alternando", 9, "1) 12 calorías remo|2) 10 zancadas caminando con mancuernas 2×15 kg|3) 40\" plancha"),
 ("3 rondas (cap 8')", 8, "400 m remo|12 wall balls 9 kg|10 kettlebell clean 24 kg (5+5)"),
 ("AMRAP 8'", 8, "10 thrusters con mancuernas 2×15 kg|10 remos en anillas|200 m carrera en Air Runner"),
 ("AMRAP 8'", 8, "10 kettlebell swings 24 kg|15 air squats|10 calorías bici"),
 ("3 rondas (cap 8')", 8, "12 calorías remo|10 zancadas inversas con mancuernas 2×15 kg|10 flexiones estrictas"),
 ("EMOM 8' alternando", 8, "1) 15 calorías Assault Bike|2) 12 goblet squats 32 kg"),
 ("3 rondas (cap 8')", 8, "300 m carrera en Air Runner|15 wall balls 9 kg|10 burpees"),
 ("AMRAP 8'", 8, "20 m sled push 60 kg|20 m farmer carry 2×32 kg|10 calorías Ski Erg"),
 ("4 rondas (cap 8')", 8, "10 calorías Ski Erg|8+8 remo con mancuerna 25 kg|10 sit-ups"),
 ("EMOM 9' alternando", 9, "1) 20 m overhead carry con mancuernas 2×17,5 kg|2) 12 calorías Bike Erg|3) 30\" hollow hold"),
 ("AMRAP 8'", 8, "12 calorías Echo Bike|10 ball slams 15 kg|20 m bear crawl"),
 ("3 rondas (cap 8')", 8, "20 m zancadas con saco 20 kg|12 calorías remo|12 kettlebell swings 24 kg"),
 ("AMRAP 8'", 8, "6+6 windmill con kettlebell 16 kg|12 calorías bici|10 box step-ups 50 cm"),
 ("EMOM 8' alternando", 8, "1) 40 m farmer carry 2×32 kg|2) 14 calorías remo"),
 ("4 rondas (cap 8')", 8, "200 m carrera en Air Runner|10 ball slams 15 kg|10 remos en anillas"),
 ("AMRAP 8'", 8, "20 m suitcase carry 32 kg por lado|10 goblet squats 24 kg|10 calorías Ski Erg"),
 ("3 rondas (cap 8')", 8, "15 calorías Bike Erg|10 peso muerto con kettlebells 2×32 kg|40\" plancha"),
 ("EMOM 9' alternando", 9, "1) 10 kettlebell clean & press 20 kg (5+5)|2) 12 calorías Ski Erg|3) 12 sit-ups"),
 ("AMRAP 8'", 8, "250 m remo|10 flexiones estrictas|10 zancadas con kettlebells 2×16 kg"),
 ("4 rondas (cap 8')", 8, "20 m sled drag 60 kg|10 burpees|8 toes to bar"),
 ("AMRAP 8'", 8, "10 calorías Assault Bike|4+4 turkish sit-up 16 kg|12 air squats"),
 ("3 rondas (cap 8')", 8, "20 m front rack carry 2×24 kg|12 wall balls 9 kg|15 calorías bici"),
]
HOME = [
 ("AMRAP 20'", 20, "10 burpees|20 air squats|30 hollow rocks"),
 ("5 rondas por tiempo · cap 18'", 18, "20 zancadas alternas|15 flexiones|10 burpees"),
 ("EMOM 20' alternando", 20, "1) 12 burpees|2) 20 air squats|3) 15 flexiones|4) 40\" hollow hold"),
 ("Escalera 10 a 1 · cap 18'", 18, "Burpees|Flexiones|Air squats"),
 ("Tabata × 4 ejercicios (16')", 16, "Air squats · flexiones · zancadas · hollow hold|8×20\"/10\" cada uno, 1' entre bloques"),
 ("AMRAP 18'", 18, "5 burpees|10 flexiones|15 air squats|30\" hollow hold"),
 ("4 rondas por tiempo · cap 18'", 18, "50 air squats|25 flexiones|15 burpees"),
 ("Burpees + squats en escalera (cap 20')", 20, "Minuto 1: 3 burpees + 6 air squats · +1 burpee y +2 squats cada minuto"),
 ("3 rondas por tiempo · cap 18'", 18, "40 zancadas alternas|30 air squats|20 flexiones|10 burpees"),
 ("AMRAP 20'", 20, "20 mountain climbers|12 flexiones|12 squat jumps|20 m bear crawl"),
 ("EMOM 18' alternando", 18, "1) 15 squat jumps|2) 12 flexiones diamante|3) 45\" plancha con toques de hombro"),
 ("6 rondas por tiempo · cap 18'", 18, "12 burpees|16 zancadas saltadas|20 sit-ups"),
 ("Escalera 2-4-6-8… · AMRAP 16'", 16, "Flexiones pica|Burpees|Zancadas alternas"),
 ("AMRAP 18'", 18, "30\" pino contra la pared|15 air squats|10 burpees|15 V-ups"),
 ("Tabata × 4 ejercicios (16')", 16, "Mountain climbers · squat jumps · flexiones · V-ups|8×20\"/10\" cada uno, 1' entre bloques"),
 ("Por tiempo · cap 20'", 20, "100 air squats|80 mountain climbers|60 zancadas alternas|40 flexiones|20 burpees"),
 ("EMOM 20' alternando", 20, "1) 10 burpees con salto de rana|2) 45\" sentadilla isométrica en pared|3) 15 flexiones|4) 15 V-ups"),
 ("5 rondas · 40\"/20\" (20')", 20, "Burpees · zancadas saltadas · flexiones · plancha dinámica|40\" de trabajo y 20\" de cambio en cada una"),
 ("AMRAP 20'", 20, "8 flexiones pica|16 zancadas inversas|24 sit-ups|8 burpees"),
 ("8 rondas por tiempo · cap 18'", 18, "6 burpees|8 flexiones|12 air squats"),
 ("EMOM 18' alternando", 18, "1) 14 burpees|2) 24 air squats|3) 40\" hollow hold"),
 ("AMRAP 16'", 16, "10 squat jumps|10 flexiones con palmada o rápidas|20 mountain climbers|10 V-ups"),
 ("4 rondas por tiempo · cap 20'", 20, "40 mountain climbers|30 air squats|20 zancadas alternas|10 flexiones|10 burpees"),
 ("Pirámide 5-10-15-20-15-10-5 · cap 20'", 20, "Air squats|Flexiones|Sit-ups"),
]
EASY = {'CF': ("AMRAP 7' cómodo", 7, "10 goblet squats 20 kg|10 calorías bici|10 kettlebell swings 20 kg"),
        'GPP': ("3 rondas cómodas (cap 7')", 7, "200 m carrera en Air Runner|10 flexiones|20 m farmer carry 2×24 kg"),
        'HOME': ("AMRAP 12' cómodo", 12, "10 air squats|8 flexiones|10 zancadas alternas|20\" hollow hold")}

# ── Accesorios · 4 por hueco. (nombre, carga de trabajo) ──
ACC = {
 'tri_lun': [("Extensión de tríceps sobre la cabeza en polea", "carga de 12RM"), ("Press francés con barra Z", "30 kg"),
             ("Rompecráneos con mancuernas", "2×12,5 kg"), ("Extensión de tríceps cruzada en polea", "carga de 12RM")],
 'esp': [("Remo con apoyo de pecho", "carga de 12RM"), ("Jalón al pecho, agarre neutro", "carga de 12RM"),
         ("Remo en polea a una mano", "carga de 12RM"), ("Pullover en polea", "carga de 12RM")],
 'lat': [("Elevación lateral en polea a una mano", "7–9 kg"), ("Elevación lateral en banco inclinado", "2×8 kg"),
         ("Elevación lateral con mancuernas", "2×10 kg"), ("Elevación lateral en máquina", "carga de 15RM")],
 'trap': [("Encogimientos con barra", "110 kg"), ("Encogimientos con mancuernas", "2×40 kg"),
          ("Remo al mentón ancho en polea", "carga de 12RM"), ("Encogimientos en banco inclinado", "2×32,5 kg")],
 'bi_mie': [("Curl martillo con mancuernas", "2×16 kg"), ("Curl predicador (banco Scott)", "carga de 12RM"),
            ("Curl martillo en cuerda", "carga de 12RM"), ("Curl inverso con barra Z", "22,5 kg")],
 'tri_mie': [("Extensión de tríceps en polea con cuerda", "carga de 15RM"), ("Extensión de tríceps sobre la cabeza con mancuerna", "22,5 kg"),
             ("Pushdown con barra V", "carga de 12RM"), ("Kickback en polea", "carga de 15RM")],
 'delt': [("Pájaros en polea (deltoides posterior)", "carga de 20RM"), ("Elevación lateral en polea cruzada", "carga de 20RM"),
          ("Face pull con cuerda", "carga de 20RM"), ("Elevación en Y con mancuernas", "2×6 kg")],
 'uni': [("Bulgarian split squat con mancuernas", "2×20 kg"), ("Step-up a cajón con mancuernas", "2×20 kg"),
         ("Zancada inversa con mancuernas", "2×22,5 kg"), ("Bulgarian split squat con pie delantero elevado", "2×17,5 kg")],
 'ham': [("Curl femoral tumbado", "carga de 12RM"), ("Curl femoral sentado", "carga de 12RM"),
         ("Curl femoral a una pierna", "carga de 12RM"), ("Curl femoral con fitball o TRX", "peso corporal")],
 'calf': [("Gemelo de pie en máquina", "carga de 15RM"), ("Gemelo sentado en máquina", "carga de 15RM"),
          ("Gemelo en prensa", "carga de 15RM"), ("Gemelo a una pierna con mancuerna", "20 kg")],
 'bi_vie': [("Curl inclinado con mancuernas", "2×12 kg"), ("Curl bayesian en polea", "carga de 12RM"),
            ("Curl inclinado martillo", "2×12 kg"), ("Curl concentrado", "14 kg")],
}
TECH = [
 ("MYO", "Myo-reps: activación 12–15 con {c} a RIR 1 + 4 mini-series de 4 · 15\" entre ellas"),
 ("PARCIALES", "10–12 completas con {c} a RIR 0 + 6–8 parciales en la mitad estirada"),
 ("DROP", "12 con {c} → −25% → máx → −25% → máx"),
 ("MATCH", "Myo-rep match: 1×15–20 con {c} a RIR 1; 20\" y mini-series hasta igualar esas reps"),
]
TECH_RM = {"MYO": "carga de 15RM", "PARCIALES": "carga de 12RM", "DROP": "carga de 12RM", "MATCH": "carga de 20RM"}


def tech_text(tn, tx, load):
    """La carga sigue a las repeticiones de la técnica."""
    if load == "peso corporal":
        return "10–15 a RIR 1" if tn != "PARCIALES" else "10–12 completas a RIR 0 + 6–8 parciales en la mitad estirada"
    if load.startswith("carga de"): load = TECH_RM[tn]
    elif tn == "MATCH": load = "un 15 % menos de " + load
    return tx.format(c=load)


TECH_NOTE = {
 "MYO": "Myo-reps: la activación se queda a 1 rep del fallo; si una mini-serie no sale con 4, cierras ahí.",
 "PARCIALES": "Parciales: tras la última completa, sigue en la mitad de recorrido donde el músculo está estirado.",
 "DROP": "Drop set: quita carga sin descanso. Fallo técnico en cada tramo, nunca con mala forma.",
 "MATCH": "Myo-rep match: si necesitas más de 4 mini-series para igualar, baja la carga la próxima vez."}
DOUBLE = "Doble progresión: cuando llegues al tope de reps en todas las rondas, sube el peso."

POWER = {
 'LUN': [("Salto al cajón", "4×3 saltos al cajón · baja andando · 45\" entre series"),
         ("Salto horizontal", "4×3 saltos horizontales a dos pies · 45\" entre series"),
         ("Salto con contramovimiento", "4×3 saltos verticales máximos · 45\" entre series"),
         ("Salto desde sentado", "4×3 saltos al cajón desde sentado · 45\" entre series")],
 'VIE': [("Pase de pecho con balón medicinal", "4×4 pases a la pared con 6 kg · 45\" entre series"),
         ("Lanzamiento por encima", "4×4 lanzamientos por encima de la cabeza con 6 kg · 45\" entre series"),
         ("Lanzamiento rotacional", "4×6 lanzamientos rotacionales (3+3) con 6 kg · 45\" entre series"),
         ("Slam con balón", "4×4 slams con 15 kg · 45\" entre series")]}

# Bloque 3: velocidad y reactividad
SPEED = {
 'LUN': [("Saltos reactivos", "5×5 saltos seguidos con mínimo contacto en el suelo · 40\" entre series"),
         ("Salto tras caída", "5×3 saltos tras caer de un cajón de 30 cm · 45\" entre series"),
         ("Triple salto a dos pies", "5×3 saltos seguidos hacia delante · 45\" entre series"),
         ("Salto con rebote", "5×4 saltos verticales con rebote · 40\" entre series")],
 'VIE': [("Sprint desde parado", "6×6\" Assault Bike desde parado, a tope · 40\" suaves"),
         ("Pase de pecho rápido", "5×5 pases rápidos a la pared con 4 kg · 40\" entre series"),
         ("Sprint lanzado", "6×6\" Bike Erg a máxima cadencia · 40\" suaves"),
         ("Slam rápido", "5×5 slams rápidos con 9 kg · 40\" entre series")]}

PULL_BW = ["Dominadas supinas estrictas", "Dominadas pronas estrictas", "Dominadas supinas con 2\" de pausa arriba", "Dominadas neutras estrictas"]
PUSH_BW = [("flexiones con pies elevados", "PU", 0.4), ("fondos en anillas", "DIPR", 0.45), ("flexiones diamante", "PU", 0.35)]
CORE_HOME = ["L-sit entre sillas o en el suelo · 3 intentos de 10–20\"", "Plancha frontal · 60–75\"",
             "Plancha lateral · 40\" por lado", "Pino contra la pared · 40\""]
CORE_PROG = {1: "", 2: " · +10\" sobre el bloque 1", 3: " · +20\" sobre el bloque 1", 4: " · cerca de tu máximo"}
PUSH_HOME = ["Flexiones con pies en el sofá", "Flexiones diamante", "Flexiones archer", "Flexiones con manos en dos libros (más recorrido)"]
LEG_HOME = [("Sentadilla búlgara con pie en el sofá", 'leghome'), ("Puente a una pierna con el talón en el sofá", 'hamhome'),
            ("Sentadilla a una pierna a la silla", 'leghome'), ("Peso muerto a una pierna con mochila cargada", 'hamhome')]

# ── Movilidad · posturas (nombre, segundos por lado o totales, ¿por lados?, descripción). 8' por zona ──
ZONES = {
 'tobillo': ("Tobillo", [("Rodilla a la pared", 120, 1, "Talón pegado al suelo; empuja la rodilla por encima del segundo dedo."),
                         ("Sóleo en escalón, rodilla flexionada", 120, 1, "Antepié en el escalón; deja caer el talón.")]),
 'flexor': ("Flexor de cadera", [("Psoas en zancada baja", 120, 1, "Aprieta el glúteo de atrás y mete la pelvis."),
                                 ("Cuádriceps en sofá (couch stretch)", 120, 1, "Empeine en la pared, tronco alto, costillas abajo.")]),
 'gluteo': ("Glúteo", [("Paloma", 120, 1, "Tibia lo más paralela que puedas; pecho hacia delante."),
                       ("Figura 4 tumbado", 120, 1, "Tobillo sobre el muslo contrario; tira del muslo hacia ti.")]),
 'hombro': ("Hombro", [("Pectoral en marco de puerta", 120, 1, "Codo a 90°; gira el pecho hacia fuera."),
                       ("Rotación interna con toalla tras la espalda", 120, 1, "Tira suave hacia arriba, sin dolor.")]),
 'dorsal': ("Dorsal", [("Dorsal en banco, un brazo", 120, 1, "Codo en el banco; lleva la axila al suelo."),
                       ("Postura del niño lateral", 120, 1, "Camina las manos a un lado y respira en el costado.")]),
 'toracica': ("Torácica", [("Libro abierto", 120, 1, "Rodillas juntas; abre el brazo y sigue la mano con la mirada."),
                           ("Hilo en la aguja", 120, 1, "Pasa el brazo por debajo y apoya el hombro.")]),
 'isquios': ("Isquios", [("Isquio tumbado con banda", 120, 1, "Rodilla casi recta, pelvis quieta."),
                         ("Pirámide", 120, 1, "Bisagra desde la cadera, espalda larga.")]),
 'aductores': ("Aductores", [("Zancada lateral larga", 120, 1, "Cadera atrás, pie estirado apoyado."),
                             ("Rana a un lado", 120, 1, "Una pierna doblada, la otra recta; mece y sostén.")]),
 'gemelo': ("Gemelo", [("Gemelo en pared, pierna recta", 120, 1, "Talón de atrás clavado."),
                       ("Perro boca abajo a una pierna", 120, 1, "Empuja el talón hacia el suelo.")]),
}
BLOCK_ZONES = {0: ['tobillo', 'flexor', 'hombro'], 1: ['tobillo', 'flexor', 'gluteo'], 2: ['hombro', 'dorsal', 'toracica'],
               3: ['isquios', 'aductores', 'gemelo'], 4: ['tobillo', 'isquios', 'hombro']}
SOFT = [[("Respiración nasal tumbado", 120, 0, "4\" inspirar, 6\" espirar."), ("Gato-vaca", 60, 0, "Mueve vértebra a vértebra."),
         ("Perro boca abajo pedaleando", 60, 0, "Alterna talones."), ("Malasana", 60, 0, "Sentadilla profunda; codos abren rodillas.")],
        [("Respiración en postura del niño", 120, 0, "Respira hacia la espalda."), ("Balanceo en cuadrupedia", 60, 0, "Cadera atrás y adelante."),
         ("Esfinge a cobra", 60, 0, "Sube sin apretar la lumbar."), ("Malasana", 60, 0, "Sentadilla profunda; codos abren rodillas.")]]
ACTIVE = [[("CARs de cadera", 90, 1, "Círculos lentos y máximos, tronco quieto."), ("90/90 con elevación del pie de atrás", 90, 1, "Levanta el pie sin mover el tronco."),
           ("CARs de hombro", 60, 1, "Círculo completo, costillas abajo."), ("Rotación torácica en cuadrupedia", 60, 1, "Mano en la nuca; abre y cierra."),
           ("Elevaciones de pierna recta sentado", 60, 1, "Manos a los lados del muslo; sube 2 cm y sostén.")],
          [("Cossack squat lento", 120, 0, "Alterna lados; talón apoyado."), ("Ángeles en la pared", 120, 0, "Muñecas y lumbar pegadas."),
           ("Elevación activa de rodilla de pie", 60, 1, "Sostén 5\" arriba, sin inclinarte."), ("Tibial: puntas arriba apoyado en pared", 120, 0, "Series de 15 con pausa."),
           ("CARs de hombro", 60, 1, "Círculo completo, costillas abajo."), ("Puente de glúteo a una pierna", 60, 1, "Sube y sostén 3\".")]]
CLOSE = [("Piernas en la pared, respiración nasal", 180, 0, "4\" inspirar, 8\" espirar."), ("Savasana", 60, 0, "Suelta todo.")]
HANG = ("Colgado pasivo en barra", 45, 0, "Hombros sueltos; respira.")
