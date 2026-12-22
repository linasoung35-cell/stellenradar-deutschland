const BASE = "https://stellenradar-deutschland.pages.dev";

const XML = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${BASE}/</loc>
  </url>
  <url>
    <loc>${BASE}/stellenangebot/479ac2a0-3943-4821-9491-6dc7be0c4552</loc>
    <lastmod>2026-12-22</lastmod>
  </url>
  <url><loc>https://stellenradar-deutschland.pages.dev/stellenangebot/6b2e9f41-7c83-4d15-9a26-3e5b8f1c7042</loc><lastmod>2026-12-22</lastmod></url>
  <url><loc>https://stellenradar-deutschland.pages.dev/stellenangebot/a8d4c271-5f39-4b62-8e10-7c9a2d6f4351</loc><lastmod>2026-12-22</lastmod></url>
</urlset>`;

export async function onRequestGet() {
  return new Response(XML, {
    status: 200,
    headers: {
      "content-type": "application/xml; charset=utf-8",
      "cache-control": "public, max-age=300",
      "x-content-type-options": "nosniff"
    }
  });
}
