/* Devast boot */
(function () {
  "use strict";
  var PACK = "https://cdn.jsdelivr.net/gh/luiz924/easymoneyjry@main/Devast-0.9.8-Responsive-Aim.json?v=" + Date.now();

  function overlay(msg) {
    var d = document.createElement("div");
    d.style.cssText = "position:fixed;z-index:2147483647;top:0;left:0;right:0;padding:10px;background:#c00;color:#fff;font:13px/1.4 monospace;white-space:pre-wrap";
    d.textContent = "[Devast] " + msg + "\nDesative o script no Tampermonkey para jogar sem mod.";
    (document.body || document.documentElement).appendChild(d);
  }

  function parts(pack) {
    var out = [], data = (pack && pack.data) || [], i, j, r, m, b;
    for (i = 0; i < data.length; i++) {
      for (j = 0; j < (data[i].rules || []).length; j++) {
        r = data[i].rules[j];
        if (r.type !== "fileOverride") continue;
        m = /\/part(\d+)\.js$/.exec(r.match || "");
        if (!m) continue;
        b = /chunks\.push\("([^"]+)"\)/.exec(r.file || "");
        if (!b) continue;
        out.push({ n: +m[1], b64: b[1] });
      }
    }
    out.sort(function (a, b) { return a.n - b.n; });
    return out;
  }

  function run() {
    var ctl = new AbortController();
    var t = setTimeout(function () { ctl.abort(); }, 25000);
    fetch(PACK, { cache: "no-store", signal: ctl.signal })
      .then(function (res) {
        clearTimeout(t);
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(function (pack) {
        var p = parts(pack);
        if (p.length !== 4) throw new Error("partes: " + p.length);
        var bin = atob(p.map(function (x) { return x.b64; }).join(""));
        var bytes = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        var st = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
        return new Response(st).arrayBuffer();
      })
      .then(function (buf) {
        var s = document.createElement("script");
        s.textContent = new TextDecoder().decode(new Uint8Array(buf));
        (document.head || document.documentElement).appendChild(s);
      })
      .catch(function (e) {
        overlay("falhou: " + (e && e.message ? e.message : e));
      });
  }

  run();
})();
