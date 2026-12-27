# Rebuild Strong

Rebuild Strong is a mobile-first training program app prototype built around the El Toro Training methodology.

## 🚀 Product Vision
A premium training companion for athletes who want structured strength, conditioning and progression tracking — without complexity.

## 🧠 Current Status
- Mobile-first web prototype
- 12-week structured program (v18 · Conjugado-Powerbuilding + ESD, 7 sesiones/semana: 4 de fuerza, Cardiac Output, casa y yoga)
- iPhone-style UI (PWA-ready base)
- Fully static (no user tracking yet)

## 🧱 Next Architecture (Target)

src/   data/          Program & exercises (JSON)   components/    UI building blocks   screens/       App views   services/      Logic (progression, storage)

## 🗺️ Roadmap

### Phase 1 — Stabilise (NOW)
- Document product & architecture
- Define data model
- Prepare PWA basics

### Phase 2 — Refactor
- Extract program into JSON
- Separate CSS & JS
- Add local progress tracking

### Phase 3 — Product
- Workout logging
- Progress tracking
- Personalization (1RM)

### Phase 4 — iPhone App
- SwiftUI
- Local storage + sync
- App Store ready

## 📝 Logs de sesión → BTWB (vía Vita)

El detalle de cada sesión incluye **Propuesta de logs**: la sesión se divide en los logs reales de BTWB
(básicos, superseries, acondicionamiento/WOD), cada uno editable, y «Aceptar y loguear todos» marca la sesión
como hecha y prepara el lote para el agente Vita. Contrato y gancho de envío: [`docs/vita-btwb-logs.md`](docs/vita-btwb-logs.md).

**Envío automático a Vita**: al aceptar, la app hace `POST` del lote a
`https://rebuild-strong-vita.eljugon.workers.dev/`, que lo reenvía a Vita. Así funciona en el iPhone y en
GitHub Pages, sin extensión y sin pegar en el chat. En el escritorio, la extensión de
[`extension/`](extension/README.md) es opcional: si está instalada, sustituye ese transporte y pega el
mensaje en el chat de Vita en Grok.

## 🐂 Icono (pantalla de inicio)

El icono de la app es el logo de El Toro (`icons/`): `apple-touch-icon.png` 180×180 (iPhone),
167/152 (iPad), `icon-192.png` / `icon-512.png` (manifest) y `favicon-32.png`. Los PNG se generan desde el logo
original, en negro sobre fondo rosa `#ff6ef5` (paleta de Brute: negro, rosa `#ff6ef5`, verde `#61fa69`, blanco) con margen para las esquinas redondeadas de iOS.

## 🎨 Diseño

El aspecto sigue la identidad de [Brute](https://www.brutetraining.com/): negro puro, titulares en rosa, etiquetas y
botón principal (píldora) en verde, botones secundarios rectangulares con contorno rosa y rejilla verde de fondo.
Tipografías libres (OFL) servidas desde `fonts/`: Familjen Grotesk (texto y titulares) y Doto (acento dot-matrix).

## ✅ Cómo probar

**Logs → Vita** (el iPhone y GitHub Pages usan el Worker; la extensión de escritorio es opcional, ver [`extension/README.md`](extension/README.md)):
1. Abre https://eljugon.github.io/Rebuild-Strong/, entra en una sesión y pulsa **Aceptar y loguear todos**.
2. La sesión pasa a ✓ Hecha y la app muestra **Enviado a Vita** cuando el Worker acepta el lote.
   Vita responde con el resultado de cada log en BTWB.
3. En Chrome/Edge, si quieres el camino del chat de Grok en lugar del Worker: instala la extensión
   (`chrome://extensions` → Modo desarrollador → *Cargar descomprimida* → `extension/`),
   ten la sesión iniciada en Grok y, en el popup, pon la URL del chat de Vita y pulsa «Enviar prueba».
   Con la extensión cargada, al aceptar se abre o activa Grok y el mensaje (resumen + JSON) se envía solo.

**Icono de El Toro en el iPhone**:
1. Si ya tenías la app en la pantalla de inicio con el icono anterior (naranja), bórrala (iOS guarda el icono al añadirla).
2. En Safari abre https://eljugon.github.io/Rebuild-Strong/ (si ves el icono viejo, recarga la página;
   GitHub Pages puede tardar unos minutos en publicar).
3. Pulsa Compartir → **Añadir a pantalla de inicio**: la vista previa y el icono deben mostrar el logo de El Toro.

## ▶️ Run locally

python3 -m http.server 8000

Open:
http://localhost:8000

---

⚠️ This repo is currently a prototype. The goal is to evolve it into a real produc

## Rebuild Strong 2027

El programa de todo el año vive en [`2027/`](2027/) y se abre en `https://eljugon.github.io/rebuild-strong/2027/`. No comparte datos con el v18.

- Generar la app: `python3 2027/gen/build.py`
- Pruebas: `python3 -m pytest 2027/tests -q` y `node --test 2027/tests/*.test.*js` (la de la app necesita `jsdom`)
- Conectar Salud y la copia automática: [`2027/SALUD.md`](2027/SALUD.md)
