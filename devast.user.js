// ==UserScript==
// @name         Devast Mod Loader
// @namespace    luiz924
// @version      3.1.0
// @match        https://devast.io/*
// @run-at       document-start
// @grant        none
// @noframes
// @updateURL    https://raw.githubusercontent.com/luiz924/easymoneyjry/main/devast.user.js
// @downloadURL  https://raw.githubusercontent.com/luiz924/easymoneyjry/main/devast.user.js
// @webRequest   [{"selector":{"url":"*://api.adinplay.com/*","types":["script"]},"action":"cancel"},{"selector":{"url":"*://imasdk.googleapis.com/*","types":["script"]},"action":"cancel"},{"selector":{"url":"*://go.affec.tv/*"},"action":"cancel"},{"selector":{"url":"*://hb.vntsm.com/*"},"action":"cancel"},{"selector":{"url":"*://exapush.com/*"},"action":"cancel"},{"selector":{"url":"*://d-code.liiadm.com/*"},"action":"cancel"}]
// ==/UserScript==

(function () {
  var W = window.WebSocket;
  function Hook(u, p) {
    var s = new W(u, p);
    window.__devastSock = s;
    return s;
  }
  Hook.prototype = W.prototype;
  ["CONNECTING", "OPEN", "CLOSING", "CLOSED"].forEach(function (k) { Hook[k] = W[k]; });
  window.WebSocket = Hook;

  function inject() {
    var s = document.createElement("script");
    s.src = "https://cdn.jsdelivr.net/gh/luiz924/easymoneyjry@main/devast-mod.js?v=" + Date.now();
    s.onerror = function () { console.log("[devast] mod nao carregou"); };
    (document.head || document.documentElement).appendChild(s);
  }

  if (document.readyState === "complete") inject();
  else window.addEventListener("load", function () { setTimeout(inject, 800); });
})();
