# StellenRadar Deutschland

Kostenloses, deutschlandweites Jobportal.

## Öffentliche Zieladresse

https://stellenradar-deutschland.pages.dev/

Diese Adresse ist die kanonische URL. GitHub Pages ist ausdrücklich **nicht** das Veröffentlichungsziel.

## Projektaufbau

- `index.html`, `styles.css`, `app.js`, `counter.js`: mobilefreundliche Startseite und Browserfunktionen.
- `functions/index.js`: serverseitig gerenderte Startseite mit aktuellen freigegebenen Stellen.
- `functions/stellenangebot/[id].js`: einzelne Stellenangebotsseiten mit Canonical-URL und JobPosting-JSON-LD.
- `functions/sitemap.xml.js`: Sitemap aus freigegebenen Stellen plus Startseite.
- `functions/robots.txt.js`: Crawl-Regeln und Sitemap-Verweis.
- `worker/index.js`: API und Datenbankzugriff.
- `wrangler.toml`: Konfiguration des API-Workers (nicht der Pages-Build-Konfiguration).

## Cloudflare Pages – erwartete Projektkonfiguration

- Framework preset: None
- Production branch: `main`
- Build command: leer / kein Build
- Build output directory: `/` (Repository-Wurzel)
- Root directory: `/`
- Pages Functions: Verzeichnis `functions/` im Repository automatisch erkennen

Die Pages-Veröffentlichung muss über das bestehende Cloudflare-Pages-Projekt erfolgen. Ein GitHub-Pages-Workflow ist nicht vorhanden und soll nicht wieder eingerichtet werden.

## Prüfungen

Der GitHub-Actions-Workflow `StellenRadar SEO health check` prüft die öffentlich erreichbare Sitemap, Canonical-URLs, Indexierbarkeit und JobPosting-JSON-LD. Ein erfolgreicher GitHub-Test beweist allein noch nicht, dass Cloudflare Pages den neuesten Commit veröffentlicht hat.

## Grundsätze

- Kostenloser Betrieb als Ziel; keine kostenpflichtigen Dienste oder Zahlungsdaten ohne ausdrückliche Zustimmung.
- Stellenanzeigen werden erst nach Prüfung/Freigabe veröffentlicht.
- Keine erfundenen Stellenanzeigen oder Kontaktdaten.
- Keine Änderung an anderen Jobportalen durch dieses Repository.
