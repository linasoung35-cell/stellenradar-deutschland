const API = "https://stellenradar-api.lina-soung35.workers.dev";
export async function onRequestGet() {
  try {
    const response = await fetch(API + "/api/jobs");
    if (!response.ok) throw new Error("API unavailable");
    const data = await response.json();
    const base = "https://stellenradar-deutschland.pages.dev";
    const urls = [
      `<url><loc>${base}/</loc></url>`,
      ...(data.jobs || []).map(job => {
        const loc = base + "/stellenangebot/" + encodeURIComponent(job.id);
        const date = new Date(job.created_at);
        const lastmod = Number.isNaN(date.getTime()) ? "" : `<lastmod>${date.toISOString().slice(0,10)}</lastmod>`;
        return `<url><loc>${loc}</loc>${lastmod}</url>`;
      })
    ];
    return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join("")}</urlset>`, {
      headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=300" }
    });
  } catch {
    return new Response("Sitemap momentan nicht verfügbar.", { status: 503, headers: { "Retry-After": "300" } });
  }
}
