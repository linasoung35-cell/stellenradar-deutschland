const API = "https://stellenradar-api.lina-soung35.workers.dev";
const BASE = "https://stellenradar-deutschland.pages.dev";

const xmlEscape = value => String(value).replace(/[&<>"']/g, char => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;"
}[char]));

export async function onRequestGet() {
  let response;
  try {
    response = await fetch(API + "/api/jobs", { headers: { "Accept": "application/json" } });
  } catch {
    return new Response("Sitemap momentan nicht verfügbar: Stellen-API nicht erreichbar.", {
      status: 503,
      headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store", "retry-after": "300" }
    });
  }

  if (!response.ok) {
    return new Response("Sitemap momentan nicht verfügbar: Stellen-API antwortet mit HTTP " + response.status + ".", {
      status: 503,
      headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store", "retry-after": "300" }
    });
  }

  let data;
  try {
    data = await response.json();
  } catch {
    return new Response("Sitemap momentan nicht verfügbar: Ungültige API-Antwort.", {
      status: 503,
      headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store", "retry-after": "300" }
    });
  }

  if (!data || !Array.isArray(data.jobs)) {
    return new Response("Sitemap momentan nicht verfügbar: Stellenliste fehlt in der API-Antwort.", {
      status: 503,
      headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store", "retry-after": "300" }
    });
  }

  const uniqueJobs = [...new Map(
    data.jobs.filter(job => job && job.id).map(job => [String(job.id), job])
  ).values()];

  const urls = [
    `<url><loc>${BASE}/</loc></url>`,
    ...uniqueJobs.map(job => {
      const loc = BASE + "/stellenangebot/" + encodeURIComponent(String(job.id));
      const date = job.created_at ? new Date(job.created_at) : null;
      const lastmod = date && !Number.isNaN(date.getTime())
        ? `<lastmod>${date.toISOString().slice(0, 10)}</lastmod>`
        : "";
      return `<url><loc>${xmlEscape(loc)}</loc>${lastmod}</url>`;
    })
  ];

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join("")}</urlset>`,
    {
      status: 200,
      headers: {
        "content-type": "application/xml; charset=utf-8",
        "cache-control": "public, max-age=60",
        "x-content-type-options": "nosniff"
      }
    }
  );
}
