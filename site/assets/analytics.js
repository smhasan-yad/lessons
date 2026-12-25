// Radyssey visit counts: GoatCounter, cookieless (no cookies, no personal data, no cross-site tracking,
// so no consent banner). Off until GC_CODE is set to the site code from goatcounter.com.
// Pages load this file; the IR atlas also counts its hash routes (#/learn/...) and a few events.
(function () {
  var GC_CODE = "radyssey";               // dashboard: https://radyssey.goatcounter.com
  window.radysseyEvent = function () {};  // no-op until counting is on
  if (!GC_CODE || /^(localhost|127\.|\[::1\])/.test(location.hostname)) return;
  var page = function () { return location.pathname + (location.hash.indexOf("#/") === 0 ? location.hash.split("?")[0] : ""); };
  window.goatcounter = {no_onload: true};
  var s = document.createElement("script");
  s.async = true; s.src = "https://gc.zgo.at/count.js";
  s.setAttribute("data-goatcounter", "https://" + GC_CODE + ".goatcounter.com/count");
  s.onload = function () {
    var last = "";
    var count = function () { var p = page(); if (p !== last) { last = p; window.goatcounter.count({path: p}); } };
    count(); window.addEventListener("hashchange", count);
    window.radysseyEvent = function (name) { window.goatcounter.count({path: name, title: name, event: true}); };
  };
  // after the page: a slow answer from there must not hold anything up
  var add = function () { document.head.appendChild(s); };
  if (document.readyState === "complete") add(); else window.addEventListener("load", add);
})();
