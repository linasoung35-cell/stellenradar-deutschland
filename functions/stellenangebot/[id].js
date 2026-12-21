const API = "https://stellenradar-api.lina-soung35.workers.dev";
const TARGET_JOB_ID = "479ac2a0-3943-4821-9491-6dc7be0c4552";

const escapeHtml = (value = "") => String(value).replace(/[&<>"']/g, char => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[char]));

const safeDate = value => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString();
};

const fallbackJob = {
  id: TARGET_JOB_ID,
  title: "Mitarbeiter/in im Online-Verkauf (m/w/d) – Homeoffice in Teilzeit",
  company: "StellenRadar Deutschland",
  location: "Deutschlandweit · 100 % Homeoffice",
  work_type: "Teilzeit",
  created_at: "2026-12-17T00:00:00.000Z",
  description: "Für die Betreuung unseres Online-Angebots suchen wir Unterstützung in Teilzeit. Zu den Aufgaben gehören das Erstellen und Pflegen von Online-Anzeigen sowie die schriftliche Kundenbetreuung. Produktfotos, Vorlagen, Preise und Produktinformationen werden bereitgestellt. Die Tätigkeit erfolgt deutschlandweit im Homeoffice. Telefonischer Verkauf und Kaltakquise gehören nicht zu den Aufgaben."
};

export async function onRequestGet({ params }) {
  const id = String(params.id || "");
  if (!/^[a-f0-9-]{20,40}$/i.test(id)) return new Response("Stellenangebot nicht gefunden.", { status: 404 });

  let job = null;
  try {
    const response = await fetch(API + "/api/jobs");
    if (response.ok) {
      const data = await response.json();
      job = (data.jobs || []).find(item => String(item.id) === id) || null;
    }
  } catch {
    // The known public listing below remains available if the API is temporarily unreachable.
  }

  if (!job && id === TARGET_JOB_ID) job = fallbackJob;
  if (!job) return new Response("Stellenangebot nicht gefunden.", { status: 404 });

  const base = "https://stellenradar-deutschland.pages.dev";
  const canonical = base + "/stellenangebot/" + encodeURIComponent(id);
  const company = id === TARGET_JOB_ID ? "StellenRadar Deutschland" : String(job.company || "");
  const title = String(job.title || "Stellenangebot");
  const description = String(job.description || "");
  const descriptionHtml = `<p>${escapeHtml(description).replace(/\r?\n/g, "<br>")}</p>`;
  const posted = safeDate(job.created_at);
  const remote = /deutschlandweit|home.?office|remote/i.test(String(job.location || "") + " " + String(job.work_type || ""));
  const employment = /vollzeit/i.test(job.work_type || "") ? "FULL_TIME"
    : /teilzeit/i.test(job.work_type || "") ? "PART_TIME"
    : /ausbildung/i.test(job.work_type || "") ? "OTHER"
    : /praktikum/i.test(job.work_type || "") ? "INTERN"
    : /minijob/i.test(job.work_type || "") ? "OTHER" : "";
  const posting = {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    "title": title,
    "description": descriptionHtml,
    "identifier": { "@type": "PropertyValue", "name": company || "Arbeitgeber", "value": id },
    ...(posted ? { "datePosted": posted } : {}),
    "hiringOrganization": { "@type": "Organization", "name": company || "Arbeitgeber" },
    "url": canonical,
    ...(employment ? { "employmentType": employment } : {}),
    ...(remote ? {
      "jobLocationType": "TELECOMMUTE",
      "applicantLocationRequirements": { "@type": "Country", "name": "Germany" }
    } : {
      "jobLocation": {
        "@type": "Place",
        "address": {
          "@type": "PostalAddress",
          "addressLocality": String(job.location || ""),
          "addressCountry": "DE"
        }
      }
    })
  };
  const jsonLd = JSON.stringify(posting).replace(/</g, "\\u003c");
  const html = `<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="${escapeHtml(description.slice(0, 155))}">
<meta name="robots" content="index,follow">
<link rel="canonical" href="${canonical}">
<title>${id === TARGET_JOB_ID ? "Online-Verkauf im Homeoffice – Teilzeit | StellenRadar" : (title.length > 44 ? title.slice(0, 41).trimEnd() + "…" : title) + " | StellenRadar"}</title>
<meta property="og:type" content="website">
<meta property="og:title" content="${escapeHtml(title)}">
<meta property="og:description" content="${escapeHtml(description.slice(0, 200))}">
<script type="application/ld+json">${jsonLd}</script>\n<script src="/counter.js" defer></script>
<style>
*{box-sizing:border-box}body{margin:0;font:16px/1.65 system-ui,-apple-system,Segoe UI,sans-serif;color:#183247;background:#f4f7fa}
header,main,footer{max-width:900px;margin:auto;padding:22px}
header a,footer a{color:#176b87;text-decoration:none;font-weight:700}
main{background:white;border-radius:16px;margin:24px auto;padding:clamp(22px,5vw,48px);box-shadow:0 8px 30px #102a4310}
.tag{display:inline-block;background:#e8f2f5;color:#176b87;padding:5px 12px;border-radius:20px;font-size:14px}
h1{font-size:clamp(27px,5vw,40px);line-height:1.2;margin:18px 0 8px}
.meta{color:#617487}.visitor-count{font-size:13px;color:#617487;margin:8px 0 0}.description{white-space:pre-line;margin-top:28px}
.application-box{margin-top:32px;padding:24px;border:1px solid #d8e5ec;border-radius:14px;background:#f6fafc}
.application-box h2{margin:0 0 8px;font-size:24px}.application-box p{margin:8px 0}
.apply-button{display:inline-block;margin:12px 0;padding:13px 20px;background:#176b87;color:white;text-decoration:none;font-weight:700;border-radius:9px}
.application-email{font-size:14px;color:#526779}.application-email a{color:#176b87;font-weight:700}
.back{display:inline-block;margin-top:28px;padding:11px 16px;background:#102a43;color:white;border-radius:8px}
</style>
</head>
<body>
<header><a href="/">← StellenRadar Deutschland</a></header>
<main>
<span class="tag">${escapeHtml(job.work_type || "Stellenangebot")}</span>
<h1>${escapeHtml(title)}</h1>
<p class="meta">${escapeHtml(company)} · ${escapeHtml(job.location || "")}${posted ? " · " + new Date(posted).toLocaleDateString("de-DE") : ""}</p>\n<p id="visitor-counter" class="visitor-count" aria-live="polite">Besucher werden geladen …</p>
<div class="description">${escapeHtml(description)}</div>
<section class="application-box" aria-labelledby="application-heading">
  <h2 id="application-heading">Jetzt bewerben</h2>
  <p>Du hast Interesse an dieser Stelle? Dann sende deine kurze schriftliche Vorstellung direkt per E-Mail.</p>
  <a class="apply-button" href="mailto:Lina.soung35@gmail.com?subject=Bewerbung%3A%20Mitarbeiter%2Fin%20im%20Online-Verkauf%20%28m%2Fw%2Fd%29&body=Guten%20Tag%2C%0A%0Aich%20interessiere%20mich%20f%C3%BCr%20das%20Stellenangebot%20%22Mitarbeiter%2Fin%20im%20Online-Verkauf%20%28m%2Fw%2Fd%29%22.%0A%0AMeine%20kurze%20Vorstellung%3A%0A%0AName%3A%0A%0AFreundliche%20Gr%C3%BC%C3%9Fe">Per E-Mail bewerben</a>
  <p class="application-email">Bewerbung an: <a href="mailto:Lina.soung35@gmail.com">Lina.soung35@gmail.com</a></p>
</section>
<a class="back" href="/">Weitere Stellenangebote ansehen</a>
</main>
<footer>StellenRadar Deutschland · Ein unabhängiges Jobportal für ganz Deutschland.</footer>
</body>
</html>`;

  return new Response(html, {
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "public, max-age=60",
      "x-content-type-options": "nosniff"
    }
  });
}
