/* NexTR Tek-Alan Hiyerarşik Simge Seçici (Aynı Alanda Alt Grup Açılışı / Grup Altı Geri İkonu / Sürükle-Bırak / Favoriler) */
(function (global) {
  "use strict";

  var GERI_SVG = '<path d="M19 12H5"/><path d="M12 19l-7-7 7-7"/>';
  var SABIT_KART_RENK = 8;
  var desenHavuz = [];
  var sonDesen = "";

  function cihazListesiMi(liste) {
    if (!Array.isArray(liste) || !liste.length) return false;
    for (var i = 0; i < liste.length; i++) {
      var h = String((liste[i] && liste[i].href) || "").toLowerCase();
      if (h.indexOf("/cihaz/") !== -1 &&
          h.indexOf("/cihaz/gruplar/") === -1 &&
          h.indexOf("/cihaz/kayitlar") === -1 &&
          h.indexOf("/cihaz/vitrin") === -1 &&
          h !== "/cihaz/index.html") {
        return true;
      }
    }
    return false;
  }

  function hashKartRenk(kimlik, idx) {
    var s = String(kimlik || "");
    if (!s) return String(idx % SABIT_KART_RENK);
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = (h * 16777619) >>> 0;
    }
    return String(h % SABIT_KART_RENK);
  }

  function arsivDesenSec() {
    var arsiv = (Array.isArray(global.SUD_VITRIN_SVG_ARSIV) && global.SUD_VITRIN_SVG_ARSIV.length)
      ? global.SUD_VITRIN_SVG_ARSIV
      : ["circuit-board.svg", "graph-paper.svg", "bubbles.svg", "stripes.svg"];
    if (!desenHavuz.length) {
      var k = arsiv.slice();
      for (var i = k.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var t = k[i]; k[i] = k[j]; k[j] = t;
      }
      if (k.length > 1 && k[0] === sonDesen) {
        var ilk = k.shift();
        k.push(ilk);
      }
      desenHavuz = k;
    }
    var sec = desenHavuz.shift() || "graph-paper.svg";
    sonDesen = sec;
    return sec;
  }

  function arsivListesiHazirla(cb) {
    if (Array.isArray(global.SUD_VITRIN_SVG_ARSIV) && global.SUD_VITRIN_SVG_ARSIV.length >= 100) {
      if (typeof cb === "function") cb();
      return;
    }
    if (!global.__nxSimgeArsivYukleniyor) {
      global.__nxSimgeArsivYukleniyor = true;
      var sc = document.createElement("script");
      sc.src = "/static/img/vitrin_ikonlar/liste.js?v=20261211v1";
      sc.async = true;
      sc.onload = function () {
        global.__nxSimgeArsivYukleniyor = false;
        desenHavuz = [];
        if (typeof cb === "function") cb();
      };
      sc.onerror = function () { global.__nxSimgeArsivYukleniyor = false; };
      document.head.appendChild(sc);
    }
    if (typeof cb === "function") cb();
  }

  function desenBoyut(ad) {
    if (!ad || ad.length < 13) return "22px";
    if (ad.length > 21) return "34px";
    return "28px";
  }

  function htmlKacis(metin) {
    return String(metin == null ? "" : metin).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c];
    });
  }

  function kartMetinBicimle(metin) {
    var guvenli = htmlKacis(metin);
    return guvenli.replace(/\b(\d+\s*(?:adet|Adet|cihaz|Cihaz))\b/g, '<strong class="nx-sck-sayi">$1</strong>');
  }

  var holoGradSayac = 0;

  function svgCerceve(hamSvg, viewBox) {
    var vb = viewBox || "0 0 24 24";
    var ic = String(hamSvg || "").trim();
    if (ic.indexOf("<svg") === 0) return ic;
    return '<svg viewBox="' + vb + '" aria-hidden="true">' + ic + "</svg>";
  }

  function svgHoloLogoCerceve(hamSvg, viewBox) {
    var vb = String(viewBox || "0 0 24 24").trim();
    var pts = vb.split(/[\s,]+/);
    var vx = Number(pts[0]) || 0;
    var vy = Number(pts[1]) || 0;
    var vw = Number(pts[2]) || 24;
    var vh = Number(pts[3]) || 24;
    var gid = "nxHoloLogoGrad_" + (++holoGradSayac);
    var defs = '<defs><linearGradient id="' + gid + '" gradientUnits="userSpaceOnUse" x1="' + vx + '" y1="' + vy + '" x2="' + (vx + vw) + '" y2="' + (vy + vh) + '">' +
      '<stop offset="0%" stop-color="#ff6b9d"/>' +
      '<stop offset="22%" stop-color="#ffd166"/>' +
      '<stop offset="44%" stop-color="#06d6a0"/>' +
      '<stop offset="68%" stop-color="#38bdf8"/>' +
      '<stop offset="88%" stop-color="#a78bfa"/>' +
      '<stop offset="100%" stop-color="#ff6b9d"/>' +
    '</linearGradient></defs>';
    var ic = String(hamSvg || "").trim().replace(/\sstroke="[^"]*"/gi, "");
    if (ic.indexOf("<svg") === 0) {
      return ic.replace(/<svg\b([^>]*)>/i, function (_, attrs) {
        var clean = String(attrs || "").replace(/\sstroke="[^"]*"/gi, "");
        return "<svg" + clean + ' stroke="url(#' + gid + ')">' + defs;
      });
    }
    return '<svg viewBox="' + vb + '" stroke="url(#' + gid + ')" aria-hidden="true">' + defs + ic + "</svg>";
  }

  function ogeKimligi(oge, idx) {
    if (oge && oge.id != null && oge.id !== "") return String(oge.id);
    if (oge && oge.kisa) return String(oge.kisa);
    return String(idx);
  }

  function eslesenIndeks(liste, aranan) {
    if (!aranan) return -1;
    for (var i = 0; i < liste.length; i++) {
      if (ogeKimligi(liste[i], i) === String(aranan)) return i;
    }
    return -1;
  }

  function bagla(hostId, ogeler, secenekler) {
    var host = typeof hostId === "string" ? document.getElementById(hostId) : hostId;
    if (!host || !Array.isArray(ogeler) || !ogeler.length) return null;
    var ops = secenekler || {};
    var durumSakla = typeof ops.onSelect !== "function" && ops.durumSakla !== false;
    var temizYol = (location.pathname || "/").replace(/\/index\.html$/i, "/") || "/";
    var hostAdi = typeof hostId === "string" ? hostId : (host.id || "host");
    var durumAnahtari = "nx_menu_durum:" + temizYol + ":" + hostAdi;

    function durumOku() {
      if (!durumSakla) return { yol: [], yaprak: "" };
      try {
        var ham = global.localStorage.getItem(durumAnahtari);
        if (!ham) return { yol: [], yaprak: "" };
        var d = JSON.parse(ham);
        return {
          yol: Array.isArray(d && d.yol) ? d.yol : [],
          yaprak: d && typeof d.yaprak === "string" ? d.yaprak : ""
        };
      } catch (_) {
        return { yol: [], yaprak: "" };
      }
    }

    function durumYaz(yol, yaprak) {
      if (!durumSakla) return;
      try {
        global.localStorage.setItem(durumAnahtari, JSON.stringify({
          yol: Array.isArray(yol) ? yol : [],
          yaprak: yaprak || ""
        }));
      } catch (_) {}
    }

    // Başlangıç yol yığınını doğrula (geçersiz yol varsa köke düş)
    var anaSifirla = false;
    try {
      anaSifirla = /[?&]ana=1(?:&|$)/.test(String((global.location && global.location.search) || ""));
    } catch (_) {}
    if (anaSifirla) {
      durumYaz([], "");
      try {
        for (var lsIdx = global.localStorage.length - 1; lsIdx >= 0; lsIdx--) {
          var lsKey = global.localStorage.key(lsIdx);
          if (lsKey && lsKey.indexOf("nx_menu_durum:") === 0) {
            global.localStorage.removeItem(lsKey);
          }
        }
      } catch (_) {}
      try {
        if (global.history && typeof global.history.replaceState === "function") {
          var yeniUrl = new URL(global.location.href);
          yeniUrl.searchParams.delete("ana");
          global.history.replaceState(null, "", yeniUrl.pathname + yeniUrl.search + yeniUrl.hash);
        }
      } catch (_) {}
    }
    var kayitliDurum = durumOku();
    var yolYigini = [];
    var ileriYigini = [];
    if (durumSakla && Array.isArray(kayitliDurum.yol) && kayitliDurum.yol.length) {
      var tarama = ogeler;
      for (var yi = 0; yi < kayitliDurum.yol.length; yi++) {
        var ix = eslesenIndeks(tarama, kayitliDurum.yol[yi]);
        if (ix < 0) break;
        var o = tarama[ix];
        if (o && (o.tip === "favoriler" || ogeKimligi(o, ix) === "favoriler")) {
          yolYigini.push(ogeKimligi(o, ix));
          break;
        }
        if (o && Array.isArray(o.altOgeler) && o.altOgeler.length > 0) {
          yolYigini.push(ogeKimligi(o, ix));
          tarama = o.altOgeler;
        } else {
          break;
        }
      }
    }

    var seciliIdx = (typeof ops.onSelect === "function") ? Number(ops.baslangicIdx || 0) : -1;
    var aktifListeRef = ogeler;
    var kartTemizleFn = null;
    var sonDikeyAnim = "";

    function aktifBaglamBul() {
      var liste = ogeler;
      var basliklar = [];
      var favoriOge = null;
      for (var i = 0; i < yolYigini.length; i++) {
        var ix = eslesenIndeks(liste, yolYigini[i]);
        if (ix < 0) {
          yolYigini = yolYigini.slice(0, i);
          break;
        }
        var o = liste[ix];
        basliklar.push(o.baslik || o.kisa || "");
        if (o.tip === "favoriler" || ogeKimligi(o, ix) === "favoriler") {
          favoriOge = o;
          break;
        }
        if (Array.isArray(o.altOgeler) && o.altOgeler.length > 0) {
          liste = o.altOgeler;
        } else {
          yolYigini = yolYigini.slice(0, i);
          break;
        }
      }
      return {
        hamListe: liste,
        basliklar: basliklar,
        favoriOge: favoriOge
      };
    }

    function acYaprak(oge, idx) {
      if (typeof ops.onSelect === "function") return;
      if (typeof oge.onclickFn === "function") {
        oge.onclickFn(oge, idx);
      } else if (oge.href && oge.href !== "#") {
        var hedef = oge.href;
        if (global.NexTRUstBar && typeof global.NexTRUstBar.pwaUrlCevir === "function") {
          hedef = global.NexTRUstBar.pwaUrlCevir(hedef);
        }
        location.href = hedef;
      }
    }

    function geriButonuBildir(derinlik) {
      var ustGeriFn = function () {
        if (yolYigini.length > 0) {
          var cikan = yolYigini.pop();
          if (cikan !== undefined) ileriYigini.push(cikan);
          durumYaz(yolYigini, "");
          ciz();
        }
      };
      var ustIleriFn = function () {
        if (ileriYigini.length > 0) {
          var sonraki = ileriYigini.pop();
          if (sonraki !== undefined) {
            yolYigini.push(sonraki);
            durumYaz(yolYigini, "");
            ciz();
          }
        }
      };
      var ustAnaFn = function () {
        if (yolYigini.length > 0 || ileriYigini.length > 0) {
          yolYigini = [];
          ileriYigini = [];
          durumYaz([], "");
          ciz();
        }
      };
      global.__nxAktifSimgeGeri = (derinlik > 0) ? ustGeriFn : null;
      global.__nxAktifSimgeIleri = (ileriYigini.length > 0) ? ustIleriFn : null;
      global.__nxAktifSimgeAna = (derinlik > 0) ? ustAnaFn : null;
      try {
        global.dispatchEvent(new CustomEvent("nx-simge-derinlik", {
          detail: {
            derinlik: derinlik,
            ileriVar: ileriYigini.length > 0,
            hostId: hostAdi,
            geriFn: ustGeriFn,
            ileriFn: ustIleriFn,
            anaFn: ustAnaFn
          }
        }));
      } catch (_) {}
    }

    function ciz() {
      if (typeof kartTemizleFn === "function") {
        try { kartTemizleFn(); } catch (_) {}
        kartTemizleFn = null;
      }
      var baglam = aktifBaglamBul();
      var derinlik = yolYigini.length;
      host.innerHTML = "";
      document.querySelectorAll(".nx-ico-geri-bar, .nx-ico-geri-btn").forEach(function (el) {
        if (!el.closest || !el.closest(".nx-a5-bar-sag")) el.remove();
      });
      geriButonuBildir(derinlik);

      if (derinlik > 0) {
        var ust = document.createElement("div");
        ust.className = "nx-ico-sub-head";
        ust.innerHTML = "<span>" + htmlKacis(baglam.basliklar.join(" · ")) + "</span>";
        host.appendChild(ust);
      }

      if (baglam.favoriOge) {
        var listeKap = document.createElement("div");
        listeKap.className = "nx-fav-host";
        host.appendChild(listeKap);

        var favApi = global.NexTRFavoriler || global.NexTRIkonYonetici;
        if (favApi && typeof favApi.favoriListesiCiz === "function") {
          favApi.favoriListesiCiz(listeKap);
        } else {
          listeKap.innerHTML = '<div class="nx-fav-empty">Favori modülü yüklenemedi.</div>';
        }
        return;
      }

      var yonetici = global.NexTRIkonYonetici || global.NexTRFavoriler || null;
      var grupAnahtari = temizYol + ":" + hostAdi + ":" + (yolYigini.length ? yolYigini.join("/") : "kok");
      var liste = (yonetici && typeof yonetici.siraUygula === "function")
        ? yonetici.siraUygula(grupAnahtari, baglam.hamListe, ogeKimligi)
        : baglam.hamListe.slice();
      aktifListeRef = liste;

      var serit = document.createElement("div");
      serit.className = "nx-ico-strip";
      serit.setAttribute("role", "tablist");
      serit.setAttribute("aria-label", ops.etiket || "Modül Simgeleri");
      serit.setAttribute("data-nx-grup", grupAnahtari);

      var aktifOgeId = "";
      var tekilKartModu = (typeof ops.onSelect !== "function") && liste.length > 0;
      if (typeof ops.onSelect === "function") {
        if (seciliIdx < 0 || seciliIdx >= liste.length) seciliIdx = 0;
        aktifOgeId = ogeKimligi(liste[seciliIdx], seciliIdx);
      } else {
        seciliIdx = -1;
        if (durumSakla && kayitliDurum.yaprak && kayitliDurum.yol.length === derinlik) {
          seciliIdx = eslesenIndeks(liste, kayitliDurum.yaprak);
          if (seciliIdx >= 0) aktifOgeId = ogeKimligi(liste[seciliIdx], seciliIdx);
        }
        if (tekilKartModu && (seciliIdx < 0 || seciliIdx >= liste.length)) {
          seciliIdx = 0;
          aktifOgeId = ogeKimligi(liste[0], 0);
        }
      }

      var kartGuncelleFn = null;

      function acAktifOge(oge, idx) {
        if (!oge) return;
        var ogeId = ogeKimligi(oge, idx);
        if (oge.tip === "favoriler" || ogeId === "favoriler") {
          ileriYigini = [];
          yolYigini.push(ogeId);
          durumYaz(yolYigini, "");
          ciz();
          return;
        }
        var altListe = Array.isArray(oge.altOgeler) ? oge.altOgeler : [];
        if (altListe.length > 0) {
          ileriYigini = [];
          yolYigini.push(ogeId);
          durumYaz(yolYigini, "");
          ciz();
        } else {
          durumYaz(yolYigini, ogeId);
          acYaprak(oge, idx);
        }
      }

      function sec(idx, kullanici) {
        if (idx < 0 || idx >= liste.length) return;
        var oncekiIdx = seciliIdx;
        seciliIdx = idx;
        var oge = liste[idx];
        var ogeId = ogeKimligi(oge, idx);
        aktifOgeId = ogeId;

        var btns = serit.querySelectorAll(".nx-ico-tile");
        for (var i = 0; i < btns.length; i++) {
          var aktif = i === idx;
          btns[i].classList.toggle("is-selected", aktif);
          btns[i].setAttribute("aria-selected", aktif ? "true" : "false");
        }

        if (kullanici && global.NexTRTactile && typeof global.NexTRTactile.tick === "function") {
          try { global.NexTRTactile.tick(0, 0.8); } catch (_) {}
        }
        if (kullanici) {
          try {
            global.dispatchEvent(new CustomEvent("nx-simge-secildi", { detail: { oge: oge, idx: idx } }));
          } catch (_) {}
        }
        if (typeof ops.onSelect === "function") {
          ops.onSelect(oge, idx, !!kullanici);
          return;
        }

        if (typeof kartGuncelleFn === "function") {
          kartGuncelleFn(oge, idx);
        }

        if (!kullanici) return;

        durumYaz(yolYigini, ogeId);
        if (tekilKartModu && oncekiIdx !== idx) {
          return;
        }
        acAktifOge(oge, idx);
      }

      liste.forEach(function (oge, idx) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "nx-ico-tile" + (idx === seciliIdx ? " is-selected" : "");
        btn.setAttribute("role", "tab");
        btn.setAttribute("aria-selected", idx === seciliIdx ? "true" : "false");
        btn.title = oge.baslik || oge.kisa || "";
        btn.setAttribute("data-idx", String(idx));
        btn.setAttribute("data-ico-id", ogeKimligi(oge, idx));
        btn.innerHTML =
          '<span class="nx-ico-box">' + svgCerceve(oge.svg, oge.viewBox) + "</span>" +
          "<span>" + htmlKacis(oge.kisa || oge.baslik || "") + "</span>";

        btn.addEventListener("click", function () {
          var guncelIdx = Number(btn.getAttribute("data-idx"));
          sec(isNaN(guncelIdx) ? idx : guncelIdx, true);
        });
        serit.appendChild(btn);
      });

      if (yonetici && typeof yonetici.baglaSirala === "function") {
        yonetici.baglaSirala(serit, grupAnahtari, function (yeniIdler) {
          var yeniListe = [];
          for (var j = 0; j < yeniIdler.length; j++) {
            var es = eslesenIndeks(liste, yeniIdler[j]);
            if (es >= 0) yeniListe.push(liste[es]);
          }
          if (yeniListe.length === liste.length) {
            liste = yeniListe;
            aktifListeRef = liste;
            seciliIdx = aktifOgeId ? eslesenIndeks(liste, aktifOgeId) : -1;
          }
        });
      }

      serit.addEventListener("keydown", function (ev) {
        if (ev.altKey || ev.shiftKey) return;
        if (ev.key === "ArrowRight") {
          ev.preventDefault();
          var sonraki = seciliIdx < 0 ? 0 : (seciliIdx + 1) % liste.length;
          sec(sonraki, false);
        } else if (ev.key === "ArrowLeft") {
          ev.preventDefault();
          var onceki = seciliIdx < 0 ? liste.length - 1 : (seciliIdx - 1 + liste.length) % liste.length;
          sec(onceki, false);
        } else if (ev.key === "Enter" && seciliIdx >= 0) {
          var oge = liste[seciliIdx];
          if (oge) sec(seciliIdx, true);
        } else if (ev.key === "Backspace" && yolYigini.length > 0 && typeof ops.onSelect !== "function") {
          ev.preventDefault();
          var geriCikan = yolYigini.pop();
          if (geriCikan !== undefined) ileriYigini.push(geriCikan);
          durumYaz(yolYigini, "");
          ciz();
        }
      });

      host.appendChild(serit);

      if (tekilKartModu && liste.length > 0) {
        var alan = document.createElement("div");
        alan.className = "nx-secili-cihaz-alan";
        alan.innerHTML =
          '<div class="nx-secili-cihaz-wrap">' +
            '<div class="nx-secili-cihaz-kart" role="button" tabindex="0" aria-label="Seçili Cihaz Kartı">' +
              '<div class="nx-sck-holo-ust" aria-hidden="true"></div>' +
              '<div class="nx-sck-bg-logo" data-sck-ico="1" aria-hidden="true"></div>' +
              '<div class="nx-sck-holo-pul" aria-hidden="true"><span data-sck-kod="1"></span></div>' +
              '<div class="nx-sck-ust">' +
                '<div class="nx-sck-baslik" data-sck-baslik="1"></div>' +
                '<div class="nx-sck-alt" data-sck-alt="1"></div>' +
              '</div>' +
              '<div class="nx-sck-dev-thumb" data-sck-thumb="1" style="display:none;"><img alt="" loading="eager" draggable="false" /></div>' +
              '<div class="nx-sck-aciklama" data-sck-aciklama="1"></div>' +
              '<div class="nx-sck-altbar">' +
                '<span data-sck-ipucu="1">Sağa: İleri · Sola: Geri · Yukarı: Üst · Aşağı: Alt · Tıkla: Aç</span>' +
              '</div>' +
            '</div>' +
          '</div>';
        host.appendChild(alan);

        var kartEl = alan.querySelector(".nx-secili-cihaz-kart");
        var ipucuEl = alan.querySelector("[data-sck-ipucu]");
        var kodEl = alan.querySelector("[data-sck-kod]");
        var icoEl = alan.querySelector("[data-sck-ico]");
        var baslikEl = alan.querySelector("[data-sck-baslik]");
        var altEl = alan.querySelector("[data-sck-alt]");
        var thumbWrapEl = alan.querySelector("[data-sck-thumb]");
        var thumbImgEl = thumbWrapEl ? thumbWrapEl.querySelector("img") : null;
        var acikEl = alan.querySelector("[data-sck-aciklama]");
        var kokSayfaMi = /^\/(?:index\.html)?$/i.test(String((global.location && global.location.pathname) || "/"));
        var KLINIK_CIHAZ_SLUGLAR = {
          "ac40": 1, "abr": 1, "assr": 1, "capd": 1, "coupler-box": 1, "hit": 1,
          "hood": 1, "koklear-implant": 1, "konusma": 1, "ling6": 1, "oae": 1,
          "otoskop": 1, "rem-fit": 1, "rgdt": 1, "rt60": 1, "sisi": 1, "snr": 1,
          "ten": 1, "timpanometri": 1, "tinnitus": 1, "vemp": 1, "vestibuler": 1,
          "vhit": 1, "vng": 1, "vokoder": 1, "wbt": 1, "yenidogan-tarama": 1
        };

        function cihazSlugBul(oge) {
          if (!oge) return "";
          var href = String(oge.href || "");
          var m = href.match(/\/cihaz\/([a-z0-9_-]+)/i);
          var cand = m ? m[1].toLowerCase().replace(/_/g, "-") : "";
          if (cand && KLINIK_CIHAZ_SLUGLAR[cand]) return cand;
          var idCand = String(oge.id || "").toLowerCase().replace(/_/g, "-");
          return KLINIK_CIHAZ_SLUGLAR[idCand] ? idCand : "";
        }

        function cihazGorselKokUrl(slug, svgModu) {
          var ext = svgModu ? ".svg" : ".webp";
          var hostAd = String((global.location && global.location.hostname) || "").toLowerCase();
          var base = (hostAd.indexOf("odyoloji") !== -1 || hostAd === "127.0.0.1" || hostAd === "localhost" || !hostAd)
            ? ""
            : "https://odyoloji.nextr.tr";
          return base + "/static/img/devices/" + slug + ext;
        }

        function ipucuMetni(gyroVar) {
          var taban = "Sağa: İleri · Sola: Geri · Yukarı: Üst · Aşağı: Alt · Tıkla: Aç";
          return gyroVar ? (taban + " · Jiroskop") : taban;
        }
        if (ipucuEl) ipucuEl.textContent = ipucuMetni(false);

        if (sonDikeyAnim) {
          var animCls = sonDikeyAnim === "up" ? "is-swiping-up" : "is-swiping-down";
          sonDikeyAnim = "";
          kartEl.classList.add(animCls);
          global.setTimeout(function () {
            kartEl.classList.remove("is-swiping-up", "is-swiping-down");
          }, 250);
        }

        function desenUygula() {
          var dosya = arsivDesenSec();
          kartEl.style.setProperty("--c-svg-url", 'url("/static/img/vitrin_ikonlar/' + encodeURIComponent(dosya) + '")');
          kartEl.style.setProperty("--c-svg-size", desenBoyut(dosya));
        }

        kartGuncelleFn = function (oge, idx) {
          var kId = ogeKimligi(oge, idx);
          var cAd = oge.baslik || oge.kisa || "Seçili Cihaz";
          kartEl.setAttribute("data-nx-krenk", hashKartRenk(kId, idx));
          kartEl.setAttribute("data-ico-id", kId);
          kartEl.setAttribute("aria-label", cAd);
          kartEl.title = cAd;
          if (kodEl) {
            kodEl.textContent = String(oge.kisa || oge.id || "").slice(0, 5).toUpperCase();
          }
          icoEl.innerHTML = svgHoloLogoCerceve(oge.svg, oge.viewBox);
          baslikEl.innerHTML = kartMetinBicimle(oge.baslik || oge.kisa || "");
          altEl.innerHTML = kartMetinBicimle(oge.alt || "");
          altEl.style.display = oge.alt ? "" : "none";
          if (thumbWrapEl && thumbImgEl) {
            var cSlug = cihazSlugBul(oge);
            if (cSlug) {
              thumbImgEl.alt = cAd;
              thumbImgEl.dataset.slug = cSlug;
              thumbImgEl.dataset.fb = "";
              thumbImgEl.onerror = function () {
                if (this.dataset.fb !== "1" && this.dataset.slug) {
                  this.dataset.fb = "1";
                  this.src = cihazGorselKokUrl(this.dataset.slug, true);
                } else {
                  if (this.parentElement) this.parentElement.style.display = "none";
                }
              };
              thumbImgEl.src = cihazGorselKokUrl(cSlug, false);
              thumbWrapEl.style.display = "flex";
            } else {
              thumbWrapEl.style.display = "none";
            }
          }
          acikEl.innerHTML = kartMetinBicimle(oge.aciklama || "");
          acikEl.style.display = oge.aciklama ? "" : "none";
          desenUygula();
        };

        kartGuncelleFn(liste[seciliIdx >= 0 ? seciliIdx : 0], seciliIdx >= 0 ? seciliIdx : 0);
        arsivListesiHazirla(function () { desenUygula(); });

        var desenTimer = global.setInterval(desenUygula, 15000);
        var takipAktif = false;
        var noktaX = 0;
        var noktaY = 0;
        var curRx = 0;
        var curRy = 0;
        var hedefRx = 0;
        var hedefRy = 0;
        var curHue = 180;
        var hedefHue = 180;
        var aciRaf = 0;
        var suruklendi = false;
        var downX = 0;
        var downY = 0;
        var kaydirmaDx = 0;
        var kaydirmaDy = 0;
        var kaydirmaEksen = "";
        var dokunKartBasladi = false;
        var fareBasili = false;
        var swipTimer = 0;

        function dikeyMenuGecis(yon) {
          if (yon === "alt") {
            var idx = seciliIdx >= 0 ? seciliIdx : 0;
            var oge = liste[idx];
            if (!oge) return;
            if (global.NexTRTactile && typeof global.NexTRTactile.tick === "function") {
              try { global.NexTRTactile.tick(1, 0.9); } catch (_) {}
            }
            sonDikeyAnim = "up";
            acAktifOge(oge, idx);
            return;
          }
          if (yon === "ust") {
            if (yolYigini.length > 0) {
              if (global.NexTRTactile && typeof global.NexTRTactile.tick === "function") {
                try { global.NexTRTactile.tick(-1, 0.9); } catch (_) {}
              }
              var geriCikan = yolYigini.pop();
              if (geriCikan !== undefined) ileriYigini.push(geriCikan);
              sonDikeyAnim = "down";
              durumYaz(yolYigini, "");
              ciz();
              return;
            }
            if (!kokSayfaMi) {
              if (global.NexTRTactile && typeof global.NexTRTactile.tick === "function") {
                try { global.NexTRTactile.tick(-1, 0.9); } catch (_) {}
              }
              var gb = document.querySelector("#nxBarGeriBtn, [data-nx-geri='1']");
              if (gb && typeof gb.click === "function") {
                gb.click();
              } else if (global.history && typeof global.history.back === "function") {
                try { global.history.back(); } catch (_) {}
              }
            }
          }
        }

        function kaydirmaSec(yon) {
          if (liste.length <= 1) return;
          var mevcut = seciliIdx >= 0 ? seciliIdx : 0;
          var yeniIdx = yon > 0 ? (mevcut + 1) % liste.length : (mevcut - 1 + liste.length) % liste.length;
          sec(yeniIdx, false);
          durumYaz(yolYigini, ogeKimligi(liste[yeniIdx], yeniIdx));
          if (global.NexTRTactile && typeof global.NexTRTactile.tick === "function") {
            try { global.NexTRTactile.tick(yon, 0.9); } catch (_) {}
          }
          var aktifBtn = serit.querySelector(".nx-ico-tile.is-selected");
          if (aktifBtn && typeof aktifBtn.scrollIntoView === "function") {
            try { aktifBtn.scrollIntoView({ block: "nearest", inline: "nearest" }); } catch (_) {}
          }
          kartEl.classList.remove("is-swiping-next", "is-swiping-prev");
          void kartEl.offsetWidth;
          kartEl.classList.add(yon > 0 ? "is-swiping-next" : "is-swiping-prev");
          if (swipTimer) global.clearTimeout(swipTimer);
          swipTimer = global.setTimeout(function () {
            kartEl.classList.remove("is-swiping-next", "is-swiping-prev");
          }, 240);
        }

        function hedefHesapla(cx, cy) {
          var r = kartEl.getBoundingClientRect();
          if (!r.width || !r.height) return;
          var rxMerkez = r.left + r.width / 2;
          var ryMerkez = r.top + r.height / 2;
          var olcekW = Math.max(r.width * 0.65, 180);
          var olcekH = Math.max(r.height * 0.85, 160);
          var nx = Math.max(-1, Math.min(1, (cx - rxMerkez) / olcekW));
          var ny = Math.max(-1, Math.min(1, (cy - ryMerkez) / olcekH));
          hedefRy = nx * 15;
          hedefRx = -ny * 15;
          hedefHue = ((Math.atan2(cy - ryMerkez, cx - rxMerkez) * 180 / Math.PI) + 180) % 360;
          var px = Math.max(0, Math.min(100, ((cx - r.left) / r.width) * 100));
          var py = Math.max(0, Math.min(100, ((cy - r.top) / r.height) * 100));
          kartEl.style.setProperty("--h-mouse-x", px.toFixed(1) + "%");
          kartEl.style.setProperty("--h-mouse-y", py.toFixed(1) + "%");
        }

        function aciAdim() {
          if (!kartEl.isConnected) {
            aciRaf = 0;
            return;
          }
          curRx += (hedefRx - curRx) * 0.22;
          curRy += (hedefRy - curRy) * 0.22;
          var dHue = hedefHue - curHue;
          if (dHue > 180) dHue -= 360;
          if (dHue < -180) dHue += 360;
          curHue = (curHue + dHue * 0.2 + 360) % 360;
          kartEl.style.setProperty("--h-hue-rotate", curHue.toFixed(1) + "deg");
          kartEl.style.setProperty("--h-card-sx", (-curRy * 1.15).toFixed(1) + "px");
          kartEl.style.setProperty("--h-card-sy", (14 + curRx * 0.85).toFixed(1) + "px");
          kartEl.style.setProperty("--h-logo-sx", (-curRy * 0.42).toFixed(1) + "px");
          kartEl.style.setProperty("--h-logo-sy", (4 + curRx * 0.42).toFixed(1) + "px");
          kartEl.style.setProperty("--h-logo-hx", (curRy * 0.14).toFixed(1) + "px");
          kartEl.style.setProperty("--h-logo-hy", (-1.5 - curRx * 0.14).toFixed(1) + "px");
          kartEl.style.setProperty("--h-logo-px", (curRy * 0.55).toFixed(1) + "px");
          kartEl.style.setProperty("--h-logo-py", (-curRx * 0.45).toFixed(1) + "px");
          kartEl.style.transform =
            (kaydirmaDx ? "translateX(" + kaydirmaDx.toFixed(1) + "px) " : "") +
            (kaydirmaDy ? "translateY(" + kaydirmaDy.toFixed(1) + "px) " : "") +
            "rotateX(" + curRx.toFixed(2) + "deg) rotateY(" + curRy.toFixed(2) + "deg)" +
            (takipAktif ? " scale(1.015)" : "");

          if (takipAktif || Math.abs(kaydirmaDx) > 0.5 || Math.abs(kaydirmaDy) > 0.5 || Math.abs(hedefRx - curRx) > 0.05 || Math.abs(hedefRy - curRy) > 0.05) {
            aciRaf = global.requestAnimationFrame(aciAdim);
          } else {
            kartEl.style.transform = "";
            kartEl.style.setProperty("--h-card-sx", "0px");
            kartEl.style.setProperty("--h-card-sy", "14px");
            kartEl.style.setProperty("--h-logo-sx", "0px");
            kartEl.style.setProperty("--h-logo-sy", "4px");
            kartEl.style.setProperty("--h-logo-hx", "0px");
            kartEl.style.setProperty("--h-logo-hy", "-1.5px");
            kartEl.style.setProperty("--h-logo-px", "0px");
            kartEl.style.setProperty("--h-logo-py", "0px");
            aciRaf = 0;
          }
        }

        function aciBaslat() {
          if (!aciRaf) aciRaf = global.requestAnimationFrame(aciAdim);
        }

        function onFareHareket(e) {
          if (!e) return;
          takipAktif = true;
          noktaX = e.clientX;
          noktaY = e.clientY;
          kartEl.classList.add("is-tracking");
          if (fareBasili) {
            var fdx = e.clientX - downX;
            var fdy = e.clientY - downY;
            if (Math.hypot(fdx, fdy) >= 10) suruklendi = true;
            if (!kaydirmaEksen && Math.hypot(fdx, fdy) >= 12) {
              if (Math.abs(fdx) >= Math.abs(fdy) * 1.15) kaydirmaEksen = "x";
              else if (Math.abs(fdy) >= Math.abs(fdx) * 1.15) kaydirmaEksen = "y";
            }
            if (kaydirmaEksen === "x") {
              kaydirmaDx = Math.max(-56, Math.min(56, fdx * 0.45));
              kaydirmaDy = 0;
            } else if (kaydirmaEksen === "y") {
              kaydirmaDy = Math.max(-48, Math.min(48, fdy * 0.42));
              kaydirmaDx = 0;
            }
          }
          hedefHesapla(noktaX, noktaY);
          aciBaslat();
        }

        function onFareBasla(e) {
          if (!e || e.button !== 0) return;
          fareBasili = true;
          suruklendi = false;
          kaydirmaDx = 0;
          kaydirmaDy = 0;
          kaydirmaEksen = "";
          downX = e.clientX;
          downY = e.clientY;
          takipAktif = true;
          kartEl.classList.add("is-tracking");
          hedefHesapla(e.clientX, e.clientY);
          aciBaslat();
        }

        function onFareBirak(e) {
          if (!fareBasili) return;
          fareBasili = false;
          var cx = e && typeof e.clientX === "number" ? e.clientX : downX;
          var cy = e && typeof e.clientY === "number" ? e.clientY : downY;
          var fdx = cx - downX;
          var fdy = cy - downY;
          kaydirmaDx = 0;
          kaydirmaDy = 0;
          kaydirmaEksen = "";
          if (liste.length > 1 && Math.abs(fdx) > 45 && Math.abs(fdx) > Math.abs(fdy) * 1.15) {
            suruklendi = true;
            kaydirmaSec(fdx > 0 ? 1 : -1);
          } else if (Math.abs(fdy) >= 44 && Math.abs(fdy) > Math.abs(fdx) * 1.15) {
            suruklendi = true;
            onAlandanCik();
            dikeyMenuGecis(fdy < 0 ? "ust" : "alt");
            return;
          } else {
            onAlandanCik();
          }
          aciBaslat();
        }

        function onAlandanCik() {
          takipAktif = false;
          kaydirmaDx = 0;
          kaydirmaDy = 0;
          kaydirmaEksen = "";
          hedefRx = 0;
          hedefRy = 0;
          kartEl.classList.remove("is-tracking");
          aciBaslat();
        }

        function onDokunBasla(e) {
          var t = (e.touches && e.touches[0]) ? e.touches[0] : e;
          if (!t) return;
          suruklendi = false;
          kaydirmaDx = 0;
          kaydirmaDy = 0;
          kaydirmaEksen = "";
          dokunKartBasladi = Boolean(e.target && e.target.closest && e.target.closest(".nx-secili-cihaz-kart"));
          downX = t.clientX;
          downY = t.clientY;
          takipAktif = true;
          kartEl.classList.add("is-tracking");
          hedefHesapla(t.clientX, t.clientY);
          aciBaslat();
        }

        function onDokunSurukle(e) {
          var t = (e.touches && e.touches[0]) ? e.touches[0] : e;
          if (!t) return;
          var dx = t.clientX - downX;
          var dy = t.clientY - downY;
          if (Math.hypot(dx, dy) >= 10) {
            suruklendi = true;
          }
          if (dokunKartBasladi || (e.target && e.target.closest && e.target.closest(".nx-secili-cihaz-kart"))) {
            if (!kaydirmaEksen && Math.hypot(dx, dy) >= 12) {
              if (Math.abs(dx) >= Math.abs(dy) * 1.15) kaydirmaEksen = "x";
              else if (Math.abs(dy) >= Math.abs(dx) * 1.15) kaydirmaEksen = "y";
            }
            if (kaydirmaEksen === "x") {
              kaydirmaDx = Math.max(-56, Math.min(56, dx * 0.45));
              kaydirmaDy = 0;
            } else if (kaydirmaEksen === "y") {
              kaydirmaDy = Math.max(-48, Math.min(48, dy * 0.42));
              kaydirmaDx = 0;
            }
            if (e.cancelable) e.preventDefault();
          }
          takipAktif = true;
          kartEl.classList.add("is-tracking");
          hedefHesapla(t.clientX, t.clientY);
          aciBaslat();
        }

        function onDokunBit(e) {
          var t = (e && e.changedTouches && e.changedTouches[0]) ? e.changedTouches[0] : null;
          var uzerinde = dokunKartBasladi || Boolean(e && e.target && e.target.closest && e.target.closest(".nx-secili-cihaz-kart"));
          dokunKartBasladi = false;
          if (uzerinde && t) {
            var dx = t.clientX - downX;
            var dy = t.clientY - downY;
            if (liste.length > 1 && Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.15) {
              suruklendi = true;
              kaydirmaDx = 0;
              kaydirmaDy = 0;
              kaydirmaEksen = "";
              kaydirmaSec(dx > 0 ? 1 : -1);
              onAlandanCik();
              return;
            } else if (Math.abs(dy) >= 44 && Math.abs(dy) > Math.abs(dx) * 1.15) {
              suruklendi = true;
              kaydirmaDx = 0;
              kaydirmaDy = 0;
              kaydirmaEksen = "";
              onAlandanCik();
              dikeyMenuGecis(dy < 0 ? "ust" : "alt");
              return;
            }
          }
          kaydirmaDx = 0;
          kaydirmaDy = 0;
          kaydirmaEksen = "";
          onAlandanCik();
        }

        function onGyroVeri(ev) {
          var d = ev && ev.detail;
          if (!d || d.kaynak !== "gyro" || suruklendi) return;
          takipAktif = true;
          hedefRy = d.nx * 15;
          hedefRx = -d.ny * 15;
          hedefHue = d.hue;
          kartEl.style.setProperty("--h-mouse-x", d.px.toFixed(1) + "%");
          kartEl.style.setProperty("--h-mouse-y", d.py.toFixed(1) + "%");
          kartEl.classList.add("is-tracking");
          if (ipucuEl && ipucuEl.getAttribute("data-gyro-bildirildi") !== "1") {
            ipucuEl.setAttribute("data-gyro-bildirildi", "1");
            ipucuEl.textContent = ipucuMetni(true);
          }
          aciBaslat();
        }

        kartEl.addEventListener("dragstart", function (e) { e.preventDefault(); });
        kartEl.addEventListener("mousedown", onFareBasla);
        global.addEventListener("mouseup", onFareBirak);
        host.addEventListener("mousemove", onFareHareket);
        host.addEventListener("mouseleave", onAlandanCik);
        global.addEventListener("nx-holo-gyro", onGyroVeri);
        alan.addEventListener("touchstart", onDokunBasla, { passive: true });
        alan.addEventListener("touchmove", onDokunSurukle, { passive: false });
        alan.addEventListener("touchend", onDokunBit, { passive: true });
        alan.addEventListener("touchcancel", onDokunBit, { passive: true });
        serit.addEventListener("touchstart", onDokunBasla, { passive: true });
        serit.addEventListener("touchmove", onDokunSurukle, { passive: true });
        serit.addEventListener("touchend", onDokunBit, { passive: true });

        kartEl.addEventListener("click", function () {
          if (suruklendi) {
            suruklendi = false;
            return;
          }
          var idx = seciliIdx >= 0 ? seciliIdx : 0;
          if (liste[idx]) acAktifOge(liste[idx], idx);
        });
        kartEl.addEventListener("keydown", function (ev) {
          if (ev.key === "Enter" || ev.key === " ") {
            ev.preventDefault();
            var idx = seciliIdx >= 0 ? seciliIdx : 0;
            if (liste[idx]) acAktifOge(liste[idx], idx);
          } else if (ev.key === "ArrowRight") {
            ev.preventDefault();
            kaydirmaSec(1);
          } else if (ev.key === "ArrowLeft") {
            ev.preventDefault();
            kaydirmaSec(-1);
          } else if (ev.key === "ArrowUp") {
            ev.preventDefault();
            dikeyMenuGecis("alt");
          } else if (ev.key === "ArrowDown") {
            ev.preventDefault();
            dikeyMenuGecis("ust");
          }
        });

        kartTemizleFn = function () {
          global.clearInterval(desenTimer);
          if (swipTimer) global.clearTimeout(swipTimer);
          if (aciRaf) global.cancelAnimationFrame(aciRaf);
          kartEl.removeEventListener("mousedown", onFareBasla);
          global.removeEventListener("mouseup", onFareBirak);
          host.removeEventListener("mousemove", onFareHareket);
          host.removeEventListener("mouseleave", onAlandanCik);
          global.removeEventListener("nx-holo-gyro", onGyroVeri);
        };
      }
    }

    if (!host._nxFavDinleyiciBagli) {
      host._nxFavDinleyiciBagli = true;
      global.addEventListener("nx-favoriler-degisti", function () {
        var b = aktifBaglamBul();
        if (b.favoriOge) ciz();
      });
    }

    ciz();

    return {
      ciz: ciz,
      geri: function () {
        if (yolYigini.length > 0) {
          var geriCikan = yolYigini.pop();
          if (geriCikan !== undefined) ileriYigini.push(geriCikan);
          durumYaz(yolYigini, "");
          ciz();
        }
      },
      ileri: function () {
        if (ileriYigini.length > 0) {
          var sonraki = ileriYigini.pop();
          if (sonraki !== undefined) {
            yolYigini.push(sonraki);
            durumYaz(yolYigini, "");
            ciz();
          }
        }
      },
      aktif: function () { return seciliIdx >= 0 ? aktifListeRef[seciliIdx] : null; }
    };
  }

  global.NexTRSimgeSecici = { bagla: bagla };
})(window);
