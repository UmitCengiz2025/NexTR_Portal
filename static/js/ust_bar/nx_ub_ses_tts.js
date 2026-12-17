/* NexTR Üst Bar — Çoklu Sağlayıcı TTS, Osiloskop/VU-Metre, Mikrofon & SPL Alt Modülü (nx_ub_ses_tts.js) */
(function (global) {
  "use strict";

  function _core() { return global._nxUbCore || null; }
  function _dil() { return global._nxUbDil || null; }
  function aktifTemaOku() {
    var c = _core();
    if (c && typeof c.aktifTemaOku === "function") return c.aktifTemaOku();
    return (document.documentElement && document.documentElement.getAttribute("data-theme") === "dark") ? "dark" : "light";
  }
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
  function rolBilgisi(id) {
    var c = _core();
    if (c && typeof c.rolBilgisi === "function") return c.rolBilgisi(id);
    return { id: id || "odyolog", ad: "Odyolog" };
  }
  function rolOku() {
    var c = _core();
    if (c && typeof c.rolOku === "function") return c.rolOku();
    try { return global.localStorage.getItem("nx_maestro_rol") || "odyolog"; } catch (_) { return "odyolog"; }
  }
  function sohbetAc(metin) {
    var c = _core();
    if (c && typeof c.sohbetAc === "function") return c.sohbetAc(metin);
    if (global.NexTRUstBar && typeof global.NexTRUstBar.sohbetAc === "function") return global.NexTRUstBar.sohbetAc(metin);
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
  function dilGecerliKod(kod) {
    var d = _dil();
    if (d && typeof d.dilGecerliKod === "function") return d.dilGecerliKod(kod);
    return String(kod || "tr").trim() || "tr";
  }
  function dilBcp47Bul(kod) {
    var d = _dil();
    if (d && typeof d.dilBcp47Bul === "function") return d.dilBcp47Bul(kod);
    return String(kod || "") === "en" ? "en-US" : "tr-TR";
  }
  function dilOku() {
    var d = _dil();
    if (d && typeof d.dilOku === "function") return d.dilOku();
    try { return global.localStorage.getItem("nx_dil") || "tr"; } catch (_) { return "tr"; }
  }
  function dilPaketiYukle(kod) {
    var d = _dil();
    if (d && typeof d.dilPaketiYukle === "function") return d.dilPaketiYukle(kod);
    return Promise.resolve(null);
  }
  function metinCevir(metin, lang) {
    var d = _dil();
    if (d && typeof d.metinCevir === "function") return d.metinCevir(metin, lang);
    return metin;
  }

  var TTS_ANAHTAR = "nx_ai_tts";
  var OTO_YORUM_ANAHTAR = "nx_ai_oto_yorum";
  var USLUP_ANAHTAR = "nx_ai_uslup";
  var SES_KAYNAK_ANAHTAR = "nx_ai_ses_kaynak";

  var KIM_ANAHTAR = "nx_ai_kim";
  var TARAYICI_SES_ANAHTAR = "nx_ai_tarayici_ses";
  var SPL_VU_ANAHTAR = "nx_spl_vu_aktif";
  var API_KEYS_ANAHTAR = "nx_ai_api_keys";
  var OSC_STIL_ANAHTAR = "nx_osc_stil";

  var KIM_PROFILLER = [
    { id: "oto", ad: "Otomatik", cinsiyet: "oto", pitch: 1.00, pitchTekSes: 1.00, rateCarpan: 1.00, idx: 0, yerel: "auto", openai: "nova", gemini: "Kore", elevenlabs: "21m00Tcm4TlvDq8ikWAM", azureEn: "en-US-JennyNeural", azureTr: "tr-TR-EmelNeural", onizleme: "Merhaba, otomatik ses profili etkin." },
    { id: "sude", ad: "Sude · Kadın", cinsiyet: "kadin", pitch: 1.06, pitchTekSes: 1.20, rateCarpan: 1.02, idx: 0, yerel: "emel_klinik", openai: "nova", gemini: "Kore", elevenlabs: "EXAVITQu4vr4xnSDxMaL", azureEn: "en-US-JennyNeural", azureTr: "tr-TR-EmelNeural", onizleme: "Merhaba, ben Sude. Klinik anlatım için hazırım." },
    { id: "umit", ad: "Ümit · Erkek", cinsiyet: "erkek", pitch: 0.90, pitchTekSes: 0.72, rateCarpan: 0.94, idx: 1, yerel: "ahmet_teknik", openai: "onyx", gemini: "Charon", elevenlabs: "TxGEqnHWrfWFTfGW9XjX", azureEn: "en-US-GuyNeural", azureTr: "tr-TR-AhmetNeural", onizleme: "Merhaba, ben Ümit. Teknik değerlendirme için hazırım." },
    { id: "ela", ad: "Ela · Rehber", cinsiyet: "kadin", pitch: 1.14, pitchTekSes: 1.32, rateCarpan: 1.06, idx: 2, yerel: "cocuk_abla", openai: "shimmer", gemini: "Aoede", elevenlabs: "MF3mGyEYCl7XYWbV9V6O", azureEn: "en-US-AriaNeural", azureTr: "tr-TR-EmelNeural", onizleme: "Merhaba, ben Ela. Adım adım rehberlik için yanınızdayım." },
    { id: "odyolog_sude", ad: "Odyolog Sude · Klinik", cinsiyet: "kadin", pitch: 1.02, pitchTekSes: 1.12, rateCarpan: 0.96, idx: 3, yerel: "emel_klinik", openai: "alloy", gemini: "Kore", elevenlabs: "EXAVITQu4vr4xnSDxMaL", azureEn: "en-US-JennyNeural", azureTr: "tr-TR-EmelNeural", onizleme: "Merhaba, ben Odyolog Sude. Klinik değerlendirme ve protokol rehberliği için hazırım." }
  ];
  var GECERLI_KAYNAKLAR = ["oto", "openai", "elevenlabs", "gemini", "azure", "yerel"];

  var KONUSMA_TANIMA = global.SpeechRecognition || global.webkitSpeechRecognition || null;
  var aktifTanima = null;
  var dinliyorMu = false;
  var hariciAnalyser = null;
  var mikAnalyser = null;
  var mikStream = null;
  var splAnalyser = null;
  var splDbCanli = null;
  var splDbZaman = 0;
  var evSplStream = null;
  var evSplCtx = null;
  var evSplAnalyser = null;
  var evSplRaf = 0;
  var cikisAnalyser = null;
  var hariciBarRms = 0;
  var hariciBarZaman = 0;

  function sesKarakterOku() {
    if (global.NexTRUslupMotoru && typeof global.NexTRUslupMotoru.ayarOku === "function") {
      return global.NexTRUslupMotoru.ayarOku().karakter;
    }
    var vars = { sicaklik: 55, canlilik: 55, cilve: 20, perde: 0, saglayiciSes: "" };
    try {
      var r = cerezOku("nx_ses_karakter_cfg") || global.localStorage.getItem("nx_ses_karakter_cfg");
      if (r) {
        var p = JSON.parse(r);
        if (p && typeof p === "object") {
          if (p.sicaklik !== undefined) vars.sicaklik = Number(p.sicaklik);
          if (p.canlilik !== undefined) vars.canlilik = Number(p.canlilik);
          if (p.cilve !== undefined) vars.cilve = Number(p.cilve);
          if (p.perde !== undefined) vars.perde = Number(p.perde);
          if (p.saglayiciSes !== undefined) vars.saglayiciSes = String(p.saglayiciSes || "");
        }
      }
    } catch (_) {}
    return vars;
  }

  function sesKarakterAyarla(parca) {
    if (global.NexTRUslupMotoru && typeof global.NexTRUslupMotoru.ayarYaz === "function") {
      return global.NexTRUslupMotoru.ayarYaz(parca).karakter;
    }
    var m = Object.assign(sesKarakterOku(), parca || {});
    try {
      var j = JSON.stringify(m);
      global.localStorage.setItem("nx_ses_karakter_cfg", j);
      cerezYaz("nx_ses_karakter_cfg", j);
    } catch (_) {}
    return m;
  }

  function barSeviyeBesle(rms) {
    var n = Number(rms);
    hariciBarRms = Number.isFinite(n) ? Math.max(0, Math.min(1, n)) : 0;
    hariciBarZaman = Date.now();
  }
  var cikisStream = null;
  var cikisSource = null;
  var barAudioCtx = null;
  var barTtsAnalyser = null;
  var aktifTtsKaynak = null;
  var aiKonusuyor = false;
  var aiKonusmaBitisMs = 0;
  var AI_YANKI_KORUMA_MS = 2200;
  var ttsIstekNo = 0;

  function konusuyorMu(yankiDahil) {
    if (aiKonusuyor || Boolean(aktifTtsKaynak)) return true;
    try {
      if (global.speechSynthesis && (global.speechSynthesis.speaking || global.speechSynthesis.pending)) {
        return true;
      }
    } catch (_) {}
    try {
      if (global.__nxAiCanliSes && typeof global.__nxAiCanliSes.aktif === "function" && global.__nxAiCanliSes.aktif()) {
        return true;
      }
    } catch (_) {}
    if (yankiDahil !== false && aiKonusmaBitisMs > 0) {
      if ((Date.now() - aiKonusmaBitisMs) < AI_YANKI_KORUMA_MS) return true;
    }
    return false;
  }
  var ttsSunucuDurumu = null;
  var ttsKontrolZamani = 0;
  var ttsKontrolUrl = "";
  var ttsKontrolPromise = null;
  var oscFloatBuf = new Float32Array(512);
  var oscFreqBuf = new Uint8Array(256);
  var VU_SUTUN = 64;
  var vuDegerler = new Float32Array(VU_SUTUN);
  var vuHedefler = new Float32Array(VU_SUTUN);
  var vuTepeler = new Float32Array(VU_SUTUN);
  var vuMerkezSeviye = 0;
  var vuMerkezTepe = 0;

  var rafId = null;
  var bekleyenYorum = "";

  var baslatZamanlayici = null;
  var klikZamanlayici = null;

  function ttsAcikMi() {
    try {
      var ck = cerezOku(TTS_ANAHTAR);
      if (ck === "1" || ck === "0") return ck === "1";
      return global.localStorage.getItem(TTS_ANAHTAR) === "1";
    } catch (_) { return false; }
  }

  function otoYorumAcikMi() {
    try {
      var ck = cerezOku(OTO_YORUM_ANAHTAR);
      if (ck === "1" || ck === "0") return ck !== "0";
      return global.localStorage.getItem(OTO_YORUM_ANAHTAR) !== "0";
    } catch (_) { return true; }
  }

  function otoYorumAyarla(acik) {
    var val = acik ? "1" : "0";
    try { global.localStorage.setItem(OTO_YORUM_ANAHTAR, val); } catch (_) {}
    cerezYaz(OTO_YORUM_ANAHTAR, val);
    return val === "1";
  }

  function uslupOku() {
    try {
      var u = cerezOku(USLUP_ANAHTAR) || global.localStorage.getItem(USLUP_ANAHTAR);
      if (u === "kisa" || u === "egitici" || u === "rehber") return u;
    } catch (_) {}
    return "rehber";
  }

  function uslupAyarla(u) {
    var val = (u === "kisa" || u === "egitici") ? u : "rehber";
    try { global.localStorage.setItem(USLUP_ANAHTAR, val); } catch (_) {}
    cerezYaz(USLUP_ANAHTAR, val);
    return val;
  }

  function sesKaynakOku() {
    try {
      var k = String(cerezOku(SES_KAYNAK_ANAHTAR) || global.localStorage.getItem(SES_KAYNAK_ANAHTAR) || "oto").toLowerCase();
      return GECERLI_KAYNAKLAR.indexOf(k) !== -1 ? k : "oto";
    } catch (_) {
      return "oto";
    }
  }

  function sesKaynakAyarla(k) {
    var ham = String(k || "oto").toLowerCase();
    var val = GECERLI_KAYNAKLAR.indexOf(ham) !== -1 ? ham : "oto";
    try { global.localStorage.setItem(SES_KAYNAK_ANAHTAR, val); } catch (_) {}
    cerezYaz(SES_KAYNAK_ANAHTAR, val);
    return val;
  }

  function kimBilgisi(id) {
    var aranan = String(id || "oto").toLowerCase();
    var eskiHarita = { emel: "sude", ahmet: "umit", abla: "ela", akademi: "odyolog_sude" };
    if (eskiHarita[aranan]) aranan = eskiHarita[aranan];
    for (var i = 0; i < KIM_PROFILLER.length; i++) {
      if (KIM_PROFILLER[i].id === aranan) return KIM_PROFILLER[i];
    }
    return KIM_PROFILLER[0];
  }

  function kimOku() {
    try {
      var k = cerezOku(KIM_ANAHTAR) || global.localStorage.getItem(KIM_ANAHTAR);
      if (k) return kimBilgisi(k).id;
    } catch (_) {}
    return "oto";
  }

  function kimAyarla(id) {
    var kp = kimBilgisi(id);
    try { global.localStorage.setItem(KIM_ANAHTAR, kp.id); } catch (_) {}
    cerezYaz(KIM_ANAHTAR, kp.id);
    return kp.id;
  }

  function tarayiciSesOku() {
    try {
      return String(cerezOku(TARAYICI_SES_ANAHTAR) || global.localStorage.getItem(TARAYICI_SES_ANAHTAR) || "").trim();
    } catch (_) {
      return "";
    }
  }

  function tarayiciSesAyarla(ad) {
    var temiz = String(ad || "").trim();
    try {
      if (temiz) global.localStorage.setItem(TARAYICI_SES_ANAHTAR, temiz);
      else global.localStorage.removeItem(TARAYICI_SES_ANAHTAR);
    } catch (_) {}
    cerezYaz(TARAYICI_SES_ANAHTAR, temiz);
    return temiz;
  }

  function tarayiciSesleriListele(hedefDil) {
    if (!global.speechSynthesis || typeof global.speechSynthesis.getVoices !== "function") return [];
    var sesler = global.speechSynthesis.getVoices() || [];
    if (!sesler.length) return [];
    var bcp = String(dilBcp47Bul(hedefDil || dilOku())).toLowerCase();
    var base = bcp.split("-")[0];
    var cikti = [];
    for (var i = 0; i < sesler.length; i++) {
      var s = sesler[i];
      var l = String(s.lang || "").toLowerCase().replace("_", "-");
      if (l === bcp || l === base || l.indexOf(base + "-") === 0) {
        cikti.push({ name: String(s.name || ""), lang: String(s.lang || ""), localService: Boolean(s.localService), _voice: s });
      }
    }
    return cikti;
  }

  function apiAnahtarlariOku() {
    var bos = { openaiKey: "", elevenlabsKey: "", elevenlabsVoiceId: "", geminiKey: "", azureKey: "", azureRegion: "westeurope" };
    try {
      var ham = global.localStorage.getItem(API_KEYS_ANAHTAR);
      if (!ham) return bos;
      var p = JSON.parse(ham);
      if (!p || typeof p !== "object") return bos;
      return {
        openaiKey: String(p.openaiKey || "").trim(),
        elevenlabsKey: String(p.elevenlabsKey || "").trim(),
        elevenlabsVoiceId: String(p.elevenlabsVoiceId || "").trim(),
        geminiKey: String(p.geminiKey || "").trim(),
        azureKey: String(p.azureKey || "").trim(),
        azureRegion: String(p.azureRegion || "westeurope").trim() || "westeurope"
      };
    } catch (_) {
      return bos;
    }
  }

  function apiAnahtarlariKaydet(parca) {
    var mevcut = apiAnahtarlariOku();
    if (parca && typeof parca === "object") {
      if (parca.openaiKey !== undefined) mevcut.openaiKey = String(parca.openaiKey || "").trim();
      if (parca.elevenlabsKey !== undefined) mevcut.elevenlabsKey = String(parca.elevenlabsKey || "").trim();
      if (parca.elevenlabsVoiceId !== undefined) mevcut.elevenlabsVoiceId = String(parca.elevenlabsVoiceId || "").trim();
      if (parca.geminiKey !== undefined) mevcut.geminiKey = String(parca.geminiKey || "").trim();
      if (parca.azureKey !== undefined) mevcut.azureKey = String(parca.azureKey || "").trim();
      if (parca.azureRegion !== undefined) mevcut.azureRegion = String(parca.azureRegion || "").trim() || "westeurope";
    }
    try {
      /* Güvenlik: Kullanıcı API anahtarları yalnızca yerel tarayıcı localStorage içinde tutulur, asla çereze yazılmaz */
      global.localStorage.setItem(API_KEYS_ANAHTAR, JSON.stringify(mevcut));
    } catch (_) {}
    return mevcut;
  }

  function apiAnahtarlariTemizle() {
    try { global.localStorage.removeItem(API_KEYS_ANAHTAR); } catch (_) {}
    return apiAnahtarlariOku();
  }


  function dilSesiDetayBul(hedefDil) {
    if (!global.speechSynthesis || typeof global.speechSynthesis.getVoices !== "function") {
      return { voice: null, ozelEslesme: false };
    }
    var sesler = global.speechSynthesis.getVoices() || [];
    if (!sesler.length) return { voice: null, ozelEslesme: false };

    var seciliAd = tarayiciSesOku();
    if (seciliAd) {
      for (var j = 0; j < sesler.length; j++) {
        if (String(sesler[j].name || "") === seciliAd) {
          return { voice: sesler[j], ozelEslesme: true };
        }
      }
    }

    var bcp = String(dilBcp47Bul(hedefDil)).toLowerCase();
    var base = bcp.split("-")[0];
    var uygunSesler = [];
    for (var i = 0; i < sesler.length; i++) {
      var s = sesler[i];
      var l = String(s.lang || "").toLowerCase().replace("_", "-");
      if (l === bcp || l === base || l.indexOf(base + "-") === 0) {
        uygunSesler.push(s);
      }
    }
    if (!uygunSesler.length) return { voice: null, ozelEslesme: false };

    var kim = kimBilgisi(kimOku());
    var kadinRe = /emel|yelda|filiz|seda|aysu|aria|jenny|katja|denise|samantha|victoria|female|woman|kadin|x-ama|x-efu|x-tmc/i;
    var erkekRe = /ahmet|tolga|cem|kerem|guy|daniel|alex|stefan|davis|male|man|erkek|x-mfm|x-cfs/i;
    var cinsRe = kim.cinsiyet === "erkek" ? erkekRe : (kim.cinsiyet === "kadin" ? kadinRe : null);
    var dogalRe = /emel|ahmet|tolga|aria|guy|katja|denise|jenny|google|natural|online|microsoft/i;

    if (cinsRe) {
      var cinsDogal = null;
      var cinsHerhangi = null;
      for (var c = 0; c < uygunSesler.length; c++) {
        var sc = uygunSesler[c];
        var ad = String(sc.name || "");
        if (cinsRe.test(ad)) {
          if (dogalRe.test(ad)) { cinsDogal = sc; break; }
          if (!cinsHerhangi) cinsHerhangi = sc;
        }
      }
      if (cinsDogal || cinsHerhangi) {
        return { voice: cinsDogal || cinsHerhangi, ozelEslesme: true };
      }
    }

    if (uygunSesler.length > 1) {
      var kIdx = (kim.idx || 0) % uygunSesler.length;
      return { voice: uygunSesler[kIdx], ozelEslesme: kim.id !== "oto" };
    }

    return { voice: uygunSesler[0], ozelEslesme: false };
  }

  function dilSesiBul(hedefDil) {
    return dilSesiDetayBul(hedefDil).voice;
  }

  function turkceSesBul(hedefDil) {
    return dilSesiBul(hedefDil);
  }

  function sesAyarOku() {
    var a = { masterVolum: 80, kalibOfsetDb: 0, splLimitDb: 95, ttsHiz: 1.0, ttsVolum: 100 };
    try {
      var ham = global.localStorage.getItem("nx_ses_ayarlar");
      if (ham) {
        var p = JSON.parse(ham);
        if (p && typeof p === "object") {
          if (p.ttsHiz !== undefined) a.ttsHiz = Math.max(0.7, Math.min(1.4, Number(p.ttsHiz)));
          if (p.ttsVolum !== undefined) a.ttsVolum = Math.max(10, Math.min(100, Number(p.ttsVolum)));
        }
      }
    } catch (_) {}
    return a;
  }


  /* Gerçek Ses Osiloskobu: Yalnızca aktif AudioContext / Mikrofon AnalyserNode verisini çizer; ses yoksa düz çizgi durur */
  function setAnalyser(node) {
    hariciAnalyser = node || null;
    if (hariciAnalyser && global.NexTRGirisDalga && typeof global.NexTRGirisDalga.baglaAnalyser === "function") {
      try { global.NexTRGirisDalga.baglaAnalyser(hariciAnalyser); } catch (_) {}
    }
  }

  function setSplAnalyser(node) {
    splAnalyser = node || null;
  }

  function setSplDb(dbVal) {
    if (dbVal === null || dbVal === undefined || !isFinite(Number(dbVal))) {
      splDbCanli = null;
      splDbZaman = 0;
    } else {
      splDbCanli = Number(dbVal);
      splDbZaman = Date.now();
    }
  }

  function barTtsAnalyserAl() {
    var AC = global.AudioContext || global.webkitAudioContext;
    if (!AC) return null;
    try {
      if (!barAudioCtx) barAudioCtx = new AC();
      if (!barTtsAnalyser) {
        barTtsAnalyser = barAudioCtx.createAnalyser();
        barTtsAnalyser.fftSize = 512;
        barTtsAnalyser.smoothingTimeConstant = 0.65;
        barTtsAnalyser.connect(barAudioCtx.destination);
      }
      if (global.NexTRAudioRouter && typeof global.NexTRAudioRouter.registerAnalyser === "function") {
        global.NexTRAudioRouter.registerAnalyser("ustbar_tts", barTtsAnalyser, barAudioCtx, "tts");
      }
      if (global.NexTRGirisDalga && typeof global.NexTRGirisDalga.baglaAnalyser === "function") {
        try { global.NexTRGirisDalga.baglaAnalyser(barTtsAnalyser); } catch (_) {}
      }
      if (barAudioCtx.state === "suspended") {
        try { barAudioCtx.resume(); } catch (_) {}
      }
      return barTtsAnalyser;
    } catch (_) {
      return null;
    }
  }


  function ttsSunucuHazirMi(ttsBase) {
    if (typeof global.fetch !== "function") return Promise.resolve(false);
    var simdi = Date.now();
    if (ttsKontrolUrl === ttsBase && ttsSunucuDurumu !== null && (simdi - ttsKontrolZamani <= 45000)) {
      return Promise.resolve(ttsSunucuDurumu);
    }
    if (ttsKontrolPromise && ttsKontrolUrl === ttsBase) {
      return ttsKontrolPromise;
    }
    ttsKontrolUrl = ttsBase;
    var ctrl = typeof global.AbortController === "function" ? new global.AbortController() : null;
    var zamanAsimi = ctrl ? global.setTimeout(function () { try { ctrl.abort(); } catch (_) {} }, 900) : null;
    ttsKontrolPromise = global.fetch(ttsBase + "/api/ai/tts/profiles", {
      method: "GET",
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (r) {
      if (zamanAsimi) global.clearTimeout(zamanAsimi);
      ttsSunucuDurumu = Boolean(r && r.ok);
      ttsKontrolZamani = Date.now();
      ttsKontrolPromise = null;
      return ttsSunucuDurumu;
    }).catch(function () {
      if (zamanAsimi) global.clearTimeout(zamanAsimi);
      ttsSunucuDurumu = false;
      ttsKontrolZamani = Date.now();
      ttsKontrolPromise = null;
      return false;
    });
    return ttsKontrolPromise;
  }

  function aktifTtsDurdur() {
    ttsIstekNo += 1;
    var vardi = aiKonusuyor || Boolean(aktifTtsKaynak);
    aiKonusuyor = false;
    if (aktifTtsKaynak) {
      try { aktifTtsKaynak.onended = null; } catch (_) {}
      try { aktifTtsKaynak.stop(); } catch (_) {}
      try { aktifTtsKaynak.disconnect(); } catch (_) {}
      aktifTtsKaynak = null;
    }
    if (global.speechSynthesis) {
      try {
        if (global.speechSynthesis.speaking || global.speechSynthesis.pending) vardi = true;
        global.speechSynthesis.cancel();
      } catch (_) {}
    }
    if (vardi) aiKonusmaBitisMs = Date.now();
  }

  function tekAnalyserTepeOku(an) {
    if (!an || typeof an.getFloatTimeDomainData !== "function") return null;
    var hedefUz = an.fftSize || 512;
    var buf = (an.__nxOscBuf && an.__nxOscBuf.length === hedefUz)
      ? an.__nxOscBuf
      : (an.__nxOscBuf = new Float32Array(hedefUz));
    an.getFloatTimeDomainData(buf);
    var tepe = 0;
    var kareToplam = 0;
    for (var k = 0; k < buf.length; k++) {
      var d = Math.abs(buf[k]);
      if (d > tepe) tepe = d;
      kareToplam += d * d;
    }
    return { analyser: an, tepe: tepe, rms: Math.sqrt(kareToplam / buf.length), buf: buf };
  }

  function enAktifSinyaliOku() {
    var cihazAdaylar = [
      hariciAnalyser,
      (global.NexTRSesMotoru && typeof global.NexTRSesMotoru.getAnalyser === "function")
        ? global.NexTRSesMotoru.getAnalyser()
        : null
    ];
    var cihazSecilen = null;
    var cihazTepe = 0;
    for (var i = 0; i < cihazAdaylar.length; i++) {
      var r = tekAnalyserTepeOku(cihazAdaylar[i]);
      if (r && r.tepe > cihazTepe) {
        cihazTepe = r.tepe;
        cihazSecilen = r;
      }
    }

    var aiAdaylar = [barTtsAnalyser, mikAnalyser, cikisAnalyser, splAnalyser];
    var aiSecilen = null;
    var aiTepe = 0;
    var aiRms = 0;
    for (var j = 0; j < aiAdaylar.length; j++) {
      var ra = tekAnalyserTepeOku(aiAdaylar[j]);
      if (ra && ra.tepe > aiTepe) {
        aiTepe = ra.tepe;
        aiRms = ra.rms;
        aiSecilen = ra;
      }
    }

    if (hariciBarRms > 0.001 && (Date.now() - hariciBarZaman) < 350) {
      aiRms = Math.max(aiRms, hariciBarRms);
      aiTepe = Math.max(aiTepe, hariciBarRms);
    }

    var tepeSapma = Math.max(cihazTepe, aiTepe);
    var secilen = cihazTepe >= aiTepe ? cihazSecilen : aiSecilen;
    if (secilen && secilen.buf) oscFloatBuf = secilen.buf;

    return {
      analyser: secilen ? secilen.analyser : null,
      tepeSapma: tepeSapma,
      cihazAktif: cihazTepe >= 0.00025,
      cihazTepe: cihazTepe,
      cihazBuf: cihazSecilen ? cihazSecilen.buf : null,
      aiAktif: aiTepe >= 0.00025,
      aiTepe: aiTepe,
      aiRms: aiRms
    };
  }

  function yumusakOlcek(x) {
    var a = Math.abs(x);
    if (a === 0) return 0;
    var s = Math.pow(a, 0.45) * 2.8;
    var t = Math.tanh ? Math.tanh(s) : (Math.exp(2 * s) - 1) / (Math.exp(2 * s) + 1);
    return x < 0 ? -t : t;
  }

  function aktifAnalyserBul() {
    var s = enAktifSinyaliOku();
    return s.analyser;
  }

  function oscStilOku() {
    try {
      return global.localStorage.getItem(OSC_STIL_ANAHTAR) === "vumetre" ? "vumetre" : "cizgi";
    } catch (_) {
      return "cizgi";
    }
  }

  function oscSecicileriSenkronla(aktifStil) {
    var seciciler = document.querySelectorAll("[data-nx-osc-secici]");
    for (var i = 0; i < seciciler.length; i++) {
      var el = seciciler[i];
      el.setAttribute("data-value", aktifStil);
      var kutu = el.closest ? el.closest(".nx-ac-ctrl-kutu") : null;
      var lbl = kutu ? kutu.querySelector("[data-opt-lbl]") : el.querySelector(":scope > .nx-gs-trigger > .nx-gs-label");
      var hidden = el.querySelector(':scope > input[type="hidden"]');
      var opts = el.querySelectorAll(".nx-gs-opt, .nx-ac-freq-btn[data-value], .nx-opt-ico-btn[data-value]");
      var seciliMetin = "";
      for (var j = 0; j < opts.length; j++) {
        var esit = opts[j].getAttribute("data-value") === aktifStil;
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
      if (hidden) hidden.value = aktifStil;
      try { if (el.value !== aktifStil) el.value = aktifStil; } catch (_) {}
    }
  }

  function oscStilAyarla(stil) {
    var hedef = stil === "vumetre" ? "vumetre" : "cizgi";
    try { global.localStorage.setItem(OSC_STIL_ANAHTAR, hedef); } catch (_) {}
    for (var i = 0; i < VU_SUTUN; i++) {
      vuDegerler[i] = 0;
      vuHedefler[i] = 0;
      vuTepeler[i] = 0;
    }
    oscSecicileriSenkronla(hedef);
    try {
      global.dispatchEvent(new CustomEvent("nx-osc-stil-degisti", { detail: { stil: hedef } }));
    } catch (_) {}
    return hedef;
  }

  function oscMenuleriKapat(haric) {
    var seciciler = document.querySelectorAll("[data-nx-osc-secici].is-open");
    for (var i = 0; i < seciciler.length; i++) {
      var s = seciciler[i];
      if (s !== haric) {
        s.classList.remove("is-open");
        var t = s.querySelector(":scope > .nx-gs-trigger");
        if (t) t.setAttribute("aria-expanded", "false");
      }
    }
  }

  function oscSecicileriBagla() {
    var aktif = oscStilOku();
    var seciciler = document.querySelectorAll("[data-nx-osc-secici]");
    for (var i = 0; i < seciciler.length; i++) {
      (function (el) {
        if (el.getAttribute("data-nx-osc-bagli") === "1") return;
        el.setAttribute("data-nx-osc-bagli", "1");
        var trig = el.querySelector(":scope > .nx-gs-trigger");
        var menu = el.querySelector(":scope > .nx-gs-menu");
        if (trig) {
          trig.addEventListener("click", function (ev) {
            ev.stopPropagation();
            var acik = el.classList.contains("is-open");
            oscMenuleriKapat(acik ? null : el);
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
            oscStilAyarla(opt.getAttribute("data-value") || "cizgi");
          });
        }
        var freqBtns = el.querySelectorAll(".nx-ac-freq-btn[data-value], .nx-opt-ico-btn[data-value]");
        for (var fb = 0; fb < freqBtns.length; fb++) {
          (function (btn) {
            btn.addEventListener("click", function () {
              oscStilAyarla(btn.getAttribute("data-value") || "cizgi");
              if (global.NexTRTactile && typeof global.NexTRTactile.tick === "function") {
                try { global.NexTRTactile.tick(0, 0.8); } catch (_) {}
              }
            });
          })(freqBtns[fb]);
        }
        el.addEventListener("change", function () {
          var opt = el.querySelector(".nx-gs-opt.is-selected, .nx-ac-freq-btn.is-active, .nx-opt-ico-btn.is-active");
          var v = (opt && opt.getAttribute("data-value")) || el.value || el.getAttribute("data-value") || "cizgi";
          oscStilAyarla(v);
        });
      })(seciciler[i]);
    }
    if (!global.__nxOscDisTikHazir && seciciler.length > 0) {
      global.__nxOscDisTikHazir = true;
      document.addEventListener("click", function () { oscMenuleriKapat(null); });
      document.addEventListener("keydown", function (ev) { if (ev.key === "Escape") oscMenuleriKapat(null); });
    }
    oscSecicileriSenkronla(aktif);
  }

  function osiloskopDongusu() {
    var c = document.getElementById("nxOscCanvas");
    if (c) {
      var ctx2d = c.getContext("2d");
      var w = c.width;
      var h = c.height;
      var mid = Math.floor(h / 2);
      ctx2d.clearRect(0, 0, w, h);

      var renk = "#1d4ed8";
      var eksenRenk = "#cbd5e1";
      try {
        var cs = getComputedStyle(document.documentElement);
        renk = (cs.getPropertyValue("--nx-accent") || cs.getPropertyValue("--gold") || "#1d4ed8").trim() || "#1d4ed8";
        eksenRenk = (cs.getPropertyValue("--nx-border") || cs.getPropertyValue("--border") || "#cbd5e1").trim() || "#cbd5e1";
      } catch (_) {}

      var sinyali = enAktifSinyaliOku();

      /* Odyoloji cihazı gerçek sinyal üretiyorsa frekans ve genlik için osiloskop dalga çizgisi;
         Konuşan AI veya beklemede ise ortadan sağa ve sola dolan ince renkli VU-metre barı */
      if (sinyali.cihazAktif && sinyali.cihazBuf) {
        var cBuf = sinyali.cihazBuf;
        ctx2d.strokeStyle = renk;
        ctx2d.beginPath();
        var N = cBuf.length;
        var pencere = Math.max(2, Math.floor(N / 2));
        var basIdx = 0;
        for (var z = 1; z < pencere; z++) {
          if (cBuf[z - 1] <= 0 && cBuf[z] > 0) {
            basIdx = z;
            break;
          }
        }
        ctx2d.lineWidth = 1.5;
        for (var i = 0; i < pencere; i++) {
          var x = (i / (pencere - 1)) * w;
          var v = Math.max(-1, Math.min(1, yumusakOlcek(cBuf[basIdx + i])));
          var y = h / 2 - v * (h * 0.45);
          if (i === 0) ctx2d.moveTo(x, y);
          else ctx2d.lineTo(x, y);
        }
        ctx2d.stroke();
      } else {
        var hedefSeviye = 0;
        if (sinyali.aiTepe >= 0.00025) {
          hedefSeviye = Math.min(1, Math.abs(yumusakOlcek(Math.max(sinyali.aiTepe, (sinyali.aiRms || 0) * 1.4))));
        }
        if (splDbCanli !== null && (Date.now() - splDbZaman < 500)) {
          var splNorm = Math.max(0, Math.min(1, (splDbCanli - 24) / 56));
          if (splNorm > hedefSeviye) hedefSeviye = splNorm;
        }

        if (hedefSeviye > 0.01) {
          vuMerkezSeviye += (hedefSeviye - vuMerkezSeviye) * 0.42;
          if (vuMerkezSeviye >= vuMerkezTepe) vuMerkezTepe = vuMerkezSeviye;
          else vuMerkezTepe = Math.max(vuMerkezSeviye, vuMerkezTepe - 0.014);
        } else {
          vuMerkezSeviye *= 0.72;
          vuMerkezTepe *= 0.85;
          if (vuMerkezSeviye < 0.008) vuMerkezSeviye = 0;
          if (vuMerkezTepe < 0.01) vuMerkezTepe = 0;
        }

        var rayH = 6;
        var rayY = Math.floor((h - rayH) / 2);
        var rayPad = 10;
        var rayW = Math.max(40, w - rayPad * 2);
        var merkezX = Math.floor(w / 2);

        // İnce yatay ray
        ctx2d.fillStyle = eksenRenk;
        ctx2d.globalAlpha = 0.35;
        ctx2d.fillRect(rayPad, rayY + 2, rayW, 2);
        ctx2d.globalAlpha = 1;

        if (vuMerkezSeviye > 0.01) {
          var yarimMax = (rayW / 2);
          var yarimDolum = Math.max(2, Math.round(vuMerkezSeviye * yarimMax));
          var grad = ctx2d.createLinearGradient(merkezX - yarimMax, 0, merkezX + yarimMax, 0);
          grad.addColorStop(0.0, "#dc2626");
          grad.addColorStop(0.18, "#d97706");
          grad.addColorStop(0.42, "#0d9488");
          grad.addColorStop(0.50, "#2563eb");
          grad.addColorStop(0.58, "#0d9488");
          grad.addColorStop(0.82, "#d97706");
          grad.addColorStop(1.0, "#dc2626");
          ctx2d.fillStyle = grad;
          ctx2d.fillRect(merkezX - yarimDolum, rayY, yarimDolum * 2, rayH);

          if (vuMerkezTepe > 0.02) {
            var tepeYarim = Math.round(vuMerkezTepe * yarimMax);
            ctx2d.fillStyle = renk;
            ctx2d.fillRect(Math.max(rayPad, merkezX - tepeYarim), rayY - 1, 2, rayH + 2);
            ctx2d.fillRect(Math.min(w - rayPad - 2, merkezX + tepeYarim - 2), rayY - 1, 2, rayH + 2);
          }
        }
        // Ortadaki ince referans işaretçisi
        ctx2d.fillStyle = renk;
        ctx2d.fillRect(merkezX - 1, rayY - 1, 2, rayH + 2);
      }
    }
    rafId = global.requestAnimationFrame(osiloskopDongusu);
  }

  function metinTemizle(s) {
    return String(s || "").replace(/\s+/g, " ").trim();
  }

  function trKelimeDegistir(metin, desen, yeni, caseSensitive) {
    var flg = caseSensitive ? "g" : "gi";
    var re = new RegExp("(^|[\\s(\\[{\"'.,;:!?/\\-])" + desen + "(?=$|[\\s)\\]}\"'.,;:!?/\\-])", flg);
    return metin.replace(re, "$1" + yeni);
  }

  function ttsHitapTemizle(metin) {
    if (global.NexTRUslupMotoru && typeof global.NexTRUslupMotoru.hitapTemizle === "function") {
      return global.NexTRUslupMotoru.hitapTemizle(metin);
    }
    var s = String(metin || "");
    if (!s) return "";
    var H = "A-Za-z0-9ÇĞİÖŞÜçğıöşüÂÎÛâîû_";
    var S_SOL = "(^|[^" + H + "])";
    var S_SAG = "(?=$|[^" + H + "])";
    s = s.replace(/\(\s*(?:Kullanıcı|Misafir|kullanıcı|misafir|Odyolog|Klinik\s+Odyolog|Akademisyen|Öğrenci|Veli|Yönetici|Admin)\s*\)/gi, "");
    s = s.replace(/Maestro\s+(?:Odyolog|Akademisyen|Öğrenci|Veli|Yönetici)\s+modu\s+etkin\s*[:.]?\s*/gi, "");
    s = s.replace(/(?:[,.\-·—]\s*|\s+)(?:Odyolog|Klinik\s+Odyolog|Akademisyen|Öğrenci|Veli|Yönetici)\s*(?:modunda)?\s*[.!?]?\s*$/gi, ".");
    var ifadeler = [
      "Gönlü\\s+güzel\\s+hocam",
      "Canım\\s+kardeşim",
      "Haydi\\s+aslanım",
      "Hadi\\s+bakalım\\s+evlat",
      "Bak\\s+buraya\\s+kızanım",
      "Dinle\\s+bakalım\\s+kızanım",
      "kızanım",
      "be\\s+ya",
      "uşağum",
      "uşağım",
      "gari",
      "gardaşım",
      "kardeşim",
      "canım",
      "evlat",
      "evladım",
      "hocam",
      "sayın\\s+(?:odyolog|akademisyen|kullanıcı|hocam|üyemiz|danışan|meslektaşım|konuk)",
      "kıymetli\\s+(?:odyolog|akademisyen|kullanıcı|hocam|üyemiz|meslektaşım)",
      "değerli\\s+(?:odyolog|akademisyen|kullanıcı|hocam|üyemiz|meslektaşım)",
      "sevgili\\s+(?:odyolog|akademisyen|kullanıcı|hocam|üyemiz|meslektaşım)",
      "üstat",
      "üstadım",
      "efendim",
      "dostum",
      "paşam",
      "aslanım",
      "kaptan",
      "meslektaşım",
      "abe",
      "abim",
      "ablam",
      "beyefendi",
      "hanımefendi",
      "hemşerim",
      "ustam",
      "azizim",
      "şefim",
      "başkanım",
      "patron",
      "koçum",
      "yeğenim"
    ];
    var birlesik = new RegExp(S_SOL + "(?:" + ifadeler.join("|") + ")\\s*[,;:.!—\\-]*" + S_SAG, "gi");
    s = s.replace(birlesik, "$1");
    s = s.replace(/^[,\s;:—\-]+/, "");
    s = s.replace(/\s*,\s*,+/g, ", ");
    s = s.replace(/\(\s*\)/g, "");
    s = s.replace(/([.!?])\s*[,;:]+/g, "$1");
    s = s.replace(/\s+([.,;:!?])/g, "$1");
    s = s.replace(/\s{2,}/g, " ").trim();
    if (s && /^[a-zçğıöşü]/.test(s)) {
      s = s.charAt(0).toLocaleUpperCase("tr-TR") + s.slice(1);
    }
    return s;
  }

  function ttsMetinDogallastir(metin, dil) {
    var s = metinTemizle(metin);
    if (!s) return "";
    var aktifDil = dil || dilOku();
    if (aktifDil !== "en") {
      s = ttsHitapTemizle(s);
    }

    /* Ortak ayraç ve sembol sadeleştirme */
    s = s.replace(/\s*[·•]\s*/g, ", ");
    s = s.replace(/\s*[→←|]+\s*/g, ", ");

    if (aktifDil === "en") {
      s = s.replace(/(\d+(?:[.,]\d+)?)\s*%/g, "$1 percent");
      s = s.replace(/%\s*(\d+(?:[.,]\d+)?)/g, "$1 percent");
      s = s.replace(/(\d+(?:[.,]\d+)?)\s*dB\s*nHL(?=$|[\s)\].,;:!?/])/gi, "$1 decibels normalized hearing level");
      s = s.replace(/(\d+(?:[.,]\d+)?)\s*dB\s*HL(?=$|[\s)\].,;:!?/])/gi, "$1 decibels hearing level");
      s = s.replace(/(\d+(?:[.,]\d+)?)\s*dB\s*SPL(?=$|[\s)\].,;:!?/])/gi, "$1 decibels sound pressure level");
      s = s.replace(/(\d+(?:[.,]\d+)?)\s*dB\s*SL(?=$|[\s)\].,;:!?/])/gi, "$1 decibels sensation level");
      s = s.replace(/(\d+(?:[.,]\d+)?)\s*dB\s*SNR(?=$|[\s)\].,;:!?/])/gi, "$1 decibels signal to noise ratio");
      s = s.replace(/(\d+(?:[.,]\d+)?)\s*dB(?=$|[\s)\].,;:!?/])/gi, "$1 decibels");
      s = trKelimeDegistir(s, "dB\\s*nHL", "decibels normalized hearing level");
      s = trKelimeDegistir(s, "dB\\s*HL", "decibels hearing level");
      s = trKelimeDegistir(s, "dB\\s*SPL", "decibels sound pressure level");
      s = trKelimeDegistir(s, "dB\\s*SL", "decibels sensation level");
      s = trKelimeDegistir(s, "dB", "decibels");
      s = s.replace(/(\d+(?:[.,]\d+)?)\s*kHz(?=$|[\s)\].,;:!?/])/gi, "$1 kilohertz");
      s = s.replace(/(\d+(?:[.,]\d+)?)\s*Hz(?=$|[\s)\].,;:!?/])/gi, "$1 hertz");
      s = trKelimeDegistir(s, "kHz", "kilohertz");
      s = trKelimeDegistir(s, "Hz", "hertz");
      s = trKelimeDegistir(s, "daPa", "decapascals");
      s = s.replace(/(\d+(?:[.,]\d+)?)\s*ms(?=$|[\s)\].,;:!?/])/gi, "$1 milliseconds");
      s = trKelimeDegistir(s, "SNR", "signal to noise ratio", true);
      s = trKelimeDegistir(s, "AI", "artificial intelligence", true);
      s = trKelimeDegistir(s, "URL", "web address", true);
      s = s.replace(/\s*,\s*,+/g, ", ").replace(/\s+/g, " ").trim();
      return s;
    }

    /* Türkçe: teknik kartuş / modül ön kodlarını temizle */
    s = s.replace(/(^|\s)[KU]\d{1,2}\s*[-–]\s*\d{2}(?=$|\s)/g, " ");
    s = s.replace(/(^|\s)[KU]\d{1,2}\s*,\s*/g, " ");

    /* Aralıklar ve negatif sayılar */
    s = s.replace(/(-?\d+(?:[.,]\d+)?)\s*\.\.\s*(-?\d+(?:[.,]\d+)?)/g, "$1 ile $2 arası");
    s = s.replace(/(^|[\s(\[{"':,;])\-(\d+(?:[.,]\d+)?)/g, "$1eksi $2");

    /* Yüzdeler */
    s = s.replace(/(\d+(?:[.,]\d+)?)\s*%/g, "yüzde $1");
    s = s.replace(/%\s*(\d+(?:[.,]\d+)?)/g, "yüzde $1");

    /* Kısaltılmış frekanslar (1k, 1.5k, 8k) */
    s = s.replace(/(^|[\s(\[{"':,;])(\d+(?:[.,]\d+)?)k(?=$|[\s)\]}"'.,;:!?/])/gi, "$1$2 kilohertz");

    /* Bileşik ve tekil akustik birimler (sayıya bitişik veya boşluklu) */
    s = s.replace(/(\d+(?:[.,]\d+)?)\s*dB\s*nHL(?=$|[\s)\].,;:!?/])/gi, "$1 desibel normalleştirilmiş işitme seviyesi");
    s = s.replace(/(\d+(?:[.,]\d+)?)\s*dB\s*HL(?=$|[\s)\].,;:!?/])/gi, "$1 desibel işitme seviyesi");
    s = s.replace(/(\d+(?:[.,]\d+)?)\s*dB\s*SPL(?=$|[\s)\].,;:!?/])/gi, "$1 desibel ses basınç seviyesi");
    s = s.replace(/(\d+(?:[.,]\d+)?)\s*dB\s*SL(?=$|[\s)\].,;:!?/])/gi, "$1 desibel duyum seviyesi");
    s = s.replace(/(\d+(?:[.,]\d+)?)\s*dB\s*SNR(?=$|[\s)\].,;:!?/])/gi, "$1 desibel sinyal gürültü oranı");
    s = s.replace(/(\d+(?:[.,]\d+)?)\s*dB(?=$|[\s)\].,;:!?/])/gi, "$1 desibel");
    s = s.replace(/(\d+(?:[.,]\d+)?)\s*kHz(?=$|[\s)\].,;:!?/])/gi, "$1 kilohertz");
    s = s.replace(/(\d+(?:[.,]\d+)?)\s*Hz(?=$|[\s)\].,;:!?/])/gi, "$1 hertz");
    s = s.replace(/(\d+(?:[.,]\d+)?)\s*daPa(?=$|[\s)\].,;:!?/])/gi, "$1 dekapaskal");
    s = s.replace(/(\d+(?:[.,]\d+)?)\s*°\s*\/\s*sn(?=$|[\s)\].,;:!?/])/gi, "$1 derece bölü saniye");
    s = s.replace(/(\d+(?:[.,]\d+)?)\s*ms(?=$|[\s)\].,;:!?/])/gi, "$1 milisaniye");
    s = s.replace(/(\d+(?:[.,]\d+)?)\s*sn(?=$|[\s)\].,;:!?/])/gi, "$1 saniye");
    s = s.replace(/(\d+(?:[.,]\d+)?)\s*mL(?=$|[\s)\].,;:!?/])/gi, "$1 mililitre");
    s = s.replace(/(\d+(?:[.,]\d+)?)\s*mm(?=$|[\s)\].,;:!?/])/gi, "$1 milimetre");

    s = trKelimeDegistir(s, "dB\\s*nHL", "desibel normalleştirilmiş işitme seviyesi");
    s = trKelimeDegistir(s, "dB\\s*HL", "desibel işitme seviyesi");
    s = trKelimeDegistir(s, "dB\\s*SPL", "desibel ses basınç seviyesi");
    s = trKelimeDegistir(s, "dB\\s*SL", "desibel duyum seviyesi");
    s = trKelimeDegistir(s, "dB\\s*SNR", "desibel sinyal gürültü oranı");
    s = trKelimeDegistir(s, "dB", "desibel");
    s = trKelimeDegistir(s, "kHz", "kilohertz");
    s = trKelimeDegistir(s, "Hz", "hertz");
    s = trKelimeDegistir(s, "daPa", "dekapaskal");
    s = trKelimeDegistir(s, "ms", "milisaniye");

    /* Para birimleri ve web adresi */
    s = s.replace(/\$\s*(\d+(?:[.,]\d+)?)/g, "$1 Amerikan doları");
    s = s.replace(/€\s*(\d+(?:[.,]\d+)?)/g, "$1 avro");
    s = s.replace(/₺\s*(\d+(?:[.,]\d+)?)/g, "$1 Türk lirası");
    s = s.replace(/nextr\.tr/gi, "neks te re nokta te re");

    /* Klinik, teknik ve kurumsal kısaltmalar */
    var acilimlar = [
      ["WHO\\s*[-–]?\\s*2021", "Dünya Sağlık Örgütü 2021 sınıflaması", false],
      ["WHO", "Dünya Sağlık Örgütü", true],
      ["AC40", "klinik saf ses odyometresi", false],
      ["REM\\s*[-–]?\\s*FIT", "gerçek kulak ölçüm sistemi", false],
      ["REM", "gerçek kulak ölçümü", true],
      ["REUR", "gerçek kulak desteksiz yanıtı", true],
      ["REAR", "gerçek kulak destekli yanıtı", true],
      ["REIG", "gerçek kulak ekleme kazancı", true],
      ["NAL\\s*[-–]?\\s*NL2", "nonalineer iki hedef formülü", false],
      ["DSL", "istenen duyum seviyesi formülü", true],
      ["SSO", "saf ses ortalaması", true],
      ["PTA4", "dört frekans saf ses ortalaması", false],
      ["PTA", "saf ses ortalaması", true],
      ["ABG", "hava kemik aralığı", true],
      ["IA", "kulaklar arası zayıflama", true],
      ["NR", "yanıt yok", true],
      ["SRT", "konuşmayı alma eşiği", true],
      ["WRS", "kelime tanıma skoru", true],
      ["SDS", "konuşmayı ayırt etme skoru", true],
      ["MCL", "en rahat ses yüksekliği", true],
      ["UCL", "rahatsız edici ses yüksekliği", true],
      ["SNR\\s*[-–]?\\s*50", "yüzde elli konuşma anlama sinyal gürültü oranı", false],
      ["SNR", "sinyal gürültü oranı", true],
      ["DPOAE", "distorsiyon ürünü otoakustik emisyon", false],
      ["TEOAE", "geçici uyarılmış otoakustik emisyon", false],
      ["OAE", "otoakustik emisyon", true],
      ["ASSR", "işitsel kararlı hal yanıtı", true],
      ["ABR", "işitsel beyinsapı yanıtı", true],
      ["SISI", "kısa artış duyarlılık indeksi", true],
      ["ABLB", "alternatif binaural ses yüksekliği dengelemesi", true],
      ["RGDT", "rastgele aralık tespit testi", true],
      ["CAPD", "merkezi işitsel işlemleme", true],
      ["vHIT", "video baş savurma testi", false],
      ["VNG", "videonistagmografi", true],
      ["cVEMP", "servikal vestibüler uyarılmış miyojenik potansiyel", false],
      ["oVEMP", "oküler vestibüler uyarılmış miyojenik potansiyel", false],
      ["VEMP", "vestibüler uyarılmış miyojenik potansiyel", true],
      ["VOR", "vestibülo oküler refleks", true],
      ["VRA", "görsel pekiştirmeli odyometri", true],
      ["BEP", "bireyselleştirilmiş eğitim programı", true],
      ["DSP", "dijital sinyal işleme", true],
      ["OSCE", "yapılandırılmış klinik sınav", true],
      ["KVKK", "Kişisel Verilerin Korunması Kanunu", false],
      ["HES", "donanım kimlik kodu", true],
      ["QR", "karekod", true],
      ["PDF", "belge", true],
      ["CSV", "tablo dosyası", true],
      ["JSON", "veri dosyası", true],
      ["WAV", "ses dosyası", true],
      ["MP3", "ses dosyası", false],
      ["URL", "internet adresi", true],
      ["AI", "yapay zeka", true],
      ["MT5", "MetaTrader beş", false],
      ["TJK", "Türkiye Jokey Kulübü", true],
      ["ESP", "mikrodenetleyici modülü", true],
      ["PWA", "web uygulaması", true],
      ["ISO", "uluslararası standart", true],
      ["USD", "Amerikan doları", true],
      ["EUR", "avro", true],
      ["TL", "Türk lirası", true]
    ];
    for (var i = 0; i < acilimlar.length; i++) {
      s = trKelimeDegistir(s, acilimlar[i][0], acilimlar[i][1], acilimlar[i][2]);
    }

    s = s.replace(/\s*,\s*,+/g, ", ").replace(/\s+([.,;:!?])/g, "$1").replace(/\s+/g, " ").trim();
    return s;
  }

  function tarayiciTtsYedekCal(temiz, o, aktifDil, sesAyar) {
    if (!global.speechSynthesis || !temiz) return false;
    try {
      global.speechSynthesis.resume();
      global.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(temiz);
      u.lang = dilBcp47Bul(aktifDil);
      var kim = kimBilgisi(kimOku());
      var det = dilSesiDetayBul(aktifDil);
      if (det.voice) {
        try { u.voice = det.voice; } catch (_) {}
      }
      var tabanHiz = o.hiz || sesAyar.ttsHiz || 1.0;
      var kar = sesKarakterOku();
      var karHizEk = 1.0 + ((Number(kar.canlilik || 55) - 50) * 0.0022) + ((Number(kar.cilve || 20) - 20) * 0.0012);
      var karPerdeEk = (Number(kar.perde || 0) * 0.014) + ((Number(kar.sicaklik || 55) - 55) * 0.0018) + ((Number(kar.cilve || 20) - 20) * 0.0022);
      if (kar.saglayiciSes === "__kadin_yumusak") karPerdeEk += 0.14;
      else if (kar.saglayiciSes === "__erkek_net") karPerdeEk -= 0.16;
      else if (kar.saglayiciSes === "__canli_rehber") { karHizEk += 0.06; karPerdeEk += 0.10; }
      u.rate = Math.max(0.65, Math.min(1.6, Number(tabanHiz) * (kim.rateCarpan || 1.0) * karHizEk));
      var bazPitch = det.ozelEslesme ? (kim.pitch || 1.0) : (kim.pitchTekSes || 1.0);
      u.pitch = Math.max(0.60, Math.min(1.50, bazPitch + karPerdeEk));
      u.volume = (typeof o.volum === "number")
        ? Math.max(0.1, Math.min(1.0, o.volum))
        : Math.max(0.1, Math.min(1.0, sesAyar.ttsVolum / 100));
      global.__nxSonTtsBilgi = {
        kim: kim.id,
        kimAd: kim.ad,
        sesAd: det.voice ? String(det.voice.name || "") : "Varsayılan",
        pitch: Number(u.pitch.toFixed(2)),
        rate: Number(u.rate.toFixed(2)),
        ozelEslesme: det.ozelEslesme
      };
      var basladi = false;
      u.onstart = function () {
        basladi = true;
        aiKonusuyor = true;
        bekleyenYorum = "";
        if (global.NexTRGirisDalga && typeof global.NexTRGirisDalga.konusmaDurumuAyarla === "function") {
          try { global.NexTRGirisDalga.konusmaDurumuAyarla(true, 0.78); } catch (_) {}
        }
      };
      u.onboundary = function () {
        if (global.NexTRGirisDalga && typeof global.NexTRGirisDalga.konusmaVurguTetikle === "function") {
          try { global.NexTRGirisDalga.konusmaVurguTetikle(0.90); } catch (_) {}
        }
      };
      u.onend = function () {
        aiKonusuyor = false;
        aiKonusmaBitisMs = Date.now();
        if (global.NexTRGirisDalga && typeof global.NexTRGirisDalga.konusmaDurumuAyarla === "function") {
          try { global.NexTRGirisDalga.konusmaDurumuAyarla(false); } catch (_) {}
        }
      };
      u.onerror = function () {
        aiKonusuyor = false;
        aiKonusmaBitisMs = Date.now();
        if (global.NexTRGirisDalga && typeof global.NexTRGirisDalga.konusmaDurumuAyarla === "function") {
          try { global.NexTRGirisDalga.konusmaDurumuAyarla(false); } catch (_) {}
        }
      };
      if (global.NexTRAudioRouter && typeof global.NexTRAudioRouter.bindSpeechSynthesis === "function") {
        global.NexTRAudioRouter.bindSpeechSynthesis(u, "ustbar_speech");
      }
      aiKonusmaBitisMs = Date.now();
      global.speechSynthesis.speak(u);
      if (o.otomatik) {
        baslatZamanlayici = setTimeout(function () {
          if (!basladi && ttsAcikMi()) bekleyenYorum = temiz;
        }, 350);
      }
      return true;
    } catch (_) {
      return false;
    }
  }


  function sesTamponuOynatVeBaraGonder(buf, rate, vol, istekId, temiz, o) {
    if (!buf || istekId !== ttsIstekNo || !barAudioCtx || !barTtsAnalyser) {
      return Promise.reject(new Error("no_ctx"));
    }
    return barAudioCtx.decodeAudioData(buf).then(function (audioBuf) {
      if (istekId !== ttsIstekNo || !barAudioCtx || !barTtsAnalyser) return false;
      var oynat = function () {
        if (istekId !== ttsIstekNo || !barAudioCtx || !barTtsAnalyser) return;
        if (barAudioCtx.state === "suspended" && o.otomatik && ttsAcikMi()) {
          bekleyenYorum = temiz;
          return;
        }
        var src = barAudioCtx.createBufferSource();
        var gNode = barAudioCtx.createGain();
        src.buffer = audioBuf;
        try { src.playbackRate.value = Math.max(0.5, Math.min(2.0, rate)); } catch (_) {}
        gNode.gain.setValueAtTime(vol, barAudioCtx.currentTime);
        src.connect(gNode);
        gNode.connect(barTtsAnalyser);
        aktifTtsKaynak = src;
        aiKonusuyor = true;
        bekleyenYorum = "";
        if (global.NexTRGirisDalga && typeof global.NexTRGirisDalga.konusmaDurumuAyarla === "function") {
          try { global.NexTRGirisDalga.konusmaDurumuAyarla(true, 0.80); } catch (_) {}
        }
        if (global.NexTRAudioRouter) {
          if (typeof global.NexTRAudioRouter.registerAnalyser === "function") {
            global.NexTRAudioRouter.registerAnalyser("ustbar_tts", barTtsAnalyser, barAudioCtx, "tts");
          }
          if (typeof global.NexTRAudioRouter.notifyActive === "function") {
            global.NexTRAudioRouter.notifyActive("ustbar_tts", true);
          }
        }
        src.onended = function () {
          if (aktifTtsKaynak === src) {
            try { src.disconnect(); } catch (_) {}
            try { gNode.disconnect(); } catch (_) {}
            aktifTtsKaynak = null;
            aiKonusuyor = false;
            aiKonusmaBitisMs = Date.now();
            if (global.NexTRGirisDalga && typeof global.NexTRGirisDalga.konusmaDurumuAyarla === "function") {
              try { global.NexTRGirisDalga.konusmaDurumuAyarla(false); } catch (_) {}
            }
            if (global.NexTRAudioRouter && typeof global.NexTRAudioRouter.notifyActive === "function") {
              global.NexTRAudioRouter.notifyActive("ustbar_tts", false);
            }
          }
        };
        src.start(0);
      };
      if (barAudioCtx.state === "suspended" && typeof barAudioCtx.resume === "function") {
        barAudioCtx.resume().then(oynat, oynat);
      } else {
        oynat();
      }
      return true;
    });
  }

  function paketTtsAdresiBul(pk, hamMetin, temiz) {
    if (!pk || !pk.tts) return "";
    var tts = pk.tts;
    var adayAnahtarlar = [hamMetin, temiz];
    for (var i = 0; i < adayAnahtarlar.length; i++) {
      var ak = adayAnahtarlar[i];
      if (ak && tts[ak]) {
        var kayit = tts[ak];
        if (typeof kayit === "string") return kayit;
        if (kayit && kayit.audio_url) return kayit.audio_url;
      }
    }
    var nTemiz = String(temiz || "").replace(/\s+/g, " ").trim().toLowerCase();
    var nHam = String(hamMetin || "").replace(/\s+/g, " ").trim().toLowerCase();
    var keys = Object.keys(tts);
    for (var j = 0; j < keys.length; j++) {
      var k = keys[j];
      var kay = tts[k];
      var nk = String(k || "").replace(/\s+/g, " ").trim().toLowerCase();
      var nt = kay && kay.text ? String(kay.text).replace(/\s+/g, " ").trim().toLowerCase() : "";
      if ((nHam && (nk === nHam || nt === nHam)) || (nTemiz && (nk === nTemiz || nt === nTemiz))) {
        return (typeof kay === "string") ? kay : (kay && kay.audio_url ? kay.audio_url : "");
      }
    }
    return "";
  }

  function statikPaketTtsCal(hamMetin, temiz, o, aktifDil, rate, vol, istekId, sesAyar) {
    return dilPaketiYukle(aktifDil).then(function (pk) {
      if (istekId !== ttsIstekNo) return false;
      var audioUrl = paketTtsAdresiBul(pk, hamMetin, temiz);
      if (!audioUrl) throw new Error("no_pack_audio");
      var url = String(audioUrl);
      if (url.charAt(0) === "/" && String(location.pathname || "").indexOf("/ayarlar/") !== -1) {
        url = "../.." + url;
      }
      return fetchZamanAsimli(url, null, 5000).then(function (r) {
        if (!r || !r.ok) throw new Error("pack_audio_http");
        return r.arrayBuffer();
      }).then(function (buf) {
        return sesTamponuOynatVeBaraGonder(buf, rate, vol, istekId, temiz, o);
      });
    }).catch(function () {
      if (istekId !== ttsIstekNo) return false;
      return tarayiciTtsYedekCal(temiz, o, aktifDil, sesAyar);
    });
  }

  function xmlKacis(metin) {
    return String(metin || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
  }

  function base64ToUint8(b64) {
    var ham = global.atob(String(b64 || ""));
    var out = new Uint8Array(ham.length);
    for (var i = 0; i < ham.length; i++) out[i] = ham.charCodeAt(i);
    return out;
  }

  function pcm16ToWavArrayBuffer(pcmBytes, sampleRate) {
    var sr = Number(sampleRate) || 24000;
    var dataLen = pcmBytes.byteLength;
    var wav = new ArrayBuffer(44 + dataLen);
    var dv = new DataView(wav);
    function yaziYaz(off, txt) {
      for (var i = 0; i < txt.length; i++) dv.setUint8(off + i, txt.charCodeAt(i));
    }
    yaziYaz(0, "RIFF");
    dv.setUint32(4, 36 + dataLen, true);
    yaziYaz(8, "WAVE");
    yaziYaz(12, "fmt ");
    dv.setUint32(16, 16, true);
    dv.setUint16(20, 1, true);
    dv.setUint16(22, 1, true);
    dv.setUint32(24, sr, true);
    dv.setUint32(28, sr * 2, true);
    dv.setUint16(32, 2, true);
    dv.setUint16(34, 16, true);
    yaziYaz(36, "data");
    dv.setUint32(40, dataLen, true);
    new Uint8Array(wav, 44).set(pcmBytes);
    return wav;
  }

  function azureTtsSesiSec(aktifDil, profil) {
    var bcp = dilBcp47Bul(aktifDil);
    if (bcp === "tr-TR") return profil.azureTr || "tr-TR-EmelNeural";
    if (bcp === "en-US") return profil.azureEn || "en-US-JennyNeural";
    var k = dilGecerliKod(aktifDil);
    var kadin = profil.cinsiyet !== "erkek";
    var harita = {
      de: kadin ? "de-DE-KatjaNeural" : "de-DE-ConradNeural",
      fr: kadin ? "fr-FR-DeniseNeural" : "fr-FR-HenriNeural",
      es: kadin ? "es-ES-ElviraNeural" : "es-ES-AlvaroNeural",
      ar: kadin ? "ar-SA-ZariyahNeural" : "ar-SA-HamedNeural",
      ru: kadin ? "ru-RU-SvetlanaNeural" : "ru-RU-DmitryNeural",
      "zh-CN": kadin ? "zh-CN-XiaoxiaoNeural" : "zh-CN-YunxiNeural",
      ja: kadin ? "ja-JP-NanamiNeural" : "ja-JP-KeitaNeural",
      ko: kadin ? "ko-KR-SunHiNeural" : "ko-KR-InJoonNeural",
      it: kadin ? "it-IT-ElsaNeural" : "it-IT-DiegoNeural",
      pt: kadin ? "pt-BR-FranciscaNeural" : "pt-BR-AntonioNeural",
      nl: kadin ? "nl-NL-ColetteNeural" : "nl-NL-MaartenNeural",
      pl: kadin ? "pl-PL-ZofiaNeural" : "pl-PL-MarekNeural",
      az: kadin ? "az-AZ-BanuNeural" : "az-AZ-BabekNeural",
      fa: kadin ? "fa-IR-DilaraNeural" : "fa-IR-FaridNeural",
      uk: kadin ? "uk-UA-PolinaNeural" : "uk-UA-OstapNeural",
      el: kadin ? "el-GR-AthinaNeural" : "el-GR-NestorasNeural",
      sv: kadin ? "sv-SE-SofieNeural" : "sv-SE-MattiasNeural",
      hi: kadin ? "hi-IN-SwaraNeural" : "hi-IN-MadhurNeural",
      id: kadin ? "id-ID-GadisNeural" : "id-ID-ArdiNeural",
      vi: kadin ? "vi-VN-HoaiMyNeural" : "vi-VN-NamMinhNeural",
      ro: kadin ? "ro-RO-AlinaNeural" : "ro-RO-EmilNeural",
      bg: kadin ? "bg-BG-KalinaNeural" : "bg-BG-BorislavNeural"
    };
    return harita[k] || (kadin ? "en-US-JennyNeural" : "en-US-GuyNeural");
  }

  function bulutTtsCal(saglayici, temiz, o, aktifDil, rate, vol, istekId) {
    if (typeof global.fetch !== "function" || istekId !== ttsIstekNo) {
      return Promise.reject(new Error("no_fetch"));
    }
    var keys = apiAnahtarlariOku();
    var profil = kimBilgisi(kimOku());
    var kar = sesKarakterOku();
    var talimat = (global.NexTRUslupMotoru && typeof global.NexTRUslupMotoru.talimatOlustur === "function")
      ? global.NexTRUslupMotoru.talimatOlustur("")
      : "";

    if (saglayici === "openai" && keys.openaiKey) {
      var oaiSesler = ["alloy", "ash", "ballad", "coral", "echo", "fable", "nova", "onyx", "sage", "shimmer", "verse"];
      var oaiVoice = (kar.saglayiciSes && oaiSesler.indexOf(kar.saglayiciSes) !== -1) ? kar.saglayiciSes : (profil.openai || "nova");
      var oaiHiz = Math.max(0.5, Math.min(2.0, (Number(rate) || 1.0) * (1 + (kar.canlilik - 55) * 0.0018)));
      return fetchZamanAsimli("https://api.openai.com/v1/audio/speech", {
        method: "POST",
        headers: {
          "Authorization": "Bearer " + keys.openaiKey,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "gpt-4o-mini-tts",
          input: temiz,
          voice: oaiVoice,
          instructions: talimat || "Türkçe, doğal, net ve yol gösterici konuş.",
          response_format: "mp3",
          speed: oaiHiz
        })
      }, 12000).then(function (r) {
        if (r && r.ok) return r.arrayBuffer();
        return fetchZamanAsimli("https://api.openai.com/v1/audio/speech", {
          method: "POST",
          headers: {
            "Authorization": "Bearer " + keys.openaiKey,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            model: "tts-1",
            input: temiz,
            voice: oaiVoice === "coral" || oaiVoice === "ballad" ? "nova" : oaiVoice,
            response_format: "mp3",
            speed: oaiHiz
          })
        }, 12000).then(function (r2) {
          if (!r2 || !r2.ok) throw new Error("openai_tts_http");
          return r2.arrayBuffer();
        });
      }).then(function (buf) {
        return sesTamponuOynatVeBaraGonder(buf, 1.0, vol, istekId, temiz, o);
      });
    }

    if (saglayici === "elevenlabs" && keys.elevenlabsKey) {
      var elSesId = (kar.saglayiciSes && /^[A-Za-z0-9]{15,30}$/.test(kar.saglayiciSes)) ? kar.saglayiciSes : "";
      var voiceId = elSesId || keys.elevenlabsVoiceId || profil.elevenlabs || "21m00Tcm4TlvDq8ikWAM";
      var stability = Math.max(0.18, Math.min(0.88, 0.72 - (kar.canlilik * 0.0035) - (kar.cilve * 0.002)));
      var styleVal = Math.max(0.0, Math.min(0.95, (kar.cilve * 0.0055) + (kar.canlilik * 0.0035)));
      return fetchZamanAsimli("https://api.elevenlabs.io/v1/text-to-speech/" + encodeURIComponent(voiceId), {
        method: "POST",
        headers: {
          "xi-api-key": keys.elevenlabsKey,
          "Accept": "audio/mpeg",
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          text: temiz,
          model_id: "eleven_multilingual_v2",
          voice_settings: {
            stability: Number(stability.toFixed(2)),
            similarity_boost: Math.max(0.45, Math.min(0.95, Number((0.65 + kar.sicaklik * 0.0025).toFixed(2)))),
            style: Number(styleVal.toFixed(2)),
            use_speaker_boost: true
          }
        })
      }, 12000).then(function (r) {
        if (!r || !r.ok) throw new Error("elevenlabs_tts_http");
        return r.arrayBuffer();
      }).then(function (buf) {
        return sesTamponuOynatVeBaraGonder(buf, rate, vol, istekId, temiz, o);
      });
    }

    if (saglayici === "azure" && keys.azureKey) {
      var region = keys.azureRegion || "westeurope";
      var bcp = dilBcp47Bul(aktifDil);
      var azSes = (kar.saglayiciSes && kar.saglayiciSes.indexOf("Neural") !== -1) ? kar.saglayiciSes : azureTtsSesiSec(aktifDil, profil);
      var azLang = azSes.split("-").slice(0, 2).join("-") || bcp;
      var oranYuzde = Math.round(((Number(rate) || 1.0) - 1.0) * 100 + ((kar.canlilik - 55) * 0.35));
      var prosodyRate = (oranYuzde >= 0 ? "+" : "") + Math.max(-35, Math.min(45, oranYuzde)) + "%";
      var perdeYuzde = Math.round(Number(kar.perde || 0));
      var prosodyPitch = (perdeYuzde >= 0 ? "+" : "") + Math.max(-25, Math.min(25, perdeYuzde)) + "%";
      var icSsml = '<prosody rate="' + prosodyRate + '" pitch="' + prosodyPitch + '">' + xmlKacis(temiz) + "</prosody>";
      var stilSesler = ["en-US-JennyNeural", "en-US-AriaNeural", "en-US-GuyNeural", "en-US-DavisNeural"];
      var expressAcik = stilSesler.indexOf(azSes) !== -1 && (kar.cilve >= 45 || kar.sicaklik >= 65);
      if (expressAcik) {
        var azStyle = kar.cilve >= 55 ? "cheerful" : "friendly";
        var azDeg = Math.max(0.8, Math.min(1.8, 0.9 + (kar.canlilik / 150))).toFixed(2);
        icSsml = '<mstts:express-as style="' + azStyle + '" styledegree="' + azDeg + '">' + icSsml + "</mstts:express-as>";
      }
      var ssml = '<speak version="1.0" xmlns:mstts="http://www.w3.org/2001/mstts" xml:lang="' + azLang + '"><voice xml:lang="' + azLang + '" name="' + azSes + '">' + icSsml + "</voice></speak>";
      return fetchZamanAsimli("https://" + encodeURIComponent(region) + ".tts.speech.microsoft.com/cognitiveservices/v1", {
        method: "POST",
        headers: {
          "Ocp-Apim-Subscription-Key": keys.azureKey,
          "Content-Type": "application/ssml+xml",
          "X-Microsoft-OutputFormat": "audio-24khz-48kbitrate-mono-mp3"
        },
        body: ssml
      }, 12000).then(function (r) {
        if (!r || !r.ok) throw new Error("azure_tts_http");
        return r.arrayBuffer();
      }).then(function (buf) {
        return sesTamponuOynatVeBaraGonder(buf, 1.0, vol, istekId, temiz, o);
      });
    }

    if (saglayici === "gemini" && keys.geminiKey) {
      var gemSesler = ["Aoede", "Kore", "Leda", "Zephyr", "Puck", "Charon", "Fenrir", "Orus"];
      var gemVoice = (kar.saglayiciSes && gemSesler.indexOf(kar.saglayiciSes) !== -1) ? kar.saglayiciSes : (profil.gemini || "Kore");
      var gemUrl = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=" + encodeURIComponent(keys.geminiKey);
      return fetchZamanAsimli(gemUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: temiz }] }],
          generationConfig: {
            responseModalities: ["AUDIO"],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: {
                  voiceName: gemVoice
                }
              }
            }
          }
        })
      }, 15000).then(function (r) {
        if (!r || !r.ok) throw new Error("gemini_tts_http");
        return r.json();
      }).then(function (data) {
        var parca = data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts
          ? data.candidates[0].content.parts[0]
          : null;
        var inl = parca && parca.inlineData ? parca.inlineData : null;
        if (!inl || !inl.data) throw new Error("gemini_no_audio");
        var bytes = base64ToUint8(inl.data);
        var mime = String(inl.mimeType || "").toLowerCase();
        var buf;
        if (mime.indexOf("l16") !== -1 || mime.indexOf("pcm") !== -1) {
          var srMatch = mime.match(/rate=(\d+)/);
          var sr = srMatch ? Number(srMatch[1]) : 24000;
          buf = pcm16ToWavArrayBuffer(bytes, sr);
        } else {
          buf = bytes.buffer;
        }
        return sesTamponuOynatVeBaraGonder(buf, rate, vol, istekId, temiz, o);
      });
    }

    return Promise.reject(new Error("bulut_anahtar_yok"));
  }

  function tercihBulutSaglayiciBul(aktifKaynak, keys) {
    if (aktifKaynak === "openai" && keys.openaiKey) return "openai";
    if (aktifKaynak === "elevenlabs" && keys.elevenlabsKey) return "elevenlabs";
    if (aktifKaynak === "azure" && keys.azureKey) return "azure";
    if (aktifKaynak === "gemini" && keys.geminiKey) return "gemini";
    if (aktifKaynak === "oto") {
      if (keys.openaiKey) return "openai";
      if (keys.elevenlabsKey) return "elevenlabs";
      if (keys.azureKey) return "azure";
      if (keys.geminiKey) return "gemini";
    }
    return "";
  }

  function seslendirHazir(temiz, o, aktifDil, istekId, hamMetin) {
    if (!temiz || istekId !== ttsIstekNo) return false;
    var sesAyar = sesAyarOku();
    var rate = o.hiz || sesAyar.ttsHiz || 1.02;
    var vol = (typeof o.volum === "number")
      ? Math.max(0.1, Math.min(1.0, o.volum))
      : Math.max(0.1, Math.min(1.0, sesAyar.ttsVolum / 100));

    var aktifKaynak = sesKaynakOku();
    if (aktifKaynak === "yerel") {
      return tarayiciTtsYedekCal(temiz, o, aktifDil, sesAyar);
    }

    var ttsBase = ttsSunucuAdresi();
    var an = barTtsAnalyserAl();
    var profil = kimBilgisi(kimOku());
    var yerelProfil = profil.yerel === "auto"
      ? (aktifDil === "en" ? "emel_klinik" : "cocuk_abla")
      : profil.yerel;

    function yerelVeyaStatikCal() {
      if (istekId !== ttsIstekNo) return;
      ttsSunucuHazirMi(ttsBase).then(function (hazir) {
        if (istekId !== ttsIstekNo) return null;
        if (!hazir) {
          if (kimOku() !== "oto" || tarayiciSesOku()) {
            return tarayiciTtsYedekCal(temiz, o, aktifDil, sesAyar);
          }
          return statikPaketTtsCal(hamMetin, temiz, o, aktifDil, rate, vol, istekId, sesAyar);
        }
        var useLangCache = (aktifDil !== "tr") || (kimOku() === "oto");
        var ttsEndpoint = useLangCache ? "/api/ai/tts/speak-lang" : "/api/ai/tts/speak";
        var ttsPayload = useLangCache
          ? { text: temiz, lang: aktifDil, auto_translate: false, persist: true }
          : { text: temiz, voice_profile: yerelProfil, lang: aktifDil, voice_locale: dilBcp47Bul(aktifDil), stage_id: "ust_bar" };
        return fetchZamanAsimli(ttsBase + ttsEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(ttsPayload)
        }, 9000).then(function (resp) {
          if (!resp || !resp.ok) throw new Error("tts_http");
          return resp.json();
        }).then(function (data) {
          if (istekId !== ttsIstekNo) return null;
          if (!data || !data.ready || !data.audio_url) throw new Error("tts_not_ready");
          var audioUrl = String(data.audio_url);
          if (audioUrl.indexOf("http") !== 0) {
            audioUrl = ttsBase + (audioUrl.charAt(0) === "/" ? "" : "/") + audioUrl;
          }
          return fetchZamanAsimli(audioUrl, null, 6000).then(function (r) {
            if (!r || !r.ok) throw new Error("tts_audio_http");
            return r.arrayBuffer();
          });
        }).then(function (buf) {
          return sesTamponuOynatVeBaraGonder(buf, rate, vol, istekId, temiz, o);
        }).catch(function () {
          if (istekId !== ttsIstekNo) return;
          ttsSunucuDurumu = false;
          ttsKontrolZamani = Date.now();
          ttsKontrolUrl = ttsBase;
          statikPaketTtsCal(hamMetin, temiz, o, aktifDil, rate, vol, istekId, sesAyar);
        });
      });
    }

    if (an && barAudioCtx && typeof global.fetch === "function") {
      var bulut = tercihBulutSaglayiciBul(aktifKaynak, apiAnahtarlariOku());
      if (bulut) {
        bulutTtsCal(bulut, temiz, o, aktifDil, rate, vol, istekId).catch(function () {
          yerelVeyaStatikCal();
        });
        return true;
      }
      yerelVeyaStatikCal();
      return true;
    }

    return tarayiciTtsYedekCal(temiz, o, aktifDil, sesAyar);
  }

  function seslendir(metin, ops) {
    var o = ops || {};
    if (!o.zorla && !ttsAcikMi()) return false;
    var ham = metinTemizle(metin);
    if (!ham) return false;
    var aktifDil = dilOku();
    if (baslatZamanlayici) { clearTimeout(baslatZamanlayici); baslatZamanlayici = null; }
    aktifTtsDurdur();
    var istekId = ttsIstekNo;
    if (aktifDil === "tr") {
      return seslendirHazir(ttsMetinDogallastir(ham, "tr"), o, "tr", istekId, ham);
    }
    metinCevir(ham, aktifDil).then(function (cevrilen) {
      if (istekId !== ttsIstekNo) return;
      var hazirMetin = (aktifDil === "en") ? ttsMetinDogallastir(cevrilen, "en") : metinTemizle(cevrilen);
      seslendirHazir(hazirMetin, o, aktifDil, istekId, ham);
    });
    return true;
  }

  function sayfaOzetiTopla(detay) {
    var d = detay || {};
    var aktifDil = dilOku();
    var yol = String((global.location && global.location.pathname) || "").toLowerCase();
    var host = String((global.location && global.location.hostname) || "").toLowerCase();
    var b = rolBilgisi(rolOku());

    if (aktifDil === "en") {
      if (yol.indexOf("/cihaz/ac40") !== -1) {
        return "Pure tone audiometry console is ready. Start at one kilohertz air conduction, present a tone, and mark the threshold once a response is confirmed.";
      }
      return "Screen ready. Choose a module icon to proceed or review the controls below.";
    }

    var ozelRehberler = [
      ["/cihaz/ac40", "Saf ses odyometri konsolu hazır. Başlamak için bin hertz hava yolu uyaranı verip eşiği işaretleyin; ardından sıradaki frekanslara geçebilir, gerekirse maskeli iletime dönebilirsiniz."],
      ["/cihaz/konusma", "Konuşma odyometrisi ekranındasınız. Önce eşik arama için konuşmayı alma eşiğiyle başlayıp ardından kelime tanıma skoruna geçmenizi öneririm."],
      ["/cihaz/ling", "Ling altı doğrulama modülü hazır. Alçak, orta ve tiz bant kazancını kontrol etmek için altı konuşma sesini rastgele sırayla sunup yanıtı kaydedebilirsiniz."],
      ["/cihaz/hood", "Hood maskeleme platosu ekranındasınız. Maskesiz eşiği belirledikten sonra şiddeti kademeli artırarak sabit plato genişliğini bulabilirsiniz."],
      ["/cihaz/sisi", "Kısa artış duyarlılık indeksi testi hazır. Test edilecek frekansta eşik üstü sabit tonu başlatıp küçük artışların fark edilme oranını takip edin."],
      ["/cihaz/rgdt", "Rastgele aralık tespit testi ekranındasınız. Çift uyaranlar arasındaki milisaniye boşluğu daraltarak zamansal çözümleme eşiğine ulaşabilirsiniz."],
      ["/cihaz/snr", "Gürültüde konuşma testi hazır. Sabit gürültü altında konuşma seviyesini ayarlayıp anlama eşiğine ulaşınca sonucu kaydedin."],
      ["/cihaz/abr", "İşitsel beyinsapı yanıtı simülasyonu hazır. Uyaran hızını ve polariteyi seçip klik uyaranla dalga latanslarını gözlemleyebilirsiniz."],
      ["/cihaz/oae", "Otoakustik emisyon taraması hazır. Uyaran frekans çiftini seçip dış tüy hücresi yanıtını ve sinyal gürültü oranını kaydedin."],
      ["/cihaz/assr", "İşitsel kararlı hal yanıtı konsolu hazır. Çoklu frekans taşıyıcılarını seçerek tahmini davranışsal eşiği oluşturabilirsiniz."],
      ["/cihaz/tymp", "Timpanometri ve akustik refleks ekranındasınız. Basınç taramasını başlatarak orta kulak tepe basıncını ve kompliyansı ölçün."],
      ["/cihaz/rem", "Gerçek kulak ölçümü modülü hazır. Açık kulak ve cihazlı kazanç eğrilerini ölçerek hedef formülle uyumu değerlendirin."],
      ["/cihaz/vemp", "Vestibüler miyojenik potansiyel ekranındasınız. Uyaran şiddetini ayarlayıp asimetri oranını ölçüm grafiğinden inceleyin."],
      ["/cihaz/vng", "Videonistagmografi ve kalorik test konsolundasınız. Yön ve sıcaklık uyaranını seçerek nistagmus baskınlığını değerlendirin."],
      ["/cihaz/capd", "Merkezi işitsel işlemleme modülü hazır. Dikotik veya örüntü testini seçip kulaklar arası asimetriyi kaydedin."],
      ["/cihaz/vhit", "Video baş savurma testi hazır. Seçili yarım daire kanalı için baş darbesini uygulayıp kazanç değerini kaydedin."],
      ["/cihaz/tinnitus", "Tinnitus eşleme konsolu hazır. Danışanın çınlamasına en yakın frekans ve şiddeti birlikte belirleyip artık baskılama adımına geçebilirsiniz."],
      ["/cihaz/stenger", "Stenger tek taraflı işitme kontrolü hazır. İki kulağa aynı anda farklı şiddette ton vererek yön algısını doğrulayabilirsiniz."],
      ["/cihaz/ablb", "Fowler alternan dengeleme testi hazır. Referans kulaktaki yüksekliği karşı kulakla eşitleyerek rekrütman varlığını kontrol edin."],
      ["/studyo/rehabilitasyon", "Doğal ses rehabilitasyon konsolu hazır. Yukarıdan bir ses kategorisi seçin, uyaran şiddetini belirleyip Çal düğmesiyle başlatın ve danışan yanıtına göre puanlayın."],
      ["/formuller", "Bilimsel formül kataloğundasınız. Arama kutusundan veya kategori düğmelerinden aradığınız formülü filtreleyip açıklamasını inceleyebilirsiniz."],
      ["/ayarlar", "Ayarlar sayfasındasınız. Tema, dil, osiloskop görünümü, ses seviyesi ve yedekleme tercihlerinizi buradan düzenleyip kaydedebilirsiniz."],
      ["/lisans", "Lisans ve aktivasyon ekranındasınız. Donanım kimlik kodunuzu kontrol edip lisans anahtarınızı buradan etkinleştirebilirsiniz."],
      ["/sozlesme", "Sözleşmeler ve veri koruma ekranındasınız. İlgili sekmeyi seçip onay kutusunu işaretleyerek kaydınızı tamamlayabilirsiniz."],
      ["/uye-roller", "Üye ve rol profilleri ekranındasınız. Çalışma biçiminize uygun rol kartını seçerek sistem yönlendirmesini özelleştirebilirsiniz."]
    ];

    for (var i = 0; i < ozelRehberler.length; i++) {
      if (yol.indexOf(ozelRehberler[i][0]) !== -1) {
        return ozelRehberler[i][1];
      }
    }

    if (host.indexOf("kasa.") !== -1 || document.getElementById("kasaBarAlt")) {
      if (yol.indexOf("lisans.html") !== -1) {
        return "Cihaz donanım kimliği ve lisans aktivasyonu ekranındasınız. Gmail ve WhatsApp bilginizi kaydedip tek tık onay talebi oluşturabilir veya aktivasyon koduyla kilidi açabilirsiniz.";
      }
      if (yol.indexOf("yedek.html") !== -1) {
        return "Şifreli yedekleme ekranındasınız. Kişisel Google Drive hesabınıza yedek alabilir veya cihazınıza şifreli dosya indirebilirsiniz.";
      }
      if (yol.indexOf("ayarlar.html") !== -1) {
        return "Kasa ayarları ekranındasınız. Tema, dil, osiloskop görünümü ve ses seviyesini buradan düzenleyebilirsiniz.";
      }
      return "Kasa defteri hazır. Net bakiyeyi inceleyebilir, Yeni İşlem düğmesiyle kayıt ekleyebilir veya alt kartlardan lisans ve yedekleme ekranlarına geçebilirsiniz.";
    }

    if (yol.indexOf("/cihaz/") !== -1) {
      return "Klinik cihaz konsolu hazır. Uyaran parametrelerini ayarlayıp ölçümü başlatın; ardından sonucu grafik ekranından inceleyip vaka koduna kaydedebilirsiniz.";
    }

    var baslik = metinTemizle(d.baslik || (document.querySelector(".nx-a5-brand") || {}).textContent || "Ekran");
    if (global.NexTRUslupMotoru && global.NexTRUslupMotoru.istatistik && global.NexTRUslupMotoru.istatistik().hazir) {
      return global.NexTRUslupMotoru.uret(null, { ekran: baslik, cihaz: baslik, durum: "aktif" });
    }
    var uslup = uslupOku();
    if (uslup === "kisa") {
      return baslik + " ekranı hazır.";
    }
    if (uslup === "egitici") {
      return baslik + " ekranı hazır. Adım adım ilerlemek için ilgili kontrol butonunu seçin.";
    }
    if (baslik.toLowerCase().indexOf("nextr.tr") !== -1) {
      return "Ana portal hazır. Çalışmak istediğiniz proje simgesini seçerek alt modülleri açabilir, ardından istediğiniz ekrana doğrudan geçebilirsiniz.";
    }
    return baslik + " ekranı hazır. İsterseniz ilgili seçeneğe dokunarak sıradaki adımı başlatabilirsiniz.";
  }

  function ekranYorumla(detay, ops) {
    var o = ops || {};
    if (!o.zorla && !ttsAcikMi()) return false;
    if (!o.zorla && o.otomatik && !otoYorumAcikMi()) return false;
    return seslendir(sayfaOzetiTopla(detay), o);
  }

  function etkilesimYorumOlaylariniBagla() {
    if (global.__nxUstBarDinleyiciHazir) return;
    global.__nxUstBarDinleyiciHazir = true;

    var sonMaskeUyarisi = false;
    var sonKonforUyarisi = false;

    function ilkEtkilesimSesAc() {
      if (barAudioCtx && barAudioCtx.state === "suspended" && typeof barAudioCtx.resume === "function") {
        try { barAudioCtx.resume(); } catch (_) {}
      }
      if (evSplCtx && evSplCtx.state === "suspended" && typeof evSplCtx.resume === "function") {
        try { evSplCtx.resume(); } catch (_) {}
      }
    }
    document.addEventListener("pointerdown", ilkEtkilesimSesAc, { passive: true });
    document.addEventListener("keydown", ilkEtkilesimSesAc, { passive: true });

    global.addEventListener("nx-ekran-degisti", function (ev) {
      if (!ttsAcikMi() || !otoYorumAcikMi()) return;
      ekranYorumla(ev && ev.detail ? ev.detail : null, { otomatik: true });
    });

    var SIMGE_ANLATIM = {
      odyoloji: "İşitme testleri, klinik cihazlar ve doğal ses rehabilitasyonu araçları burada; başlamak istediğiniz bölümü açabilirsiniz.",
      kasa: "Çoklu dövizli gelir gider takibi, dönem analizleri ve şifreli yedekleme araçları hazır.",
      formuller: "Fourier analizleri ve bin sekiz yüz on dokuz bilimsel formül kataloğu tek ekranda incelenebilir.",
      satis: "Lisans paketlerini, sipariş defterini ve mesafeli satış koşullarını buradan yönetebilirsiniz.",
      sistem: "Üye rolleri, sözleşmeler, lisans aktivasyonu ve genel ayarlar bu grupta toplanmıştır.",
      mt5: "Pisagor işlem köprüsü, on üç parite durumu ve risk koruma araçları incelenmeye hazır.",
      kripto: "Kripto piyasa rejimi, hacim takibi ve alarm defteri ekranına buradan geçebilirsiniz.",
      iddaa: "Olasılık kalibrasyonu ve sayfalı kupon defterini incelemek için modülü açabilirsiniz.",
      tjk: "Hipodrom, pist ve yarış analiz skorlama araçları burada.",
      esp: "Kapalı ağdaki donanım düğümlerini ve sensör ölçümlerini bu ekrandan izleyebilirsiniz.",
      yolar: "Çift kamera sürüş desteği ve sesli yol kopilotu ekranı hazır.",
      "whatsapp-ai": "WhatsApp köprü durumu, kurallar ve onaylı yanıt kuyruğunu buradan kontrol edebilirsiniz.",
      whatsapp: "WhatsApp köprü durumu, kurallar ve onaylı yanıt kuyruğunu buradan kontrol edebilirsiniz."
    };

    global.addEventListener("nx-simge-secildi", function (ev) {
      if (!ttsAcikMi() || !otoYorumAcikMi()) return;
      var oge = ev && ev.detail ? ev.detail.oge : null;
      if (!oge) return;
      var kid = String(oge.id || "").toLowerCase();
      var metin = SIMGE_ANLATIM[kid] || metinTemizle(oge.aciklama || oge.baslik || oge.alt || oge.kisa || "");
      if (metin) seslendir(metin);
    });

    document.addEventListener("click", function (ev) {
      if (!ttsAcikMi()) return;
      var t = ev.target;
      if (!t || !t.closest) return;
      if (t.closest("#nxBarSesBtn, #btnTon, #btnTetik, #btnRehCal, #btnRehDurdur")) return;
      if (t.closest(".nx-ico-tile, .nx-ico-detay")) return;

      var rolBtn = t.closest(".nx-kc-rol-btn");
      if (rolBtn) {
        if (klikZamanlayici) clearTimeout(klikZamanlayici);
        klikZamanlayici = setTimeout(function () {
          var b = rolBilgisi(rolOku());
          seslendir("Maestro " + b.ad + " modu etkinleştirildi. " + b.ipucu);
        }, 90);
        return;
      }

      if (t.closest("#nxBarTemaBtn")) {
        if (klikZamanlayici) clearTimeout(klikZamanlayici);
        klikZamanlayici = setTimeout(function () {
          seslendir(aktifTemaOku() === "dark" ? "Karanlık tema etkinleştirildi; düşük ışıklı ortam için göz konforu sağlandı." : "Aydınlık tema etkinleştirildi.");
        }, 90);
        return;
      }

      if (t.closest("#nxBarYardimBtn")) {
        if (klikZamanlayici) clearTimeout(klikZamanlayici);
        klikZamanlayici = setTimeout(function () {
          ekranYorumla(null, { zorla: true });
        }, 90);
        return;
      }

      if (t.closest("#nxBarSohbetBtn, #nxKonusanCizgiBar, #nxBarMikBtn, #nxBarCikisBtn")) {
        if (bekleyenYorum) {
          seslendir(bekleyenYorum);
        } else if (t.closest("#nxKonusanCizgiBar, #nxBarSohbetBtn")) {
          var drw = document.getElementById("nxBarDrawer");
          if (drw && !drw.hidden) seslendir("Maestro " + rolBilgisi(rolOku()).ad + " sohbet paneli açık. Soru veya komutunuzu yazabilirsiniz.");
        }
        return;
      }

      /* Anlamlı klinik ve uygulama eylem butonları — sayı tekrarı yok, sıradaki adımı önerir */
      var btn = t.closest("button");
      if (btn) {
        var bid = btn.id || "";
        if (bid === "btnIsaretle") {
          seslendir("Eşik noktası odyograma eklendi. Şimdi sıradaki test frekansına geçip aynı adımı tekrarlayabilirsiniz.");
          return;
        }
        if (bid === "btnGrafikAc") {
          seslendir("Canlı grafik ekranı açıldı. İşaretlediğiniz eğrileri karşılaştırabilir veya kontrol ekranına dönebilirsiniz.");
          return;
        }
        if (bid === "btnKontrolDon") {
          seslendir("Kontrol paneline dönüldü. Kaldığınız frekanstan uyaran sunmaya devam edebilirsiniz.");
          return;
        }
        if (bid === "btnBazKaydet") {
          seslendir("Başlangıç ölçümü baz katman olarak kaydedildi. Karşılaştırma için Önce Sonra Katmanı seçeneğini açabilirsiniz.");
          return;
        }
        if (bid === "btnTemizle") {
          sonMaskeUyarisi = false;
          sonKonforUyarisi = false;
          seslendir("Grafik temizlendi. Bin hertz hava yolu eşik aramasıyla yeni ölçümü başlatabilirsiniz.");
          return;
        }
        if (bid === "nxOlcumKaydetBtn") {
          seslendir("Ölçüm sonucu vaka koduna kaydedildi. İsterseniz kayıt listesinden inceleyebilir veya dışa aktarabilirsiniz.");
          return;
        }
        if (bid === "btnPortalKaydet" || bid === "btnSudAyarKaydet" || bid === "btnKasaSave") {
          seslendir("Ayarlarınız güvenle kaydedildi.");
          return;
        }
      }

      /* Maskeli iletim seçildiğinde bilgilendirici yönlendirme */
      var opt = t.closest(".nx-gs-opt");
      if (opt) {
        var sel = opt.closest("#acCondSel");
        var val = opt.getAttribute("data-value") || "";
        if (sel && (val === "AC_M" || val === "BC_M")) {
          seslendir("Maskeli iletim yolu seçildi. Plato yöntemine göre sabit aralık yakaladığınızda eşiği işaretleyebilirsiniz.");
        }
        return;
      }

      if (bekleyenYorum) {
        seslendir(bekleyenYorum);
      }
    });

    document.addEventListener("change", function (ev) {
      if (!ttsAcikMi()) return;
      var el = ev.target;
      if (!el) return;
      if (el.type === "checkbox") {
        if (el.id === "chkAcMercek") {
          seslendir(el.checked ? "Pasif akustik mercek takılı durumu açıldı. Kazanımı görmek için baz katmanla karşılaştırmanızı öneririm." : "Pasif akustik mercek katmanı kapatıldı.");
          return;
        }
        if (el.id === "chkAcNr") {
          seslendir(el.checked ? "Yanıt yok durumu işaretlendi; bu frekans duyulmadı olarak kaydedilecek." : "Yanıt yok işareti kaldırıldı.");
          return;
        }
        if (el.id === "chkAcKatman") {
          seslendir(el.checked ? "Önce ve sonra katmanı açıldı; grafik ekranından önceki ölçümle farkı görebilirsiniz." : "Önce ve sonra katmanı kapatıldı.");
          return;
        }
        return;
      }

      if (el.type === "range" && el.closest && el.closest("#acKnobHost, #devKnobHost")) {
        var v = Number(el.value);
        var condOpt = document.querySelector("#acCondSel .nx-gs-opt.is-selected");
        var condVal = condOpt ? (condOpt.getAttribute("data-value") || "AC") : "AC";
        if (v >= 85) {
          if (!sonKonforUyarisi) {
            sonKonforUyarisi = true;
            seslendir("Yüksek şiddet düzeyindesiniz. Danışan konforu ve güvenliği için uyaranı kısa aralıklarla vermenizi öneririm.");
          }
        } else {
          if (v < 80) sonKonforUyarisi = false;
          if (condVal === "AC" && v >= 40) {
            if (!sonMaskeUyarisi) {
              sonMaskeUyarisi = true;
              seslendir("Kulaklar arası zayıflama sınırına gelindi. Çapraz duyumu önlemek için karşı kulağa maskeleme değerlendirmenizi öneririm.");
            }
          } else if (v < 35) {
            sonMaskeUyarisi = false;
          }
        }
      }
    });
  }

  function ttsAyarla(acik) {
    try { global.localStorage.setItem(TTS_ANAHTAR, acik ? "1" : "0"); } catch (_) {}
    cerezYaz(TTS_ANAHTAR, acik ? "1" : "0");
    var btn = document.getElementById("nxBarSesBtn");
    if (btn) {
      btn.classList.remove("is-active", "active");
      btn.setAttribute("aria-pressed", acik ? "true" : "false");
    }
    if (!acik) {
      bekleyenYorum = "";
      aktifTtsDurdur();
    } else {
      ekranYorumla(null, { zorla: true });
    }
  }


  function argonSesMotoruYukle(cb) {
    if (typeof global.nxArgonGorsellestiriciBagla === "function") {
      if (typeof cb === "function") cb();
      return;
    }
    var mevcut = document.querySelector('script[data-nx-argon-loader="1"]');
    if (mevcut) {
      mevcut.addEventListener("load", function () { if (typeof cb === "function") cb(); });
      return;
    }
    var src = "/static/js/nx_ses_gorsellestirici.js?v=20261237";
    try {
      var scripts = document.scripts || [];
      for (var i = 0; i < scripts.length; i++) {
        var s = String(scripts[i].getAttribute("src") || "");
        if (s.indexOf("nx_ust_bar.js") !== -1) {
          src = s.replace(/nx_ust_bar\.js(\?.*)?$/i, "nx_ses_gorsellestirici.js?v=20261237");
          break;
        }
      }
    } catch (_) {}
    var sc = document.createElement("script");
    sc.src = src;
    sc.async = true;
    sc.setAttribute("data-nx-argon-loader", "1");
    sc.onload = function () { if (typeof cb === "function") cb(); };
    (document.head || document.documentElement).appendChild(sc);
  }


  function mikrofonKapat() {
    dinliyorMu = false;
    var btn = document.getElementById("nxBarMikBtn");
    if (btn) {
      btn.classList.remove("is-active", "active");
      btn.setAttribute("aria-pressed", "false");
    }
    if (global.NexTRSesMotoru && typeof global.NexTRSesMotoru.mikrofonKes === "function") {
      global.NexTRSesMotoru.mikrofonKes();
    }
    mikAnalyser = null;
    if (global.NexTRAudioRouter && typeof global.NexTRAudioRouter.disconnectStream === "function") {
      global.NexTRAudioRouter.disconnectStream("ustbar_mik");
    }
    if (mikStream) {
      try { mikStream.getTracks().forEach(function (t) { t.stop(); }); } catch (_) {}
      mikStream = null;
    }
  }

  function ekranSesiDestekliMi() {
    try {
      var ua = String((global.navigator && global.navigator.userAgent) || "");
      if (/Android|iPhone|iPad|iPod|Mobile|Tablet/i.test(ua)) return false;
      if (global.navigator && global.navigator.maxTouchPoints > 1 && /Macintosh|Mac OS/i.test(ua)) return false;
      return Boolean(global.navigator && global.navigator.mediaDevices && typeof global.navigator.mediaDevices.getDisplayMedia === "function");
    } catch (_) {
      return false;
    }
  }

  function cikisDinleDurum() {
    return Boolean(cikisStream && cikisAnalyser);
  }

  function cikisDinleDurdur() {
    if (cikisSource) {
      try { cikisSource.disconnect(); } catch (_) {}
      cikisSource = null;
    }
    if (cikisAnalyser) {
      try { cikisAnalyser.disconnect(); } catch (_) {}
      cikisAnalyser = null;
    }
    if (global.NexTRAudioRouter && typeof global.NexTRAudioRouter.notifyActive === "function") {
      global.NexTRAudioRouter.notifyActive("ustbar_cikis", false);
    }
    if (cikisStream) {
      try { cikisStream.getTracks().forEach(function (t) { t.stop(); }); } catch (_) {}
      cikisStream = null;
    }
    try { global.dispatchEvent(new CustomEvent("nx-cikis-dinle-degisti", { detail: { aktif: false } })); } catch (_) {}
    return false;
  }

  function cikisDinleBaslat() {
    if (!ekranSesiDestekliMi()) {
      return Promise.resolve({ ok: false, neden: "mobil_kisit" });
    }
    cikisDinleDurdur();
    return global.navigator.mediaDevices.getDisplayMedia({ audio: true, video: true }).then(function (stream) {
      var videoIzleri = stream.getVideoTracks ? stream.getVideoTracks() : [];
      for (var i = 0; i < videoIzleri.length; i++) {
        try { videoIzleri[i].stop(); } catch (_) {}
        try { stream.removeTrack(videoIzleri[i]); } catch (_) {}
      }
      var sesIzleri = stream.getAudioTracks ? stream.getAudioTracks() : [];
      if (!sesIzleri.length) {
        try { stream.getTracks().forEach(function (t) { t.stop(); }); } catch (_) {}
        return { ok: false, neden: "ses_secilmedi" };
      }
      barTtsAnalyserAl();
      if (!barAudioCtx) {
        try { stream.getTracks().forEach(function (t) { t.stop(); }); } catch (_) {}
        return { ok: false, neden: "ctx_yok" };
      }
      var sesAkis = new global.MediaStream(sesIzleri);
      cikisStream = sesAkis;
      cikisSource = barAudioCtx.createMediaStreamSource(sesAkis);
      cikisAnalyser = barAudioCtx.createAnalyser();
      cikisAnalyser.fftSize = 512;
      cikisAnalyser.smoothingTimeConstant = 0.65;
      cikisSource.connect(cikisAnalyser);
      if (global.NexTRAudioRouter && typeof global.NexTRAudioRouter.registerAnalyser === "function") {
        global.NexTRAudioRouter.registerAnalyser("ustbar_cikis", cikisAnalyser, barAudioCtx, "stream");
        global.NexTRAudioRouter.notifyActive("ustbar_cikis", true);
      }
      for (var j = 0; j < sesIzleri.length; j++) {
        sesIzleri[j].onended = function () { cikisDinleDurdur(); };
      }
      try { global.dispatchEvent(new CustomEvent("nx-cikis-dinle-degisti", { detail: { aktif: true } })); } catch (_) {}
      return { ok: true };
    }).catch(function () {
      cikisDinleDurdur();
      return { ok: false, neden: "izin_reddedildi" };
    });
  }

  function mikrofonTetikle() {
    var btn = document.getElementById("nxBarMikBtn");
    if (dinliyorMu) {
      if (aktifTanima) { try { aktifTanima.stop(); } catch (_) {} }
      mikrofonKapat();
      return;
    }

    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
        mikStream = stream;
        if (global.NexTRAudioRouter && typeof global.NexTRAudioRouter.connectStream === "function") {
          global.NexTRAudioRouter.connectStream(stream, "ustbar_mik");
        }
        if (global.NexTRSesMotoru && typeof global.NexTRSesMotoru.mikrofonBagla === "function") {
          mikAnalyser = global.NexTRSesMotoru.mikrofonBagla(stream);
        }
      }).catch(function () {});
    }

    if (!KONUSMA_TANIMA) {
      sohbetAc();
      var logEl = document.getElementById("nxChatLog");
      if (logEl) logEl.innerHTML += '<div><strong>Bilgi:</strong> Konuşma tanıma desteklenmiyorsa komutları yazabilirsiniz.</div>';
      return;
    }

    try {
      aktifTanima = new KONUSMA_TANIMA();
      aktifTanima.lang = dilBcp47Bul(dilOku());
      aktifTanima.interimResults = false;
      aktifTanima.maxAlternatives = 1;
      dinliyorMu = true;
      if (btn) {
        btn.classList.remove("is-active", "active");
        btn.setAttribute("aria-pressed", "true");
      }
      aktifTanima.onresult = function (ev) {
        var metin = ev.results && ev.results[0] && ev.results[0][0] ? ev.results[0][0].transcript : "";
        mikrofonKapat();
        if (metin) sohbetAc(metin);
      };
      aktifTanima.onerror = mikrofonKapat;
      aktifTanima.onend = mikrofonKapat;
      aktifTanima.start();
    } catch (_) {
      mikrofonKapat();
    }
  }


  function sabitKonusanCizgiKur() {
    var bar = document.querySelector(".nx-a5-bar");
    if (!bar || !bar.parentNode || document.getElementById("nxKonusanCizgiBar") || document.getElementById("nxOsArgonVisHost")) return;

    var kc = document.createElement("div");
    kc.id = "nxKonusanCizgiBar";
    kc.className = "nx-konusan-cizgi-bar";
    kc.title = "Argon Dalga · Ayarlar ve Maestro AI sohbet paneli için tıklayın";
    kc.setAttribute("role", "button");
    kc.setAttribute("tabindex", "0");
    kc.setAttribute("aria-label", "Argon Dalga · Maestro AI Sohbet ve Ayarlar");
    kc.setAttribute("data-no-swipe", "1");
    kc.innerHTML = '<div id="nxTopArgonWaveHost" data-no-swipe="1" style="width:100%;height:34px;"></div>';

    var stdSec = (document.documentElement.getAttribute("data-nx-std-layout") === "1")
      ? document.querySelector(".nx-a5-sec")
      : null;
    if (stdSec) {
      stdSec.insertBefore(kc, stdSec.firstChild);
    } else {
      bar.parentNode.insertBefore(kc, bar.nextSibling);
    }
    kc.addEventListener("click", function () { sohbetAc(); });
    kc.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); sohbetAc(); } });

    var waveHost = document.getElementById("nxTopArgonWaveHost");
    if (waveHost) {
      argonSesMotoruYukle(function () {
        if (document.body.contains(waveHost) && typeof global.nxArgonGorsellestiriciBagla === "function") {
          global.nxArgonGorsellestiriciBagla({
            container: waveHost,
            mode: "waveform",
            ignoreStoredMode: true,
            height: 34,
            showControls: false,
            showStatus: false,
            autoBindRouter: true
          });
        }
      });
    }
  }


  function splVuAcikMi() {
    try {
      var ck = cerezOku(SPL_VU_ANAHTAR);
      if (ck === "1" || ck === "0") return ck === "1";
      return global.localStorage.getItem(SPL_VU_ANAHTAR) === "1";
    } catch (_) {
      return false;
    }
  }

  function evrenselSplDurdur(etiket) {
    if (evSplRaf) { cancelAnimationFrame(evSplRaf); evSplRaf = 0; }
    if (evSplStream) {
      try { evSplStream.getTracks().forEach(function (t) { t.stop(); }); } catch (_) {}
      evSplStream = null;
    }
    if (evSplCtx) {
      try { evSplCtx.close(); } catch (_) {}
      evSplCtx = null;
    }
    evSplAnalyser = null;
    setSplAnalyser(null);
    setSplDb(null);
    try {
      global.dispatchEvent(new CustomEvent("nx-spl-durum-degisti", {
        detail: { aktif: splVuAcikMi(), canli: false, etiket: etiket || "Kapalı" }
      }));
    } catch (_) {}
  }

  function evrenselSplBaslat() {
    if (evSplStream && evSplAnalyser) return Promise.resolve(true);
    if (!global.navigator || !global.navigator.mediaDevices || !global.navigator.mediaDevices.getUserMedia) {
      evrenselSplDurdur("Mikrofon yok");
      return Promise.resolve(false);
    }
    try {
      global.dispatchEvent(new CustomEvent("nx-spl-durum-degisti", {
        detail: { aktif: true, canli: false, etiket: "Açılıyor..." }
      }));
    } catch (_) {}
    return global.navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }
    }).then(function (stream) {
      if (!splVuAcikMi()) {
        try { stream.getTracks().forEach(function (t) { t.stop(); }); } catch (_) {}
        return false;
      }
      var AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) {
        try { stream.getTracks().forEach(function (t) { t.stop(); }); } catch (_) {}
        evrenselSplDurdur("Audio API yok");
        return false;
      }
      evSplStream = stream;
      evSplCtx = new AC();
      if (evSplCtx.state === "suspended") { try { evSplCtx.resume(); } catch (_) {} }
      var src = evSplCtx.createMediaStreamSource(stream);
      var an = evSplCtx.createAnalyser();
      an.fftSize = 1024;
      src.connect(an);
      var sessiz = evSplCtx.createGain();
      sessiz.gain.value = 0;
      an.connect(sessiz);
      sessiz.connect(evSplCtx.destination);
      evSplAnalyser = an;
      setSplAnalyser(an);
      var buf = new Float32Array(an.fftSize);
      try {
        global.dispatchEvent(new CustomEvent("nx-spl-durum-degisti", {
          detail: { aktif: true, canli: true, etiket: "Açık" }
        }));
      } catch (_) {}
      function olc() {
        if (!evSplStream || !evSplAnalyser) return;
        an.getFloatTimeDomainData(buf);
        var sum = 0;
        for (var i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
        var rms = Math.sqrt(sum / buf.length);
        var ofset = 0;
        try {
          var sr = JSON.parse(global.localStorage.getItem("nx_ses_ayarlar") || "{}");
          if (sr && isFinite(Number(sr.kalibOfsetDb))) ofset = Number(sr.kalibOfsetDb);
        } catch (_) {}
        var dbRaw = rms > 1e-6 ? (20 * Math.log10(rms) + 94 + ofset) : 20;
        var dbSpl = Math.max(20, Math.min(95, dbRaw));
        var pct = Math.max(0, Math.min(100, ((dbSpl - 20) / 75) * 100));
        var aiAktif = konusuyorMu(true);
        var durumTxt = "Uygun";
        var renk = "#0d9488";
        if (aiAktif) {
          durumTxt = "AI Konuşuyor · Askıda";
          renk = "#64748b";
        } else if (dbSpl > 45) {
          durumTxt = "Gürültülü";
          renk = "#dc2626";
        } else if (dbSpl >= 35) {
          durumTxt = "Dikkat";
          renk = "#d97706";
        }
        setSplDb(dbSpl);
        try {
          global.dispatchEvent(new CustomEvent("nx-spl-olcum", {
            detail: { dbSpl: dbSpl, pct: pct, durumTxt: durumTxt, renk: renk, aiKonusuyor: aiAktif }
          }));
        } catch (_) {}
        evSplRaf = requestAnimationFrame(olc);
      }
      olc();
      return true;
    }).catch(function () {
      evrenselSplDurdur("İzin yok");
      return false;
    });
  }

  function splVuSecicileriSenkronla(acik) {
    var seciliVal = acik ? "1" : "0";
    var seciciler = document.querySelectorAll("[data-nx-splvu-secici]");
    for (var i = 0; i < seciciler.length; i++) {
      var el = seciciler[i];
      var kutu = el.closest ? el.closest(".nx-ac-ctrl-kutu") : null;
      var lbl = kutu ? kutu.querySelector("[data-opt-lbl]") : null;
      var btns = el.querySelectorAll(".nx-ac-freq-btn[data-value], .nx-opt-ico-btn[data-value]");
      var seciliTxt = "";
      for (var j = 0; j < btns.length; j++) {
        var esit = btns[j].getAttribute("data-value") === seciliVal;
        btns[j].classList.toggle("is-active", esit);
        btns[j].classList.toggle("is-selected", esit);
        btns[j].setAttribute("aria-pressed", esit ? "true" : "false");
        if (esit) seciliTxt = seciliBtnEtiket(btns[j]);
      }
      if (lbl && seciliTxt) lbl.textContent = seciliTxt;
    }
    var tekler = document.querySelectorAll("[data-nx-splvu-toggle]");
    for (var k = 0; k < tekler.length; k++) {
      tekler[k].classList.toggle("is-active", Boolean(acik));
      tekler[k].setAttribute("aria-pressed", acik ? "true" : "false");
    }
  }

  function splVuAyarla(acik) {
    var val = acik ? "1" : "0";
    try { global.localStorage.setItem(SPL_VU_ANAHTAR, val); } catch (_) {}
    cerezYaz(SPL_VU_ANAHTAR, val);
    splVuSecicileriSenkronla(acik);
    if (acik) {
      evrenselSplBaslat();
    } else {
      evrenselSplDurdur("Kapalı");
    }
    return acik;
  }

  function splVuSecicileriBagla() {
    var seciciler = document.querySelectorAll("[data-nx-splvu-secici]");
    for (var i = 0; i < seciciler.length; i++) {
      (function (el) {
        if (el.getAttribute("data-nx-splvu-bagli") === "1") return;
        el.setAttribute("data-nx-splvu-bagli", "1");
        var btns = el.querySelectorAll(".nx-ac-freq-btn[data-value], .nx-opt-ico-btn[data-value]");
        for (var j = 0; j < btns.length; j++) {
          (function (btn) {
            btn.addEventListener("click", function () {
              splVuAyarla(btn.getAttribute("data-value") === "1");
              if (global.NexTRTactile && typeof global.NexTRTactile.tick === "function") {
                try { global.NexTRTactile.tick(0, 0.8); } catch (_) {}
              }
            });
          })(btns[j]);
        }
      })(seciciler[i]);
    }
    var tekler = document.querySelectorAll("[data-nx-splvu-toggle]");
    for (var t = 0; t < tekler.length; t++) {
      (function (btn) {
        if (btn.getAttribute("data-nx-splvu-tbagli") === "1") return;
        btn.setAttribute("data-nx-splvu-tbagli", "1");
        btn.addEventListener("click", function () {
          splVuAyarla(!splVuAcikMi());
          if (global.NexTRTactile && typeof global.NexTRTactile.tick === "function") {
            try { global.NexTRTactile.tick(0, 0.8); } catch (_) {}
          }
        });
      })(tekler[t]);
    }
    splVuSecicileriSenkronla(splVuAcikMi());
  }


  var _sesBooted = false;
  function boot() {
    sabitKonusanCizgiKur();
    oscSecicileriBagla();
    splVuSecicileriBagla();
    if (!_sesBooted) {
      _sesBooted = true;
      etkilesimYorumOlaylariniBagla();
      if (splVuAcikMi()) evrenselSplBaslat();
      if (!global.__nxSplPagehideBagli) {
        global.__nxSplPagehideBagli = true;
        global.addEventListener("pagehide", function () { evrenselSplDurdur("Kapalı"); });
      }
      if (global.speechSynthesis && typeof global.speechSynthesis.getVoices === "function") {
        global.speechSynthesis.getVoices();
      }
      if (ttsAcikMi()) {
        setTimeout(function () { ekranYorumla(null, { otomatik: true }); }, 120);
      }
    }
  }

  global.NexTRKonusanCizgi = {
    setAnalyser: setAnalyser,
    setSplAnalyser: setSplAnalyser,
    setSplDb: setSplDb,
    setDalga: function () {},
    setMesaj: function () {},
    rolOku: rolOku,
    rolAyarla: function (id) { return (_core() && typeof _core().rolAyarla === "function") ? _core().rolAyarla(id) : rolBilgisi(id); },
    seslendir: seslendir,
    konusuyorMu: konusuyorMu,
    oscStilOku: oscStilOku,
    oscStilAyarla: oscStilAyarla,
    oscSecicileriBagla: oscSecicileriBagla
  };

  global._nxUbSes = {
    boot: boot,
    KIM_PROFILLER: KIM_PROFILLER,
    seslendir: seslendir,
    ttsMetinDogallastir: ttsMetinDogallastir,
    ttsHitapTemizle: ttsHitapTemizle,
    bulutTtsCal: bulutTtsCal,
    tarayiciTtsYedekCal: tarayiciTtsYedekCal,
    statikPaketTtsCal: statikPaketTtsCal,
    osiloskopDongusu: osiloskopDongusu,
    enAktifSinyaliOku: enAktifSinyaliOku,
    ekranYorumla: ekranYorumla,
    etkilesimYorumOlaylariniBagla: etkilesimYorumOlaylariniBagla,
    oscStilOku: oscStilOku,
    oscStilAyarla: oscStilAyarla,
    oscSecicileriBagla: oscSecicileriBagla,
    ttsAcikMi: ttsAcikMi,
    ttsAyarla: ttsAyarla,
    otoYorumAcikMi: otoYorumAcikMi,
    otoYorumAyarla: otoYorumAyarla,
    uslupOku: uslupOku,
    uslupAyarla: uslupAyarla,
    sesKarakterOku: sesKarakterOku,
    sesKarakterAyarla: sesKarakterAyarla,
    barSeviyeBesle: barSeviyeBesle,
    sesKaynakOku: sesKaynakOku,
    sesKaynakAyarla: sesKaynakAyarla,
    kimOku: kimOku,
    kimAyarla: kimAyarla,
    kimBilgisi: kimBilgisi,
    tarayiciSesOku: tarayiciSesOku,
    tarayiciSesAyarla: tarayiciSesAyarla,
    tarayiciSesleriListele: tarayiciSesleriListele,
    splVuAcikMi: splVuAcikMi,
    splVuAyarla: splVuAyarla,
    splVuSecicileriBagla: splVuSecicileriBagla,
    evrenselSplBaslat: evrenselSplBaslat,
    evrenselSplDurdur: evrenselSplDurdur,
    apiAnahtarlariOku: apiAnahtarlariOku,
    apiAnahtarlariKaydet: apiAnahtarlariKaydet,
    apiAnahtarlariTemizle: apiAnahtarlariTemizle,
    ekranSesiDestekliMi: ekranSesiDestekliMi,
    cikisDinleBaslat: cikisDinleBaslat,
    cikisDinleDurdur: cikisDinleDurdur,
    cikisDinleDurum: cikisDinleDurum,
    mikrofonTetikle: mikrofonTetikle,
    mikrofonKapat: mikrofonKapat,
    setAnalyser: setAnalyser,
    setSplAnalyser: setSplAnalyser,
    setSplDb: setSplDb,
    konusuyorMu: konusuyorMu,
    sabitKonusanCizgiKur: sabitKonusanCizgiKur,
    argonSesMotoruYukle: argonSesMotoruYukle
  };

  if (_core() && typeof _core()._onSesReady === "function") {
    _core()._onSesReady(global._nxUbSes);
  }
})(window);
