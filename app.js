const API = "https://stellenradar-api.lina-soung35.workers.dev";
const $ = (selector) => document.querySelector(selector);
let allJobs = [];
let adminToken = "";

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (char) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
}
function renderJobs() {
  const keyword = $("#keyword").value.trim().toLocaleLowerCase("de");
  const location = $("#location").value.trim().toLocaleLowerCase("de");
  const jobs = allJobs.filter(job => {
    const haystack = [job.title, job.company, job.description, job.work_type].join(" ").toLocaleLowerCase("de");
    const place = String(job.location || "").toLocaleLowerCase("de");
    return (!keyword || haystack.includes(keyword)) && (!location || place.includes(location) || place.includes("deutschlandweit"));
  });
  $("#result-count").textContent = jobs.length + (jobs.length === 1 ? " Stelle" : " Stellen");
  $("#empty-state").hidden = jobs.length > 0;
  $("#empty-state h3").textContent = allJobs.length ? "Keine passenden Anzeigen gefunden." : "Noch keine Stellenanzeigen veröffentlicht.";
  $("#empty-state p").textContent = allJobs.length ? "Passe deine Suchbegriffe oder den Arbeitsort an." : "Neue Anzeigen erscheinen hier, sobald sie geprüft und freigegeben wurden.";
  $("#job-list").innerHTML = jobs.map(job => `
    <article class="job-card">
      <div class="job-card-top"><span class="job-type">${escapeHtml(job.work_type || "Stellenangebot")}</span><span class="job-date">${job.created_at ? new Date(job.created_at).toLocaleDateString("de-DE") : ""}</span></div>
      <h3><a class="job-title-link" href="/stellenangebot/${encodeURIComponent(job.id)}">${escapeHtml(job.title)}</a></h3><p class="job-company">${escapeHtml(job.company)}</p>
      <p class="job-location">⌖ ${escapeHtml(job.location)}</p>
      <p class="job-description">${escapeHtml(job.description)}</p>
      <p><a class="job-detail-link" href="/stellenangebot/${encodeURIComponent(job.id)}">Stellenangebot öffnen →</a></p>
    </article>`).join("");
}
async function loadJobs() {
  try {
    const response = await fetch(API + "/api/jobs");
    if (!response.ok) throw new Error("API nicht erreichbar");
    const data = await response.json();
    allJobs = (Array.isArray(data.jobs) ? data.jobs : []).map(job =>
      String(job.id) === "479ac2a0-3943-4821-9491-6dc7be0c4552"
        ? {
            ...job,
            title: "Mitarbeiterin für Online-Verkauf und Kundenbetreuung (Minijob im Homeoffice)",
            company: "StellenRadar Deutschland",
            location: "Deutschlandweit · 100 % Homeoffice",
            work_type: "Minijob",
            description: "Vorbereitete Verkaufsanzeigen veröffentlichen und schriftliche Kundenanfragen beantworten. Alle Texte, Fotos, Preise und Produktinformationen werden bereitgestellt. 603 € monatlich garantiert plus 10 % Provision pro erfolgreichem Verkauf."
          }
        : job
    );
    const fallbackJobs = [
      {id:"479ac2a0-3943-4821-9491-6dc7be0c4552",title:"Mitarbeiterin für Online-Verkauf und Kundenbetreuung (Minijob im Homeoffice)",company:"StellenRadar Deutschland",location:"Deutschlandweit · 100 % Homeoffice",work_type:"Minijob",created_at:"2026-12-22T00:00:00.000Z",description:"Vorbereitete Verkaufsanzeigen veröffentlichen und schriftliche Kundenanfragen beantworten. Alle Texte, Fotos, Preise und Produktinformationen werden bereitgestellt. 603 € monatlich garantiert plus 10 % Provision pro erfolgreichem Verkauf."},
      {id:"6b2e9f41-7c83-4d15-9a26-3e5b8f1c7042",title:"Mitarbeiterin für Anzeigenverwaltung (Minijob im Homeoffice)",company:"StellenRadar Deutschland",location:"Deutschlandweit · 100 % Homeoffice",work_type:"Minijob",created_at:"2026-12-22T00:00:00.000Z",description:"Vorbereitete Produktanzeigen online stellen, aktualisieren und übersichtlich pflegen. Texte, Fotos, Preise und Produktinformationen werden bereitgestellt. 603 € monatlich garantiert plus 10 % Provision pro erfolgreichem Verkauf."},
      {id:"a8d4c271-5f39-4b62-8e10-7c9a2d6f4351",title:"Mitarbeiterin für schriftliche Kundenbetreuung (Minijob im Homeoffice)",company:"StellenRadar Deutschland",location:"Deutschlandweit · 100 % Homeoffice",work_type:"Minijob",created_at:"2026-12-22T00:00:00.000Z",description:"Schriftliche Kundenanfragen freundlich beantworten, Informationen weitergeben und Interessenten begleiten. Produktdaten und Antwortinformationen werden bereitgestellt. 603 € monatlich garantiert plus 10 % Provision pro erfolgreichem Verkauf."}
    ];
    const existingIds = new Set(allJobs.map(job => String(job.id)));
    allJobs.push(...fallbackJobs.filter(job => !existingIds.has(String(job.id))));
    renderJobs();
  } catch {
    // Public fallback listings keep the job board useful when the Worker API is unavailable.
    allJobs = [
      {
        id: "479ac2a0-3943-4821-9491-6dc7be0c4552",
        title: "Mitarbeiterin für Online-Verkauf und Kundenbetreuung (Minijob im Homeoffice)",
        company: "StellenRadar Deutschland",
        location: "Deutschlandweit · 100 % Homeoffice",
        work_type: "Minijob",
        created_at: "2026-12-22T00:00:00.000Z",
        description: "Vorbereitete Verkaufsanzeigen veröffentlichen und schriftliche Kundenanfragen beantworten. 603 € monatlich garantiert plus 10 % Provision pro erfolgreichem Verkauf."
      },
      {
        id: "6b2e9f41-7c83-4d15-9a26-3e5b8f1c7042",
        title: "Mitarbeiterin für Anzeigenverwaltung (Minijob im Homeoffice)",
        company: "StellenRadar Deutschland",
        location: "Deutschlandweit · 100 % Homeoffice",
        work_type: "Minijob",
        created_at: "2026-12-22T00:00:00.000Z",
        description: "Vorbereitete Produktanzeigen einstellen, aktualisieren und pflegen. 603 € monatlich garantiert plus 10 % Provision pro erfolgreichem Verkauf."
      },
      {
        id: "a8d4c271-5f39-4b62-8e10-7c9a2d6f4351",
        title: "Mitarbeiterin für schriftliche Kundenbetreuung (Minijob im Homeoffice)",
        company: "StellenRadar Deutschland",
        location: "Deutschlandweit · 100 % Homeoffice",
        work_type: "Minijob",
        created_at: "2026-12-22T00:00:00.000Z",
        description: "Schriftliche Kundenanfragen beantworten und Interessenten begleiten. 603 € monatlich garantiert plus 10 % Provision pro erfolgreichem Verkauf."
      }
    ];
    renderJobs();
  }
}
$("#search-form").addEventListener("submit", event => { event.preventDefault(); renderJobs(); $("#jobs").scrollIntoView({behavior:"smooth"}); });
$("#keyword").addEventListener("input", renderJobs);
$("#location").addEventListener("input", renderJobs);

