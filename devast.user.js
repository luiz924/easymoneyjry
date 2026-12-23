// ==UserScript==
// @name         Devast Mod Loader
// @namespace    luiz924
// @version      3.2.0
// @match        https://devast.io/*
// @run-at       document-start
// @grant        none
// @noframes
// @updateURL    https://raw.githubusercontent.com/luiz924/easymoneyjry/main/devast.user.js
// @downloadURL  https://raw.githubusercontent.com/luiz924/easymoneyjry/main/devast.user.js
// ==/UserScript==

(function () {
  function strip(txt, bg) {
    var d = document.createElement("div");
    d.textContent = txt;
    d.style.cssText = "position:fixed;z-index:2147483647;top:0;left:0;right:0;background:" + bg + ";color:#000;font:bold 12px monospace;padding:3px 6px";
    (document.documentElement || document).appendChild(d);
  }

  strip("LOADER OK", "#ff0");

  var W = window.WebSocket;
  function Hook(u, p) {
    var s = new W(u, p);
    window.__devastSock = s;
    return s;
  }
  Hook.prototype = W.prototype;
  ["CONNECTING", "OPEN", "CLOSING", "CLOSED"].forEach(function (k) { Hook[k] = W[k]; });
  window.WebSocket = Hook;

  function load() {
    fetch("https://cdn.jsdelivr.net/gh/luiz924/easymoneyjry@main/devast-mod.js?v=" + Date.now(), { cache: "no-store" })
      .then(function (r) {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.text();
      })
      .then(function (txt) {
        var s = document.createElement("script");
        s.textContent = txt;
        document.documentElement.appendChild(s);
        strip("MOD OK", "#7f7");
      })
      .catch(function (e) { strip("MOD FALHOU: " + e.message, "#f88"); });
  }

  if (document.readyState === "complete") load();
  else {
    window.addEventListener("load", function () { setTimeout(load, 800); });
    setTimeout(load, 6000);
  }
})();
