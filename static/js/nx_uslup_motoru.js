(function (global) {
  "use strict";
  if (global.NexTRUslupMotoru) return;

  var USLUP_LS = "nx_uslup_cfg";
  var USLUP_ALT_LS = "sudeloji_uslup_v1";
  var KARAKTER_LS = "nx_ses_karakter_cfg";
  var ROL_LS = "nx_ai_rol";
  var GECMIS_SS = "nx_uslup_gecmis_v1";
  var SOZLUK_VERS = "20261210v38";

  var VARS_USLUP = {
    dialect: "standart",
    satireMode: "kapali",
    satireDose: 35,
    foreignStyle: "neutral",
    clinicalLock: true
  };

  var VARS_KARAKTER = {
    sicaklik: 55,
    canlilik: 55,
    cilve: 20,
    perde: 0,
    saglayiciSes: ""
  };

  var LEHCE_ADLARI = {
    standart: "Standart İstanbul Türkçesi",
    trakya: "Trakya / Rumeli Şivesi",
    ege: "Ege / İzmir Ağzı",
    karadeniz: "Karadeniz Şivesi",
    ic_anadolu: "İç Anadolu / Ankara Ağzı",
    guneydogu: "Güneydoğu / Sıcak Anadolu"
  };

  var TARZ_ADLARI = {
    kapali: "Klinik Nötr ve Resmi",
    samimi: "Samimi ve Destekleyici",
    ince: "İnce Nükte ve Zarif Hiciv",
    babacan: "Babacan, Korumacı ve Meydan Okuyan"
  };

  var ROL_ADLARI = {
    odyolog: "Klinik Odyolog",
    akademisyen: "Akademisyen & Eğitmen",
    ogrenci: "OSCE Öğrencisi",
    danisan: "Danışan / Veli Rehberi",
    yolar_kopilot: "YolAR Sürüş Kopilotu",
    finans_sistem: "Kasa, Risk & Sistem Uzmanı"
  };

  var sozlukCache = null;
  var yuklemePromise = null;
  var hafizaGecmis = [];

  function cerezOku(ad) {
    try {
      var m = document.cookie.match(new RegExp("(?:^|; )" + ad.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "=([^;]*)"));
      return m ? decodeURIComponent(m[1]) : "";
    } catch (_) {
      return "";
    }
  }

  function cerezYaz(ad, deger) {
    try {
      var h = (global.location && global.location.hostname) || "";
      var dom = (h === "nextr.tr" || h.slice(-9) === ".nextr.tr") ? "; domain=.nextr.tr" : "";
      document.cookie = ad + "=" + encodeURIComponent(String(deger)) + "; path=/" + dom + "; max-age=31536000; SameSite=Lax";
    } catch (_) {}
  }

  function klon(o) {
    return JSON.parse(JSON.stringify(o));
  }

  function sinirla(v, mn, mx, vars) {
    var n = Number(v);
    if (!Number.isFinite(n)) return vars;
    return Math.max(mn, Math.min(mx, n));
  }

  function ayarOku() {
    var u = klon(VARS_USLUP);
    var k = klon(VARS_KARAKTER);
    var rol = "odyolog";
    try {
      var rawU = global.localStorage.getItem(USLUP_LS) || global.localStorage.getItem(USLUP_ALT_LS) || cerezOku(USLUP_LS);
      if (rawU) {
        var pu = JSON.parse(rawU);
        if (pu && typeof pu === "object") {
          if (pu.dialect && LEHCE_ADLARI[pu.dialect]) u.dialect = pu.dialect;
          if (pu.satireMode && TARZ_ADLARI[pu.satireMode]) u.satireMode = pu.satireMode;
          if (pu.satireDose !== undefined) u.satireDose = sinirla(pu.satireDose, 0, 100, 35);
          if (pu.foreignStyle) u.foreignStyle = String(pu.foreignStyle);
          if (typeof pu.clinicalLock === "boolean") u.clinicalLock = pu.clinicalLock;
        }
      }
      var rawK = global.localStorage.getItem(KARAKTER_LS) || cerezOku(KARAKTER_LS);
      if (rawK) {
        var pk = JSON.parse(rawK);
        if (pk && typeof pk === "object") {
          k.sicaklik = sinirla(pk.sicaklik, 0, 100, 55);
          k.canlilik = sinirla(pk.canlilik, 0, 100, 55);
          k.cilve = sinirla(pk.cilve, 0, 100, 20);
          k.perde = sinirla(pk.perde, -20, 20, 0);
          if (pk.saglayiciSes !== undefined) k.saglayiciSes = String(pk.saglayiciSes || "").trim();
        }
      }
      var r = cerezOku(ROL_LS) || global.localStorage.getItem(ROL_LS) || global.localStorage.getItem("nx_maestro_rol") || global.localStorage.getItem("sudeloji_ui_role_mode") || "";
      if (r === "klinisyen") r = "odyolog";
      if (r && ROL_ADLARI[r]) rol = r;
    } catch (_) {}
    return {
      dialect: u.dialect,
      satireMode: u.satireMode,
      satireDose: u.satireDose,
      foreignStyle: u.foreignStyle,
      clinicalLock: u.clinicalLock,
      karakter: k,
      rol: rol
    };
  }

  function ayarYaz(parca) {
    var mevcut = ayarOku();
    var p = parca || {};
    var u = {
      dialect: (p.dialect && LEHCE_ADLARI[p.dialect]) ? p.dialect : mevcut.dialect,
      satireMode: (p.satireMode && TARZ_ADLARI[p.satireMode]) ? p.satireMode : mevcut.satireMode,
      satireDose: p.satireDose !== undefined ? sinirla(p.satireDose, 0, 100, mevcut.satireDose) : mevcut.satireDose,
      foreignStyle: p.foreignStyle !== undefined ? String(p.foreignStyle) : mevcut.foreignStyle,
      clinicalLock: typeof p.clinicalLock === "boolean" ? p.clinicalLock : mevcut.clinicalLock
    };
    var pk = p.karakter && typeof p.karakter === "object" ? p.karakter : p;
    var k = {
      sicaklik: pk.sicaklik !== undefined ? sinirla(pk.sicaklik, 0, 100, mevcut.karakter.sicaklik) : mevcut.karakter.sicaklik,
      canlilik: pk.canlilik !== undefined ? sinirla(pk.canlilik, 0, 100, mevcut.karakter.canlilik) : mevcut.karakter.canlilik,
      cilve: pk.cilve !== undefined ? sinirla(pk.cilve, 0, 100, mevcut.karakter.cilve) : mevcut.karakter.cilve,
      perde: pk.perde !== undefined ? sinirla(pk.perde, -20, 20, mevcut.karakter.perde) : mevcut.karakter.perde,
      saglayiciSes: pk.saglayiciSes !== undefined ? String(pk.saglayiciSes || "").trim() : mevcut.karakter.saglayiciSes
    };
    try {
      var uJson = JSON.stringify(u);
      var kJson = JSON.stringify(k);
      global.localStorage.setItem(USLUP_LS, uJson);
      global.localStorage.setItem(USLUP_ALT_LS, uJson);
      global.localStorage.setItem(KARAKTER_LS, kJson);
      cerezYaz(USLUP_LS, uJson);
      cerezYaz(KARAKTER_LS, kJson);
      var esleme = { kapali: "kisa", samimi: "rehber", ince: "rehber", babacan: "egitici" };
      var kisaU = esleme[u.satireMode] || "rehber";
      global.localStorage.setItem("nx_ai_uslup", kisaU);
      cerezYaz("nx_ai_uslup", kisaU);
      var hedefRol = p.rol === "klinisyen" ? "odyolog" : p.rol;
      if (hedefRol && ROL_ADLARI[hedefRol]) {
        global.localStorage.setItem(ROL_LS, hedefRol);
        global.localStorage.setItem("nx_maestro_rol", hedefRol);
        global.localStorage.setItem("sudeloji_ui_role_mode", hedefRol === "odyolog" ? "klinisyen" : hedefRol);
        cerezYaz(ROL_LS, hedefRol);
      }
    } catch (_) {}
    var guncel = ayarOku();
    try {
      global.dispatchEvent(new CustomEvent("nx-uslup-degisti", { detail: guncel }));
    } catch (_) {}
    return guncel;
  }

  function adayJsonYollari() {
    var liste = [
      "/static/data/nx_uslup_sozluk.json?v=" + SOZLUK_VERS,
      "static/data/nx_uslup_sozluk.json?v=" + SOZLUK_VERS,
      "../static/data/nx_uslup_sozluk.json?v=" + SOZLUK_VERS,
      "../../static/data/nx_uslup_sozluk.json?v=" + SOZLUK_VERS
    ];
    return liste;
  }

  function yukle() {
    if (sozlukCache) return Promise.resolve(sozlukCache);
    if (yuklemePromise) return yuklemePromise;
    if (typeof global.fetch !== "function") return Promise.resolve(null);
    var yollar = adayJsonYollari();
    function dene(i) {
      if (i >= yollar.length) return Promise.resolve(null);
      return global.fetch(yollar[i], { cache: "force-cache" }).then(function (r) {
        if (!r || !r.ok) throw new Error("http_" + (r ? r.status : 0));
        return r.json();
      }).then(function (data) {
        if (data && data.lehceler && data.konular) {
          sozlukCache = data;
          return data;
        }
        throw new Error("bad_json");
      }).catch(function () {
        return dene(i + 1);
      });
    }
    yuklemePromise = dene(0).then(function (res) {
      if (!res) yuklemePromise = null;
      return res;
    });
    return yuklemePromise;
  }

  function gecmisOku() {
    if (hafizaGecmis.length) return hafizaGecmis;
    try {
      var raw = global.sessionStorage.getItem(GECMIS_SS);
      if (raw) {
        var arr = JSON.parse(raw);
        if (Array.isArray(arr)) hafizaGecmis = arr.slice(-40);
      }
    } catch (_) {}
    return hafizaGecmis;
  }

  function gecmisEkle(imza) {
    hafizaGecmis.push(imza);
    if (hafizaGecmis.length > 40) hafizaGecmis = hafizaGecmis.slice(-40);
    try {
      global.sessionStorage.setItem(GECMIS_SS, JSON.stringify(hafizaGecmis));
    } catch (_) {}
  }

  function tekrarsizSec(liste, kovaAd, kademeFiltre) {
    if (!Array.isArray(liste) || !liste.length) return "";
    var adaylar = liste;
    if (kademeFiltre && typeof liste[0] === "object") {
      var suzulen = liste.filter(function (x) {
        return kademeFiltre.indexOf(x.d) !== -1;
      });
      if (suzulen.length) adaylar = suzulen;
    }
    var gecmis = gecmisOku();
    var temiz = [];
    for (var i = 0; i < adaylar.length; i++) {
      var val = typeof adaylar[i] === "string" ? adaylar[i] : adaylar[i].t;
      var imza = kovaAd + ":" + i;
      if (gecmis.indexOf(imza) === -1) {
        temiz.push({ val: val, imza: imza });
      }
    }
    var havuz = temiz.length ? temiz : adaylar.map(function (x, idx) {
      return { val: (typeof x === "string" ? x : x.t), imza: kovaAd + ":" + idx };
    });
    var sec = havuz[Math.floor(Math.random() * havuz.length)];
    gecmisEkle(sec.imza);
    return sec.val;
  }

  function sablonDoldur(metin, degiskenler, varsayilanlar) {
    var birlesik = Object.assign({}, varsayilanlar || {}, degiskenler || {});
    return String(metin || "").replace(/\{([a-zA-Z0-9_]+)\}/g, function (tam, ad) {
      return birlesik[ad] !== undefined && birlesik[ad] !== null && birlesik[ad] !== ""
        ? String(birlesik[ad])
        : tam;
    });
  }

  function dozKademeBul(doz) {
    var d = Number(doz);
    if (d <= 25) return ["hafif"];
    if (d <= 65) return ["hafif", "orta"];
    return ["orta", "yogun"];
  }

  function hitapTemizle(metin) {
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
      "Gözünü\\s+seveyum",
      "Gözünü\\s+seveyim",
      "Haydi\\s+aslanım",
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
    var birlesik = new RegExp(S_SOL + "(?:" + ifadeler.join("|") + ")" + S_SAG, "gi");
    s = s.replace(birlesik, "$1");
    s = s.replace(/(^|[.!?]\s*)[,;:\-—]+\s*/g, "$1");
    s = s.replace(/\s*,\s*,+/g, ",");
    s = s.replace(/\(\s*\)/g, "");
    s = s.replace(/([.!?])\s*[,;:]+/g, "$1");
    s = s.replace(/\s+([.,;:!?])/g, "$1");
    s = s.replace(/\s{2,}/g, " ").trim();
    if (s && /^[a-zçğıöşü]/.test(s)) {
      s = s.charAt(0).toLocaleUpperCase("tr-TR") + s.slice(1);
    }
    return s;
  }

  function varsayilanKonuBul() {
    var yol = ((global.location && global.location.pathname) || "").toLowerCase();
    var host = ((global.location && global.location.hostname) || "").toLowerCase();
    if (yol.indexOf("yolar") !== -1) return "yolar_mesafe";
    if (host.indexOf("kasa.") !== -1 || yol.indexOf("kasa") !== -1 || yol.indexOf("mt5") !== -1 || yol.indexOf("iddaa") !== -1 || yol.indexOf("tjk") !== -1) {
      return "kasa_finans";
    }
    if (yol.indexOf("/cihaz/") !== -1) return "odyoloji_olcum";
    if (host.indexOf("odyoloji.") !== -1 || yol.indexOf("vakalar") !== -1 || yol.indexOf("akademi") !== -1 || yol.indexOf("kalibrasyon") !== -1) {
      return "odyoloji_rehber";
    }
    return "sistem_genel";
  }

  function uret(konu, degiskenler, ops) {
    var o = ops || {};
    var cfg = ayarOku();
    var klinikZorunlu = Boolean(o.klinikRapor && cfg.clinicalLock);
    var lehceKod = klinikZorunlu ? "standart" : (o.dialect || cfg.dialect || "standart");
    var tarzKod = klinikZorunlu ? "kapali" : (o.satireMode || cfg.satireMode || "kapali");
    var doz = klinikZorunlu ? 0 : (o.satireDose !== undefined ? Number(o.satireDose) : cfg.satireDose);
    var rolKod = o.rol || cfg.rol || "odyolog";
    var hedefKonu = konu || varsayilanKonuBul();
    var kademe = dozKademeBul(doz);

    if (!sozlukCache) {
      yukle();
      var v = sablonDoldur("Hazırız; {ekran} modülünde {durum} durumu doğrulandı.", degiskenler, { ekran: "aktif ekran", durum: "hazır" });
      return v;
    }

    var lList = (sozlukCache.lehceler && sozlukCache.lehceler[lehceKod]) || sozlukCache.lehceler.standart || [];
    var tList = (sozlukCache.tarzlar && sozlukCache.tarzlar[tarzKod]) || sozlukCache.tarzlar.kapali || [];
    var rList = (sozlukCache.roller && sozlukCache.roller[rolKod]) || sozlukCache.roller.odyolog || [];
    var kList = (sozlukCache.konular && sozlukCache.konular[hedefKonu]) || sozlukCache.konular.sistem_genel || [];

    var lehceParca = hitapTemizle(tekrarsizSec(lList, "L_" + lehceKod, kademe));
    var konuParca = hitapTemizle(sablonDoldur(tekrarsizSec(kList, "K_" + hedefKonu), degiskenler, sozlukCache.varsayilan_degiskenler));
    var tarzParca = (tarzKod !== "kapali" || doz >= 45 || Math.random() > 0.35)
      ? hitapTemizle(tekrarsizSec(tList, "T_" + tarzKod, kademe))
      : "";
    var rolParca = (o.rolDahil === true)
      ? hitapTemizle(tekrarsizSec(rList, "R_" + rolKod))
      : "";

    var parcalar = [];
    if (lehceParca && (lehceKod !== "standart" || doz >= 20)) parcalar.push(lehceParca);
    if (konuParca) parcalar.push(konuParca);
    if (rolParca) parcalar.push(rolParca);
    else if (tarzParca) parcalar.push(tarzParca);

    var cikti = hitapTemizle(parcalar.join(" ").replace(/\s+/g, " ").trim());
    if (klinikZorunlu) cikti += " [Klinik Rapor Kilidi: Nötr]";
    return cikti;
  }

  function talimatOlustur(konu) {
    var cfg = ayarOku();
    var k = cfg.karakter;
    var rolAd = ROL_ADLARI[cfg.rol] || "Klinik Asistan";
    var lehceAd = LEHCE_ADLARI[cfg.dialect] || "Standart Türkçe";
    var tarzAd = TARZ_ADLARI[cfg.satireMode] || "Klinik Nötr";
    var parcalar = [
      "Sen NexTR / Sudeloji / YolAR ekosisteminin " + rolAd + " sesli asistanısın.",
      "Türkçe konuş; seçili ağız/lehçe tonu: " + lehceAd + ".",
      "Anlatım tarzı: " + tarzAd + " (hiciv/üslup dozu %" + Math.round(cfg.satireDose) + ").",
      "Ses karakter parametrelerin: Sıcaklık %" + Math.round(k.sicaklik) + ", Canlılık %" + Math.round(k.canlilik) + ", Neşe/Cilveli tını %" + Math.round(k.cilve) + ".",
      "Konuşman kısa, net, papağanlık yapmayan, yol gösterici ve doğrudan ses dinlemeye uygun olsun. Kısaltmaları her zaman açık telaffuz et (örneğin dB HL değil desibel işitme eşiği de).",
      "Her cümlede veya yanıtta tekrarlayan hitap (hocam, sayın, canım, kardeşim, kızanım, uşağum, evlat, dostum, efendim, üstat gibi) kesinlikle kullanma ve cümle ya da yanıt sonunda aktif rol adını (Odyolog, Akademisyen, Öğrenci, Veli, Kullanıcı, Yönetici vb.) asla tekrar etme; doğrudan konuya gir.",
      cfg.clinicalLock ? "Tıbbi veya finansal kesin ölçüm değerlerini asla çarpıtma; değerleri net koru." : "Serbest anlatım aktif; kullanıcıyla doğal ve esprili akış kurabilirsin.",
      konu ? ("Aktif bağlam alanı: " + konu + ".") : ""
    ];
    return parcalar.filter(Boolean).join(" ");
  }

  function saglayiciSesKatalogu() {
    var yerel = [
      { id: "", ad: "Tarayıcı Varsayılan", cinsiyet: "oto", not: "Otomatik sistem sesi" },
      { id: "__kadin_yumusak", ad: "Sıcak Kadın Tonu", cinsiyet: "kadin", not: "Yüksek sıcaklık" },
      { id: "__erkek_net", ad: "Net Erkek Tonu", cinsiyet: "erkek", not: "Düşük perde, tok" },
      { id: "__canli_rehber", ad: "Canlı Rehber", cinsiyet: "kadin", not: "Yüksek canlılık" }
    ];
    try {
      if (global.speechSynthesis && typeof global.speechSynthesis.getVoices === "function") {
        var vs = global.speechSynthesis.getVoices() || [];
        var trVs = vs.filter(function (v) { return String(v.lang || "").toLowerCase().indexOf("tr") === 0; });
        trVs.forEach(function (v) {
          yerel.push({ id: v.name, ad: v.name.replace(/Microsoft |Google |Online \(Natural\) /g, ""), cinsiyet: "tr", not: v.lang });
        });
      }
    } catch (_) {}

    return {
      azure: [
        { id: "tr-TR-EmelNeural", ad: "Emel Neural", cinsiyet: "kadin", not: "Microsoft Türkçe Kadın" },
        { id: "tr-TR-AhmetNeural", ad: "Ahmet Neural", cinsiyet: "erkek", not: "Microsoft Türkçe Erkek" },
        { id: "en-US-AvaMultilingualNeural", ad: "Ava Çok Dilli", cinsiyet: "kadin", not: "Doğal çok dilli" },
        { id: "en-US-AndrewMultilingualNeural", ad: "Andrew Çok Dilli", cinsiyet: "erkek", not: "Tok çok dilli" },
        { id: "en-US-JennyNeural", ad: "Jenny Expressive", cinsiyet: "kadin", not: "Sıcak / Cheerful stil" },
        { id: "en-US-AriaNeural", ad: "Aria Expressive", cinsiyet: "kadin", not: "Empatik / Canlı stil" },
        { id: "en-US-GuyNeural", ad: "Guy Neural", cinsiyet: "erkek", not: "Haber & Net" }
      ],
      openai: [
        { id: "coral", ad: "Coral", cinsiyet: "kadin", not: "Sıcak ve canlı (OpenAI)" },
        { id: "nova", ad: "Nova", cinsiyet: "kadin", not: "Parlak ve net" },
        { id: "sage", ad: "Sage", cinsiyet: "kadin", not: "Bilge ve sakin" },
        { id: "shimmer", ad: "Shimmer", cinsiyet: "kadin", not: "Yumuşak ve zarif" },
        { id: "alloy", ad: "Alloy", cinsiyet: "notr", not: "Dengeli standart" },
        { id: "ballad", ad: "Ballad", cinsiyet: "erkek", not: "Samimi hikaye tonu" },
        { id: "ash", ad: "Ash", cinsiyet: "erkek", not: "Net ve modern" },
        { id: "echo", ad: "Echo", cinsiyet: "erkek", not: "Sakin rehber" },
        { id: "onyx", ad: "Onyx", cinsiyet: "erkek", not: "Derin ve otoriter" },
        { id: "verse", ad: "Verse", cinsiyet: "erkek", not: "Akıcı ve dinamik" },
        { id: "fable", ad: "Fable", cinsiyet: "notr", not: "Anlatıcı" }
      ],
      gemini: [
        { id: "Aoede", ad: "Aoede", cinsiyet: "kadin", not: "Sıcak & akıcı (Gemini)" },
        { id: "Kore", ad: "Kore", cinsiyet: "kadin", not: "Net klinik rehber" },
        { id: "Leda", ad: "Leda", cinsiyet: "kadin", not: "Genç ve canlı" },
        { id: "Zephyr", ad: "Zephyr", cinsiyet: "kadin", not: "Parlak ve enerjik" },
        { id: "Puck", ad: "Puck", cinsiyet: "erkek", not: "Nükteli ve hızlı" },
        { id: "Charon", ad: "Charon", cinsiyet: "erkek", not: "Bilgilendirici & derin" },
        { id: "Fenrir", ad: "Fenrir", cinsiyet: "erkek", not: "Güçlü ve uyaran" },
        { id: "Orus", ad: "Orus", cinsiyet: "erkek", not: "Tok & dengeli" }
      ],
      elevenlabs: [
        { id: "21m00Tcm4TlvDq8ikWAM", ad: "Rachel", cinsiyet: "kadin", not: "Sıcak & net" },
        { id: "EXAVITQu4vr4xnSDxMaL", ad: "Bella", cinsiyet: "kadin", not: "Yumuşak & samimi" },
        { id: "AZnzlk1XvdvUeBnXmlld", ad: "Domi", cinsiyet: "kadin", not: "Enerjik & canlı" },
        { id: "pNInz6obpgDQGcFmaJgB", ad: "Adam", cinsiyet: "erkek", not: "Derin & anlatıcı" },
        { id: "ErXwobaYiN019PkySvjV", ad: "Antoni", cinsiyet: "erkek", not: "Dengeli & doğal" },
        { id: "TxGEqnHWrfWFTfGW9XjX", ad: "Josh", cinsiyet: "erkek", not: "Genç & akıcı" }
      ],
      yerel: yerel
    };
  }

  function istatistik() {
    if (!sozlukCache) {
      return { hazir: false, toplam_benzersiz: 0, kovalar: 0, sayaclar: null };
    }
    var sayac = 0;
    if (sozlukCache.sayaclar) {
      Object.keys(sozlukCache.sayaclar).forEach(function (g) {
        sayac += Object.keys(sozlukCache.sayaclar[g] || {}).length;
      });
    }
    return {
      hazir: true,
      toplam_benzersiz: Number(sozlukCache.toplam_benzersiz || 0),
      kovalar: sayac,
      sayaclar: sozlukCache.sayaclar
    };
  }

  var sonOlayZamani = {};
  var sonOlayImza = {};
  var sonSplAiMs = 0;
  var olayDinleyiciKuruldu = false;

  function olayIpucuUret(olayTip, detay) {
    var d = detay || {};
    var vars = {
      kulak: d.kulak || "ilgili",
      frekans: d.frekans || "test frekansı",
      ortam_db: d.db !== undefined ? (String(d.db) + " desibel") : "yüksek seviye",
      ekran: d.ekran || "klinik ölçüm konsolu",
      cihaz: d.cihaz || d.ekran || "odyoloji cihazı",
      siddet: d.acDb !== undefined ? (String(d.acDb) + " desibel işitme eşiği") : "aktif seviye"
    };
    var temel = uret(olayTip === "ortam_gurultu" ? "odyoloji_rehber" : "odyoloji_olcum", vars, {
      klinikRapor: olayTip === "abg_maskeleme"
    });
    var eylemNotu = "";
    if (olayTip === "abg_maskeleme") {
      var abgTxt = d.abgDb !== undefined ? (String(d.abgDb) + " desibel") : "on beş desibel üzerinde";
      eylemNotu = "Hava kemik aralığı " + vars.kulak + " kulakta " + vars.frekans + " noktasında " + abgTxt + " ölçüldü; kemik yolu maskelemesi uygulayın.";
    } else if (olayTip === "ortam_gurultu") {
      eylemNotu = "Ortam gürültüsü " + vars.ortam_db + " ses basınç düzeyini aştı; kabin kapısını ve mikrofon yalıtımını kontrol edin.";
    } else if (d.mesaj) {
      eylemNotu = String(d.mesaj);
    }
    return hitapTemizle([eylemNotu, temel].filter(Boolean).join(" ").replace(/\s+/g, " ").trim());
  }

  function aiKonusuyorMu() {
    try {
      if (global.NexTRUstBar && typeof global.NexTRUstBar.konusuyorMu === "function" && global.NexTRUstBar.konusuyorMu(true)) {
        return true;
      }
    } catch (_) {}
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
    if (sonSplAiMs > 0 && (Date.now() - sonSplAiMs) < 2500) {
      return true;
    }
    return false;
  }

  function olayTetikle(olayTip, detay) {
    var tip = String(olayTip || "genel").trim();
    if (tip === "ortam_gurultu" && aiKonusuyorMu()) {
      return null;
    }
    var d = detay || {};
    var simdi = Date.now();
    var beklemeMs = tip === "ortam_gurultu" ? 30000 : 20000;
    var imza = tip + ":" + String(d.kulak || "") + ":" + String(d.frekans || "") + ":" + String(d.abgDb || "");
    if (tip !== "ortam_gurultu" && sonOlayImza[tip] === imza && (simdi - (sonOlayZamani[tip] || 0)) < 60000) {
      return null;
    }
    if ((simdi - (sonOlayZamani[tip] || 0)) < beklemeMs) {
      return null;
    }
    sonOlayZamani[tip] = simdi;
    sonOlayImza[tip] = imza;

    var metin = olayIpucuUret(tip, d);
    try {
      global.dispatchEvent(new CustomEvent("nx-klinik-ipucu-uretildi", {
        detail: { tip: tip, metin: metin, detay: d, zamanMs: simdi }
      }));
    } catch (_) {}

    if (metin && global.NexTRUstBar && typeof global.NexTRUstBar.seslendir === "function") {
      try {
        global.NexTRUstBar.seslendir(metin, { kaynak: "klinik_olay", zorla: Boolean(d.zorlaSes) });
      } catch (_) {}
    }
    return metin;
  }

  function olayDinleyiciKur() {
    if (olayDinleyiciKuruldu || typeof global.addEventListener !== "function") return;
    olayDinleyiciKuruldu = true;
    global.addEventListener("nx-klinik-olay", function (ev) {
      var d = ev && ev.detail ? ev.detail : null;
      if (!d || !d.tip) return;
      olayTetikle(d.tip, d);
    });
    global.addEventListener("nx-spl-olcum", function (ev) {
      var d = ev && ev.detail ? ev.detail : null;
      if (!d || typeof d.dbSpl !== "number") return;
      if (d.aiKonusuyor) {
        sonSplAiMs = Date.now();
        return;
      }
      if (aiKonusuyorMu()) return;
      if (d.dbSpl > 40) {
        olayTetikle("ortam_gurultu", {
          db: Number(d.dbSpl.toFixed(1)),
          ekran: (global.document && global.document.title) || "Klinik Cihaz"
        });
      }
    });
  }

  // Açılışta arka planda sessizce sözlüğü önbelleğe al ve klinik olay dinleyicisini başlat
  yukle();
  olayDinleyiciKur();

  global.NexTRUslupMotoru = {
    yukle: yukle,
    ayarOku: ayarOku,
    ayarYaz: ayarYaz,
    hitapTemizle: hitapTemizle,
    uret: uret,
    olayIpucuUret: olayIpucuUret,
    olayTetikle: olayTetikle,
    talimatOlustur: talimatOlustur,
    saglayiciSesKatalogu: saglayiciSesKatalogu,
    istatistik: istatistik,
    varsayilanKonuBul: varsayilanKonuBul,
    LEHCE_ADLARI: LEHCE_ADLARI,
    TARZ_ADLARI: TARZ_ADLARI,
    ROL_ADLARI: ROL_ADLARI
  };
})(window);
