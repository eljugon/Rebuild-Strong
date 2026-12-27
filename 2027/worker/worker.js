/* Rebuild Strong 2027 · Worker privado de Salud y copia de seguridad.
   Variables: KEY (secreto) · DB (espacio KV). Sin claves en este archivo. */
const APP = "https://eljugon.github.io", MAX = 4 * 1024 * 1024;
const MAP = { resting_heart_rate: "fc", heart_rate_variability: "hrv", sleep_analysis: "sueno", weight_body_mass: "peso", body_mass: "peso", weight: "peso",
  lean_body_mass: "magra", body_fat_percentage: "grasa", vo2_max: "vo2w", vo2max: "vo2w" };
const r1 = v => Math.round(v * 10) / 10, mean = a => a.reduce((x, y) => x + y, 0) / a.length;

export function toDays(body) {
  const acc = {};
  for (const m of body?.data?.metrics || []) {
    const k = MAP[m.name]; if (!k) continue;
    for (const p of m.data || []) {
      const d = String(p.date || "").slice(0, 10); if (!/^\d{4}-\d\d-\d\d$/.test(d)) continue;
      let v = k === "sueno" ? Math.max(+p.totalSleep || 0, +p.asleep || 0, +p.qty || 0) : +p.qty;
      if (!Number.isFinite(v) || v <= 0) continue;
      if (/^lb/i.test(m.units || "") && (k === "peso" || k === "magra")) v *= 0.45359237;
      if (k === "grasa" && v < 1) v *= 100;
      ((acc[d] ||= {})[k] ||= []).push([String(p.date), v]);
    }
  }
  const out = {};
  for (const d of Object.keys(acc)) { out[d] = {};
    for (const k of Object.keys(acc[d])) { const a = acc[d][k].sort((x, y) => x[0] < y[0] ? -1 : 1), vs = a.map(x => x[1]);
      // sueño: el tramo más largo · báscula: la primera del día · FC, HRV y VO2: la media
      out[d][k] = r1(k === "sueno" ? Math.max(...vs) : ["peso", "magra", "grasa"].includes(k) ? vs[0] : mean(vs)); } }
  return out;
}
function same(a, b) { let x = a.length ^ b.length; for (let i = 0; i < a.length; i++) x |= a.charCodeAt(i) ^ b.charCodeAt(i % (b.length || 1)); return x === 0; }
function months(from) { const out = [], now = new Date(); let [y, m] = from.split("-").map(Number); const ey = Math.max(now.getUTCFullYear(), 2027), end = ey * 12 + 12;
  for (let i = y * 12 + m; i <= end && out.length < 36; i++) out.push(`${Math.floor((i - 1) / 12)}-${String((i - 1) % 12 + 1).padStart(2, "0")}`); return out; }

export default {
  async fetch(req, env) {
    const u = new URL(req.url), h = { "Content-Type": "application/json", "Cache-Control": "no-store", Vary: "Origin" };
    if (req.headers.get("Origin") === APP) Object.assign(h, { "Access-Control-Allow-Origin": APP, "Access-Control-Allow-Headers": "Authorization, Content-Type", "Access-Control-Allow-Methods": "GET, PUT, POST, OPTIONS", "Access-Control-Max-Age": "86400" });
    const send = (s, o) => new Response(s === 204 ? null : JSON.stringify(o), { status: s, headers: h });
    if (req.method === "OPTIONS") return send(204);
    if (!env.KEY || env.KEY.length < 16) return send(500, { ok: false, error: "falta KEY (16 caracteres o más)" });
    if (!same("Bearer " + env.KEY, req.headers.get("Authorization") || "")) return send(401, { ok: false, error: "clave incorrecta" });
    const json = async () => { const t = await req.text(); if (t.length > MAX) throw 0; return JSON.parse(t); };
    try {
      if (u.pathname === "/ingest" && req.method === "POST") {
        const b = await json(); if (!Array.isArray(b?.data?.metrics)) return send(400, { ok: false, error: "formato no reconocido" });
        const days = toDays(b), by = {};
        for (const d of Object.keys(days)) (by[d.slice(0, 7)] ||= {})[d] = days[d];
        for (const m of Object.keys(by)) { const cur = (await env.DB.get("m:" + m, "json")) || {}; const before = JSON.stringify(cur);
          for (const d of Object.keys(by[m])) cur[d] = { ...cur[d], ...by[m][d] };
          if (JSON.stringify(cur) !== before) await env.DB.put("m:" + m, JSON.stringify(cur)); }
        return send(200, { ok: true, days: Object.keys(days).length });
      }
      if (u.pathname === "/days" && req.method === "GET") {
        const from = u.searchParams.get("from") || "2027-01-01"; if (!/^\d{4}-\d\d-\d\d$/.test(from)) return send(400, { ok: false, error: "from" });
        const ms = await Promise.all(months(from).map(m => env.DB.get("m:" + m, "json"))), days = {};
        for (const o of ms) for (const d of Object.keys(o || {}).sort()) if (d >= from) days[d] = o[d];
        return send(200, { ok: true, days });
      }
      if (u.pathname === "/backup" && req.method === "GET") { const b = await env.DB.get("backup", "json"); return b ? send(200, b) : send(404, { ok: false, error: "sin copia" }); }
      if (u.pathname === "/backup" && req.method === "PUT") {
        const b = await json(); if (b?.app !== "rs27" || typeof b.rev !== "number" || !b.state) return send(400, { ok: false, error: "copia no válida" });
        const cur = await env.DB.get("backup", "json");
        // Solo se sustituye la copia que este móvil ya conocía (base = ver). Si no coincide, decide la persona.
        const force = u.searchParams.get("force") === "1";
        if (cur && b.base !== cur.ver && !force) return send(409, { ok: false, error: "hay otra copia en la nube", ver: cur.ver });
        if (cur && force) await env.DB.put("backup:previa:" + new Date().toISOString(), JSON.stringify(cur), { expirationTtl: 365 * 86400 });
        b.ver = (cur?.ver || 0) + 1; delete b.base; const t = JSON.stringify(b);
        await env.DB.put("backup", t);
        await env.DB.put("backup:" + new Date().toISOString().slice(0, 10), t, { expirationTtl: 90 * 86400 });
        return send(200, { ok: true, ver: b.ver });
      }
      return send(404, { ok: false, error: "ruta" });
    } catch (e) { return send(400, { ok: false, error: "petición no válida" }); }
  }
};
