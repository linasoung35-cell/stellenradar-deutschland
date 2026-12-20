const BASE = "https://stellenradar-deutschland.pages.dev";
const API = "https://stellenradar-api.lina-soung35.workers.dev";
const FALLBACK_JOB_ID = "479ac2a0-3943-4821-9491-6dc7be0c4552";

function xmlEscape(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;"
  }[char]));
}

function lastmod(value) {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 10);
}

export async function onRequestGet() {
  let jobs = [];
  try {
    const response = await fetch(API + "/api/jobs");
    if (response.ok) {
      const data = await response.json();
      if (Array.isArray(data.jobs)) jobs = data.jobs;
    }
  } catch {
    // Keep the known public listing discoverable during a temporary API outage.
  }

  const seen = new Set();
  const urls = [
    `  <url>\n    <loc>${BASE}/</loc>\n  </url>`
  ];

  for (const job of jobs) {
    const id = String(job?.id || "");
    if (!/^[a-f0-9-]{20,40}$/i.test(id) || seen.has(id)) continue;
    seen.add(id);
    const modified = lastmod(job.updated_at || job.created_at);
    urls.push(`  <url>\n    <loc>${BASE}/stellenangebot/${encodeURIComponent(id)}</loc>${modified ? `\n    <lastmod>${modified}</lastmod>` : ""}\n  </url>`);
  }

  if (!seen.has(FALLBACK_JOB_ID)) {
    urls.push(`  <url>\n    <loc>${BASE}/stellenangebot/${FALLBACK_JOB_ID}</loc>\n  </url>`);
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>`;

  return new Response(xml, {
    status: 200,
    headers: {
      "content-type": "application/xml; charset=utf-8",
      "cache-control": "public, max-age=60",
      "x-content-type-options": "nosniff"
    }
  });
}
