/* Discovery adapter for the standalone PDF Editor. It only adds one catalogue entry (shown in the PDF & Tables category) and sends its tile to the editor's own page. The editor is NOT embedded in this page.
   "pdf-studio" is the retired Private PDF Tools: its old links, favourites and ?tool= address open the editor. */
(function () {
  "use strict";
  if (typeof tools === "undefined" || typeof openTool !== "function") return;
  const entry = ["pdf-editor", "PDF & Tables", "PDF Editor", "Add text, highlights, images and a signature, then merge, split, rotate, reorder or extract PDF pages, privately in your browser."];
  if (tools.some((t) => t[0] === entry[0])) return;
  const at = tools.findIndex((t) => t[1] === entry[1]); // lead the PDF category
  tools.splice(at >= 0 ? at : tools.length, 0, entry);
  const previous = openTool;
  openTool = function (id) {
    if (id !== entry[0] && id !== "pdf-studio") return previous(id);
    if (typeof rememberTool === "function") rememberTool(entry[0]);
    location.assign("tools/pdf-editor/");
  };
})();
