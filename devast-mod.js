/* Devast scanner */
(function () {
  var box = document.createElement("div");
  box.style.cssText = "position:fixed;z-index:2147483647;left:0;right:0;bottom:0;height:30%;overflow:auto;background:rgba(0,0,0,.85);color:#0f0;font:10px/1.3 monospace;padding:6px 26px 6px 6px;white-space:pre-wrap";
  (document.body || document.documentElement).appendChild(box);

  var x = document.createElement("div");
  x.textContent = "x";
  x.style.cssText = "position:fixed;right:6px;bottom:calc(30% - 20px);z-index:2147483647;background:#000;color:#0f0;font:bold 14px monospace;padding:2px 8px;border:1px solid #0f0";
  x.onclick = function () { box.style.display = "none"; x.style.display = "none"; };
  (document.body || document.documentElement).appendChild(x);

  var s = window.__devastSock;
  if (!s) {
    box.textContent = "SOCKET NAO CAPTURADO";
    return;
  }

  var lines = [], seen = {}, MAX = 40;

  function handle(data) {
    if (typeof data !== "string") return;
    var a;
    try { a = JSON.parse(data); } catch (e) { return; }
    if (!Array.isArray(a)) return;
    var t = a[0];
    seen[t] = (seen[t] || 0) + 1;
    lines.push("t" + t + ": " + data.slice(0, 200));
    if (lines.length > MAX) lines.shift();
    var head = Object.keys(seen).map(function (k) { return "tipo " + k + " x" + seen[k]; }).join(" | ");
    box.textContent = head + "\n---\n" + lines.join("\n");
  }

  s.addEventListener("message", function (e) { handle(e.data); });
  window.__devastSend = function (o) { try { s.send(JSON.stringify(o)); } catch (e) {} };
  box.textContent = "scanner ativo";
})();
