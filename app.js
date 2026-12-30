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
    allJobs = (Array.isArray(data.jobs) ? data.jobs : []).map(job => {
      const updated = {
        "1af9c40d-4dce-40e5-94dd-a490c98ed6a2": {title:"Mitarbeiterin im Online-Verkauf und Kundenservice (m/w/d) – Homeoffice",company:"StellenRadar Deutschland",location:"Deutschlandweit · 100 % Homeoffice",work_type:"Minijob",description:"603 € monatlich garantiert plus 10 % Provision. Vorbereitete Anzeigen veröffentlichen und schriftliche Kundenanfragen beantworten. Keine Telefonate; Texte, Fotos, Preise und Produktinformationen werden bereitgestellt."},
        "acbd7983-222b-433b-8630-ad162f4d00b7": {title:"Mitarbeiterin für digitale Verkaufsbetreuung (m/w/d) – Homeoffice",company:"StellenRadar Deutschland",location:"Deutschlandweit · 100 % Homeoffice",work_type:"Minijob",description:"603 € monatlich garantiert plus 10 % Provision. Vorbereitete Anzeigen veröffentlichen und schriftliche Kundenanfragen beantworten. Keine Telefonate; Texte, Fotos, Preise und Produktinformationen werden bereitgestellt."},
        "479ac2a0-3943-4821-9491-6dc7be0c4552": {title:"Mitarbeiterin für Online-Verkauf und Kundenbetreuung (Minijob im Homeoffice)",company:"StellenRadar Deutschland",location:"Deutschlandweit · 100 % Homeoffice",work_type:"Minijob",description:"Vorbereitete Verkaufsanzeigen veröffentlichen und schriftliche Kundenanfragen beantworten. Alle Texte, Fotos, Preise und Produktinformationen werden bereitgestellt. 603 € monatlich garantiert plus 10 % Provision pro erfolgreichem Verkauf."}
      }[String(job.id)];
      return updated ? {...job,...updated} : job;
    });
    const fallbackJobs = [
      {id:"479ac2a0-3943-4821-9491-6dc7be0c4552",title:"Mitarbeiterin für Online-Verkauf und Kundenbetreuung (Minijob im Homeoffice)",company:"StellenRadar Deutschland",location:"Deutschlandweit · 100 % Homeoffice",work_type:"Minijob",created_at:"2026-12-22T00:00:00.000Z",description:"Vorbereitete Verkaufsanzeigen veröffentlichen und schriftliche Kundenanfragen beantworten. Alle Texte, Fotos, Preise und Produktinformationen werden bereitgestellt. 603 € monatlich garantiert plus 10 % Provision pro erfolgreichem Verkauf."}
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
    adminToken = data.token; feedback.textContent = "Angemeldet. Anzeigen werden geladen.";
    await refreshAdmin();
  } catch (error) { feedback.textContent = error.message; }
});
async function loadSubmissions() {
  const response = await fetch(API + "/api/admin/submissions", {headers:{Authorization:"Bearer " + adminToken}});
  const data = await response.json();
  if (!response.ok) { $("#admin-feedback").textContent = data.error || "Fehler beim Laden."; return; }
  $("#admin-submissions").innerHTML = (data.submissions || []).map(job => `
    <article class="admin-card"><h4>${escapeHtml(job.title)}</h4><p>${escapeHtml(job.company)} · ${escapeHtml(job.location)}</p><p>${escapeHtml(job.description)}</p>
    <div class="admin-actions"><button data-id="${escapeHtml(job.id)}" data-status="approved">Freigeben</button><button class="secondary" data-id="${escapeHtml(job.id)}" data-status="rejected">Ablehnen</button><button class="secondary" data-edit="${escapeHtml(job.id)}">Bearbeiten</button></div></article>`).join("") || "<p>Keine offenen Anzeigen.</p>";
}
async function loadApproved() {
  const response = await fetch(API + "/api/admin/jobs", {headers:{Authorization:"Bearer " + adminToken}});
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Veröffentlichte Anzeigen konnten nicht geladen werden.");
  $("#admin-approved").innerHTML = (data.jobs || []).map(job => `
    <article class="admin-card"><h4>${escapeHtml(job.title)}</h4><p>${escapeHtml(job.company)} · ${escapeHtml(job.location)}</p>
    <div class="admin-actions"><button data-edit="${escapeHtml(job.id)}">Bearbeiten</button><button class="secondary" data-id="${escapeHtml(job.id)}" data-status="rejected">Deaktivieren</button></div>
    <form class="admin-edit-form" data-form-id="${escapeHtml(job.id)}" hidden>
      <label>Titel<input name="title" maxlength="140" required value="${escapeHtml(job.title)}"></label>
      <label>Unternehmen<input name="company" maxlength="140" required value="${escapeHtml(job.company)}"></label>
      <label>Arbeitsort<input name="location" maxlength="140" required value="${escapeHtml(job.location)}"></label>
      <label>Arbeitsmodell<input name="work_type" maxlength="80" value="${escapeHtml(job.work_type || "")}"></label>
      <label>Kontakt-E-Mail<input name="email" type="email" maxlength="254" value="${escapeHtml(job.email || "")}"></label>
      <label>Beschreibung<textarea name="description" rows="9" maxlength="8000" required>${escapeHtml(job.description)}</textarea></label>
      <button type="submit">Änderungen speichern</button><button type="button" class="secondary" data-cancel="${escapeHtml(job.id)}">Abbrechen</button>
    </form></article>`).join("") || "<p>Keine veröffentlichten Anzeigen.</p>";
}
async function refreshAdmin() {
  $("#admin-feedback").textContent = "Verwaltung wird aktualisiert …";
  try { await Promise.all([loadSubmissions(), loadApproved()]); $("#admin-feedback").textContent = "Anzeigen wurden aktualisiert."; }
  catch (error) { $("#admin-feedback").textContent = error.message; }
}
$("#admin-refresh").addEventListener("click", refreshAdmin);
$("#refresh-jobs")?.addEventListener("click", async () => {
  const button = $("#refresh-jobs"); button.disabled = true; button.textContent = "Wird aktualisiert …";
  await loadJobs(); button.disabled = false; button.textContent = "Aktualisieren";
});

