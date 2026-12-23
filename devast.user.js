// ==UserScript==
// @name         Devast
// @namespace    luiz924
// @version      4.1.0
// @match        https://devast.io/*
// @run-at       document-start
// @grant        none
// @noframes
// @updateURL    https://raw.githubusercontent.com/luiz924/easymoneyjry/main/devast.user.js
// @downloadURL  https://raw.githubusercontent.com/luiz924/easymoneyjry/main/devast.user.js
// @webRequest   [{"selector":{"url":"*://api.adinplay.com/*","types":["script"]},"action":"cancel"},{"selector":{"url":"*://imasdk.googleapis.com/*","types":["script"]},"action":"cancel"},{"selector":{"url":"*://go.affec.tv/*"},"action":"cancel"},{"selector":{"url":"*://hb.vntsm.com/*"},"action":"cancel"},{"selector":{"url":"*://exapush.com/*"},"action":"cancel"},{"selector":{"url":"*://d-code.liiadm.com/*"},"action":"cancel"}]
// ==/UserScript==

var d = document.createElement("div");
d.textContent = "FUNCIONA";
d.style.cssText = "position:fixed;z-index:999999;top:0;left:0;right:0;background:#ff0;color:#000;font:bold 14px monospace;padding:4px";
(document.documentElement || document).appendChild(d);
