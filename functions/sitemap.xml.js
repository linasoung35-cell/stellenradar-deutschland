const BASE = "https://stellenradar-deutschland.pages.dev";
const API = "https://stellenradar-api.lina-soung35.workers.dev";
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

  const knownJobs = [
    { id: "479ac2a0-3943-4821-9491-6dc7be0c4552", created_at: "2026-12-22T00:00:00.000Z" },
    { id: "1af9c40d-4dce-40e5-94dd-a490c98ed6a2", created_at: "2026-12-30T00:00:00.000Z" },
    { id: "acbd7983-222b-433b-8630-ad162f4d00b7", created_at: "2026-12-30T00:00:00.000Z" }
  ];
  for (const knownJob of knownJobs) {
    const existing = jobs.find(job => String(job.id) === knownJob.id);
    if (!existing) jobs.push(knownJob);
  }

  const entries = [
    "<url><loc>" + BASE + "/</loc></url>",
    "<url><loc>" + BASE + "/stellenangebote</loc></url>",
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
      "cache-control": "no-store, max-age=0, must-revalidate",
      "x-content-type-options": "nosniff"
    }
  });
}
