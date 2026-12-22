/* NexTR Üst Bar — Jiroskop, Hologram Tilt & Karşılama Overlay Alt Modülü (nx_ub_holo_gyro.js) */
(function (global) {
  "use strict";

  function _core() { return global._nxUbCore || null; }
  var _ilkAnaSorgu = false;
  try {
    _ilkAnaSorgu = Boolean(_core() && _core().ilkAnaSorgu) || /[?&]ana=1(?:&|$)/.test(String((global.location && global.location.search) || ""));
  } catch (_) {}

  var IKONLAR = (_core() && _core().IKONLAR) || {
    giris: '<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><path d="M10 17l5-5-5-5"/><path d="M15 12H3"/>'
  };
  var ROL_ETIKETLERI = (_core() && _core().ROL_ETIKETLERI) || {
    admin: "Yönetici", akademi_yoneticisi: "Akademi Yöneticisi", klinik_yoneticisi: "Klinik Yöneticisi",
    akademisyen: "Akademisyen", klinisyen: "Klinisyen", ogrenci: "Öğrenci", bireysel_uye: "Üye", uye: "Üye"
  };
  function htmlKacis(metin) {
    var c = _core();
    if (c && typeof c.htmlKacis === "function") return c.htmlKacis(metin);
    return String(metin || "").replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }
  function kokYolSayfasiMi() {
    var c = _core();
    if (c && typeof c.kokYolSayfasiMi === "function") return c.kokYolSayfasiMi();
    var y = String((global.location && global.location.pathname) || "/");
    return y === "/" || /^\/index\.html$/i.test(y);
  }
  function odyolojiHostMu() {
    var c = _core();
    if (c && typeof c.odyolojiHostMu === "function") return c.odyolojiHostMu();
    var h = String((global.location && global.location.hostname) || "").toLowerCase();
    return h === "odyoloji.nextr.tr" || h === "sudeloji.nextr.tr";
  }
  function menuDurumlariniTemizle() {
    var c = _core();
    if (c && typeof c.menuDurumlariniTemizle === "function") c.menuDurumlariniTemizle();
  }
  function oturumDurumOku() {
    var c = _core();
    if (c && typeof c.oturumDurumOku === "function") return c.oturumDurumOku();
    return { authenticated: false, role: "misafir", full_name: "" };
  }
  function ustPencereyeGit(u) {
    var c = _core();
    if (c && typeof c.ustPencereyeGit === "function") return c.ustPencereyeGit(u);
    global.location.href = u;
  }
  function uyeSekmeAdresi(s) {
    var c = _core();
    if (c && typeof c.uyeSekmeAdresi === "function") return c.uyeSekmeAdresi(s);
    return "/uyelik/index.html?tab=" + encodeURIComponent(s || "giris");
  }

  var KAR_LOGO_SVG = '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true">' +
    '<polygon points="32,6 39,20 55,15 44,29 58,32 44,35 55,49 39,44 32,58 25,44 9,49 20,35 6,32 20,29 9,15 25,20"/>' +
    '<circle cx="32" cy="32" r="8"/>' +
    '</svg>';
  var YENI_UYE_SVG = '<path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="17" y1="11" x2="23" y2="11"/>';

  function karsilamaMetniniGuncelle(durumObj) {
    var ov = document.getElementById("nxKarsilamaOverlay");
    if (!ov) return;
    var d = (durumObj && typeof durumObj === "object") ? durumObj : oturumDurumOku();
    var girisli = Boolean(d && d.authenticated);
    var adStr = String(d.full_name || d.member_id || "Üye").trim();
    var rolKod = String(d.role || "").toLowerCase();
    var rolStr = ROL_ETIKETLERI[rolKod] || (rolKod && rolKod !== "misafir" ? rolKod : "Üye");
    var altEl = document.getElementById("nxWlcAltYazi");
    var girisAdEl = document.getElementById("nxWlcGirisAd");
    var girisAcikEl = document.getElementById("nxWlcGirisAcik");
    if (altEl) {
      altEl.textContent = girisli
        ? ("Hoş geldiniz, " + adStr + " (" + rolStr + "). Portala doğrudan devam edebilir veya yeni üyelik açabilirsiniz.")
        : "Üye girişi yapabilir, yeni üyelik oluşturabilir veya üyeliksiz deneme moduyla devam edebilirsiniz.";
    }
    if (girisAdEl) girisAdEl.textContent = girisli ? "Devam Et" : "Üye Girişi";
    if (girisAcikEl) girisAcikEl.textContent = girisli ? (adStr + " · " + rolStr) : "WhatsApp / E-posta Kod & QR";
  }

  function karsilamaEkraniKur(zorla) {
    if (!document.body || global.self !== global.top) return;
    var host = String((global.location && global.location.hostname) || "").toLowerCase();
    var kasaMi = host === "kasa.nextr.tr" || host.indexOf("kasa.") === 0 || Boolean(document.getElementById("kasaBarAlt"));
    if (kasaMi || !kokYolSayfasiMi()) return;
    if (zorla === true) {
      try { global.sessionStorage.removeItem("nx_karsilama_gecildi"); } catch (_) {}
    } else {
      var gecildi = "";
      try { gecildi = String(global.sessionStorage.getItem("nx_karsilama_gecildi") || ""); } catch (_) {}
      if (_ilkAnaSorgu) {
        try { global.sessionStorage.setItem("nx_karsilama_gecildi", "1"); } catch (_) {}
        return;
      }
      if (gecildi === "1") return;
    }

    menuDurumlariniTemizle();
    if (typeof global.__nxAktifSimgeAna === "function") {
      try { global.__nxAktifSimgeAna(); } catch (_) {}
    }
    if (document.getElementById("nxKarsilamaOverlay")) {
      karsilamaMetniniGuncelle();
      return;
    }

    var odyMi = odyolojiHostMu();
    var baslik = odyMi ? "Sudeloji Klinik Odyoloji" : "NexTR Dijital Ekosistem";
    var wlcUid = String(Date.now()).slice(-6);
    function holoGradSvg(ic, gradId) {
      return '<svg viewBox="0 0 24 24" stroke="url(#' + gradId + ')" aria-hidden="true">' +
        '<defs><linearGradient id="' + gradId + '" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="24" y2="24">' +
          '<stop offset="0%" stop-color="#ff6b9d"/>' +
          '<stop offset="22%" stop-color="#ffd166"/>' +
          '<stop offset="44%" stop-color="#06d6a0"/>' +
          '<stop offset="68%" stop-color="#38bdf8"/>' +
          '<stop offset="88%" stop-color="#a78bfa"/>' +
          '<stop offset="100%" stop-color="#ff6b9d"/>' +
        '</linearGradient></defs>' + ic + '</svg>';
    }

    var ov = document.createElement("div");
    ov.id = "nxKarsilamaOverlay";
    ov.className = "nx-welcome-overlay";
    ov.setAttribute("role", "dialog");
    ov.setAttribute("aria-modal", "true");
    ov.setAttribute("aria-labelledby", "nxWlcBaslik");
    ov.innerHTML =
      '<canvas id="nxGirisDalgaCanvas" class="nx-welcome-wave-canvas" aria-hidden="true"></canvas>' +
      '<div class="nx-welcome-card">' +
        '<div class="nx-welcome-logo" id="nxWlcLogoKutu">' +
          '<span class="nx-logo-seal-glow" aria-hidden="true"></span>' +
          '<span class="nx-logo-seal-sweep" aria-hidden="true"></span>' +
          '<img id="nxWlcLogoImg" src="/static/img/logo_aa.png?v=20261254" alt="NexTR Logo" onerror="if(!this.dataset.fb){this.dataset.fb=\'1\';this.src=\'static/img/logo_aa.png?v=20261254\';}">' +
        '</div>' +
        '<h2 class="nx-welcome-baslik" id="nxWlcBaslik">' + htmlKacis(baslik) + '</h2>' +
        '<p class="nx-welcome-alt" id="nxWlcAltYazi"></p>' +
        '<div class="nx-welcome-grid">' +
          '<button type="button" class="nx-secili-cihaz-kart nx-welcome-holo-kart" data-nx-krenk="0" id="nxWlcGirisBtn">' +
            '<div class="nx-sck-holo-ust" aria-hidden="true"></div>' +
            '<div class="nx-sck-bg-logo" aria-hidden="true">' + holoGradSvg(IKONLAR.giris, "nxWlcGradG_" + wlcUid) + '</div>' +
            '<div class="nx-sck-holo-pul" aria-hidden="true"><span>GİRİŞ</span></div>' +
            '<div class="nx-sck-ust">' +
              '<div class="nx-sck-baslik" id="nxWlcGirisAd">Üye Girişi</div>' +
              '<div class="nx-sck-alt" id="nxWlcGirisAcik">WhatsApp / E-posta Kod &amp; QR</div>' +
            '</div>' +
            '<div class="nx-sck-altbar"><span>Tıkla: aç · Eğ: hologram</span></div>' +
          '</button>' +
          '<button type="button" class="nx-secili-cihaz-kart nx-welcome-holo-kart" data-nx-krenk="1" id="nxWlcKayitBtn">' +
            '<div class="nx-sck-holo-ust" aria-hidden="true"></div>' +
            '<div class="nx-sck-bg-logo" aria-hidden="true">' + holoGradSvg(YENI_UYE_SVG, "nxWlcGradK_" + wlcUid) + '</div>' +
            '<div class="nx-sck-holo-pul" aria-hidden="true"><span>+ÜYE</span></div>' +
            '<div class="nx-sck-ust">' +
              '<div class="nx-sck-baslik">+ Yeni Üye</div>' +
              '<div class="nx-sck-alt">Hızlı Kayıt &amp; Cihaz HES</div>' +
            '</div>' +
            '<div class="nx-sck-altbar"><span>Tıkla: aç · Eğ: hologram</span></div>' +
          '</button>' +
        '</div>' +
        '<button type="button" class="nx-welcome-guest" id="nxWlcMisafirBtn">Üyeliksiz Deneme ile Devam Et</button>' +
      '</div>';

    document.body.appendChild(ov);
    karsilamaMetniniGuncelle();

    var dalgaCanvas = document.getElementById("nxGirisDalgaCanvas");
    function dalgaBaslat() {
      if (global.NexTRGirisDalga && dalgaCanvas) {
        global.NexTRGirisDalga.baslat(dalgaCanvas, { mode: "welcome" });
      }
    }
    if (global.NexTRGirisDalga) {
      dalgaBaslat();
    } else if (!document.getElementById("nxGirisDalgaScript")) {
      var dgSc = document.createElement("script");
      dgSc.id = "nxGirisDalgaScript";
      dgSc.src = "/static/js/nx_giris_dalga_gorsellestirici.js?v=20261255";
      dgSc.onerror = function () {
        if (!dgSc.dataset.fb) {
          dgSc.dataset.fb = "1";
          var fbSc = document.createElement("script");
          fbSc.src = "static/js/nx_giris_dalga_gorsellestirici.js?v=20261255";
          fbSc.onload = dalgaBaslat;
          (document.head || document.documentElement).appendChild(fbSc);
        }
      };
      dgSc.onload = dalgaBaslat;
      (document.head || document.documentElement).appendChild(dgSc);
    }

    var logoKutu = document.getElementById("nxWlcLogoKutu");
    var logoImg = document.getElementById("nxWlcLogoImg");
    function logoMaskEsitle() {
      if (logoKutu && logoImg) {
        var u = logoImg.currentSrc || logoImg.src || "/static/img/logo_aa.png?v=20261212v59";
        logoKutu.style.setProperty("--nx-logo-mask", 'url("' + u + '")');
      }
    }
    if (logoImg) {
      logoImg.addEventListener("load", logoMaskEsitle);
      logoMaskEsitle();
    }

    var kartlar = [
      document.getElementById("nxWlcGirisBtn"),
      document.getElementById("nxWlcKayitBtn")
    ].filter(Boolean);
    var desenHavuz = [];
    var sonDesen = "";
    function kriptoRastgeleIdx(max) {
      if (max <= 1) return 0;
      if (global.crypto && typeof global.crypto.getRandomValues === "function") {
        var a = new Uint32Array(1);
        global.crypto.getRandomValues(a);
        return a[0] % max;
      }
      return Math.floor(Date.now() % max);
    }
    function wlcDesenSec() {
      var arsiv = (Array.isArray(global.SUD_VITRIN_SVG_ARSIV) && global.SUD_VITRIN_SVG_ARSIV.length)
        ? global.SUD_VITRIN_SVG_ARSIV
        : ["circuit-board.svg", "graph-paper.svg", "bubbles.svg", "stripes.svg"];
      if (!desenHavuz.length) {
        var k = arsiv.slice();
        for (var i = k.length - 1; i > 0; i--) {
          var j = kriptoRastgeleIdx(i + 1);
          var t = k[i]; k[i] = k[j]; k[j] = t;
        }
        if (k.length > 1 && k[0] === sonDesen) k.push(k.shift());
        desenHavuz = k;
      }
      var sec = desenHavuz.shift() || "graph-paper.svg";
      sonDesen = sec;
      return sec;
    }
    function kartDesenYenile() {
      kartlar.forEach(function (el) {
        var dosya = wlcDesenSec();
        el.style.setProperty("--c-svg-url", 'url("/static/img/vitrin_ikonlar/' + encodeURIComponent(dosya) + '")');
        el.style.setProperty("--c-svg-size", "26px");
      });
    }
    kartDesenYenile();
    if (!(Array.isArray(global.SUD_VITRIN_SVG_ARSIV) && global.SUD_VITRIN_SVG_ARSIV.length >= 100) && !document.getElementById("nxVitrinArsivListeJs")) {
      var sc = document.createElement("script");
      sc.id = "nxVitrinArsivListeJs";
      sc.src = "/static/img/vitrin_ikonlar/liste.js?v=20261211v1";
      sc.onload = function () { desenHavuz = []; kartDesenYenile(); };
      document.head.appendChild(sc);
    }
    var wlcDesenTimer = global.setInterval(function () {
      if (!ov.isConnected) { global.clearInterval(wlcDesenTimer); return; }
      kartDesenYenile();
    }, 15000);

    function kartTiltBagla(el, buyutAktif) {
      var curRx = 0, curRy = 0, hedRx = 0, hedRy = 0, curHue = 180, hedHue = 180, aktif = false, raf = 0;
      var logoKutuMu = (el && el.id === "nxWlcLogoKutu");
      function adim() {
        if (!el.isConnected) { raf = 0; return; }
        curRx += (hedRx - curRx) * 0.22;
        curRy += (hedRy - curRy) * 0.22;
        var dh = hedHue - curHue;
        if (dh > 180) dh -= 360;
        if (dh < -180) dh += 360;
        curHue = (curHue + dh * 0.2 + 360) % 360;
        el.style.setProperty("--h-hue-rotate", curHue.toFixed(1) + "deg");
        el.style.setProperty("--h-card-sx", (-curRy * 1.15).toFixed(1) + "px");
        el.style.setProperty("--h-card-sy", (14 + curRx * 0.85).toFixed(1) + "px");
        el.style.setProperty("--h-logo-sx", (-curRy * (logoKutuMu ? 0.65 : 0.42)).toFixed(1) + "px");
        el.style.setProperty("--h-logo-sy", ((logoKutuMu ? 8 : 4) + curRx * (logoKutuMu ? 0.65 : 0.42)).toFixed(1) + "px");
        el.style.setProperty("--h-logo-hx", (curRy * 0.16).toFixed(1) + "px");
        el.style.setProperty("--h-logo-hy", (-2 - curRx * 0.16).toFixed(1) + "px");
        el.style.setProperty("--h-logo-px", (curRy * 0.55).toFixed(1) + "px");
        el.style.setProperty("--h-logo-py", (-curRx * 0.45).toFixed(1) + "px");
        el.style.transform = "perspective(900px) rotateX(" + curRx.toFixed(2) + "deg) rotateY(" + curRy.toFixed(2) + "deg)" + ((aktif && buyutAktif !== false) ? " scale(1.015)" : "");
        if (aktif || Math.abs(hedRx - curRx) > 0.05 || Math.abs(hedRy - curRy) > 0.05) {
          raf = global.requestAnimationFrame(adim);
        } else {
          el.style.transform = "";
          raf = 0;
        }
      }
      function baslat() { if (!raf) raf = global.requestAnimationFrame(adim); }
      function konumaGoreEg(clientX, clientY, dogrudan) {
        var r = el.getBoundingClientRect();
        if (!r.width || !r.height) return;
        aktif = Boolean(dogrudan);
        if (dogrudan) el.classList.add("is-tracking");
        var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        var olcek = dogrudan ? 1 : 0.68;
        var nx = Math.max(-1, Math.min(1, (clientX - cx) / Math.max(r.width * 0.6, 140)));
        var ny = Math.max(-1, Math.min(1, (clientY - cy) / Math.max(r.height * 0.8, 120)));
        hedRy = nx * 14 * olcek; hedRx = -ny * 14 * olcek;
        hedHue = ((Math.atan2(clientY - cy, clientX - cx) * 180 / Math.PI) + 180) % 360;
        el.style.setProperty("--h-mouse-x", Math.max(0, Math.min(100, ((clientX - r.left) / r.width) * 100)).toFixed(1) + "%");
        el.style.setProperty("--h-mouse-y", Math.max(0, Math.min(100, ((clientY - r.top) / r.height) * 100)).toFixed(1) + "%");
        baslat();
      }
      function sifirla() {
        aktif = false; hedRx = 0; hedRy = 0;
        el.classList.remove("is-tracking");
        baslat();
      }
      el.addEventListener("pointermove", function (e) { konumaGoreEg(e.clientX, e.clientY, true); });
      el.addEventListener("pointerleave", sifirla);
      return {
        point: konumaGoreEg,
        reset: sifirla,
        gyro: function (gamma, beta) {
          if (aktif) return;
          hedRy = Math.max(-12, Math.min(12, gamma * 0.45));
          hedRx = Math.max(-12, Math.min(12, (beta - 35) * 0.35));
          hedHue = (180 + gamma * 4 + 360) % 360;
          el.style.setProperty("--h-mouse-x", Math.max(5, Math.min(95, 50 + gamma * 1.4)).toFixed(1) + "%");
          el.style.setProperty("--h-mouse-y", Math.max(5, Math.min(95, 50 + (beta - 35) * 1.2)).toFixed(1) + "%");
          baslat();
        }
      };
    }
    var logoTilt = logoKutu ? kartTiltBagla(logoKutu, true) : null;
    var kartTilts = kartlar.map(function (k) { return { el: k, api: kartTiltBagla(k, true) }; });
    var tiltApis = (logoTilt ? [logoTilt] : []).concat(kartTilts.map(function (x) { return x.api; }));

    function noktadaWlcTiltUygula(cx, cy) {
      if (logoTilt && logoKutu) {
        var lr = logoKutu.getBoundingClientRect();
        var lUstunde = cx >= lr.left && cx <= lr.right && cy >= lr.top && cy <= lr.bottom;
        logoTilt.point(cx, cy, lUstunde);
      }
      for (var i = 0; i < kartTilts.length; i++) {
        var kr = kartTilts[i].el.getBoundingClientRect();
        if (cx >= kr.left && cx <= kr.right && cy >= kr.top && cy <= kr.bottom) {
          kartTilts[i].api.point(cx, cy, true);
        } else {
          kartTilts[i].api.point(cx, cy, false);
        }
      }
    }
    function onWlcPointerMove(ev) {
      if (!ov.isConnected || ev == null || typeof ev.clientX !== "number") return;
      noktadaWlcTiltUygula(ev.clientX, ev.clientY);
    }
    function onWlcTouchMove(ev) {
      if (!ov.isConnected || !ev.touches || !ev.touches.length) return;
      noktadaWlcTiltUygula(ev.touches[0].clientX, ev.touches[0].clientY);
    }
    function onWlcLeaveAll() {
      for (var i = 0; i < tiltApis.length; i++) tiltApis[i].reset();
    }
    ov.addEventListener("pointermove", onWlcPointerMove, { passive: true });
    ov.addEventListener("pointerleave", onWlcLeaveAll);
    ov.addEventListener("touchmove", onWlcTouchMove, { passive: true });
    ov.addEventListener("touchend", onWlcLeaveAll, { passive: true });
    ov.addEventListener("touchcancel", onWlcLeaveAll, { passive: true });

    function onWlcGyro(ev) {
      if (!ov.isConnected || ev == null || typeof ev.gamma !== "number" || typeof ev.beta !== "number") return;
      for (var i = 0; i < tiltApis.length; i++) tiltApis[i].gyro(ev.gamma, ev.beta);
    }
    if (typeof global.DeviceOrientationEvent !== "undefined") {
      global.addEventListener("deviceorientation", onWlcGyro, { passive: true });
    }

    function kapatVeKokAc() {
      try { global.sessionStorage.setItem("nx_karsilama_gecildi", "1"); } catch (_) {}
      try { global.clearInterval(wlcDesenTimer); } catch (_) {}
      try { if (global.NexTRGirisDalga && typeof global.NexTRGirisDalga.durdur === "function") global.NexTRGirisDalga.durdur(); } catch (_) {}
      try { global.removeEventListener("deviceorientation", onWlcGyro); } catch (_) {}
      try { ov.removeEventListener("pointermove", onWlcPointerMove); } catch (_) {}
      try { ov.removeEventListener("pointerleave", onWlcLeaveAll); } catch (_) {}
      try { ov.removeEventListener("touchmove", onWlcTouchMove); } catch (_) {}
      try { ov.removeEventListener("touchend", onWlcLeaveAll); } catch (_) {}
      try { ov.removeEventListener("touchcancel", onWlcLeaveAll); } catch (_) {}
      menuDurumlariniTemizle();
      if (typeof global.__nxAktifSimgeAna === "function") {
        try { global.__nxAktifSimgeAna(); } catch (_) {}
      }
      ov.hidden = true;
      ov.remove();
      if (global.NexTRGirisDalga && typeof global.NexTRGirisDalga.sayfaArkaPlaniKur === "function") {
        try { global.NexTRGirisDalga.sayfaArkaPlaniKur(); } catch (_) {}
      }
    }

    document.getElementById("nxWlcGirisBtn").addEventListener("click", function () {
      var d = oturumDurumOku();
      if (d && d.authenticated) {
        kapatVeKokAc();
        return;
      }
      try { global.sessionStorage.setItem("nx_karsilama_gecildi", "1"); } catch (_) {}
      ustPencereyeGit(uyeSekmeAdresi("giris"));
    });

    document.getElementById("nxWlcKayitBtn").addEventListener("click", function () {
      try { global.sessionStorage.setItem("nx_karsilama_gecildi", "1"); } catch (_) {}
      ustPencereyeGit(uyeSekmeAdresi("kayit"));
    });

    document.getElementById("nxWlcMisafirBtn").addEventListener("click", kapatVeKokAc);
  }


  var _nxHoloLogoDinleyiciKuruldu = false;
  function _nxHoloLogoTilt(nx, ny) {
    var rx = (-ny * 16).toFixed(2);
    var ry = (nx * 16).toFixed(2);
    var mx = (50 + nx * 38).toFixed(1) + "%";
    var my = (50 + ny * 38).toFixed(1) + "%";
    var hue = (nx * 140 + ny * 90 + 180).toFixed(1) + "deg";
    var seals = document.querySelectorAll(".nx-logo-seal");
    for (var i = 0; i < seals.length; i++) {
      var el = seals[i];
      el.style.transform = "perspective(900px) rotateX(" + rx + "deg) rotateY(" + ry + "deg)";
      el.style.setProperty("--h-mouse-x", mx);
      el.style.setProperty("--h-mouse-y", my);
      el.style.setProperty("--h-hue-rotate", hue);
    }
  }
  function _anaSayfaBaglaHref() {
    var c = _core();
    if (c && typeof c.anaPortalAdresi === "function") return c.anaPortalAdresi();
    return "/?ana=1";
  }
  function solUstHoloLogoKur() {
    try {
      var imgs = document.querySelectorAll("img.nx-a5-logo");
      for (var i = 0; i < imgs.length; i++) {
        var img = imgs[i];
        if (!img || !img.parentElement) continue;
        if (img.closest && img.closest(".nx-logo-seal")) continue;
        if (img.parentElement.classList && img.parentElement.classList.contains("nx-logo-seal")) continue;
        var mevcutLink = img.closest ? img.closest("a") : null;
        var wrap = document.createElement(mevcutLink ? "span" : "a");
        wrap.className = "nx-logo-seal nx-logo-seal-link";
        if (!mevcutLink) {
          wrap.href = _anaSayfaBaglaHref();
          wrap.title = "Ana Sayfa (nextr.tr)";
          wrap.setAttribute("aria-label", "Ana Sayfa");
          wrap.setAttribute("data-nx-ana", "1");
          wrap.addEventListener("click", function (ev) {
            var c = _core();
            if (c && typeof c.tekilAna === "function") c.tekilAna(ev);
          });
        } else {
          mevcutLink.style.cursor = "pointer";
          if (!mevcutLink.getAttribute("aria-label")) mevcutLink.setAttribute("aria-label", "Ana Sayfa");
        }
        var glow = document.createElement("span");
        glow.className = "nx-logo-seal-glow";
        glow.setAttribute("aria-hidden", "true");
        var sweep = document.createElement("span");
        sweep.className = "nx-logo-seal-sweep";
        sweep.setAttribute("aria-hidden", "true");
        img.parentElement.insertBefore(wrap, img);
        wrap.appendChild(glow);
        wrap.appendChild(sweep);
        wrap.appendChild(img);
      }
      if (!_nxHoloLogoDinleyiciKuruldu && document.querySelector(".nx-logo-seal")) {
        _nxHoloLogoDinleyiciKuruldu = true;
        global.addEventListener("pointermove", function (e) {
          var hw = (global.innerWidth || 1) * 0.5, hh = (global.innerHeight || 1) * 0.5;
          _nxHoloLogoTilt(Math.max(-1, Math.min(1, (e.clientX - hw) / hw)), Math.max(-1, Math.min(1, (e.clientY - hh) / hh)));
        }, { passive: true });
        global.addEventListener("touchmove", function (e) {
          if (!e.touches || !e.touches.length) return;
          var hw = (global.innerWidth || 1) * 0.5, hh = (global.innerHeight || 1) * 0.5;
          _nxHoloLogoTilt(Math.max(-1, Math.min(1, (e.touches[0].clientX - hw) / hw)), Math.max(-1, Math.min(1, (e.touches[0].clientY - hh) / hh)));
        }, { passive: true });
        if (typeof global.DeviceOrientationEvent !== "undefined") {
          global.addEventListener("deviceorientation", function (ev) {
            if (!ev || typeof ev.gamma !== "number" || typeof ev.beta !== "number") return;
            _nxHoloLogoTilt(Math.max(-1, Math.min(1, ev.gamma / 35)), Math.max(-1, Math.min(1, (ev.beta - 35) / 35)));
          }, { passive: true });
        }
      }
    } catch (_) {}
  }


  /* ============================================================================
   * NexTRHoloGyro: Birleşik Jiroskop (DeviceOrientation) + Fare/Dokunmatik Motoru
   * ============================================================================ */
  var _holoGyro = (function () {
    var durum = {
      px: 50,
      py: 50,
      hue: 180,
      nx: 0,
      ny: 0,
      kaynak: "varsayilan",
      gyroDestekli: typeof global.DeviceOrientationEvent !== "undefined",
      gyroAktif: false,
      izinGerekli: Boolean(global.DeviceOrientationEvent && typeof global.DeviceOrientationEvent.requestPermission === "function"),
      sonBeta: null,
      sonGamma: null
    };
    var hedefPx = 50;
    var hedefPy = 50;
    var hedefHue = 180;
    var hedefNx = 0;
    var hedefNy = 0;
    var baseBeta = null;
    var baseGamma = null;
    var sonPointerMs = 0;
    var raf = 0;
    var dinleyiciler = [];
    var baslatildi = false;
    var gyroBagli = false;

    function clamp(v, mn, mx) {
      return v < mn ? mn : (v > mx ? mx : v);
    }

    function reduceMotionMu() {
      try {
        return !!(global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches);
      } catch (_) {
        return false;
      }
    }

    function uygulaStil() {
      var kok = global.document && global.document.documentElement;
      if (!kok) return;
      kok.style.setProperty("--nx-holo-x", durum.px.toFixed(1) + "%");
      kok.style.setProperty("--nx-holo-y", durum.py.toFixed(1) + "%");
      kok.style.setProperty("--nx-holo-hue", durum.hue.toFixed(1) + "deg");
    }

    function bildir() {
      var kopya = {
        px: durum.px,
        py: durum.py,
        hue: durum.hue,
        nx: durum.nx,
        ny: durum.ny,
        kaynak: durum.kaynak,
        gyroDestekli: durum.gyroDestekli,
        gyroAktif: durum.gyroAktif,
        izinGerekli: durum.izinGerekli,
        sonBeta: durum.sonBeta,
        sonGamma: durum.sonGamma
      };
      for (var i = 0; i < dinleyiciler.length; i++) {
        try { dinleyiciler[i](kopya); } catch (_) {}
      }
      try {
        global.dispatchEvent(new CustomEvent("nx-holo-gyro", { detail: kopya }));
      } catch (_) {}
    }

    function adim() {
      raf = 0;
      if (reduceMotionMu()) return;
      durum.px += (hedefPx - durum.px) * 0.25;
      durum.py += (hedefPy - durum.py) * 0.25;
      durum.nx += (hedefNx - durum.nx) * 0.25;
      durum.ny += (hedefNy - durum.ny) * 0.25;
      var dHue = hedefHue - durum.hue;
      if (dHue > 180) dHue -= 360;
      if (dHue < -180) dHue += 360;
      durum.hue = (durum.hue + dHue * 0.22 + 360) % 360;
      uygulaStil();
      bildir();
      if (Math.abs(hedefPx - durum.px) > 0.25 ||
          Math.abs(hedefPy - durum.py) > 0.25 ||
          Math.abs(dHue) > 0.8) {
        raf = global.requestAnimationFrame(adim);
      }
    }

    function cizPlanla() {
      if (!raf && global.requestAnimationFrame) {
        raf = global.requestAnimationFrame(adim);
      }
    }

    function pointerGuncelle(cx, cy, kaynakAdi) {
      if (typeof cx !== "number" || typeof cy !== "number" || reduceMotionMu()) return;
      var w = global.innerWidth || 1024;
      var h = global.innerHeight || 768;
      var nx = clamp(((cx / w) - 0.5) * 2, -1, 1);
      var ny = clamp(((cy / h) - 0.5) * 2, -1, 1);
      sonPointerMs = Date.now();
      hedefNx = nx;
      hedefNy = ny;
      hedefPx = 50 + nx * 42;
      hedefPy = 50 + ny * 42;
      hedefHue = ((Math.atan2(cy - (h / 2), cx - (w / 2)) * 180 / Math.PI) + 180) % 360;
      durum.kaynak = kaynakAdi || "pointer";
      cizPlanla();
    }

    function ekranAciAl() {
      try {
        if (global.screen && global.screen.orientation && typeof global.screen.orientation.angle === "number") {
          return global.screen.orientation.angle;
        }
        if (typeof global.orientation === "number") return global.orientation;
      } catch (_) {}
      return 0;
    }

    function gyroOlay(ev) {
      if (!ev || reduceMotionMu()) return;
      var beta = ev.beta;
      var gamma = ev.gamma;
      if (typeof beta !== "number" || !isFinite(beta) || typeof gamma !== "number" || !isFinite(gamma)) {
        return;
      }
      durum.gyroAktif = true;
      durum.sonBeta = beta;
      durum.sonGamma = gamma;

      if (baseBeta === null || baseGamma === null) {
        baseBeta = beta;
        baseGamma = gamma;
      } else {
        baseBeta += (beta - baseBeta) * 0.004;
        baseGamma += (gamma - baseGamma) * 0.004;
      }

      var rawX = gamma - baseGamma;
      var rawY = beta - baseBeta;
      var aci = ((ekranAciAl() % 360) + 360) % 360;
      var dX = rawX;
      var dY = rawY;
      if (aci === 90) {
        dX = -rawY;
        dY = rawX;
      } else if (aci === 270) {
        dX = rawY;
        dY = -rawX;
      } else if (aci === 180) {
        dX = -rawX;
        dY = -rawY;
      }

      if (Date.now() - sonPointerMs <= 1400) return;

      var nx = clamp(dX / 26, -1, 1);
      var ny = clamp(dY / 26, -1, 1);
      hedefNx = nx;
      hedefNy = ny;
      hedefPx = 50 + nx * 46;
      hedefPy = 50 + ny * 46;
      hedefHue = (180 + nx * 135 + ny * 95 + 360) % 360;
      durum.kaynak = "gyro";
      durum.px = durum.px + (hedefPx - durum.px) * 0.35;
      durum.py = durum.py + (hedefPy - durum.py) * 0.35;
      durum.nx = durum.nx + (hedefNx - durum.nx) * 0.35;
      durum.ny = durum.ny + (hedefNy - durum.ny) * 0.35;
      var dH = hedefHue - durum.hue;
      if (dH > 180) dH -= 360;
      if (dH < -180) dH += 360;
      durum.hue = (durum.hue + dH * 0.35 + 360) % 360;
      uygulaStil();
      bildir();
      cizPlanla();
    }

    function gyroBagla() {
      if (gyroBagli) return;
      gyroBagli = true;
      global.addEventListener("deviceorientation", gyroOlay, true);
    }

    function izinIste() {
      if (!durum.gyroDestekli) return Promise.resolve("unsupported");
      if (durum.izinGerekli) {
        try {
          return global.DeviceOrientationEvent.requestPermission().then(function (yanit) {
            if (yanit === "granted") gyroBagla();
            return yanit;
          }).catch(function () { return "denied"; });
        } catch (_) {
          return Promise.resolve("denied");
        }
      }
      gyroBagla();
      return Promise.resolve("granted");
    }

    function baslat() {
      if (baslatildi) return;
      baslatildi = true;
      uygulaStil();
      if (global.document) {
        global.document.addEventListener("mousemove", function (e) {
          if (e) pointerGuncelle(e.clientX, e.clientY, "pointer");
        }, { passive: true });
        global.document.addEventListener("touchmove", function (e) {
          var t = (e && e.touches && e.touches[0]) ? e.touches[0] : null;
          if (t) pointerGuncelle(t.clientX, t.clientY, "touch");
        }, { passive: true });
      }
      if (durum.gyroDestekli) {
        if (durum.izinGerekli) {
          var tekSefer = function () {
            if (global.document) {
              global.document.removeEventListener("pointerdown", tekSefer, true);
              global.document.removeEventListener("click", tekSefer, true);
            }
            izinIste();
          };
          if (global.document) {
            global.document.addEventListener("pointerdown", tekSefer, { passive: true, capture: true });
            global.document.addEventListener("click", tekSefer, { passive: true, capture: true });
          }
        } else {
          gyroBagla();
        }
      }
    }

    baslat();

    return {
      durum: function () {
        return {
          px: durum.px,
          py: durum.py,
          hue: durum.hue,
          nx: durum.nx,
          ny: durum.ny,
          kaynak: durum.kaynak,
          gyroDestekli: durum.gyroDestekli,
          gyroAktif: durum.gyroAktif,
          izinGerekli: durum.izinGerekli,
          sonBeta: durum.sonBeta,
          sonGamma: durum.sonGamma
        };
      },
      dinle: function (cb) {
        if (typeof cb === "function" && dinleyiciler.indexOf(cb) === -1) {
          dinleyiciler.push(cb);
        }
      },
      izinIste: izinIste,
      sifirla: function () {
        baseBeta = null;
        baseGamma = null;
      }
    };
  })();

  global.NexTRHoloGyro = _holoGyro;
  global._nxUbHolo = {
    gyro: _holoGyro,
    karsilamaEkraniKur: karsilamaEkraniKur,
    karsilamaMetniniGuncelle: karsilamaMetniniGuncelle,
    solUstHoloLogoKur: solUstHoloLogoKur
  };

  if (_core() && typeof _core()._onHoloReady === "function") {
    _core()._onHoloReady(global._nxUbHolo);
  }
})(window);


