const searchForm = document.querySelector("#search-form");
const keywordInput = document.querySelector("#keyword");
const locationInput = document.querySelector("#location");

searchForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  const keyword = keywordInput.value.trim();
  const location = locationInput.value.trim();
  const message = [keyword, location].filter(Boolean).join(" · ");
  const emptyState = document.querySelector("#empty-state");
  if (emptyState) {
    emptyState.querySelector("h3").textContent = "Noch keine passenden Anzeigen vorhanden.";
    emptyState.querySelector("p").textContent = message
      ? "Für deine Suche („" + message + "“) sind derzeit noch keine Stellen veröffentlicht."
      : "Aktuell sind noch keine Stellenanzeigen veröffentlicht. Schau bald wieder vorbei.";
  }
  document.querySelector("#jobs")?.scrollIntoView({ behavior: "smooth" });
});