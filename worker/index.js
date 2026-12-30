const json = (data, status = 200, extraHeaders = {}) => new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...extraHeaders } });
const text = (value, max = 500) => String(value ?? "").trim().slice(0, max);
const validPagePath = value => {
  const path = text(value, 120);
  return path === "/" || /^\/stellenangebot\/[a-f0-9-]{20,40}$/i.test(path) ? path : "";
};
async function ensureAnalytics(env) {
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS page_views (
    page_path TEXT NOT NULL,
    visitor_id TEXT NOT NULL,
    viewed_on TEXT NOT NULL,
    created_at TEXT NOT NULL,
    PRIMARY KEY (page_path, visitor_id, viewed_on)
  )`).run();
}
const cors = (request, env) => {
  const origin = request.headers.get("Origin") || "";
  const allowed = env.ALLOWED_ORIGIN || "";
  return origin && allowed && origin === allowed ? {
    "access-control-allow-origin": origin,
    "access-control-allow-methods": "GET, POST, PATCH, OPTIONS",
    "access-control-allow-headers": "Content-Type, Authorization",
    "vary": "Origin"
  } : {};
};
async function sign(value, secret) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value));
  return btoa(String.fromCharCode(...new Uint8Array(sig))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
async function tokenFor(secret) {
  const payload = btoa(JSON.stringify({ role: "admin", exp: Math.floor(Date.now() / 1000) + 8 * 60 * 60 })).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
  return payload + "." + await sign(payload, secret);
}
async function isAdmin(request, env) {
  const token = (request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  const [payload, signature] = token.split(".");
  if (!payload || !signature || !env.ADMIN_SECRET) return false;
  if (await sign(payload, env.ADMIN_SECRET) !== signature) return false;
  try { const data = JSON.parse(atob(payload.replace(/-/g, "+").replace(/_/g, "/"))); return data.role === "admin" && data.exp > Date.now() / 1000; } catch { return false; }
}
export default {
  async fetch(request, env) {
    const headers = cors(request, env);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
    const url = new URL(request.url);
    const path = url.pathname;
    try {
      if (path === "/api/health" && request.method === "GET") return json({ ok: true, service: "StellenRadar API" }, 200, headers);
      if (path === "/api/track" && request.method === "POST") {
        const body = await request.json();
        const pagePath = validPagePath(body.path);
        const visitorId = text(body.visitorId, 80);
        if (!pagePath || !/^[a-zA-Z0-9-]{16,80}$/.test(visitorId)) return json({ error: "Ungültige Zähldaten." }, 400, headers);
        await ensureAnalytics(env);
        const today = new Date().toISOString().slice(0, 10);
        await env.DB.prepare("INSERT OR IGNORE INTO page_views (page_path, visitor_id, viewed_on, created_at) VALUES (?,?,?,?)")
          .bind(pagePath, visitorId, today, new Date().toISOString()).run();
        const result = await env.DB.prepare("SELECT COUNT(*) AS count FROM page_views WHERE page_path=?").bind(pagePath).first();
        return json({ ok: true, count: Number(result?.count || 0) }, 200, headers);
      }
      if (path === "/api/stats" && request.method === "GET") {
        const pagePath = validPagePath(url.searchParams.get("path"));
        if (!pagePath) return json({ error: "Ungültige Seite." }, 400, headers);
        await ensureAnalytics(env);
        const result = await env.DB.prepare("SELECT COUNT(*) AS count FROM page_views WHERE page_path=?").bind(pagePath).first();
        return json({ path: pagePath, visitors: Number(result?.count || 0) }, 200, headers);
      }
      if (path === "/api/jobs" && request.method === "GET") {
        const { results } = await env.DB.prepare("SELECT id,title,company,location,work_type,description,created_at FROM jobs WHERE status='approved' ORDER BY created_at DESC LIMIT 100").all();
        const updatedJobs = {
          "1af9c40d-4dce-40e5-94dd-a490c98ed6a2": {title:"Mitarbeiterin im Online-Verkauf und Kundenservice (m/w/d) – Homeoffice",company:"StellenRadar Deutschland",location:"Deutschlandweit · 100 % Homeoffice",work_type:"Minijob",description:"100 % Homeoffice | Deutschlandweit | Minijob | Flexible Zeiteinteilung\n\nFür mein bestehendes Einzelhandels- und Online-Geschäft im Bereich hochwertiger Premium-Haushaltsgeräte suche ich zuverlässige Unterstützung beim Online-Verkauf und bei der schriftlichen Kundenbetreuung. Das Geschäft verfügt über eine Community mit fast 60.000 Followern.\n\nDeine Aufgaben:\n• Vorbereitete Verkaufsanzeigen auf Online-Marktplätzen veröffentlichen\n• Schriftliche Nachrichten von Interessenten lesen und beantworten\n• Einfache Fragen zu Produkten anhand der bereitgestellten Informationen beantworten\n• Interessenten freundlich durch den Kaufprozess begleiten\n• Neue Nachrichten regelmäßig und zuverlässig bearbeiten\n\nDu erhältst alle Texte, Produktfotos, Preise und Produktinformationen fertig vorbereitet. Du musst keine eigenen Anzeigen erstellen und keine Produkte recherchieren.\n\nKeine Telefonate, keine Kaltakquise und keine persönlichen Verkaufsgespräche. Einkauf, Lagerung, Verpackung, Versand und Logistik übernehme ich selbst.\n\nDeine Vergütung:\n• 603 € garantierte monatliche Festvergütung auf Minijob-Basis\n• Zusätzlich 10 % Provision für jeden erfolgreich abgeschlossenen Verkauf\n• Die genauen Arbeitszeiten und Provisionsbedingungen werden vor Beginn schriftlich vereinbart.\n\nDas bieten wir:\n• 100 % Homeoffice – deutschlandweit\n• Flexible Zeiteinteilung\n• Ausschließlich schriftliche Kundenkommunikation\n• Keine eigenen Investitionskosten\n• Einarbeitung und Vorlagen werden bereitgestellt\n• Auch für Quereinsteigerinnen geeignet\n\nDas solltest du mitbringen:\n• Sehr gute Deutschkenntnisse in Wort und Schrift\n• Freundlichkeit, Zuverlässigkeit und sorgfältige Arbeitsweise\n• Smartphone, Tablet oder Computer mit Internetzugang\n• Freude an schriftlicher Kommunikation\n\nInteresse? Dann freue ich mich auf deine kurze schriftliche Vorstellung per E-Mail."},
          "acbd7983-222b-433b-8630-ad162f4d00b7": {title:"Mitarbeiterin für digitale Verkaufsbetreuung (m/w/d) – Homeoffice",company:"StellenRadar Deutschland",location:"Deutschlandweit · 100 % Homeoffice",work_type:"Minijob",description:"100 % Homeoffice | Deutschlandweit | Minijob | Flexible Zeiteinteilung\n\nFür mein bestehendes Einzelhandels- und Online-Geschäft im Bereich hochwertiger Premium-Haushaltsgeräte suche ich zuverlässige Unterstützung beim Online-Verkauf und bei der schriftlichen Kundenbetreuung. Das Geschäft verfügt über eine Community mit fast 60.000 Followern.\n\nDeine Aufgaben:\n• Vorbereitete Verkaufsanzeigen auf Online-Marktplätzen veröffentlichen\n• Schriftliche Nachrichten von Interessenten lesen und beantworten\n• Einfache Fragen zu Produkten anhand der bereitgestellten Informationen beantworten\n• Interessenten freundlich durch den Kaufprozess begleiten\n• Neue Nachrichten regelmäßig und zuverlässig bearbeiten\n\nDu erhältst alle Texte, Produktfotos, Preise und Produktinformationen fertig vorbereitet. Du musst keine eigenen Anzeigen erstellen und keine Produkte recherchieren.\n\nKeine Telefonate, keine Kaltakquise und keine persönlichen Verkaufsgespräche. Einkauf, Lagerung, Verpackung, Versand und Logistik übernehme ich selbst.\n\nDeine Vergütung:\n• 603 € garantierte monatliche Festvergütung auf Minijob-Basis\n• Zusätzlich 10 % Provision für jeden erfolgreich abgeschlossenen Verkauf\n• Die genauen Arbeitszeiten und Provisionsbedingungen werden vor Beginn schriftlich vereinbart.\n\nDas bieten wir:\n• 100 % Homeoffice – deutschlandweit\n• Flexible Zeiteinteilung\n• Ausschließlich schriftliche Kundenkommunikation\n• Keine eigenen Investitionskosten\n• Einarbeitung und Vorlagen werden bereitgestellt\n• Auch für Quereinsteigerinnen geeignet\n\nDas solltest du mitbringen:\n• Sehr gute Deutschkenntnisse in Wort und Schrift\n• Freundlichkeit, Zuverlässigkeit und sorgfältige Arbeitsweise\n• Smartphone, Tablet oder Computer mit Internetzugang\n• Freude an schriftlicher Kommunikation\n\nInteresse? Dann freue ich mich auf deine kurze schriftliche Vorstellung per E-Mail."},
          "479ac2a0-3943-4821-9491-6dc7be0c4552": {company:"StellenRadar Deutschland"}
        };
        const jobs = (results || []).map(job => updatedJobs[String(job.id)] ? {...job,...updatedJobs[String(job.id)]} : job);
        return json({ jobs }, 200, headers);
      }
      if (path === "/api/submissions" && request.method === "POST") {
        const body = await request.json();
        if (body.website) return json({ ok: true }, 200, headers);
        const title = text(body.title, 140), company = text(body.company, 140), location = text(body.location, 140);
        const email = text(body.email, 254), description = text(body.description, 8000);
        if (!title || !company || !location || !email || !description || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: "Bitte fülle alle Pflichtfelder korrekt aus." }, 400, headers);
        const id = crypto.randomUUID();
        await env.DB.prepare("INSERT INTO jobs (id,title,company,location,work_type,email,description,status,created_at) VALUES (?,?,?,?,?,?,?,?,?)")
          .bind(id,title,company,location,text(body.work_type,80),email,description,"pending",new Date().toISOString()).run();
        return json({ ok: true, message: "Danke! Deine Anzeige wurde zur Prüfung eingereicht." }, 201, headers);
      }
      if (path === "/api/admin/login" && request.method === "POST") {
        const body = await request.json();
        if (!env.ADMIN_PASSWORD || !env.ADMIN_SECRET || text(body.password, 500) !== env.ADMIN_PASSWORD) return json({ error: "Anmeldung fehlgeschlagen." }, 401, headers);
        return json({ token: await tokenFor(env.ADMIN_SECRET) }, 200, headers);
      }
      if (path.startsWith("/api/admin/")) {
        if (!(await isAdmin(request, env))) return json({ error: "Nicht autorisiert." }, 401, headers);
        if (path === "/api/admin/submissions" && request.method === "GET") {
          const { results } = await env.DB.prepare("SELECT * FROM jobs WHERE status='pending' ORDER BY created_at ASC LIMIT 200").all();
          return json({ submissions: results || [] }, 200, headers);
        }
        if (path === "/api/admin/jobs" && request.method === "GET") {
          const { results } = await env.DB.prepare("SELECT * FROM jobs WHERE status='approved' ORDER BY created_at DESC LIMIT 200").all();
          return json({ jobs: results || [] }, 200, headers);
        }
        const match = path.match(/^\/api\/admin\/jobs\/([a-f0-9-]+)$/i);
        if (match && request.method === "PATCH") {
          const body = await request.json();
          if (body.status !== undefined) {
            const status = text(body.status, 20);
            if (!["approved", "rejected"].includes(status)) return json({ error: "Ungültiger Status." }, 400, headers);
            const result = await env.DB.prepare("UPDATE jobs SET status=? WHERE id=?").bind(status, match[1]).run();
            return json({ ok: true, changes: result.meta?.changes || 0 }, 200, headers);
          }
          const title = text(body.title, 140), company = text(body.company, 140), location = text(body.location, 140);
          const workType = text(body.work_type, 80), email = text(body.email, 254), description = text(body.description, 8000);
          if (!title || !company || !location || !description || (email && !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email))) {
            return json({ error: "Bitte Titel, Unternehmen, Arbeitsort und Beschreibung korrekt ausfüllen." }, 400, headers);
          }
          const result = await env.DB.prepare("UPDATE jobs SET title=?,company=?,location=?,work_type=?,email=?,description=? WHERE id=?")
            .bind(title, company, location, workType, email, description, match[1]).run();
          return json({ ok: true, changes: result.meta?.changes || 0 }, 200, headers);
        }
      }
      return json({ error: "Nicht gefunden." }, 404, headers);
    } catch (error) {
      return json({ error: "Interner Serverfehler." }, 500, headers);
    }
  }
};