/* GoVibeTool Private PDF Tools: pure helpers (page ranges, output names, friendly errors, sizes).
   No DOM and no network, so Node can unit-test them. In a page they are exposed as window.GVTPdfCore. */
(function (root, factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.GVTPdfCore = api;
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  function plural(n, word) { return n + " " + word + (n === 1 ? "" : "s"); }

  /* "1-3,5,8-" -> zero-based page indexes in the order given, without repeats.
     "8-" means page 8 to the last page. Blank input is an error unless allowBlank (then every page). */
  function parsePageRanges(value, max, allowBlank) {
    var text = String(value == null ? "" : value).trim();
    if (!text) {
      if (allowBlank) return Array.from({ length: max }, function (_, i) { return i; });
      throw new Error("Type the pages you want, for example 1-3 or 1,3,5-7. This PDF has " + plural(max, "page") + ".");
    }
    var seen = new Set(), pages = [];
    function add(i) { if (!seen.has(i)) { seen.add(i); pages.push(i); } }
    function outOfRange(n) { return new Error("Page " + n + " is not in this PDF, which has " + plural(max, "page") + "."); }
    text.split(",").forEach(function (raw) {
      var part = raw.replace(/\s+/g, "");
      if (!part) return;
      var m = /^(\d+)(?:-(\d*))?$/.exec(part);
      if (!m) throw new Error("“" + raw.trim() + "” is not a page or range. Use numbers like 3 or 2-5 or 8-.");
      var a = Number(m[1]), open = m[2] === "", b = open ? max : (m[2] === undefined ? a : Number(m[2]));
      if (a < 1) throw new Error("Pages start at 1.");
      if (a > max) throw outOfRange(a);
      if (b > max) throw outOfRange(b);
      if (b < a) throw new Error("“" + part + "” runs backwards. Write the smaller page first, for example " + b + "-" + a + ".");
      for (var i = a; i <= b; i++) add(i - 1);
    });
    if (!pages.length) throw new Error("Choose at least one page.");
    return pages;
  }

  /* Safe download name from the first source file: "My report.pdf" + "rotated" -> "My report-rotated.pdf". */
  function outputName(sourceName, suffix) {
    var base = String(sourceName || "").replace(/\.pdf$/i, "").replace(/[^\p{L}\p{N} ._-]/gu, "").replace(/\s+/g, " ").trim().replace(/^\.+/, "");
    if (base.length > 80) base = base.slice(0, 80).trim();
    return (base || "document") + "-" + suffix + ".pdf";
  }

  /* Raw PDF-parser messages mean nothing to most people. Say what is wrong and what to do. */
  function friendlyError(error, fileName) {
    var raw = String(error && error.message || error || "");
    var who = fileName ? "“" + fileName + "”" : "This file";
    if (/encrypted|password/i.test(raw)) return who + " is password-protected. Remove the password in the program that made it, then try again.";
    if (/empty/i.test(raw) && !/PDF/i.test(raw)) return who + " is empty (0 bytes).";
    if (/No PDF header|Failed to parse|Invalid|Unexpected|Expected|trailer|xref|stream/i.test(raw)) return who + " is not a readable PDF. It may be damaged, or it is a different kind of file renamed to .pdf.";
    return who + " could not be read: " + raw;
  }

  function formatSize(bytes) {
    if (!(bytes >= 0)) return "";
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1048576) return (bytes / 1024).toFixed(bytes < 10240 ? 1 : 0) + " KB";
    return (bytes / 1048576).toFixed(bytes < 10485760 ? 2 : 1) + " MB";
  }

  /* Honest wording for Optimize: it rebuilds the file and does not recompress images, so it may not shrink. */
  function sizeChangeText(before, after) {
    if (!(before > 0)) return "";
    if (after === before) return "Same size as before.";
    var pct = Math.round(Math.abs(1 - after / before) * 100);
    if (after < before) return "Smaller by " + (pct < 1 ? "less than 1" : pct) + "% (" + formatSize(before) + " → " + formatSize(after) + ").";
    return "Not smaller: " + formatSize(before) + " → " + formatSize(after) + ". This file's size comes mostly from images, which Optimize does not recompress, so keep the original.";
  }

  return { parsePageRanges: parsePageRanges, outputName: outputName, friendlyError: friendlyError, formatSize: formatSize, sizeChangeText: sizeChangeText, plural: plural };
});
