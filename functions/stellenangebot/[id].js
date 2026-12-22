const API = "https://stellenradar-api.lina-soung35.workers.dev";
const TARGET_JOB_ID = "479ac2a0-3943-4821-9491-6dc7be0c4552";

const escapeHtml = (value = "") => String(value).replace(/[&<>"']/g, char => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[char]));

const safeDate = value => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString();
};

const additionalJobs = {
  "6b2e9f41-7c83-4d15-9a26-3e5b8f1c7042": {
    id: "6b2e9f41-7c83-4d15-9a26-3e5b8f1c7042",
    title: "Mitarbeiterin für Anzeigenverwaltung (Minijob im Homeoffice)",
    company: "StellenRadar Deutschland",
    location: "Deutschlandweit · 100 % Homeoffice",
    work_type: "Minijob",
    created_at: "2026-12-22T00:00:00.000Z",
    description: `Mitarbeiterin für Anzeigenverwaltung gesucht
100 % Homeoffice | Minijob | Deutschlandweit | Flexible Zeiteinteilung

Du arbeitest gerne sorgfältig am Smartphone oder Computer und behältst den Überblick? Für mein bestehendes Einzelhandels- und Online-Geschäft suche ich Unterstützung bei der Verwaltung vorbereiteter Produktanzeigen.

Deine Aufgaben:
• Fertige Produktanzeigen auf Kleinanzeigen einstellen
• Bestehende Anzeigen auf Aktualität prüfen
• Texte, Preise und Verfügbarkeitsangaben nach meinen Vorgaben aktualisieren
• Fotos und Produktinformationen den passenden Anzeigen zuordnen
• Anzeigen übersichtlich pflegen und Rückfragen intern weitergeben

Du erhältst alle Texte, Fotos, Preise und Produktinformationen von mir. Du musst keine Produkte recherchieren und keine eigenen Werbetexte erstellen. Kundenkommunikation und Verkaufsabwicklung sind nicht der Schwerpunkt dieser Stelle.

Vergütung:
• 603 € garantierte monatliche Festvergütung auf Minijob-Basis
• Zusätzlich 10 % Provision für jeden erfolgreich abgeschlossenen Verkauf, der deiner Anzeigenbetreuung zugeordnet ist
• Bei langfristiger Zusammenarbeit ist perspektivisch eine Erhöhung der monatlichen Festvergütung auf bis zu 1.500 € möglich

Die genaue Zuordnung von Verkäufen, Arbeitszeiten und Provisionsbedingungen wird vor Beginn gemeinsam schriftlich festgelegt.

Das bieten wir:
• 100 % Homeoffice, deutschlandweit
• Flexible Zeiteinteilung
• Keine Telefonate und keine Kaltakquise
• Keine eigenen Investitionskosten
• Einarbeitung mit vorbereiteten Unterlagen
• Auch für Quereinsteigerinnen geeignet

Das solltest du mitbringen:
• Mindestens 18 Jahre
• Gute Deutschkenntnisse in Wort und Schrift
• Sorgfältige, zuverlässige und selbstständige Arbeitsweise
• Smartphone, Tablet oder Computer mit Internetzugang

Interesse? Dann sende eine kurze Vorstellung per E-Mail an Lina.soung35@gmail.com.`
  },
  "a8d4c271-5f39-4b62-8e10-7c9a2d6f4351": {
    id: "a8d4c271-5f39-4b62-8e10-7c9a2d6f4351",
    title: "Mitarbeiterin für schriftliche Kundenbetreuung (Minijob im Homeoffice)",
    company: "StellenRadar Deutschland",
    location: "Deutschlandweit · 100 % Homeoffice",
    work_type: "Minijob",
    created_at: "2026-12-22T00:00:00.000Z",
    description: `Mitarbeiterin für schriftliche Kundenbetreuung gesucht
100 % Homeoffice | Minijob | Deutschlandweit | Flexible Zeiteinteilung

Du schreibst gerne freundlich mit Menschen und beantwortest Fragen verständlich? Für mein bestehendes Einzelhandels- und Online-Geschäft suche ich eine zuverlässige Mitarbeiterin für die schriftliche Betreuung von Interessenten und Kunden.

Deine Aufgaben:
• Eingehende Nachrichten von Interessenten lesen und beantworten
• Vorbereitete Informationen zu hochwertigen Haushaltsgeräten weitergeben
• Bei einfachen Fragen anhand der bereitgestellten Produktinformationen helfen
• Interessenten freundlich durch den schriftlichen Kontakt begleiten
• Nicht geklärte oder besondere Anliegen an mich weiterleiten

Du erhältst Produktinformationen und Antwortvorgaben von mir. Du musst keine Produkte recherchieren, keine Anzeigen erstellen und keine Waren einkaufen, lagern, verpacken oder versenden. Telefonate und Kaltakquise gehören nicht zu dieser Tätigkeit.

Vergütung:
• 603 € garantierte monatliche Festvergütung auf Minijob-Basis
• Zusätzlich 10 % Provision für jeden erfolgreich abgeschlossenen Verkauf, der deiner Kundenbetreuung zugeordnet ist
• Bei langfristiger Zusammenarbeit ist perspektivisch eine Erhöhung der monatlichen Festvergütung auf bis zu 1.500 € möglich

Die genaue Zuordnung von Verkäufen, Arbeitszeiten und Provisionsbedingungen wird vor Beginn gemeinsam schriftlich festgelegt.

Das bieten wir:
• 100 % Homeoffice, deutschlandweit
• Flexible Zeiteinteilung
• Ausschließlich schriftliche Kundenkommunikation
• Keine Telefonate und keine Kaltakquise
• Verständliche Einarbeitung
• Auch für Quereinsteigerinnen geeignet

Das solltest du mitbringen:
• Mindestens 18 Jahre
• Gute schriftliche Deutschkenntnisse
• Freundlicher und zuverlässiger Umgang mit Menschen
• Selbstständige und sorgfältige Arbeitsweise
• Smartphone, Tablet oder Computer mit Internetzugang

Interesse? Dann sende eine kurze Vorstellung per E-Mail an Lina.soung35@gmail.com.`
  }
};

const replacementJob = {
  id: TARGET_JOB_ID,
  title: "Mitarbeiterin für Online-Verkauf und Kundenbetreuung (Minijob im Homeoffice)",
  company: "StellenRadar Deutschland",
  location: "Deutschlandweit · 100 % Homeoffice",
  work_type: "Minijob",
  created_at: "2026-12-22T00:00:00.000Z",
  description: `Mitarbeiterin für Online-Verkauf und Kundenbetreuung gesucht
100 % Homeoffice | Minijob | Deutschlandweit | Flexible Zeiteinteilung

Du möchtest von zu Hause arbeiten und suchst eine verständliche Tätigkeit, die sich flexibel in deinen Alltag einbauen lässt? Dann könnte diese Stelle gut zu dir passen.

Ich suche für mein bestehendes Einzelhandels- und Online-Geschäft eine freundliche und zuverlässige Mitarbeiterin. Ich verkaufe hochwertige Premium-Haushaltsgeräte und habe mir über viele Jahre eine Kundenbasis sowie eine Community mit fast 60.000 Followern aufgebaut.

Was machst du bei dieser Arbeit?

Du stellst vorbereitete Verkaufsanzeigen online und beantwortest schriftliche Nachrichten von Menschen, die sich für die Produkte interessieren.

Deine Aufgaben:
• Fertige Verkaufsanzeigen auf Kleinanzeigen veröffentlichen
• Nachrichten von Interessenten lesen und beantworten
• Einfache Fragen zu den angebotenen Geräten beantworten
• Interessenten freundlich informieren und beim Kauf begleiten
• Neue Nachrichten regelmäßig und zeitnah bearbeiten

Du bekommst alles von mir vorbereitet

Du erhältst die fertigen Texte, Produktfotos, Preise und Produktinformationen. Du musst keine eigenen Anzeigen entwerfen und keine Produkte recherchieren.

Du kaufst keine Waren ein und musst nichts lagern, verpacken oder versenden. Um Verpackung, Versand und die gesamte Logistik kümmere ich mich selbst.

Deine Vergütung

• 603 € garantierte monatliche Festvergütung auf Minijob-Basis
• Zusätzlich 10 % Provision für jeden erfolgreich abgeschlossenen Verkauf
• Bei langfristiger Zusammenarbeit ist perspektivisch eine Erhöhung der monatlichen Festvergütung auf bis zu 1.500 € möglich

Die genauen Arbeitszeiten und Provisionsbedingungen werden vor Beginn gemeinsam und schriftlich festgelegt.

Das erwartet dich

• 100 % Homeoffice – deutschlandweit
• Flexible Zeiteinteilung ohne feste Schichten
• Keine Telefonate und keine Kaltakquise
• Keine vorgeschriebene Verkaufsquote
• Keine eigenen Investitionskosten
• Verständliche Einarbeitung per E-Mail
• Auch für Quereinsteigerinnen geeignet
• Ein kurzer, unverbindlicher Probelauf ist möglich

Was solltest du mitbringen?

• Du bist mindestens 18 Jahre alt.
• Du kannst gut Deutsch schreiben.
• Du bist freundlich und zuverlässig.
• Du arbeitest selbstständig und sorgfältig.
• Du hast ein Smartphone, Tablet oder einen Computer mit Internetzugang.

Erfahrung im Online-Verkauf ist hilfreich, aber keine Voraussetzung. Wichtig ist, dass du gerne schriftlich mit Menschen kommunizierst und zuverlässig mit Nachrichten umgehst.

Interesse?

Dann freue ich mich auf deine Nachricht. Schreib mir gerne ein paar kurze Sätze über dich und warum dich die Tätigkeit interessiert.

Herzliche Grüße
Lina`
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
    // Keep the known public listing available if the API is temporarily unreachable.
  }

  if (id === TARGET_JOB_ID) job = { ...(job || {}), ...replacementJob };
  if (additionalJobs[id]) job = additionalJobs[id];
  if (!job) return new Response("Stellenangebot nicht gefunden.", { status: 404 });

  const base = "https://stellenradar-deutschland.pages.dev";
  const canonical = base + "/stellenangebot/" + encodeURIComponent(id);
  const company = (id === TARGET_JOB_ID || additionalJobs[id]) ? "StellenRadar Deutschland" : String(job.company || "");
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
  <a class="apply-button" href="mailto:Lina.soung35@gmail.com?subject=${encodeURIComponent("Bewerbung: ")}${encodeURIComponent("${title}")}&body=Guten%20Tag%2C%0A%0Aich%20interessiere%20mich%20f%C3%BCr%20die%20ausgeschriebene%20Stelle.%0A%0AMeine%20kurze%20Vorstellung%3A%0A%0AName%3A%0A%0AFreundliche%20Gr%C3%BC%C3%9Fe">Per E-Mail bewerben</a>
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