/* === v135 TAM EKRAN HIZLI HOLOGRAM & AYDINLIK KARSILAMA === */
(function(){
  try {
    document.documentElement.setAttribute("data-theme", "light");
    document.documentElement.setAttribute("data-chassis-theme", "light");
    var ang = 0;
    function fastTick(){
      ang = (ang + 2.4) % 360;
      document.documentElement.style.setProperty("--nx-holo-hue", ang.toFixed(1));
      requestAnimationFrame(fastTick);
    }
    requestAnimationFrame(fastTick);
    window.addEventListener("pointermove", function(e){
      var rx = (e.clientX / Math.max(1, window.innerWidth)) * 100;
      var ry = (e.clientY / Math.max(1, window.innerHeight)) * 100;
      var tx = ((rx - 50) / 50) * 14;
      var ty = ((ry - 50) / 50) * 14;
      document.documentElement.style.setProperty("--nx-holo-x", rx.toFixed(2));
      document.documentElement.style.setProperty("--nx-holo-y", ry.toFixed(2));
      document.documentElement.style.setProperty("--nx-tilt-x", (-ty).toFixed(2) + "deg");
      document.documentElement.style.setProperty("--nx-tilt-y", (tx).toFixed(2) + "deg");
    }, {passive: true});
  } catch(_e) {}
})();


