/* Cookie choices banner for advertising. It does nothing while ads are off: it only appears when the page declares
   <meta name="gvt-ads" content="on">. It must be loaded before any ad script; an ad loader may run only when
   GVTConsent.ads() is true. No ad or tracking script exists on the site today. */
(function () {
  "use strict";
  var KEY = "gvt-ad-consent", meta = document.querySelector('meta[name="gvt-ads"]'), on = !!(meta && meta.content === "on");
  function read() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function write(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  window.GVTConsent = { ads: function () { return on && read() === "granted"; }, choice: read };
  if (!on || read()) return;
  var css = document.createElement("link"); css.rel = "stylesheet"; css.href = new URL("consent-banner.css", document.currentScript ? document.currentScript.src : location.href).href; document.head.appendChild(css);
  function show() {
    var box = document.createElement("div"); box.className = "gvt-consent"; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", "Advertising cookie choices");
    box.innerHTML = '<p>Some pages show ads. Ads use cookies or similar technology from Google and its partners. Your choice is saved on this device, and the tools work the same either way. <a href="' + (location.pathname.indexOf("/play/") === 0 ? "../privacy.html" : "privacy.html") + '">Privacy notice</a></p><div><button type="button" data-v="denied">Reject</button><button type="button" data-v="granted">Accept</button></div>';
    box.addEventListener("click", function (e) { var v = e.target && e.target.getAttribute && e.target.getAttribute("data-v"); if (!v) return; write(v); box.remove(); document.dispatchEvent(new CustomEvent("gvt-consent", { detail: v })); });
    document.body.appendChild(box);
  }
  if (document.body) show(); else addEventListener("DOMContentLoaded", show);
})();
