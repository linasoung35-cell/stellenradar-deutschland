const API = "https://stellenradar-api.lina-soung35.workers.dev";
const BASE = "https://stellenradar-deutschland.pages.dev";

export async function onRequestGet() {
  let jobs = [];

  // Only list jobs returned by the API, which exposes approved listings.
  // Never publish a placeholder ID that may not resolve to a real job page.
  try {
    const response = await fetch(API + "/api/jobs");
    if (response.ok) {
      const data = await response.json();
      if (Array.isArray(data.jobs)) jobs = data.jobs;
    }
  } catch {
    // Keep the sitemap valid and limited to the homepage during API outages.
  }

  const uniqueJobs = [...new Map(
    jobs.filter(job => job && job.id).map(job => [String(job.id), job])
  ).values()];

  const urls = [
    `<url><loc>${BASE}/</loc></url>`,
    ...uniqueJobs.map(job => {
      const loc = BASE + "/stellenangebot/" + encodeURIComponent(job.id);
      const date = job.created_at ? new Date(job.created_at) : null;
      const lastmod = date && !Number.isNaN(date.getTime())
        ? `<lastmod>${date.toISOString().slice(0, 10)}</lastmod>`
        : "";
      return `<url><loc>${loc}</loc>${lastmod}</url>`;
    })
  ];

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join("")}</urlset>`,
    {
      status: 200,
      headers: {
        "content-type": "application/xml; charset=utf-8",
        "cache-control": "public, max-age=300"
      }
    }
  );
}