/* === v136 HIZLI TAM EKRAN FARE HOLOGRAM & AYDINLIK KART YONETICISI === */
(function(){
  if (window.__nxV136HoloLoaded) return;
  window.__nxV136HoloLoaded = true;
  var deg = 0;
  function spinLoop() {
    deg = (deg + 4.2) % 360;
    var r = document.documentElement.style;
    r.setProperty("--nx-holo-deg", deg.toFixed(1));
    r.setProperty("--nx-holo-hue", deg.toFixed(1));
    requestAnimationFrame(spinLoop);
  }
  requestAnimationFrame(spinLoop);

  function onGlobalMove(cx, cy) {
    var w = Math.max(1, window.innerWidth);
    var h = Math.max(1, window.innerHeight);
    var nx = (cx / w);
    var ny = (cy / h);
    var rx = nx * 100;
    var ry = ny * 100;
    var sx = (nx - 0.5) * 16;
    var sy = (ny - 0.5) * 16;
    var r = document.documentElement.style;
    r.setProperty("--nx-holo-x", rx.toFixed(2));
    r.setProperty("--nx-holo-y", ry.toFixed(2));
    r.setProperty("--nx-holo-sx", sx.toFixed(1));
    r.setProperty("--nx-holo-sy", sy.toFixed(1));
    // Karsilama kartlari ve logoya anlik hafif 3D egim tepkisi
    var box = document.querySelector("#nxWelcomeBox, .nx-wlc-box, #nxWelcomeOverlay > div");
    if (box) {
      var tx = ((0.5 - ny) * 7).toFixed(2);
      var ty = ((nx - 0.5) * 9).toFixed(2);
      box.style.transform = "perspective(1100px) rotateX(" + tx + "deg) rotateY(" + ty + "deg)";
    }
  }

  window.addEventListener("pointermove", function(e){ onGlobalMove(e.clientX, e.clientY); }, {passive: true});
  window.addEventListener("mousemove", function(e){ onGlobalMove(e.clientX, e.clientY); }, {passive: true});

  // DOM yuklenince karsilama kartlari ve sag ust daire rozetleri aydinlik + logo hologramina bagla
  function styleWelcomeNodes() {
    document.documentElement.setAttribute("data-theme", "light");
    var allEls = document.querySelectorAll("#nxWelcomeOverlay *, .nx-wlc-overlay *, [id*='wlc'] *, [id*='Wlc'] *");
    for (var i = 0; i < allEls.length; i++) {
      var el = allEls[i];
      var cs = window.getComputedStyle(el);
      var w = el.offsetWidth;
      var h = el.offsetHeight;
      // Kart uzerindeki kucuk yuvarlak rozetleri yakala (20px - 46px arasi daire)
      if (w >= 20 && w <= 48 && Math.abs(w - h) <= 4 && parseFloat(cs.borderRadius) >= 12) {
        el.classList.add("nx-card-holo-dot");
      }
    }
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", styleWelcomeNodes);
  } else {
    styleWelcomeNodes();
  }
  setTimeout(styleWelcomeNodes, 250);
  setTimeout(styleWelcomeNodes, 900);
})();


