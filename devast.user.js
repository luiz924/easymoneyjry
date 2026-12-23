// ==UserScript==
// @name         Devast
// @namespace    luiz924
// @version      7.1.0
// @match        https://devast.io/*
// @run-at       document-start
// @grant        none
// @noframes
// @webRequest   [{"selector":{"url":"*://devast.io/js/*","types":["script"]},"action":"cancel"}]
// @updateURL    https://raw.githubusercontent.com/luiz924/easymoneyjry/main/devast.user.js
// @downloadURL  https://raw.githubusercontent.com/luiz924/easymoneyjry/main/devast.user.js
// ==/UserScript==

(function () {
  'use strict';
  var REPO = "luiz924/easymoneyjry";
  var BRANCH = "main";

  /* ------------------------------- captura das tabelas de acao do jogo --- */
  var CAP = { keys: null, bind: null, act: null, done: false, log: [] };

  (function hookU8() {
    try {
      var Orig = window.Uint8Array;
      var prox = null;
      function restore() {
        try { if (window.Uint8Array === prox) window.Uint8Array = Orig; } catch (e) {}
      }
      prox = new Proxy(Orig, {
        construct: function (target, args, newTarget) {
          var r = Reflect.construct(target, args, newTarget === prox ? target : newTarget);
          try {
            if (!CAP.done && typeof args[0] === 'number') {
              var L = CAP.log;
              var n = args[0];
              L.push({ n: n, a: n <= 1024 ? r : null });
              if (L.length > 300) L.shift();
              if (n === 20) {
                var i = L.length - 1, j = -1, k = -1, x;
                for (x = i - 1; x >= Math.max(0, i - 3); x--) { if (L[x].n === 40) { j = x; break; } }
                if (j > 0) {
                  for (x = j - 1; x >= Math.max(0, j - 3); x--) { if (L[x].n >= 100 && L[x].a) { k = x; break; } }
                }
                if (j >= 0 && k >= 0 && L[j].a) {
                  CAP.keys = L[k].a; CAP.bind = L[j].a; CAP.act = r;
                  CAP.done = true; CAP.log = [];
                  restore();
                }
              }
            }
          } catch (e) {}
          return r;
        }
      });
      window.Uint8Array = prox;
      setTimeout(restore, 60000);
    } catch (e) {}
  })();

  /* ------------------------------------------------ carregamento do mod --- */

  function overlay(m) {
    var d = document.createElement("div");
    d.style.cssText = "position:fixed;z-index:2147483647;top:0;left:0;right:0;padding:10px;background:#c00;color:#fff;font:13px/1.4 monospace;white-space:pre-wrap";
    d.textContent = "[Devast] " + m + "\nDesative o script no Tampermonkey para jogar sem mod.";
    (document.body || document.documentElement).appendChild(d);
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

  /* o pack comeca a baixar na abertura da pagina, em paralelo */
  var packP = viaApi().catch(viaNames).catch(function (e) {
    overlay("falhou: " + ((e && e.message) || e));
    return null;
  });

  var injected = false;

  function doInject(anchor, txt) {
    var p;
    try { p = JSON.parse(txt); } catch (e) { overlay("pack invalido"); return; }
    var f = p && p.data && p.data[0] && p.data[0].rules && p.data[0].rules[0] && p.data[0].rules[0].file;
    if (!f) { overlay("pack sem cliente"); return; }
    var el = document.createElement("script");
    el.textContent = f;
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(el, anchor.nextSibling);
    else (document.head || document.documentElement).appendChild(el);
  }

  function tryInject(anchor) {
    if (injected) return;
    injected = true;
    packP.then(function (txt) { if (txt) doInject(anchor, txt); });
  }

  /* vigia a tag do jogo e injeta logo depois dela, na posicao original */
  (function watch() {
    function isClient(n) {
      return n && n.tagName === "SCRIPT" && /\/js\//.test(n.getAttribute("src") || "");
    }
    var mo = new MutationObserver(function (muts) {
      if (injected) { mo.disconnect(); return; }
      for (var i = 0; i < muts.length; i++) {
        var add = muts[i].addedNodes;
        for (var j = 0; j < add.length; j++) {
          var n = add[j];
          if (isClient(n)) { mo.disconnect(); tryInject(n); return; }
          if (n.querySelector) {
            var q = n.querySelector('script[src*="/js/"]');
            if (q) { mo.disconnect(); tryInject(q); return; }
          }
        }
      }
    });
    try { mo.observe(document.documentElement, { childList: true, subtree: true }); } catch (e) {}
    setTimeout(function () { if (!injected) { mo.disconnect(); tryInject(null); } }, 8000);
    document.addEventListener("DOMContentLoaded", function () { if (!injected) tryInject(null); });
  })();

  /* ------------------------------------------------------------ config --- */

  var RUN_CODE = 'ShiftLeft';
  var BEAT_MS = 100;
  var RUN_ACTION = 4;

  function keyInfo(code) {
    var fixed = {
      ShiftLeft: ['Shift', 16, 1], ShiftRight: ['Shift', 16, 2],
      ControlLeft: ['Control', 17, 1], AltLeft: ['Alt', 18, 1],
      Space: [' ', 32, 0], Tab: ['Tab', 9, 0]
    };
    if (fixed[code]) return { code: code, key: fixed[code][0], keyCode: fixed[code][1], location: fixed[code][2] };
    var m = /^Key([A-Z])$/.exec(code);
    if (m) return { code: code, key: m[1].toLowerCase(), keyCode: m[1].charCodeAt(0), location: 0 };
    m = /^Digit([0-9])$/.exec(code);
    if (m) return { code: code, key: m[1], keyCode: 48 + Number(m[1]), location: 0 };
    return keyInfo('ShiftLeft');
  }

  var RUN_KEY = keyInfo(RUN_CODE);
  var LS = { aim: 'dvm.aim', loot: 'dvm.loot', run: 'dvm.run', pos: 'dvm.pos' };
  var st = {
    aim: localStorage.getItem(LS.aim) === '1',
    loot: localStorage.getItem(LS.loot) === '1',
    run: localStorage.getItem(LS.run) === '1'
  };

  function save(k, v) {
    try {
      var s = v ? '1' : '0';
      if (localStorage.getItem(k) !== s) localStorage.setItem(k, s);
    } catch (e) {}
  }

  function buzz(ms) { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} }

  /* ------------------------------------------------------------ banner --- */

  var bannerTimer = null;

  function banner(txt, sticky, ok) {
    var b = document.getElementById('dvm-banner');
    if (!b) {
      b = document.createElement('div');
      b.id = 'dvm-banner';
      b.style.cssText =
        'position:fixed;left:8px;right:8px;z-index:2147483001;' +
        'top:calc(8px + env(safe-area-inset-top,0px));' +
        'padding:10px 34px 10px 12px;border-radius:10px;' +
        'background:rgba(150,32,32,.94);color:#fff;' +
        'font:600 12px/1.45 system-ui,sans-serif;' +
        '-webkit-tap-highlight-color:transparent;';
      var x = document.createElement('span');
      x.textContent = '\u00d7';
      x.style.cssText =
        'position:absolute;right:0;top:0;width:34px;height:100%;' +
        'display:flex;align-items:center;justify-content:center;' +
        'font:700 18px/1 system-ui;opacity:.85;';
      x.addEventListener('pointerdown', function (e) {
        e.preventDefault(); e.stopPropagation();
        clearTimeout(bannerTimer); b.remove();
      }, true);
      b.appendChild(x);
      (document.body || document.documentElement).appendChild(b);
    }
    b.style.background = ok ? 'rgba(30,110,50,.94)' : 'rgba(150,32,32,.94)';
    var label = b.firstChild && b.firstChild.nodeType === 3 ? b.firstChild : null;
    if (label) label.nodeValue = txt; else b.insertBefore(document.createTextNode(txt), b.firstChild);
    clearTimeout(bannerTimer);
    if (!sticky) bannerTimer = setTimeout(function () { b.remove(); }, ok ? 3500 : 9000);
  }

  /* --------------------------------------------------------- settings --- */

  function apply(m) {
    var set = function (k, v) { try { m.setSetting(k, v); } catch (e) {} };
    set('mouseFovEnable', false);
    set('AimBotEnabled', st.aim);
    set('SAutoLootEnabled', st.loot);
    set('FAutoLootEnabled', st.loot);
  }

  /* ---------------------------------------------------------- autorun --- */

  var beatTimer = null, held = false, canvasRef = null;

  function capReady() {
    var b = CAP.bind;
    return !!(CAP.done && CAP.act && CAP.keys && b && b.length >= 10 && (b[0] || b[1] || b[2] || b[3]));
  }

  function capSet(on) {
    if (!capReady()) return false;
    try {
      var rk = CAP.bind[RUN_ACTION * 2] || CAP.bind[RUN_ACTION * 2 + 1] || RUN_KEY.keyCode;
      CAP.act[RUN_ACTION] = on ? 1 : 0;
      if (rk > 0 && rk < CAP.keys.length) CAP.keys[rk] = on ? 1 : 0;
      return true;
    } catch (e) { return false; }
  }

  function evtTarget() {
    if (!canvasRef || !canvasRef.isConnected) canvasRef = document.querySelector('canvas');
    return canvasRef || document.body || document;
  }

  function fire(type, repeat) {
    var down = type === 'keydown';
    var kc = RUN_KEY.keyCode;
    try {
      var ev = new KeyboardEvent(type, {
        code: RUN_KEY.code, key: RUN_KEY.key, location: RUN_KEY.location,
        keyCode: kc, which: kc, charCode: 0,
        shiftKey: down && kc === 16, ctrlKey: down && kc === 17, altKey: down && kc === 18,
        bubbles: true, cancelable: true, composed: true, repeat: !!repeat
      });
      if (ev.keyCode !== kc) Object.defineProperty(ev, 'keyCode', { get: function () { return kc; } });
      if (ev.which !== kc) Object.defineProperty(ev, 'which', { get: function () { return kc; } });
      evtTarget().dispatchEvent(ev);
    } catch (e) {}
  }

  function beat() {
    if (document.visibilityState !== 'visible') return;
    if (capReady()) capSet(true); else fire('keydown', true);
  }

  function holdRun() {
    if (held) return;
    held = true;
    if (!capSet(true)) fire('keydown', false);
    clearInterval(beatTimer);
    beatTimer = setInterval(beat, Math.max(50, BEAT_MS));
  }

  function dropRun() {
    if (!held) return;
    held = false;
    clearInterval(beatTimer);
    beatTimer = null;
    if (!capSet(false)) fire('keyup', false);
  }

  function syncRun() {
    if (st.run && document.visibilityState === 'visible') holdRun(); else dropRun();
  }

  function rearm() {
    if (!st.run || document.visibilityState !== 'visible') return;
    if (held) { if (!capSet(true)) { fire('keyup', false); fire('keydown', false); } }
    else holdRun();
  }

  function onVis() {
    if (document.visibilityState === 'visible') rearm(); else dropRun();
  }

  document.addEventListener('visibilitychange', onVis);
  window.addEventListener('focus', rearm);
  window.addEventListener('pageshow', rearm);
  window.addEventListener('pagehide', dropRun);

  /* ---------------------------------------------------------------- ui --- */

  var pos = null;
  try { pos = JSON.parse(localStorage.getItem(LS.pos) || 'null'); } catch (e) { pos = null; }
  if (!pos || typeof pos.x !== 'number' || typeof pos.y !== 'number') {
    pos = { x: 8, y: Math.round(innerHeight * 0.38) };
  }

  function buildUI(m) {
    if (document.getElementById('dvm')) return;

    var css = document.createElement('style');
    css.textContent =
      '#dvm{position:fixed;z-index:2147483000;display:flex;flex-direction:column;gap:6px;contain:layout style;font:700 12px/1 system-ui,sans-serif;-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none}' +
      '#dvm button{appearance:none;touch-action:manipulation;min-width:62px;height:44px;border-radius:10px;color:#e9e9e9;background:rgba(14,17,18,.82);border:1px solid rgba(255,255,255,.22);letter-spacing:.5px;padding:0 8px}' +
      '#dvm button.on{background:rgba(196,168,58,.92);border-color:#ffe066;color:#10120f}' +
      '#dvm button:active{transform:scale(.96)}' +
      '#dvm #dvm-menu{min-width:0;height:32px;font-size:11px;opacity:.8}' +
      '#dvm #dvm-drag{height:20px;border-radius:8px;display:flex;align-items:center;justify-content:center;letter-spacing:2px;font:700 11px/1 system-ui;color:#dcdcdc;background:rgba(14,17,18,.55);border:1px solid rgba(255,255,255,.14);touch-action:none;cursor:grab}';
    document.head.appendChild(css);

    var w = document.createElement('div');
    w.id = 'dvm';

    function mk(id, label, fn) {
      var b = document.createElement('button');
      b.id = id;
      b.textContent = label;
      b.addEventListener('pointerdown', function (e) {
        e.preventDefault(); e.stopPropagation();
        buzz(8); fn(); sync();
      }, { capture: true, passive: false });
      w.appendChild(b);
      return b;
    }

    var handle = document.createElement('div');
    handle.id = 'dvm-drag';
    handle.textContent = '\u22ee\u22ee';
    w.appendChild(handle);

    var a = mk('dvm-aim', 'AIM', function () {
      st.aim = !(m.settings && m.settings.AimBotEnabled);
      apply(m);
    });

    var l = mk('dvm-loot', 'LOOT', function () {
      st.loot = !(m.settings && (m.settings.SAutoLootEnabled || m.settings.FAutoLootEnabled));
      apply(m);
    });

    var r = mk('dvm-run', 'RUN', function () {
      st.run = !st.run;
      save(LS.run, st.run);
      syncRun();
      if (st.run) {
        if (capReady()) banner('RUN ligado (modo direto)', false, true);
        else banner('RUN: nao achei a tabela de teclas do jogo. Feche e abra a pagina com o script ligado.', false, false);
      }
    });

    mk('dvm-menu', 'MENU', function () {
      var d = m.menu && m.menu.domElement;
      if (!d) return;
      d.style.position = d.style.position || 'fixed';
      d.style.zIndex = '2147482999';
      d.style.display = d.style.display === 'none' ? '' : 'none';
    });

    function place(x, y) {
      var rect = w.getBoundingClientRect();
      var maxX = Math.max(0, innerWidth - rect.width);
      var maxY = Math.max(0, innerHeight - rect.height);
      pos.x = Math.min(Math.max(0, x), maxX);
      pos.y = Math.min(Math.max(0, y), maxY);
      w.style.left = pos.x + 'px';
      w.style.top = pos.y + 'px';
    }

    var drag = null, lastTap = 0;

    handle.addEventListener('pointerdown', function (e) {
      e.preventDefault(); e.stopPropagation();
      try { handle.setPointerCapture(e.pointerId); } catch (_) {}
      var rect = w.getBoundingClientRect();
      drag = { id: e.pointerId, dx: e.clientX - rect.left, dy: e.clientY - rect.top, moved: false };
      w.style.willChange = 'left, top';
    }, { passive: false });

    handle.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      e.preventDefault();
      drag.moved = true;
      place(e.clientX - drag.dx, e.clientY - drag.dy);
    }, { passive: false });

    function endDrag(e) {
      if (!drag || e.pointerId !== drag.id) return;
      var moved = drag.moved;
      drag = null;
      w.style.willChange = '';
      try { handle.releasePointerCapture(e.pointerId); } catch (_) {}
      if (moved) { try { localStorage.setItem(LS.pos, JSON.stringify(pos)); } catch (_) {} return; }
      var now = performance.now();
      if (now - lastTap < 320) {
        pos = { x: 8, y: Math.round(innerHeight * 0.38) };
        place(pos.x, pos.y);
        try { localStorage.setItem(LS.pos, JSON.stringify(pos)); } catch (_) {}
        buzz(12);
      }
      lastTap = now;
    }

    handle.addEventListener('pointerup', endDrag);
    handle.addEventListener('pointercancel', endDrag);

    var clampRaf = 0;
    function clampSoon() {
      if (clampRaf) return;
      clampRaf = requestAnimationFrame(function () { clampRaf = 0; place(pos.x, pos.y); });
    }
    window.addEventListener('resize', clampSoon);
    window.addEventListener('orientationchange', clampSoon);
    if (window.visualViewport) window.visualViewport.addEventListener('resize', clampSoon);

    function sync() {
      var s = m.settings || {};
      st.aim = !!s.AimBotEnabled;
      st.loot = !!(s.SAutoLootEnabled || s.FAutoLootEnabled);
      a.classList.toggle('on', st.aim);
      l.classList.toggle('on', st.loot);
      r.classList.toggle('on', st.run);
      save(LS.aim, st.aim);
      save(LS.loot, st.loot);
      save(LS.run, st.run);
      if (!w.isConnected && document.body) document.body.appendChild(w);
    }

    w.style.left = pos.x + 'px';
    w.style.top = pos.y + 'px';
    document.body.appendChild(w);
    clampSoon();
    apply(m);
    if (st.run) syncRun();
    sync();
    setInterval(sync, 1200);
  }

  /* -------------------------------------------------------------- boot --- */

  document.addEventListener('DOMContentLoaded', function () {
    var n = 0;
    var t = setInterval(function () {
      n += 200;
      if (window.__devastMod) { clearInterval(t); buildUI(window.__devastMod); return; }
      if (n > 25000) {
        clearInterval(t);
        banner('Mod nao carregou. Veja se aparece faixa vermelha; se nao, o pack esta desatualizado.', true);
      }
    }, 200);
  });
})();
