// ==UserScript==
// @name         Devast
// @namespace    luiz924
// @version      5.0.0
// @match        https://devast.io/*
// @run-at       document-start
// @grant        none
// @noframes
// @updateURL    https://raw.githubusercontent.com/luiz924/easymoneyjry/main/devast.user.js
// @downloadURL  https://raw.githubusercontent.com/luiz924/easymoneyjry/main/devast.user.js
// ==/UserScript==

var d = document.createElement("div");
d.textContent = "FUNCIONA";
d.style.cssText = "position:fixed;z-index:999999;top:0;left:0;right:0;background:#ff0;color:#000;font:bold 14px monospace;padding:4px";
(document.documentElement || document).appendChild(d);
