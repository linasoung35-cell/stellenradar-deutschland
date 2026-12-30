const BASE = "https://stellenradar-deutschland.pages.dev";
const SITEMAP = BASE + "/sitemap.xml";
const ROBOTS = BASE + "/robots.txt";

const fail = message => { console.error("FAIL:", message); process.exitCode = 1; };
const request = async (url, label) => {
  const response = await fetch(url, { headers: { "user-agent": "StellenRadar-SEO-HealthCheck/1.0" } });
  if (!response.ok) throw new Error(`${label} returned HTTP ${response.status}`);
  return response;
};

const robotsResponse = await request(ROBOTS, "robots.txt");
const robots = await robotsResponse.text();
if (!/^User-agent:\s*\*/im.test(robots)) fail("robots.txt has no wildcard crawler rule.");
if (!/^Allow:\s*\//im.test(robots)) fail("robots.txt does not allow crawling.");
if (!robots.includes("Sitemap: " + SITEMAP)) fail("robots.txt does not point to the canonical sitemap.");
console.log("OK robots.txt: crawling allowed and sitemap declared.");

const sitemapResponse = await request(SITEMAP, "Sitemap");
const xml = await sitemapResponse.text();
if (!/application\/xml|text\/xml/i.test(sitemapResponse.headers.get("content-type") || "")) fail("Sitemap has an unexpected content type.");
if (!xml.includes("<urlset")) fail("Sitemap is not a URL set.");
const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]);
if (!urls.includes(BASE + "/")) fail("Homepage missing from sitemap.");
if (!urls.includes(BASE + "/stellenangebote")) fail("Job listings directory missing from sitemap.");
if (new Set(urls).size !== urls.length) fail("Sitemap contains duplicate URLs.");
if (urls.some(url => !url.startsWith(BASE + "/"))) fail("Sitemap contains a URL outside the canonical host.");
const jobUrls = urls.filter(url => url.includes("/stellenangebot/"));
console.log(`Sitemap: ${urls.length} URLs, ${jobUrls.length} job detail pages.`);
const requiredJobIds = [
  "479ac2a0-3943-4821-9491-6dc7be0c4552",
  "1af9c40d-4dce-40e5-94dd-a490c98ed6a2",
  "acbd7983-222b-433b-8630-ad162f4d00b7"
];
for (const id of requiredJobIds) {
  const expectedUrl = `${BASE}/stellenangebot/${id}`;
  if (!urls.includes(expectedUrl)) fail(`Required job URL missing from sitemap: ${expectedUrl}`);
}
if (!jobUrls.length) fail("No job detail URLs in sitemap.");

const homepageResponse = await fetch(BASE + "/", { headers: { "user-agent": "StellenRadar-SEO-HealthCheck/1.0" } });
const homepageHtml = await homepageResponse.text();
if (!homepageResponse.ok) fail(`Homepage returned HTTP ${homepageResponse.status}`);
if (!homepageHtml.includes('href="/stellenangebote"')) fail("Homepage is missing a crawlable link to the all-jobs overview.");
for (const id of requiredJobIds) {
  const href = `/stellenangebot/${id}`;
  if (!homepageHtml.includes(`href="${href}"`)) fail(`Homepage is missing a crawlable HTML link to ${href}`);
}
console.log("OK homepage: all three job pages have direct HTML links.");

const directoryResponse = await fetch(BASE + "/stellenangebote", { headers: { "user-agent": "StellenRadar-SEO-HealthCheck/1.0" } });
const directoryHtml = await directoryResponse.text();
if (!directoryResponse.ok) fail(`Job listings directory returned HTTP ${directoryResponse.status}`);
for (const id of requiredJobIds) {
  const href = `/stellenangebot/${id}`;
  if (!directoryHtml.includes(`href="${href}"`)) fail(`Job listings directory is missing a direct link to ${href}`);
}
console.log("OK job listings directory: all three job pages are directly linked.");
for (const url of urls) {
  const page = await fetch(url, { headers: { "user-agent": "StellenRadar-SEO-HealthCheck/1.0" } });
  const html = await page.text();
  if (!page.ok) { fail(`${url} returned HTTP ${page.status}`); continue; }
  const robotsMeta = html.match(/<meta[^>]+name=["']robots["'][^>]*>/i)?.[0] || "";
  if (/noindex/i.test(robotsMeta)) fail(`${url} is marked noindex`);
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
      if (data.url !== url) fail(`${url} JobPosting url does not match the page URL`);
      console.log(`OK JobPosting: ${data.title}`);
    } catch (error) { fail(`${url} invalid JSON-LD: ${error.message}`); }
  } else console.log("OK homepage:", url);
}
if (process.exitCode) process.exit(process.exitCode);
console.log("StellenRadar SEO health check completed successfully.");