/* === v137 KESIN DOM AYDINLIK KARSILAMA & LOGO HOLOGRAMI === */
(function(){
  if (window.__nxV137Applied) return;
  window.__nxV137Applied = true;

  // Eski Service Worker cache temizle
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.getRegistrations().then(function(regs){
      for (var i = 0; i < regs.length; i++) regs[i].update();
    });
  }

  var deg = 0;
  function fastHoloLoop(){
    deg = (deg + 5.0) % 360;
    document.documentElement.style.setProperty("--nx-holo-deg", deg.toFixed(1));
    document.documentElement.style.setProperty("--nx-holo-hue", deg.toFixed(1));
    requestAnimationFrame(fastHoloLoop);
  }
  requestAnimationFrame(fastHoloLoop);

  window.addEventListener("pointermove", function(e){
    var rx = (e.clientX / Math.max(1, window.innerWidth)) * 100;
    var ry = (e.clientY / Math.max(1, window.innerHeight)) * 100;
    document.documentElement.style.setProperty("--nx-holo-x", rx.toFixed(2));
    document.documentElement.style.setProperty("--nx-holo-y", ry.toFixed(2));
  }, {passive: true});

  function applyExactLightWelcome(){
    document.documentElement.setAttribute("data-theme", "light");
    var btns = document.querySelectorAll("button, a, div");
    var guestBtn = null;
    for (var i = 0; i < btns.length; i++) {
      var t = (btns[i].textContent || "").trim();
      if (t === "Üyeliksiz Deneme ile Devam Et") {
        guestBtn = btns[i];
        break;
      }
    }
    if (!guestBtn) return;

    // Guest butonu stili (aydinlik beyaz)
    guestBtn.style.setProperty("background", "#ffffff", "important");
    guestBtn.style.setProperty("color", "#0f172a", "important");
    guestBtn.style.setProperty("border", "1px solid #cbd5e1", "important");

    // Ana dis cam kutu (guestBtn'in parent konteyneri)
    var outerBox = guestBtn.parentElement;
    while (outerBox && outerBox.offsetWidth < 460 && outerBox.parentElement) {
      outerBox = outerBox.parentElement;
    }
    if (outerBox && outerBox !== document.body) {
      outerBox.style.setProperty("background", "rgba(255, 255, 255, 0.90)", "important");
      outerBox.style.setProperty("border", "1px solid rgba(148, 163, 184, 0.50)", "important");
      outerBox.style.setProperty("box-shadow", "0 24px 60px rgba(15, 23, 42, 0.14)", "important");
      outerBox.style.setProperty("color", "#0f172a", "important");

      // Arka plan overlay'i de aydinlik yap
      var overlay = outerBox.parentElement;
      if (overlay && overlay !== document.body) {
        overlay.style.setProperty("background", "radial-gradient(circle at calc(var(--nx-holo-x,50)*1%) calc(var(--nx-holo-y,50)*1%), #e0f2fe 0%, #f1f5f9 55%, #e2e8f0 100%)", "important");
      }

      // Tum metinleri koyu lacivert yap
      var texts = outerBox.querySelectorAll("h1,h2,h3,p,span,div,strong,small");
      for (var j = 0; j < texts.length; j++) {
        var el = texts[j];
        if (el === outerBox) continue;
        // Kart kutularini (Devam Et / + Yeni Uye) yakala
        if (el.offsetWidth >= 180 && el.offsetWidth <= 380 && el.offsetHeight >= 110 && el.offsetHeight <= 240) {
          el.style.setProperty("background", "linear-gradient(145deg, #ffffff, #f1f5f9)", "important");
          el.style.setProperty("border", "1px solid #cbd5e1", "important");
          el.style.setProperty("box-shadow", "0 10px 25px rgba(15, 23, 42, 0.08)", "important");
        }
        el.style.setProperty("color", "#0f172a", "important");
      }

      // Kart uzerindeki yuvarlak rozetlere (24px-46px) logo arkasindaki renkli hologrami uygula
      var dots = outerBox.querySelectorAll("span, div, i");
      for (var k = 0; k < dots.length; k++) {
        var d = dots[k];
        var w = d.offsetWidth, h = d.offsetHeight;
        if (w >= 22 && w <= 46 && Math.abs(w - h) <= 4) {
          var br = window.getComputedStyle(d).borderRadius;
          if (br && (br.indexOf("50%") >= 0 || parseFloat(br) >= 12)) {
            d.style.setProperty("background", "conic-gradient(from calc(var(--nx-holo-deg,0)*1deg), #38bdf8, #818cf8, #e879f9, #facc15, #34d399, #38bdf8)", "important");
            d.style.setProperty("border", "1.5px solid #ffffff", "important");
            d.style.setProperty("box-shadow", "0 0 14px rgba(129, 140, 248, 0.55), inset 0 0 6px rgba(255,255,255,0.85)", "important");
          }
        }
      }
    }
  }

  var obs = new MutationObserver(function(){ applyExactLightWelcome(); });
  if (document.documentElement) {
    obs.observe(document.documentElement, {childList: true, subtree: true});
  }
  setInterval(applyExactLightWelcome, 300);
  setTimeout(applyExactLightWelcome, 50);
})();
