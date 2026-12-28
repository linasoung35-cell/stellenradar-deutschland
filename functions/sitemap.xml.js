const BASE = "https://stellenradar-deutschland.pages.dev";
const API = "https://stellenradar-api.lina-soung35.workers.dev";
const FALLBACK_IDS = [
  "479ac2a0-3943-4821-9491-6dc7be0c4552",
  "6b2e9f41-7c83-4d15-9a26-3e5b8f1c7042",
  "a8d4c271-5f39-4b62-8e10-7c9a2d6f4351"
];

const validDate = value => {
  const date = value ? new Date(value) : null;
  return date && !Number.isNaN(date.getTime()) ? date.toISOString().slice(0, 10) : "";
};

export async function onRequestGet() {
  let jobs = [];
  try {
    const response = await fetch(API + "/api/jobs", { headers: { "accept": "application/json" } });
    if (response.ok) {
      const data = await response.json();
      if (Array.isArray(data.jobs)) jobs = data.jobs.filter(job => job && /^[a-f0-9-]{20,40}$/i.test(String(job.id || "")));
    }
  } catch {
    // Keep known public URLs in the sitemap if the jobs API is temporarily unavailable.
  }

  const knownIds = new Set(jobs.map(job => String(job.id)));
  for (const id of FALLBACK_IDS) {
    if (!knownIds.has(id)) jobs.push({ id });
  }

  const entries = [
    "<url><loc>" + BASE + "/</loc></url>",
    ...jobs.map(job => {
      const loc = BASE + "/stellenangebot/" + encodeURIComponent(String(job.id));
      const lastmod = validDate(job.updated_at || job.created_at);
      return "<url><loc>" + loc + "</loc>" + (lastmod ? "<lastmod>" + lastmod + "</lastmod>" : "") + "</url>";
    })
  ];
  const xml = '<?xml version="1.0" encoding="UTF-8"?>' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    entries.join("") + "</urlset>";

  return new Response(xml, {
    status: 200,
    headers: {
      "content-type": "application/xml; charset=utf-8",
      "cache-control": "public, max-age=300",
      "x-content-type-options": "nosniff"
    }
  });
}
