(() => {
  const API = "https://stellenradar-api.lina-soung35.workers.dev";
  const path = location.pathname === "/"
    ? "/"
    : (/^\\/stellenangebot\\/[a-f0-9-]{20,40}$/i.test(location.pathname) ? location.pathname : "");
  if (!path) return;

  let visitorId = "";
  try {
    visitorId = localStorage.getItem("stellenradar_visitor_id") || "";
    if (!/^[a-zA-Z0-9-]{16,80}$/.test(visitorId)) {
      visitorId = crypto.randomUUID();
      localStorage.setItem("stellenradar_visitor_id", visitorId);
    }
  } catch {
    visitorId = crypto.randomUUID();
  }

  const showCount = (count) => {
    let output = document.getElementById("visitor-counter");
    if (!output) {
      output = document.createElement("p");
      output.id = "visitor-counter";
      output.className = "visitor-count";
      output.setAttribute("aria-live", "polite");
      const heading = document.querySelector(".section-heading");
      const detailMeta = document.querySelector("main .meta");
      if (detailMeta) detailMeta.insertAdjacentElement("afterend", output);
      else if (heading) heading.appendChild(output);
      else return;
    }
    output.textContent = "Besucher: " + Number(count || 0).toLocaleString("de-DE");
  };

  const updateCount = async () => {
    try {
      await fetch(API + "/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ path, visitorId }),
        keepalive: true
      });
      const response = await fetch(API + "/api/stats?path=" + encodeURIComponent(path), {
        cache: "no-store"
      });
      if (!response.ok) throw new Error("Zähler nicht verfügbar");
      const data = await response.json();
      showCount(data.visitors);
    } catch {
      const output = document.getElementById("visitor-counter");
      if (output) output.textContent = "Besucherzähler momentan nicht verfügbar";
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", updateCount, { once: true });
  } else {
    updateCount();
  }
})();
