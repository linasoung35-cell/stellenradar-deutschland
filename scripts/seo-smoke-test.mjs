const BASE = "https://stellenradar-deutschland.pages.dev";
const SITEMAP = BASE + "/sitemap.xml";

const fail = message => { console.error("FAIL:", message); process.exitCode = 1; };
const response = await fetch(SITEMAP, { headers: { "user-agent": "StellenRadar-SEO-HealthCheck/1.0" } });
if (!response.ok) throw new Error(`Sitemap returned HTTP ${response.status}`);
const xml = await response.text();
const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]);
if (!urls.includes(BASE + "/")) fail("Homepage missing from sitemap.");
const jobUrls = urls.filter(url => url.includes("/stellenangebot/"));
console.log(`Sitemap: ${urls.length} URLs, ${jobUrls.length} job detail pages.`);
if (!jobUrls.length) fail("No job detail URLs in sitemap.");

for (const url of urls) {
  const page = await fetch(url, { headers: { "user-agent": "StellenRadar-SEO-HealthCheck/1.0" } });
  const html = await page.text();
  if (!page.ok) { fail(`${url} returned HTTP ${page.status}`); continue; }
  if (/noindex/i.test(html.match(/<meta[^>]+name=["']robots["'][^>]+>/i)?.[0] || "")) fail(`${url} is marked noindex`);
  const canonical = html.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)/i)?.[1];
  if (!canonical || canonical.replace(/\/$/, "") !== url.replace(/\/$/, "")) fail(`${url} has missing or mismatched canonical: ${canonical || "none"}`);
  if (url.includes("/stellenangebot/")) {
    const match = html.match(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/i);
    if (!match) { fail(`${url} has no JobPosting JSON-LD`); continue; }
    try {
      const data = JSON.parse(match[1]);
      if (data["@type"] !== "JobPosting") fail(`${url} JSON-LD type is not JobPosting`);
      for (const key of ["title", "description", "datePosted", "hiringOrganization", "url"]) {
        if (!data[key]) fail(`${url} JobPosting missing ${key}`);
      }
      if (!data.hiringOrganization?.name) fail(`${url} missing hiringOrganization.name`);
      if (data.jobLocationType === "TELECOMMUTE" && !data.applicantLocationRequirements) fail(`${url} remote job missing applicantLocationRequirements`);
      console.log(`OK JobPosting: ${data.title}`);
    } catch (error) { fail(`${url} invalid JSON-LD: ${error.message}`); }
  } else console.log("OK homepage:", url);
}
if (process.exitCode) process.exit(process.exitCode);
console.log("StellenRadar SEO health check completed successfully.");