async function handleAdminClick(event) {
  const edit = event.target.closest("button[data-edit]");
  if (edit) {
    const id = edit.dataset.edit;
    const form = document.querySelector('[data-form-id="' + CSS.escape(id) + '"]');
    if (form) form.hidden = !form.hidden;
    return;
  }
  const cancel = event.target.closest("button[data-cancel]");
  if (cancel) {
    const form = document.querySelector('[data-form-id="' + CSS.escape(cancel.dataset.cancel) + '"]');
    if (form) form.hidden = true;
    return;
  }
  const button = event.target.closest("button[data-id][data-status]");
  if (!button) return;
  button.disabled = true;
  try {
    const response = await fetch(API + "/api/admin/jobs/" + encodeURIComponent(button.dataset.id), {method:"PATCH",headers:{"Content-Type":"application/json",Authorization:"Bearer " + adminToken},body:JSON.stringify({status:button.dataset.status})});
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Status konnte nicht geändert werden.");
    await refreshAdmin(); await loadJobs();
  } catch (error) { $("#admin-feedback").textContent = error.message; button.disabled = false; }
}
$("#admin-submissions").addEventListener("click", handleAdminClick);
$("#admin-approved").addEventListener("click", handleAdminClick);
async function handleEditSubmit(event) {
  const form = event.target.closest(".admin-edit-form");
  if (!form) return;
  event.preventDefault();
  const id = form.dataset.formId;
  const submit = form.querySelector('button[type="submit"]'); submit.disabled = true;
  try {
    const body = Object.fromEntries(new FormData(form).entries());
    const response = await fetch(API + "/api/admin/jobs/" + encodeURIComponent(id), {method:"PATCH",headers:{"Content-Type":"application/json",Authorization:"Bearer " + adminToken},body:JSON.stringify(body)});
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Änderungen konnten nicht gespeichert werden.");
    $("#admin-feedback").textContent = "Änderungen wurden gespeichert.";
    await refreshAdmin(); await loadJobs();
  } catch (error) { $("#admin-feedback").textContent = error.message; submit.disabled = false; }
}
$("#admin-approved").addEventListener("submit", handleEditSubmit);
loadJobs();