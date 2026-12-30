const API = "https://stellenradar-api.lina-soung35.workers.dev";
const BASE = "https://stellenradar-deutschland.pages.dev";

const jobsFallback = [
  { id: "479ac2a0-3943-4821-9491-6dc7be0c4552", title: "Mitarbeiterin für Online-Verkauf und Kundenbetreuung (Minijob im Homeoffice)", company: "StellenRadar Deutschland", location: "Deutschlandweit · 100 % Homeoffice", work_type: "Minijob", description: "Vorbereitete Verkaufsanzeigen veröffentlichen und schriftliche Kundenanfragen beantworten." },
  { id: "1af9c40d-4dce-40e5-94dd-a490c98ed6a2", title: "Mitarbeiterin im Online-Verkauf und Kundenservice (m/w/d) – Homeoffice", company: "StellenRadar Deutschland", location: "Deutschlandweit · 100 % Homeoffice", work_type: "Minijob", description: "Vorbereitete Verkaufsanzeigen auf Online-Marktplätzen veröffentlichen und schriftliche Kundenanfragen zuverlässig beantworten." },
  { id: "acbd7983-222b-433b-8630-ad162f4d00b7", title: "Mitarbeiterin für digitale Verkaufsbetreuung (m/w/d) – Homeoffice", company: "StellenRadar Deutschland", location: "Deutschlandweit · 100 % Homeoffice", work_type: "Minijob", description: "Digitale Verkaufsanzeigen betreuen und Interessenten schriftlich durch den Kaufprozess begleiten." }
];

const esc = value => String(value || "").replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));

export async function onRequestGet() {
  let jobs = [];
  try {
    const response = await fetch(API + "/api/jobs", { headers: { accept: "application/json" } });
    if (response.ok) {
      const data = await response.json();
      if (Array.isArray(data.jobs)) jobs = data.jobs.filter(job => job && /^[a-f0-9-]{20,40}$/i.test(String(job.id || "")));
    }
  } catch {}
  for (const fallback of jobsFallback) {
    if (!jobs.some(job => String(job.id) === fallback.id)) jobs.push(fallback);
  }

  const cards = jobs.map(job => {
    const url = "/stellenangebot/" + encodeURIComponent(String(job.id));
    return `<article class="job"><span>${esc(job.work_type || "Stellenangebot")}</span><h2><a href="${url}">${esc(job.title || "Stellenangebot")}</a></h2><p><strong>${esc(job.company || "Arbeitgeber")}</strong> · ${esc(job.location || "")}</p><p>${esc(job.description || "").slice(0, 500)}</p><a class="open" href="${url}">Stellenangebot ansehen →</a></article>`;
  }).join("");

  const html = `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="index,follow"><meta name="description" content="Alle aktuellen Stellenangebote bei StellenRadar Deutschland. Entdecke Jobs in Teilzeit, als Minijob und im Homeoffice."><link rel="canonical" href="${BASE}/stellenangebote"><title>Alle Stellenangebote | StellenRadar Deutschland</title><style>*{box-sizing:border-box}body{margin:0;background:#f4f7fa;color:#183247;font:16px/1.6 system-ui,sans-serif}header,main,footer{max-width:900px;margin:auto;padding:22px}header a,footer a{color:#176b87;text-decoration:none;font-weight:700}h1{font-size:clamp(30px,5vw,42px);line-height:1.2}.intro{color:#536b7c}.job{background:white;border:1px solid #dce6ec;border-radius:14px;padding:22px;margin:18px 0}.job span{display:inline-block;background:#e8f2f5;color:#176b87;padding:4px 10px;border-radius:20px;font-size:13px}.job h2{font-size:22px;line-height:1.3}.job h2 a{color:#102a43;text-decoration:none}.job p{color:#536b7c}.open{display:inline-block;margin-top:8px;color:#176b87;font-weight:700;text-decoration:none}.back{display:inline-block;margin:12px 0;color:#176b87}</style></head><body><header><a href="/">← StellenRadar Deutschland</a></header><main><p>STELLENRADAR DEUTSCHLAND</p><h1>Alle aktuellen Stellenangebote</h1><p class="intro">Finde passende berufliche Möglichkeiten in ganz Deutschland. Jede Anzeige lässt sich direkt öffnen.</p><section aria-label="Stellenangebote">${cards}</section><a class="back" href="/">Zur Startseite</a></main><footer>StellenRadar Deutschland · Ein unabhängiges Jobportal für ganz Deutschland.</footer></body></html>`;
  return new Response(html, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=60", "x-content-type-options": "nosniff" } });
}
