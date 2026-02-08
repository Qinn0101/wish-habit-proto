import { renderHome } from "./screens/home.js";
import { renderCheckin } from "./screens/checkin.js";
import { renderStats } from "./screens/stats.js";

export function navigate(hash) {
  if (location.hash !== hash) location.hash = hash;
  else window.dispatchEvent(new HashChangeEvent("hashchange"));
}

export function initRouter(rootEl) {
  async function route() {
    const hash = location.hash || "#/";
    // #/checkin?habitId=xxx
    const [path, query] = hash.slice(2).split("?");
    const params = new URLSearchParams(query || "");

    rootEl.innerHTML = "";
    if (path === "" || path === "/") {
      await renderHome(rootEl);
      return;
    }
    if (path === "checkin") {
      await renderCheckin(rootEl, { habitId: params.get("habitId") });
      return;
    }
    if (path === "stats") {
      await renderStats(rootEl, { habitId: params.get("habitId") });
      return;
    }

    // fallback
    await renderHome(rootEl);
  }

  window.addEventListener("hashchange", route);
  route();
}
