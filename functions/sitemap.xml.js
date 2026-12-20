const BASE = "https://stellenradar-deutschland.pages.dev";
const JOB_ID = "479ac2a0-3943-4821-9491-6dc7be0c4552";

export async function onRequestGet() {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${BASE}/</loc>
    <lastmod>2026-12-20</lastmod>
  </url>
  <url>
    <loc>${BASE}/stellenangebot/${JOB_ID}</loc>
    <lastmod>2026-12-20</lastmod>
  </url>
</urlset>`;

  return new Response(xml, {
    status: 200,
    headers: {
      "content-type": "application/xml; charset=utf-8",
      "cache-control": "public, max-age=60",
      "x-content-type-options": "nosniff"
    }
  });
}
