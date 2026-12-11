/* Sudeloji Site Geneli Vitrin Kart Modu Motoru
 * - Sağ üstteki Vitrin/Kart ikonu ile açılır/kapanır.
 * - Örnek HTML'deki 8 sabit kart rengini her öğeye kimliğine göre sabit atar (renkler asla değişmez).
 * - 375 gerçek SVG arşivinden 3 kat küçük (22px/28px/34px) desenleri tekrarsız döşer ve her 15 sn'de yeniler.
 * - Fare hareketiyle prizmatik hologram parlaması ve 3D açı uygular.
 */
(function (global) {
  "use strict";

  var SABIT_RENK_SAYISI = 8;
  var havuz = [];
  var sonSecilenler = {};
  var timerId = null;
  var mo = null;
  var listeYukleniyor = false;
  var rafId = 0;
  var curAngle = 180;
  var globalMouseX = global.innerWidth ? global.innerWidth / 2 : 500;
  var globalMouseY = global.innerHeight ? global.innerHeight / 2 : 400;
  var hoverSet = new WeakSet();

  var HOLO_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 15 15"><rect width="1" height="15" fill="rgba(255,255,255,0.2)"/><rect width="15" height="1" fill="rgba(255,255,255,0.2)"/></svg>';
  var HOLO_URL = 'url("data:image/svg+xml;base64,' + btoa(HOLO_SVG) + '")';

  function aktifMi() {
    return document.documentElement && document.documentElement.getAttribute("data-nx-vitrin-mod") === "1";
  }

  function vitrinSayfasiMi() {
    var y = String((global.location && global.location.pathname) || "").toLowerCase();
    return y.indexOf("/cihaz/vitrin") !== -1;
  }

  function karistir(arr) {
    var k = arr.slice();
    for (var i = k.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = k[i];
      k[i] = k[j];
      k[j] = t;
    }
    return k;
  }

  function arsivOku() {
    if (Array.isArray(global.SUD_VITRIN_SVG_ARSIV) && global.SUD_VITRIN_SVG_ARSIV.length) {
      return global.SUD_VITRIN_SVG_ARSIV;
    }
    return ["circuit-board.svg", "graph-paper.svg", "bubbles.svg", "stripes.svg"];
  }

  function tekrarsizSec(adet) {
    var arsiv = arsivOku();
    if (havuz.length < adet) {
      var aday = arsiv.filter(function (ad) { return !sonSecilenler[ad]; });
      var taze = karistir(aday);
      if (taze.length < adet) {
        taze = taze.concat(karistir(arsiv.filter(function (ad) { return taze.indexOf(ad) === -1; })));
      }
      havuz = taze;
    }
    var parca = havuz.splice(0, adet);
    sonSecilenler = {};
    parca.forEach(function (ad) { sonSecilenler[ad] = true; });
    return parca;
  }

  function kucukBoyut(ad) {
    if (!ad || ad.length < 13) return "22px";
    if (ad.length > 21) return "34px";
    return "28px";
  }

  function hashSabitRenk(anahtar, fallbackIdx) {
    var s = String(anahtar || "");
    if (!s) return String(fallbackIdx % SABIT_RENK_SAYISI);
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = (h * 16777619) >>> 0;
    }
    return String(h % SABIT_RENK_SAYISI);
  }

  function hedefOgeler() {
    if (vitrinSayfasiMi()) return [];
    return Array.prototype.slice.call(document.querySelectorAll(".nx-ico-tile, .nx-proj-card, .nx-a5-row"));
  }

  function sabitRenkVeDesenUygula(sadeceEksikler) {
    if (!aktifMi() || vitrinSayfasiMi()) return;
    var liste = hedefOgeler();
    if (!liste.length) return;
    var gereken = sadeceEksikler
      ? liste.filter(function (el) { return !el.getAttribute("data-nx-vdesen"); })
      : liste;
    var desenler = tekrarsizSec(gereken.length || 1);
    var dIdx = 0;

    liste.forEach(function (el, idx) {
      if (!el.getAttribute("data-nx-vrenk")) {
        var kimlik = el.getAttribute("data-ico-id") || el.getAttribute("href") || el.textContent.trim().slice(0, 24);
        el.setAttribute("data-nx-vrenk", hashSabitRenk(kimlik, idx));
      }
      if (!el.getAttribute("data-nx-vhologram")) {
        el.setAttribute("data-nx-vhologram", "1");
        el.style.setProperty("--h-svg-url", HOLO_URL);
        el.style.setProperty("--h-mouse-x", "50%");
        el.style.setProperty("--h-mouse-y", "50%");
        el.addEventListener("mouseenter", function () { hoverSet.add(el); });
        el.addEventListener("mouseleave", function () {
          hoverSet.delete(el);
          el.style.transform = "";
        });
      }
      if (!sadeceEksikler || !el.getAttribute("data-nx-vdesen")) {
        var dosya = desenler[dIdx % desenler.length];
        dIdx++;
        el.setAttribute("data-nx-vdesen", dosya);
        el.style.setProperty("--c-svg-url", 'url("/static/img/vitrin_ikonlar/' + encodeURIComponent(dosya) + '")');
        el.style.setProperty("--c-svg-size", kucukBoyut(dosya));
      }
    });
  }

  function arsivListeYukle(cb) {
    if (Array.isArray(global.SUD_VITRIN_SVG_ARSIV) && global.SUD_VITRIN_SVG_ARSIV.length >= 100) {
      if (typeof cb === "function") cb();
      return;
    }
    if (listeYukleniyor) return;
    listeYukleniyor = true;
    var sc = document.createElement("script");
    sc.src = "/static/img/vitrin_ikonlar/liste.js?v=20261211v1";
    sc.async = true;
    sc.onload = function () {
      listeYukleniyor = false;
      if (typeof cb === "function") cb();
    };
    sc.onerror = function () { listeYukleniyor = false; };
    document.head.appendChild(sc);
  }

  function animasyonAdimi() {
    if (!aktifMi() || vitrinSayfasiMi()) {
      rafId = 0;
      return;
    }
    var red = document.documentElement.getAttribute("data-motion") === "reduced" ||
      (global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches);
    if (!red) {
      var cx = (global.innerWidth || 1000) / 2;
      var cy = (global.innerHeight || 800) / 2;
      var target = ((Math.atan2(globalMouseY - cy, globalMouseX - cx) * 180 / Math.PI) + 180) % 360;
      var diff = target - curAngle;
      if (diff > 180) diff -= 360;
      if (diff < -180) diff += 360;
      curAngle = (curAngle + diff * 0.14 + 360) % 360;
      var hueStr = curAngle.toFixed(1) + "deg";

      var ogeler = hedefOgeler();
      for (var i = 0; i < ogeler.length; i++) {
        var el = ogeler[i];
        var rect = el.getBoundingClientRect();
        if (!rect.width || !rect.height) continue;
        el.style.setProperty("--h-hue-rotate", hueStr);
        if (hoverSet.has(el)) {
          var ox = Math.max(-1, Math.min(1, (globalMouseX - (rect.left + rect.width / 2)) / (rect.width / 2)));
          var oy = Math.max(-1, Math.min(1, (globalMouseY - (rect.top + rect.height / 2)) / (rect.height / 2)));
          var px = Math.max(0, Math.min(100, ((globalMouseX - rect.left) / rect.width) * 100));
          var py = Math.max(0, Math.min(100, ((globalMouseY - rect.top) / rect.height) * 100));
          el.style.setProperty("--h-mouse-x", px.toFixed(1) + "%");
          el.style.setProperty("--h-mouse-y", py.toFixed(1) + "%");
          el.style.transform = "perspective(800px) translateZ(8px) rotateX(" + (-oy * 7).toFixed(2) + "deg) rotateY(" + (ox * 7).toFixed(2) + "deg)";
        }
      }
    }
    rafId = global.requestAnimationFrame(animasyonAdimi);
  }

  function etkinlestir() {
    if (document.documentElement) {
      document.documentElement.setAttribute("data-nx-vitrin-mod", "1");
    }
    arsivListeYukle(function () {
      sabitRenkVeDesenUygula(false);
    });
    sabitRenkVeDesenUygula(false);

    if (!timerId) {
      timerId = global.setInterval(function () {
        if (aktifMi()) sabitRenkVeDesenUygula(false);
      }, 15000);
    }
    if (!mo && typeof MutationObserver === "function" && document.body) {
      mo = new MutationObserver(function () {
        if (aktifMi()) sabitRenkVeDesenUygula(true);
      });
      mo.observe(document.body, { childList: true, subtree: true });
    }
    if (!global.__nxVitrinFareBagli) {
      global.__nxVitrinFareBagli = true;
      document.addEventListener("mousemove", function (e) {
        globalMouseX = e.clientX;
        globalMouseY = e.clientY;
      });
    }
    if (!rafId) {
      rafId = global.requestAnimationFrame(animasyonAdimi);
    }
  }

  function kapat() {
    if (document.documentElement) {
      document.documentElement.removeAttribute("data-nx-vitrin-mod");
    }
    if (timerId) {
      global.clearInterval(timerId);
      timerId = null;
    }
    if (mo) {
      mo.disconnect();
      mo = null;
    }
    if (rafId) {
      global.cancelAnimationFrame(rafId);
      rafId = 0;
    }
    hedefOgeler().forEach(function (el) {
      el.style.transform = "";
    });
  }

  global.NexTRVitrinModu = {
    etkinlestir: etkinlestir,
    kapat: kapat,
    desenYenile: function () { sabitRenkVeDesenUygula(false); },
    aktifMi: aktifMi
  };

  if (aktifMi()) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", etkinlestir);
    } else {
      etkinlestir();
    }
  }
})(window);
