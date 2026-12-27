# Conectar Salud y la copia automática

Se hace una vez. La app funciona sin esto: siempre puedes escribir los datos a mano y sacar copias desde Ajustes.

Apple Watch y Withings → Apple Salud → Health Auto Export → tu Worker → la app

## 1. Withings → Apple Salud

En la app de Withings, activa Apple Salud para peso, grasa y masa magra. El % de músculo no pasa por Apple Salud: se escribe a mano.

## 2. Worker en Cloudflare (desde el ordenador)

1. En tu cuenta de Cloudflare, crea un espacio **KV** llamado `rs27`.
2. Crea un **Worker** nuevo llamado `rs27-salud`. No uses el de Vita.
3. Sustituye su código por el de `2027/worker/worker.js` y publícalo.
4. En la configuración del Worker, añade el enlace a KV: nombre `DB`, espacio `rs27`.
5. Añade una variable de tipo **secreto** llamada `KEY`, con una clave larga que genere tu gestor de contraseñas. Mínimo 16 caracteres.
6. Apunta la dirección del Worker: `https://rs27-salud.….workers.dev`.

No pegues la clave en chats, notas compartidas ni en este repositorio.

## 3. La app

Ajustes → Salud automática y copia → pega la dirección y la clave → Conectar.

## 4. Health Auto Export (iPhone)

Crea una automatización de tipo **REST API**:

| Campo | Valor |
|---|---|
| URL | la dirección del Worker, terminada en `/ingest` |
| Cabecera | `Authorization` con el valor `Bearer ` seguido de tu clave |
| Tipo de datos | Health Metrics |
| Métricas | Resting Heart Rate, Heart Rate Variability, Sleep Analysis, Weight, Body Fat Percentage, Lean Body Mass, VO2 Max |
| Formato | JSON |
| Periodo | últimos 7 días |
| Agrupar | por día |
| Frecuencia | cada día o cada pocas horas |

Los nombres de los menús pueden variar según la versión. Ejecútala una vez a mano y comprueba en la app, en Salud, que aparece el día de hoy.

- iOS no deja leer Salud con el iPhone bloqueado, así que un envío puede retrasarse. Al cubrir 7 días, el siguiente rellena el hueco.
- Enviar lo mismo dos veces no duplica nada.

## Copia

Con la conexión hecha, cada cambio se guarda en tu Worker a los pocos segundos, y se conserva una copia de cada uno de los últimos 90 días. En un móvil nuevo, conecta la app y te ofrecerá usar la de la nube. Mientras no elijas, ese móvil no guarda copias, así que no puede pisar la buena.
