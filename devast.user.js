// ==UserScript==
// @name         Devast
// @namespace    luiz924
// @version      6.3.0
// @match        https://devast.io/*
// @run-at       document-start
// @grant        none
// @noframes
// @webRequest   [{"selector":{"url":"*://devast.io/js/*","types":["script"]},"action":"cancel"}]
// @updateURL    https://raw.githubusercontent.com/luiz924/easymoneyjry/main/devast.user.js
// @downloadURL  https://raw.githubusercontent.com/luiz924/easymoneyjry/main/devast.user.js
// ==/UserScript==

(function () {
  var REPO = "luiz924/easymoneyjry";
  var BRANCH = "main";

  function overlay(m) {
    var d = document.createElement("div");
    d.style.cssText = "position:fixed;z-index:2147483647;top:0;left:0;right:0;padding:10px;background:#c00;color:#fff;font:13px/1.4 monospace;white-space:pre-wrap";
    d.textContent = "[Devast] " + m + "\nDesative o script no Tampermonkey para jogar sem mod.";
    (document.body || document.documentElement).appendChild(d);
  }

  function injectPack(f) {
    var s = document.createElement("script");
    s.textContent = f;
    (document.head || document.documentElement).appendChild(s);
  }

  function fromPack(txt) {
    var p = JSON.parse(txt);
    var f = p && p.data && p.data[0] && p.data[0].rules && p.data[0].rules[0] && p.data[0].rules[0].file;
    if (!f) throw new Error("pack sem cliente");
    injectPack(f);
  }

  function get(url) {
    return fetch(url, { cache: "no-store" }).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.text();
    });
  }

  function viaApi() {
    return get("https://api.github.com/repos/" + REPO + "/contents/?ref=" + BRANCH + "&t=" + Date.now())
      .then(function (txt) {
        var list = JSON.parse(txt).filter(function (e) {
          return e.type === "file" && /\.json$/i.test(e.name) && e.size > 2000;
        }).sort(function (a, b) { return b.size - a.size; });
        if (!list.length) throw new Error("nenhum pack no repo");
        return get(list[0].download_url + "?t=" + Date.now());
      });
  }

  function viaNames() {
    var names = ["modded5_By_mast1er_0.35.3117_Full.json", "client.json", "pack.json", "modded5.json"];
    var i = 0;
    function next() {
      if (i >= names.length) throw new Error("pack nao encontrado");
      var u = "https://raw.githubusercontent.com/" + REPO + "/" + BRANCH + "/" + names[i++] + "?t=" + Date.now();
      return get(u).then(function (t) { if (t.length < 2000) throw new Error("vazio"); return t; }).catch(next);
    }
    return next();
  }

  function load() {
    viaApi().catch(viaNames).then(fromPack).catch(function (e) {
      overlay("falhou: " + ((e && e.message) || e));
    });
  }

  function strip(html) {
    return html.replace(/<script\b[^>]*\bsrc\s*=\s*["']([^"']+)["'][^>]*>\s*<\/script>/gi, function (tag, url) {
      if (!/\/js\//.test(url)) return tag;
      if (!/^\/|devast\.io/.test(url)) return tag;
      return "";
    });
  }

  window.stop();

  fetch(location.href, { cache: "no-store" })
    .then(function (r) { return r.text(); })
    .then(function (html) {
      var clean = strip(html);
      document.write(clean);
      if (clean === html) overlay("tag do jogo nao removida (bloqueio webRequest deve cobrir)");
      var t = 0;
      (function wait() {
        if (document.body || ++t > 80) load();
        else setTimeout(wait, 100);
      })();
    })
    .catch(function (e) { overlay("HTML: " + e.message); });
})();
