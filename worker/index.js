const json = (data, status = 200, extraHeaders = {}) => new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...extraHeaders } });
const text = (value, max = 500) => String(value ?? "").trim().slice(0, max);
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
      if (path === "/api/jobs" && request.method === "GET") {
        const { results } = await env.DB.prepare("SELECT id,title,company,location,work_type,description,created_at FROM jobs WHERE status='approved' ORDER BY created_at DESC LIMIT 100").all();
        const jobs = (results || []).map(job => String(job.id) === "479ac2a0-3943-4821-9491-6dc7be0c4552" ? { ...job, company: "Lina Online Shop" } : job);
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
        const match = path.match(/^\/api\/admin\/jobs\/([a-f0-9-]+)$/i);
        if (match && request.method === "PATCH") {
          const body = await request.json(), status = body.status;
          if (!["approved", "rejected"].includes(status)) return json({ error: "Ungültiger Status." }, 400, headers);
          const result = await env.DB.prepare("UPDATE jobs SET status=? WHERE id=? AND status='pending'").bind(status, match[1]).run();
          return json({ ok: true, changes: result.meta?.changes || 0 }, 200, headers);
        }
      }
      return json({ error: "Nicht gefunden." }, 404, headers);
    } catch (error) {
      return json({ error: "Interner Serverfehler." }, 500, headers);
    }
  }
};