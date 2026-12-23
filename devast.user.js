// ==UserScript==
// @name         Devast
// @namespace    luiz924
// @version      6.0.0
// @match        https://devast.io/*
// @run-at       document-start
// @grant        none
// @noframes
// @updateURL    https://raw.githubusercontent.com/luiz924/easymoneyjry/main/devast.user.js
// @downloadURL  https://raw.githubusercontent.com/luiz924/easymoneyjry/main/devast.user.js
// ==/UserScript==

(function () {
  var PACK = "https://cdn.jsdelivr.net/gh/luiz924/easymoneyjry@main/client.json?v=" + Date.now();

  function overlay(m) {
    var d = document.createElement("div");
    d.style.cssText = "position:fixed;z-index:2147483647;top:0;left:0;right:0;padding:10px;background:#c00;color:#fff;font:13px/1.4 monospace;white-space:pre-wrap";
    d.textContent = "[Devast] " + m + "\nDesative o script no Tampermonkey para jogar sem mod.";
    (document.body || document.documentElement).appendChild(d);
  }

  function load() {
    fetch(PACK, { cache: "no-store" })
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (p) {
        var f = p && p.data && p.data[0] && p.data[0].rules && p.data[0].rules[0] && p.data[0].rules[0].file;
        if (!f) throw new Error("client vazio");
        var s = document.createElement("script");
        s.textContent = f;
        (document.head || document.documentElement).appendChild(s);
      })
      .catch(function (e) { overlay("falhou: " + e.message); });
  }

  window.stop();

  fetch(location.href, { cache: "no-store" })
    .then(function (r) { return r.text(); })
    .then(function (html) {
      var RE = /<script\b[^>]*\bsrc\s*=\s*["'][^"']*\/js\/[A-Za-z0-9]{20}\.js[^"']*["'][^>]*>\s*<\/script>/i;
      document.write(RE.test(html) ? html.replace(RE, "") : html);
      var t = 0;
      (function wait() {
        if (document.body || ++t > 80) load();
        else setTimeout(wait, 100);
      })();
    })
    .catch(function (e) { overlay("HTML: " + e.message); });
})();
