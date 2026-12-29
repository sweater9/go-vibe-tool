/* Stand-alone tool pages: register the site worker so a first visit that lands here (not on the home page) can also work offline.
   Same worker and scope as the home page; after it is active and the page is idle, ask it to save the remaining offline files. */
(function () {
  "use strict";
  if (!("serviceWorker" in navigator) || !window.isSecureContext) return;
  var engine = document.currentScript && document.currentScript.getAttribute("data-engine");
  function saveRest(reg) {
    var c = navigator.connection;
    if (c && (c.saveData || /(^|-)2g$/.test(c.effectiveType || ""))) return;
    var go = function () { try { var w = reg.active; if (!w) return; w.postMessage({ type: "gvt-precache-rest" }); if (engine) w.postMessage({ type: "gvt-precache-engine", prefix: engine }); } catch (err) { /* page is closing: nothing to save */ } };
    setTimeout(function () { "requestIdleCallback" in window ? requestIdleCallback(go, { timeout: 10000 }) : go(); }, 3000);
  }
  navigator.serviceWorker.addEventListener("message", function (e) {
    try { if (e.data && e.data.type === "gvt-precache-done" && window.GVTOffline) window.GVTOffline.refresh(); } catch (err) { /* page is closing */ }
  });
  addEventListener("load", function () {
    navigator.serviceWorker.register("../../sw.js").then(function () { return navigator.serviceWorker.ready; }).then(saveRest).catch(function () {});
  });
})();