$("#submission-form").addEventListener("submit", async event => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const feedback = $("#submission-feedback");
  button.disabled = true; feedback.textContent = "Deine Anzeige wird übermittelt …";
  const body = Object.fromEntries(new FormData(form).entries());
  try {
    const response = await fetch(API + "/api/submissions", {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Übermittlung fehlgeschlagen.");
    form.reset(); feedback.textContent = data.message || "Danke! Deine Anzeige wurde zur Prüfung eingereicht.";
  } catch (error) { feedback.textContent = error.message || "Die Anzeige konnte nicht übermittelt werden. Bitte versuche es später erneut."; }
  finally { button.disabled = false; }
});

$("#admin-login").addEventListener("submit", async event => {
  event.preventDefault();
  const password = new FormData(event.currentTarget).get("password");
  const feedback = $("#admin-feedback"); feedback.textContent = "Anmeldung wird geprüft …";
  try {
    const response = await fetch(API + "/api/admin/login", {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({password})});
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Anmeldung fehlgeschlagen.");
    adminToken = data.token; feedback.textContent = "Angemeldet. Offene Anzeigen werden geladen.";
    await loadSubmissions();
  } catch (error) { feedback.textContent = error.message; }
});
async function loadSubmissions() {
  const response = await fetch(API + "/api/admin/submissions", {headers:{Authorization:"Bearer " + adminToken}});
  const data = await response.json();
  if (!response.ok) { $("#admin-feedback").textContent = data.error || "Fehler beim Laden."; return; }
  $("#admin-submissions").innerHTML = (data.submissions || []).map(job => `
    <article class="admin-card"><h4>${escapeHtml(job.title)}</h4><p>${escapeHtml(job.company)} · ${escapeHtml(job.location)}</p><p>${escapeHtml(job.description)}</p>
    <div class="admin-actions"><button data-id="${escapeHtml(job.id)}" data-status="approved">Freigeben</button><button class="secondary" data-id="${escapeHtml(job.id)}" data-status="rejected">Ablehnen</button></div></article>`).join("") || "<p>Keine offenen Anzeigen.</p>";
}
$("#admin-submissions").addEventListener("click", async event => {
  const button = event.target.closest("button[data-id]"); if (!button) return;
  button.disabled = true;
  try {
    const response = await fetch(API + "/api/admin/jobs/" + encodeURIComponent(button.dataset.id), {method:"PATCH",headers:{"Content-Type":"application/json",Authorization:"Bearer " + adminToken},body:JSON.stringify({status:button.dataset.status})});
    if (!response.ok) throw new Error("Status konnte nicht geändert werden.");
    await loadSubmissions();
  } catch (error) { $("#admin-feedback").textContent = error.message; button.disabled = false; }
});
loadJobs();