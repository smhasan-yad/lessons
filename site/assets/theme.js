// Radyssey light/dark choice, shared by every page (Quarto pages, the atlas, the lessons, the share pages).
// Load it in <head> without defer so the page never flashes the wrong theme.
// One stored value for the whole site: Quarto's own key, "quarto-color-scheme" ("alternate" = dark, "default" = light).
// No stored value means "follow the system setting".
// The header button (.rdy-theme) flips it. On Quarto pages it calls Quarto's switch, which also swaps Bootstrap.
(function () {
  var KEY = "quarto-color-scheme", root = document.documentElement;
  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  // the atlas used to keep its own key; carry it over once
  try { var old = localStorage.getItem("ir-theme"); if (old) { if (get() === null) set(old === "dark" ? "alternate" : "default"); localStorage.removeItem("ir-theme"); } } catch (e) {}
  var mq = window.matchMedia ? matchMedia("(prefers-color-scheme: dark)") : { matches: false, addEventListener: function () {} };
  function isDark() { var v = get(); return v === null ? mq.matches : v === "alternate"; }
  function apply() {
    root.dataset.theme = isDark() ? "dark" : "light";
    var dark = isDark();
    document.querySelectorAll(".rdy-theme").forEach(function (b) {
      b.setAttribute("aria-pressed", String(dark));
      b.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
      b.title = b.getAttribute("aria-label");
    });
    document.querySelectorAll('meta[name="theme-color"]').forEach(function (m) { m.removeAttribute("media"); m.content = dark ? "#10171C" : "#EEF2F1"; });
  }
  function flip() {
    if (typeof window.quartoToggleColorScheme === "function") window.quartoToggleColorScheme();
    else set(isDark() ? "default" : "alternate");
    apply();
    window.dispatchEvent(new CustomEvent("rdy-theme", { detail: { dark: isDark() } }));
  }
  apply();
  mq.addEventListener && mq.addEventListener("change", function () { if (get() === null) apply(); });
  document.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest(".rdy-theme"); if (b) flip(); });
  document.addEventListener("DOMContentLoaded", function () {
    apply();
    // the system scrollbar width, so pages that scroll inside a panel (the atlas) can keep the header where the others have it
    var p = document.createElement("div"); p.style.cssText = "position:absolute;top:-99px;width:50px;height:50px;overflow:scroll;visibility:hidden";
    document.body.appendChild(p); root.style.setProperty("--rdy-sbw", (p.offsetWidth - p.clientWidth) + "px"); p.remove();
  });
  window.RadyTheme = { isDark: isDark, flip: flip };
})();
