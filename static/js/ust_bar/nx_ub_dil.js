/* NexTR Üst Bar — 24 Dil & DOM Çeviri Alt Modülü (nx_ub_dil.js) */
(function (global) {
  "use strict";

  function _core() { return global._nxUbCore || null; }
  function cerezOku(ad) {
    var c = _core();
    if (c && typeof c.cerezOku === "function") return c.cerezOku(ad);
    try {
      var p = String(document.cookie || "").split(";"), ar = ad + "=";
      for (var i = 0; i < p.length; i++) {
        var s = p[i].replace(/^\s+/, "");
        if (s.indexOf(ar) === 0) return decodeURIComponent(s.slice(ar.length));
      }
    } catch (_) {}
    return null;
  }
  function cerezYaz(ad, deger) {
    var c = _core();
    if (c && typeof c.cerezYaz === "function") return c.cerezYaz(ad, deger);
    try { document.cookie = ad + "=" + encodeURIComponent(String(deger)) + "; path=/; max-age=31536000; SameSite=Lax"; } catch (_) {}
  }
  function seciliBtnEtiket(btn) {
    var c = _core();
    if (c && typeof c.seciliBtnEtiket === "function") return c.seciliBtnEtiket(btn);
    if (!btn) return "";
    var dl = btn.getAttribute("data-label");
    if (dl) return dl;
    var sp = btn.querySelector("span:last-child");
    return sp ? sp.textContent.trim() : btn.textContent.trim();
  }
  function temaButonunuGuncelle() {
    var c = _core();
    if (c && typeof c.temaButonunuGuncelle === "function") c.temaButonunuGuncelle();
  }
  function ttsSunucuAdresi() {
    var c = _core();
    if (c && typeof c.ttsSunucuAdresi === "function") return c.ttsSunucuAdresi();
    return "http://127.0.0.1:5055";
  }
  function fetchZamanAsimli(url, initOpts, ms) {
    var c = _core();
    if (c && typeof c.fetchZamanAsimli === "function") return c.fetchZamanAsimli(url, initOpts, ms);
    return global.fetch(url, initOpts || {});
  }

  var DIL_ANAHTAR = "nx_dil";
  var SUD_DIL_ANAHTAR = "sudeloji_lang";
  var GECERLI_DILLER = [
    "tr", "en", "de", "fr", "es", "ar", "ru", "zh-CN", "ja", "ko",
    "it", "pt", "nl", "pl", "az", "fa", "uk", "el", "sv", "hi",
    "id", "vi", "ro", "bg"
  ];
  var RTL_DILLER = ["ar", "fa"];
  var LOCALE_BCP47 = {
    "tr": "tr-TR", "en": "en-US", "de": "de-DE", "fr": "fr-FR", "es": "es-ES",
    "ar": "ar-SA", "ru": "ru-RU", "zh-CN": "zh-CN", "ja": "ja-JP", "ko": "ko-KR",
    "it": "it-IT", "pt": "pt-BR", "nl": "nl-NL", "pl": "pl-PL", "az": "az-AZ",
    "fa": "fa-IR", "uk": "uk-UA", "el": "el-GR", "sv": "sv-SE", "hi": "hi-IN",
    "id": "id-ID", "vi": "vi-VN", "ro": "ro-RO", "bg": "bg-BG"
  };

  var DIL_SOZLUK = {
    "Geri": "Back",
    "İleri": "Forward",
    "Ana": "Home",
    "Ana Sayfa": "Home",
    "Tam Ekran": "Fullscreen",
    "Küçült": "Exit Full",
    "Tam Ekran Modu": "Fullscreen Mode",
    "Kapalı (Bildirimsiz)": "Off (No Prompt)",
    "Açık (Manuel)": "On (Manual)",
    "İndir": "Install",
    "Favori": "Fav",
    "Favoriler": "Favorites",
    "Sohbet": "Chat",
    "Ses": "Voice",
    "Mik": "Mic",
    "Yardım": "Help",
    "Ayarlar": "Settings",
    "Site Ayarları": "Site Settings",
    "Site Ayarları, Tema & Dokunsal Kontrol": "Site Settings, Theme & Tactile Control",
    "Kasa Ayarları": "Ledger Settings",
    "Maestro AI": "Maestro AI",
    "Maestro AI & Ses": "Maestro AI & Voice",
    "Konuşan Maestro AI & Ses Ayarları": "Speaking Maestro AI & Voice Settings",
    "Diller": "Languages",
    "Diller (24 Dil Seçimi)": "Languages (24 Languages)",
    "24 dil bayraklı grup seçimi": "24-language flag group selector",
    "Donanım": "Hardware",
    "İşitsel": "Audio",
    "Üslup": "Style",
    "Görsel": "Visual",
    "Profil": "Profile",
    "Kayıt & Drive": "Save & Drive",
    "KVKK": "Privacy",
    "Karanlık": "Dark",
    "Aydınlık": "Light",
    "Renkli": "Color",
    "Dokulu": "Textured",
    "Açıklama": "Guide",
    "Geri Al": "Undo",
    "Düzenle": "Edit",
    "Sil": "Delete",
    "Projeler": "Projects",
    "Arayüz Teması": "Interface Theme",
    "Görünüm ve Tema": "Appearance & Theme",
    "Konuşan Çizgi": "Voice Meter",
    "Osiloskop": "Oscilloscope",
    "VU-Metre": "VU Meter",
    "Kapalı": "Off",
    "Açık": "On",
    "Çıkış": "Exit",
    "Giriş": "Sign In",
    "Admin": "Admin",
    "Üye Girişi": "Sign In",
    "Yeni Üye": "New Member",
    "Sıfırla": "Reset",
    "Test": "Test",
    "Kim Konuşuyor": "Who Speaks",
    "Konuşmacı Profili": "Voice Profile",
    "API Anahtarları": "API Keys",
    "Kullanıcı API Anahtarları (Yalnızca Bu Tarayıcıda)": "User API Keys (Browser Only)",
    "Anahtar Sil": "Clear Keys",
    "Çıkış Dinle": "Listen Output",
    "Dinliyor": "Listening",
    "Otomatik": "Automatic",
    "Yerel": "Local",
    "SPL VU-Metre": "SPL VU Meter",
    "Cihaz Sesleri": "Device Voices",
    "Tik Test": "Tick Test",
    "Portal Ayarları, Lokal Adres & Google Drive": "Portal Settings, Local URL & Google Drive",
    "Ayarlar, Tema & Dokunsal Kontrol": "Settings, Theme & Tactile Engine",
    "Arayüz Teması (Varsayılan: Aydınlık)": "UI Theme (Default: Light)",
    "Arayüz Teması (Tüm Sayfalar)": "UI Theme (All Pages)",
    "Görünüm ve Tema (Ayarlar)": "Appearance & Theme (Settings)",
    "Konuşan Çizgi Görünümü": "Voice Wave Style",
    "Dil (TR / EN)": "Language (TR / EN)",
    "Dil / Language": "Language (TR / EN)",
    "Ayarları Kaydet": "Save Settings",
    "Ayarlar Ekranı": "Settings View",
    "Cihaz Ayarları": "Device Settings",
    "Grafik Ekranı": "Chart View",
    "Kontrol Ekranı": "Control Panel",
    "Ölçümü Kaydet": "Save Measurement",
    "Eşiği İşaretle": "Mark Threshold",
    "Temizle": "Clear",
    "Açıklama": "Guide",
    "Kontrol": "Control",
    "İşaretle": "Mark",
    "Yenile": "Reset",
    "Grafik": "Chart",
    "Baz": "Base",
    "Cihaz Tanımı": "Device Definition",
    "Ne Amaçlandığı": "Clinical Purpose",
    "Bu Kontrol ile Ne Nasıl Yapılır": "How to Use This Control",
    "Klinik Açıklama": "Clinical Guide",
    "Klinik Rehber": "Clinical Guide",
    "Python Köprüsü Aktif": "Python Bridge Online",
    "Çevrimdışı Önizleme": "Offline Preview",
    "Sözleşmeler & KVKK": "Agreements & Privacy",
    "Satış & Lisanslama": "Sales & Licensing",
    "Üye & Rol Sayfaları": "Member & Role Profiles",
    "Kasa Defteri": "Cash Ledger",
    "Hesap Hareketleri": "Ledger Entries",
    "İstatistik ve Analiz": "Statistics & Analytics",
    "Ayarlar, Lisans & Google Drive": "Settings, License & Drive"
  };

  var dilPaketleri = {};
  var dilPaketIstekleri = {};
  var dilCeviriOnbellek = {};
  try {
    dilCeviriOnbellek = JSON.parse(global.localStorage.getItem("nx_i18n_cache_v1") || "{}") || {};
  } catch (_) { dilCeviriOnbellek = {}; }
  var origTextMap = typeof WeakMap === "function" ? new WeakMap() : null;
  var origAttrMap = typeof WeakMap === "function" ? new WeakMap() : null;
  var dilGozlemci = null;
  var dilGozlemZaman = null;

  function dilBcp47Bul(kod) {
    var k = dilGecerliKod(kod);
    return LOCALE_BCP47[k] || "tr-TR";
  }


  function dilGecerliKod(kod) {
    var s = String(kod || "").trim();
    if (!s) return "tr";
    for (var i = 0; i < GECERLI_DILLER.length; i++) {
      if (GECERLI_DILLER[i].toLowerCase() === s.toLowerCase()) return GECERLI_DILLER[i];
    }
    return "tr";
  }


  function dilOku() {
    try {
      var ck = cerezOku(DIL_ANAHTAR);
      if (ck) return dilGecerliKod(ck);
      var v = global.localStorage.getItem(DIL_ANAHTAR) || global.localStorage.getItem(SUD_DIL_ANAHTAR);
      return dilGecerliKod(v);
    } catch (_) {
      return "tr";
    }
  }

  function dilSecicileriSenkronla(aktifDil) {
    var seciciler = document.querySelectorAll("[data-nx-dil-secici]");
    for (var i = 0; i < seciciler.length; i++) {
      var el = seciciler[i];
      el.setAttribute("data-value", aktifDil);
      var kutu = el.closest ? el.closest(".nx-ac-ctrl-kutu") : null;
      var lbl = kutu ? kutu.querySelector("[data-opt-lbl]") : el.querySelector(":scope > .nx-gs-trigger > .nx-gs-label");
      var hidden = el.querySelector(':scope > input[type="hidden"]');
      var opts = el.querySelectorAll(".nx-gs-opt, .nx-ac-freq-btn[data-value], .nx-opt-ico-btn[data-value], .nx-flag-btn[data-value]");
      var seciliMetin = "";
      for (var j = 0; j < opts.length; j++) {
        var esit = String(opts[j].getAttribute("data-value") || "").toLowerCase() === String(aktifDil).toLowerCase();
        opts[j].classList.toggle("is-selected", esit);
        opts[j].classList.toggle("is-active", esit);
        if (esit) {
          opts[j].setAttribute("data-selected", "1");
          opts[j].setAttribute("aria-selected", "true");
          opts[j].setAttribute("aria-pressed", "true");
          seciliMetin = seciliBtnEtiket(opts[j]);
        } else {
          opts[j].removeAttribute("data-selected");
          opts[j].setAttribute("aria-selected", "false");
          opts[j].setAttribute("aria-pressed", "false");
        }
      }
      if (lbl && seciliMetin) lbl.textContent = seciliMetin;
      if (hidden) hidden.value = aktifDil;
      try { if (el.value !== aktifDil) el.value = aktifDil; } catch (_) {}
    }
  }

  function dilCeviriOnbellekKaydet() {
    try {
      var keys = Object.keys(dilCeviriOnbellek);
      if (keys.length > 1800) {
        var trimmed = {};
        keys.slice(keys.length - 1200).forEach(function (k) { trimmed[k] = dilCeviriOnbellek[k]; });
        dilCeviriOnbellek = trimmed;
      }
      global.localStorage.setItem("nx_i18n_cache_v1", JSON.stringify(dilCeviriOnbellek));
    } catch (_) {}
  }

  function dilPaketiYukle(kod) {
    var k = dilGecerliKod(kod);
    if (dilPaketleri[k]) return Promise.resolve(dilPaketleri[k]);
    if (dilPaketIstekleri[k]) return dilPaketIstekleri[k];

    var adaylar = ["/static/i18n/" + encodeURIComponent(k) + "/pack.json"];
    if (String(location.pathname || "").indexOf("/ayarlar/") !== -1) {
      adaylar.push("../../static/i18n/" + encodeURIComponent(k) + "/pack.json");
    }
    try {
      var apiTaban = ttsSunucuAdresi();
      if (apiTaban) {
        adaylar.push(apiTaban + "/api/i18n/pack/" + encodeURIComponent(k));
      }
    } catch (_) {}

    function dene(idx) {
      if (idx >= adaylar.length || typeof global.fetch !== "function") {
        var bos = { code: k, strings: {}, rtl: RTL_DILLER.indexOf(k) !== -1 };
        dilPaketleri[k] = bos;
        return Promise.resolve(bos);
      }
      return global.fetch(adaylar[idx]).then(function (r) {
        if (!r || !r.ok) throw new Error("pack_http");
        return r.json();
      }).then(function (pk) {
        var hazir = (pk && typeof pk === "object") ? pk : { code: k, strings: {} };
        hazir.strings = hazir.strings || {};
        hazir._normMap = null;
        dilPaketleri[k] = hazir;
        return hazir;
      }).catch(function () {
        return dene(idx + 1);
      });
    }

    dilPaketIstekleri[k] = dene(0).then(function (pk) {
      delete dilPaketIstekleri[k];
      return pk;
    }, function () {
      delete dilPaketIstekleri[k];
      return { code: k, strings: {}, rtl: RTL_DILLER.indexOf(k) !== -1 };
    });
    return dilPaketIstekleri[k];
  }

  function paketStringBul(pk, metin) {
    if (!pk || !pk.strings || !metin) return "";
    var s = pk.strings;
    if (s[metin]) return s[metin];
    if (!pk._normMap) {
      pk._normMap = {};
      var keys = Object.keys(s);
      for (var i = 0; i < keys.length; i++) {
        var nk = String(keys[i]).replace(/\s+/g, " ").trim().toLowerCase();
        if (nk && !pk._normMap[nk]) pk._normMap[nk] = s[keys[i]];
      }
    }
    var nMetin = String(metin).replace(/\s+/g, " ").trim().toLowerCase();
    return pk._normMap[nMetin] || "";
  }

  function ceviriSozluktenBul(pk, metin, lang) {
    var temiz = String(metin || "").replace(/\s+/g, " ").trim();
    if (!temiz || lang === "tr") return temiz;
    if (pk) {
      var ps = paketStringBul(pk, temiz);
      if (ps) return ps;
    }
    if (lang === "en" && DIL_SOZLUK[temiz]) return DIL_SOZLUK[temiz];
    var onb = dilCeviriOnbellek[lang + "::" + temiz];
    if (onb) return onb;
    return "";
  }

  function cevirimIciMetinCevir(metin, lang) {
    var temiz = String(metin || "").replace(/\s+/g, " ").trim();
    if (!temiz || lang === "tr" || typeof global.fetch !== "function") return Promise.resolve(temiz);
    if (typeof navigator !== "undefined" && navigator.onLine === false) return Promise.resolve(temiz);
    var cacheKey = lang + "::" + temiz;
    if (dilCeviriOnbellek[cacheKey]) return Promise.resolve(dilCeviriOnbellek[cacheKey]);
    var ctrl = typeof global.AbortController === "function" ? new global.AbortController() : null;
    var tid = ctrl ? global.setTimeout(function () { try { ctrl.abort(); } catch (_) {} }, 2500) : null;
    var url = "https://translate.googleapis.com/translate_a/single?client=gtx&sl=tr&tl=" + encodeURIComponent(lang) + "&dt=t&q=" + encodeURIComponent(temiz.slice(0, 800));
    return global.fetch(url, { signal: ctrl ? ctrl.signal : undefined }).then(function (r) {
      if (tid) global.clearTimeout(tid);
      if (!r || !r.ok) return temiz;
      return r.json();
    }).then(function (gd) {
      if (Array.isArray(gd && gd[0])) {
        var tr = gd[0].map(function (seg) { return Array.isArray(seg) ? (seg[0] || "") : ""; }).join("").trim();
        if (tr && tr !== temiz) {
          dilCeviriOnbellek[cacheKey] = tr;
          dilCeviriOnbellekKaydet();
          return tr;
        }
      }
      return temiz;
    }).catch(function () {
      if (tid) global.clearTimeout(tid);
      return temiz;
    });
  }

  function metinCevir(metin, hedefDil) {
    var lang = dilGecerliKod(hedefDil || dilOku());
    var temiz = String(metin || "").replace(/\s+/g, " ").trim();
    if (!temiz || lang === "tr") return Promise.resolve(temiz);
    return dilPaketiYukle(lang).then(function (pk) {
      var h = ceviriSozluktenBul(pk, temiz, lang);
      if (h) return h;
      return cevirimIciMetinCevir(temiz, lang);
    });
  }

  function cevrilebilirMetinMi(t) {
    var s = String(t || "").replace(/\s+/g, " ").trim();
    if (!s || s.length < 2) return false;
    if (/^[\d\s.,:%+\-–—\/()\[\]{}·•→←★☆✓⏳<>°]+$/.test(s)) return false;
    if (/^(https?:\/\/|VK-\d)/i.test(s)) return false;
    return true;
  }

  function nodeHaricMi(el) {
    if (!el || !el.closest) return false;
    if (el.closest("[data-no-i18n='1'], script, style, code, noscript, svg, canvas, textarea")) return true;
    return false;
  }

  function gozlemciKur() {
    if (dilGozlemci || typeof global.MutationObserver !== "function" || !document.body) return;
    dilGozlemci = new global.MutationObserver(function () {
      if (dilOku() === "tr") return;
      if (dilGozlemZaman) clearTimeout(dilGozlemZaman);
      dilGozlemZaman = setTimeout(function () {
        var k = dilOku();
        if (k !== "tr") sayfayiCevir(k, true);
      }, 150);
    });
    dilGozlemci.observe(document.body, { childList: true, subtree: true });
  }

  function sayfayiCevir(kod, sessizOlay) {
    var lang = dilGecerliKod(kod);
    if (document.documentElement) {
      document.documentElement.setAttribute("lang", lang);
      document.documentElement.setAttribute("dir", RTL_DILLER.indexOf(lang) !== -1 ? "rtl" : "ltr");
    }

    var textNodes = [];
    if (document.body && typeof document.createTreeWalker === "function") {
      var walker = document.createTreeWalker(document.body, 4 /* NodeFilter.SHOW_TEXT */, null, false);
      var node;
      while ((node = walker.nextNode())) {
        var par = node.parentElement;
        if (!par || nodeHaricMi(par)) continue;
        var ham = node.nodeValue || "";
        var temiz = ham.replace(/\s+/g, " ").trim();
        if (!cevrilebilirMetinMi(temiz)) continue;
        if (origTextMap && !origTextMap.has(node)) {
          origTextMap.set(node, ham);
        }
        textNodes.push(node);
      }
    }

    var attrElems = [];
    var attrAdaylar = document.querySelectorAll("[title], [placeholder], [aria-label]");
    for (var ai = 0; ai < attrAdaylar.length; ai++) {
      var ael = attrAdaylar[ai];
      if (nodeHaricMi(ael)) continue;
      if (origAttrMap && !origAttrMap.has(ael)) {
        origAttrMap.set(ael, {
          title: ael.getAttribute("title"),
          placeholder: ael.getAttribute("placeholder"),
          ariaLabel: ael.getAttribute("aria-label")
        });
      }
      attrElems.push(ael);
    }

    if (lang === "tr") {
      for (var ti = 0; ti < textNodes.length; ti++) {
        var tn = textNodes[ti];
        if (origTextMap && origTextMap.has(tn)) tn.nodeValue = origTextMap.get(tn);
      }
      for (var aj = 0; aj < attrElems.length; aj++) {
        var ae = attrElems[aj];
        if (origAttrMap && origAttrMap.has(ae)) {
          var oa = origAttrMap.get(ae);
          if (oa.title !== null) ae.setAttribute("title", oa.title);
          if (oa.placeholder !== null) ae.setAttribute("placeholder", oa.placeholder);
          if (oa.ariaLabel !== null) ae.setAttribute("aria-label", oa.ariaLabel);
        }
      }
      temaButonunuGuncelle();
      if (!sessizOlay) {
        try {
          global.dispatchEvent(new CustomEvent("nx-dil-degisti", { detail: { dil: "tr", rtl: false, durum: "hazir", paketSayi: 0, cevrilenSayi: 0 } }));
        } catch (_) {}
      }
      return Promise.resolve({ dil: "tr", paketSayi: 0, cevrilenSayi: 0 });
    }

    gozlemciKur();

    return dilPaketiYukle(lang).then(function (pk) {
      if (dilOku() !== lang) return null;
      var cevrilenSayi = 0;
      var eksikler = [];
      var eksikHarita = {};

      for (var ti = 0; ti < textNodes.length; ti++) {
        var tn = textNodes[ti];
        var origHam = (origTextMap && origTextMap.has(tn)) ? origTextMap.get(tn) : tn.nodeValue;
        var temiz = String(origHam || "").replace(/\s+/g, " ").trim();
        var ceviri = ceviriSozluktenBul(pk, temiz, lang);
        if (ceviri) {
          var basBos = (origHam.match(/^\s*/) || [""])[0];
          var sonBos = (origHam.match(/\s*$/) || [""])[0];
          tn.nodeValue = basBos + ceviri + sonBos;
          cevrilenSayi++;
        } else if (!eksikHarita[temiz] && eksikler.length < 40) {
          eksikHarita[temiz] = [];
          eksikler.push(temiz);
        }
        if (!ceviri && eksikHarita[temiz]) {
          eksikHarita[temiz].push(tn);
        }
      }

      for (var aj = 0; aj < attrElems.length; aj++) {
        var ae = attrElems[aj];
        var oa = (origAttrMap && origAttrMap.has(ae)) ? origAttrMap.get(ae) : null;
        if (!oa) continue;
        if (oa.title && ceviriSozluktenBul(pk, oa.title, lang)) ae.setAttribute("title", ceviriSozluktenBul(pk, oa.title, lang));
        if (oa.placeholder && ceviriSozluktenBul(pk, oa.placeholder, lang)) ae.setAttribute("placeholder", ceviriSozluktenBul(pk, oa.placeholder, lang));
        if (oa.ariaLabel && ceviriSozluktenBul(pk, oa.ariaLabel, lang)) ae.setAttribute("aria-label", ceviriSozluktenBul(pk, oa.ariaLabel, lang));
      }

      temaButonunuGuncelle();
      var paketSayi = pk && pk.strings ? Object.keys(pk.strings).length : 0;

      if (eksikler.length > 0 && typeof navigator !== "undefined" && navigator.onLine !== false) {
        var backendUrl = "";
        try { backendUrl = ttsSunucuAdresi(); } catch (_) {}
        var backendCeviriPromise = (backendUrl && typeof global.fetch === "function")
          ? fetchZamanAsimli(backendUrl + "/api/translate/batch", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ target_lang: lang, source_lang: "tr", texts: eksikler.slice(0, 80) })
            }, 6500).then(function (r) {
              if (!r || !r.ok) return null;
              return r.json();
            }).then(function (d) {
              if (!d || !d.translations) return false;
              var ceviriler = d.translations;
              for (var bk in ceviriler) {
                if (!Object.prototype.hasOwnProperty.call(ceviriler, bk)) continue;
                var bv = String(ceviriler[bk] || "").trim();
                if (!bv || bv === bk) continue;
                dilCeviriOnbellek[lang + "::" + bk] = bv;
                if (pk && pk.strings) {
                  pk.strings[bk] = bv;
                  pk._normMap = null;
                }
                var hedeflerB = eksikHarita[bk] || [];
                for (var bi = 0; bi < hedeflerB.length; bi++) {
                  if (dilOku() !== lang) break;
                  var bOrig = (origTextMap && origTextMap.has(hedeflerB[bi])) ? origTextMap.get(hedeflerB[bi]) : hedeflerB[bi].nodeValue;
                  var bBas = (bOrig.match(/^\s*/) || [""])[0];
                  var bSon = (bOrig.match(/\s*$/) || [""])[0];
                  hedeflerB[bi].nodeValue = bBas + bv + bSon;
                  cevrilenSayi++;
                }
              }
              dilCeviriOnbellekKaydet();
              return true;
            }).catch(function () { return false; })
          : Promise.resolve(false);

        return backendCeviriPromise.then(function (backendOk) {
          if (backendOk) {
            if (dilOku() === lang && !sessizOlay) {
              try {
                global.dispatchEvent(new CustomEvent("nx-dil-degisti", { detail: { dil: lang, rtl: RTL_DILLER.indexOf(lang) !== -1, durum: "hazir", paketSayi: paketSayi, cevrilenSayi: cevrilenSayi } }));
              } catch (_) {}
            }
            return { dil: lang, paketSayi: paketSayi, cevrilenSayi: cevrilenSayi };
          }
          var gruplar = [];
          for (var gi = 0; gi < eksikler.length; gi += 12) {
            gruplar.push(eksikler.slice(gi, gi + 12));
          }
          return Promise.all(gruplar.map(function (grp) {
            var birlesik = grp.join("\n");
            return cevirimIciMetinCevir(birlesik, lang).then(function (cevBirlesik) {
              var satirlar = String(cevBirlesik || "").split("\n");
              if (satirlar.length === grp.length) {
                for (var k = 0; k < grp.length; k++) {
                  var kSrc = grp[k];
                  var kTr = String(satirlar[k] || "").trim();
                  if (kTr && kTr !== kSrc) {
                    dilCeviriOnbellek[lang + "::" + kSrc] = kTr;
                    var hedefler = eksikHarita[kSrc] || [];
                    for (var hi = 0; hi < hedefler.length; hi++) {
                      if (dilOku() !== lang) break;
                      var hOrig = (origTextMap && origTextMap.has(hedefler[hi])) ? origTextMap.get(hedefler[hi]) : hedefler[hi].nodeValue;
                      var bB = (hOrig.match(/^\s*/) || [""])[0];
                      var sB = (hOrig.match(/\s*$/) || [""])[0];
                      hedefler[hi].nodeValue = bB + kTr + sB;
                      cevrilenSayi++;
                    }
                  }
                }
                dilCeviriOnbellekKaydet();
              }
            });
          })).then(function () {
            if (dilOku() === lang && !sessizOlay) {
              try {
                global.dispatchEvent(new CustomEvent("nx-dil-degisti", { detail: { dil: lang, rtl: RTL_DILLER.indexOf(lang) !== -1, durum: "hazir", paketSayi: paketSayi, cevrilenSayi: cevrilenSayi } }));
              } catch (_) {}
            }
            return { dil: lang, paketSayi: paketSayi, cevrilenSayi: cevrilenSayi };
          });
        });
      }

      if (!sessizOlay) {
        try {
          global.dispatchEvent(new CustomEvent("nx-dil-degisti", { detail: { dil: lang, rtl: RTL_DILLER.indexOf(lang) !== -1, durum: "hazir", paketSayi: paketSayi, cevrilenSayi: cevrilenSayi } }));
        } catch (_) {}
      }
      return { dil: lang, paketSayi: paketSayi, cevrilenSayi: cevrilenSayi };
    });
  }

  function dilCevirSayfayi(kod) {
    return sayfayiCevir(kod, true);
  }

  function dilMenuleriKapat(haric) {
    var seciciler = document.querySelectorAll("[data-nx-dil-secici].is-open");
    for (var i = 0; i < seciciler.length; i++) {
      var s = seciciler[i];
      if (s !== haric) {
        s.classList.remove("is-open");
        var t = s.querySelector(":scope > .nx-gs-trigger");
        if (t) t.setAttribute("aria-expanded", "false");
      }
    }
  }

  function dilAyarla(kod) {
    var hedef = dilGecerliKod(kod);
    try {
      global.localStorage.setItem(DIL_ANAHTAR, hedef);
      global.localStorage.setItem(SUD_DIL_ANAHTAR, hedef);
    } catch (_) {}
    cerezYaz(DIL_ANAHTAR, hedef);
    dilSecicileriSenkronla(hedef);
    try {
      global.dispatchEvent(new CustomEvent("nx-dil-yukleniyor", { detail: { dil: hedef, rtl: RTL_DILLER.indexOf(hedef) !== -1 } }));
    } catch (_) {}
    if (global.SudI18nOnline && typeof global.SudI18nOnline.setLang === "function") {
      try { global.SudI18nOnline.setLang(hedef); } catch (_) {}
    }
    sayfayiCevir(hedef, false);
    if (hedef !== "tr" && typeof global.fetch === "function") {
      try {
        var prepBase = ttsSunucuAdresi();
        if (prepBase) {
          fetchZamanAsimli(prepBase + "/api/i18n/prepare-bundle", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ lang: hedef, prewarm_tts: true, background_tts: true, max_tts: 6 })
          }, 5000).catch(function () {});
        }
      } catch (_) {}
    }
    return hedef;
  }

  function dilSecicileriBagla() {
    var aktif = dilOku();
    var seciciler = document.querySelectorAll("[data-nx-dil-secici]");
    for (var i = 0; i < seciciler.length; i++) {
      (function (el) {
        if (el.getAttribute("data-nx-dil-bagli") === "1") return;
        el.setAttribute("data-nx-dil-bagli", "1");
        var trig = el.querySelector(":scope > .nx-gs-trigger");
        var menu = el.querySelector(":scope > .nx-gs-menu");
        if (trig) {
          trig.addEventListener("click", function (ev) {
            ev.stopPropagation();
            var acik = el.classList.contains("is-open");
            dilMenuleriKapat(acik ? null : el);
            el.classList.toggle("is-open", !acik);
            trig.setAttribute("aria-expanded", !acik ? "true" : "false");
          });
        }
        if (menu) {
          menu.addEventListener("click", function (ev) {
            var opt = ev.target && ev.target.closest ? ev.target.closest(".nx-gs-opt") : null;
            if (!opt) return;
            ev.stopPropagation();
            el.classList.remove("is-open");
            if (trig) trig.setAttribute("aria-expanded", "false");
            dilAyarla(opt.getAttribute("data-value") || "tr");
          });
        }
        var freqBtns = el.querySelectorAll(".nx-ac-freq-btn[data-value], .nx-opt-ico-btn[data-value], .nx-flag-btn[data-value]");
        for (var fb = 0; fb < freqBtns.length; fb++) {
          (function (btn) {
            btn.addEventListener("click", function () {
              dilAyarla(btn.getAttribute("data-value") || "tr");
              if (global.NexTRTactile && typeof global.NexTRTactile.tick === "function") {
                try { global.NexTRTactile.tick(0, 0.8); } catch (_) {}
              }
            });
          })(freqBtns[fb]);
        }
        el.addEventListener("change", function () {
          var opt = el.querySelector(".nx-gs-opt.is-selected, .nx-ac-freq-btn.is-active, .nx-opt-ico-btn.is-active, .nx-flag-btn.is-active");
          var v = (opt && opt.getAttribute("data-value")) || el.value || el.getAttribute("data-value") || "tr";
          dilAyarla(v);
        });
      })(seciciler[i]);
    }
    if (!global.__nxDilDisTikHazir && seciciler.length > 0) {
      global.__nxDilDisTikHazir = true;
      document.addEventListener("click", function () { dilMenuleriKapat(null); });
      document.addEventListener("keydown", function (ev) { if (ev.key === "Escape") dilMenuleriKapat(null); });
    }
    dilSecicileriSenkronla(aktif);
    dilCevirSayfayi(aktif);
  }


  var apiDil = {
    oku: dilOku,
    uygula: dilAyarla,
    dilPaketiYukle: dilPaketiYukle,
    sayfayiCevir: sayfayiCevir,
    metinCevir: metinCevir,
    bcp47Bul: dilBcp47Bul,
    bagla: dilSecicileriBagla
  };
  global.NexTRDil = apiDil;
  global._nxUbDil = {
    DIL_ANAHTAR: DIL_ANAHTAR,
    SUD_DIL_ANAHTAR: SUD_DIL_ANAHTAR,
    GECERLI_DILLER: GECERLI_DILLER,
    RTL_DILLER: RTL_DILLER,
    LOCALE_BCP47: LOCALE_BCP47,
    DIL_SOZLUK: DIL_SOZLUK,
    dilGecerliKod: dilGecerliKod,
    dilBcp47Bul: dilBcp47Bul,
    dilOku: dilOku,
    dilAyarla: dilAyarla,
    dilPaketiYukle: dilPaketiYukle,
    sayfayiCevir: sayfayiCevir,
    metinCevir: metinCevir,
    dilSecicileriBagla: dilSecicileriBagla,
    dilSecicileriSenkronla: dilSecicileriSenkronla,
    gozlemciKur: gozlemciKur
  };
  if (_core() && typeof _core()._onDilReady === "function") {
    _core()._onDilReady(global._nxUbDil);
  }
})(window);
