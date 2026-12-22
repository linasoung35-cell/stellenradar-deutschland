const API = "https://stellenradar-api.lina-soung35.workers.dev";
const BASE = "https://stellenradar-deutschland.pages.dev";

const escapeHtml = (value = "") => String(value).replace(/[&<>"']/g, char => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[char]));

const formatDate = value => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toLocaleDateString("de-DE");
};

const fallbackJobs = [
  {
    id: "479ac2a0-3943-4821-9491-6dc7be0c4552",
    title: "Mitarbeiterin für Online-Verkauf und Kundenbetreuung (Minijob im Homeoffice)",
    company: "StellenRadar Deutschland",
    location: "Deutschlandweit · 100 % Homeoffice",
    work_type: "Minijob",
    created_at: "2026-12-22T00:00:00.000Z",
    description: "Vorbereitete Verkaufsanzeigen veröffentlichen und schriftliche Kundenanfragen beantworten. Alle Texte, Fotos, Preise und Produktinformationen werden bereitgestellt. 603 € monatlich garantiert plus 10 % Provision pro erfolgreichem Verkauf."
  },
  {
    id: "6b2e9f41-7c83-4d15-9a26-3e5b8f1c7042",
    title: "Mitarbeiterin für Anzeigenverwaltung (Minijob im Homeoffice)",
    company: "StellenRadar Deutschland",
    location: "Deutschlandweit · 100 % Homeoffice",
    work_type: "Minijob",
    created_at: "2026-12-22T00:00:00.000Z",
    description: "Vorbereitete Produktanzeigen einstellen, aktualisieren und übersichtlich pflegen. Texte, Fotos, Preise und Produktinformationen werden bereitgestellt. 603 € monatlich garantiert plus 10 % Provision pro erfolgreichem Verkauf."
  },
  {
    id: "a8d4c271-5f39-4b62-8e10-7c9a2d6f4351",
    title: "Mitarbeiterin für schriftliche Kundenbetreuung (Minijob im Homeoffice)",
    company: "StellenRadar Deutschland",
    location: "Deutschlandweit · 100 % Homeoffice",
    work_type: "Minijob",
    created_at: "2026-12-22T00:00:00.000Z",
    description: "Schriftliche Kundenanfragen freundlich beantworten, Informationen weitergeben und Interessenten begleiten. Produktdaten und Antwortinformationen werden bereitgestellt. 603 € monatlich garantiert plus 10 % Provision pro erfolgreichem Verkauf."
  }
];

async function getApprovedJobs() {
  let apiJobs = [];
  try {
    const response = await fetch(API + "/api/jobs");
    if (response.ok) {
      const data = await response.json();
      apiJobs = Array.isArray(data.jobs) ? data.jobs.filter(job => job && job.id) : [];
    }
  } catch {
    // The public fallback listings below keep the homepage available if the API is offline.
  }

  const jobsById = new Map(apiJobs.map(job => [String(job.id), job]));
  for (const fallback of fallbackJobs) {
    const current = jobsById.get(fallback.id);
    jobsById.set(fallback.id, current ? { ...current, ...fallback } : fallback);
  }
  return Array.from(jobsById.values());
}

export async function onRequestGet() {
  const jobs = await getApprovedJobs();
  const targetJobId = "479ac2a0-3943-4821-9491-6dc7be0c4552";
  const targetJobKnown = jobs.some(job => String(job.id) === targetJobId);
  const cards = jobs.map(job => {
    const url = "/stellenangebot/" + encodeURIComponent(job.id);
    return `
      <article class="job-card">
        <div class="job-card-top">
          <span class="job-type">${escapeHtml(job.work_type || "Stellenangebot")}</span>
          <span class="job-date">${escapeHtml(formatDate(job.created_at))}</span>
        </div>
        <h3><a class="job-title-link" href="${url}">${escapeHtml(job.title || "Stellenangebot")}</a></h3>
        <p class="job-company">${escapeHtml(job.company || "")}</p>
        <p class="job-location">⌖ ${escapeHtml(job.location || "")}</p>
        <p class="job-description">${escapeHtml(job.description || "").slice(0, 420)}</p>
        <p><a class="job-detail-link" href="${url}">Stellenangebot öffnen →</a></p>
      </article>`;
  }).join("") + (targetJobKnown ? "" : `
      <article class="job-card">
        <div class="job-card-top"><span class="job-type">Teilzeit</span></div>
        <h3><a class="job-title-link" href="/stellenangebot/${targetJobId}">Mitarbeiter/in im Online-Verkauf (m/w/d) – Homeoffice in Teilzeit</a></h3>
        <p class="job-company">StellenRadar Deutschland</p>
        <p class="job-location">⌖ Deutschlandweit · 100 % Homeoffice</p>
        <p><a class="job-detail-link" href="/stellenangebot/${targetJobId}">Stellenangebot öffnen →</a></p>
      </article>`);

  const displayCount = jobs.length + (targetJobKnown ? 0 : 1);
  const empty = displayCount ? "hidden" : "";
  const count = displayCount + (displayCount === 1 ? " Stelle" : " Stellen");
  const html = `<!doctype html>
<html lang="de">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#102a43">
  <meta name="description" content="Finde aktuelle Jobs in Deutschland: Vollzeit, Teilzeit und Homeoffice. Entdecke Stellenangebote und neue berufliche Chancen.">
  <meta name="google-site-verification" content="jj20OO47ENdqwkEz5pi2VDRl1YwbwQNlv03bkIL054g">
  <meta name="robots" content="index,follow">
  <title>StellenRadar Deutschland – aktuelle Jobs deutschlandweit</title>
  <link rel="canonical" href="${BASE}/">
  <link rel="stylesheet" href="/styles.css">
  <script src="/app.js" defer></script>\n  <script src="/counter.js" defer></script>
</head>
<body>
  <header class="site-header">
    <a class="brand" href="/" aria-label="StellenRadar Deutschland Startseite">
      <span class="brand-mark">SR</span><span>StellenRadar <strong>Deutschland</strong></span>
    </a>
    <a class="header-link" href="#stellenanzeige">Stelle veröffentlichen</a>
  </header>
  <main>
    <section class="hero">
      <div class="hero-inner">
        <p class="eyebrow">DEIN JOB. DEINE MÖGLICHKEITEN.</p>
        <h1>Finde den Job,<br><span>der zu dir passt.</span></h1>
        <p class="hero-copy">Entdecke aktuelle berufliche Möglichkeiten in ganz Deutschland – von Vollzeit und Teilzeit bis zu Homeoffice und flexiblen Arbeitsmodellen. Die veröffentlichten Stellenanzeigen lassen sich direkt öffnen und in Ruhe prüfen.</p>
        <form class="search-panel" id="search-form">
          <label><span>Was suchst du?</span><input id="keyword" type="search" placeholder="Beruf, Tätigkeit oder Stichwort"></label>
          <label><span>Wo möchtest du arbeiten?</span><input id="location" type="search" placeholder="Ort oder deutschlandweit"></label>
          <button type="submit">Jobs suchen <span aria-hidden="true">→</span></button>
        </form>
        <p class="search-hint">Deutschlandweit · Verschiedene Branchen · Neue Chancen</p>
      </div>
    </section>
    <section class="content-section" id="jobs">
      <div class="section-heading">
        <div><p class="eyebrow dark">AKTUELLE MÖGLICHKEITEN</p><h2>Finde deinen nächsten Schritt.</h2></div>
        <span class="count" id="result-count">${count}</span>\n        <span id="visitor-counter" class="visitor-count" aria-live="polite">Besucher werden geladen …</span>
      </div>
      <div class="empty-state" id="empty-state" ${empty}>
        <div class="empty-icon" aria-hidden="true">⌕</div>
        <h3>${jobs.length ? "Keine passenden Anzeigen gefunden." : "Noch keine Stellenanzeigen veröffentlicht."}</h3>
        <p>${jobs.length ? "Passe deine Suchbegriffe oder den Arbeitsort an." : "Neue Anzeigen erscheinen hier, sobald sie geprüft und freigegeben wurden."}</p>
      </div>
      <div class="job-list" id="job-list">${cards}</div>
    </section>
    <section class="employer-section" id="stellenanzeige">
      <div><p class="eyebrow">FÜR ARBEITGEBER</p><h2>Du suchst Verstärkung?</h2><p>Reiche deine Stellenanzeige kostenlos zur Prüfung ein. Erst nach einer Freigabe wird sie öffentlich angezeigt.</p></div>
      <form class="form-card" id="submission-form">
        <h3>Stellenanzeige einreichen</h3>
        <label>Stellentitel *<input name="title" maxlength="140" required placeholder="z. B. Kundenservice im Homeoffice"></label>
        <label>Unternehmen *<input name="company" maxlength="140" required placeholder="Name des Unternehmens"></label>
        <label>Arbeitsort *<input name="location" maxlength="140" required placeholder="Ort oder deutschlandweit"></label>
        <label>Arbeitsmodell<select name="work_type"><option value="">Bitte auswählen</option><option>Vollzeit</option><option>Teilzeit</option><option>Minijob</option><option>Homeoffice</option><option>Hybrid</option><option>Ausbildung</option><option>Praktikum</option></select></label>
        <label>Kontakt-E-Mail *<input name="email" type="email" maxlength="254" required placeholder="kontakt@unternehmen.de"></label>
        <label>Beschreibung *<textarea name="description" rows="6" maxlength="8000" required placeholder="Aufgaben, Anforderungen, Vergütung und weitere wichtige Informationen"></textarea></label>
        <label class="honeypot" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>
        <button type="submit">Anzeige zur Prüfung senden</button>
        <p class="form-feedback" id="submission-feedback" role="status">Die Anzeige wird zunächst geprüft und nicht sofort veröffentlicht.</p>
      </form>
    </section>
    <section class="admin-section" id="verwaltung">
      <details class="admin-details">
        <summary>Verwaltungsbereich</summary>
        <form id="admin-login" class="admin-login">
          <label>Admin-Passwort<input type="password" name="password" autocomplete="current-password" required></label>
          <button type="submit">Anmelden</button>
        </form>
        <p id="admin-feedback" role="status" class="form-feedback"></p>
        <div id="admin-submissions" class="admin-submissions"></div>
      </details>
    </section>
  </main>
  <footer>
    <a class="brand footer-brand" href="/"><span class="brand-mark">SR</span><span>StellenRadar <strong>Deutschland</strong></span></a>
    <span>Ein unabhängiges Jobportal für ganz Deutschland.</span>
  </footer>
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
